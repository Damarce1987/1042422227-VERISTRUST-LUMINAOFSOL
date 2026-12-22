import { Router } from 'express';
import Database from 'better-sqlite3';
import { JupiterDevnetClient } from '../../server/jupiterDevnetClient';
import { LuminaBridgeService } from './bridge.service';
import { emitComplianceSyncEvent } from '../../server/complianceSyncEngine';

export function createLuminaBridgeRouter(db: Database.Database, customJupiter?: JupiterDevnetClient): Router {
  const router = Router();
  const service = new LuminaBridgeService(db, customJupiter);

  router.get('/overview', (_req, res) => {
    try {
      res.json({ success: true, ...service.getOverview() });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  router.post('/wallets', (req, res) => {
    try {
      const wallet = service.registerWallet(req.body || {});
      res.status(201).json({ success: true, wallet });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  router.post('/quote', async (req, res) => {
    try {
      const quote = await service.createQuote(req.body || {});
      res.status(201).json({ success: true, quote });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  router.post('/transfer', async (req, res) => {
    try {
      const transfer = await service.executeTransfer(req.body || {});
      res.status(201).json({ success: true, transfer });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  router.get('/transfer/:id', (req, res) => {
    try {
      const transfer = service.getTransferById(req.params.id);
      if (!transfer) {
        return res.status(404).json({ success: false, error: 'Transferencia Bridge no encontrada.' });
      }
      return res.json({ success: true, transfer });
    } catch (err: any) {
      return res.status(500).json({ success: false, error: err.message });
    }
  });

  router.post('/settlement', (req, res) => {
    try {
      const result = service.createSettlement(req.body || {});
      emitComplianceSyncEvent({
        type: 'BRIDGE_SETTLED',
        timestamp: new Date().toISOString(),
        channel: 'SOLANA_BRIDGE',
        message: 'Liquidación Lumina Bridge vinculada en tiempo real.',
      });
      return res.status(result.alreadySettled ? 200 : 201).json({ success: true, ...result });
    } catch (err: any) {
      return res.status(400).json({ success: false, error: err.message });
    }
  });

  router.get('/settlement/:veritrustSettlementId', (req, res) => {
    try {
      const payload = service.getPublicSettlementVerification(req.params.veritrustSettlementId);
      if (!payload) {
        return res.status(404).json({ valid: false, error: 'Settlement VeriTrust no encontrado.' });
      }
      return res.json(payload);
    } catch (err: any) {
      return res.status(500).json({ valid: false, error: err.message });
    }
  });

  return router;
}
