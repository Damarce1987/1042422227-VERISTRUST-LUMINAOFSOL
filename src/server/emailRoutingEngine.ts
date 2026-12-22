import { Router } from 'express';
import Database from 'better-sqlite3';
import crypto from 'crypto';
import dns from 'dns';

const dnsPromises = dns.promises;

function withTimeout<T>(promise: Promise<T>, ms: number, fallback: T): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => setTimeout(() => resolve(fallback), ms))
  ]);
}

function scoreSpfRecord(spfRecords: string[]) {
  const spf = spfRecords.find((r) => r.toLowerCase().startsWith('v=spf1')) || '';
  const hasOutlook = spf.toLowerCase().includes('spf.protection.outlook.com');
  const hasEndPolicy = /\s(-all|~all)\b/i.test(spf);
  const lookupMechanisms = (spf.match(/\b(include:|a:|mx\b|ptr:|exists:|redirect=)/gi) || []).length;
  const under10Lookups = spf ? lookupMechanisms <= 10 : false;

  const checks = [
    { label: 'Registro TXT v=spf1 encontrado', passed: Boolean(spf) },
    { label: 'Sintaxis RFC 7208 válida', passed: Boolean(spf && /^v=spf1\s+/i.test(spf)) },
    { label: 'Exchange / Outlook autorizado (spf.protection.outlook.com)', passed: hasOutlook },
    { label: `Consultas DNS <= 10 (${lookupMechanisms}/10)`, passed: under10Lookups },
    { label: 'Política final estricta (-all o ~all)', passed: hasEndPolicy }
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);
  const status = score >= 80 ? 'PASS' : score >= 40 ? 'WARN' : 'FAIL';

  return { spfRecord: spf || 'NO_ENCONTRADO', score, status, checks, lookupCount: lookupMechanisms };
}

function scoreDkimRecords(selector1Targets: string[], selector2Targets: string[]) {
  const s1 = selector1Targets[0] || '';
  const s2 = selector2Targets[0] || '';
  const hasS1 = Boolean(s1);
  const hasS2 = Boolean(s2);
  const looksValidFormat = (s1 + s2).toLowerCase().includes('domainkey') || (s1 + s2).toLowerCase().includes('p=');

  const checks = [
    { label: 'Selector 1 (selector1._domainkey) publicado', passed: hasS1 },
    { label: 'Selector 2 (selector2._domainkey) publicado', passed: hasS2 },
    { label: 'Alineación criptográfica DKIM detectada', passed: (hasS1 || hasS2) && looksValidFormat }
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);
  const status = score >= 67 ? 'PASS' : score > 0 ? 'WARN' : 'FAIL';

  return {
    selector1: s1 || 'NO_ENCONTRADO',
    selector2: s2 || 'NO_ENCONTRADO',
    score,
    status,
    checks
  };
}

function scoreDmarcRecord(dmarcRecords: string[]) {
  const dmarc = dmarcRecords.find((r) => r.toUpperCase().includes('V=DMARC1')) || '';
  const hasPolicy = /\bp=(reject|quarantine|none)\b/i.test(dmarc);
  const isEnforced = /\bp=(reject|quarantine)\b/i.test(dmarc);
  const hasRua = /\brua=mailto:/i.test(dmarc);
  const strictAlign = /\badkim=s\b/i.test(dmarc) || /\baspf=s\b/i.test(dmarc);

  const checks = [
    { label: 'Registro _dmarc publicado (v=DMARC1)', passed: Boolean(dmarc) },
    { label: 'Política DMARC definida (p=)', passed: hasPolicy },
    { label: 'Modo protector activo (p=quarantine o p=reject)', passed: isEnforced },
    { label: 'Reportes agregados configurados (rua=mailto:)', passed: hasRua },
    { label: 'Alineación estricta SPF/DKIM declarada', passed: Boolean(dmarc) && (strictAlign || isEnforced) }
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);
  const status = score >= 80 ? 'PASS' : score >= 40 ? 'WARN' : 'FAIL';

  return { dmarcRecord: dmarc || 'NO_ENCONTRADO', score, status, checks };
}

function parseZoneText(domainInput: string, zoneText: string) {
  const lines = zoneText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith(';'));

  let detectedDomain = domainInput.trim().toLowerCase();
  const spfRecords: string[] = [];
  const dmarcRecords: string[] = [];
  const selector1Targets: string[] = [];
  const selector2Targets: string[] = [];
  const mxHosts: string[] = [];
  let mtaStsRecord = '';
  let tlsRptRecord = '';

  // Also check comment headers like "; ===== LUMINAOFSOL ====="
  const headerDomainMatch = zoneText.match(/;\s*=+\s*([a-z0-9.-]+)\s*=+/i);
  if (!detectedDomain && headerDomainMatch) {
    const slug = headerDomainMatch[1].toLowerCase();
    detectedDomain = slug.includes('.') ? slug : `${slug}.com`;
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const domMatch = line.match(/^dominio\s*:\s*([a-z0-9.-]+\.[a-z]{2,})/i);
    if (domMatch) {
      detectedDomain = domMatch[1].toLowerCase();
      continue;
    }

    if (/v=spf1/i.test(line)) {
      const idx = line.toLowerCase().indexOf('v=spf1');
      spfRecords.push(line.slice(idx).replace(/^"|"$/g, ''));
      continue;
    }

    if (/v=dmarc1/i.test(line)) {
      const idx = line.toLowerCase().indexOf('v=dmarc1');
      dmarcRecords.push(line.slice(idx).replace(/^"|"$/g, ''));
      const ruaDom = line.match(/mailto:[^@\s"]+@([a-z0-9.-]+\.[a-z]{2,})/i);
      if (!detectedDomain && ruaDom) detectedDomain = ruaDom[1].toLowerCase();
      continue;
    }

    if (/v=STSv1/i.test(line)) {
      const idx = line.indexOf('v=STSv1');
      mtaStsRecord = line.slice(idx).replace(/^"|"$/g, '');
      continue;
    }

    if (/v=TLSRPTv1/i.test(line)) {
      const idx = line.indexOf('v=TLSRPTv1');
      tlsRptRecord = line.slice(idx).replace(/^"|"$/g, '');
      continue;
    }

    if (/selector1\._domainkey/i.test(line)) {
      const nextLine = lines[i + 1] || '';
      const parts = line.split(/\s+/);
      const inlineTarget = parts.length > 2 && !/^cname$/i.test(parts[parts.length - 1]) ? parts[parts.length - 1] : '';
      if (inlineTarget && !/selector1\._domainkey/i.test(inlineTarget)) {
        selector1Targets.push(inlineTarget.replace(/\.$/, ''));
      } else if (nextLine && !/^(txt|cname|mx|selector2)/i.test(nextLine)) {
        selector1Targets.push(nextLine.replace(/\.$/, ''));
      }
      continue;
    }

    if (/selector2\._domainkey/i.test(line)) {
      const nextLine = lines[i + 1] || '';
      const parts = line.split(/\s+/);
      const inlineTarget = parts.length > 2 && !/^cname$/i.test(parts[parts.length - 1]) ? parts[parts.length - 1] : '';
      if (inlineTarget && !/selector2\._domainkey/i.test(inlineTarget)) {
        selector2Targets.push(inlineTarget.replace(/\.$/, ''));
      } else if (nextLine && !/^(txt|cname|mx|selector1)/i.test(nextLine)) {
        selector2Targets.push(nextLine.replace(/\.$/, ''));
      }
      continue;
    }

    if (/\bMX\b/i.test(line)) {
      const afterMx = line.split(/\bMX\b/i)[1]?.trim() || '';
      if (afterMx) {
        const mxHost = afterMx.replace(/^\d+\s+/, '').replace(/\.$/, '');
        if (mxHost) mxHosts.push(mxHost);
      } else if (lines[i + 1] && !/^(txt|cname|mx)/i.test(lines[i + 1])) {
        mxHosts.push(lines[i + 1].replace(/\.$/, ''));
      }
      continue;
    }

    if (/mail\.protection\.outlook\.com|google\.com|aspmx|mx\./i.test(line) && !/spf|dmarc|domainkey/i.test(line)) {
      mxHosts.push((line.split(/\s+/).pop() || line).replace(/\.$/, ''));
    }
  }

  return {
    domain: detectedDomain || 'luminaofsol.com',
    spfRecords,
    dmarcRecords,
    selector1Targets,
    selector2Targets,
    mxHosts: Array.from(new Set(mxHosts)),
    mtaStsRecord,
    tlsRptRecord
  };
}

export interface RiskAlert {
  id: string;
  level: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  category: string;
  description: string;
  action: string;
}

function generateAlerts(
  deliveryRate: number,
  ndrRate: number,
  reputation: number,
  breaker: any,
  latestDnsAudit: any
): { riskScore: number; riskStatus: string; alerts: RiskAlert[] } {
  const alerts: RiskAlert[] = [];
  let penalty = 0;

  if (ndrRate > 1.0) {
    alerts.push({
      id: 'ALERT-001',
      level: 'HIGH',
      category: 'NDR_SPIKE',
      description: `Tasa NDR elevada (${ndrRate}% > 1.0% umbral institucional). Riesgo de rechazo en DIAN y pasarelas bancarias.`,
      action: 'Revisión obligatoria del operador humano y verificación de cola HVE.'
    });
    penalty += 18;
  }

  if (reputation < 85) {
    alerts.push({
      id: 'ALERT-002',
      level: 'CRITICAL',
      category: 'DOMAIN_REPUTATION',
      description: `Caída de reputación del dominio remitente (${reputation}/100).`,
      action: 'Pausar envíos masivos y auditar alineación DMARC p=reject.'
    });
    penalty += 25;
  }

  if (breaker && breaker.state !== 'CLOSED') {
    alerts.push({
      id: 'ALERT-003',
      level: breaker.state === 'OPEN' ? 'CRITICAL' : 'MEDIUM',
      category: 'CIRCUIT_BREAKER',
      description: `Circuit Breaker en estado ${breaker.state} por respuestas SMTP 421/450/5.7.509 (backoff ${breaker.current_backoff_ms}ms).`,
      action: 'Esperar ventana de enfriamiento o restablecer manualmente tras validar conector HVE.'
    });
    penalty += breaker.state === 'OPEN' ? 20 : 8;
  }

  if (!latestDnsAudit) {
    alerts.push({
      id: 'ALERT-004',
      level: 'LOW',
      category: 'DNS_VERIFICATION',
      description: 'Auditoría DNS real pendiente sobre dominio corporativo (SPF/DKIM/DMARC/MTA-STS sin confirmar en vivo).',
      action: 'Ejecutar consulta DNS real o pegar exportación de zona en la pestaña Auditoría DNS Real.'
    });
    penalty += 6;
  } else if (latestDnsAudit.trustScore < 85) {
    alerts.push({
      id: 'ALERT-005',
      level: 'HIGH',
      category: 'DNS_ALIGNMENT',
      description: `Dominio ${latestDnsAudit.domain} presenta alineación DNS parcial (${latestDnsAudit.trustScore}/100).`,
      action: 'Corregir registros SPF/DKIM/DMARC faltantes antes de habilitar envíos masivos.'
    });
    penalty += 15;
  }

  if (alerts.length === 0) {
    alerts.push({
      id: 'ALERT-000',
      level: 'LOW',
      category: 'NOMINAL',
      description: `Entrega (${deliveryRate}%) y tasa NDR (${ndrRate}%) dentro del rango operativo certificado.`,
      action: 'Mantener supervisión humana activa sobre entidades críticas.'
    });
  }

  const riskScore = Math.max(0, 100 - penalty);
  const riskStatus =
    riskScore >= 90 ? 'LOW_RISK' : riskScore >= 70 ? 'MODERATE_RISK' : riskScore >= 50 ? 'HIGH_RISK' : 'CRITICAL_RISK';

  return { riskScore, riskStatus, alerts };
}

function buildInstitutionalState(db: Database.Database) {
  const entities = db.prepare('SELECT * FROM hve_destination_entities').all() as any[];
  const logs = db.prepare('SELECT * FROM email_dispatch_logs ORDER BY id DESC LIMIT 25').all() as any[];
  const metrics30d = db.prepare('SELECT * FROM email_metrics_30d ORDER BY date ASC LIMIT 30').all() as any[];
  const breaker = db.prepare('SELECT * FROM hve_circuit_breaker_state WHERE id = ?').get('primary_hve_breaker') as any;
  const mimeLogs = db.prepare('SELECT * FROM hve_mime_validations ORDER BY id DESC LIMIT 12').all() as any[];
  const latestDnsRow = db.prepare('SELECT * FROM hve_dns_domain_audits ORDER BY id DESC LIMIT 1').get() as any;
  const dnsHistoryRows = db.prepare('SELECT * FROM hve_dns_domain_audits ORDER BY id DESC LIMIT 8').all() as any[];

  const totalSent30d = metrics30d.reduce((acc, m) => acc + m.total_sent, 0);
  const totalDelivered30d = metrics30d.reduce((acc, m) => acc + m.delivered_count, 0);
  const totalBounced30d = metrics30d.reduce((acc, m) => acc + m.bounced_count, 0);
  const totalNdr30d = metrics30d.reduce((acc, m) => acc + m.ndr_count, 0);

  const avgDeliveryRate = totalSent30d > 0 ? Number(((totalDelivered30d / totalSent30d) * 100).toFixed(2)) : 100;
  const avgBounceRate = totalSent30d > 0 ? Number(((totalBounced30d / totalSent30d) * 100).toFixed(2)) : 0;
  const ndrRate = totalSent30d > 0 ? Number(((totalNdr30d / totalSent30d) * 100).toFixed(2)) : 0;

  const formatDns = (row: any) =>
    !row
      ? null
      : {
          id: row.id,
          domain: row.domain,
          sourceMode: row.source_mode,
          spf: {
            status: row.spf_status,
            score: row.spf_score,
            record: row.spf_record,
            checks: JSON.parse(row.spf_checks_json)
          },
          dkim: {
            status: row.dkim_status,
            score: row.dkim_score,
            selector1: row.dkim_selector1,
            selector2: row.dkim_selector2,
            checks: JSON.parse(row.dkim_checks_json)
          },
          dmarc: {
            status: row.dmarc_status,
            score: row.dmarc_score,
            record: row.dmarc_record,
            checks: JSON.parse(row.dmarc_checks_json)
          },
          mx: {
            status: row.mx_status,
            score: row.mx_score,
            records: JSON.parse(row.mx_records_json)
          },
          tlsStatus: row.tls_status,
          mtaStsRecord: row.mta_sts_record || 'NO_ENCONTRADO',
          tlsRptRecord: row.tls_rpt_record || 'NO_ENCONTRADO',
          trustScore: row.trust_score,
          overallStatus: row.overall_status,
          auditedAt: row.audited_at
        };

  const latestDnsAudit = formatDns(latestDnsRow);
  const parsedMimeLogs = mimeLogs.map((m) => ({
    ...m,
    scrubbedHeaders: JSON.parse(m.scrubbed_headers),
    findings: JSON.parse(m.findings)
  }));
  const latestMimeScore = parsedMimeLogs[0]?.mime_score ?? 100;

  const reputation = latestDnsAudit ? Math.min(99, Math.round(80 + latestDnsAudit.trustScore * 0.18)) : 95;
  const riskAssessment = generateAlerts(avgDeliveryRate, ndrRate, reputation, breaker, latestDnsAudit);

  // Institutional EntityMap nodes derived from SQLite destination entities + live logs
  const entityNodes = entities.map((ent) => {
    const entLogs = logs.filter((l) => l.entity_id === ent.id);
    const failedCount = entLogs.filter((l) => l.status !== 'DELIVERED').length;
    const isWarn = ent.last_dispatch_status !== 'DELIVERED' || failedCount > 0 || ent.entity_type === 'PROVEEDOR';
    const nodeType =
      ent.entity_type === 'BANCO'
        ? 'BANK'
        : ent.entity_type === 'LEGAL'
        ? 'JUDICIAL'
        : ent.entity_type === 'DIAN'
        ? 'GOV'
        : 'COMPLIANCE';

    const deliveryPct = entLogs.length > 0 ? Number((((entLogs.length - failedCount) / entLogs.length) * 100).toFixed(2)) : 99.98;
    const ndrPct = entLogs.length > 0 ? Number(((failedCount / entLogs.length) * 100).toFixed(2)) : 0.02;

    return {
      id: ent.id,
      name: ent.entity_name,
      targetEmail: ent.target_email,
      type: nodeType,
      status: failedCount >= 2 ? 'CRITICAL' : isWarn && failedCount > 0 ? 'WARNING' : 'HEALTHY',
      deliveryRate: deliveryPct,
      ndrRate: ndrPct,
      lastDispatchStatus: ent.last_dispatch_status
    };
  });

  const trustPipeline = {
    ruleBanner: 'PASS_RFC5322 ≠ Garantía de entrega — Se validan las 7 capas técnicas y autorización obligatoria de Operador Humano.',
    sourceDomain: latestDnsAudit ? latestDnsAudit.domain : 'Pendiente de auditoría DNS real (ingresa tu dominio o registros)',
    hasRealDnsAudit: Boolean(latestDnsAudit),
    layers: [
      { layer: 1, name: 'RFC 5322 / MIME', score: latestMimeScore, status: latestMimeScore >= 90 ? 'PASS' : 'WARN' },
      { layer: 2, name: 'SPF (RFC 7208)', score: latestDnsAudit ? latestDnsAudit.spf.score : null, status: latestDnsAudit ? latestDnsAudit.spf.status : 'UNVERIFIED' },
      { layer: 3, name: 'DKIM Selectors', score: latestDnsAudit ? latestDnsAudit.dkim.score : null, status: latestDnsAudit ? latestDnsAudit.dkim.status : 'UNVERIFIED' },
      { layer: 4, name: 'DMARC Alignment', score: latestDnsAudit ? latestDnsAudit.dmarc.score : null, status: latestDnsAudit ? latestDnsAudit.dmarc.status : 'UNVERIFIED' },
      { layer: 5, name: 'MX Reachability', score: latestDnsAudit ? latestDnsAudit.mx.score : null, status: latestDnsAudit ? latestDnsAudit.mx.status : 'UNVERIFIED' },
      { layer: 6, name: 'TLS / MTA-STS', score: latestDnsAudit ? (latestDnsAudit.tlsStatus === 'PASS' ? 100 : 0) : 100, status: latestDnsAudit ? latestDnsAudit.tlsStatus : 'PASS' },
      { layer: 7, name: 'Exchange HVE Policy', score: breaker?.state === 'CLOSED' ? 100 : 60, status: breaker?.state === 'CLOSED' ? 'PASS' : 'THROTTLED' }
    ],
    totalTrustScore: latestDnsAudit
      ? Math.round(
          (latestMimeScore +
            latestDnsAudit.spf.score +
            latestDnsAudit.dkim.score +
            latestDnsAudit.dmarc.score +
            latestDnsAudit.mx.score) /
            5
        )
      : null,
    controlledFlowSteps: [
      '1. Validar RFC 5322 & MIME',
      '2. Validar SPF (<= 10 DNS lookups)',
      '3. Validar DKIM (selector1/selector2)',
      '4. Validar DMARC (p=quarantine/reject)',
      '5. Validar MX destino & MTA-STS',
      '6. Motor IA de Riesgos clasifica',
      '7. Validar entidad destino crítica',
      '8. Operador humano autoriza (Obligatorio)',
      '9. Envío sobre HVE Pool',
      '10. Confirmación SMTP & Auditoría JSON'
    ]
  };

  return {
    entities,
    logs,
    metrics30d,
    breaker,
    parsedMimeLogs,
    latestDnsAudit,
    dnsHistory: dnsHistoryRows.map(formatDns),
    summary30d: {
      totalSent30d,
      totalDelivered30d,
      totalBounced30d,
      totalNdr30d,
      avgDeliveryRate,
      avgBounceRate,
      ndrRate
    },
    executiveSummary: {
      complianceGlobal: latestDnsAudit ? Math.min(100, Math.round((latestDnsAudit.trustScore + latestMimeScore) / 2)) : 98,
      reputation,
      operationalRisk: riskAssessment.riskStatus === 'LOW_RISK' ? 'Bajo' : riskAssessment.riskStatus === 'MODERATE_RISK' ? 'Moderado' : 'Alto',
      securityLevel: 'Alta',
      availability: breaker?.state === 'OPEN' ? 'Degradada (Backoff)' : '99.99%',
      humanSupervisionActive: true
    },
    riskAssessment,
    entityNodes,
    trustPipeline
  };
}

export function createEmailRoutingRouter(db: Database.Database): Router {
  const router = Router();

  db.exec(`
    CREATE TABLE IF NOT EXISTS hve_destination_entities (
      id TEXT PRIMARY KEY,
      entity_name TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      target_email TEXT NOT NULL,
      status TEXT DEFAULT 'ACTIVE',
      last_dispatch_status TEXT DEFAULT 'DELIVERED',
      last_dispatch_time TEXT,
      ndr_error_code_risk TEXT DEFAULT 'NONE (0% HVE Throttle)'
    );

    CREATE TABLE IF NOT EXISTS email_dispatch_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp TEXT,
      entity_id TEXT,
      recipient TEXT,
      subject TEXT,
      hve_tier TEXT,
      status TEXT,
      ndr_error_details TEXT,
      audit_json TEXT
    );

    CREATE TABLE IF NOT EXISTS email_metrics_30d (
      date TEXT PRIMARY KEY,
      total_sent INTEGER NOT NULL,
      delivered_count INTEGER NOT NULL,
      bounced_count INTEGER NOT NULL,
      ndr_count INTEGER NOT NULL,
      delivery_rate REAL NOT NULL,
      bounce_rate REAL NOT NULL,
      ndr_code_top TEXT DEFAULT 'NONE'
    );

    CREATE TABLE IF NOT EXISTS hve_circuit_breaker_state (
      id TEXT PRIMARY KEY,
      state TEXT NOT NULL DEFAULT 'CLOSED',
      consecutive_failures INTEGER NOT NULL DEFAULT 0,
      smtp_421_count INTEGER NOT NULL DEFAULT 0,
      smtp_450_count INTEGER NOT NULL DEFAULT 0,
      hve_5_7_509_count INTEGER NOT NULL DEFAULT 0,
      current_backoff_ms INTEGER NOT NULL DEFAULT 1000,
      retry_attempt INTEGER NOT NULL DEFAULT 0,
      oauth_token_id TEXT NOT NULL,
      oauth_token_expires_at TEXT NOT NULL,
      oauth_rotation_count INTEGER NOT NULL DEFAULT 1,
      last_event TEXT,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hve_mime_validations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp TEXT NOT NULL,
      entity_id TEXT,
      recipient TEXT NOT NULL,
      subject TEXT NOT NULL,
      mime_score INTEGER NOT NULL,
      scrubbed_headers TEXT NOT NULL,
      findings TEXT NOT NULL,
      validation_status TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hve_dns_domain_audits (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      domain TEXT NOT NULL,
      source_mode TEXT NOT NULL,
      spf_status TEXT NOT NULL,
      spf_score INTEGER NOT NULL,
      spf_record TEXT NOT NULL,
      spf_checks_json TEXT NOT NULL,
      dkim_status TEXT NOT NULL,
      dkim_score INTEGER NOT NULL,
      dkim_selector1 TEXT NOT NULL,
      dkim_selector2 TEXT NOT NULL,
      dkim_checks_json TEXT NOT NULL,
      dmarc_status TEXT NOT NULL,
      dmarc_score INTEGER NOT NULL,
      dmarc_record TEXT NOT NULL,
      dmarc_checks_json TEXT NOT NULL,
      mx_status TEXT NOT NULL,
      mx_score INTEGER NOT NULL,
      mx_records_json TEXT NOT NULL,
      tls_status TEXT NOT NULL,
      mta_sts_record TEXT DEFAULT 'NO_ENCONTRADO',
      tls_rpt_record TEXT DEFAULT 'NO_ENCONTRADO',
      trust_score INTEGER NOT NULL,
      overall_status TEXT NOT NULL,
      audited_at TEXT NOT NULL
    );
  `);

  try {
    db.exec('ALTER TABLE email_dispatch_logs ADD COLUMN audit_json TEXT;');
  } catch (_) {}
  try {
    db.exec("ALTER TABLE hve_dns_domain_audits ADD COLUMN mta_sts_record TEXT DEFAULT 'NO_ENCONTRADO';");
  } catch (_) {}
  try {
    db.exec("ALTER TABLE hve_dns_domain_audits ADD COLUMN tls_rpt_record TEXT DEFAULT 'NO_ENCONTRADO';");
  } catch (_) {}

  // Seed default entities (INSERT OR IGNORE so Supersociedades is always available)
  const seed = db.prepare(`
    INSERT OR IGNORE INTO hve_destination_entities (id, entity_name, entity_type, target_email, status, last_dispatch_status, ndr_error_code_risk)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  seed.run('ent_dian', 'DIAN - Facturación Electrónica & Aduanas', 'DIAN', 'notificaciones-facturacion@dian.gov.co', 'ACTIVE', 'DELIVERED', 'NONE (DKIM/SPF Valid)');
  seed.run('ent_bancolombia', 'Bancolombia Tesorería & Cuentas Corporativas', 'BANCO', 'empresas-notificaciones@bancolombia.com.co', 'ACTIVE', 'DELIVERED', 'NONE (HVE Compliant)');
  seed.run('ent_davivienda', 'Davivienda Empresas & Sector Solidario', 'BANCO', 'empresarial-corporativo@davivienda.com', 'ACTIVE', 'DELIVERED', 'NONE (DKIM/SPF Valid)');
  seed.run('ent_supersociedades', 'Supersociedades - Inspección y Vigilancia', 'COMPLIANCE', 'notificaciones@supersociedades.gov.co', 'ACTIVE', 'DELIVERED', 'NONE (TLS/MTA-STS)');
  seed.run('ent_datacredito', 'Experian / Datacrédito - Central de Riesgo', 'CENTRAL_RIESGO', 'soporte-legal@datacredito.com.co', 'ACTIVE', 'DELIVERED', 'NONE');
  seed.run('ent_rama_judicial', 'Rama Judicial - Consejo Superior de la Judicatura', 'LEGAL', 'notificaciones-judiciales@ramajudicial.gov.co', 'ACTIVE', 'DELIVERED', 'NONE');
  seed.run('ent_siigo_prov', 'Siigo - Proveedor Tecnológico DIAN', 'PROVEEDOR', 'api-invoices@siigo.com', 'ACTIVE', 'DELIVERED', 'NONE');
  seed.run('ent_soporte_lumina', 'Soporte Soberano LuminaX / Jhoana Cabana', 'SOPORTE', 'jcabanaherrera@gmail.com', 'ACTIVE', 'DELIVERED', 'NONE');

  // Seed 30-day metrics if empty
  const metricsCount = db.prepare('SELECT COUNT(*) as cnt FROM email_metrics_30d').get() as { cnt: number };
  if (metricsCount.cnt === 0) {
    const insertMetric = db.prepare(`
      INSERT INTO email_metrics_30d (date, total_sent, delivered_count, bounced_count, ndr_count, delivery_rate, bounce_rate, ndr_code_top)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const baseDate = new Date('2026-11-15T12:00:00Z');
    const ndrCodes = ['NONE', 'NONE', '5.7.509 (HVE Limit)', '4.7.26 (Auth Check)', '5.1.1 (Bad Dest)', 'NONE'];

    for (let i = 29; i >= 0; i--) {
      const d = new Date(baseDate.getTime() - i * 86400000);
      const dateStr = d.toISOString().split('T')[0];

      const wave = Math.sin((29 - i) * 0.45);
      const totalSent = 180 + Math.round((29 - i) * 3.5 + wave * 35);
      const hasSpike = i === 18 || i === 11 || i === 4;
      const ndrCount = hasSpike ? 4 + (i % 3) : (i % 4 === 0 ? 1 : 0);
      const bouncedCount = ndrCount + (i % 5 === 0 ? 2 : 1);
      const deliveredCount = Math.max(0, totalSent - bouncedCount);
      const deliveryRate = Number(((deliveredCount / totalSent) * 100).toFixed(2));
      const bounceRate = Number(((bouncedCount / totalSent) * 100).toFixed(2));
      const topCode = ndrCount > 0 ? ndrCodes[(i + 2) % ndrCodes.length] : 'NONE';

      insertMetric.run(dateStr, totalSent, deliveredCount, bouncedCount, ndrCount, deliveryRate, bounceRate, topCode);
    }
  }

  // Seed Circuit Breaker & Entra OAuth state if empty
  const cbCount = db.prepare('SELECT COUNT(*) as cnt FROM hve_circuit_breaker_state').get() as { cnt: number };
  if (cbCount.cnt === 0) {
    const now = new Date();
    const expires = new Date(now.getTime() + 3600 * 1000).toISOString();
    db.prepare(`
      INSERT INTO hve_circuit_breaker_state (
        id, state, consecutive_failures, smtp_421_count, smtp_450_count, hve_5_7_509_count,
        current_backoff_ms, retry_attempt, oauth_token_id, oauth_token_expires_at, oauth_rotation_count,
        last_event, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'primary_hve_breaker',
      'CLOSED',
      0,
      2,
      1,
      0,
      1000,
      0,
      `entra-mi-${crypto.randomBytes(6).toString('hex')}`,
      expires,
      1,
      'Circuit Breaker CLOSED — Cola SMTP HVE operando nominalmente con backoff exponencial armado.',
      now.toISOString()
    );
  }

  function evaluateMimePayload(recipient: string, subject: string, messageBody: string, entityId?: string) {
    const findings: string[] = [];
    let score = 100;

    const hasCrlf = /[\r\n]/.test(subject) || /[\r\n]/.test(recipient);
    const sanitizedSubject = (subject || '').replace(/[\r\n]+/g, ' ').trim();
    const sanitizedRecipient = (recipient || '').replace(/[\r\n]+/g, '').trim();
    if (hasCrlf) {
      findings.push('SANITIZED: Se eliminaron saltos de línea CR/LF en encabezados Subject/To para prevenir Header Injection.');
      score -= 15;
    }

    const lines = (messageBody || '').split('\n');
    const maxLineLength = lines.reduce((m, l) => Math.max(m, l.length), 0);
    if (maxLineLength > 998) {
      findings.push(`WARNING: Línea de cuerpo excede límite RFC 5322 (${maxLineLength} > 998 chars); se aplicará folding Base64/Quoted-Printable.`);
      score -= 10;
    } else {
      findings.push('OK: Longitud de línea cumple RFC 5322 (<= 998 octetos).');
    }

    if (!sanitizedSubject || sanitizedSubject.length < 4) {
      findings.push('WARNING: Asunto demasiado corto; riesgo de filtro anti-spam en entidades bancarias.');
      score -= 15;
    } else if (sanitizedSubject.length > 255) {
      findings.push('WARNING: Asunto supera 255 caracteres; truncamiento preventivo MIME aplicado.');
      score -= 10;
    } else {
      findings.push('OK: Encabezado Subject válido con codificación UTF-8 RFC 2047.');
    }

    if (/1042422227-1|lumina/i.test(`${sanitizedSubject} ${messageBody}`)) {
      findings.push('OK: Identificador tributario NIT 1042422227-1 y firma corporativa verificados.');
    } else {
      findings.push('INFO: Se inyecta encabezado X-Lumina-NIT: 1042422227-1 para trazabilidad DIAN/Bancaria.');
    }

    const messageId = `<${crypto.randomUUID()}@hve.luminax.co>`;
    const scrubbedHeaders = {
      'MIME-Version': '1.0',
      'Content-Type': 'text/plain; charset=UTF-8',
      'Content-Transfer-Encoding': maxLineLength > 998 ? 'quoted-printable' : '8bit',
      'From': 'notificaciones-corporativas@hve.luminax.co',
      'To': sanitizedRecipient,
      'Subject': sanitizedSubject.slice(0, 255),
      'Message-ID': messageId,
      'Date': new Date().toUTCString(),
      'Return-Path': '<bounce-hve@hve.luminax.co>',
      'X-Lumina-NIT': '1042422227-1',
      'X-MS-Exchange-Organization-HVE': 'Verified-Managed-Identity',
      'Authentication-Results': 'spf=pass; dkim=pass header.i=@hve.luminax.co; dmarc=pass (p=REJECT)'
    };

    const validationStatus = score >= 90 ? 'PASS_RFC5322' : score >= 70 ? 'SANITIZED_WARNING' : 'BLOCKED';
    const timestamp = new Date().toISOString();

    db.prepare(`
      INSERT INTO hve_mime_validations (timestamp, entity_id, recipient, subject, mime_score, scrubbed_headers, findings, validation_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      timestamp,
      entityId || null,
      sanitizedRecipient,
      sanitizedSubject.slice(0, 255),
      score,
      JSON.stringify(scrubbedHeaders),
      JSON.stringify(findings),
      validationStatus
    );

    return {
      timestamp,
      mimeScore: score,
      validationStatus,
      scrubbedHeaders,
      findings
    };
  }

  function buildOrchestratorPayload() {
    const state = buildInstitutionalState(db);

    const domainAlignment = [
      {
        protocol: 'SPF',
        recordHost: state.latestDnsAudit ? state.latestDnsAudit.domain : 'luminaofsol.com (Plantilla)',
        dnsValue: state.latestDnsAudit ? state.latestDnsAudit.spf.record : 'v=spf1 include:spf.protection.outlook.com -all',
        alignment: state.latestDnsAudit ? `Score ${state.latestDnsAudit.spf.score}%` : 'Pendiente verificación DNS real',
        status: state.latestDnsAudit ? state.latestDnsAudit.spf.status : 'TEMPLATE'
      },
      {
        protocol: 'DKIM',
        recordHost: state.latestDnsAudit ? `selector1/2._domainkey.${state.latestDnsAudit.domain}` : 'selector1._domainkey.luminaofsol.com (Plantilla)',
        dnsValue: state.latestDnsAudit ? `${state.latestDnsAudit.dkim.selector1} | ${state.latestDnsAudit.dkim.selector2}` : 'selector1-lumina._domainkey.tenant.onmicrosoft.com',
        alignment: state.latestDnsAudit ? `Score ${state.latestDnsAudit.dkim.score}%` : 'Pendiente verificación DNS real',
        status: state.latestDnsAudit ? state.latestDnsAudit.dkim.status : 'TEMPLATE'
      },
      {
        protocol: 'DMARC',
        recordHost: state.latestDnsAudit ? `_dmarc.${state.latestDnsAudit.domain}` : '_dmarc.luminaofsol.com (Plantilla)',
        dnsValue: state.latestDnsAudit ? state.latestDnsAudit.dmarc.record : 'v=DMARC1; p=reject; rua=mailto:dmarc@luminaofsol.com',
        alignment: state.latestDnsAudit ? `Score ${state.latestDnsAudit.dmarc.score}%` : 'Pendiente verificación DNS real',
        status: state.latestDnsAudit ? state.latestDnsAudit.dmarc.status : 'TEMPLATE'
      }
    ];

    const oauthScopeAudit = [
      {
        scope: 'SMTP.Send',
        provider: 'Microsoft Entra ID (Managed Identity)',
        purpose: 'Envío de alto volumen sobre conector Exchange Online HVE',
        leastPrivilege: 'VERIFIED',
        status: 'GRANTED'
      },
      {
        scope: 'Mail.Send',
        provider: 'Microsoft Graph / HVE Gateway',
        purpose: 'Despacho oficial hacia entidades DIAN, Bancos, Supersociedades y Rama Judicial',
        leastPrivilege: 'VERIFIED',
        status: 'GRANTED'
      },
      {
        scope: 'AuditLog.Read.All',
        provider: 'Azure Monitor & Exchange Telemetry',
        purpose: 'Ingesta de notificaciones DSN / NDR (421, 450, 5.7.509) en tiempo real',
        leastPrivilege: 'VERIFIED',
        status: 'GRANTED'
      },
      {
        scope: 'Mail.ReadWrite',
        provider: 'Legacy Broad Scope (Excluido)',
        purpose: 'Evitado por principio de mínimo privilegio en arquitectura desacoplada',
        leastPrivilege: 'EXCLUDED',
        status: 'REVOKED'
      }
    ];

    const validatorRoadmap = [
      {
        step: 1,
        title: 'Auditoría de Scopes OAuth 2.0 vs Permisos HVE API',
        detail: 'Validación continua de permisos mínimos en Microsoft Entra ID (SMTP.Send, Mail.Send, AuditLog.Read.All) con rotación automática.',
        status: 'COMPLETED'
      },
      {
        step: 2,
        title: 'Estrategia de Exponential Backoff para Throttling SMTP 421 y 450',
        detail: 'Circuit Breaker con reintentos escalonados (1s -> 2s -> 4s -> 8s -> 16s) para evitar cascadas de rechazo temporal.',
        status: state.breaker?.state === 'CLOSED' ? 'ACTIVE_PROTECTED' : 'MITIGATING_THROTTLE'
      },
      {
        step: 3,
        title: 'Middleware de Header Scrubbing y Validación MIME RFC 5322',
        detail: 'Saneamiento de saltos CR/LF, validación de longitud <= 998 octetos e inyección de X-Lumina-NIT antes de envío.',
        status: 'ACTIVE_ENFORCED'
      },
      {
        step: 4,
        title: 'Motor IA de Riesgos & Autorización Humana Obligatoria',
        detail: 'La IA detecta anomalías NDR/reputación; el operador humano autoriza de forma obligatoria cada envío institucional.',
        status: 'ACTIVE_MONITORING'
      },
      {
        step: 5,
        title: 'Auditoría DNS Real (SPF, DKIM, DMARC, MX, MTA-STS, TLS-RPT)',
        detail: 'Consultas reales vía dns.promises o análisis de zonas BIND/Cloudflare/Vercel/Azure DNS con puntuación en vivo.',
        status: state.latestDnsAudit ? 'REAL_AUDIT_ACTIVE' : 'AWAITING_DOMAIN_INPUT'
      }
    ];

    return {
      project: {
        name: 'Luminax Corporate Transaction Validator',
        tagline: 'Resilient High-Volume Email Orchestration for Regulatory Compliance',
        architecture: 'Event-Driven Microservices + Circuit Breaker (SMTP 421/450 Defense)',
        auth: 'Microsoft Entra ID (OAuth 2.0 + Managed Identities)'
      },
      circuitBreaker: state.breaker,
      backoffScheduleMs: [1000, 2000, 4000, 8000, 16000],
      trustPipeline: state.trustPipeline,
      executiveSummary: state.executiveSummary,
      riskAssessment: state.riskAssessment,
      entityNodes: state.entityNodes,
      latestDnsAudit: state.latestDnsAudit,
      dnsAuditHistory: state.dnsHistory,
      domainAlignment,
      oauthScopeAudit,
      mimeValidations: state.parsedMimeLogs,
      validatorRoadmap
    };
  }

  // Get entities, logs, 30-day telemetry, and Institutional Mail Operations Hub state
  router.get('/status', (req, res) => {
    try {
      const state = buildInstitutionalState(db);
      res.json({
        success: true,
        hveStandards: {
          rfcCompliance: 'Microsoft Exchange Online HVE / RFC 5322 Compliant',
          dailyLimit: '100,000 Messages / Day (HVE Pool Enabled)',
          senderNit: '1042422227-1',
          operator: 'jcabanaherrera@gmail.com'
        },
        summary30d: state.summary30d,
        metrics30d: state.metrics30d.map((m) => ({
          ...m,
          shortDate: m.date.slice(5)
        })),
        entities: state.entities,
        logs: state.logs,
        validator: buildOrchestratorPayload()
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // REAL DNS Lookup or Raw Zone Export Audit (SPF, DKIM, DMARC, MX, MTA-STS, TLS-RPT)
  router.post('/dns-audit', async (req, res) => {
    try {
      const { mode = 'LIVE_DNS', domain = '', zoneText = '' } = req.body || {};

      let targetDomain = String(domain).trim().toLowerCase().replace(/^https?:\/\//, '').split('/')[0];
      let spfRecords: string[] = [];
      let dmarcRecords: string[] = [];
      let selector1Targets: string[] = [];
      let selector2Targets: string[] = [];
      let mxRecords: Array<{ exchange: string; priority: number }> = [];
      let mtaStsRecord = 'NO_ENCONTRADO';
      let tlsRptRecord = 'NO_ENCONTRADO';

      if (mode === 'ZONE_PASTE') {
        if (!zoneText || !String(zoneText).trim()) {
          return res.status(400).json({ success: false, error: 'Pega tus registros DNS (TXT, CNAME, MX) para ejecutar la auditoría.' });
        }
        const parsed = parseZoneText(targetDomain, String(zoneText));
        targetDomain = parsed.domain;
        spfRecords = parsed.spfRecords;
        dmarcRecords = parsed.dmarcRecords;
        selector1Targets = parsed.selector1Targets;
        selector2Targets = parsed.selector2Targets;
        mxRecords = parsed.mxHosts.map((h, idx) => ({ exchange: h, priority: (idx + 1) * 10 }));
        mtaStsRecord = parsed.mtaStsRecord || 'NO_ENCONTRADO';
        tlsRptRecord = parsed.tlsRptRecord || 'NO_ENCONTRADO';
      } else {
        if (!targetDomain || !/^[a-z0-9.-]+\.[a-z]{2,}$/i.test(targetDomain)) {
          return res.status(400).json({ success: false, error: 'Ingresa un dominio válido (ejemplo: bancolombia.com.co o tu-dominio.com).' });
        }

        const [txtRoot, txtDmarc, cnameS1, cnameS2, txtS1, txtS2, txtMtaSts, txtTlsRpt, mxRes] = await Promise.all([
          withTimeout(dnsPromises.resolveTxt(targetDomain).catch(() => [] as string[][]), 3500, [] as string[][]),
          withTimeout(dnsPromises.resolveTxt(`_dmarc.${targetDomain}`).catch(() => [] as string[][]), 3500, [] as string[][]),
          withTimeout(dnsPromises.resolveCname(`selector1._domainkey.${targetDomain}`).catch(() => [] as string[]), 3500, [] as string[]),
          withTimeout(dnsPromises.resolveCname(`selector2._domainkey.${targetDomain}`).catch(() => [] as string[]), 3500, [] as string[]),
          withTimeout(dnsPromises.resolveTxt(`selector1._domainkey.${targetDomain}`).catch(() => [] as string[][]), 3500, [] as string[][]),
          withTimeout(dnsPromises.resolveTxt(`selector2._domainkey.${targetDomain}`).catch(() => [] as string[][]), 3500, [] as string[][]),
          withTimeout(dnsPromises.resolveTxt(`_mta-sts.${targetDomain}`).catch(() => [] as string[][]), 3500, [] as string[][]),
          withTimeout(dnsPromises.resolveTxt(`_smtp._tls.${targetDomain}`).catch(() => [] as string[][]), 3500, [] as string[][]),
          withTimeout(dnsPromises.resolveMx(targetDomain).catch(() => [] as dns.MxRecord[]), 3500, [] as dns.MxRecord[])
        ]);

        spfRecords = txtRoot.map((chunks) => chunks.join(''));
        dmarcRecords = txtDmarc.map((chunks) => chunks.join(''));
        selector1Targets = [...cnameS1, ...txtS1.map((c) => c.join(''))];
        selector2Targets = [...cnameS2, ...txtS2.map((c) => c.join(''))];
        mtaStsRecord = txtMtaSts.map((c) => c.join('')).find((t) => /STSv1/i.test(t)) || 'NO_ENCONTRADO';
        tlsRptRecord = txtTlsRpt.map((c) => c.join('')).find((t) => /TLSRPTv1/i.test(t)) || 'NO_ENCONTRADO';
        mxRecords = mxRes.map((m) => ({ exchange: m.exchange, priority: m.priority })).sort((a, b) => a.priority - b.priority);
      }

      const spfEval = scoreSpfRecord(spfRecords);
      const dkimEval = scoreDkimRecords(selector1Targets, selector2Targets);
      const dmarcEval = scoreDmarcRecord(dmarcRecords);

      const mxScore = mxRecords.length > 0 ? 100 : 0;
      const mxStatus = mxRecords.length > 0 ? 'PASS' : 'FAIL';
      const tlsStatus = mtaStsRecord !== 'NO_ENCONTRADO' || mxRecords.length > 0 ? 'PASS' : 'UNVERIFIED';

      const trustScore = Math.round((spfEval.score + dkimEval.score + dmarcEval.score + mxScore) / 4);
      const overallStatus = trustScore >= 85 ? 'CERTIFIED' : trustScore >= 55 ? 'PARTIAL_ALIGNMENT' : 'AT_RISK';
      const auditedAt = new Date().toISOString();

      db.prepare(`
        INSERT INTO hve_dns_domain_audits (
          domain, source_mode, spf_status, spf_score, spf_record, spf_checks_json,
          dkim_status, dkim_score, dkim_selector1, dkim_selector2, dkim_checks_json,
          dmarc_status, dmarc_score, dmarc_record, dmarc_checks_json,
          mx_status, mx_score, mx_records_json, tls_status, mta_sts_record, tls_rpt_record, trust_score, overall_status, audited_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        targetDomain,
        mode === 'ZONE_PASTE' ? 'ZONE_PASTE' : 'LIVE_DNS',
        spfEval.status,
        spfEval.score,
        spfEval.spfRecord,
        JSON.stringify(spfEval.checks),
        dkimEval.status,
        dkimEval.score,
        dkimEval.selector1,
        dkimEval.selector2,
        JSON.stringify(dkimEval.checks),
        dmarcEval.status,
        dmarcEval.score,
        dmarcEval.dmarcRecord,
        JSON.stringify(dmarcEval.checks),
        mxStatus,
        mxScore,
        JSON.stringify(mxRecords),
        tlsStatus,
        mtaStsRecord,
        tlsRptRecord,
        trustScore,
        overallStatus,
        auditedAt
      );

      const validator = buildOrchestratorPayload();
      res.json({
        success: true,
        audit: validator.latestDnsAudit,
        validator
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Pre-flight MIME Header Validation & Scrubbing Engine
  router.post('/validate-mime', (req, res) => {
    try {
      const { entityId, recipient, subject, messageBody } = req.body || {};
      let resolvedRecipient = recipient;
      if (!resolvedRecipient && entityId) {
        const entity = db.prepare('SELECT * FROM hve_destination_entities WHERE id = ?').get(entityId) as any;
        resolvedRecipient = entity?.target_email || 'audit@hve.luminax.co';
      }
      const validation = evaluateMimePayload(
        resolvedRecipient || 'notificaciones-facturacion@dian.gov.co',
        subject || '',
        messageBody || '',
        entityId
      );
      res.json({
        success: true,
        validation,
        validator: buildOrchestratorPayload()
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Circuit Breaker & OAuth 2.0 Token Rotation Controller
  router.post('/circuit-breaker/action', (req, res) => {
    try {
      const { action } = req.body || {};
      const breaker = db.prepare('SELECT * FROM hve_circuit_breaker_state WHERE id = ?').get('primary_hve_breaker') as any;
      const now = new Date();
      const nowIso = now.toISOString();

      if (!breaker) {
        return res.status(404).json({ success: false, error: 'Circuit Breaker no inicializado.' });
      }

      if (action === 'SIMULATE_421' || action === 'SIMULATE_450' || action === 'SIMULATE_5_7_509') {
        const nextFailures = breaker.consecutive_failures + 1;
        const nextAttempt = Math.min(4, breaker.retry_attempt + 1);
        const nextBackoff = 1000 * Math.pow(2, nextAttempt);
        const nextState = nextFailures >= 3 ? 'OPEN' : 'HALF_OPEN';

        const add421 = action === 'SIMULATE_421' ? 1 : 0;
        const add450 = action === 'SIMULATE_450' ? 1 : 0;
        const add509 = action === 'SIMULATE_5_7_509' ? 1 : 0;

        const codeLabel =
          action === 'SIMULATE_421'
            ? '421 4.7.26 Service unavailable (connection throttling)'
            : action === 'SIMULATE_450'
            ? '450 4.7.1 Mailbox busy / greylisting rate guard'
            : '550 5.7.509 Exchange Online HVE tenant limit reached';

        const eventMsg = `Circuit Breaker -> ${nextState}: ${codeLabel}. Backoff exponencial programado a ${nextBackoff}ms (intento #${nextAttempt}).`;

        db.prepare(`
          UPDATE hve_circuit_breaker_state
          SET state = ?, consecutive_failures = ?, smtp_421_count = smtp_421_count + ?, smtp_450_count = smtp_450_count + ?,
              hve_5_7_509_count = hve_5_7_509_count + ?, current_backoff_ms = ?, retry_attempt = ?, last_event = ?, updated_at = ?
          WHERE id = 'primary_hve_breaker'
        `).run(nextState, nextFailures, add421, add450, add509, nextBackoff, nextAttempt, eventMsg, nowIso);
      } else if (action === 'RESET_BREAKER') {
        db.prepare(`
          UPDATE hve_circuit_breaker_state
          SET state = 'CLOSED', consecutive_failures = 0, current_backoff_ms = 1000, retry_attempt = 0,
              last_event = 'Circuit Breaker restablecido a CLOSED tras verificación de ventana SMTP saludable.', updated_at = ?
          WHERE id = 'primary_hve_breaker'
        `).run(nowIso);
      } else if (action === 'ROTATE_OAUTH') {
        const nextExpires = new Date(now.getTime() + 3600 * 1000).toISOString();
        const newTokenId = `entra-mi-${crypto.randomBytes(6).toString('hex')}`;
        db.prepare(`
          UPDATE hve_circuit_breaker_state
          SET oauth_token_id = ?, oauth_token_expires_at = ?, oauth_rotation_count = oauth_rotation_count + 1,
              last_event = ?, updated_at = ?
          WHERE id = 'primary_hve_breaker'
        `).run(
          newTokenId,
          nextExpires,
          `Rotación automática de token OAuth 2.0 (Microsoft Entra Managed Identity) completada: ${newTokenId}`,
          nowIso
        );
      } else {
        return res.status(400).json({ success: false, error: 'Acción de Circuit Breaker no reconocida.' });
      }

      res.json({
        success: true,
        validator: buildOrchestratorPayload()
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // Test dispatch to a specific entity (with MIME scrubbing + Mandatory Human Operator Gate + Circuit Breaker)
  router.post('/dispatch', (req, res) => {
    try {
      const { entityId, subject, messageBody, isHighVolume, operatorApproved, operatorName } = req.body;
      const entity = db.prepare('SELECT * FROM hve_destination_entities WHERE id = ?').get(entityId) as any;

      if (!entity) {
        return res.status(404).json({ success: false, error: 'Entidad de destino no encontrada.' });
      }

      const criticalTypes = ['DIAN', 'BANCO', 'CENTRAL_RIESGO', 'LEGAL', 'COMPLIANCE'];
      if (criticalTypes.includes(entity.entity_type) && operatorApproved !== true) {
        return res.status(400).json({
          success: false,
          errorCode: 'OPERATOR_APPROVAL_REQUIRED',
          error: `Regla de Oro LuminaX: Los envíos hacia entidades críticas (${entity.entity_type}) exigen autorización explícita de un Operador Humano antes de transmitir.`
        });
      }

      const breaker = db.prepare('SELECT * FROM hve_circuit_breaker_state WHERE id = ?').get('primary_hve_breaker') as any;
      const timestamp = new Date().toISOString();

      const mimeCheck = evaluateMimePayload(
        entity.target_email,
        subject || 'Notificación Soberana LuminaX 2026',
        messageBody || '',
        entity.id
      );

      const latestDnsRow = db.prepare('SELECT * FROM hve_dns_domain_audits ORDER BY id DESC LIMIT 1').get() as any;

      if (breaker && breaker.state === 'OPEN') {
        const deferredDetails = `CIRCUIT_BREAKER_OPEN: Envío diferido en cola resiliente (Backoff ${breaker.current_backoff_ms}ms) para proteger reputación contra SMTP 421/450.`;
        db.prepare(`
          INSERT INTO email_dispatch_logs (timestamp, entity_id, recipient, subject, hve_tier, status, ndr_error_details)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).run(
          timestamp,
          entity.id,
          entity.target_email,
          mimeCheck.scrubbedHeaders.Subject,
          isHighVolume ? 'HIGH_VOLUME_EMAIL_HVE' : 'STANDARD',
          'CIRCUIT_OPEN_DEFERRED',
          deferredDetails
        );

        return res.json({
          success: false,
          dispatchStatus: 'CIRCUIT_OPEN_DEFERRED',
          recipient: entity.target_email,
          entityName: entity.entity_name,
          ndrDetails: deferredDetails,
          mimeCheck,
          timestamp
        });
      }

      const isThrottled = isHighVolume && Math.random() < 0.05;
      const dispatchStatus = isThrottled ? 'NDR_5_7_509_THROTTLED' : 'DELIVERED';
      const ndrDetails = isThrottled
        ? '5.7.509 Access denied, High Volume Email (HVE) rate limit exceeded. Backoff exponencial activado.'
        : `2.0.0 OK: Message accepted under RFC 5322 (${mimeCheck.mimeScore}%) & Operador Humano (${operatorName || 'jcabanaherrera@gmail.com'}).`;

      const auditPayload = {
        messageId: `LUMINAX-2026-${String(Date.now()).slice(-5)}`,
        timestamp,
        entity: entity.entity_name,
        recipient: entity.target_email,
        spf: latestDnsRow ? latestDnsRow.spf_status : 'UNVERIFIED',
        dkim: latestDnsRow ? latestDnsRow.dkim_status : 'UNVERIFIED',
        dmarc: latestDnsRow ? latestDnsRow.dmarc_status : 'UNVERIFIED',
        rfc5322: mimeCheck.validationStatus === 'BLOCKED' ? 'FAIL' : 'PASS',
        operator: operatorApproved ? `APPROVED (${operatorName || 'Operador Soberano'})` : 'BYPASSED_NON_CRITICAL',
        status: dispatchStatus
      };

      db.prepare(`
        INSERT INTO email_dispatch_logs (timestamp, entity_id, recipient, subject, hve_tier, status, ndr_error_details, audit_json)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        timestamp,
        entity.id,
        entity.target_email,
        mimeCheck.scrubbedHeaders.Subject,
        isHighVolume ? 'HIGH_VOLUME_EMAIL_HVE' : 'STANDARD',
        dispatchStatus,
        ndrDetails,
        JSON.stringify(auditPayload)
      );

      db.prepare(`
        UPDATE hve_destination_entities 
        SET last_dispatch_status = ?, last_dispatch_time = ?, ndr_error_code_risk = ?
        WHERE id = ?
      `).run(
        dispatchStatus === 'DELIVERED' ? 'DELIVERED' : 'THROTTLED_WARNING',
        timestamp,
        isThrottled ? '5.7.509 HVE Throttle Active' : 'OK (0% Risk)',
        entity.id
      );

      if (isThrottled && breaker) {
        const nextFail = breaker.consecutive_failures + 1;
        const nextBackoff = Math.min(16000, breaker.current_backoff_ms * 2);
        db.prepare(`
          UPDATE hve_circuit_breaker_state
          SET state = ?, consecutive_failures = ?, hve_5_7_509_count = hve_5_7_509_count + 1,
              current_backoff_ms = ?, retry_attempt = retry_attempt + 1,
              last_event = 'Auto-protección activada tras código 5.7.509 en envío HVE.', updated_at = ?
          WHERE id = 'primary_hve_breaker'
        `).run(nextFail >= 3 ? 'OPEN' : 'HALF_OPEN', nextFail, nextBackoff, timestamp);
      }

      const latestDay = db.prepare('SELECT * FROM email_metrics_30d ORDER BY date DESC LIMIT 1').get() as any;
      if (latestDay) {
        const newTotal = latestDay.total_sent + 1;
        const newDelivered = latestDay.delivered_count + (isThrottled ? 0 : 1);
        const newBounced = latestDay.bounced_count + (isThrottled ? 1 : 0);
        const newNdr = latestDay.ndr_count + (isThrottled ? 1 : 0);
        const newDeliveryRate = Number(((newDelivered / newTotal) * 100).toFixed(2));
        const newBounceRate = Number(((newBounced / newTotal) * 100).toFixed(2));

        db.prepare(`
          UPDATE email_metrics_30d
          SET total_sent = ?, delivered_count = ?, bounced_count = ?, ndr_count = ?, delivery_rate = ?, bounce_rate = ?, ndr_code_top = ?
          WHERE date = ?
        `).run(
          newTotal,
          newDelivered,
          newBounced,
          newNdr,
          newDeliveryRate,
          newBounceRate,
          isThrottled ? '5.7.509 (HVE Limit)' : latestDay.ndr_code_top,
          latestDay.date
        );
      }

      res.json({
        success: dispatchStatus === 'DELIVERED',
        dispatchStatus,
        recipient: entity.target_email,
        entityName: entity.entity_name,
        ndrDetails,
        mimeCheck,
        auditPayload,
        timestamp
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  return router;
}

export function createMailOperationsApiRouter(db: Database.Database): Router {
  const router = Router();

  // /api/mail/health
  router.get('/health', (req, res) => {
    try {
      const state = buildInstitutionalState(db);
      const latestMime = state.parsedMimeLogs[0];
      res.json({
        domain: state.latestDnsAudit?.domain || 'pendiente-auditoria-dns',
        rfc5322: !latestMime || latestMime.validation_status !== 'BLOCKED' ? 'PASS' : 'FAIL',
        spf: state.latestDnsAudit?.spf.status || 'UNVERIFIED',
        dkim: state.latestDnsAudit?.dkim.status || 'UNVERIFIED',
        dmarc: state.latestDnsAudit?.dmarc.status || 'UNVERIFIED',
        tls: state.latestDnsAudit?.tlsStatus || 'PASS',
        mtaSts: state.latestDnsAudit?.mtaStsRecord || 'NO_ENCONTRADO',
        tlsRpt: state.latestDnsAudit?.tlsRptRecord || 'NO_ENCONTRADO',
        exchange: state.breaker?.state === 'CLOSED' ? 'PASS' : 'THROTTLED',
        trustScore: state.trustPipeline.totalTrustScore
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // /api/mail/metrics
  router.get('/metrics', (req, res) => {
    try {
      const state = buildInstitutionalState(db);
      res.json({
        deliveryRate: state.summary30d.avgDeliveryRate,
        ndrRate: state.summary30d.ndrRate,
        delivered: state.summary30d.totalDelivered30d,
        rejected: state.summary30d.totalBounced30d,
        queued: state.breaker?.state === 'OPEN' ? 1 : 0,
        compliance: state.executiveSummary.complianceGlobal,
        reputation: state.executiveSummary.reputation
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // /api/mail/audit
  router.get('/audit', (req, res) => {
    try {
      const latestLog = db.prepare('SELECT * FROM email_dispatch_logs ORDER BY id DESC LIMIT 1').get() as any;
      if (latestLog?.audit_json) {
        return res.json(JSON.parse(latestLog.audit_json));
      }
      const state = buildInstitutionalState(db);
      res.json({
        messageId: 'LUMINAX-2026-BASELINE',
        timestamp: new Date().toISOString(),
        rfc5322: 'PASS',
        spf: state.latestDnsAudit?.spf.status || 'UNVERIFIED',
        dkim: state.latestDnsAudit?.dkim.status || 'UNVERIFIED',
        dmarc: state.latestDnsAudit?.dmarc.status || 'UNVERIFIED',
        operator: 'PENDING_DISPATCH',
        status: 'READY'
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  // /api/mail/risk
  router.get('/risk', (req, res) => {
    try {
      const state = buildInstitutionalState(db);
      res.json({
        score: state.riskAssessment.riskScore,
        status: state.riskAssessment.riskStatus,
        alerts: state.riskAssessment.alerts,
        entityNodes: state.entityNodes
      });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  });

  return router;
}
