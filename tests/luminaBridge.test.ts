import { describe, it, expect } from 'vitest';
import Database from 'better-sqlite3';
import express from 'express';
import { JupiterDevnetClient } from '../src/server/jupiterDevnetClient';
import { createPprRegistryRouter } from '../src/server/pprRegistryEngine';
import { createLuminaBridgeRouter } from '../src/modules/bridge/bridge.routes';
import { LuminaBridgeService } from '../src/modules/bridge/bridge.service';

function createBridgeTestServer() {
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

  // Offline deterministic mock fetch for fast unit testing of JupiterDevnetClient
  const mockFetch = async (url: string) => {
    if (url.includes('devnet.solana.com')) {
      return new Response(
        JSON.stringify({
          jsonrpc: '2.0',
          id: 1,
          result: { context: { slot: 388401222 }, value: { blockhash: 'DevNetHash998877665544332211', lastValidBlockHeight: 388401372 } },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    }
    return new Response(
      JSON.stringify({
        inAmount: '1000000000',
        outAmount: '150000000',
        otherAmountThreshold: '149250000',
        priceImpactPct: '0.02',
        routePlan: [{ swapInfo: { label: 'Jupiter Devnet Orca Pool' }, percent: 100 }],
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  };

  const jupiterClient = new JupiterDevnetClient({ fetchFn: mockFetch as any });
  const app = express();
  app.use(express.json());
  app.use('/api/v1/ppr', createPprRegistryRouter(db));
  app.use('/api/v1/bridge', createLuminaBridgeRouter(db, jupiterClient));

  const bridgeVerifier = new LuminaBridgeService(db, jupiterClient);
  app.get('/settlement/:veritrustSettlementId', (req, res) => {
    const p = bridgeVerifier.getPublicSettlementVerification(req.params.veritrustSettlementId);
    if (!p) return res.status(404).json({ valid: false });
    return res.json(p);
  });

  return { app, db };
}

describe('Lumina Bridge (Solana MVP) -> Settlement -> PPR Integration', () => {
  it('enforces Solana-only MVP scope and rejects non-Solana networks', async () => {
    const { app } = createBridgeTestServer();
    const server = app.listen(0);
    const port = (server.address() as any).port;
    const base = `http://127.0.0.1:${port}`;

    try {
      const badQuote = await fetch(`${base}/api/v1/bridge/quote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceNetwork: 'ETHEREUM',
          destinationNetwork: 'SOLANA',
          sourceToken: 'USDC',
          destinationToken: 'USDC',
          amount: '1000',
        }),
      });
      expect(badQuote.status).toBe(400);
      const body = await badQuote.json();
      expect(body.error).toContain('SOLANA');
    } finally {
      server.close();
    }
  });

  it('executes Quote -> Transfer -> Settlement and attaches BLOCKCHAIN_SETTLEMENT evidence to PPR FAC-ELEC-2026-401', async () => {
    const { app } = createBridgeTestServer();
    const server = app.listen(0);
    const port = (server.address() as any).port;
    const base = `http://127.0.0.1:${port}`;

    try {
      // 1. Quote SOL -> USDC on Solana
      const qRes = await fetch(`${base}/api/v1/bridge/quote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceNetwork: 'SOLANA',
          destinationNetwork: 'SOLANA',
          sourceToken: 'SOL',
          destinationToken: 'USDC',
          amount: '28.5',
        }),
      });
      expect(qRes.status).toBe(201);
      const qData = await qRes.json();
      expect(qData.quote.source_network).toBe('SOLANA');
      expect(qData.quote.estimated_amount).toBeGreaterThan(0);
      expect(qData.quote.bridge_fee).toBeGreaterThan(0);

      // 2. Execute BridgeTransfer
      const trRes = await fetch(`${base}/api/v1/bridge/transfer`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quoteId: qData.quote.id,
          sourceWallet: 'PaymEPK2oqwT9TXAVfadjztH2H6KfLEB9Hhd5Q5frvP',
          destinationWallet: '5KfvddvfRmPnfJF6mVNQEJaHT6eVdJeun4YZdN4bzAcS',
        }),
      });
      expect(trRes.status).toBe(201);
      const trData = await trRes.json();
      expect(trData.transfer.status).toBe('SETTLED');
      expect(trData.transfer.source_tx_hash).toBeTruthy();
      expect(trData.transfer.destination_tx_hash).toBeTruthy();

      // 3. Create Settlement linked to PPR-2026-000401 (FAC-ELEC-2026-401)
      const stRes = await fetch(`${base}/api/v1/bridge/settlement`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transferId: trData.transfer.id,
          settlementType: 'SUPPLIER_PAYMENT',
          pprRecordId: 'ppr_fac_elec_2026_401',
        }),
      });
      expect(stRes.status).toBe(201);
      const stData = await stRes.json();
      expect(stData.settlement.veritrust_settlement_id).toMatch(/^VT-SETTLEMENT-\d{4}-000001$/);
      expect(stData.settlement.settlement_hash).toMatch(/^[a-f0-9]{64}$/);
      expect(stData.pprUpdated.audit_score).toBe(65); // 55 baseline + 10 BLOCKCHAIN_SETTLEMENT
      expect(stData.pprUpdated.treasury_payment_status).toBe('VERIFICADO_ONCHAIN');

      // 4. Verify PPR expediente includes BLOCKCHAIN_SETTLEMENT & linkedSettlements without faking bank extract
      const expRes = await fetch(`${base}/api/v1/ppr/ppr_fac_elec_2026_401`);
      const expData = await expRes.json();
      expect(expRes.status).toBe(200);
      expect(expData.expediente.reconciliationMatrix.liquidacionBlockchain.verified).toBe(true);
      expect(expData.expediente.reconciliationMatrix.conciliacionBancaria.verified).toBe(false);
      expect(expData.expediente.linkedSettlements.length).toBe(1);

      // 5. Verify public /settlement/:veritrustSettlementId payload
      const verifyStRes = await fetch(`${base}/settlement/${stData.settlement.veritrust_settlement_id}`);
      const verifyStData = await verifyStRes.json();
      expect(verifyStRes.status).toBe(200);
      expect(verifyStData.valid).toBe(true);
      expect(verifyStData.documentType).toBe('BRIDGE_SETTLEMENT');
      expect(verifyStData.linkedPpr.invoiceNumber).toBe('FAC-ELEC-2026-401');
    } finally {
      server.close();
    }
  });
});
