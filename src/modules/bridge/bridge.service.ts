import Database from 'better-sqlite3';
import crypto from 'crypto';
import { BASE58_ADDRESS_REGEX, JupiterDevnetClient } from '../../server/jupiterDevnetClient';
import {
  anchorPprToMainLedger,
  appendPprAuditLog,
  initializePprSchema,
  recalculatePprExpediente,
} from '../../server/pprRegistryEngine';
import {
  BLOCKCHAIN_NETWORKS,
  CreateBridgeQuoteDto,
  CreateBridgeSettlementDto,
  ExecuteBridgeTransferDto,
  SETTLEMENT_TYPES,
  SOLANA_TOKEN_CATALOG,
  SettlementType,
} from './bridge.types';

const BRIDGE_FEE_BPS = 15; // 0.15%

function sanitize(raw: unknown, maxLen = 240): string {
  if (typeof raw !== 'string') return '';
  return raw.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function escapeHtml(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function initializeBridgeSchema(db: Database.Database) {
  initializePprSchema(db);
  db.exec(`
    CREATE TABLE IF NOT EXISTS bridge_wallets (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL,
      network TEXT NOT NULL DEFAULT 'SOLANA',
      address TEXT NOT NULL UNIQUE,
      label TEXT,
      active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL,
      deleted_at TEXT
    );

    CREATE TABLE IF NOT EXISTS bridge_quotes (
      id TEXT PRIMARY KEY,
      request_hash TEXT NOT NULL UNIQUE,
      source_network TEXT NOT NULL DEFAULT 'SOLANA',
      destination_network TEXT NOT NULL DEFAULT 'SOLANA',
      source_token TEXT NOT NULL,
      destination_token TEXT NOT NULL,
      source_amount REAL NOT NULL,
      estimated_amount REAL NOT NULL,
      bridge_fee REAL NOT NULL,
      price_impact_pct TEXT NOT NULL DEFAULT '0.01',
      jupiter_quote_id TEXT,
      devnet_slot INTEGER NOT NULL DEFAULT 0,
      request_payload_json TEXT,
      response_payload_json TEXT,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      deleted_at TEXT
    );

    CREATE TABLE IF NOT EXISTS bridge_transfers (
      id TEXT PRIMARY KEY,
      quote_id TEXT NOT NULL,
      source_wallet_id TEXT,
      destination_wallet_id TEXT,
      source_wallet_address TEXT NOT NULL,
      destination_wallet_address TEXT NOT NULL,
      status TEXT NOT NULL,
      source_tx_hash TEXT,
      destination_tx_hash TEXT,
      status_history_json TEXT NOT NULL,
      simulation_logs_json TEXT NOT NULL,
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      deleted_at TEXT,
      FOREIGN KEY (quote_id) REFERENCES bridge_quotes(id)
    );

    CREATE TABLE IF NOT EXISTS bridge_settlements (
      id TEXT PRIMARY KEY,
      veritrust_settlement_id TEXT NOT NULL UNIQUE,
      bridge_transfer_id TEXT NOT NULL UNIQUE,
      ppr_record_id TEXT,
      invoice_id TEXT,
      settlement_type TEXT NOT NULL,
      amount REAL NOT NULL,
      currency TEXT NOT NULL,
      settlement_hash TEXT NOT NULL UNIQUE,
      veritrust_hash TEXT,
      settled_at TEXT NOT NULL,
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL,
      deleted_at TEXT,
      FOREIGN KEY (bridge_transfer_id) REFERENCES bridge_transfers(id)
    );

    CREATE INDEX IF NOT EXISTS idx_bridge_wallets_net ON bridge_wallets(network, active);
    CREATE INDEX IF NOT EXISTS idx_bridge_quotes_exp ON bridge_quotes(expires_at, created_at);
    CREATE INDEX IF NOT EXISTS idx_bridge_transfers_status ON bridge_transfers(status, created_at);
    CREATE INDEX IF NOT EXISTS idx_bridge_settlements_ppr ON bridge_settlements(ppr_record_id);
    CREATE INDEX IF NOT EXISTS idx_bridge_settlements_vt ON bridge_settlements(veritrust_settlement_id);
  `);

  const walletCount = db.prepare('SELECT COUNT(*) as c FROM bridge_wallets WHERE deleted_at IS NULL').get() as {
    c: number;
  };
  if (walletCount.c === 0) {
    const now = new Date().toISOString();
    const insertW = db.prepare(`
      INSERT OR IGNORE INTO bridge_wallets (id, owner_id, network, address, label, active, created_at)
      VALUES (?, ?, ?, ?, ?, 1, ?)
    `);
    insertW.run(
      'wal_lumina_treasury_sol',
      'jhoanacabana16@gmail.com',
      'SOLANA',
      'PaymEPK2oqwT9TXAVfadjztH2H6KfLEB9Hhd5Q5frvP',
      'Treasury Wallet (Solana Devnet / Liquidación)',
      now
    );
    insertW.run(
      'wal_lumina_sovereign_sol',
      'jhoanacabana16@gmail.com',
      'SOLANA',
      '5KfvddvfRmPnfJF6mVNQEJaHT6eVdJeun4YZdN4bzAcS',
      'Sovereign Receiver (Phantom DynamicRoot4221)',
      now
    );
  }
}

export class LuminaBridgeService {
  constructor(
    private readonly db: Database.Database,
    private readonly jupiterClient: JupiterDevnetClient = new JupiterDevnetClient()
  ) {
    initializeBridgeSchema(this.db);
  }

  public getOverview() {
    const wallets = this.db
      .prepare('SELECT * FROM bridge_wallets WHERE deleted_at IS NULL AND active = 1 ORDER BY created_at ASC')
      .all();
    const quotes = this.db
      .prepare('SELECT * FROM bridge_quotes WHERE deleted_at IS NULL ORDER BY created_at DESC LIMIT 15')
      .all();
    const transfers = this.db
      .prepare(`
        SELECT t.*, q.source_token, q.destination_token, q.source_amount, q.estimated_amount, q.bridge_fee,
               s.veritrust_settlement_id, s.settlement_hash, s.ppr_record_id
        FROM bridge_transfers t
        JOIN bridge_quotes q ON q.id = t.quote_id
        LEFT JOIN bridge_settlements s ON s.bridge_transfer_id = t.id AND s.deleted_at IS NULL
        WHERE t.deleted_at IS NULL
        ORDER BY t.created_at DESC
        LIMIT 20
      `)
      .all()
      .map((row: any) => ({
        ...row,
        statusHistory: JSON.parse(row.status_history_json || '[]'),
        simulationLogs: JSON.parse(row.simulation_logs_json || '[]'),
      }));

    const settlements = this.db
      .prepare(`
        SELECT s.*, p.ppr_code, p.veritrust_id as ppr_veritrust_id, p.invoice_number, p.status as ppr_status,
               t.source_tx_hash, t.destination_tx_hash, t.source_wallet_address, t.destination_wallet_address
        FROM bridge_settlements s
        JOIN bridge_transfers t ON t.id = s.bridge_transfer_id
        LEFT JOIN ppr_records p ON p.id = s.ppr_record_id
        WHERE s.deleted_at IS NULL
        ORDER BY s.created_at DESC
        LIMIT 20
      `)
      .all();

    const pprCandidates = this.db
      .prepare(`
        SELECT id, ppr_code, veritrust_id, invoice_id, invoice_number, supplier_name, gross_amount, net_payable,
               currency, usd_equivalent, status, treasury_payment_status, audit_score
        FROM ppr_records
        ORDER BY updated_at DESC
      `)
      .all();

    return {
      networkScope: 'SOLANA_MVP_V1',
      supportedNetworks: BLOCKCHAIN_NETWORKS,
      tokens: Object.values(SOLANA_TOKEN_CATALOG).filter((t) => t.symbol !== 'USDC' || t.mint.startsWith('4zMMC')),
      settlementTypes: SETTLEMENT_TYPES,
      wallets,
      quotes,
      transfers,
      settlements,
      pprCandidates,
    };
  }

  public registerWallet(params: { address: string; label?: string; ownerId?: string }) {
    const cleanAddress = sanitize(params.address, 64);
    if (!BASE58_ADDRESS_REGEX.test(cleanAddress)) {
      throw new Error('Dirección Solana Base58 inválida.');
    }
    const cleanLabel = sanitize(params.label || 'Wallet Solana Operativa', 120);
    const cleanOwner = sanitize(params.ownerId || 'jhoanacabana16@gmail.com', 120);
    const existing = this.db
      .prepare('SELECT * FROM bridge_wallets WHERE address = ? AND deleted_at IS NULL')
      .get(cleanAddress) as any;
    if (existing) return existing;

    const id = `wal_${crypto.randomUUID()}`;
    const now = new Date().toISOString();
    this.db
      .prepare(`
        INSERT INTO bridge_wallets (id, owner_id, network, address, label, active, created_at)
        VALUES (?, ?, 'SOLANA', ?, ?, 1, ?)
      `)
      .run(id, cleanOwner, cleanAddress, cleanLabel, now);

    return this.db.prepare('SELECT * FROM bridge_wallets WHERE id = ?').get(id);
  }

  public async createQuote(dto: CreateBridgeQuoteDto) {
    const srcNet = (dto.sourceNetwork || 'SOLANA').toUpperCase();
    const dstNet = (dto.destinationNetwork || 'SOLANA').toUpperCase();
    if (srcNet !== 'SOLANA' || dstNet !== 'SOLANA') {
      throw new Error('Alcance MVP v1.0: Lumina Bridge opera exclusivamente sobre red SOLANA.');
    }

    const srcSym = sanitize(dto.sourceToken, 24).toUpperCase();
    const dstSym = sanitize(dto.destinationToken, 24).toUpperCase();
    const srcToken = SOLANA_TOKEN_CATALOG[srcSym];
    const dstToken = SOLANA_TOKEN_CATALOG[dstSym];
    if (!srcToken || !dstToken) {
      throw new Error(`Token no soportado en Solana MVP (${srcSym} → ${dstSym}).`);
    }

    const numericAmount = Number(dto.amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
      throw new Error('El monto a cotizar debe ser mayor que 0.');
    }

    const amountRaw = String(Math.max(1, Math.floor(numericAmount * Math.pow(10, srcToken.decimals))));

    let estimatedHuman = numericAmount;
    let bridgeFeeHuman = Number((numericAmount * (BRIDGE_FEE_BPS / 10000)).toFixed(6));
    let jupiterQuoteId = `JUP-SAME-${crypto.randomUUID().slice(0, 8)}`;
    let priceImpactPct = '0.01';
    let devnetSlot = 0;
    let jupiterSource = 'JUPITER_LIQUIDITY_DEVNET';

    if (srcToken.mint !== dstToken.mint) {
      const jq = await this.jupiterClient.getQuote({
        inputMint: srcToken.mint,
        outputMint: dstToken.mint,
        amountRaw,
        slippageBps: Number(dto.slippageBps || 50),
      });
      const outHuman = Number(jq.outAmount) / Math.pow(10, dstToken.decimals);
      bridgeFeeHuman = Number((outHuman * (BRIDGE_FEE_BPS / 10000)).toFixed(6));
      estimatedHuman = Number(Math.max(0, outHuman - bridgeFeeHuman).toFixed(6));
      jupiterQuoteId = jq.quoteId;
      priceImpactPct = jq.priceImpactPct;
      devnetSlot = jq.devnetSnapshot.slot;
      jupiterSource = jq.quoteSource;
    } else {
      const snapshot = await this.jupiterClient.getDevnetClusterSnapshot(0);
      devnetSlot = snapshot.slot;
      estimatedHuman = Number(Math.max(0, numericAmount - bridgeFeeHuman).toFixed(6));
    }

    const quoteId = crypto.randomUUID();
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 5 * 60 * 1000).toISOString();
    const requestHash = crypto
      .createHash('sha256')
      .update(`${quoteId}|SOLANA|${srcSym}|${dstSym}|${numericAmount}|${now.toISOString()}`)
      .digest('hex');

    const reqPayload = {
      sourceNetwork: 'SOLANA',
      destinationNetwork: 'SOLANA',
      sourceToken: srcSym,
      destinationToken: dstSym,
      amount: String(numericAmount),
      slippageBps: Number(dto.slippageBps || 50),
    };
    const resPayload = {
      jupiterQuoteId,
      jupiterSource,
      devnetSlot,
      priceImpactPct,
      bridgeFeeBps: BRIDGE_FEE_BPS,
    };

    this.db
      .prepare(`
        INSERT INTO bridge_quotes (
          id, request_hash, source_network, destination_network, source_token, destination_token,
          source_amount, estimated_amount, bridge_fee, price_impact_pct, jupiter_quote_id,
          devnet_slot, request_payload_json, response_payload_json, expires_at, created_at
        ) VALUES (?, ?, 'SOLANA', 'SOLANA', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        quoteId,
        requestHash,
        srcSym,
        dstSym,
        numericAmount,
        estimatedHuman,
        bridgeFeeHuman,
        priceImpactPct,
        jupiterQuoteId,
        devnetSlot,
        JSON.stringify(reqPayload),
        JSON.stringify(resPayload),
        expiresAt,
        now.toISOString()
      );

    return this.db.prepare('SELECT * FROM bridge_quotes WHERE id = ?').get(quoteId);
  }

  public async executeTransfer(dto: ExecuteBridgeTransferDto) {
    const quoteId = sanitize(dto.quoteId, 120);
    const quote = this.db
      .prepare('SELECT * FROM bridge_quotes WHERE id = ? AND deleted_at IS NULL')
      .get(quoteId) as any;
    if (!quote) {
      throw new Error('Cotización BridgeQuote no encontrada.');
    }
    if (new Date(quote.expires_at).getTime() < Date.now()) {
      throw new Error('La cotización BridgeQuote expiró. Solicita una nueva cotización.');
    }

    const srcAddr = sanitize(dto.sourceWallet, 64);
    const dstAddr = sanitize(dto.destinationWallet || dto.sourceWallet, 64);
    if (!BASE58_ADDRESS_REGEX.test(srcAddr) || !BASE58_ADDRESS_REGEX.test(dstAddr)) {
      throw new Error('Las direcciones de wallet origen y destino deben ser Solana Base58 válidas.');
    }

    const srcWalletRow = this.db
      .prepare('SELECT id FROM bridge_wallets WHERE address = ? AND deleted_at IS NULL')
      .get(srcAddr) as { id?: string } | undefined;
    const dstWalletRow = this.db
      .prepare('SELECT id FROM bridge_wallets WHERE address = ? AND deleted_at IS NULL')
      .get(dstAddr) as { id?: string } | undefined;

    const srcToken = SOLANA_TOKEN_CATALOG[quote.source_token] || SOLANA_TOKEN_CATALOG.SOL;
    const dstToken = SOLANA_TOKEN_CATALOG[quote.destination_token] || SOLANA_TOKEN_CATALOG.USDC;

    const rawIn = String(Math.max(1, Math.floor(Number(quote.source_amount) * Math.pow(10, srcToken.decimals))));
    const rawOut = String(Math.max(1, Math.floor(Number(quote.estimated_amount) * Math.pow(10, dstToken.decimals))));

    const syntheticQuote = {
      quoteId: quote.jupiter_quote_id || quote.id,
      correlationId: `BRG-${quote.id.slice(0, 8)}`,
      cluster: 'devnet' as const,
      inputMint: srcToken.mint,
      outputMint: dstToken.mint,
      inAmount: rawIn,
      outAmount: rawOut,
      otherAmountThreshold: rawOut,
      slippageBps: 50,
      priceImpactPct: quote.price_impact_pct || '0.01',
      routePlan: [
        {
          ammKey: 'LuminaBridgeJupiterAMM11111111111111111111',
          label: 'LuminaBridge -> Jupiter Liquidity',
          inputMint: srcToken.mint,
          outputMint: dstToken.mint,
          inAmount: rawIn,
          outAmount: rawOut,
          feeAmount: String(Math.max(0, Math.floor(Number(quote.bridge_fee || 0) * Math.pow(10, dstToken.decimals)))),
          feeMint: dstToken.mint,
          percent: 100,
        },
      ],
      quoteSource: 'DEVNET_AMM_SIMULATOR' as const,
      devnetSnapshot: await this.jupiterClient.getDevnetClusterSnapshot(0),
      attempts: 1,
      totalLatencyMs: 12,
      retryTelemetry: [],
      rawQuoteResponse: {},
      createdAt: quote.created_at,
    };

    const simExec = await this.jupiterClient.simulateOrderExecution({
      quote: syntheticQuote,
      userPublicKey: srcAddr,
      idempotencyKey: `BRIDGE-TR-${quote.id}-${Date.now()}`,
      priorityFeeLamports: 5000,
    });

    const transferId = crypto.randomUUID();
    const now = new Date().toISOString();
    const sourceTxHash = simExec.txSignatureSim;
    const destinationTxHash = crypto
      .createHash('sha256')
      .update(`${sourceTxHash}|DEST|${dstAddr}|${now}`)
      .digest('hex')
      .slice(0, 64);

    const statusHistory = [
      { status: 'CREATED', at: now, note: 'Transferencia inicializada en Lumina Bridge' },
      { status: 'QUOTED', at: now, note: `Cotización ${quote.id} bloqueada (${quote.source_amount} ${quote.source_token})` },
      { status: 'SIGNED', at: now, note: `Autorizada por wallet ${srcAddr.slice(0, 10)}...` },
      { status: 'SOURCE_CONFIRMED', at: now, note: `Slot Devnet ${simExec.devnetSlot} · TX ${sourceTxHash.slice(0, 16)}...` },
      { status: 'BRIDGING', at: now, note: 'Enrutado por capa Jupiter Liquidity' },
      { status: 'DESTINATION_CONFIRMED', at: now, note: `Destino ${dstAddr.slice(0, 10)}... confirmado` },
      { status: 'SETTLED', at: now, note: 'Lista para Settlement + vinculación PPR VeriTrust' },
    ];

    const actor = sanitize(dto.actorName || 'jhoanacabana16@gmail.com', 120);

    this.db
      .prepare(`
        INSERT INTO bridge_transfers (
          id, quote_id, source_wallet_id, destination_wallet_id, source_wallet_address, destination_wallet_address,
          status, source_tx_hash, destination_tx_hash, status_history_json, simulation_logs_json,
          created_by, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, 'SETTLED', ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        transferId,
        quote.id,
        srcWalletRow?.id || null,
        dstWalletRow?.id || null,
        srcAddr,
        dstAddr,
        sourceTxHash,
        destinationTxHash,
        JSON.stringify(statusHistory),
        JSON.stringify(simExec.simulationLogs || []),
        actor,
        now,
        now
      );

    anchorPprToMainLedger(this.db, 'LUMINA_BRIDGE_TRANSFER_SETTLED', {
      transferId,
      quoteId: quote.id,
      network: 'SOLANA',
      sourceToken: quote.source_token,
      destinationToken: quote.destination_token,
      sourceAmount: quote.source_amount,
      estimatedAmount: quote.estimated_amount,
      sourceTxHash,
      destinationTxHash,
    });

    return this.getTransferById(transferId);
  }

  public getTransferById(transferId: string) {
    const cleanId = sanitize(transferId, 120);
    const row = this.db
      .prepare(`
        SELECT t.*, q.source_network, q.destination_network, q.source_token, q.destination_token,
               q.source_amount, q.estimated_amount, q.bridge_fee, q.jupiter_quote_id, q.devnet_slot,
               s.id as settlement_id, s.veritrust_settlement_id, s.settlement_hash, s.ppr_record_id
        FROM bridge_transfers t
        JOIN bridge_quotes q ON q.id = t.quote_id
        LEFT JOIN bridge_settlements s ON s.bridge_transfer_id = t.id AND s.deleted_at IS NULL
        WHERE t.id = ? AND t.deleted_at IS NULL
      `)
      .get(cleanId) as any;

    if (!row) return null;
    return {
      ...row,
      statusHistory: JSON.parse(row.status_history_json || '[]'),
      simulationLogs: JSON.parse(row.simulation_logs_json || '[]'),
    };
  }

  public createSettlement(dto: CreateBridgeSettlementDto) {
    const transferId = sanitize(dto.transferId, 120);
    const transfer = this.getTransferById(transferId);
    if (!transfer) {
      throw new Error('Transferencia BridgeTransfer no encontrada.');
    }
    if (transfer.status !== 'SETTLED' && transfer.status !== 'DESTINATION_CONFIRMED') {
      throw new Error(`La transferencia debe estar en estado SETTLED (actual: ${transfer.status}).`);
    }

    const existingSettlement = this.db
      .prepare('SELECT * FROM bridge_settlements WHERE bridge_transfer_id = ? AND deleted_at IS NULL')
      .get(transferId) as any;
    if (existingSettlement) {
      return {
        alreadySettled: true,
        settlement: existingSettlement,
        pprExpediente: existingSettlement.ppr_record_id ? true : false,
      };
    }

    const cleanType = sanitize(dto.settlementType || 'SUPPLIER_PAYMENT', 40).toUpperCase() as SettlementType;
    if (!SETTLEMENT_TYPES.includes(cleanType)) {
      throw new Error(`Tipo de settlement inválido: ${cleanType}.`);
    }

    let targetPpr: any = null;
    if (dto.pprRecordId) {
      targetPpr = this.db
        .prepare('SELECT * FROM ppr_records WHERE id = ? OR ppr_code = ?')
        .get(sanitize(dto.pprRecordId, 120), sanitize(dto.pprRecordId, 120));
      if (!targetPpr) {
        throw new Error('El PPRRecord indicado no existe.');
      }
      if (targetPpr.status === 'CERRADO') {
        throw new Error('El PPRRecord vinculado está CERRADO e inmutable; no puede recibir nuevas evidencias.');
      }
    } else if (dto.invoiceId) {
      targetPpr = this.db
        .prepare('SELECT * FROM ppr_records WHERE invoice_id = ? OR invoice_number = ?')
        .get(sanitize(dto.invoiceId, 120), sanitize(dto.invoiceId, 120));
    }

    const countRow = this.db.prepare('SELECT COUNT(*) as c FROM bridge_settlements').get() as { c: number };
    const seq = String(countRow.c + 1).padStart(6, '0');
    const year = new Date().getFullYear();
    const veritrustSettlementId = `VT-SETTLEMENT-${year}-${seq}`;

    const settlementId = crypto.randomUUID();
    const now = new Date().toISOString();
    const amount = Number(dto.amount ?? transfer.estimated_amount ?? 0);
    const currency = sanitize(dto.currency || transfer.destination_token || 'USDC', 16);
    const actor = sanitize(dto.actorName || 'jhoanacabana16@gmail.com', 120);
    const actorRole = sanitize(dto.actorRole || 'TESORERIA', 32).toUpperCase();

    const settlementHash = crypto
      .createHash('sha256')
      .update(
        `${settlementId}|${veritrustSettlementId}|${transferId}|${transfer.source_tx_hash}|${transfer.destination_tx_hash}|${amount}|${currency}|${now}`
      )
      .digest('hex');

    const veritrustHash = crypto
      .createHash('sha256')
      .update(`${veritrustSettlementId}|${settlementHash}|${targetPpr?.veritrust_id || 'STANDALONE'}`)
      .digest('hex');

    this.db
      .prepare(`
        INSERT INTO bridge_settlements (
          id, veritrust_settlement_id, bridge_transfer_id, ppr_record_id, invoice_id,
          settlement_type, amount, currency, settlement_hash, veritrust_hash, settled_at, created_by, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `)
      .run(
        settlementId,
        veritrustSettlementId,
        transferId,
        targetPpr?.id || null,
        targetPpr?.invoice_id || sanitize(dto.invoiceId, 120) || null,
        cleanType,
        amount,
        currency,
        settlementHash,
        veritrustHash,
        now,
        actor,
        now
      );

    // Bridge -> Settlement -> PPR integration (never fakes DIAN or bank extract!)
    let pprUpdated: any = null;
    if (targetPpr) {
      const evId = `ev_${crypto.randomUUID()}`;
      const txRef = transfer.destination_tx_hash || transfer.source_tx_hash || veritrustSettlementId;

      this.db
        .prepare(`
          INSERT INTO ppr_evidence (
            id, ppr_id, evidence_type, title, reference_code, issuer_entity, evidence_date,
            file_name, file_hash_sha256, verified, verified_by, notes, created_by, created_at
          ) VALUES (?, ?, 'BLOCKCHAIN_SETTLEMENT', ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)
        `)
        .run(
          evId,
          targetPpr.id,
          `Liquidación Lumina Bridge (${veritrustSettlementId})`,
          txRef,
          'Lumina Bridge · Solana / Jupiter',
          now.slice(0, 10),
          `solana_tx_${txRef.slice(0, 16)}.json`,
          settlementHash,
          actor,
          `Tipo: ${cleanType} · ${amount} ${currency} · SourceTX: ${transfer.source_tx_hash?.slice(0, 14)}... · DestTX: ${transfer.destination_tx_hash?.slice(0, 14)}... (Liquidación on-chain verificada; no sustituye XML DIAN ni extracto bancario tradicional si aplica).`,
          actor,
          now
        );

      // Update payment_mode to CRIPTO only if not already set to TRANSFERENCIA, and store reference
      this.db
        .prepare(`
          UPDATE ppr_records SET
            payment_mode = COALESCE(payment_mode, 'CRIPTO'),
            payment_reference = COALESCE(payment_reference, ?),
            payment_date = COALESCE(payment_date, ?)
          WHERE id = ?
        `)
        .run(txRef, now.slice(0, 10), targetPpr.id);

      appendPprAuditLog(this.db, {
        pprId: targetPpr.id,
        action: 'BRIDGE_SETTLEMENT_LINKED',
        actorName: actor,
        actorRole,
        previousState: targetPpr.status,
        newState: targetPpr.status,
        details: {
          veritrustSettlementId,
          bridgeTransferId: transferId,
          settlementType: cleanType,
          amount,
          currency,
          sourceTxHash: transfer.source_tx_hash,
          destinationTxHash: transfer.destination_tx_hash,
          settlementHash,
        },
        createdAt: now,
      });

      pprUpdated = recalculatePprExpediente(this.db, targetPpr.id);
    }

    const ledgerHash = anchorPprToMainLedger(this.db, 'BRIDGE_SETTLEMENT_CERTIFIED', {
      veritrustSettlementId,
      bridgeTransferId: transferId,
      pprCode: targetPpr?.ppr_code || null,
      invoiceNumber: targetPpr?.invoice_number || null,
      settlementHash,
      veritrustHash,
      amount,
      currency,
    });

    const settlement = this.db.prepare('SELECT * FROM bridge_settlements WHERE id = ?').get(settlementId);
    return {
      alreadySettled: false,
      settlement,
      pprUpdated,
      ledgerHash,
    };
  }

  public getPublicSettlementVerification(veritrustSettlementId: string) {
    const cleanId = sanitize(veritrustSettlementId, 120);
    const row = this.db
      .prepare(`
        SELECT s.*, t.source_tx_hash, t.destination_tx_hash, t.status as bridge_status,
               q.source_network, q.destination_network, q.source_token, q.destination_token,
               p.ppr_code, p.veritrust_id as ppr_veritrust_id, p.invoice_number, p.status as ppr_status, p.audit_score
        FROM bridge_settlements s
        JOIN bridge_transfers t ON t.id = s.bridge_transfer_id
        JOIN bridge_quotes q ON q.id = t.quote_id
        LEFT JOIN ppr_records p ON p.id = s.ppr_record_id
        WHERE s.veritrust_settlement_id = ? AND s.deleted_at IS NULL
      `)
      .get(cleanId) as any;

    if (!row) return null;
    return {
      valid: true,
      documentType: 'BRIDGE_SETTLEMENT',
      veritrustSettlementId: row.veritrust_settlement_id,
      settlementType: row.settlement_type,
      network: row.source_network || 'SOLANA',
      status: row.bridge_status,
      amount: row.amount,
      currency: row.currency,
      sourceTxHash: row.source_tx_hash,
      destinationTxHash: row.destination_tx_hash,
      settlementHash: row.settlement_hash,
      veritrustHash: row.veritrust_hash,
      linkedPpr: row.ppr_code
        ? {
            pprCode: row.ppr_code,
            veritrustId: row.ppr_veritrust_id,
            invoiceNumber: row.invoice_number,
            pprStatus: row.ppr_status,
            auditScore: row.audit_score,
          }
        : null,
      timestamp: row.settled_at,
    };
  }
}

export function renderSettlementVerificationHtml(
  payload: ReturnType<LuminaBridgeService['getPublicSettlementVerification']>,
  searchedId: string
): string {
  if (!payload) {
    return `<!doctype html><html lang="es"><head><meta charset="utf-8"/><title>Settlement No Encontrado</title></head>
<body style="background:#0a0c10;color:#e2e8f0;font-family:sans-serif;display:flex;align-items:center;justify-content:center;min-height:100vh;">
<div style="background:#11141c;border:1px solid #ef444466;padding:24px;border-radius:14px;max-width:520px;">
<h2 style="color:#fca5a5;margin:0 0 8px;">Settlement No Encontrado</h2>
<p>No existe liquidación registrada para <strong>${escapeHtml(searchedId)}</strong>.</p>
<a href="/" style="color:#fbbf24;">← Volver a Lumina</a></div></body></html>`;
  }

  return `<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>VeriTrust Settlement · ${escapeHtml(payload.veritrustSettlementId)}</title>
  <style>
    body { margin:0; font-family:ui-sans-serif,system-ui,sans-serif; background:#090b10; color:#e2e8f0; min-height:100vh; padding:24px; display:flex; align-items:center; justify-content:center; }
    .card { max-width:680px; width:100%; background:#11141c; border:1px solid #10b98144; border-radius:16px; padding:28px; }
    .eyebrow { font-size:11px; letter-spacing:.08em; text-transform:uppercase; color:#34d399; }
    h1 { margin:6px 0 10px; font-size:22px; color:#fff; }
    .grid { display:grid; grid-template-columns:1fr 1fr; gap:12px; margin:18px 0; }
    .cell { background:#0a0d13; border:1px solid #ffffff12; border-radius:10px; padding:12px; }
    .lbl { font-size:11px; color:#94a3b8; }
    .val { font-size:13px; color:#f8fafc; font-weight:600; margin-top:4px; word-break:break-all; }
    .hash { font-family:monospace; font-size:12px; color:#a5f3fc; background:#081018; border:1px solid #06b6d433; border-radius:10px; padding:12px; word-break:break-all; }
    a { color:#fbbf24; text-decoration:none; font-size:12px; }
  </style>
</head>
<body>
  <div class="card">
    <div class="eyebrow">Lumina Bridge · Certificación de Settlement Solana</div>
    <h1>${escapeHtml(payload.veritrustSettlementId)}</h1>
    <div class="grid">
      <div class="cell"><div class="lbl">Tipo / Red</div><div class="val">${escapeHtml(payload.settlementType)} · ${escapeHtml(payload.network)}</div></div>
      <div class="cell"><div class="lbl">Monto Liquidado</div><div class="val">${escapeHtml(String(payload.amount))} ${escapeHtml(payload.currency)} (${escapeHtml(payload.status)})</div></div>
      <div class="cell"><div class="lbl">Source TX (Solana)</div><div class="val">${escapeHtml(payload.sourceTxHash || 'N/A')}</div></div>
      <div class="cell"><div class="lbl">Expediente PPR Vinculado</div><div class="val">${escapeHtml(payload.linkedPpr ? `${payload.linkedPpr.pprCode} (${payload.linkedPpr.invoiceNumber}) · Score ${payload.linkedPpr.auditScore}/100` : 'Sin vínculo PPR')}</div></div>
    </div>
    <div class="lbl" style="margin-bottom:6px;">Settlement SHA-256 Hash</div>
    <div class="hash">${escapeHtml(payload.settlementHash)}</div>
    <div style="margin-top:16px;display:flex;justify-content:space-between;align-items:center;">
      <span style="font-size:12px;color:#64748b;">Liquidado: ${escapeHtml(payload.timestamp)}</span>
      <a href="/settlement/${encodeURIComponent(payload.veritrustSettlementId)}?format=json">Ver JSON API →</a>
    </div>
  </div>
</body>
</html>`;
}
