import { describe, it, expect } from 'vitest';
import Database from 'better-sqlite3';
import express from 'express';
import {
  calculateBackoffWithJitter,
  fetchWithExponentialBackoffJitter,
  JupiterDevnetClient,
  SOLANA_MINTS,
  DEFAULT_RETRY_POLICY,
} from '../src/server/jupiterDevnetClient';
import { createJupiterDevnetRouter } from '../src/server/jupiterDevnetRouter';

describe('Jupiter Devnet Client · Exponential Backoff with Jitter', () => {
  it('computes exponential caps and bounded full/equal jitter delays', () => {
    const policy = { ...DEFAULT_RETRY_POLICY, baseDelayMs: 200, maxDelayMs: 1000, jitterStrategy: 'full' as const };
    const r0 = calculateBackoffWithJitter(0, policy, () => 0.5);
    const r1 = calculateBackoffWithJitter(1, policy, () => 0.5);
    const r2 = calculateBackoffWithJitter(2, policy, () => 0.5);
    const r3 = calculateBackoffWithJitter(3, policy, () => 0.99);

    expect(r0.expCapMs).toBe(200);
    expect(r0.delayMs).toBe(100);
    expect(r1.expCapMs).toBe(400);
    expect(r1.delayMs).toBe(200);
    expect(r2.expCapMs).toBe(800);
    expect(r2.delayMs).toBe(400);
    expect(r3.expCapMs).toBe(1000);
    expect(r3.delayMs).toBeLessThanOrEqual(1000);

    const eqPolicy = { ...policy, jitterStrategy: 'equal' as const };
    const eq = calculateBackoffWithJitter(1, eqPolicy, () => 0.0);
    expect(eq.delayMs).toBe(200); // half of 400ms
  });

  it('retries transient HTTP 429 and 503 with jittered backoff before succeeding', async () => {
    let calls = 0;
    const sleeps: number[] = [];

    const mockFetch = async () => {
      calls++;
      if (calls === 1) {
        return new Response('Rate limited', { status: 429 });
      }
      if (calls === 2) {
        return new Response('Service unavailable', { status: 503 });
      }
      return new Response(JSON.stringify({ ok: true, outAmount: '37125000' }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    };

    const res = await fetchWithExponentialBackoffJitter<{ ok: boolean; outAmount: string }>(
      'https://lite-api.jup.ag/swap/v1/quote',
      { method: 'GET' },
      {
        policy: { maxRetries: 4, baseDelayMs: 100, maxDelayMs: 2000, timeoutMs: 2000, jitterStrategy: 'full' },
        fetchFn: mockFetch as any,
        sleepFn: async (ms) => {
          sleeps.push(ms);
        },
        randomFn: () => 0.5,
      }
    );

    expect(res.ok).toBe(true);
    expect(res.attempts).toBe(3);
    expect(res.data?.outAmount).toBe('37125000');
    expect(sleeps.length).toBe(2);
    // attempt 0 -> cap 100ms * 0.5 = 50ms; attempt 1 -> cap 200ms * 0.5 = 100ms
    expect(sleeps[0]).toBe(50);
    expect(sleeps[1]).toBe(100);
    expect(res.telemetry.map((t) => t.outcome)).toEqual(['RETRY_HTTP', 'RETRY_HTTP', 'SUCCESS']);
  });

  it('does not retry non-transient HTTP 400 errors', async () => {
    let calls = 0;
    const mockFetch = async () => {
      calls++;
      return new Response(JSON.stringify({ error: 'Invalid mint' }), { status: 400 });
    };

    const res = await fetchWithExponentialBackoffJitter(
      'https://lite-api.jup.ag/swap/v1/quote',
      { method: 'GET' },
      {
        fetchFn: mockFetch as any,
        sleepFn: async () => {},
      }
    );

    expect(res.ok).toBe(false);
    expect(res.attempts).toBe(1);
    expect(calls).toBe(1);
    expect(res.telemetry[0].outcome).toBe('FAILED_NON_RETRYABLE');
  });

  it('executes full quote and Devnet order simulation with retry recovery and idempotent router persistence', async () => {
    let rpcCalls = 0;
    const mockFetch = async (input: string | URL | Request, init?: RequestInit) => {
      const url = String(input);
      if (url.includes('devnet.solana.com')) {
        rpcCalls++;
        const body = JSON.parse(String(init?.body || '{}'));
        if (body.method === 'getLatestBlockhash') {
          return new Response(
            JSON.stringify({
              jsonrpc: '2.0',
              result: {
                context: { slot: 355123456 },
                value: { blockhash: 'GH7ome3EiwEr7tu9JuTh2dpYWBJK3z69Xm1ZE3MEE6JC', lastValidBlockHeight: 355123606 },
              },
            }),
            { status: 200 }
          );
        }
        if (body.method === 'simulateTransaction') {
          return new Response(
            JSON.stringify({
              jsonrpc: '2.0',
              result: {
                value: {
                  err: null,
                  unitsConsumed: 118420,
                  logs: ['Program JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4 invoke [1]', 'Program JUP6LkbZbjS1jKKwapdHNy74zcZ3tLUZoi5QNyVTaV4 success'],
                },
              },
            }),
            { status: 200 }
          );
        }
      }
      if (url.includes('/quote')) {
        return new Response(
          JSON.stringify({
            inputMint: SOLANA_MINTS.SOL,
            inAmount: '100000000',
            outputMint: SOLANA_MINTS.USDC_MAINNET,
            outAmount: '14850000',
            otherAmountThreshold: '14775750',
            priceImpactPct: '0.01',
            routePlan: [{ swapInfo: { ammKey: 'OrcaWhirlpool111', label: 'Whirlpool', inputMint: SOLANA_MINTS.SOL, outputMint: SOLANA_MINTS.USDC_MAINNET, inAmount: '100000000', outAmount: '14850000', feeAmount: '25000', feeMint: SOLANA_MINTS.SOL }, percent: 100 }],
          }),
          { status: 200 }
        );
      }
      if (url.includes('/swap')) {
        return new Response(JSON.stringify({ swapTransaction: 'AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA==' }), { status: 200 });
      }
      return new Response('Not found', { status: 404 });
    };

    const client = new JupiterDevnetClient({
      policy: { maxRetries: 4, baseDelayMs: 50, maxDelayMs: 400, timeoutMs: 2000, jitterStrategy: 'full' },
      fetchFn: mockFetch as any,
      sleepFn: async () => {},
      randomFn: () => 0.5,
    });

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

    const app = express();
    app.use(express.json());
    app.use('/api/jupiter-devnet', createJupiterDevnetRouter(db, client));

    const server = app.listen(0);
    const addr: any = server.address();
    const baseUrl = `http://127.0.0.1:${addr.port}`;

    try {
      // 1. Quote with 2 simulated transient failures
      const quoteRes = await fetch(`${baseUrl}/api/jupiter-devnet/quote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inputMint: SOLANA_MINTS.SOL,
          outputMint: SOLANA_MINTS.USDC_DEVNET,
          amountRaw: '100000000',
          slippageBps: 50,
          simulateTransientFailures: 2,
        }),
      });
      const quoteJson = await quoteRes.json();
      expect(quoteRes.status).toBe(200);
      expect(quoteJson.success).toBe(true);
      expect(quoteJson.quote.quoteSource).toBe('JUPITER_LIVE_API');
      expect(quoteJson.quote.devnetSnapshot.slot).toBe(355123456);
      expect(quoteJson.quote.retryTelemetry.filter((t: any) => t.outcome === 'RETRY_HTTP').length).toBe(2);

      // 2. Execute simulation with idempotency key
      const execPayload = {
        quoteId: quoteJson.quote.quoteId,
        userPublicKey: 'PaymEPK2oqwT9TXAVfadjztH2H6KfLEB9Hhd5Q5frvP',
        idempotencyKey: 'TEST-IDEMP-001',
        simulateTransientFailures: 1,
      };

      const execRes1 = await fetch(`${baseUrl}/api/jupiter-devnet/simulate-execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(execPayload),
      });
      const execJson1 = await execRes1.json();
      expect(execJson1.success).toBe(true);
      expect(execJson1.idempotentReplay).toBe(false);
      expect(execJson1.execution.status).toBe('SIMULATED_SUCCESS');
      expect(execJson1.execution.computeUnitsConsumed).toBe(118420);
      expect(execJson1.execution.ledgerHash).toBeTruthy();

      // 3. Replay with same idempotencyKey -> returns exact same execution without duplicate ledger insert
      const execRes2 = await fetch(`${baseUrl}/api/jupiter-devnet/simulate-execute`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(execPayload),
      });
      const execJson2 = await execRes2.json();
      expect(execJson2.success).toBe(true);
      expect(execJson2.idempotentReplay).toBe(true);
      expect(execJson2.execution.executionId).toBe(execJson1.execution.executionId);

      const ledgerCount = (db.prepare('SELECT COUNT(*) as c FROM ledger').get() as { c: number }).c;
      expect(ledgerCount).toBe(1);
      expect(rpcCalls).toBeGreaterThanOrEqual(2);
    } finally {
      server.close();
      db.close();
    }
  });
});
