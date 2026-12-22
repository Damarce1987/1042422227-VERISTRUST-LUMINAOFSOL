import { Router } from 'express';
import Database from 'better-sqlite3';
import crypto from 'crypto';

export const PPR_STATES = [
  'BORRADOR',
  'DOCUMENTADO',
  'VALIDADO',
  'APROBADO',
  'PAGADO',
  'CONCILIADO',
  'AUDITADO',
  'CERRADO',
] as const;

export type PprState = (typeof PPR_STATES)[number];

export const PAYMENT_MODES = [
  'TRANSFERENCIA',
  'COMPENSACION',
  'CAJA',
  'CRIPTO',
  'INTERNO',
] as const;

export type PaymentMode = (typeof PAYMENT_MODES)[number];

export const RACI_ROLES = [
  'SUPER_ADMIN',
  'AUDITOR',
  'TESORERIA',
  'COMPRAS',
  'CONSULTA',
] as const;

export type RaciRole = (typeof RACI_ROLES)[number];

export const APPROVAL_STAGES = ['COMPRAS', 'TESORERIA', 'AUDITORIA'] as const;
export type ApprovalStage = (typeof APPROVAL_STAGES)[number];

export const EVIDENCE_CATALOG = [
  { type: 'FACTURA_PDF', label: 'Factura Electrónica PDF', category: 'DOCUMENTAL', weight: 10, ownerRole: 'COMPRAS' },
  { type: 'CUFE_DIAN', label: 'Validación CUFE DIAN', category: 'FISCAL', weight: 15, ownerRole: 'COMPRAS' },
  { type: 'XML_FE', label: 'XML UBL 2.1 Firmado', category: 'FISCAL', weight: 15, ownerRole: 'COMPRAS' },
  { type: 'ORDEN_COMPRA', label: 'Orden de Compra', category: 'DOCUMENTAL', weight: 10, ownerRole: 'COMPRAS' },
  { type: 'REMISION', label: 'Remisión de Almacén', category: 'INVENTARIO', weight: 10, ownerRole: 'COMPRAS' },
  { type: 'INVENTARIO_SKU', label: 'Ingreso Inventario SKU', category: 'INVENTARIO', weight: 10, ownerRole: 'COMPRAS' },
  { type: 'EGRESO_CONTABLE', label: 'Egreso Contable (Siigo)', category: 'TESORERIA', weight: 10, ownerRole: 'TESORERIA' },
  { type: 'COMPROBANTE_PAGO', label: 'Comprobante de Pago / ACH / TxHash', category: 'TESORERIA', weight: 10, ownerRole: 'TESORERIA' },
  { type: 'EXTRACTO_BANCARIO', label: 'Extracto Bancario Conciliado', category: 'CONCILIACION', weight: 5, ownerRole: 'TESORERIA' },
  { type: 'ACTA_AUDITORIA', label: 'Acta / Dictamen Auditoría', category: 'AUDITORIA', weight: 5, ownerRole: 'AUDITOR' },
  { type: 'BLOCKCHAIN_SETTLEMENT', label: 'Liquidación On-Chain Lumina Bridge (Solana)', category: 'BLOCKCHAIN', weight: 10, ownerRole: 'TESORERIA' },
] as const;

export type EvidenceType = (typeof EVIDENCE_CATALOG)[number]['type'];

export type RiskBand = 'RIESGO_ALTO' | 'RIESGO_MEDIO' | 'CONFIABLE' | 'AUDITADO';

export interface ScoreBreakdownItem {
  type: EvidenceType;
  label: string;
  category: string;
  weight: number;
  earned: number;
  present: boolean;
  verified: boolean;
  referenceCode: string | null;
}

export interface ScoreResult {
  score: number;
  riskBand: RiskBand;
  riskLabel: string;
  breakdown: ScoreBreakdownItem[];
}

export function classifyRiskBand(score: number): { riskBand: RiskBand; riskLabel: string } {
  if (score >= 90) return { riskBand: 'AUDITADO', riskLabel: 'Auditado' };
  if (score >= 70) return { riskBand: 'CONFIABLE', riskLabel: 'Confiable' };
  if (score >= 40) return { riskBand: 'RIESGO_MEDIO', riskLabel: 'Riesgo Medio' };
  return { riskBand: 'RIESGO_ALTO', riskLabel: 'Riesgo Alto' };
}

export function computeAuditScore(
  evidences: Array<{ evidence_type: string; verified: number | boolean; reference_code?: string | null }>
): ScoreResult {
  let score = 0;
  const breakdown: ScoreBreakdownItem[] = EVIDENCE_CATALOG.map((item) => {
    const matches = evidences.filter((e) => e.evidence_type === item.type);
    const verifiedMatch = matches.find((e) => Number(e.verified) === 1 || e.verified === true);
    const anyMatch = verifiedMatch || matches[0];
    const isVerified = Boolean(verifiedMatch);
    const earned = isVerified ? item.weight : 0;
    score += earned;
    return {
      type: item.type,
      label: item.label,
      category: item.category,
      weight: item.weight,
      earned,
      present: Boolean(anyMatch),
      verified: isVerified,
      referenceCode: anyMatch?.reference_code || null,
    };
  });

  const cappedScore = Math.min(100, score);
  const { riskBand, riskLabel } = classifyRiskBand(cappedScore);
  return { score: cappedScore, riskBand, riskLabel, breakdown };
}

export function computeCanonicalExpedienteHash(payload: {
  pprCode: string;
  veritrustId: string;
  invoiceNumber: string;
  supplierNit: string;
  cufe: string | null;
  grossAmount: number;
  netPayable: number;
  currency: string;
  status: string;
  auditScore: number;
  paymentMode: string | null;
  paymentReference: string | null;
  siigoEgresoNumber: string | null;
  bankExtractRef: string | null;
  evidences: Array<{ evidence_type: string; file_hash_sha256: string; verified: number; reference_code: string | null }>;
  approvals: Array<{ stage: string; actor_role: string; decision: string; signature_hash: string }>;
}): string {
  const canonical = {
    pprCode: payload.pprCode,
    veritrustId: payload.veritrustId,
    invoiceNumber: payload.invoiceNumber,
    supplierNit: payload.supplierNit,
    cufe: payload.cufe || null,
    grossAmount: Number(payload.grossAmount),
    netPayable: Number(payload.netPayable),
    currency: payload.currency,
    status: payload.status,
    auditScore: Number(payload.auditScore),
    paymentMode: payload.paymentMode || null,
    paymentReference: payload.paymentReference || null,
    siigoEgresoNumber: payload.siigoEgresoNumber || null,
    bankExtractRef: payload.bankExtractRef || null,
    evidences: [...payload.evidences]
      .map((e) => ({
        t: e.evidence_type,
        h: e.file_hash_sha256,
        v: Number(e.verified),
        r: e.reference_code || null,
      }))
      .sort((a, b) => `${a.t}:${a.h}`.localeCompare(`${b.t}:${b.h}`)),
    approvals: [...payload.approvals]
      .map((a) => ({
        s: a.stage,
        r: a.actor_role,
        d: a.decision,
        h: a.signature_hash,
      }))
      .sort((a, b) => `${a.s}:${a.h}`.localeCompare(`${b.s}:${b.h}`)),
  };

  return crypto.createHash('sha256').update(JSON.stringify(canonical)).digest('hex');
}

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function sanitizeText(raw: unknown, maxLen = 400): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

export function anchorPprToMainLedger(db: Database.Database, action: string, payload: Record<string, any>): string | null {
  try {
    const lastRow = db.prepare('SELECT hash FROM ledger ORDER BY id DESC LIMIT 1').get() as { hash?: string } | undefined;
    const prevHash = lastRow?.hash || '0';
    const dataStr = JSON.stringify({
      module: 'LUMINA_VERITRUST_PPR',
      action,
      ...payload,
      anchoredAt: new Date().toISOString(),
    });
    const info = db
      .prepare('INSERT INTO ledger (type, data, prev_hash, hash) VALUES (?, ?, ?, ?)')
      .run('ATTESTATION', dataStr, prevHash, 'TEMP');
    const newId = Number(info.lastInsertRowid);
    const inserted = db.prepare('SELECT timestamp FROM ledger WHERE id = ?').get(newId) as { timestamp?: string } | undefined;
    const finalHash = crypto
      .createHash('sha256')
      .update(`${newId}${inserted?.timestamp || ''}${'ATTESTATION'}${dataStr}${prevHash}`)
      .digest('hex');
    db.prepare('UPDATE ledger SET hash = ? WHERE id = ?').run(finalHash, newId);
    return finalHash;
  } catch {
    return null;
  }
}

export function initializePprSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS ppr_records (
      id TEXT PRIMARY KEY,
      ppr_code TEXT NOT NULL UNIQUE,
      veritrust_id TEXT NOT NULL UNIQUE,
      invoice_id TEXT NOT NULL,
      invoice_number TEXT NOT NULL,
      supplier_name TEXT NOT NULL,
      supplier_nit TEXT NOT NULL,
      project_id TEXT,
      cufe TEXT,
      gross_amount REAL NOT NULL,
      retefuente_amount REAL DEFAULT 0,
      reteica_amount REAL DEFAULT 0,
      iva_amount REAL DEFAULT 0,
      net_payable REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'COP',
      usd_equivalent REAL DEFAULT 0,
      matched_inventory_sku TEXT,
      warehouse_remission_ref TEXT,
      payment_mode TEXT,
      payment_reference TEXT,
      siigo_egreso_number TEXT,
      bank_extract_ref TEXT,
      payment_date TEXT,
      dian_status TEXT NOT NULL DEFAULT 'VALIDADA_DIAN',
      treasury_payment_status TEXT NOT NULL DEFAULT 'NO_EVIDENCIADO',
      status TEXT NOT NULL DEFAULT 'BORRADOR',
      audit_score INTEGER NOT NULL DEFAULT 0,
      risk_band TEXT NOT NULL DEFAULT 'RIESGO_ALTO',
      document_hash TEXT NOT NULL,
      ledger_hash TEXT,
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      closed_at TEXT
    );

    CREATE TABLE IF NOT EXISTS ppr_evidence (
      id TEXT PRIMARY KEY,
      ppr_id TEXT NOT NULL,
      evidence_type TEXT NOT NULL,
      title TEXT NOT NULL,
      reference_code TEXT,
      issuer_entity TEXT,
      evidence_date TEXT,
      file_name TEXT,
      file_hash_sha256 TEXT NOT NULL,
      verified INTEGER NOT NULL DEFAULT 0,
      verified_by TEXT,
      notes TEXT,
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (ppr_id) REFERENCES ppr_records(id)
    );

    CREATE TABLE IF NOT EXISTS ppr_approvals (
      id TEXT PRIMARY KEY,
      ppr_id TEXT NOT NULL,
      stage TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      actor_name TEXT NOT NULL,
      decision TEXT NOT NULL,
      comment TEXT,
      signature_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (ppr_id) REFERENCES ppr_records(id)
    );

    CREATE TABLE IF NOT EXISTS ppr_audit_log (
      id TEXT PRIMARY KEY,
      ppr_id TEXT NOT NULL,
      action TEXT NOT NULL,
      actor_name TEXT NOT NULL,
      actor_role TEXT NOT NULL,
      previous_state TEXT,
      new_state TEXT,
      details_json TEXT NOT NULL,
      event_hash TEXT NOT NULL,
      prev_event_hash TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (ppr_id) REFERENCES ppr_records(id)
    );

    CREATE INDEX IF NOT EXISTS idx_ppr_invoice_id ON ppr_records(invoice_id);
    CREATE INDEX IF NOT EXISTS idx_ppr_status ON ppr_records(status);
    CREATE INDEX IF NOT EXISTS idx_ppr_veritrust ON ppr_records(veritrust_id);
    CREATE INDEX IF NOT EXISTS idx_ppr_evidence_ppr ON ppr_evidence(ppr_id);
    CREATE INDEX IF NOT EXISTS idx_ppr_approvals_ppr ON ppr_approvals(ppr_id);
    CREATE INDEX IF NOT EXISTS idx_ppr_audit_ppr ON ppr_audit_log(ppr_id);
  `);
}

export function appendPprAuditLog(
  db: Database.Database,
  params: {
    pprId: string;
    action: string;
    actorName: string;
    actorRole: string;
    previousState?: string | null;
    newState?: string | null;
    details: Record<string, any>;
    createdAt?: string;
  }
): string {
  const lastLog = db
    .prepare('SELECT event_hash FROM ppr_audit_log WHERE ppr_id = ? ORDER BY rowid DESC LIMIT 1')
    .get(params.pprId) as { event_hash?: string } | undefined;
  const prevEventHash = lastLog?.event_hash || 'GENESIS_PPR';
  const id = `ppr_log_${crypto.randomUUID()}`;
  const createdAt = params.createdAt || new Date().toISOString();
  const detailsJson = JSON.stringify(params.details || {});
  const eventHash = crypto
    .createHash('sha256')
    .update(`${id}|${params.pprId}|${params.action}|${params.actorName}|${params.previousState || ''}|${params.newState || ''}|${detailsJson}|${prevEventHash}|${createdAt}`)
    .digest('hex');

  db.prepare(`
    INSERT INTO ppr_audit_log (
      id, ppr_id, action, actor_name, actor_role, previous_state, new_state,
      details_json, event_hash, prev_event_hash, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    params.pprId,
    params.action,
    params.actorName,
    params.actorRole,
    params.previousState || null,
    params.newState || null,
    detailsJson,
    eventHash,
    prevEventHash,
    createdAt
  );

  return eventHash;
}

export function recalculatePprExpediente(db: Database.Database, pprId: string) {
  const record = db.prepare('SELECT * FROM ppr_records WHERE id = ?').get(pprId) as any;
  if (!record) return null;

  const evidences = db
    .prepare('SELECT * FROM ppr_evidence WHERE ppr_id = ? ORDER BY created_at ASC')
    .all(pprId) as any[];
  const approvals = db
    .prepare('SELECT * FROM ppr_approvals WHERE ppr_id = ? ORDER BY created_at ASC')
    .all(pprId) as any[];

  const scoreRes = computeAuditScore(evidences);

  const hasVerifiedPago = evidences.some((e) => e.evidence_type === 'COMPROBANTE_PAGO' && Number(e.verified) === 1);
  const hasVerifiedEgreso = evidences.some((e) => e.evidence_type === 'EGRESO_CONTABLE' && Number(e.verified) === 1);
  const hasVerifiedBanco = evidences.some((e) => e.evidence_type === 'EXTRACTO_BANCARIO' && Number(e.verified) === 1);
  const hasVerifiedBlockchain = evidences.some(
    (e) => e.evidence_type === 'BLOCKCHAIN_SETTLEMENT' && Number(e.verified) === 1
  );

  const paymentEvidence = evidences.find((e) => e.evidence_type === 'COMPROBANTE_PAGO' && Number(e.verified) === 1);
  const egresoEvidence = evidences.find((e) => e.evidence_type === 'EGRESO_CONTABLE' && Number(e.verified) === 1);
  const bankEvidence = evidences.find((e) => e.evidence_type === 'EXTRACTO_BANCARIO' && Number(e.verified) === 1);

  const paymentReference = paymentEvidence?.reference_code || record.payment_reference || null;
  const siigoEgresoNumber = egresoEvidence?.reference_code || record.siigo_egreso_number || null;
  const bankExtractRef = bankEvidence?.reference_code || record.bank_extract_ref || null;
  const paymentDate = paymentEvidence?.evidence_date || record.payment_date || null;

  let treasuryPaymentStatus = 'NO_EVIDENCIADO';
  if (hasVerifiedBanco && hasVerifiedPago && hasVerifiedEgreso) {
    treasuryPaymentStatus = record.payment_mode === 'CRIPTO' ? 'VERIFICADO_ONCHAIN' : 'CONCILIADO_BANCO';
  } else if (hasVerifiedBlockchain) {
    treasuryPaymentStatus = 'VERIFICADO_ONCHAIN';
  } else if (hasVerifiedPago || hasVerifiedEgreso) {
    treasuryPaymentStatus = 'SOPORTE_REGISTRADO';
  }

  const documentHash = computeCanonicalExpedienteHash({
    pprCode: record.ppr_code,
    veritrustId: record.veritrust_id,
    invoiceNumber: record.invoice_number,
    supplierNit: record.supplier_nit,
    cufe: record.cufe,
    grossAmount: record.gross_amount,
    netPayable: record.net_payable,
    currency: record.currency,
    status: record.status,
    auditScore: scoreRes.score,
    paymentMode: record.payment_mode,
    paymentReference,
    siigoEgresoNumber,
    bankExtractRef,
    evidences,
    approvals,
  });

  const now = new Date().toISOString();
  db.prepare(`
    UPDATE ppr_records SET
      audit_score = ?,
      risk_band = ?,
      treasury_payment_status = ?,
      payment_reference = ?,
      siigo_egreso_number = ?,
      bank_extract_ref = ?,
      payment_date = ?,
      document_hash = ?,
      updated_at = ?
    WHERE id = ?
  `).run(
    scoreRes.score,
    scoreRes.riskBand,
    treasuryPaymentStatus,
    paymentReference,
    siigoEgresoNumber,
    bankExtractRef,
    paymentDate,
    documentHash,
    now,
    pprId
  );

  return db.prepare('SELECT * FROM ppr_records WHERE id = ?').get(pprId);
}

export function seedSiliconCaribePpr(db: Database.Database) {
  const existing = db
    .prepare("SELECT id FROM ppr_records WHERE ppr_code = 'PPR-2026-000401' OR veritrust_id = 'VT-2026-FAC-ELEC-2026-401'")
    .get() as { id?: string } | undefined;

  if (existing?.id) return;

  const inv = db
    .prepare("SELECT * FROM provider_invoices WHERE id = 'inv_hw_chips_col' OR invoice_number = 'FAC-ELEC-2026-401'")
    .get() as any;

  const pprId = 'ppr_fac_elec_2026_401';
  const createdAt = '2026-05-16T09:15:00.000Z';
  const invoiceId = inv?.id || 'inv_hw_chips_col';
  const invoiceNumber = inv?.invoice_number || 'FAC-ELEC-2026-401';
  const supplierName = inv?.provider || 'Silicon Caribe S.A.S. (Distribuidor Autorizado)';
  const supplierNit = inv?.nit_emisor || '800.198.442-9';
  const projectId = inv?.project_id || 'NEXUS-HARDWARE-HW01';
  const cufe = inv?.cufe || '72cd0189fa943015a9f24e93bb201088c21a4819d90184e91823bb0091aa112';
  const grossAmount = Number(inv?.amount || 17000000);
  const retefuenteAmount = Number(inv?.retefuente_amount || 425000);
  const reteicaAmount = Number(inv?.reteica_amount || 164220);
  const ivaAmount = Number(inv?.iva_amount || 2714285);
  const netPayable = grossAmount - retefuenteAmount; // $16,575,000 COP neto tras ReteFuente
  const sku = inv?.matched_inventory_sku || 'SEN-MCU-8840';

  db.prepare(`
    INSERT INTO ppr_records (
      id, ppr_code, veritrust_id, invoice_id, invoice_number, supplier_name, supplier_nit,
      project_id, cufe, gross_amount, retefuente_amount, reteica_amount, iva_amount, net_payable,
      currency, usd_equivalent, matched_inventory_sku, warehouse_remission_ref,
      payment_mode, payment_reference, siigo_egreso_number, bank_extract_ref, payment_date,
      dian_status, treasury_payment_status, status, audit_score, risk_band, document_hash,
      ledger_hash, created_by, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    pprId,
    'PPR-2026-000401',
    'VT-2026-FAC-ELEC-2026-401',
    invoiceId,
    invoiceNumber,
    supplierName,
    supplierNit,
    projectId,
    cufe,
    grossAmount,
    retefuenteAmount,
    reteicaAmount,
    ivaAmount,
    netPayable,
    'COP',
    4250,
    sku,
    'REM-SC-2026-8840',
    null, // No inventar medio de pago hasta que Tesorería registre evidencia real
    null, // SIN comprobante bancario (NO EVIDENCIADO)
    null, // SIN egreso Siigo (NO EVIDENCIADO)
    null, // SIN extracto bancario (NO EVIDENCIADO)
    null, // SIN fecha real de pago
    'VALIDADA_DIAN_SIN_ACUSE_PAGO',
    'NO_EVIDENCIADO',
    'VALIDADO', // Honestamente VALIDADO documental/inventario, NO PAGADO ni CONCILIADO
    0,
    'RIESGO_MEDIO',
    'PENDING_HASH',
    null,
    'jhoanacabana16@gmail.com',
    createdAt,
    createdAt
  );

  // Insert ONLY genuine verified documentary & warehouse evidence (never fake bank/egreso!)
  const seedEvidences: Array<{
    id: string;
    type: EvidenceType;
    title: string;
    referenceCode: string;
    issuer: string;
    date: string;
    fileName: string;
    notes: string;
  }> = [
    {
      id: 'ev_401_factura',
      type: 'FACTURA_PDF',
      title: 'Factura Electrónica FAC-ELEC-2026-401',
      referenceCode: 'FAC-ELEC-2026-401',
      issuer: 'Silicon Caribe S.A.S. (NIT 800.198.442-9)',
      date: '2026-05-10',
      fileName: 'FAC-ELEC-2026-401_SiliconCaribe.pdf',
      notes: 'Valor bruto $17.000.000 COP ($4.250 USD eq.). ReteFuente aplicada -$425.000 COP. Neto a pagar $16.575.000 COP.',
    },
    {
      id: 'ev_401_cufe',
      type: 'CUFE_DIAN',
      title: 'CUFE DIAN Verificado (Emisión)',
      referenceCode: cufe,
      issuer: 'DIAN Colombia — Validación Previa',
      date: '2026-05-10',
      fileName: 'CUFE_72cd0189fa94.json',
      notes: 'CUFE de emisión validado ante DIAN. Nota de auditoría: no equivale a acuse de evento de pago ni salida bancaria.',
    },
    {
      id: 'ev_401_oc',
      type: 'ORDEN_COMPRA',
      title: 'Orden de Compra Hardware Sentinel',
      referenceCode: 'OC-NEXUS-HW01-401',
      issuer: 'LuminaOfSol Industrial — Compras',
      date: '2026-05-06',
      fileName: 'OC-NEXUS-HW01-401.pdf',
      notes: '20x Microcontroladores Sentinel FFI C++ y Módulos de Lectura @ $850.000 COP c/u.',
    },
    {
      id: 'ev_401_remision',
      type: 'REMISION',
      title: 'Remisión de Almacén Verificada',
      referenceCode: 'REM-SC-2026-8840',
      issuer: 'Almacén Ensamble Industrial Lumina',
      date: '2026-05-11',
      fileName: 'REM-SC-2026-8840_Almacen.pdf',
      notes: 'Unidades ingresadas al almacén verificadas físicamente contra Remisión.',
    },
    {
      id: 'ev_401_sku',
      type: 'INVENTARIO_SKU',
      title: 'Vinculación a Inventario SKU SEN-MCU-8840',
      referenceCode: sku,
      issuer: 'Módulo Inventario & Activos Lumina',
      date: '2026-05-11',
      fileName: 'SKU_SEN-MCU-8840_conciliacion.json',
      notes: 'Vinculado a SKU SEN-MCU-8840 en compliance_inventory.',
    },
  ];

  const insertEv = db.prepare(`
    INSERT INTO ppr_evidence (
      id, ppr_id, evidence_type, title, reference_code, issuer_entity, evidence_date,
      file_name, file_hash_sha256, verified, verified_by, notes, created_by, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const ev of seedEvidences) {
    const hash = crypto
      .createHash('sha256')
      .update(`${pprId}|${ev.type}|${ev.referenceCode}|${ev.fileName}|${ev.date}`)
      .digest('hex');
    insertEv.run(
      ev.id,
      pprId,
      ev.type,
      ev.title,
      ev.referenceCode,
      ev.issuer,
      ev.date,
      ev.fileName,
      hash,
      1,
      'jhoanacabana16@gmail.com',
      ev.notes,
      'jhoanacabana16@gmail.com',
      createdAt
    );
  }

  // Record COMPRAS technical acceptance approval (documentary + warehouse), leaving TESORERIA & AUDITORIA pending
  const comprasSig = crypto
    .createHash('sha256')
    .update(`${pprId}|COMPRAS|APROBADO|jhoanacabana16@gmail.com|${createdAt}`)
    .digest('hex');
  db.prepare(`
    INSERT INTO ppr_approvals (
      id, ppr_id, stage, actor_role, actor_name, decision, comment, signature_hash, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'appr_401_compras',
    pprId,
    'COMPRAS',
    'COMPRAS',
    'jhoanacabana16@gmail.com',
    'APROBADO',
    'Recepción física SKU SEN-MCU-8840 y factura FAC-ELEC-2026-401 conformes. Pendiente soporte bancario y egreso Siigo en Tesorería.',
    comprasSig,
    createdAt
  );

  const ledgerHash = anchorPprToMainLedger(db, 'PPR_SEEDED_AUDIT_GAP', {
    pprId,
    pprCode: 'PPR-2026-000401',
    veritrustId: 'VT-2026-FAC-ELEC-2026-401',
    invoiceNumber: 'FAC-ELEC-2026-401',
    honestStatus: 'VALIDADO',
    treasuryPaymentStatus: 'NO_EVIDENCIADO',
  });
  if (ledgerHash) {
    db.prepare('UPDATE ppr_records SET ledger_hash = ? WHERE id = ?').run(ledgerHash, pprId);
  }

  appendPprAuditLog(db, {
    pprId,
    action: 'PPR_CREATED_AUDIT_BASELINE',
    actorName: 'jhoanacabana16@gmail.com',
    actorRole: 'AUDITOR',
    previousState: null,
    newState: 'VALIDADO',
    details: {
      invoiceNumber: 'FAC-ELEC-2026-401',
      treasuryPaymentStatus: 'NO_EVIDENCIADO',
      auditObservation:
        'Factura validada con CUFE e ingreso a almacén (SKU SEN-MCU-8840), pero sin comprobante bancario, egreso Siigo ni extracto conciliado. No se permite marcar PAGADO sin evidencia real.',
    },
    createdAt,
  });

  recalculatePprExpediente(db, pprId);
}

export function buildExpedienteResponse(db: Database.Database, pprId: string) {
  const record = db.prepare('SELECT * FROM ppr_records WHERE id = ?').get(pprId) as any;
  if (!record) return null;

  const evidences = db
    .prepare('SELECT * FROM ppr_evidence WHERE ppr_id = ? ORDER BY created_at DESC')
    .all(pprId) as any[];
  const approvals = db
    .prepare('SELECT * FROM ppr_approvals WHERE ppr_id = ? ORDER BY created_at ASC')
    .all(pprId) as any[];
  const auditTimeline = db
    .prepare('SELECT * FROM ppr_audit_log WHERE ppr_id = ? ORDER BY rowid DESC')
    .all(pprId)
    .map((log: any) => ({
      ...log,
      details: (() => {
        try {
          return JSON.parse(log.details_json || '{}');
        } catch {
          return {};
        }
      })(),
    }));

  const scoreDetails = computeAuditScore(evidences);
  const linkedInvoice = db.prepare('SELECT * FROM provider_invoices WHERE id = ?').get(record.invoice_id) as any;

  // Tripartite Matrix: Factura <-> Egreso Siigo <-> Banco
  const hasFactura = scoreDetails.breakdown.find((b) => b.type === 'FACTURA_PDF')?.verified ?? false;
  const hasCufe = scoreDetails.breakdown.find((b) => b.type === 'CUFE_DIAN')?.verified ?? false;
  const hasXml = scoreDetails.breakdown.find((b) => b.type === 'XML_FE')?.verified ?? false;
  const hasEgreso = scoreDetails.breakdown.find((b) => b.type === 'EGRESO_CONTABLE')?.verified ?? false;
  const hasPago = scoreDetails.breakdown.find((b) => b.type === 'COMPROBANTE_PAGO')?.verified ?? false;
  const hasBanco = scoreDetails.breakdown.find((b) => b.type === 'EXTRACTO_BANCARIO')?.verified ?? false;
  const hasInventario =
    (scoreDetails.breakdown.find((b) => b.type === 'INVENTARIO_SKU')?.verified ?? false) &&
    (scoreDetails.breakdown.find((b) => b.type === 'REMISION')?.verified ?? false);

  const hasBlockchainSettlement =
    scoreDetails.breakdown.find((b) => b.type === 'BLOCKCHAIN_SETTLEMENT')?.verified ?? false;
  const blockchainEv = evidences.find(
    (e) => e.evidence_type === 'BLOCKCHAIN_SETTLEMENT' && Number(e.verified) === 1
  );

  let linkedSettlements: any[] = [];
  try {
    linkedSettlements = db
      .prepare('SELECT * FROM bridge_settlements WHERE ppr_record_id = ? AND deleted_at IS NULL ORDER BY created_at DESC')
      .all(pprId) as any[];
  } catch {
    linkedSettlements = [];
  }

  const reconciliationMatrix = {
    facturaFiscal: {
      verified: hasFactura && hasCufe,
      label: hasFactura && hasCufe ? 'Factura y CUFE Verificados' : 'Documentación Fiscal Incompleta',
      detail: `Factura ${record.invoice_number} · CUFE ${record.cufe ? record.cufe.slice(0, 14) + '...' : 'No registrado'} · XML ${hasXml ? 'Adjunto' : 'Pendiente'}`,
    },
    almacenInventario: {
      verified: hasInventario,
      label: hasInventario ? 'Ingreso Almacén Conciliado' : 'Sin Remisión/SKU Completo',
      detail: record.matched_inventory_sku
        ? `SKU ${record.matched_inventory_sku} · Remisión ${record.warehouse_remission_ref || 'Pendiente'}`
        : 'Servicio sin inventario físico',
    },
    egresoContable: {
      verified: hasEgreso && Boolean(record.siigo_egreso_number),
      label: hasEgreso ? `Egreso ${record.siigo_egreso_number}` : 'Egreso Contable NO EVIDENCIADO',
      detail: hasEgreso
        ? `Registrado en Siigo bajo ${record.siigo_egreso_number}`
        : 'No existe número de comprobante de egreso registrado.',
    },
    soportePago: {
      verified: hasPago && Boolean(record.payment_reference),
      label: hasPago ? `Pago ${record.payment_mode || ''} (${record.payment_reference})` : 'Pago Bancario NO EVIDENCIADO',
      detail: hasPago
        ? `Referencia ${record.payment_reference} · Fecha ${record.payment_date || 'N/D'}`
        : 'Sin comprobante ACH, SWIFT, transferencia, caja o hash de transacción.',
    },
    conciliacionBancaria: {
      verified: hasBanco && Boolean(record.bank_extract_ref),
      label: hasBanco ? `Extracto ${record.bank_extract_ref}` : 'Extracto Bancario NO EVIDENCIADO',
      detail: hasBanco
        ? `Cruce bancario confirmado (${record.bank_extract_ref})`
        : 'No se ha comprobado salida real de fondos en extracto bancario.',
    },
    liquidacionBlockchain: {
      verified: hasBlockchainSettlement,
      label: hasBlockchainSettlement
        ? `Settlement On-Chain (${blockchainEv?.reference_code?.slice(0, 16) || 'Solana'})`
        : 'Sin Liquidación Bridge Solana',
      detail: hasBlockchainSettlement
        ? `${blockchainEv?.issuer_entity || 'Lumina Bridge'} · ${blockchainEv?.notes || 'Liquidación verificada'}`
        : 'Sin ejecución vinculada vía Lumina Bridge (Solana / Jupiter).',
    },
    tripartiteMatched: hasFactura && hasCufe && hasEgreso && hasPago && hasBanco,
  };

  // Determine allowed next transitions cleanly
  const approvalByStage = {
    COMPRAS: approvals.some((a) => a.stage === 'COMPRAS' && a.decision === 'APROBADO'),
    TESORERIA: approvals.some((a) => a.stage === 'TESORERIA' && a.decision === 'APROBADO'),
    AUDITORIA: approvals.some((a) => a.stage === 'AUDITORIA' && a.decision === 'APROBADO'),
  };

  return {
    record,
    linkedInvoice: linkedInvoice || null,
    evidences,
    approvals,
    approvalSummary: approvalByStage,
    scoreDetails,
    reconciliationMatrix,
    linkedSettlements,
    auditTimeline,
  };
}

function validateStateTransition(
  db: Database.Database,
  record: any,
  targetState: PprState,
  actorRole: RaciRole
): { ok: true } | { ok: false; code: number; error: string } {
  const currentState = record.status as PprState;

  if (currentState === 'CERRADO') {
    return {
      ok: false,
      code: 409,
      error: 'El expediente PPR está CERRADO e inmutable. Ninguna modificación o retroceso es permitido.',
    };
  }
  if (actorRole === 'CONSULTA') {
    return { ok: false, code: 403, error: 'El rol CONSULTA es de solo lectura y no puede cambiar estados.' };
  }
  if (currentState === targetState) {
    return { ok: false, code: 400, error: `El expediente ya se encuentra en estado ${targetState}.` };
  }

  const evidences = db.prepare('SELECT * FROM ppr_evidence WHERE ppr_id = ?').all(record.id) as any[];
  const approvals = db.prepare('SELECT * FROM ppr_approvals WHERE ppr_id = ?').all(record.id) as any[];
  const scoreRes = computeAuditScore(evidences);

  const hasVerified = (t: EvidenceType) => evidences.some((e) => e.evidence_type === t && Number(e.verified) === 1);
  const hasStageApproval = (stage: ApprovalStage) =>
    approvals.some((a) => a.stage === stage && a.decision === 'APROBADO');

  // Allowed graph edges (strict forward or controlled review return before CERRADO)
  const currentIdx = PPR_STATES.indexOf(currentState);
  const targetIdx = PPR_STATES.indexOf(targetState);
  if (targetIdx === -1) {
    return { ok: false, code: 400, error: `Estado destino inválido: ${targetState}.` };
  }

  // Forward transitions can advance step-by-step OR jump only if all intermediate rules hold; restrict to step-by-step (+1) for discipline, or backwards to DOCUMENTADO/BORRADOR by AUDITOR/SUPER_ADMIN
  if (targetIdx < currentIdx) {
    if (actorRole !== 'AUDITOR' && actorRole !== 'SUPER_ADMIN') {
      return {
        ok: false,
        code: 403,
        error: 'Solo AUDITOR o SUPER_ADMIN pueden devolver un expediente observado a un estado anterior.',
      };
    }
    if (targetState === 'BORRADOR' || targetState === 'DOCUMENTADO' || targetState === 'VALIDADO') {
      return { ok: true };
    }
    return { ok: false, code: 400, error: `Devolución no permitida hacia ${targetState}.` };
  }

  if (targetIdx - currentIdx > 1) {
    return {
      ok: false,
      code: 422,
      error: `Transición estricta paso a paso: desde ${currentState} debe avanzar primero a ${PPR_STATES[currentIdx + 1]} antes de ${targetState}.`,
    };
  }

  switch (targetState) {
    case 'DOCUMENTADO': {
      if (evidences.length === 0) {
        return { ok: false, code: 422, error: 'Debe adjuntar al menos una evidencia documental antes de pasar a DOCUMENTADO.' };
      }
      return { ok: true };
    }
    case 'VALIDADO': {
      if (!hasVerified('FACTURA_PDF') || !hasVerified('CUFE_DIAN')) {
        return {
          ok: false,
          code: 422,
          error: 'Para pasar a VALIDADO se requiere Factura Electrónica y CUFE DIAN verificados.',
        };
      }
      return { ok: true };
    }
    case 'APROBADO': {
      if (!hasStageApproval('COMPRAS') && !hasStageApproval('TESORERIA')) {
        return {
          ok: false,
          code: 422,
          error: 'Para pasar a APROBADO se requiere aprobación registrada de COMPRAS o TESORERIA.',
        };
      }
      return { ok: true };
    }
    case 'PAGADO': {
      if (actorRole !== 'TESORERIA' && actorRole !== 'SUPER_ADMIN' && actorRole !== 'AUDITOR') {
        return { ok: false, code: 403, error: 'Solo TESORERIA o SUPER_ADMIN pueden certificar estado PAGADO.' };
      }
      if (!hasVerified('COMPROBANTE_PAGO') || !record.payment_reference || !record.payment_mode) {
        return {
          ok: false,
          code: 422,
          error:
            'Bloqueo Probatorio: No se puede marcar PAGADO sin COMPROBANTE_PAGO verificado, modalidad de pago y referencia bancaria/TxHash real.',
        };
      }
      if (!hasVerified('EGRESO_CONTABLE') || !record.siigo_egreso_number) {
        return {
          ok: false,
          code: 422,
          error:
            'Bloqueo Probatorio: No se puede marcar PAGADO sin EGRESO_CONTABLE (número de egreso Siigo) verificado.',
        };
      }
      if (!hasStageApproval('TESORERIA')) {
        return {
          ok: false,
          code: 422,
          error: 'Se requiere firma de aprobación de TESORERIA antes de pasar a PAGADO.',
        };
      }
      return { ok: true };
    }
    case 'CONCILIADO': {
      if (actorRole !== 'TESORERIA' && actorRole !== 'SUPER_ADMIN' && actorRole !== 'AUDITOR') {
        return { ok: false, code: 403, error: 'Solo TESORERIA o AUDITOR pueden conciliar el pago.' };
      }
      if (!hasVerified('EXTRACTO_BANCARIO') || !record.bank_extract_ref) {
        return {
          ok: false,
          code: 422,
          error:
            'Bloqueo de Conciliación: Falta EXTRACTO_BANCARIO verificado con referencia bancaria o confirmación de liquidación on-chain.',
        };
      }
      return { ok: true };
    }
    case 'AUDITADO': {
      if (actorRole !== 'AUDITOR' && actorRole !== 'SUPER_ADMIN') {
        return { ok: false, code: 403, error: 'Solo el rol AUDITOR o SUPER_ADMIN pueden certificar estado AUDITADO.' };
      }
      if (!hasVerified('ACTA_AUDITORIA')) {
        return { ok: false, code: 422, error: 'Debe registrar y verificar ACTA_AUDITORIA antes de pasar a AUDITADO.' };
      }
      if (!hasStageApproval('AUDITORIA')) {
        return { ok: false, code: 422, error: 'Se requiere dictamen de aprobación de AUDITORIA.' };
      }
      if (scoreRes.score < 90) {
        return {
          ok: false,
          code: 422,
          error: `Puntaje de auditabilidad insuficiente (${scoreRes.score}/100). Se requiere mínimo 90/100 para AUDITADO.`,
        };
      }
      return { ok: true };
    }
    case 'CERRADO': {
      if (actorRole !== 'AUDITOR' && actorRole !== 'SUPER_ADMIN') {
        return { ok: false, code: 403, error: 'Solo AUDITOR o SUPER_ADMIN pueden ejecutar el cierre definitivo CERRADO.' };
      }
      if (!hasStageApproval('COMPRAS') || !hasStageApproval('TESORERIA') || !hasStageApproval('AUDITORIA')) {
        return {
          ok: false,
          code: 422,
          error: 'Para cerrar el expediente PPR se requieren las 3 aprobaciones RACI: COMPRAS, TESORERIA y AUDITORIA.',
        };
      }
      if (scoreRes.score < 90) {
        return {
          ok: false,
          code: 422,
          error: `Puntaje insuficiente (${scoreRes.score}/100). Complete las evidencias requeridas (>= 90) antes de cerrar.`,
        };
      }
      return { ok: true };
    }
    default:
      return { ok: false, code: 400, error: 'Transición no soportada.' };
  }
}

export function buildVerificationPayload(db: Database.Database, veritrustId: string) {
  const cleanId = sanitizeText(veritrustId, 120);
  const record = db
    .prepare('SELECT * FROM ppr_records WHERE veritrust_id = ? OR ppr_code = ?')
    .get(cleanId, cleanId) as any;

  if (!record) return null;

  const expediente = buildExpedienteResponse(db, record.id);
  const paymentVerified =
    record.treasury_payment_status === 'CONCILIADO_BANCO' ||
    record.treasury_payment_status === 'VERIFICADO_ONCHAIN' ||
    record.treasury_payment_status === 'SOPORTE_REGISTRADO';

  return {
    valid: true,
    documentType: 'PROOF_OF_PAYMENT_REGISTRY',
    veritrustId: record.veritrust_id,
    pprCode: record.ppr_code,
    invoiceNumber: record.invoice_number,
    supplierName: record.supplier_name,
    supplierNit: record.supplier_nit,
    cufe: record.cufe,
    currency: record.currency,
    grossAmount: record.gross_amount,
    retefuenteAmount: record.retefuente_amount,
    netPayable: record.net_payable,
    status: record.status,
    dianStatus: record.dian_status,
    treasuryPaymentStatus: record.treasury_payment_status,
    paymentEvidenced: paymentVerified,
    paymentMode: record.payment_mode,
    paymentReference: record.payment_reference,
    siigoEgresoNumber: record.siigo_egreso_number,
    bankExtractRef: record.bank_extract_ref,
    auditScore: record.audit_score,
    riskBand: record.risk_band,
    hash: record.document_hash,
    ledgerHash: record.ledger_hash,
    timestamp: record.updated_at || record.created_at,
    reconciliationSummary: expediente?.reconciliationMatrix || null,
    verificationNote:
      record.treasury_payment_status === 'NO_EVIDENCIADO'
        ? 'Registro auténtico Lumina VeriTrust: factura y CUFE validados, pero salida bancaria y egreso contable aún NO EVIDENCIADOS.'
        : `Registro auténtico Lumina VeriTrust: soporte de pago en estado ${record.treasury_payment_status}.`,
  };
}

export function renderPublicVerificationHtml(payload: ReturnType<typeof buildVerificationPayload>, searchedId: string): string {
  if (!payload) {
    return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Verificación VeriTrust — No Encontrado</title>
  <style>
    body { margin: 0; font-family: ui-sans-serif, system-ui, sans-serif; background: #0a0c10; color: #e2e8f0; display:flex; align-items:center; justify-content:center; min-height:100vh; padding:24px; }
    .card { max-width:560px; width:100%; background:#11141b; border:1px solid #ef444466; border-radius:16px; padding:28px; }
    h1 { margin:0 0 8px; font-size:20px; color:#fca5a5; }
    p { margin:8px 0; color:#94a3b8; font-size:14px; line-height:1.5; }
    a { display:inline-block; margin-top:16px; color:#fbbf24; text-decoration:none; font-size:13px; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Documento VeriTrust No Encontrado</h1>
    <p>No existe ningún Registro Probatorio de Pago (PPR) asociado al identificador <strong>${escapeHtml(searchedId)}</strong>.</p>
    <a href="/">← Volver a LuminaX VeriTrust</a>
  </div>
</body>
</html>`;
  }

  const paidColor = payload.paymentEvidenced ? '#10b981' : '#f59e0b';
  const paidBadge = payload.paymentEvidenced ? payload.treasuryPaymentStatus : 'PAGO BANCARIO NO EVIDENCIADO';

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>Lumina VeriTrust · ${escapeHtml(payload.veritrustId)}</title>
  <style>
    body { margin:0; font-family: ui-sans-serif, system-ui, sans-serif; background:#090b10; color:#e2e8f0; min-height:100vh; padding:24px; display:flex; align-items:center; justify-content:center; }
    .card { max-width:680px; width:100%; background:#11141c; border:1px solid #ffffff1a; border-radius:16px; padding:28px; box-shadow:0 24px 60px rgba(0,0,0,0.55); }
    .eyebrow { font-size:11px; letter-spacing:.08em; text-transform:uppercase; color:#94a3b8; }
    h1 { margin:6px 0 12px; font-size:22px; color:#fff; }
    .badge { display:inline-block; padding:5px 10px; border-radius:6px; font-size:12px; font-weight:600; background:#10b98122; color:${paidColor}; border:1px solid ${paidColor}55; }
    .grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin:20px 0; }
    .cell { background:#0a0d13; border:1px solid #ffffff12; border-radius:10px; padding:12px; }
    .lbl { font-size:11px; color:#94a3b8; }
    .val { font-size:14px; color:#f8fafc; font-weight:600; margin-top:4px; word-break:break-all; }
    .hash { font-family: ui-monospace, SFMono-Regular, monospace; font-size:12px; color:#a5f3fc; background:#081018; border:1px solid #06b6d433; border-radius:10px; padding:12px; word-break:break-all; }
    .note { margin-top:14px; padding:12px; border-radius:10px; background:#f59e0b14; border:1px solid #f59e0b40; color:#fde68a; font-size:13px; line-height:1.45; }
    .footer { margin-top:20px; display:flex; justify-content:space-between; align-items:center; font-size:12px; color:#64748b; }
    a { color:#fbbf24; text-decoration:none; }
    @media (max-width:600px){ .grid { grid-template-columns:1fr; } }
  </style>
</head>
<body>
  <div class="card">
    <div class="eyebrow">Lumina VeriTrust · Verificación Criptográfica Pública</div>
    <h1>${escapeHtml(payload.pprCode)} · Factura ${escapeHtml(payload.invoiceNumber)}</h1>
    <span class="badge">${escapeHtml(payload.status)} · ${escapeHtml(paidBadge)}</span>

    <div class="grid">
      <div class="cell"><div class="lbl">VeriTrust ID</div><div class="val">${escapeHtml(payload.veritrustId)}</div></div>
      <div class="cell"><div class="lbl">Auditability Score</div><div class="val">${payload.auditScore} / 100 (${escapeHtml(payload.riskBand)})</div></div>
      <div class="cell"><div class="lbl">Proveedor / NIT</div><div class="val">${escapeHtml(payload.supplierName)} · ${escapeHtml(payload.supplierNit)}</div></div>
      <div class="cell"><div class="lbl">Valor Bruto / Neto</div><div class="val">$${Number(payload.grossAmount).toLocaleString('es-CO')} / Neto $${Number(payload.netPayable).toLocaleString('es-CO')} ${escapeHtml(payload.currency)}</div></div>
      <div class="cell"><div class="lbl">Egreso Contable Siigo</div><div class="val">${escapeHtml(payload.siigoEgresoNumber || 'NO EVIDENCIADO')}</div></div>
      <div class="cell"><div class="lbl">Comprobante Bancario / Pago</div><div class="val">${escapeHtml(payload.paymentReference || 'NO EVIDENCIADO')}</div></div>
    </div>

    <div class="lbl" style="margin-bottom:6px;">Hash SHA-256 del Expediente PPR</div>
    <div class="hash">${escapeHtml(payload.hash)}</div>

    <div class="note">${escapeHtml(payload.verificationNote)}</div>

    <div class="footer">
      <span>Actualizado: ${escapeHtml(payload.timestamp)}</span>
      <a href="/verify/${encodeURIComponent(payload.veritrustId)}?format=json">Ver JSON API →</a>
    </div>
  </div>
</body>
</html>`;
}

export function createPprRegistryRouter(db: Database.Database): Router {
  const router = Router();
  initializePprSchema(db);
  seedSiliconCaribePpr(db);

  // GET /api/v1/ppr — List all PPR records + summary KPIs + unlinked invoices
  router.get('/', (_req, res) => {
    try {
      const records = db
        .prepare('SELECT * FROM ppr_records ORDER BY updated_at DESC, created_at DESC')
        .all() as any[];

      const allInvoices = db
        .prepare('SELECT id, provider, invoice_number, amount, currency, due_date, status, nit_emisor, cufe, matched_inventory_sku, retefuente_amount, reteica_amount, iva_amount, project_id FROM provider_invoices ORDER BY due_date ASC')
        .all() as any[];

      const linkedInvoiceIds = new Set(records.map((r) => r.invoice_id));
      const availableInvoices = allInvoices.filter((inv) => !linkedInvoiceIds.has(inv.id));

      const kpis = {
        totalPpr: records.length,
        avgAuditScore: records.length
          ? Math.round(records.reduce((acc, r) => acc + Number(r.audit_score || 0), 0) / records.length)
          : 0,
        evidencedPaymentsCount: records.filter(
          (r) =>
            r.treasury_payment_status === 'CONCILIADO_BANCO' ||
            r.treasury_payment_status === 'VERIFICADO_ONCHAIN' ||
            r.treasury_payment_status === 'SOPORTE_REGISTRADO'
        ).length,
        missingBankSupportCount: records.filter((r) => r.treasury_payment_status === 'NO_EVIDENCIADO').length,
        closedCount: records.filter((r) => r.status === 'CERRADO').length,
      };

      res.json({
        success: true,
        kpis,
        records,
        availableInvoices,
        evidenceCatalog: EVIDENCE_CATALOG,
        states: PPR_STATES,
        raciRoles: RACI_ROLES,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // GET /api/v1/ppr/verify/:veritrustId — Public JSON verification
  router.get('/verify/:veritrustId', (req, res) => {
    try {
      const payload = buildVerificationPayload(db, req.params.veritrustId);
      if (!payload) {
        return res.status(404).json({
          valid: false,
          veritrustId: sanitizeText(req.params.veritrustId, 120),
          error: 'Registro Probatorio de Pago (PPR) no encontrado.',
        });
      }
      return res.json(payload);
    } catch (err: any) {
      return res.status(500).json({ valid: false, error: err.message });
    }
  });

  // POST /api/v1/ppr — Create a new PPR linked to an existing provider_invoice
  router.post('/', (req, res) => {
    try {
      const { invoiceId, actorName = 'jhoanacabana16@gmail.com', actorRole = 'COMPRAS', warehouseRemissionRef } =
        req.body || {};

      const cleanRole = sanitizeText(actorRole, 32).toUpperCase() as RaciRole;
      if (!RACI_ROLES.includes(cleanRole) || cleanRole === 'CONSULTA') {
        return res.status(403).json({ success: false, error: 'Rol no autorizado para crear expedientes PPR.' });
      }

      const cleanInvoiceId = sanitizeText(invoiceId, 120);
      if (!cleanInvoiceId) {
        return res.status(400).json({ success: false, error: 'invoiceId es requerido.' });
      }

      const invoice = db.prepare('SELECT * FROM provider_invoices WHERE id = ?').get(cleanInvoiceId) as any;
      if (!invoice) {
        return res.status(404).json({ success: false, error: 'Factura no encontrada en provider_invoices.' });
      }

      const existingForInv = db.prepare('SELECT id FROM ppr_records WHERE invoice_id = ?').get(cleanInvoiceId) as any;
      if (existingForInv) {
        return res.status(409).json({
          success: false,
          error: `Ya existe un expediente PPR vinculado a ${invoice.invoice_number}.`,
          existingPprId: existingForInv.id,
        });
      }

      const countRow = db.prepare('SELECT COUNT(*) as c FROM ppr_records').get() as { c: number };
      const seq = String(countRow.c + 402).padStart(6, '0');
      const year = new Date().getFullYear();
      const pprCode = `PPR-${year}-${seq}`;
      const cleanInvCode = sanitizeText(invoice.invoice_number, 64).replace(/[^A-Za-z0-9-_]/g, '-');
      const veritrustId = `VT-${year}-${cleanInvCode}`;
      const pprId = `ppr_${crypto.randomUUID()}`;
      const now = new Date().toISOString();

      const grossAmount = Number(invoice.amount || 0);
      const retefuente = Number(invoice.retefuente_amount || 0);
      const reteica = Number(invoice.reteica_amount || 0);
      const iva = Number(invoice.iva_amount || 0);
      const netPayable = Math.max(0, grossAmount - retefuente);
      const usdEq = invoice.currency === 'COP' ? Number((grossAmount / 4000).toFixed(2)) : grossAmount;

      db.prepare(`
        INSERT INTO ppr_records (
          id, ppr_code, veritrust_id, invoice_id, invoice_number, supplier_name, supplier_nit,
          project_id, cufe, gross_amount, retefuente_amount, reteica_amount, iva_amount, net_payable,
          currency, usd_equivalent, matched_inventory_sku, warehouse_remission_ref,
          payment_mode, payment_reference, siigo_egreso_number, bank_extract_ref, payment_date,
          dian_status, treasury_payment_status, status, audit_score, risk_band, document_hash,
          ledger_hash, created_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        pprId,
        pprCode,
        veritrustId,
        invoice.id,
        invoice.invoice_number,
        invoice.provider,
        invoice.nit_emisor || 'N/D',
        invoice.project_id || null,
        invoice.cufe || null,
        grossAmount,
        retefuente,
        reteica,
        iva,
        netPayable,
        invoice.currency || 'COP',
        usdEq,
        invoice.matched_inventory_sku || null,
        sanitizeText(warehouseRemissionRef, 80) || null,
        null,
        null,
        null,
        null,
        null,
        invoice.cufe ? 'VALIDADA_DIAN_SIN_ACUSE_PAGO' : 'PENDIENTE_CUFE',
        'NO_EVIDENCIADO',
        'BORRADOR',
        0,
        'RIESGO_ALTO',
        'PENDING_HASH',
        null,
        sanitizeText(actorName, 120) || 'jhoanacabana16@gmail.com',
        now,
        now
      );

      // Attach initial FACTURA_PDF and CUFE_DIAN only if truly present in invoice row (never fake payment!)
      const insertEv = db.prepare(`
        INSERT INTO ppr_evidence (
          id, ppr_id, evidence_type, title, reference_code, issuer_entity, evidence_date,
          file_name, file_hash_sha256, verified, verified_by, notes, created_by, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const invHash = crypto
        .createHash('sha256')
        .update(`${pprId}|FACTURA_PDF|${invoice.invoice_number}|${grossAmount}`)
        .digest('hex');
      insertEv.run(
        `ev_${crypto.randomUUID()}`,
        pprId,
        'FACTURA_PDF',
        `Factura ${invoice.invoice_number}`,
        invoice.invoice_number,
        invoice.provider,
        invoice.due_date || now.slice(0, 10),
        `${cleanInvCode}.pdf`,
        invHash,
        1,
        sanitizeText(actorName, 120),
        invoice.description || 'Factura vinculada desde módulo de proveedores.',
        sanitizeText(actorName, 120),
        now
      );

      if (invoice.cufe) {
        const cufeHash = crypto
          .createHash('sha256')
          .update(`${pprId}|CUFE_DIAN|${invoice.cufe}`)
          .digest('hex');
        insertEv.run(
          `ev_${crypto.randomUUID()}`,
          pprId,
          'CUFE_DIAN',
          'CUFE DIAN de Emisión',
          invoice.cufe,
          'DIAN Colombia',
          now.slice(0, 10),
          `CUFE_${cleanInvCode}.json`,
          cufeHash,
          1,
          sanitizeText(actorName, 120),
          'CUFE verificado en registro fiscal. Pendiente comprobante real de salida de pago.',
          sanitizeText(actorName, 120),
          now
        );
      }

      if (invoice.matched_inventory_sku) {
        const skuHash = crypto
          .createHash('sha256')
          .update(`${pprId}|INVENTARIO_SKU|${invoice.matched_inventory_sku}`)
          .digest('hex');
        insertEv.run(
          `ev_${crypto.randomUUID()}`,
          pprId,
          'INVENTARIO_SKU',
          `Vinculación SKU ${invoice.matched_inventory_sku}`,
          invoice.matched_inventory_sku,
          'Inventario Lumina',
          now.slice(0, 10),
          `SKU_${invoice.matched_inventory_sku}.json`,
          skuHash,
          1,
          sanitizeText(actorName, 120),
          'SKU registrado en matriz de inventario.',
          sanitizeText(actorName, 120),
          now
        );
      }

      db.prepare("UPDATE ppr_records SET status = 'DOCUMENTADO' WHERE id = ?").run(pprId);

      appendPprAuditLog(db, {
        pprId,
        action: 'PPR_CREATED',
        actorName: sanitizeText(actorName, 120) || 'jhoanacabana16@gmail.com',
        actorRole: cleanRole,
        previousState: null,
        newState: 'DOCUMENTADO',
        details: { invoiceNumber: invoice.invoice_number, veritrustId },
        createdAt: now,
      });

      const ledgerHash = anchorPprToMainLedger(db, 'PPR_CREATED', {
        pprId,
        pprCode,
        veritrustId,
        invoiceNumber: invoice.invoice_number,
      });
      if (ledgerHash) {
        db.prepare('UPDATE ppr_records SET ledger_hash = ? WHERE id = ?').run(ledgerHash, pprId);
      }

      recalculatePprExpediente(db, pprId);
      return res.status(201).json({ success: true, expediente: buildExpedienteResponse(db, pprId) });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  // GET /api/v1/ppr/:id — Full expediente
  router.get('/:id', (req, res) => {
    try {
      const expediente = buildExpedienteResponse(db, sanitizeText(req.params.id, 120));
      if (!expediente) {
        return res.status(404).json({ success: false, error: 'Expediente PPR no encontrado.' });
      }
      return res.json({ success: true, expediente });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  // GET /api/v1/ppr/:id/timeline — Immutable audit timeline
  router.get('/:id/timeline', (req, res) => {
    try {
      const pprId = sanitizeText(req.params.id, 120);
      const record = db.prepare('SELECT id, ppr_code, veritrust_id FROM ppr_records WHERE id = ?').get(pprId) as any;
      if (!record) {
        return res.status(404).json({ success: false, error: 'Expediente PPR no encontrado.' });
      }
      const logs = db
        .prepare('SELECT * FROM ppr_audit_log WHERE ppr_id = ? ORDER BY rowid DESC')
        .all(pprId)
        .map((row: any) => ({
          ...row,
          details: (() => {
            try {
              return JSON.parse(row.details_json || '{}');
            } catch {
              return {};
            }
          })(),
        }));
      return res.json({ success: true, pprCode: record.ppr_code, veritrustId: record.veritrust_id, timeline: logs });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST /api/v1/ppr/:id/evidence — Register & hash real evidence (computes SHA-256 server-side)
  router.post('/:id/evidence', (req, res) => {
    try {
      const pprId = sanitizeText(req.params.id, 120);
      const record = db.prepare('SELECT * FROM ppr_records WHERE id = ?').get(pprId) as any;
      if (!record) {
        return res.status(404).json({ success: false, error: 'Expediente PPR no encontrado.' });
      }
      if (record.status === 'CERRADO') {
        return res.status(409).json({
          success: false,
          error: 'Expediente CERRADO e inmutable. No se pueden agregar o modificar evidencias.',
        });
      }

      const {
        evidenceType,
        title,
        referenceCode,
        issuerEntity,
        evidenceDate,
        fileName,
        rawContentDigest,
        paymentMode,
        notes,
        verified = true,
        actorName = 'jhoanacabana16@gmail.com',
        actorRole = 'TESORERIA',
      } = req.body || {};

      const cleanRole = sanitizeText(actorRole, 32).toUpperCase() as RaciRole;
      if (!RACI_ROLES.includes(cleanRole) || cleanRole === 'CONSULTA') {
        return res.status(403).json({ success: false, error: 'El rol CONSULTA no puede cargar evidencias.' });
      }

      const catalogEntry = EVIDENCE_CATALOG.find((c) => c.type === evidenceType);
      if (!catalogEntry) {
        return res.status(400).json({ success: false, error: `Tipo de evidencia inválido: ${String(evidenceType)}` });
      }

      const cleanRef = sanitizeText(referenceCode, 180);
      if (!cleanRef) {
        return res.status(400).json({
          success: false,
          error: 'Debe ingresar un código de referencia real (comprobante, egreso, extracto, XML, remisión o acta).',
        });
      }

      // If COMPROBANTE_PAGO is attached, require valid paymentMode
      let resolvedPaymentMode = record.payment_mode;
      if (evidenceType === 'COMPROBANTE_PAGO') {
        const cleanMode = sanitizeText(paymentMode, 32).toUpperCase() as PaymentMode;
        if (!PAYMENT_MODES.includes(cleanMode)) {
          return res.status(400).json({
            success: false,
            error: `Modalidad de pago inválida o faltante. Valores permitidos: ${PAYMENT_MODES.join(', ')}.`,
          });
        }
        resolvedPaymentMode = cleanMode;
        db.prepare('UPDATE ppr_records SET payment_mode = ? WHERE id = ?').run(cleanMode, pprId);
      }

      const cleanActor = sanitizeText(actorName, 120) || 'jhoanacabana16@gmail.com';
      const cleanTitle = sanitizeText(title, 180) || catalogEntry.label;
      const cleanFileName = sanitizeText(fileName, 180) || `${evidenceType}_${cleanRef.slice(0, 24)}.pdf`;
      const cleanIssuer = sanitizeText(issuerEntity, 180) || 'Entidad Emisora Verificada';
      const cleanDate = sanitizeText(evidenceDate, 32) || new Date().toISOString().slice(0, 10);
      const cleanNotes = sanitizeText(notes, 500);
      const now = new Date().toISOString();

      const sha256 = crypto
        .createHash('sha256')
        .update(
          `${pprId}|${evidenceType}|${cleanRef}|${cleanFileName}|${cleanDate}|${sanitizeText(rawContentDigest, 2000) || cleanNotes}`
        )
        .digest('hex');

      const evId = `ev_${crypto.randomUUID()}`;
      const isVerified = verified ? 1 : 0;

      db.prepare(`
        INSERT INTO ppr_evidence (
          id, ppr_id, evidence_type, title, reference_code, issuer_entity, evidence_date,
          file_name, file_hash_sha256, verified, verified_by, notes, created_by, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        evId,
        pprId,
        evidenceType,
        cleanTitle,
        cleanRef,
        cleanIssuer,
        cleanDate,
        cleanFileName,
        sha256,
        isVerified,
        isVerified ? cleanActor : null,
        cleanNotes,
        cleanActor,
        now
      );

      // Update payment/egreso/bank columns cleanly
      if (evidenceType === 'COMPROBANTE_PAGO') {
        db.prepare('UPDATE ppr_records SET payment_reference = ?, payment_date = ?, payment_mode = ? WHERE id = ?').run(
          cleanRef,
          cleanDate,
          resolvedPaymentMode,
          pprId
        );
      } else if (evidenceType === 'EGRESO_CONTABLE') {
        db.prepare('UPDATE ppr_records SET siigo_egreso_number = ? WHERE id = ?').run(cleanRef, pprId);
      } else if (evidenceType === 'EXTRACTO_BANCARIO') {
        db.prepare('UPDATE ppr_records SET bank_extract_ref = ? WHERE id = ?').run(cleanRef, pprId);
      } else if (evidenceType === 'REMISION') {
        db.prepare('UPDATE ppr_records SET warehouse_remission_ref = ? WHERE id = ?').run(cleanRef, pprId);
      }

      appendPprAuditLog(db, {
        pprId,
        action: 'PPR_EVIDENCE_ATTACHED',
        actorName: cleanActor,
        actorRole: cleanRole,
        previousState: record.status,
        newState: record.status,
        details: {
          evidenceId: evId,
          evidenceType,
          referenceCode: cleanRef,
          paymentMode: evidenceType === 'COMPROBANTE_PAGO' ? resolvedPaymentMode : undefined,
          fileHashSha256: sha256,
          verified: Boolean(isVerified),
        },
        createdAt: now,
      });

      if (evidenceType === 'COMPROBANTE_PAGO' || evidenceType === 'EGRESO_CONTABLE' || evidenceType === 'EXTRACTO_BANCARIO') {
        anchorPprToMainLedger(db, 'PPR_PAYMENT_EVIDENCE', {
          pprId,
          pprCode: record.ppr_code,
          evidenceType,
          referenceCode: cleanRef,
          fileHashSha256: sha256,
        });
      }

      recalculatePprExpediente(db, pprId);
      return res.status(201).json({
        success: true,
        evidenceId: evId,
        fileHashSha256: sha256,
        expediente: buildExpedienteResponse(db, pprId),
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST /api/v1/ppr/:id/approve — RACI stage approval
  router.post('/:id/approve', (req, res) => {
    try {
      const pprId = sanitizeText(req.params.id, 120);
      const record = db.prepare('SELECT * FROM ppr_records WHERE id = ?').get(pprId) as any;
      if (!record) {
        return res.status(404).json({ success: false, error: 'Expediente PPR no encontrado.' });
      }
      if (record.status === 'CERRADO') {
        return res.status(409).json({ success: false, error: 'Expediente CERRADO e inmutable.' });
      }

      const {
        stage,
        decision = 'APROBADO',
        comment = '',
        actorName = 'jhoanacabana16@gmail.com',
        actorRole = 'AUDITOR',
      } = req.body || {};

      const cleanStage = sanitizeText(stage, 32).toUpperCase() as ApprovalStage;
      const cleanDecision = sanitizeText(decision, 32).toUpperCase();
      const cleanRole = sanitizeText(actorRole, 32).toUpperCase() as RaciRole;
      const cleanActor = sanitizeText(actorName, 120) || 'jhoanacabana16@gmail.com';
      const cleanComment = sanitizeText(comment, 500);

      if (!APPROVAL_STAGES.includes(cleanStage)) {
        return res.status(400).json({ success: false, error: `Etapa inválida: ${cleanStage}.` });
      }
      if (!['APROBADO', 'OBSERVADO', 'RECHAZADO'].includes(cleanDecision)) {
        return res.status(400).json({ success: false, error: 'Decisión debe ser APROBADO, OBSERVADO o RECHAZADO.' });
      }
      if (!RACI_ROLES.includes(cleanRole) || cleanRole === 'CONSULTA') {
        return res.status(403).json({ success: false, error: 'Rol sin permisos de firma.' });
      }

      // Enforce RACI role mapping (SUPER_ADMIN can co-sign any stage; otherwise match stage role)
      if (cleanRole !== 'SUPER_ADMIN') {
        if (cleanStage === 'COMPRAS' && cleanRole !== 'COMPRAS') {
          return res.status(403).json({ success: false, error: 'La etapa COMPRAS requiere rol COMPRAS o SUPER_ADMIN.' });
        }
        if (cleanStage === 'TESORERIA' && cleanRole !== 'TESORERIA') {
          return res.status(403).json({ success: false, error: 'La etapa TESORERIA requiere rol TESORERIA o SUPER_ADMIN.' });
        }
        if (cleanStage === 'AUDITORIA' && cleanRole !== 'AUDITOR') {
          return res.status(403).json({ success: false, error: 'La etapa AUDITORIA requiere rol AUDITOR o SUPER_ADMIN.' });
        }
      }

      const now = new Date().toISOString();
      const sigHash = crypto
        .createHash('sha256')
        .update(`${pprId}|${cleanStage}|${cleanDecision}|${cleanRole}|${cleanActor}|${now}`)
        .digest('hex');

      const apprId = `appr_${crypto.randomUUID()}`;
      db.prepare(`
        INSERT INTO ppr_approvals (
          id, ppr_id, stage, actor_role, actor_name, decision, comment, signature_hash, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(apprId, pprId, cleanStage, cleanRole, cleanActor, cleanDecision, cleanComment, sigHash, now);

      appendPprAuditLog(db, {
        pprId,
        action: `PPR_APPROVAL_${cleanStage}_${cleanDecision}`,
        actorName: cleanActor,
        actorRole: cleanRole,
        previousState: record.status,
        newState: record.status,
        details: { approvalId: apprId, stage: cleanStage, decision: cleanDecision, comment: cleanComment, sigHash },
        createdAt: now,
      });

      recalculatePprExpediente(db, pprId);
      return res.status(201).json({
        success: true,
        approvalId: apprId,
        signatureHash: sigHash,
        expediente: buildExpedienteResponse(db, pprId),
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST /api/v1/ppr/:id/state — Strict 8-state workflow transition
  router.post('/:id/state', (req, res) => {
    try {
      const pprId = sanitizeText(req.params.id, 120);
      const record = db.prepare('SELECT * FROM ppr_records WHERE id = ?').get(pprId) as any;
      if (!record) {
        return res.status(404).json({ success: false, error: 'Expediente PPR no encontrado.' });
      }

      const {
        targetState,
        reason = '',
        actorName = 'jhoanacabana16@gmail.com',
        actorRole = 'AUDITOR',
      } = req.body || {};

      const cleanTarget = sanitizeText(targetState, 32).toUpperCase() as PprState;
      const cleanRole = sanitizeText(actorRole, 32).toUpperCase() as RaciRole;
      const cleanActor = sanitizeText(actorName, 120) || 'jhoanacabana16@gmail.com';
      const cleanReason = sanitizeText(reason, 400);

      if (!RACI_ROLES.includes(cleanRole)) {
        return res.status(400).json({ success: false, error: `Rol RACI inválido: ${cleanRole}.` });
      }

      const guard = validateStateTransition(db, record, cleanTarget, cleanRole);
      if (guard.ok === false && 'code' in guard) {
        return res.status(guard.code).json({ success: false, error: guard.error });
      }

      const now = new Date().toISOString();
      const prevState = record.status;

      db.prepare(`
        UPDATE ppr_records SET
          status = ?,
          closed_at = CASE WHEN ? = 'CERRADO' THEN ? ELSE closed_at END,
          updated_at = ?
        WHERE id = ?
      `).run(cleanTarget, cleanTarget, now, now, pprId);

      // Only update provider_invoices.status to PAID when PPR reaches PAGADO or CONCILIADO with verified support
      if (cleanTarget === 'PAGADO' || cleanTarget === 'CONCILIADO') {
        db.prepare("UPDATE provider_invoices SET status = 'PAID' WHERE id = ?").run(record.invoice_id);
      }

      appendPprAuditLog(db, {
        pprId,
        action: 'PPR_STATE_TRANSITION',
        actorName: cleanActor,
        actorRole: cleanRole,
        previousState: prevState,
        newState: cleanTarget,
        details: { reason: cleanReason || `Transición de ${prevState} a ${cleanTarget}` },
        createdAt: now,
      });

      const updated = recalculatePprExpediente(db, pprId) as any;

      const ledgerHash = anchorPprToMainLedger(db, `PPR_STATE_${cleanTarget}`, {
        pprId,
        pprCode: record.ppr_code,
        veritrustId: record.veritrust_id,
        previousState: prevState,
        newState: cleanTarget,
        documentHash: updated?.document_hash,
        auditScore: updated?.audit_score,
      });
      if (ledgerHash) {
        db.prepare('UPDATE ppr_records SET ledger_hash = ? WHERE id = ?').run(ledgerHash, pprId);
      }

      return res.json({
        success: true,
        previousState: prevState,
        newState: cleanTarget,
        ledgerHash,
        expediente: buildExpedienteResponse(db, pprId),
      });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  return router;
}
