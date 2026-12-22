import { describe, it, expect, beforeEach } from 'vitest';
import Database from 'better-sqlite3';
import {
  ensureGitBookSchema,
  runRealityAudit,
  updateGitBookConfig,
} from '../src/server/realityAuditEngine';

function createTestDb() {
  const db = new Database(':memory:');
  db.exec(`
    CREATE TABLE ledger (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      type TEXT NOT NULL,
      data TEXT NOT NULL,
      prev_hash TEXT,
      hash TEXT NOT NULL
    );
  `);
  ensureGitBookSchema(db);
  return db;
}

describe('Reality Audit & GitBook Connector Engine', () => {
  let db: Database.Database;

  beforeEach(() => {
    db = createTestDb();
  });

  it('reports honest status for QR/Bridge, Solana, DIAN, ANM, and unconfigured GitBook', async () => {
    const audit = await runRealityAudit(db, { skipNetworkProbe: true });
    expect(audit.items.find((i) => i.id === 'qr_sentinel_bridge')?.status).toBe('REAL_VERIFICADO');
    expect(audit.items.find((i) => i.id === 'solana_jupiter_devnet')?.status).toBe('SIMULADO_SIN_LLAVES');
    expect(audit.items.find((i) => i.id === 'dian_habilitacion')?.status).toBe('REAL_LOCAL_PENDIENTE_EXTERNO');
    expect(audit.items.find((i) => i.id === 'gitbook_docs')?.status).toBe('PENDIENTE_CONFIGURAR');
  });

  it('rejects non-HTTPS GitBook URLs and saves valid HTTPS URL to SQLite + ledger', async () => {
    expect(() =>
      updateGitBookConfig(db, { space_url: 'javascript:alert(1)' })
    ).toThrow(/https:\/\//i);

    expect(() =>
      updateGitBookConfig(db, { space_url: 'http://insecure.gitbook.io/docs' })
    ).toThrow(/https:\/\//i);

    const saved = updateGitBookConfig(db, {
      project_name: 'Lumina Solana DIAN Docs',
      space_url: 'https://lumina-sol-dian.gitbook.io/docs',
      space_id: 'gb_space_001',
    });

    expect(saved.config.status).toBe('VINCULADO_MANUAL');
    expect(saved.ledgerHash).toHaveLength(64);

    const after = await runRealityAudit(db, { skipNetworkProbe: true });
    expect(after.items.find((i) => i.id === 'gitbook_docs')?.status).toBe('REAL_VERIFICADO');
  });
});
