import Database from 'better-sqlite3';
import crypto from 'crypto';
import {
  SOVEREIGN_DIAN_PIN,
  SOVEREIGN_DIAN_SOFTWARE_ID,
  SOVEREIGN_MATRICULA,
  emitComplianceSyncEvent,
} from './complianceSyncEngine';

export type DianTestDocType = 'FV' | 'NC' | 'ND';

export type DianTestDocStatus =
  | 'BORRADOR'
  | 'PREVALIDADO_OK'
  | 'PREFLIGHT_ERROR'
  | 'XML_LISTO_PARA_FIRMA'
  | 'ENVIADO_PORTAL_DIAN'
  | 'ACEPTADO_DIAN'
  | 'RECHAZADO_DIAN';

export interface DianHabilitacionConfig {
  id: string;
  razon_social: string;
  nit: string;
  dv: string;
  modo_operacion: string;
  ambiente: '2'; // 2 = Habilitación (pruebas), 1 = Producción
  software_id: string;
  software_pin: string;
  test_set_id: string;
  clave_tecnica: string;
  resolucion_numero: string;
  prefijo: string;
  rango_desde: number;
  rango_hasta: number;
  fecha_desde: string;
  fecha_hasta: string;
  meta_fv: number;
  meta_nc: number;
  meta_nd: number;
  cert_ready: number;
  cert_issuer: string;
  cert_expires_at: string;
  circuit_breaker_paused: number;
  circuit_breaker_reason: string | null;
  dian_email_ref: string;
  matricula_mercantil: string;
  updated_at: string;
}

export interface PreflightCheck {
  code: string;
  label: string;
  passed: boolean;
  blocking: boolean;
  detail: string;
}

export interface DianTestDocument {
  id: string;
  seq_number: number;
  doc_type: DianTestDocType;
  document_number: string;
  issue_date: string;
  issue_time_co: string;
  buyer_nit: string;
  buyer_name: string;
  buyer_email: string;
  description: string;
  line_extension_amount: number;
  iva_rate: number;
  iva_amount: number;
  payable_amount: number;
  ref_document_number: string | null;
  ref_cufe: string | null;
  ref_issue_date: string | null;
  cufe_or_cude: string | null;
  software_security_code: string | null;
  xml_sha256: string | null;
  status: DianTestDocStatus;
  preflight_checks_json: string;
  preflight_passed: number;
  blocking_errors_count: number;
  dian_zip_key: string | null;
  dian_status_code: string | null;
  dian_response_message: string | null;
  last_checked_at: string | null;
  sent_at: string | null;
  accepted_at: string | null;
  created_at: string;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const TIME_CO_REGEX = /^\d{2}:\d{2}:\d{2}-05:00$/;
const PREFIX_REGEX = /^[A-Z0-9]{1,4}$/;

export function isValidUuid(value: string | null | undefined): boolean {
  return Boolean(value && UUID_REGEX.test(value.trim()));
}

function escapeXml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function formatMoney2(value: number): string {
  return Number(value || 0).toFixed(2);
}

export function getColombiaNowParts(date = new Date()): { issueDate: string; issueTimeCo: string } {
  // Colombia is always UTC-5 (no DST)
  const coMs = date.getTime() - 5 * 60 * 60 * 1000;
  const co = new Date(coMs);
  const yyyy = co.getUTCFullYear();
  const mm = String(co.getUTCMonth() + 1).padStart(2, '0');
  const dd = String(co.getUTCDate()).padStart(2, '0');
  const hh = String(co.getUTCHours()).padStart(2, '0');
  const mi = String(co.getUTCMinutes()).padStart(2, '0');
  const ss = String(co.getUTCSeconds()).padStart(2, '0');
  return {
    issueDate: `${yyyy}-${mm}-${dd}`,
    issueTimeCo: `${hh}:${mi}:${ss}-05:00`,
  };
}

function computeLedgerHash(
  id: number,
  timestamp: string,
  type: string,
  data: string,
  prevHash: string | null
): string {
  return crypto
    .createHash('sha256')
    .update(`${id}${timestamp}${type}${data}${prevHash}`)
    .digest('hex');
}

function tableExists(db: Database.Database, tableName: string): boolean {
  const row = db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?")
    .get(tableName) as { name?: string } | undefined;
  return Boolean(row?.name);
}

function appendAuditLedgerEntry(
  db: Database.Database,
  type: string,
  payload: Record<string, any>
): string | null {
  if (!tableExists(db, 'ledger')) return null;
  const dataStr = JSON.stringify(payload);
  const lastEntry = db
    .prepare('SELECT hash FROM ledger ORDER BY id DESC LIMIT 1')
    .get() as { hash: string } | undefined;
  const prevHash = lastEntry ? lastEntry.hash : '0';

  const info = db
    .prepare('INSERT INTO ledger (type, data, prev_hash, hash) VALUES (?, ?, ?, ?)')
    .run(type, dataStr, prevHash, 'TEMP');
  const newId = Number(info.lastInsertRowid);
  const entry = db.prepare('SELECT timestamp FROM ledger WHERE id = ?').get(newId) as { timestamp: string };
  const finalHash = computeLedgerHash(newId, entry.timestamp, type, dataStr, prevHash);
  db.prepare('UPDATE ledger SET hash = ? WHERE id = ?').run(finalHash, newId);
  return finalHash;
}

function recordEvent(
  db: Database.Database,
  params: {
    documentId?: string | null;
    documentNumber?: string | null;
    action: string;
    severity: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
    message: string;
    details?: Record<string, any>;
    actorEmail?: string;
  }
) {
  db.prepare(`
    INSERT INTO dian_test_set_events (
      id, document_id, document_number, action, severity, message, details_json, actor_email, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    `evt_${crypto.randomUUID()}`,
    params.documentId || null,
    params.documentNumber || null,
    params.action,
    params.severity,
    params.message,
    JSON.stringify(params.details || {}),
    params.actorEmail || 'jhoanacabana16@gmail.com',
    new Date().toISOString()
  );
}

/**
 * Calculates DIAN Anexo Técnico 1.9 SHA-384 SoftwareSecurityCode:
 * SHA-384(SoftwareID + PIN + NumFac)
 */
export function computeSoftwareSecurityCode(
  softwareId: string,
  pin: string,
  documentNumber: string
): string {
  return crypto
    .createHash('sha384')
    .update(`${softwareId.trim()}${pin.trim()}${documentNumber.trim()}`)
    .digest('hex');
}

/**
 * Calculates DIAN Anexo Técnico 1.9 SHA-384 CUFE (for FV) or CUDE (for NC/ND).
 * Formula:
 * NumDoc + FecDoc + HorDoc + ValFac + '01' + ValImp1 + '04' + ValImp2 + '03' + ValImp3 + ValTot + NitOFE + NumAdq + Key + TipoAmbiente
 * (Uses Clave Técnica for FV CUFE, and Software PIN for NC/ND CUDE.)
 */
export function computeDianCufeOrCude(params: {
  docType: DianTestDocType;
  documentNumber: string;
  issueDate: string;
  issueTimeCo: string;
  lineExtensionAmount: number;
  ivaAmount: number;
  incAmount?: number;
  icaAmount?: number;
  payableAmount: number;
  nitEmisor: string;
  buyerNit: string;
  claveTecnica: string;
  softwarePin: string;
  ambiente: string;
}): string {
  const key = params.docType === 'FV' ? params.claveTecnica.trim() : params.softwarePin.trim();
  const raw = [
    params.documentNumber.trim(),
    params.issueDate.trim(),
    params.issueTimeCo.trim(),
    formatMoney2(params.lineExtensionAmount),
    '01',
    formatMoney2(params.ivaAmount),
    '04',
    formatMoney2(params.incAmount || 0),
    '03',
    formatMoney2(params.icaAmount || 0),
    formatMoney2(params.payableAmount),
    params.nitEmisor.trim(),
    params.buyerNit.trim(),
    key,
    params.ambiente.trim(),
  ].join('');
  return crypto.createHash('sha384').update(raw).digest('hex');
}

export function ensureDianTestSetSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS dian_habilitacion_config (
      id TEXT PRIMARY KEY,
      razon_social TEXT NOT NULL,
      nit TEXT NOT NULL,
      dv TEXT NOT NULL,
      modo_operacion TEXT NOT NULL,
      ambiente TEXT NOT NULL DEFAULT '2',
      software_id TEXT NOT NULL,
      software_pin TEXT NOT NULL,
      test_set_id TEXT NOT NULL DEFAULT '',
      clave_tecnica TEXT NOT NULL DEFAULT '',
      resolucion_numero TEXT NOT NULL DEFAULT '18760000001',
      prefijo TEXT NOT NULL DEFAULT 'SETP',
      rango_desde INTEGER NOT NULL DEFAULT 990000000,
      rango_hasta INTEGER NOT NULL DEFAULT 995000000,
      fecha_desde TEXT NOT NULL DEFAULT '2019-01-19',
      fecha_hasta TEXT NOT NULL DEFAULT '2030-01-19',
      meta_fv INTEGER NOT NULL DEFAULT 8,
      meta_nc INTEGER NOT NULL DEFAULT 1,
      meta_nd INTEGER NOT NULL DEFAULT 1,
      cert_ready INTEGER NOT NULL DEFAULT 0,
      cert_issuer TEXT NOT NULL DEFAULT '',
      cert_expires_at TEXT NOT NULL DEFAULT '',
      circuit_breaker_paused INTEGER NOT NULL DEFAULT 0,
      circuit_breaker_reason TEXT,
      dian_email_ref TEXT NOT NULL,
      matricula_mercantil TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS dian_test_set_documents (
      id TEXT PRIMARY KEY,
      seq_number INTEGER NOT NULL UNIQUE,
      doc_type TEXT NOT NULL,
      document_number TEXT NOT NULL UNIQUE,
      issue_date TEXT NOT NULL,
      issue_time_co TEXT NOT NULL,
      buyer_nit TEXT NOT NULL,
      buyer_name TEXT NOT NULL,
      buyer_email TEXT NOT NULL,
      description TEXT NOT NULL,
      line_extension_amount REAL NOT NULL,
      iva_rate REAL NOT NULL,
      iva_amount REAL NOT NULL,
      payable_amount REAL NOT NULL,
      ref_document_number TEXT,
      ref_cufe TEXT,
      ref_issue_date TEXT,
      cufe_or_cude TEXT,
      software_security_code TEXT,
      xml_sha256 TEXT,
      status TEXT NOT NULL DEFAULT 'BORRADOR',
      preflight_checks_json TEXT NOT NULL DEFAULT '[]',
      preflight_passed INTEGER NOT NULL DEFAULT 0,
      blocking_errors_count INTEGER NOT NULL DEFAULT 0,
      dian_zip_key TEXT,
      dian_status_code TEXT,
      dian_response_message TEXT,
      last_checked_at TEXT,
      sent_at TEXT,
      accepted_at TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS dian_test_set_events (
      id TEXT PRIMARY KEY,
      document_id TEXT,
      document_number TEXT,
      action TEXT NOT NULL,
      severity TEXT NOT NULL,
      message TEXT NOT NULL,
      details_json TEXT NOT NULL DEFAULT '{}',
      actor_email TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const nowIso = new Date().toISOString();
  db.prepare(`
    INSERT OR IGNORE INTO dian_habilitacion_config (
      id, razon_social, nit, dv, modo_operacion, ambiente,
      software_id, software_pin, test_set_id, clave_tecnica,
      resolucion_numero, prefijo, rango_desde, rango_hasta, fecha_desde, fecha_hasta,
      meta_fv, meta_nc, meta_nd, cert_ready, cert_issuer, cert_expires_at,
      circuit_breaker_paused, circuit_breaker_reason, dian_email_ref, matricula_mercantil, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'default',
    'CABANA HERRERA JHOANA PAOLA',
    '1042422227',
    '1',
    'Software Propio',
    '2',
    SOVEREIGN_DIAN_SOFTWARE_ID,
    SOVEREIGN_DIAN_PIN.replace(/^-/, ''),
    '',
    'fc8eac422eba16e22ffd8c6f94b3f40a6e38162c',
    '18760000001',
    'SETP',
    990000000,
    995000000,
    '2019-01-19',
    '2030-01-19',
    8,
    1,
    1,
    0,
    '',
    '',
    0,
    null,
    'facturacionelectronica@dian.gov.co (Registro Modo Software Propio)',
    SOVEREIGN_MATRICULA,
    nowIso
  );

  // Seed ONLY a single safe starter draft (SETP990000001) — never flood the queue blindly!
  const docCount = (db.prepare('SELECT COUNT(*) as cnt FROM dian_test_set_documents').get() as { cnt: number }).cnt;
  if (docCount === 0) {
    const { issueDate, issueTimeCo } = getColombiaNowParts();
    const base = 100000;
    const iva = 19000;
    const total = 119000;
    const docId = 'dian_doc_setp_990000001';
    db.prepare(`
      INSERT INTO dian_test_set_documents (
        id, seq_number, doc_type, document_number, issue_date, issue_time_co,
        buyer_nit, buyer_name, buyer_email, description,
        line_extension_amount, iva_rate, iva_amount, payable_amount,
        status, preflight_checks_json, preflight_passed, blocking_errors_count, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      docId,
      1,
      'FV',
      'SETP990000001',
      issueDate,
      issueTimeCo,
      '222222222222',
      'CONSUMIDOR FINAL',
      'jhoanacabana16@gmail.com',
      'Prueba controlada #1 — Servicio de software y soporte técnico (Habilitación DIAN)',
      base,
      19,
      iva,
      total,
      'BORRADOR',
      '[]',
      0,
      0,
      nowIso
    );

    recordEvent(db, {
      documentId: docId,
      documentNumber: 'SETP990000001',
      action: 'MODO_OPERACION_REGISTRADO',
      severity: 'INFO',
      message:
        'Modo de Operación Software Propio detectado (CABANA HERRERA JHOANA PAOLA). Se prepara únicamente el documento #1 SETP990000001 en borrador para validar paso a paso antes de surtir más pruebas.',
      details: { sourceEmail: 'facturacionelectronica@dian.gov.co', rangePrefix: 'SETP' },
    });
  }
}

export function getDianHabilitacionConfig(db: Database.Database): DianHabilitacionConfig {
  ensureDianTestSetSchema(db);
  return db
    .prepare("SELECT * FROM dian_habilitacion_config WHERE id = 'default'")
    .get() as DianHabilitacionConfig;
}

export function updateDianHabilitacionConfig(
  db: Database.Database,
  patch: Partial<{
    razon_social: string;
    nit: string;
    dv: string;
    software_id: string;
    software_pin: string;
    test_set_id: string;
    clave_tecnica: string;
    resolucion_numero: string;
    prefijo: string;
    rango_desde: number;
    rango_hasta: number;
    fecha_desde: string;
    fecha_hasta: string;
    meta_fv: number;
    meta_nc: number;
    meta_nd: number;
    cert_ready: boolean;
    cert_issuer: string;
    cert_expires_at: string;
    circuit_breaker_paused: boolean;
    circuit_breaker_reason: string | null;
  }>,
  actorEmail = 'jhoanacabana16@gmail.com'
): DianHabilitacionConfig {
  const current = getDianHabilitacionConfig(db);

  const prefijo =
    typeof patch.prefijo === 'string' && patch.prefijo.trim()
      ? patch.prefijo.trim().toUpperCase()
      : current.prefijo;
  if (!PREFIX_REGEX.test(prefijo)) {
    throw Object.assign(new Error('Prefijo inválido: usa 1 a 4 letras/números en mayúscula (ej. SETP).'), {
      statusCode: 400,
    });
  }

  const rangoDesde = patch.rango_desde !== undefined ? Number(patch.rango_desde) : current.rango_desde;
  const rangoHasta = patch.rango_hasta !== undefined ? Number(patch.rango_hasta) : current.rango_hasta;
  if (!Number.isInteger(rangoDesde) || !Number.isInteger(rangoHasta) || rangoDesde <= 0 || rangoHasta < rangoDesde) {
    throw Object.assign(new Error('El rango numérico de pruebas es inválido (rango_hasta debe ser >= rango_desde).'), {
      statusCode: 400,
    });
  }

  const next = {
    razon_social: (patch.razon_social ?? current.razon_social).trim().slice(0, 140),
    nit: (patch.nit ?? current.nit).replace(/\D/g, '').slice(0, 15) || current.nit,
    dv: (patch.dv ?? current.dv).replace(/\D/g, '').slice(0, 1) || current.dv,
    software_id: (patch.software_id ?? current.software_id).trim().slice(0, 64),
    software_pin: (patch.software_pin ?? current.software_pin).trim().slice(0, 20),
    test_set_id: (patch.test_set_id ?? current.test_set_id).trim().slice(0, 64),
    clave_tecnica: (patch.clave_tecnica ?? current.clave_tecnica).trim().slice(0, 128),
    resolucion_numero: (patch.resolucion_numero ?? current.resolucion_numero).trim().slice(0, 32),
    prefijo,
    rango_desde: rangoDesde,
    rango_hasta: rangoHasta,
    fecha_desde: (patch.fecha_desde ?? current.fecha_desde).trim().slice(0, 10),
    fecha_hasta: (patch.fecha_hasta ?? current.fecha_hasta).trim().slice(0, 10),
    meta_fv: Math.max(1, Math.min(100, Math.round(Number(patch.meta_fv ?? current.meta_fv)))),
    meta_nc: Math.max(0, Math.min(50, Math.round(Number(patch.meta_nc ?? current.meta_nc)))),
    meta_nd: Math.max(0, Math.min(50, Math.round(Number(patch.meta_nd ?? current.meta_nd)))),
    cert_ready: patch.cert_ready !== undefined ? (patch.cert_ready ? 1 : 0) : current.cert_ready,
    cert_issuer: (patch.cert_issuer ?? current.cert_issuer).trim().slice(0, 100),
    cert_expires_at: (patch.cert_expires_at ?? current.cert_expires_at).trim().slice(0, 10),
    circuit_breaker_paused:
      patch.circuit_breaker_paused !== undefined
        ? patch.circuit_breaker_paused
          ? 1
          : 0
        : current.circuit_breaker_paused,
    circuit_breaker_reason:
      patch.circuit_breaker_reason !== undefined
        ? patch.circuit_breaker_reason
        : current.circuit_breaker_reason,
    updated_at: new Date().toISOString(),
  };

  db.prepare(`
    UPDATE dian_habilitacion_config SET
      razon_social = ?, nit = ?, dv = ?, software_id = ?, software_pin = ?,
      test_set_id = ?, clave_tecnica = ?, resolucion_numero = ?, prefijo = ?,
      rango_desde = ?, rango_hasta = ?, fecha_desde = ?, fecha_hasta = ?,
      meta_fv = ?, meta_nc = ?, meta_nd = ?, cert_ready = ?, cert_issuer = ?,
      cert_expires_at = ?, circuit_breaker_paused = ?, circuit_breaker_reason = ?,
      updated_at = ?
    WHERE id = 'default'
  `).run(
    next.razon_social,
    next.nit,
    next.dv,
    next.software_id,
    next.software_pin,
    next.test_set_id,
    next.clave_tecnica,
    next.resolucion_numero,
    next.prefijo,
    next.rango_desde,
    next.rango_hasta,
    next.fecha_desde,
    next.fecha_hasta,
    next.meta_fv,
    next.meta_nc,
    next.meta_nd,
    next.cert_ready,
    next.cert_issuer,
    next.cert_expires_at,
    next.circuit_breaker_paused,
    next.circuit_breaker_reason,
    next.updated_at
  );

  recordEvent(db, {
    action: 'CONFIG_ACTUALIZADA',
    severity: next.circuit_breaker_paused ? 'WARNING' : 'INFO',
    message: next.circuit_breaker_paused
      ? `Freno de seguridad activado: ${next.circuit_breaker_reason || 'pausa preventiva por operador'}.`
      : 'Configuración de Habilitación DIAN (Software Propio) actualizada.',
    details: {
      softwareIdValidUuid: isValidUuid(next.software_id),
      testSetIdValidUuid: isValidUuid(next.test_set_id),
      certReady: Boolean(next.cert_ready),
      prefijo: next.prefijo,
      meta: { fv: next.meta_fv, nc: next.meta_nc, nd: next.meta_nd },
    },
    actorEmail,
  });

  return getDianHabilitacionConfig(db);
}

export function buildPreflightChecks(
  config: DianHabilitacionConfig,
  doc: DianTestDocument
): PreflightCheck[] {
  const checks: PreflightCheck[] = [];

  // 1. Software ID UUID v4 format (36 chars) — catches the 35-char typo immediately!
  const swValid = isValidUuid(config.software_id);
  checks.push({
    code: 'SW_ID_UUID',
    label: 'Software ID en formato UUID completo (36 caracteres)',
    passed: swValid,
    blocking: true,
    detail: swValid
      ? `Software ID válido (${config.software_id}).`
      : `ATENCIÓN: "${config.software_id}" tiene ${config.software_id.trim().length} caracteres; la DIAN exige UUID de 36 caracteres (8-4-4-4-12). Cópialo exacto desde tu portal DIAN.`,
  });

  // 2. TestSetId present & valid UUID
  const tsValid = isValidUuid(config.test_set_id);
  checks.push({
    code: 'TEST_SET_ID_UUID',
    label: 'TestSetId de Habilitación DIAN cargado (36 caracteres)',
    passed: tsValid,
    blocking: true,
    detail: tsValid
      ? `TestSetId configurado (${config.test_set_id}).`
      : 'Falta pegar el TestSetId que entrega el portal Habilitación DIAN (Participantes → Facturador → Configurar modos de operación).',
  });

  // 3. Software PIN numeric (typically 5 digits)
  const pinValid = /^\d{4,6}$/.test(config.software_pin.trim());
  checks.push({
    code: 'SW_PIN_VALID',
    label: 'PIN del Software numérico válido (sin signos negativos)',
    passed: pinValid,
    blocking: true,
    detail: pinValid
      ? `PIN configurado (${config.software_pin.trim().length} dígitos).`
      : `El PIN "${config.software_pin}" debe ser solo dígitos (4 a 6) tal como aparece en la DIAN.`,
  });

  // 4. Resolution / Prefix / Numeric Range
  const expectedPrefix = doc.doc_type === 'FV' ? config.prefijo : doc.doc_type;
  const numPart = doc.document_number.startsWith(expectedPrefix)
    ? doc.document_number.slice(expectedPrefix.length)
    : '';
  const numInt = /^\d+$/.test(numPart) ? Number(numPart) : NaN;
  const inRange =
    doc.doc_type !== 'FV'
      ? Number.isInteger(numInt) && numInt > 0
      : Number.isInteger(numInt) && numInt >= config.rango_desde && numInt <= config.rango_hasta;
  checks.push({
    code: 'PREFIJO_RANGO',
    label: 'Prefijo y consecutivo dentro de la resolución de pruebas',
    passed: inRange,
    blocking: true,
    detail: inRange
      ? `${doc.document_number} válido dentro del rango ${doc.doc_type === 'FV' ? `${config.rango_desde}–${config.rango_hasta}` : 'interno NC/ND'}.`
      : `${doc.document_number} fuera de prefijo "${expectedPrefix}" o rango autorizado.`,
  });

  // 5. Issue date & Colombia timezone (-05:00)
  const dateOk = DATE_REGEX.test(doc.issue_date);
  const timeOk = TIME_CO_REGEX.test(doc.issue_time_co);
  checks.push({
    code: 'FECHA_HORA_CO',
    label: 'Fecha (YYYY-MM-DD) y Hora Colombia (-05:00)',
    passed: dateOk && timeOk,
    blocking: true,
    detail:
      dateOk && timeOk
        ? `${doc.issue_date} ${doc.issue_time_co} conforme al Anexo Técnico 1.9.`
        : `Formato inválido (${doc.issue_date} ${doc.issue_time_co}). Evita rechazo regla FAD09/FAJ14.`,
  });

  // 6. Arithmetic totals (LineExtension + IVA === PayableAmount)
  const expectedIva = Number(((doc.line_extension_amount * doc.iva_rate) / 100).toFixed(2));
  const expectedTotal = Number((doc.line_extension_amount + expectedIva).toFixed(2));
  const mathOk =
    doc.line_extension_amount > 0 &&
    Math.abs(doc.iva_amount - expectedIva) < 0.01 &&
    Math.abs(doc.payable_amount - expectedTotal) < 0.01;
  checks.push({
    code: 'ARITMETICA_IVA',
    label: 'Cuadre aritmético exacto Subtotal + IVA = Total',
    passed: mathOk,
    blocking: true,
    detail: mathOk
      ? `$${formatMoney2(doc.line_extension_amount)} + $${formatMoney2(doc.iva_amount)} (IVA ${doc.iva_rate}%) = $${formatMoney2(doc.payable_amount)} COP.`
      : `Discrepancia matemática: esperado IVA ${formatMoney2(expectedIva)}, Total ${formatMoney2(expectedTotal)}.`,
  });

  // 7. NC / ND BillingReference check
  if (doc.doc_type !== 'FV') {
    const refOk = Boolean(
      doc.ref_document_number && doc.ref_cufe && doc.ref_cufe.length === 96 && doc.ref_issue_date
    );
    checks.push({
      code: 'REF_FACTURA_ORIGEN',
      label: `Referencia obligatoria de Factura Origen para ${doc.doc_type}`,
      passed: refOk,
      blocking: true,
      detail: refOk
        ? `Vinculada a ${doc.ref_document_number} (CUFE 96 hex, fecha ${doc.ref_issue_date}).`
        : `Toda ${doc.doc_type} exige referenciar una factura SETP con CUFE SHA-384 válido y fecha.`,
    });
  }

  // 8. Digital certificate (.p12/.pfx) readiness (honest non-blocking for XML preview, blocking for real transmission)
  const certOk = Boolean(config.cert_ready);
  checks.push({
    code: 'CERTIFICADO_XADES',
    label: 'Certificado Digital de Firma (.p12 / .pfx) confirmado por operador',
    passed: certOk,
    blocking: false,
    detail: certOk
      ? `Listo para firma externa XAdES-EPES${config.cert_issuer ? ` (${config.cert_issuer})` : ''}.`
      : 'Pendiente confirmar tu certificado digital (.p12/.pfx) de GSE/Andes/Certicámara. Puedes pre-validar y descargar el XML UBL 2.1, pero NO transmitir sin firma real.',
  });

  // 9. Environment strictly locked to Habilitación (2)
  const envOk = config.ambiente === '2';
  checks.push({
    code: 'AMBIENTE_PRUEBAS',
    label: 'Ambiente bloqueado en Habilitación DIAN (TipoAmbiente = 2)',
    passed: envOk,
    blocking: true,
    detail: envOk
      ? 'Protegido: no afecta facturación real de producción.'
      : 'PELIGRO: ambiente no está en 2 (Habilitación).',
  });

  return checks;
}

export function buildUbl21Xml(config: DianHabilitacionConfig, doc: DianTestDocument): string {
  const cufe =
    doc.cufe_or_cude ||
    computeDianCufeOrCude({
      docType: doc.doc_type,
      documentNumber: doc.document_number,
      issueDate: doc.issue_date,
      issueTimeCo: doc.issue_time_co,
      lineExtensionAmount: doc.line_extension_amount,
      ivaAmount: doc.iva_amount,
      payableAmount: doc.payable_amount,
      nitEmisor: config.nit,
      buyerNit: doc.buyer_nit,
      claveTecnica: config.clave_tecnica,
      softwarePin: config.software_pin,
      ambiente: config.ambiente,
    });

  const ssc =
    doc.software_security_code ||
    computeSoftwareSecurityCode(config.software_id, config.software_pin, doc.document_number);

  const rootTag =
    doc.doc_type === 'FV' ? 'Invoice' : doc.doc_type === 'NC' ? 'CreditNote' : 'DebitNote';
  const rootNs =
    doc.doc_type === 'FV'
      ? 'urn:oasis:names:specification:ubl:schema:xsd:Invoice-2'
      : doc.doc_type === 'NC'
      ? 'urn:oasis:names:specification:ubl:schema:xsd:CreditNote-2'
      : 'urn:oasis:names:specification:ubl:schema:xsd:DebitNote-2';
  const lineTag =
    doc.doc_type === 'FV' ? 'InvoiceLine' : doc.doc_type === 'NC' ? 'CreditNoteLine' : 'DebitNoteLine';
  const qtyTag =
    doc.doc_type === 'FV' ? 'InvoicedQuantity' : doc.doc_type === 'NC' ? 'CreditedQuantity' : 'DebitedQuantity';
  const totalTag = doc.doc_type === 'ND' ? 'RequestedMonetaryTotal' : 'LegalMonetaryTotal';
  const schemeName = doc.doc_type === 'FV' ? 'CUFE-SHA384' : 'CUDE-SHA384';
  const profileId =
    doc.doc_type === 'FV'
      ? 'DIAN 2.1: Factura Electrónica de Venta'
      : doc.doc_type === 'NC'
      ? 'DIAN 2.1: Nota Crédito de Factura Electrónica de Venta'
      : 'DIAN 2.1: Nota Débito de Factura Electrónica de Venta';
  const docTypeCodeLine =
    doc.doc_type === 'FV' ? '  <cbc:InvoiceTypeCode>01</cbc:InvoiceTypeCode>\n' : '';
  const billingRefXml =
    doc.doc_type !== 'FV' && doc.ref_document_number && doc.ref_cufe
      ? `  <cac:BillingReference>
    <cac:InvoiceDocumentReference>
      <cbc:ID>${escapeXml(doc.ref_document_number)}</cbc:ID>
      <cbc:UUID schemeName="CUFE-SHA384">${escapeXml(doc.ref_cufe)}</cbc:UUID>
      <cbc:IssueDate>${escapeXml(doc.ref_issue_date || doc.issue_date)}</cbc:IssueDate>
    </cac:InvoiceDocumentReference>
  </cac:BillingReference>\n`
      : '';

  return `<?xml version="1.0" encoding="UTF-8"?>
<${rootTag} xmlns="${rootNs}"
  xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
  xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"
  xmlns:ext="urn:oasis:names:specification:ubl:schema:xsd:CommonExtensionComponents-2"
  xmlns:sts="dian:gov:co:facturaelectronica:Structures-2-1">
  <ext:UBLExtensions>
    <ext:UBLExtension>
      <ext:ExtensionContent>
        <sts:DianExtensions>
          <sts:InvoiceControl>
            <sts:InvoiceAuthorization>${escapeXml(config.resolucion_numero)}</sts:InvoiceAuthorization>
            <sts:AuthorizationPeriod>
              <cbc:StartDate>${escapeXml(config.fecha_desde)}</cbc:StartDate>
              <cbc:EndDate>${escapeXml(config.fecha_hasta)}</cbc:EndDate>
            </sts:AuthorizationPeriod>
            <sts:AuthorizedInvoices>
              <sts:Prefix>${escapeXml(config.prefijo)}</sts:Prefix>
              <sts:From>${config.rango_desde}</sts:From>
              <sts:To>${config.rango_hasta}</sts:To>
            </sts:AuthorizedInvoices>
          </sts:InvoiceControl>
          <sts:InvoiceSource>
            <cbc:IdentificationCode listAgencyID="6" listAgencyName="United Nations Economic Commission for Europe" listSchemeURI="urn:oasis:names:specification:ubl:codelist:gc:CountryIdentificationCode-2.1">CO</cbc:IdentificationCode>
          </sts:InvoiceSource>
          <sts:SoftwareProvider>
            <sts:ProviderID schemeAgencyID="195" schemeID="${escapeXml(config.dv)}" schemeName="31">${escapeXml(config.nit)}</sts:ProviderID>
            <sts:SoftwareID schemeAgencyID="195">${escapeXml(config.software_id)}</sts:SoftwareID>
          </sts:SoftwareProvider>
          <sts:SoftwareSecurityCode schemeAgencyID="195">${escapeXml(ssc)}</sts:SoftwareSecurityCode>
        </sts:DianExtensions>
      </ext:ExtensionContent>
    </ext:UBLExtension>
    <ext:UBLExtension>
      <ext:ExtensionContent><!-- PENDIENTE: Insertar firma real XAdES-EPES (.p12/.pfx) antes de transmitir a vpfe-hab.dian.gov.co --></ext:ExtensionContent>
    </ext:UBLExtension>
  </ext:UBLExtensions>
  <cbc:UBLVersionID>UBL 2.1</cbc:UBLVersionID>
  <cbc:CustomizationID>10</cbc:CustomizationID>
  <cbc:ProfileID>${escapeXml(profileId)}</cbc:ProfileID>
  <cbc:ProfileExecutionID>${escapeXml(config.ambiente)}</cbc:ProfileExecutionID>
  <cbc:ID>${escapeXml(doc.document_number)}</cbc:ID>
  <cbc:UUID schemeID="${escapeXml(config.ambiente)}" schemeName="${schemeName}">${escapeXml(cufe)}</cbc:UUID>
  <cbc:IssueDate>${escapeXml(doc.issue_date)}</cbc:IssueDate>
  <cbc:IssueTime>${escapeXml(doc.issue_time_co)}</cbc:IssueTime>
${docTypeCodeLine}  <cbc:DocumentCurrencyCode>COP</cbc:DocumentCurrencyCode>
  <cbc:LineCountNumeric>1</cbc:LineCountNumeric>
${billingRefXml}  <cac:AccountingSupplierParty>
    <cac:Party>
      <cac:PartyName><cbc:Name>${escapeXml(config.razon_social)}</cbc:Name></cac:PartyName>
      <cac:PartyTaxScheme>
        <cbc:RegistrationName>${escapeXml(config.razon_social)}</cbc:RegistrationName>
        <cbc:CompanyID schemeAgencyID="195" schemeID="${escapeXml(config.dv)}" schemeName="31">${escapeXml(config.nit)}</cbc:CompanyID>
        <cac:TaxScheme><cbc:ID>01</cbc:ID><cbc:Name>IVA</cbc:Name></cac:TaxScheme>
      </cac:PartyTaxScheme>
      <cac:Contact><cbc:ElectronicMail>jhoanacabana16@gmail.com</cbc:ElectronicMail></cac:Contact>
    </cac:Party>
  </cac:AccountingSupplierParty>
  <cac:AccountingCustomerParty>
    <cac:Party>
      <cac:PartyName><cbc:Name>${escapeXml(doc.buyer_name)}</cbc:Name></cac:PartyName>
      <cac:PartyTaxScheme>
        <cbc:RegistrationName>${escapeXml(doc.buyer_name)}</cbc:RegistrationName>
        <cbc:CompanyID schemeAgencyID="195" schemeName="13">${escapeXml(doc.buyer_nit)}</cbc:CompanyID>
        <cac:TaxScheme><cbc:ID>01</cbc:ID><cbc:Name>IVA</cbc:Name></cac:TaxScheme>
      </cac:PartyTaxScheme>
      <cac:Contact><cbc:ElectronicMail>${escapeXml(doc.buyer_email)}</cbc:ElectronicMail></cac:Contact>
    </cac:Party>
  </cac:AccountingCustomerParty>
  <cac:TaxTotal>
    <cbc:TaxAmount currencyID="COP">${formatMoney2(doc.iva_amount)}</cbc:TaxAmount>
    <cac:TaxSubtotal>
      <cbc:TaxableAmount currencyID="COP">${formatMoney2(doc.line_extension_amount)}</cbc:TaxableAmount>
      <cbc:TaxAmount currencyID="COP">${formatMoney2(doc.iva_amount)}</cbc:TaxAmount>
      <cac:TaxCategory>
        <cbc:Percent>${formatMoney2(doc.iva_rate)}</cbc:Percent>
        <cac:TaxScheme><cbc:ID>01</cbc:ID><cbc:Name>IVA</cbc:Name></cac:TaxScheme>
      </cac:TaxCategory>
    </cac:TaxSubtotal>
  </cac:TaxTotal>
  <cac:${totalTag}>
    <cbc:LineExtensionAmount currencyID="COP">${formatMoney2(doc.line_extension_amount)}</cbc:LineExtensionAmount>
    <cbc:TaxExclusiveAmount currencyID="COP">${formatMoney2(doc.line_extension_amount)}</cbc:TaxExclusiveAmount>
    <cbc:TaxInclusiveAmount currencyID="COP">${formatMoney2(doc.payable_amount)}</cbc:TaxInclusiveAmount>
    <cbc:PayableAmount currencyID="COP">${formatMoney2(doc.payable_amount)}</cbc:PayableAmount>
  </cac:${totalTag}>
  <cac:${lineTag}>
    <cbc:ID>1</cbc:ID>
    <cbc:${qtyTag} unitCode="94">1.00</cbc:${qtyTag}>
    <cbc:LineExtensionAmount currencyID="COP">${formatMoney2(doc.line_extension_amount)}</cbc:LineExtensionAmount>
    <cac:Item>
      <cbc:Description>${escapeXml(doc.description)}</cbc:Description>
    </cac:Item>
    <cac:Price>
      <cbc:PriceAmount currencyID="COP">${formatMoney2(doc.line_extension_amount)}</cbc:PriceAmount>
      <cbc:BaseQuantity unitCode="94">1.00</cbc:BaseQuantity>
    </cac:Price>
  </cac:${lineTag}>
</${rootTag}>
`;
}

export function runDocumentPreflight(
  db: Database.Database,
  docId: string,
  actorEmail = 'jhoanacabana16@gmail.com'
) {
  const config = getDianHabilitacionConfig(db);
  const doc = db
    .prepare('SELECT * FROM dian_test_set_documents WHERE id = ?')
    .get(docId) as DianTestDocument | undefined;

  if (!doc) {
    throw Object.assign(new Error(`Documento de prueba no encontrado (${docId}).`), { statusCode: 404 });
  }

  const checks = buildPreflightChecks(config, doc);
  const blockingErrors = checks.filter((c) => c.blocking && !c.passed);
  const cufe = computeDianCufeOrCude({
    docType: doc.doc_type,
    documentNumber: doc.document_number,
    issueDate: doc.issue_date,
    issueTimeCo: doc.issue_time_co,
    lineExtensionAmount: doc.line_extension_amount,
    ivaAmount: doc.iva_amount,
    payableAmount: doc.payable_amount,
    nitEmisor: config.nit,
    buyerNit: doc.buyer_nit,
    claveTecnica: config.clave_tecnica,
    softwarePin: config.software_pin,
    ambiente: config.ambiente,
  });
  const ssc = computeSoftwareSecurityCode(config.software_id, config.software_pin, doc.document_number);
  const xml = buildUbl21Xml(config, { ...doc, cufe_or_cude: cufe, software_security_code: ssc });
  const xmlSha256 = crypto.createHash('sha256').update(xml).digest('hex');

  const nowIso = new Date().toISOString();
  const passedAllBlocking = blockingErrors.length === 0;
  let nextStatus: DianTestDocStatus = doc.status;
  if (doc.status !== 'ACEPTADO_DIAN') {
    nextStatus = passedAllBlocking
      ? config.cert_ready
        ? 'XML_LISTO_PARA_FIRMA'
        : 'PREVALIDADO_OK'
      : 'PREFLIGHT_ERROR';
  }

  db.prepare(`
    UPDATE dian_test_set_documents SET
      cufe_or_cude = ?,
      software_security_code = ?,
      xml_sha256 = ?,
      status = ?,
      preflight_checks_json = ?,
      preflight_passed = ?,
      blocking_errors_count = ?,
      last_checked_at = ?
    WHERE id = ?
  `).run(
    cufe,
    ssc,
    xmlSha256,
    nextStatus,
    JSON.stringify(checks),
    passedAllBlocking ? 1 : 0,
    blockingErrors.length,
    nowIso,
    doc.id
  );

  recordEvent(db, {
    documentId: doc.id,
    documentNumber: doc.document_number,
    action: passedAllBlocking ? 'PREVALIDACION_APROBADA' : 'PREVALIDACION_CON_BLOQUEOS',
    severity: passedAllBlocking ? 'SUCCESS' : 'ERROR',
    message: passedAllBlocking
      ? `${doc.document_number} superó ${checks.filter((c) => c.passed).length}/${checks.length} controles locales. CUFE/CUDE SHA-384 y SoftwareSecurityCode listos.`
      : `${doc.document_number} detenido por ${blockingErrors.length} error(es) bloqueante(s): ${blockingErrors.map((e) => e.code).join(', ')}.`,
    details: { xmlSha256: xmlSha256.slice(0, 16), blockingCodes: blockingErrors.map((e) => e.code) },
    actorEmail,
  });

  if (passedAllBlocking) {
    appendAuditLedgerEntry(db, 'DIAN_TESTSET_PREFLIGHT_OK', {
      documentNumber: doc.document_number,
      docType: doc.doc_type,
      cufePreview: cufe.slice(0, 24),
      xmlSha256,
      verifiedBy: actorEmail,
      verifiedAt: nowIso,
    });
  }

  return {
    document: db.prepare('SELECT * FROM dian_test_set_documents WHERE id = ?').get(doc.id) as DianTestDocument,
    checks,
    xml,
    xmlSha256,
    passedAllBlocking,
    blockingErrors,
  };
}

export function stageNextTestDocument(
  db: Database.Database,
  params: {
    docType?: DianTestDocType;
    description?: string;
    lineExtensionAmount?: number;
    ivaRate?: number;
    buyerNit?: string;
    buyerName?: string;
    buyerEmail?: string;
    actorEmail?: string;
  }
) {
  const config = getDianHabilitacionConfig(db);

  // Anti-"surtir a loca" safety gate #1: circuit breaker paused
  if (config.circuit_breaker_paused) {
    throw Object.assign(
      new Error(
        `Freno de seguridad activo: ${config.circuit_breaker_reason || 'revisa y reanuda el monitor antes de preparar el siguiente documento.'}`
      ),
      { statusCode: 409 }
    );
  }

  const allDocs = db
    .prepare('SELECT * FROM dian_test_set_documents ORDER BY seq_number ASC')
    .all() as DianTestDocument[];

  // Anti-"surtir a loca" safety gate #2: NEVER prepare next doc if latest doc still has blocking errors or rejection!
  const lastDoc = allDocs[allDocs.length - 1];
  if (lastDoc && (lastDoc.status === 'PREFLIGHT_ERROR' || lastDoc.status === 'RECHAZADO_DIAN')) {
    throw Object.assign(
      new Error(
        `Detenido por seguridad: el documento anterior (${lastDoc.document_number}) está en estado ${lastDoc.status}. Corrígelo y valídalo antes de surtir el siguiente.`
      ),
      { statusCode: 409 }
    );
  }

  const docType: DianTestDocType =
    params.docType === 'NC' || params.docType === 'ND' ? params.docType : 'FV';

  // Anti-"surtir a loca" safety gate #3: enforce configured test set quotas
  const countByType = {
    FV: allDocs.filter((d) => d.doc_type === 'FV').length,
    NC: allDocs.filter((d) => d.doc_type === 'NC').length,
    ND: allDocs.filter((d) => d.doc_type === 'ND').length,
  };
  if (
    (docType === 'FV' && countByType.FV >= config.meta_fv) ||
    (docType === 'NC' && countByType.NC >= config.meta_nc) ||
    (docType === 'ND' && countByType.ND >= config.meta_nd)
  ) {
    throw Object.assign(
      new Error(`Meta del Set de Pruebas alcanzada para ${docType} (${countByType[docType]} ya preparados).`),
      { statusCode: 409 }
    );
  }

  const nextSeq = allDocs.length > 0 ? lastDoc.seq_number + 1 : 1;
  const { issueDate, issueTimeCo } = getColombiaNowParts();

  let documentNumber: string;
  let refDocNumber: string | null = null;
  let refCufe: string | null = null;
  let refIssueDate: string | null = null;

  if (docType === 'FV') {
    const num = config.rango_desde + 1 + countByType.FV;
    if (num > config.rango_hasta) {
      throw Object.assign(new Error('Rango autorizado de pruebas agotado.'), { statusCode: 409 });
    }
    documentNumber = `${config.prefijo}${num}`;
  } else {
    const originFv = allDocs.find((d) => d.doc_type === 'FV' && d.cufe_or_cude);
    if (!originFv || !originFv.cufe_or_cude) {
      throw Object.assign(
        new Error(
          `Para preparar una ${docType}, primero pre-valida al menos una Factura de Venta (FV) con CUFE SHA-384 calculado.`
        ),
        { statusCode: 409 }
      );
    }
    const localNum = 990000001 + (docType === 'NC' ? countByType.NC : countByType.ND);
    documentNumber = `${docType}${localNum}`;
    refDocNumber = originFv.document_number;
    refCufe = originFv.cufe_or_cude;
    refIssueDate = originFv.issue_date;
  }

  const rawBase = Number(params.lineExtensionAmount ?? (docType === 'FV' ? 100000 + countByType.FV * 25000 : 25000));
  if (!Number.isFinite(rawBase) || rawBase <= 0) {
    throw Object.assign(new Error('El subtotal debe ser mayor que 0.'), { statusCode: 400 });
  }
  const lineExtensionAmount = Number(rawBase.toFixed(2));
  const ivaRate = params.ivaRate !== undefined ? Number(params.ivaRate) : 19;
  const ivaAmount = Number(((lineExtensionAmount * ivaRate) / 100).toFixed(2));
  const payableAmount = Number((lineExtensionAmount + ivaAmount).toFixed(2));
  const docId = `dian_doc_${documentNumber.toLowerCase()}`;
  const nowIso = new Date().toISOString();

  db.prepare(`
    INSERT INTO dian_test_set_documents (
      id, seq_number, doc_type, document_number, issue_date, issue_time_co,
      buyer_nit, buyer_name, buyer_email, description,
      line_extension_amount, iva_rate, iva_amount, payable_amount,
      ref_document_number, ref_cufe, ref_issue_date,
      status, preflight_checks_json, preflight_passed, blocking_errors_count, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    docId,
    nextSeq,
    docType,
    documentNumber,
    issueDate,
    issueTimeCo,
    (params.buyerNit || '222222222222').replace(/\D/g, '') || '222222222222',
    (params.buyerName || 'CONSUMIDOR FINAL').trim().slice(0, 120),
    (params.buyerEmail || 'jhoanacabana16@gmail.com').trim().slice(0, 120),
    (
      params.description ||
      (docType === 'FV'
        ? `Prueba controlada #${nextSeq} — Servicios tecnológicos / software`
        : docType === 'NC'
        ? `Nota Crédito de prueba referenciando ${refDocNumber}`
        : `Nota Débito de prueba referenciando ${refDocNumber}`)
    )
      .trim()
      .slice(0, 200),
    lineExtensionAmount,
    ivaRate,
    ivaAmount,
    payableAmount,
    refDocNumber,
    refCufe,
    refIssueDate,
    'BORRADOR',
    '[]',
    0,
    0,
    nowIso
  );

  recordEvent(db, {
    documentId: docId,
    documentNumber,
    action: 'DOCUMENTO_PREPARADO_PASO_A_PASO',
    severity: 'INFO',
    message: `Preparado documento #${nextSeq} (${docType}: ${documentNumber}) por $${formatMoney2(payableAmount)} COP en cola paso a paso.`,
    actorEmail: params.actorEmail,
  });

  // Immediately run pre-flight check so operator sees exact green/red checks before taking action
  return runDocumentPreflight(db, docId, params.actorEmail);
}

export function recordExternalDianPortalResult(
  db: Database.Database,
  params: {
    docId: string;
    outcome: 'ENVIADO_PORTAL_DIAN' | 'ACEPTADO_DIAN' | 'RECHAZADO_DIAN';
    dianZipKey?: string;
    dianStatusCode?: string;
    dianResponseMessage?: string;
    actorEmail?: string;
  }
) {
  const doc = db
    .prepare('SELECT * FROM dian_test_set_documents WHERE id = ?')
    .get(params.docId) as DianTestDocument | undefined;
  if (!doc) {
    throw Object.assign(new Error('Documento no encontrado.'), { statusCode: 404 });
  }

  const nowIso = new Date().toISOString();
  const zipKey = (params.dianZipKey || doc.dian_zip_key || '').trim().slice(0, 120) || null;
  const statusCode = (params.dianStatusCode || (params.outcome === 'ACEPTADO_DIAN' ? '00' : '')).trim().slice(0, 20) || null;
  const message = (params.dianResponseMessage || '').trim().slice(0, 400) || null;

  db.prepare(`
    UPDATE dian_test_set_documents SET
      status = ?,
      dian_zip_key = ?,
      dian_status_code = ?,
      dian_response_message = ?,
      sent_at = COALESCE(sent_at, ?),
      accepted_at = CASE WHEN ? = 'ACEPTADO_DIAN' THEN ? ELSE accepted_at END
    WHERE id = ?
  `).run(params.outcome, zipKey, statusCode, message, nowIso, params.outcome, nowIso, doc.id);

  // Automatic circuit breaker on DIAN rejection! ("No surtir a loca")
  if (params.outcome === 'RECHAZADO_DIAN') {
    const reason = `Rechazo DIAN en ${doc.document_number} (StatusCode ${statusCode || 'ERR'}): ${message || 'Revisar regla DIAN antes de continuar.'}`;
    db.prepare(`
      UPDATE dian_habilitacion_config
      SET circuit_breaker_paused = 1, circuit_breaker_reason = ?, updated_at = ?
      WHERE id = 'default'
    `).run(reason, nowIso);
    recordEvent(db, {
      documentId: doc.id,
      documentNumber: doc.document_number,
      action: 'CIRCUIT_BREAKER_ACTIVADO',
      severity: 'ERROR',
      message: reason,
      details: { zipKey, statusCode },
      actorEmail: params.actorEmail,
    });
  } else {
    recordEvent(db, {
      documentId: doc.id,
      documentNumber: doc.document_number,
      action: params.outcome === 'ACEPTADO_DIAN' ? 'ACEPTADO_EN_DIAN' : 'ENVIADO_A_DIAN_HABILITACION',
      severity: params.outcome === 'ACEPTADO_DIAN' ? 'SUCCESS' : 'INFO',
      message:
        params.outcome === 'ACEPTADO_DIAN'
          ? `${doc.document_number} marcado como ACEPTADO en portal DIAN Habilitación (ZipKey: ${zipKey || 'N/A'}, Code: ${statusCode || '00'}).`
          : `${doc.document_number} marcado como enviado al portal DIAN (ZipKey: ${zipKey || 'pendiente'}).`,
      details: { zipKey, statusCode, message },
      actorEmail: params.actorEmail,
    });
  }

  const ledgerHash = appendAuditLedgerEntry(db, 'DIAN_TESTSET_PORTAL_RESULT', {
    documentNumber: doc.document_number,
    outcome: params.outcome,
    zipKey,
    statusCode,
    message,
    recordedBy: params.actorEmail || 'jhoanacabana16@gmail.com',
    recordedAt: nowIso,
  });

  emitComplianceSyncEvent({
    type: 'AUDIT_VERIFIED',
    timestamp: nowIso,
    message: `Set de Pruebas DIAN: ${doc.document_number} → ${params.outcome}.`,
  });

  return {
    document: db.prepare('SELECT * FROM dian_test_set_documents WHERE id = ?').get(doc.id) as DianTestDocument,
    ledgerHash,
  };
}

export function getDianTestSetStatus(db: Database.Database) {
  const config = getDianHabilitacionConfig(db);
  const documents = db
    .prepare('SELECT * FROM dian_test_set_documents ORDER BY seq_number ASC')
    .all() as DianTestDocument[];
  const events = db
    .prepare('SELECT * FROM dian_test_set_events ORDER BY created_at DESC, rowid DESC LIMIT 30')
    .all() as any[];

  const configChecks = [
    {
      code: 'CONFIG_SW_ID',
      label: 'Software ID UUID válido (36 caracteres)',
      passed: isValidUuid(config.software_id),
      detail: isValidUuid(config.software_id)
        ? config.software_id
        : `Tiene ${config.software_id.trim().length} caracteres — corrígelo con el UUID de 36 chars del portal DIAN.`,
    },
    {
      code: 'CONFIG_TEST_SET_ID',
      label: 'TestSetId del portal DIAN',
      passed: isValidUuid(config.test_set_id),
      detail: isValidUuid(config.test_set_id)
        ? config.test_set_id
        : 'Pendiente pegar el TestSetId desde Participantes → Facturador → Software Propio.',
    },
    {
      code: 'CONFIG_PIN',
      label: 'PIN del software (4–6 dígitos)',
      passed: /^\d{4,6}$/.test(config.software_pin.trim()),
      detail: /^\d{4,6}$/.test(config.software_pin.trim())
        ? `${config.software_pin.trim().length} dígitos configurados.`
        : `Valor actual "${config.software_pin}" inválido (sin signo negativo).`,
    },
    {
      code: 'CONFIG_CERT',
      label: 'Certificado digital (.p12 / .pfx) listo para firma XAdES-EPES',
      passed: Boolean(config.cert_ready),
      detail: config.cert_ready
        ? `Confirmado${config.cert_issuer ? ` (${config.cert_issuer})` : ''}.`
        : 'Sin confirmar todavía. No se enviará a DIAN sin certificado real.',
    },
  ];

  const byType = (t: DianTestDocType) => {
    const list = documents.filter((d) => d.doc_type === t);
    return {
      prepared: list.length,
      prevalidated: list.filter((d) => d.preflight_passed === 1).length,
      sent: list.filter((d) => d.status === 'ENVIADO_PORTAL_DIAN' || d.status === 'ACEPTADO_DIAN').length,
      accepted: list.filter((d) => d.status === 'ACEPTADO_DIAN').length,
      rejected: list.filter((d) => d.status === 'RECHAZADO_DIAN').length,
    };
  };

  const fvStats = byType('FV');
  const ncStats = byType('NC');
  const ndStats = byType('ND');
  const totalMeta = config.meta_fv + config.meta_nc + config.meta_nd;
  const totalAccepted = fvStats.accepted + ncStats.accepted + ndStats.accepted;
  const totalPrevalidated = fvStats.prevalidated + ncStats.prevalidated + ndStats.prevalidated;

  const readyToTransmit =
    configChecks.every((c) => c.passed) &&
    !config.circuit_breaker_paused &&
    documents.some((d) => d.preflight_passed === 1);

  const recommendedNextStep = config.circuit_breaker_paused
    ? `Revisar y resolver el bloqueo: ${config.circuit_breaker_reason || 'pausa preventiva activa'}.`
    : !isValidUuid(config.software_id)
    ? 'Paso 1: Corrige el Software ID (UUID de 36 caracteres) tomado exactamente del portal DIAN.'
    : !isValidUuid(config.test_set_id)
    ? 'Paso 2: Pega el TestSetId que aparece en tu cuenta DIAN Habilitación.'
    : !config.cert_ready
    ? 'Paso 3: Confirma que tienes tu Certificado Digital (.p12/.pfx) listo para firma XAdES-EPES.'
    : documents.length > 0 && documents[documents.length - 1].preflight_passed === 0
    ? `Paso 4: Ejecuta la Pre-Validación Local de ${documents[documents.length - 1].document_number}.`
    : 'Paso 5: Descarga el XML UBL 2.1, fírmalo con tu certificado .p12, envíalo a vpfe-hab.dian.gov.co y registra el ZipKey / StatusCode aquí antes de pasar al siguiente documento.';

  return {
    config,
    configChecks,
    readyToTransmit,
    recommendedNextStep,
    progress: {
      totalMeta,
      totalPrepared: documents.length,
      totalPrevalidated,
      totalAccepted,
      fv: { meta: config.meta_fv, ...fvStats },
      nc: { meta: config.meta_nc, ...ncStats },
      nd: { meta: config.meta_nd, ...ndStats },
    },
    documents: documents.map((d) => ({
      ...d,
      preflightChecks: JSON.parse(d.preflight_checks_json || '[]') as PreflightCheck[],
    })),
    events: events.map((e) => ({
      ...e,
      details: JSON.parse(e.details_json || '{}'),
    })),
    honestScopeNote:
      'Este monitor calcula CUFE/CUDE SHA-384, SoftwareSecurityCode y XML UBL 2.1 real localmente y aplica freno de seguridad paso a paso. El envío final a vpfe-hab.dian.gov.co requiere firmar el XML con tu certificado digital privado (.p12/.pfx) fuera de este navegador.',
  };
}
