import { describe, it, expect, beforeEach } from 'vitest';
import Database from 'better-sqlite3';
import {
  buildUbl21Xml,
  computeDianCufeOrCude,
  computeSoftwareSecurityCode,
  ensureDianTestSetSchema,
  getDianTestSetStatus,
  isValidUuid,
  recordExternalDianPortalResult,
  runDocumentPreflight,
  stageNextTestDocument,
  updateDianHabilitacionConfig,
} from '../src/server/dianTestSetEngine';

function createDianTestDb() {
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
  ensureDianTestSetSchema(db);
  return db;
}

const VALID_SW_ID = '34a7c250-6340-4f8c-b991-6aa65e2d801f';
const VALID_TEST_SET_ID = '9a11e2c4-7f3b-4d8e-a123-456789abcdef';

describe('DIAN Habilitación Software Propio — Set de Pruebas Engine', () => {
  let db: Database.Database;

  beforeEach(() => {
    db = createDianTestDb();
  });

  it('catches the 35-char Software ID typo and missing TestSetId on starter SETP990000001 preflight', () => {
    expect(isValidUuid('34a7c250-6340-4f8c-b991-6aa65e2d801')).toBe(false);
    expect(isValidUuid(VALID_SW_ID)).toBe(true);

    const status = getDianTestSetStatus(db);
    expect(status.documents).toHaveLength(1);
    expect(status.documents[0].document_number).toBe('SETP990000001');
    expect(status.config.software_pin).toBe('16061');
    expect(status.config.ambiente).toBe('2');

    const pf = runDocumentPreflight(db, 'dian_doc_setp_990000001');
    expect(pf.passedAllBlocking).toBe(false);
    expect(pf.document.status).toBe('PREFLIGHT_ERROR');
    expect(pf.blockingErrors.map((e) => e.code)).toContain('SW_ID_UUID');
    expect(pf.blockingErrors.map((e) => e.code)).toContain('TEST_SET_ID_UUID');

    // Safety gate blocks staging the next document while previous has PREFLIGHT_ERROR
    expect(() => stageNextTestDocument(db, { docType: 'FV' })).toThrow(/PREFLIGHT_ERROR/);
  });

  it('computes real 96-hex SHA-384 CUFE/CUDE and SoftwareSecurityCode and emits valid escaped UBL 2.1 XML', () => {
    const ssc = computeSoftwareSecurityCode(VALID_SW_ID, '16061', 'SETP990000001');
    expect(ssc).toMatch(/^[0-9a-f]{96}$/);

    const cufe = computeDianCufeOrCude({
      docType: 'FV',
      documentNumber: 'SETP990000001',
      issueDate: '2026-12-20',
      issueTimeCo: '19:00:00-05:00',
      lineExtensionAmount: 100000,
      ivaAmount: 19000,
      payableAmount: 119000,
      nitEmisor: '1042422227',
      buyerNit: '222222222222',
      claveTecnica: 'fc8eac422eba16e22ffd8c6f94b3f40a6e38162c',
      softwarePin: '16061',
      ambiente: '2',
    });
    expect(cufe).toMatch(/^[0-9a-f]{96}$/);

    updateDianHabilitacionConfig(db, {
      software_id: VALID_SW_ID,
      test_set_id: VALID_TEST_SET_ID,
      software_pin: '16061',
      cert_ready: true,
      cert_issuer: 'GSE',
    });

    const pf = runDocumentPreflight(db, 'dian_doc_setp_990000001');
    expect(pf.passedAllBlocking).toBe(true);
    expect(pf.document.status).toBe('XML_LISTO_PARA_FIRMA');
    expect(pf.document.cufe_or_cude).toMatch(/^[0-9a-f]{96}$/);
    expect(pf.document.software_security_code).toBe(ssc);

    const xml = buildUbl21Xml(getDianTestSetStatus(db).config, pf.document);
    expect(xml).toContain('<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"');
    expect(xml).toContain(`<cbc:UUID schemeID="2" schemeName="CUFE-SHA384">${pf.document.cufe_or_cude}</cbc:UUID>`);
    expect(xml).toContain(`<sts:SoftwareSecurityCode schemeAgencyID="195">${ssc}</sts:SoftwareSecurityCode>`);
    expect(xml).toContain('PENDIENTE: Insertar firma real XAdES-EPES');

    // Escapes XML special chars safely
    const escapedXml = buildUbl21Xml(getDianTestSetStatus(db).config, {
      ...pf.document,
      buyer_name: 'ACME <Test> & Co',
      description: 'Servicio "Pro" & Soporte',
    });
    expect(escapedXml).toContain('ACME &lt;Test&gt; &amp; Co');
    expect(escapedXml).toContain('Servicio &quot;Pro&quot; &amp; Soporte');
  });

  it('stages FV and NC referencing origin FV CUFE, enforces quotas, and triggers circuit breaker on RECHAZADO_DIAN', () => {
    updateDianHabilitacionConfig(db, {
      software_id: VALID_SW_ID,
      test_set_id: VALID_TEST_SET_ID,
      meta_fv: 2,
      meta_nc: 1,
      meta_nd: 1,
    });

    const fv1 = runDocumentPreflight(db, 'dian_doc_setp_990000001');
    expect(fv1.passedAllBlocking).toBe(true);

    // Stage 2nd FV
    const fv2 = stageNextTestDocument(db, { docType: 'FV', lineExtensionAmount: 200000, ivaRate: 19 });
    expect(fv2.document.document_number).toBe('SETP990000002');
    expect(fv2.document.iva_amount).toBe(38000);
    expect(fv2.document.payable_amount).toBe(238000);
    expect(fv2.passedAllBlocking).toBe(true);

    // Quota reached for FV (meta_fv = 2)
    expect(() => stageNextTestDocument(db, { docType: 'FV' })).toThrow(/Meta del Set de Pruebas alcanzada/);

    // Stage NC referencing FV1
    const nc1 = stageNextTestDocument(db, { docType: 'NC', lineExtensionAmount: 50000, ivaRate: 19 });
    expect(nc1.document.document_number).toBe('NC990000001');
    expect(nc1.document.ref_document_number).toBe('SETP990000001');
    expect(nc1.document.ref_cufe).toBe(fv1.document.cufe_or_cude);
    expect(nc1.passedAllBlocking).toBe(true);
    expect(nc1.xml).toContain('<CreditNote xmlns="urn:oasis:names:specification:ubl:schema:xsd:CreditNote-2"');
    expect(nc1.xml).toContain('<cac:BillingReference>');

    // Record accepted FV1 and rejected NC1 -> circuit breaker activates automatically
    const acc = recordExternalDianPortalResult(db, {
      docId: fv1.document.id,
      outcome: 'ACEPTADO_DIAN',
      dianZipKey: 'zip-001',
      dianStatusCode: '00',
      dianResponseMessage: 'Procesado Correctamente.',
    });
    expect(acc.document.status).toBe('ACEPTADO_DIAN');
    expect(acc.ledgerHash).toHaveLength(64);

    const rej = recordExternalDianPortalResult(db, {
      docId: nc1.document.id,
      outcome: 'RECHAZADO_DIAN',
      dianZipKey: 'zip-002',
      dianStatusCode: '99',
      dianResponseMessage: 'Regla FAD09: fecha inválida',
    });
    expect(rej.document.status).toBe('RECHAZADO_DIAN');

    const afterStatus = getDianTestSetStatus(db);
    expect(afterStatus.config.circuit_breaker_paused).toBe(1);
    expect(afterStatus.progress.fv.accepted).toBe(1);
    expect(afterStatus.progress.nc.rejected).toBe(1);

    // Circuit breaker blocks next document staging
    expect(() => stageNextTestDocument(db, { docType: 'ND' })).toThrow(/Freno de seguridad activo/);

    // Ledger recorded both portal results + preflights
    const ledgerCount = (db.prepare('SELECT COUNT(*) as cnt FROM ledger').get() as { cnt: number }).cnt;
    expect(ledgerCount).toBeGreaterThanOrEqual(5);
  });
});
