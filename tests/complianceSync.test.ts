import { describe, it, expect, beforeEach } from 'vitest';
import Database from 'better-sqlite3';
import {
  buildFiscalComplianceReport,
  buildOmnipulseDianSiigoAudit,
  ensureComplianceSyncSchema,
  settleBatchComplianceItems,
  settleComplianceItem,
  verifyAndRecordOmnipulseDianAudit,
} from '../src/server/complianceSyncEngine';
import { createGitHubConnectorRouter } from '../src/server/githubConnectorEngine';
import { initializePprSchema, seedSiliconCaribePpr } from '../src/server/pprRegistryEngine';

function createTestDb() {
  const db = new Database(':memory:');
  db.exec(`
    CREATE TABLE wallets (
      did TEXT PRIMARY KEY,
      balance REAL DEFAULT 0.0,
      nit TEXT DEFAULT '1042422227-1'
    );
    CREATE TABLE ledger (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
      type TEXT NOT NULL,
      data TEXT NOT NULL,
      prev_hash TEXT,
      hash TEXT NOT NULL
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
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE provider_invoices (
      id TEXT PRIMARY KEY,
      provider TEXT NOT NULL,
      project_id TEXT,
      invoice_number TEXT NOT NULL,
      amount REAL NOT NULL,
      currency TEXT NOT NULL,
      due_date TEXT NOT NULL,
      status TEXT NOT NULL,
      email TEXT NOT NULL,
      description TEXT,
      cufe TEXT,
      nit_emisor TEXT,
      iva_amount REAL DEFAULT 0,
      retefuente_amount REAL DEFAULT 0,
      reteica_amount REAL DEFAULT 0,
      matched_inventory_sku TEXT,
      dian_validation_status TEXT DEFAULT 'VALIDADA_DIAN',
      payment_priority TEXT DEFAULT 'MEDIA',
      items_detail TEXT
    );
    CREATE TABLE compliance_inventory (
      id TEXT PRIMARY KEY,
      sku TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      current_stock INTEGER NOT NULL,
      min_stock_alert INTEGER NOT NULL,
      unit_cost_avg REAL NOT NULL,
      last_purchase_price REAL NOT NULL,
      total_valuation REAL NOT NULL,
      unit_measure TEXT NOT NULL,
      warehouse_location TEXT NOT NULL,
      last_invoice_ref TEXT,
      reorder_status TEXT DEFAULT 'OPTIMO',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE tax_obligations (
      id TEXT PRIMARY KEY,
      tax_code TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      entity TEXT NOT NULL,
      period TEXT NOT NULL,
      due_date TEXT NOT NULL,
      base_taxable REAL NOT NULL,
      tax_rate REAL NOT NULL,
      amount_due REAL NOT NULL,
      currency TEXT DEFAULT 'COP',
      status TEXT DEFAULT 'PENDIENTE',
      priority TEXT DEFAULT 'CRITICA_ALTA',
      penalties_risk REAL DEFAULT 0,
      description TEXT,
      paid_at DATETIME,
      payment_receipt TEXT
    );
    CREATE TABLE customs_registrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      dian_number TEXT NOT NULL UNIQUE,
      import_export_type TEXT NOT NULL,
      description TEXT NOT NULL,
      declared_value REAL NOT NULL,
      dian_tax REAL NOT NULL,
      origin_country TEXT NOT NULL,
      destination_country TEXT NOT NULL,
      review_status TEXT DEFAULT 'PENDIENTE_DIAN_VERIFICATION',
      category TEXT DEFAULT 'Hardware',
      timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE software_projects (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      repository TEXT NOT NULL,
      category TEXT NOT NULL,
      version TEXT DEFAULT 'v1.0.0',
      release_date TEXT DEFAULT CURRENT_TIMESTAMP,
      owner TEXT DEFAULT 'Jhoana Cabana Herrera',
      owner_cc TEXT DEFAULT '1042422227',
      ledger_hash TEXT,
      status TEXT DEFAULT 'DEVELOPMENT',
      description TEXT
    );
  `);

  db.prepare(`INSERT INTO wallets (did, balance) VALUES (?, ?)`).run('did:lumina:1042422227-1', 5.0);

  db.prepare(`
    INSERT INTO compliance_inventory (
      id, sku, name, category, current_stock, min_stock_alert, unit_cost_avg, last_purchase_price, total_valuation, unit_measure, warehouse_location, last_invoice_ref, reorder_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'inv_sen_mcu',
    'SEN-MCU-8840',
    'Chips Microcontroladores Sentinel FFI C++',
    'HARDWARE_NODES',
    42,
    15,
    340,
    345,
    14280,
    'Unidades',
    'Bodega Barranquilla',
    'FAC-ELEC-2026-401',
    'OPTIMO'
  );

  db.prepare(`
    INSERT INTO compliance_inventory (
      id, sku, name, category, current_stock, min_stock_alert, unit_cost_avg, last_purchase_price, total_valuation, unit_measure, warehouse_location, last_invoice_ref, reorder_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'inv_lic_siigo',
    'LIC-SIIGO-2026',
    'API Siigo Conectividad Facturación Electrónica DIAN',
    'SOFTWARE_LICENSES',
    1,
    1,
    38.5,
    38.5,
    38.5,
    'Licencia',
    'Nube Colombia',
    'FAC-SIIGO-2026-88',
    'OPTIMO'
  );

  db.prepare(`
    INSERT INTO provider_invoices (
      id, provider, project_id, invoice_number, amount, currency, due_date, status, email, description,
      cufe, nit_emisor, iva_amount, retefuente_amount, reteica_amount, matched_inventory_sku, dian_validation_status, payment_priority, items_detail
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'inv_hw_chips_col',
    'Silicon Caribe S.A.S.',
    'NEXUS-HARDWARE-HW01',
    'FAC-ELEC-2026-401',
    17000000.0,
    'COP',
    '2026-05-16',
    'PENDING',
    'ventas@siliconcaribe.com.co',
    '20 Microcontroladores Sentinel FFI',
    '72cd0189fa943015a9f24e93bb201088c21a4819d90184e91823bb0091aa112',
    '800.198.442-9',
    2714285.0,
    425000.0,
    164220.0,
    'SEN-MCU-8840',
    'VALIDADA_DIAN',
    'CRITICA_ALTA',
    '20x Microcontroladores Sentinel FFI'
  );

  db.prepare(`
    INSERT INTO provider_invoices (
      id, provider, project_id, invoice_number, amount, currency, due_date, status, email, description,
      cufe, nit_emisor, iva_amount, retefuente_amount, reteica_amount, matched_inventory_sku, dian_validation_status, payment_priority, items_detail
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'siigo_pastdue_1',
    'Siigo',
    'SIIGO-API-CONNECT',
    'FAC-SIIGO-2026-88',
    154000.0,
    'COP',
    '2026-05-30',
    'PENDING',
    'jhoanacabana16@gmail.com',
    'Factura Electronica API Plan Pyme Trimestral',
    '39af4c8872b109e5e34167a80b18fa99c154e201b1a7d6538b72013f9901b981',
    '900.528.113-1',
    24588.0,
    3850.0,
    1487.64,
    'LIC-SIIGO-2026',
    'VALIDADA_DIAN',
    'MEDIA',
    'Suscripción Trimestral API Siigo Conectividad Electrónica'
  );

  db.prepare(`
    INSERT INTO provider_invoices (
      id, provider, project_id, invoice_number, amount, currency, due_date, status, email, description
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'vercel_pastdue_1',
    'Vercel',
    'prj_MYXSg6zH7L9vJNisAygYh1ldoTUN',
    'INV-VERCEL-2026-004',
    20.0,
    'USD',
    '2026-05-15',
    'PENDING',
    'jhoanacabana16@gmail.com',
    'Team Plan Overage'
  );

  db.prepare(`
    INSERT INTO tax_obligations (
      id, tax_code, name, entity, period, due_date, base_taxable, tax_rate, amount_due, currency, status, priority, penalties_risk, description
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'tax_f500_aduanas',
    'DIAN-F500-DU894721',
    'Aranceles Aduaneros & IVA de Importación',
    'DIAN Aduanas Puerto Barranquilla',
    'Importación Q2 2026',
    '2026-05-14',
    260000000.0,
    19.0,
    49400000.0,
    'COP',
    'PENDIENTE',
    'CRITICA_ALTA',
    4800000.0,
    'Nacionalización e internación definitiva'
  );

  db.prepare(`
    INSERT INTO customs_registrations (dian_number, import_export_type, description, declared_value, dian_tax, origin_country, destination_country, review_status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'DU-2026-894721',
    'IMPORTACION_HARDWARE',
    'Chips Sentinel',
    65000.0,
    12350.0,
    'USA',
    'Colombia',
    'APROBADO_DECLARADO'
  );

  db.prepare(`
    INSERT INTO software_projects (id, name, repository, category, version, status, description, ledger_hash)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'SBR_PELICAN_CORE',
    'SBR Pelican Engine',
    'github.com/luminaofsol/sbr-pelican-core',
    'Geoprocessing',
    'v3.4.1',
    'RELEASED',
    'Motor SBR Pelican',
    'LUMINA-DNDA-10-992-2025'
  );

  ensureComplianceSyncSchema(db);
  createGitHubConnectorRouter(db);
  initializePprSchema(db);
  seedSiliconCaribePpr(db);
  return db;
}

describe('Compliance Sync Engine & Sovereign Channels (Omni Pulse IAM / Lumina Matriz)', () => {
  let db: Database.Database;

  beforeEach(() => {
    db = createTestDb();
  });

  it('settles DIAN tax obligation via OMNI_PULSE_IAM and updates pool, accounting, ledger, and report KPIs immediately', () => {
    const before = buildFiscalComplianceReport(db);
    expect(before.toPayItems.length).toBe(4);
    expect(before.discrepancies.some((d) => d.id === 'DISC_TAX_F500_DUE')).toBe(true);

    const res = settleComplianceItem(db, {
      id: 'tax_f500_aduanas',
      kind: 'TAX',
      paymentChannel: 'OMNI_PULSE_IAM',
    });

    expect(res.settled.paymentChannel).toBe('OMNI_PULSE_IAM');
    expect(res.settled.paymentReceipt).toMatch(/^IAM-DIAN-2026-/);
    expect(res.settled.authorizationToken).toMatch(/^IAM-PULSE-/);
    expect(res.settled.amountUSD).toBe(12350);

    const iamPool = res.treasuryChannels.find((c) => c.channel_id === 'OMNI_PULSE_IAM');
    expect(iamPool?.disbursed_usd).toBe(12350);
    expect(iamPool?.settlements_count).toBe(1);

    const after = buildFiscalComplianceReport(db);
    expect(after.metrics.pendingTaxesCount).toBe(0);
    expect(after.metrics.paidTaxesCount).toBe(1);
    expect(after.metrics.totalToPayUSD).toBe(4308.5); // 4250 + 38.5 (Siigo) + 20 (Vercel)
    expect(after.discrepancies.some((d) => d.id === 'DISC_TAX_F500_DUE')).toBe(false);
    expect(after.settledItems?.length).toBe(1);
    expect(after.settledItems?.[0].paymentChannel).toBe('OMNI_PULSE_IAM');

    const acc = db.prepare("SELECT * FROM accounting_entries WHERE status = 'SETTLED'").all() as any[];
    expect(acc.length).toBe(1);
    expect(acc[0].amount).toBe(12350);

    const ledgerRows = db.prepare("SELECT * FROM ledger WHERE type = 'WALLET_TRANSACTION'").all() as any[];
    expect(ledgerRows.length).toBe(1);
    expect(JSON.parse(ledgerRows[0].data).receipt).toBe(res.settled.paymentReceipt);
  });

  it('settles FAC-ELEC-2026-401 via LUMINA_MATRIZ and propagates to PPR VeriTrust without faking bank extracts', () => {
    const res = settleComplianceItem(db, {
      id: 'inv_hw_chips_col',
      kind: 'INVOICE',
      paymentChannel: 'LUMINA_MATRIZ',
    });

    expect(res.settled.paymentChannel).toBe('LUMINA_MATRIZ');
    expect(res.settled.paymentReceipt).toMatch(/^MTZ-PROV-2026-/);
    expect(res.settled.pprSynced).toBe(true);
    expect(res.settled.pprCode).toBe('PPR-2026-000401');

    const ppr = db.prepare("SELECT * FROM ppr_records WHERE ppr_code = 'PPR-2026-000401'").get() as any;
    expect(ppr.treasury_payment_status).toBe('SOPORTE_REGISTRADO');
    expect(ppr.payment_mode).toBe('INTERNO');
    expect(ppr.audit_score).toBe(75); // 55 base + 10 EGRESO_CONTABLE + 10 COMPROBANTE_PAGO

    const bankExtract = db
      .prepare("SELECT * FROM ppr_evidence WHERE ppr_id = ? AND evidence_type = 'EXTRACTO_BANCARIO'")
      .get(ppr.id);
    expect(bankExtract).toBeUndefined();
  });

  it('preserves PAID invoice status across non-destructive INSERT OR IGNORE startup seed', () => {
    settleComplianceItem(db, {
      id: 'vercel_pastdue_1',
      kind: 'INVOICE',
      paymentChannel: 'OMNI_PULSE_IAM',
    });

    // Simulate server startup seed using INSERT OR IGNORE
    db.prepare(`
      INSERT OR IGNORE INTO provider_invoices (id, provider, project_id, invoice_number, amount, currency, due_date, status, email, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'vercel_pastdue_1',
      'Vercel',
      'prj_MYXSg6zH7L9vJNisAygYh1ldoTUN',
      'INV-VERCEL-2026-004',
      20.0,
      'USD',
      '2026-05-15',
      'PENDING',
      'jhoanacabana16@gmail.com',
      'Team Plan Overage'
    );

    const inv = db.prepare('SELECT * FROM provider_invoices WHERE id = ?').get('vercel_pastdue_1') as any;
    expect(inv.status).toBe('PAID');
    expect(inv.payment_channel).toBe('OMNI_PULSE_IAM');
    expect(inv.payment_receipt).toMatch(/^IAM-PROV-2026-/);
  });

  it('prevents double-settlement and rolls back atomically when WALLET_LUMINA has insufficient balance', () => {
    expect(() =>
      settleComplianceItem(db, {
        id: 'vercel_pastdue_1', // $20 USD, wallet only has $5 USD
        kind: 'INVOICE',
        paymentChannel: 'WALLET_LUMINA',
      })
    ).toThrow(/Saldo insuficiente/);

    const inv = db.prepare('SELECT status FROM provider_invoices WHERE id = ?').get('vercel_pastdue_1') as any;
    expect(inv.status).toBe('PENDING');

    const batch = settleBatchComplianceItems(db, {
      scope: 'ALL_PENDING',
      paymentChannel: 'OMNI_PULSE_IAM',
    });

    expect(batch.settledItems.length).toBe(4);
    expect(batch.totalUSD).toBe(16658.5); // 12350 + 4250 + 38.5 + 20

    const reportAfter = buildFiscalComplianceReport(db);
    expect(reportAfter.toPayItems.length).toBe(0);
    expect(reportAfter.metrics.totalToPayUSD).toBe(0);
    expect(reportAfter.metrics.totalSettledCount).toBe(4);

    expect(() =>
      settleComplianceItem(db, {
        id: 'vercel_pastdue_1',
        kind: 'INVOICE',
        paymentChannel: 'LUMINA_MATRIZ',
      })
    ).toThrow(/ya se encuentra pagada/);
  });

  it('binds 1042422227/Omnipulse-Iam- to Entidad DIAN, Siigo (FAC-SIIGO-2026-88), and Registro Propio with SHA-256 attestation', () => {
    const initialAudit = buildOmnipulseDianSiigoAudit(db);
    expect(initialAudit.iamBinding.iamRepoSlug).toBe('1042422227/Omnipulse-Iam-');
    expect(initialAudit.iamBinding.legacyGithubRepo).toBe('jcabanaherrera@gmail.com.1042422227.repositorio');
    expect(initialAudit.dianEntity.softwareId).toBe('34a7c250-6340-4f8c-b991-6aa65e2d801');
    expect(initialAudit.dianEntity.cufeValidatedCount).toBe(2);
    expect(initialAudit.siigo.invoiceNumber).toBe('FAC-SIIGO-2026-88');
    expect(initialAudit.siigo.invoiceStatus).toBe('PENDING');
    expect(initialAudit.siigo.inventorySkuLinked).toBe(true);
    expect(initialAudit.registroPropio.matriculaMercantil).toBe('040-332709');
    expect(initialAudit.registroPropio.softwareProjectsCount).toBe(1);
    expect(initialAudit.registroPropio.primaryPprCode).toBe('PPR-2026-000401');
    expect(initialAudit.checksPassed).toBe(4);
    expect(initialAudit.checksTotal).toBe(4);

    // Settle Siigo invoice via OMNI_PULSE_IAM and verify audit reflects real PAID status
    settleComplianceItem(db, {
      id: 'siigo_pastdue_1',
      kind: 'INVOICE',
      paymentChannel: 'OMNI_PULSE_IAM',
    });

    const verified = verifyAndRecordOmnipulseDianAudit(db, 'jhoanacabana16@gmail.com');
    expect(verified.verification.tokenId).toMatch(/^OMNI-DIAN-REG-/);
    expect(verified.verification.attestationHash).toHaveLength(64);
    expect(verified.audit.siigo.invoiceStatus).toBe('PAID');
    expect(verified.audit.siigo.paymentChannel).toBe('OMNI_PULSE_IAM');
    expect(verified.audit.siigo.paymentReceipt).toMatch(/^IAM-PROV-2026-/);
    expect(verified.audit.lastVerification?.tokenId).toBe(verified.verification.tokenId);

    const ledgerAuditRows = db
      .prepare("SELECT * FROM ledger WHERE type = 'DIAN_OMNIPULSE_REGISTRY_AUDIT'")
      .all() as any[];
    expect(ledgerAuditRows.length).toBe(1);
    expect(JSON.parse(ledgerAuditRows[0].data).iamRepoSlug).toBe('1042422227/Omnipulse-Iam-');

    const ghConn = db.prepare("SELECT * FROM github_connections WHERE id = 'gh_conn_1042422227'").get() as any;
    expect(ghConn.iam_repo_slug).toBe('1042422227/Omnipulse-Iam-');
    expect(ghConn.last_audit_hash).toBe(verified.verification.attestationHash);
  });
});
