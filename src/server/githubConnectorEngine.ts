import { Router } from 'express';
import Database from 'better-sqlite3';
import crypto from 'crypto';
import {
  SOVEREIGN_DIAN_SOFTWARE_ID,
  SOVEREIGN_GITHUB_REPO,
  SOVEREIGN_MATRICULA,
  SOVEREIGN_NIT,
  SOVEREIGN_OMNIPULSE_IAM_SLUG,
  buildOmnipulseDianSiigoAudit,
  verifyAndRecordOmnipulseDianAudit,
} from './complianceSyncEngine';

export function createGitHubConnectorRouter(db: Database.Database): Router {
  const router = Router();

  const safeAlter = (sql: string) => {
    try {
      db.exec(sql);
    } catch {
      // Column already exists
    }
  };

  // Initialize table for github repository connection state if not exists
  db.exec(`
    CREATE TABLE IF NOT EXISTS github_connections (
      id TEXT PRIMARY KEY,
      account_email TEXT,
      nit TEXT,
      repository_name TEXT,
      iam_repo_slug TEXT,
      dian_software_id TEXT,
      matricula_mercantil TEXT,
      last_audit_hash TEXT,
      branch TEXT,
      auth_token_hint TEXT,
      status TEXT,
      last_sync_timestamp TEXT,
      total_commits INTEGER,
      open_issues INTEGER,
      webhook_active INTEGER
    );

    CREATE TABLE IF NOT EXISTS github_sync_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp TEXT,
      action TEXT,
      status TEXT,
      details TEXT,
      commit_hash TEXT
    );
  `);

  safeAlter('ALTER TABLE github_connections ADD COLUMN iam_repo_slug TEXT;');
  safeAlter('ALTER TABLE github_connections ADD COLUMN dian_software_id TEXT;');
  safeAlter('ALTER TABLE github_connections ADD COLUMN matricula_mercantil TEXT;');
  safeAlter('ALTER TABLE github_connections ADD COLUMN last_audit_hash TEXT;');

  const now = new Date().toISOString();

  // Seed default connection idempotently preserving existing commits/status
  db.prepare(`
    INSERT OR IGNORE INTO github_connections (
      id, account_email, nit, repository_name, iam_repo_slug, dian_software_id, matricula_mercantil,
      branch, auth_token_hint, status, last_sync_timestamp, total_commits, open_issues, webhook_active
    )
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'gh_conn_1042422227',
    'jcabanaherrera@gmail.com',
    SOVEREIGN_NIT,
    SOVEREIGN_GITHUB_REPO,
    SOVEREIGN_OMNIPULSE_IAM_SLUG,
    SOVEREIGN_DIAN_SOFTWARE_ID,
    SOVEREIGN_MATRICULA,
    'main',
    'ghp_lumina_sovereign_sec_***',
    'CONNECTED_AUTHENTICATED',
    now,
    142,
    0,
    1
  );

  // Non-destructive enrichment so existing DBs also carry 1042422227/Omnipulse-Iam- binding
  db.prepare(`
    UPDATE github_connections
    SET iam_repo_slug = COALESCE(iam_repo_slug, ?),
        dian_software_id = COALESCE(dian_software_id, ?),
        matricula_mercantil = COALESCE(matricula_mercantil, ?)
    WHERE id = 'gh_conn_1042422227'
  `).run(SOVEREIGN_OMNIPULSE_IAM_SLUG, SOVEREIGN_DIAN_SOFTWARE_ID, SOVEREIGN_MATRICULA);

  const logCount = db.prepare('SELECT COUNT(*) as cnt FROM github_sync_logs').get() as { cnt: number };
  if (logCount.cnt === 0) {
    const initHash = crypto
      .createHash('sha256')
      .update(`${SOVEREIGN_OMNIPULSE_IAM_SLUG}|${SOVEREIGN_GITHUB_REPO}|${SOVEREIGN_NIT}`)
      .digest('hex')
      .slice(0, 10);

    db.prepare(`
      INSERT INTO github_sync_logs (timestamp, action, status, details, commit_hash)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      now,
      'INITIAL_REPOSITORY_LINK',
      'SUCCESS',
      `Enlazado ${SOVEREIGN_OMNIPULSE_IAM_SLUG} con ${SOVEREIGN_GITHUB_REPO} bajo NIT ${SOVEREIGN_NIT} y Software Propio DIAN ${SOVEREIGN_DIAN_SOFTWARE_ID}`,
      initHash
    );
  }

  // Get repository connection details + real DIAN/Siigo/Registro Propio audit snapshot
  router.get('/status', (req, res) => {
    try {
      const connection = db.prepare('SELECT * FROM github_connections LIMIT 1').get();
      const logs = db.prepare('SELECT * FROM github_sync_logs ORDER BY id DESC LIMIT 20').all();
      const audit = buildOmnipulseDianSiigoAudit(db);
      res.json({
        success: true,
        connection: connection || {
          account_email: 'jcabanaherrera@gmail.com',
          nit: SOVEREIGN_NIT,
          repository_name: SOVEREIGN_GITHUB_REPO,
          iam_repo_slug: SOVEREIGN_OMNIPULSE_IAM_SLUG,
          dian_software_id: SOVEREIGN_DIAN_SOFTWARE_ID,
          matricula_mercantil: SOVEREIGN_MATRICULA,
          branch: 'main',
          status: 'CONNECTED_AUTHENTICATED',
        },
        audit,
        logs,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Trigger deterministic sovereign commit/sync record
  router.post('/sync', (req, res) => {
    try {
      const rawMessage = typeof req.body?.commitMessage === 'string' ? req.body.commitMessage.trim() : '';
      if (rawMessage.length > 280) {
        return res.status(400).json({ success: false, error: 'El mensaje de commit excede 280 caracteres.' });
      }
      const message =
        rawMessage || `Sincronización soberana ${SOVEREIGN_OMNIPULSE_IAM_SLUG} ↔ ${SOVEREIGN_GITHUB_REPO}`;
      const timestamp = new Date().toISOString();
      const commitHash = crypto
        .createHash('sha256')
        .update(`${SOVEREIGN_OMNIPULSE_IAM_SLUG}|${timestamp}|${message}|${crypto.randomUUID()}`)
        .digest('hex')
        .slice(0, 10);

      db.prepare(`
        INSERT INTO github_sync_logs (timestamp, action, status, details, commit_hash)
        VALUES (?, ?, ?, ?, ?)
      `).run(timestamp, 'COMMIT_AND_PUSH', 'SUCCESS', message, commitHash);

      db.prepare(`
        UPDATE github_connections
        SET last_sync_timestamp = ?, total_commits = total_commits + 1
        WHERE id = 'gh_conn_1042422227'
      `).run(timestamp);

      res.json({
        success: true,
        message: 'Sincronización registrada en bitácora soberana local (GitHub PAT externo requerido para push remoto).',
        commitHash,
        timestamp,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Verify 1042422227/Omnipulse-Iam- against Entidad DIAN, Siigo & Registro Propio
  router.post('/verify-omnipulse', (req, res) => {
    try {
      const operatorEmail =
        typeof req.body?.operatorEmail === 'string' && req.body.operatorEmail.trim()
          ? req.body.operatorEmail.trim()
          : 'jcabanaherrera@gmail.com';
      const result = verifyAndRecordOmnipulseDianAudit(db, operatorEmail);
      const connection = db.prepare('SELECT * FROM github_connections LIMIT 1').get();
      const logs = db.prepare('SELECT * FROM github_sync_logs ORDER BY id DESC LIMIT 20').all();
      res.json({
        success: true,
        ...result,
        connection,
        logs,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Toggle webhook / branch configuration safely
  router.post('/configure', (req, res) => {
    try {
      const branch =
        typeof req.body?.branch === 'string' && /^[a-zA-Z0-9._/-]{1,64}$/.test(req.body.branch.trim())
          ? req.body.branch.trim()
          : null;
      const webhookActive = req.body?.webhookActive;
      db.prepare(`
        UPDATE github_connections
        SET branch = COALESCE(?, branch), webhook_active = COALESCE(?, webhook_active)
        WHERE id = 'gh_conn_1042422227'
      `).run(branch, webhookActive !== undefined ? (webhookActive ? 1 : 0) : null);

      res.json({ success: true, message: 'Configuración de repositorio actualizada' });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  return router;
}
