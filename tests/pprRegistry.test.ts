import { describe, it, expect } from 'vitest';
import Database from 'better-sqlite3';
import express from 'express';
import {
  buildVerificationPayload,
  computeAuditScore,
  createPprRegistryRouter,
} from '../src/server/pprRegistryEngine';

function createTestApp() {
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
      dian_validation_status TEXT,
      payment_priority TEXT,
      items_detail TEXT
    );
  `);

  db.prepare(`
    INSERT INTO provider_invoices (
      id, provider, project_id, invoice_number, amount, currency, due_date, status, email, description,
      cufe, nit_emisor, iva_amount, retefuente_amount, reteica_amount, matched_inventory_sku, dian_validation_status
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'inv_hw_chips_col',
    'Silicon Caribe S.A.S. (Distribuidor Autorizado)',
    'NEXUS-HARDWARE-HW01',
    'FAC-ELEC-2026-401',
    17000000,
    'COP',
    '2026-05-16',
    'PENDING',
    'ventas@siliconcaribe.com.co',
    'Lote de 20 Microcontroladores Sentinel FFI',
    '72cd0189fa943015a9f24e93bb201088c21a4819d90184e91823bb0091aa112',
    '800.198.442-9',
    2714285,
    425000,
    164220,
    'SEN-MCU-8840',
    'VALIDADA_DIAN'
  );

  const app = express();
  app.use(express.json());
  app.use('/api/v1/ppr', createPprRegistryRouter(db));
  app.get('/verify/:veritrustId', (req, res) => {
    const payload = buildVerificationPayload(db, req.params.veritrustId);
    if (!payload) return res.status(404).json({ valid: false });
    return res.json(payload);
  });

  return { app, db };
}

describe('Lumina VeriTrust · Proof of Payment Registry (PPR)', () => {
  it('calculates the 100-point Auditability Score accurately across risk bands', () => {
    const res55 = computeAuditScore([
      { evidence_type: 'FACTURA_PDF', verified: 1 },
      { evidence_type: 'CUFE_DIAN', verified: 1 },
      { evidence_type: 'ORDEN_COMPRA', verified: 1 },
      { evidence_type: 'REMISION', verified: 1 },
      { evidence_type: 'INVENTARIO_SKU', verified: 1 },
    ]);
    expect(res55.score).toBe(55);
    expect(res55.riskBand).toBe('RIESGO_MEDIO');

    const res100 = computeAuditScore([
      { evidence_type: 'FACTURA_PDF', verified: 1 },
      { evidence_type: 'CUFE_DIAN', verified: 1 },
      { evidence_type: 'XML_FE', verified: 1 },
      { evidence_type: 'ORDEN_COMPRA', verified: 1 },
      { evidence_type: 'REMISION', verified: 1 },
      { evidence_type: 'INVENTARIO_SKU', verified: 1 },
      { evidence_type: 'EGRESO_CONTABLE', verified: 1 },
      { evidence_type: 'COMPROBANTE_PAGO', verified: 1 },
      { evidence_type: 'EXTRACTO_BANCARIO', verified: 1 },
      { evidence_type: 'ACTA_AUDITORIA', verified: 1 },
    ]);
    expect(res100.score).toBe(100);
    expect(res100.riskBand).toBe('AUDITADO');
  });

  it('seeds FAC-ELEC-2026-401 honestly without fake bank receipts and blocks PAGADO without proof', async () => {
    const { app } = createTestApp();
    const server = app.listen(0);
    const addr = server.address() as any;
    const base = `http://127.0.0.1:${addr.port}`;

    try {
      const listRes = await fetch(`${base}/api/v1/ppr`);
      const listData = await listRes.json();
      expect(listRes.status).toBe(200);
      expect(listData.records.length).toBe(1);

      const ppr = listData.records[0];
      expect(ppr.invoice_number).toBe('FAC-ELEC-2026-401');
      expect(ppr.veritrust_id).toBe('VT-2026-FAC-ELEC-2026-401');
      expect(ppr.status).toBe('VALIDADO');
      expect(ppr.treasury_payment_status).toBe('NO_EVIDENCIADO');
      expect(ppr.payment_reference).toBeNull();
      expect(ppr.siigo_egreso_number).toBeNull();
      expect(ppr.audit_score).toBe(55);

      // Advance VALIDADO -> APROBADO (COMPRAS already approved on seed)
      const approveStateRes = await fetch(`${base}/api/v1/ppr/${ppr.id}/state`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetState: 'APROBADO', actorRole: 'COMPRAS' }),
      });
      expect(approveStateRes.status).toBe(200);

      // Attempt APROBADO -> PAGADO WITHOUT payment voucher or egreso MUST fail (422)
      const blockedPaidRes = await fetch(`${base}/api/v1/ppr/${ppr.id}/state`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetState: 'PAGADO', actorRole: 'TESORERIA' }),
      });
      expect(blockedPaidRes.status).toBe(422);
      const blockedBody = await blockedPaidRes.json();
      expect(blockedBody.error).toContain('Bloqueo Probatorio');
    } finally {
      server.close();
    }
  });

  it('completes full evidence-backed lifecycle to CERRADO, enforces immutability, and verifies public QR endpoint', async () => {
    const { app } = createTestApp();
    const server = app.listen(0);
    const addr = server.address() as any;
    const base = `http://127.0.0.1:${addr.port}`;

    try {
      const pprId = 'ppr_fac_elec_2026_401';

      // Step 1: VALIDADO -> APROBADO
      await fetch(`${base}/api/v1/ppr/${pprId}/state`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetState: 'APROBADO', actorRole: 'SUPER_ADMIN' }),
      });

      // Step 2: Attach missing XML_FE, EGRESO_CONTABLE, COMPROBANTE_PAGO, EXTRACTO_BANCARIO, ACTA_AUDITORIA
      const attach = (body: Record<string, any>) =>
        fetch(`${base}/api/v1/ppr/${pprId}/evidence`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        });

      expect((await attach({ evidenceType: 'XML_FE', referenceCode: 'XML-UBL21-401', actorRole: 'COMPRAS' })).status).toBe(201);
      expect((await attach({ evidenceType: 'EGRESO_CONTABLE', referenceCode: 'CE-SIIGO-2026-0419', actorRole: 'TESORERIA' })).status).toBe(201);
      expect(
        (
          await attach({
            evidenceType: 'COMPROBANTE_PAGO',
            referenceCode: 'ACH-BANCOL-991824',
            paymentMode: 'TRANSFERENCIA',
            evidenceDate: '2026-05-16',
            actorRole: 'TESORERIA',
          })
        ).status
      ).toBe(201);
      expect((await attach({ evidenceType: 'EXTRACTO_BANCARIO', referenceCode: 'EXT-MAY-2026-881', actorRole: 'TESORERIA' })).status).toBe(201);
      expect((await attach({ evidenceType: 'ACTA_AUDITORIA', referenceCode: 'ACTA-AUD-2026-09', actorRole: 'AUDITOR' })).status).toBe(201);

      // Step 3: RACI approvals for TESORERIA and AUDITORIA
      const apprTesoreria = await fetch(`${base}/api/v1/ppr/${pprId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: 'TESORERIA', decision: 'APROBADO', actorRole: 'TESORERIA' }),
      });
      expect(apprTesoreria.status).toBe(201);

      const apprAuditoria = await fetch(`${base}/api/v1/ppr/${pprId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: 'AUDITORIA', decision: 'APROBADO', actorRole: 'AUDITOR' }),
      });
      expect(apprAuditoria.status).toBe(201);

      // Step 4: Transition APROBADO -> PAGADO -> CONCILIADO -> AUDITADO -> CERRADO
      for (const targetState of ['PAGADO', 'CONCILIADO', 'AUDITADO', 'CERRADO']) {
        const tr = await fetch(`${base}/api/v1/ppr/${pprId}/state`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ targetState, actorRole: 'SUPER_ADMIN' }),
        });
        expect(tr.status).toBe(200);
      }

      // Step 5: Verify CERRADO immutability (mutations rejected with 409)
      const mutAfterClose = await attach({
        evidenceType: 'ACTA_AUDITORIA',
        referenceCode: 'EXTRA-AFTER-CLOSE',
        actorRole: 'SUPER_ADMIN',
      });
      expect(mutAfterClose.status).toBe(409);

      // Step 6: Public verification endpoint returns canonical hash & 100/100 score
      const verifyRes = await fetch(`${base}/verify/VT-2026-FAC-ELEC-2026-401`);
      const verifyData = await verifyRes.json();
      expect(verifyRes.status).toBe(200);
      expect(verifyData.valid).toBe(true);
      expect(verifyData.documentType).toBe('PROOF_OF_PAYMENT_REGISTRY');
      expect(verifyData.status).toBe('CERRADO');
      expect(verifyData.auditScore).toBe(100);
      expect(verifyData.paymentEvidenced).toBe(true);
      expect(verifyData.hash).toMatch(/^[a-f0-9]{64}$/);
    } finally {
      server.close();
    }
  });
});
