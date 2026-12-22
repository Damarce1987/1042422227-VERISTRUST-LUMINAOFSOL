import { Router } from 'express';
import Database from 'better-sqlite3';
import crypto from 'crypto';
import {
  BASE58_ADDRESS_REGEX,
  DEFAULT_RETRY_POLICY,
  JupiterDevnetClient,
  JupiterDevnetQuoteResult,
  SOLANA_MINTS,
} from './jupiterDevnetClient';

export const DEVNET_SUPPORTED_PAIRS = [
  {
    id: 'SOL_TO_USDC_DEVNET',
    label: 'SOL → USDC (Devnet)',
    inputMint: SOLANA_MINTS.SOL,
    inputSymbol: 'SOL',
    inputDecimals: 9,
    outputMint: SOLANA_MINTS.USDC_DEVNET,
    outputSymbol: 'USDC-Dev',
    outputDecimals: 6,
    defaultAmountHuman: '0.25',
  },
  {
    id: 'USDC_DEVNET_TO_SOL',
    label: 'USDC (Devnet) → SOL',
    inputMint: SOLANA_MINTS.USDC_DEVNET,
    inputSymbol: 'USDC-Dev',
    inputDecimals: 6,
    outputMint: SOLANA_MINTS.SOL,
    outputSymbol: 'SOL',
    outputDecimals: 9,
    defaultAmountHuman: '25',
  },
  {
    id: 'SOL_TO_RLITH_DEVNET',
    label: 'SOL → rLITH RWA (Devnet)',
    inputMint: SOLANA_MINTS.SOL,
    inputSymbol: 'SOL',
    inputDecimals: 9,
    outputMint: SOLANA_MINTS.rLITH_DEVNET,
    outputSymbol: 'rLITH',
    outputDecimals: 6,
    defaultAmountHuman: '0.5',
  },
  {
    id: 'SOL_TO_RGOLD_DEVNET',
    label: 'SOL → rGOLD RWA (Devnet)',
    inputMint: SOLANA_MINTS.SOL,
    inputSymbol: 'SOL',
    inputDecimals: 9,
    outputMint: SOLANA_MINTS.rGOLD_DEVNET,
    outputSymbol: 'rGOLD',
    outputDecimals: 6,
    defaultAmountHuman: '0.5',
  },
];

function anchorDevnetLedgerEntry(db: Database.Database, payload: Record<string, any>): string | null {
  try {
    const lastRow = db.prepare('SELECT hash FROM ledger ORDER BY id DESC LIMIT 1').get() as { hash?: string } | undefined;
    const prevHash = lastRow?.hash || 'GENESIS';
    const dataStr = JSON.stringify(payload);
    const info = db
      .prepare('INSERT INTO ledger (type, data, prev_hash, hash) VALUES (?, ?, ?, ?)')
      .run('WALLET_TRANSACTION', dataStr, prevHash, 'TEMP');
    const newId = Number(info.lastInsertRowid);
    const inserted = db.prepare('SELECT timestamp FROM ledger WHERE id = ?').get(newId) as { timestamp?: string } | undefined;
    const finalHash = crypto
      .createHash('sha256')
      .update(`${newId}${inserted?.timestamp || ''}${'WALLET_TRANSACTION'}${dataStr}${prevHash}`)
      .digest('hex');
    db.prepare('UPDATE ledger SET hash = ? WHERE id = ?').run(finalHash, newId);
    return finalHash;
  } catch {
    return null;
  }
}

export function createJupiterDevnetRouter(db: Database.Database, customClient?: JupiterDevnetClient): Router {
  const router = Router();
  const client = customClient || new JupiterDevnetClient();

  db.exec(`
    CREATE TABLE IF NOT EXISTS jupiter_devnet_quotes (
      quote_id TEXT PRIMARY KEY,
      correlation_id TEXT NOT NULL,
      input_mint TEXT NOT NULL,
      output_mint TEXT NOT NULL,
      amount_in_raw TEXT NOT NULL,
      amount_out_raw TEXT NOT NULL,
      min_out_raw TEXT NOT NULL,
      slippage_bps INTEGER NOT NULL,
      price_impact_pct TEXT NOT NULL,
      route_plan_json TEXT NOT NULL,
      quote_source TEXT NOT NULL,
      devnet_slot INTEGER NOT NULL,
      devnet_blockhash TEXT NOT NULL,
      attempts INTEGER NOT NULL,
      total_latency_ms REAL NOT NULL,
      retry_telemetry_json TEXT NOT NULL,
      raw_quote_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS jupiter_devnet_executions (
      execution_id TEXT PRIMARY KEY,
      quote_id TEXT NOT NULL,
      correlation_id TEXT NOT NULL,
      idempotency_key TEXT NOT NULL UNIQUE,
      user_public_key TEXT NOT NULL,
      cluster TEXT NOT NULL,
      status TEXT NOT NULL,
      execution_source TEXT NOT NULL,
      devnet_slot INTEGER NOT NULL,
      devnet_blockhash TEXT NOT NULL,
      compute_units_consumed INTEGER NOT NULL,
      prioritization_fee_lamports INTEGER NOT NULL,
      in_amount TEXT NOT NULL,
      expected_out_amount TEXT NOT NULL,
      min_out_amount TEXT NOT NULL,
      tx_signature_sim TEXT NOT NULL,
      simulation_logs_json TEXT NOT NULL,
      retry_telemetry_json TEXT NOT NULL,
      total_latency_ms REAL NOT NULL,
      ledger_hash TEXT,
      created_at TEXT NOT NULL
    );
  `);

  function saveQuote(q: JupiterDevnetQuoteResult) {
    db.prepare(`
      INSERT OR REPLACE INTO jupiter_devnet_quotes (
        quote_id, correlation_id, input_mint, output_mint, amount_in_raw, amount_out_raw,
        min_out_raw, slippage_bps, price_impact_pct, route_plan_json, quote_source,
        devnet_slot, devnet_blockhash, attempts, total_latency_ms, retry_telemetry_json,
        raw_quote_json, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      q.quoteId,
      q.correlationId,
      q.inputMint,
      q.outputMint,
      q.inAmount,
      q.outAmount,
      q.otherAmountThreshold,
      q.slippageBps,
      q.priceImpactPct,
      JSON.stringify(q.routePlan),
      q.quoteSource,
      q.devnetSnapshot.slot,
      q.devnetSnapshot.blockhash,
      q.attempts,
      q.totalLatencyMs,
      JSON.stringify(q.retryTelemetry),
      JSON.stringify(q.rawQuoteResponse),
      q.createdAt
    );
  }

  function hydrateQuoteRow(row: any): JupiterDevnetQuoteResult {
    return {
      quoteId: row.quote_id,
      correlationId: row.correlation_id,
      cluster: 'devnet',
      inputMint: row.input_mint,
      outputMint: row.output_mint,
      inAmount: row.amount_in_raw,
      outAmount: row.amount_out_raw,
      otherAmountThreshold: row.min_out_raw,
      slippageBps: row.slippage_bps,
      priceImpactPct: row.price_impact_pct,
      routePlan: JSON.parse(row.route_plan_json || '[]'),
      quoteSource: row.quote_source,
      devnetSnapshot: {
        cluster: 'devnet',
        rpcUrl: client.devnetRpcUrl,
        healthy: true,
        slot: row.devnet_slot,
        blockhash: row.devnet_blockhash,
        lastValidBlockHeight: row.devnet_slot + 150,
        source: 'SOLANA_DEVNET_LIVE',
        latencyMs: row.total_latency_ms,
        telemetry: [],
      },
      attempts: row.attempts,
      totalLatencyMs: row.total_latency_ms,
      retryTelemetry: JSON.parse(row.retry_telemetry_json || '[]'),
      rawQuoteResponse: JSON.parse(row.raw_quote_json || '{}'),
      createdAt: row.created_at,
    };
  }

  // GET /api/jupiter-devnet/status
  router.get('/status', async (_req, res) => {
    try {
      const devnet = await client.getDevnetClusterSnapshot(0);
      const recentQuotes = db
        .prepare('SELECT quote_id, correlation_id, input_mint, output_mint, amount_in_raw, amount_out_raw, slippage_bps, quote_source, devnet_slot, attempts, total_latency_ms, created_at FROM jupiter_devnet_quotes ORDER BY created_at DESC LIMIT 10')
        .all();
      const recentExecutions = db
        .prepare('SELECT * FROM jupiter_devnet_executions ORDER BY created_at DESC LIMIT 15')
        .all()
        .map((e: any) => ({
          ...e,
          simulation_logs: JSON.parse(e.simulation_logs_json || '[]'),
          retry_telemetry: JSON.parse(e.retry_telemetry_json || '[]'),
        }));

      res.json({
        success: true,
        cluster: 'devnet',
        devnet,
        jupiterConfig: {
          baseUrl: client.jupiterBaseUrl,
          apiKeyConfigured: Boolean(process.env.JUPITER_API_KEY && process.env.JUPITER_API_KEY.trim().length > 0),
          retryPolicy: client.policy || DEFAULT_RETRY_POLICY,
        },
        pairs: DEVNET_SUPPORTED_PAIRS,
        recentQuotes,
        recentExecutions,
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST /api/jupiter-devnet/quote
  router.post('/quote', async (req, res) => {
    try {
      const {
        inputMint = SOLANA_MINTS.SOL,
        outputMint = SOLANA_MINTS.USDC_DEVNET,
        amountRaw = '250000000',
        slippageBps = 50,
        simulateTransientFailures = 0,
      } = req.body || {};

      const cleanIn = String(inputMint).trim();
      const cleanOut = String(outputMint).trim();
      const cleanAmount = String(amountRaw).trim();
      const simFails = Math.min(3, Math.max(0, Math.floor(Number(simulateTransientFailures || 0))));

      if (!BASE58_ADDRESS_REGEX.test(cleanIn) || !BASE58_ADDRESS_REGEX.test(cleanOut)) {
        return res.status(400).json({ success: false, error: 'inputMint y outputMint deben ser direcciones Base58 válidas.' });
      }
      if (!/^\d+$/.test(cleanAmount) || BigInt(cleanAmount) <= 0n) {
        return res.status(400).json({ success: false, error: 'amountRaw debe ser un entero positivo.' });
      }

      const quote = await client.getQuote({
        inputMint: cleanIn,
        outputMint: cleanOut,
        amountRaw: cleanAmount,
        slippageBps: Number(slippageBps || 50),
        simulateTransientFailures: simFails,
      });

      saveQuote(quote);
      res.json({ success: true, quote });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // POST /api/jupiter-devnet/simulate-execute
  router.post('/simulate-execute', async (req, res) => {
    try {
      const {
        quoteId,
        inputMint = SOLANA_MINTS.SOL,
        outputMint = SOLANA_MINTS.USDC_DEVNET,
        amountRaw = '250000000',
        slippageBps = 50,
        userPublicKey = 'PaymEPK2oqwT9TXAVfadjztH2H6KfLEB9Hhd5Q5frvP',
        idempotencyKey,
        priorityFeeLamports = 5000,
        simulateTransientFailures = 0,
      } = req.body || {};

      const cleanUserKey = String(userPublicKey || '').trim();
      if (!BASE58_ADDRESS_REGEX.test(cleanUserKey)) {
        return res.status(400).json({ success: false, error: 'userPublicKey Solana Base58 inválida.' });
      }

      const cleanIdemp = idempotencyKey ? String(idempotencyKey).trim().slice(0, 128) : undefined;
      if (cleanIdemp) {
        const existingExec = db
          .prepare('SELECT * FROM jupiter_devnet_executions WHERE idempotency_key = ?')
          .get(cleanIdemp) as any;
        if (existingExec) {
          return res.json({
            success: true,
            idempotentReplay: true,
            execution: {
              executionId: existingExec.execution_id,
              quoteId: existingExec.quote_id,
              correlationId: existingExec.correlation_id,
              idempotencyKey: existingExec.idempotency_key,
              cluster: existingExec.cluster,
              userPublicKey: existingExec.user_public_key,
              status: existingExec.status,
              executionSource: existingExec.execution_source,
              devnetSlot: existingExec.devnet_slot,
              devnetBlockhash: existingExec.devnet_blockhash,
              computeUnitsConsumed: existingExec.compute_units_consumed,
              prioritizationFeeLamports: existingExec.prioritization_fee_lamports,
              inAmount: existingExec.in_amount,
              expectedOutAmount: existingExec.expected_out_amount,
              minOutAmount: existingExec.min_out_amount,
              txSignatureSim: existingExec.tx_signature_sim,
              simulationLogs: JSON.parse(existingExec.simulation_logs_json || '[]'),
              retryTelemetry: JSON.parse(existingExec.retry_telemetry_json || '[]'),
              totalLatencyMs: existingExec.total_latency_ms,
              ledgerHash: existingExec.ledger_hash,
              timestamp: existingExec.created_at,
            },
          });
        }
      }

      let resolvedQuote: JupiterDevnetQuoteResult | null = null;
      if (quoteId) {
        const qRow = db.prepare('SELECT * FROM jupiter_devnet_quotes WHERE quote_id = ?').get(String(quoteId)) as any;
        if (qRow) {
          resolvedQuote = hydrateQuoteRow(qRow);
        }
      }

      if (!resolvedQuote) {
        resolvedQuote = await client.getQuote({
          inputMint: String(inputMint).trim(),
          outputMint: String(outputMint).trim(),
          amountRaw: String(amountRaw).trim(),
          slippageBps: Number(slippageBps || 50),
          simulateTransientFailures: 0,
        });
        saveQuote(resolvedQuote);
      }

      const simFails = Math.min(3, Math.max(0, Math.floor(Number(simulateTransientFailures || 0))));
      const execResult = await client.simulateOrderExecution({
        quote: resolvedQuote,
        userPublicKey: cleanUserKey,
        idempotencyKey: cleanIdemp,
        priorityFeeLamports: Number(priorityFeeLamports || 5000),
        simulateTransientFailures: simFails,
      });

      const ledgerHash = anchorDevnetLedgerEntry(db, {
        event: 'JUPITER_DEVNET_ORDER_SIMULATION',
        executionId: execResult.executionId,
        quoteId: execResult.quoteId,
        correlationId: execResult.correlationId,
        idempotencyKey: execResult.idempotencyKey,
        cluster: 'devnet',
        devnetSlot: execResult.devnetSlot,
        inAmount: execResult.inAmount,
        expectedOutAmount: execResult.expectedOutAmount,
        txSignatureSim: execResult.txSignatureSim,
      });

      db.prepare(`
        INSERT INTO jupiter_devnet_executions (
          execution_id, quote_id, correlation_id, idempotency_key, user_public_key,
          cluster, status, execution_source, devnet_slot, devnet_blockhash,
          compute_units_consumed, prioritization_fee_lamports, in_amount,
          expected_out_amount, min_out_amount, tx_signature_sim,
          simulation_logs_json, retry_telemetry_json, total_latency_ms,
          ledger_hash, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        execResult.executionId,
        execResult.quoteId,
        execResult.correlationId,
        execResult.idempotencyKey,
        execResult.userPublicKey,
        execResult.cluster,
        execResult.status,
        execResult.executionSource,
        execResult.devnetSlot,
        execResult.devnetBlockhash,
        execResult.computeUnitsConsumed,
        execResult.prioritizationFeeLamports,
        execResult.inAmount,
        execResult.expectedOutAmount,
        execResult.minOutAmount,
        execResult.txSignatureSim,
        JSON.stringify(execResult.simulationLogs),
        JSON.stringify(execResult.retryTelemetry),
        execResult.totalLatencyMs,
        ledgerHash,
        execResult.timestamp
      );

      res.json({
        success: true,
        idempotentReplay: false,
        quote: resolvedQuote,
        execution: { ...execResult, ledgerHash },
      });
    } catch (err: any) {
      res.status(400).json({ success: false, error: err.message });
    }
  });

  // POST /api/jupiter-devnet/run-resilience-test
  router.post('/run-resilience-test', async (req, res) => {
    try {
      const userPublicKey = String(req.body?.userPublicKey || 'PaymEPK2oqwT9TXAVfadjztH2H6KfLEB9Hhd5Q5frvP').trim();
      const transientFailures = Math.min(3, Math.max(1, Math.floor(Number(req.body?.transientFailures ?? 2))));

      const quote = await client.getQuote({
        inputMint: SOLANA_MINTS.SOL,
        outputMint: SOLANA_MINTS.USDC_DEVNET,
        amountRaw: '100000000', // 0.1 SOL
        slippageBps: 50,
        simulateTransientFailures: transientFailures,
      });
      saveQuote(quote);

      const idempKey = `RESILIENCE-${quote.quoteId}`;
      const execution = await client.simulateOrderExecution({
        quote,
        userPublicKey,
        idempotencyKey: idempKey,
        priorityFeeLamports: 5000,
        simulateTransientFailures: 1,
      });

      const ledgerHash = anchorDevnetLedgerEntry(db, {
        event: 'JUPITER_DEVNET_RESILIENCE_TEST',
        executionId: execution.executionId,
        quoteId: quote.quoteId,
        correlationId: execution.correlationId,
        cluster: 'devnet',
        devnetSlot: execution.devnetSlot,
      });

      db.prepare(`
        INSERT INTO jupiter_devnet_executions (
          execution_id, quote_id, correlation_id, idempotency_key, user_public_key,
          cluster, status, execution_source, devnet_slot, devnet_blockhash,
          compute_units_consumed, prioritization_fee_lamports, in_amount,
          expected_out_amount, min_out_amount, tx_signature_sim,
          simulation_logs_json, retry_telemetry_json, total_latency_ms,
          ledger_hash, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        execution.executionId,
        execution.quoteId,
        execution.correlationId,
        execution.idempotencyKey,
        execution.userPublicKey,
        execution.cluster,
        execution.status,
        execution.executionSource,
        execution.devnetSlot,
        execution.devnetBlockhash,
        execution.computeUnitsConsumed,
        execution.prioritizationFeeLamports,
        execution.inAmount,
        execution.expectedOutAmount,
        execution.minOutAmount,
        execution.txSignatureSim,
        JSON.stringify(execution.simulationLogs),
        JSON.stringify(execution.retryTelemetry),
        execution.totalLatencyMs,
        ledgerHash,
        execution.timestamp
      );

      const retriedEvents = [...quote.retryTelemetry, ...execution.retryTelemetry].filter(
        (t) => t.outcome === 'RETRY_HTTP' || t.outcome === 'RETRY_NETWORK'
      );

      res.json({
        success: true,
        verdict: execution.status === 'SIMULATED_SUCCESS' && retriedEvents.length >= transientFailures ? 'PASSED' : 'CHECK_TELEMETRY',
        summary: {
          devnetSlot: execution.devnetSlot,
          devnetBlockhash: execution.devnetBlockhash,
          quoteSource: quote.quoteSource,
          executionSource: execution.executionSource,
          retriesExecuted: retriedEvents.length,
          totalBackoffJitterMs: retriedEvents.reduce((acc, r) => acc + r.backoffDelayMs, 0),
          ledgerHash,
        },
        quote,
        execution: { ...execution, ledgerHash },
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  return router;
}
