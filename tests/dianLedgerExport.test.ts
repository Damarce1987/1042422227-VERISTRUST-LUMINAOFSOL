import { describe, it, expect, beforeEach } from 'vitest';
import Database from 'better-sqlite3';
import {
  buildDianLedgerExportPayload,
  generateDianLedgerExport,
} from '../src/server/dianLedgerExportEngine';

function createExportTestDb() {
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
    CREATE TABLE provider_invoices (
      id TEXT PRIMARY KEY,
      provider TEXT NOT NULL,
      invoice_number TEXT NOT NULL,
      nit_emisor TEXT,
      amount REAL NOT NULL,
      currency TEXT NOT NULL,
      iva_amount REAL DEFAULT 0,
      retefuente_amount REAL DEFAULT 0,
      reteica_amount REAL DEFAULT 0,
      due_date TEXT NOT NULL,
      status TEXT NOT NULL,
      dian_validation_status TEXT,
      cufe TEXT,
      email TEXT NOT NULL,
      description TEXT,
      matched_inventory_sku TEXT,
      payment_channel TEXT,
      payment_receipt TEXT,
      paid_at TEXT,
      ledger_hash TEXT
    );
    CREATE TABLE tax_obligations (
      id TEXT PRIMARY KEY,
      tax_code TEXT NOT NULL,
      name TEXT NOT NULL,
      entity TEXT NOT NULL,
      period TEXT NOT NULL,
      due_date TEXT NOT NULL,
      base_taxable REAL NOT NULL,
      tax_rate REAL NOT NULL,
      amount_due REAL NOT NULL,
      currency TEXT DEFAULT 'COP',
      status TEXT NOT NULL,
      priority TEXT,
      penalties_risk REAL DEFAULT 0,
      description TEXT,
      payment_channel TEXT,
      payment_receipt TEXT,
      paid_at TEXT,
      ledger_hash TEXT
    );
    CREATE TABLE accounting_entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL,
      concept TEXT NOT NULL,
      amount REAL NOT NULL,
      currency TEXT DEFAULT 'USD',
      approved_by TEXT,
      status TEXT NOT NULL,
      reference_invoice TEXT,
      category TEXT DEFAULT 'General',
      timestamp TEXT NOT NULL
    );
  `);

  db.prepare(`
    INSERT INTO provider_invoices (
      id, provider, invoice_number, nit_emisor, amount, currency, iva_amount, retefuente_amount, reteica_amount,
      due_date, status, dian_validation_status, cufe, email, description
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'inv_1',
    'Silicon Caribe <Test> & Co',
    'FAC-ELEC-2026-401',
    '800.198.442-9',
    1190000,
    'COP',
    190000,
    25000,
    9660,
    '2026-05-16',
    'PENDING',
    'VALIDADA_DIAN',
    'a'.repeat(96),
    'ventas@siliconcaribe.com.co',
    'Hardware "Sentinel" & Chips'
  );

  // Pending invoice without CUFE -> excluded in 'verified', included in 'all'
  db.prepare(`
    INSERT INTO provider_invoices (
      id, provider, invoice_number, amount, currency, due_date, status, dian_validation_status, cufe, email
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run('inv_2', 'SaaS Vendor', 'INV-002', 20, 'USD', '2026-05-15', 'PENDING', 'VALIDADA_DIAN', null, 'a@b.com');

  db.prepare(`
    INSERT INTO tax_obligations (
      id, tax_code, name, entity, period, due_date, base_taxable, tax_rate, amount_due, currency, status, payment_receipt, paid_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'tax_1',
    'DIAN-F300-2026-B2',
    'IVA Bimestral',
    'DIAN',
    '2026-B2',
    '2026-05-20',
    27000000,
    19,
    5130000,
    'COP',
    'PAGADO',
    'REC-001',
    '2026-05-18'
  );

  db.prepare(`
    INSERT INTO tax_obligations (
      id, tax_code, name, entity, period, due_date, base_taxable, tax_rate, amount_due, currency, status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run('tax_2', 'DIAN-F350-PEND', 'ReteFuente Pendiente', 'DIAN', '2026-05', '2026-05-25', 10000000, 10, 1000000, 'COP', 'PENDIENTE');

  db.prepare(`
    INSERT INTO accounting_entries (type, concept, amount, currency, approved_by, status, timestamp)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run('INGRESO', 'Licencia aprobada', 45000, 'USD', 'J. Cabana', 'APPROVED', '2026-05-10 12:00:00');

  db.prepare(`
    INSERT INTO accounting_entries (type, concept, amount, currency, status, timestamp)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run('EGRESO', 'Pendiente revision', 1200, 'USD', 'PENDING_REVIEW', '2026-05-11 12:00:00');

  return db;
}

describe('DIAN General Ledger XML & JSON Export Engine', () => {
  let db: Database.Database;

  beforeEach(() => {
    db = createExportTestDb();
  });

  it('filters to verified entries by default and includes pending entries when scope=all', () => {
    const verified = buildDianLedgerExportPayload(db, { scope: 'verified' });
    expect(verified.summary.invoicesCount).toBe(1);
    expect(verified.summary.taxObligationsCount).toBe(1);
    expect(verified.summary.accountingEntriesCount).toBe(1);
    expect(verified.summary.totalsByCurrency.COP.invoicesTotal).toBe(1190000);
    expect(verified.summary.totalsByCurrency.COP.ivaTotal).toBe(190000);
    expect(verified.summary.totalsByCurrency.COP.taxesTotal).toBe(5130000);
    expect(verified.integrity.payloadSha256).toMatch(/^[0-9a-f]{64}$/);

    const all = buildDianLedgerExportPayload(db, { scope: 'all' });
    expect(all.summary.invoicesCount).toBe(2);
    expect(all.summary.taxObligationsCount).toBe(2);
    expect(all.summary.accountingEntriesCount).toBe(2);
  });

  it('validates date range filters and rejects inverted ranges', () => {
    expect(() =>
      buildDianLedgerExportPayload(db, { from: '2026-06-01', to: '2026-05-01' })
    ).toThrow(/no puede ser mayor/i);

    const ranged = buildDianLedgerExportPayload(db, {
      scope: 'verified',
      from: '2026-05-17',
      to: '2026-05-20',
    });
    expect(ranged.summary.taxObligationsCount).toBe(1);
    expect(ranged.summary.invoicesCount).toBe(0);
    expect(ranged.summary.accountingEntriesCount).toBe(0);
  });

  it('renders escaped DIAN UBL 2.1 XML and JSON exports and records SHA-256 ledger audit entry', () => {
    const xmlExport = generateDianLedgerExport(db, 'xml', { scope: 'verified' });
    expect(xmlExport.contentType).toBe('application/xml; charset=utf-8');
    expect(xmlExport.filename).toMatch(/^DIAN_Ledger_1042422227_verified_\d{4}-\d{2}-\d{2}\.xml$/);
    expect(xmlExport.content).toContain('<AttachedDocument ');
    expect(xmlExport.content).toContain('<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2">');
    expect(xmlExport.content).toContain('Silicon Caribe &lt;Test&gt; &amp; Co');
    expect(xmlExport.content).toContain('Hardware &quot;Sentinel&quot; &amp; Chips');
    expect(xmlExport.content).toContain('<cbc:ID>06</cbc:ID><cbc:Name>ReteFuente</cbc:Name>');
    expect(xmlExport.content).toContain('<cbc:ID>07</cbc:ID><cbc:Name>ReteICA</cbc:Name>');
    expect(xmlExport.content).toContain('<dian:TaxCode>DIAN-F300-2026-B2</dian:TaxCode>');
    expect(xmlExport.content).toContain('PENDIENTE: Firma digital XAdES-EPES');
    expect(xmlExport.ledgerHash).toHaveLength(64);

    const jsonExport = generateDianLedgerExport(db, 'json', { scope: 'verified' });
    expect(jsonExport.contentType).toBe('application/json; charset=utf-8');
    const parsed = JSON.parse(jsonExport.content);
    expect(parsed.standard).toBe('DIAN UBL 2.1 · Anexo Técnico 1.9');
    expect(parsed.integrity.payloadSha256).toHaveLength(64);
    expect(parsed.invoices[0].invoiceNumber).toBe('FAC-ELEC-2026-401');

    const auditCount = (
      db.prepare("SELECT COUNT(*) as c FROM ledger WHERE type = 'DIAN_LEDGER_EXPORT'").get() as {
        c: number;
      }
    ).c;
    expect(auditCount).toBe(2);
  });
});
