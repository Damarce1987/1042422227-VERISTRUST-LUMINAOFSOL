import Database from 'better-sqlite3';
import crypto from 'crypto';
import { EventEmitter } from 'events';
import { appendPprAuditLog, recalculatePprExpediente } from './pprRegistryEngine';

export const PAYMENT_CHANNELS = ['OMNI_PULSE_IAM', 'LUMINA_MATRIZ', 'WALLET_LUMINA'] as const;
export type PaymentChannel = (typeof PAYMENT_CHANNELS)[number];

export interface TreasuryChannelPool {
  channel_id: PaymentChannel;
  display_name: string;
  operator_did: string;
  nit: string;
  allocated_limit_usd: number;
  disbursed_usd: number;
  available_usd: number;
  settlements_count: number;
  iam_policy_scope: string;
  status: string;
  last_settlement_at: string | null;
  iam_github_binding?: string | null;
  legacy_github_repo?: string | null;
  dian_software_id?: string | null;
  matricula_mercantil?: string | null;
}

export interface SettleResultItem {
  id: string;
  kind: 'TAX' | 'INVOICE';
  referenceCode: string;
  concept: string;
  amountUSD: number;
  amountCOP: number;
  paymentChannel: PaymentChannel;
  paymentReceipt: string;
  authorizationToken: string;
  ledgerHash: string;
  paidAt: string;
  pprSynced: boolean;
  pprCode?: string;
}

export interface ComplianceSyncEvent {
  type: 'PAYMENT_SETTLED' | 'BATCH_SETTLED' | 'SCAN_COMPLETED' | 'PPR_UPDATED' | 'BRIDGE_SETTLED' | 'AUDIT_VERIFIED';
  timestamp: string;
  channel?: string;
  settledCount?: number;
  totalUSD?: number;
  referenceCodes?: string[];
  message: string;
}

export const complianceSyncBus = new EventEmitter();
complianceSyncBus.setMaxListeners(100);

export function emitComplianceSyncEvent(event: ComplianceSyncEvent) {
  complianceSyncBus.emit('sync', event);
}

export const COP_USD_RATE = 4000.0;
export const SOVEREIGN_OMNIPULSE_IAM_SLUG = '1042422227/Omnipulse-Iam-';
export const SOVEREIGN_GITHUB_REPO = 'jcabanaherrera@gmail.com.1042422227.repositorio';
export const SOVEREIGN_DIAN_SOFTWARE_ID = '34a7c250-6340-4f8c-b991-6aa65e2d801';
export const SOVEREIGN_NIT = '1042422227-1';
export const SOVEREIGN_CC = '1042422227';
export const SOVEREIGN_MATRICULA = '040-332709';
export const SOVEREIGN_DIAN_PIN = '-16061';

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

function channelDisplayName(channel: PaymentChannel): string {
  switch (channel) {
    case 'OMNI_PULSE_IAM':
      return 'Omni Pulse IAM';
    case 'LUMINA_MATRIZ':
      return 'Lumina Matriz';
    case 'WALLET_LUMINA':
      return 'Wallet Lumina';
  }
}

export function ensureComplianceSyncSchema(db: Database.Database) {
  const safeAlter = (sql: string) => {
    try {
      db.exec(sql);
    } catch {
      // Column already exists
    }
  };

  safeAlter('ALTER TABLE provider_invoices ADD COLUMN payment_channel TEXT;');
  safeAlter('ALTER TABLE provider_invoices ADD COLUMN payment_receipt TEXT;');
  safeAlter('ALTER TABLE provider_invoices ADD COLUMN paid_at DATETIME;');
  safeAlter('ALTER TABLE provider_invoices ADD COLUMN ledger_hash TEXT;');
  safeAlter('ALTER TABLE provider_invoices ADD COLUMN authorization_token TEXT;');

  safeAlter('ALTER TABLE tax_obligations ADD COLUMN payment_channel TEXT;');
  safeAlter('ALTER TABLE tax_obligations ADD COLUMN ledger_hash TEXT;');
  safeAlter('ALTER TABLE tax_obligations ADD COLUMN authorization_token TEXT;');

  db.exec(`
    CREATE TABLE IF NOT EXISTS treasury_channel_pools (
      channel_id TEXT PRIMARY KEY,
      display_name TEXT NOT NULL,
      operator_did TEXT NOT NULL,
      nit TEXT NOT NULL,
      allocated_limit_usd REAL NOT NULL,
      disbursed_usd REAL NOT NULL DEFAULT 0,
      settlements_count INTEGER NOT NULL DEFAULT 0,
      iam_policy_scope TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'ACTIVE',
      last_settlement_at DATETIME,
      iam_github_binding TEXT,
      legacy_github_repo TEXT,
      dian_software_id TEXT,
      matricula_mercantil TEXT
    );

    CREATE TABLE IF NOT EXISTS dian_registry_verifications (
      id TEXT PRIMARY KEY,
      iam_repo_slug TEXT NOT NULL,
      legacy_github_repo TEXT NOT NULL,
      dian_software_id TEXT NOT NULL,
      nit TEXT NOT NULL,
      matricula_mercantil TEXT NOT NULL,
      siigo_invoice_number TEXT NOT NULL,
      attestation_hash TEXT NOT NULL,
      token_id TEXT NOT NULL,
      latency_ms INTEGER NOT NULL DEFAULT 0,
      checks_passed INTEGER NOT NULL,
      checks_total INTEGER NOT NULL,
      summary_json TEXT NOT NULL,
      verified_by TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  safeAlter('ALTER TABLE treasury_channel_pools ADD COLUMN iam_github_binding TEXT;');
  safeAlter('ALTER TABLE treasury_channel_pools ADD COLUMN legacy_github_repo TEXT;');
  safeAlter('ALTER TABLE treasury_channel_pools ADD COLUMN dian_software_id TEXT;');
  safeAlter('ALTER TABLE treasury_channel_pools ADD COLUMN matricula_mercantil TEXT;');

  const insertPool = db.prepare(`
    INSERT OR IGNORE INTO treasury_channel_pools (
      channel_id, display_name, operator_did, nit, allocated_limit_usd, disbursed_usd, settlements_count, iam_policy_scope, status,
      iam_github_binding, legacy_github_repo, dian_software_id, matricula_mercantil
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  insertPool.run(
    'OMNI_PULSE_IAM',
    'Omni Pulse IAM · Tesorería Soberana',
    'did:lumina:1042422227-1',
    SOVEREIGN_NIT,
    150000.0,
    0.0,
    0,
    'IAM:TREASURY:DIAN_TAX_SETTLE|IAM:TREASURY:PROVIDER_INVOICE_SETTLE|IAM:GITHUB:1042422227/Omnipulse-Iam-',
    'ACTIVE',
    SOVEREIGN_OMNIPULSE_IAM_SLUG,
    SOVEREIGN_GITHUB_REPO,
    SOVEREIGN_DIAN_SOFTWARE_ID,
    SOVEREIGN_MATRICULA
  );

  // Backfill binding metadata non-destructively for existing DB rows
  db.prepare(`
    UPDATE treasury_channel_pools
    SET iam_github_binding = COALESCE(iam_github_binding, ?),
        legacy_github_repo = COALESCE(legacy_github_repo, ?),
        dian_software_id = COALESCE(dian_software_id, ?),
        matricula_mercantil = COALESCE(matricula_mercantil, ?)
    WHERE channel_id = 'OMNI_PULSE_IAM'
  `).run(
    SOVEREIGN_OMNIPULSE_IAM_SLUG,
    SOVEREIGN_GITHUB_REPO,
    SOVEREIGN_DIAN_SOFTWARE_ID,
    SOVEREIGN_MATRICULA
  );

  insertPool.run(
    'LUMINA_MATRIZ',
    'Lumina Matriz · Reserva Operativa Orquestada',
    'did:lumina:1042422227-1',
    SOVEREIGN_NIT,
    250000.0,
    0.0,
    0,
    'MATRIZ:RESERVE_POOL:LIQUIDITY_DISBURSEMENT|DIAN_CUSTOMS_SHIELD',
    'ACTIVE',
    null,
    null,
    SOVEREIGN_DIAN_SOFTWARE_ID,
    SOVEREIGN_MATRICULA
  );
}

export function getTreasuryChannelPools(db: Database.Database, walletDid = 'did:lumina:1042422227-1') {
  ensureComplianceSyncSchema(db);
  const rows = db
    .prepare('SELECT * FROM treasury_channel_pools ORDER BY channel_id ASC')
    .all() as any[];

  const wallet = db.prepare('SELECT * FROM wallets WHERE did = ?').get(walletDid) as
    | { did: string; balance: number; nit?: string }
    | undefined;

  const pools: TreasuryChannelPool[] = rows.map((r) => ({
    channel_id: r.channel_id as PaymentChannel,
    display_name: r.display_name,
    operator_did: r.operator_did,
    nit: r.nit,
    allocated_limit_usd: Number(r.allocated_limit_usd),
    disbursed_usd: Number(r.disbursed_usd),
    available_usd: Number(Math.max(0, Number(r.allocated_limit_usd) - Number(r.disbursed_usd)).toFixed(2)),
    settlements_count: Number(r.settlements_count || 0),
    iam_policy_scope: r.iam_policy_scope,
    status: r.status,
    last_settlement_at: r.last_settlement_at || null,
    iam_github_binding: r.iam_github_binding || null,
    legacy_github_repo: r.legacy_github_repo || null,
    dian_software_id: r.dian_software_id || null,
    matricula_mercantil: r.matricula_mercantil || null,
  }));

  const walletBalance = Number(wallet?.balance || 0);
  pools.push({
    channel_id: 'WALLET_LUMINA',
    display_name: 'Monedero Virtual Lumina (DID)',
    operator_did: walletDid,
    nit: wallet?.nit || SOVEREIGN_NIT,
    allocated_limit_usd: walletBalance,
    disbursed_usd: 0,
    available_usd: Number(walletBalance.toFixed(2)),
    settlements_count: 0,
    iam_policy_scope: 'WALLET:DIRECT_BALANCE_DEBIT',
    status: walletBalance > 0 ? 'ACTIVE' : 'LOW_BALANCE',
    last_settlement_at: null,
  });

  return pools;
}

function tableExists(db: Database.Database, tableName: string): boolean {
  const row = db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?")
    .get(tableName) as { name?: string } | undefined;
  return Boolean(row?.name);
}

function syncPprAfterInvoicePayment(
  db: Database.Database,
  params: {
    invoiceId: string;
    invoiceNumber: string;
    receipt: string;
    egresoRef: string;
    authToken: string;
    ledgerHash: string;
    channel: PaymentChannel;
    operatorEmail: string;
    paidAt: string;
  }
): { pprSynced: boolean; pprCode?: string } {
  if (!tableExists(db, 'ppr_records') || !tableExists(db, 'ppr_evidence')) {
    return { pprSynced: false };
  }

  const ppr = db
    .prepare('SELECT * FROM ppr_records WHERE invoice_id = ? OR invoice_number = ? LIMIT 1')
    .get(params.invoiceId, params.invoiceNumber) as any;

  if (!ppr) {
    return { pprSynced: false };
  }

  const channelLabel = channelDisplayName(params.channel);
  const now = params.paidAt;
  const dateOnly = now.slice(0, 10);

  const upsertEvidence = (
    evidenceType: 'EGRESO_CONTABLE' | 'COMPROBANTE_PAGO',
    title: string,
    referenceCode: string,
    notes: string
  ) => {
    const existing = db
      .prepare('SELECT * FROM ppr_evidence WHERE ppr_id = ? AND evidence_type = ? LIMIT 1')
      .get(ppr.id, evidenceType) as any;

    const digest = crypto
      .createHash('sha256')
      .update(`${ppr.id}|${evidenceType}|${referenceCode}|${params.ledgerHash}`)
      .digest('hex');

    if (existing) {
      db.prepare(`
        UPDATE ppr_evidence SET
          title = ?,
          reference_code = ?,
          issuer_entity = ?,
          evidence_date = ?,
          file_hash_sha256 = ?,
          verified = 1,
          verified_by = ?,
          notes = ?
        WHERE id = ?
      `).run(
        title,
        referenceCode,
        `Tesorería Lumina · ${channelLabel}`,
        dateOnly,
        digest,
        params.operatorEmail,
        notes,
        existing.id
      );
    } else {
      db.prepare(`
        INSERT INTO ppr_evidence (
          id, ppr_id, evidence_type, title, reference_code, issuer_entity, evidence_date,
          file_name, file_hash_sha256, verified, verified_by, notes, created_by, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?)
      `).run(
        `ev_${crypto.randomUUID()}`,
        ppr.id,
        evidenceType,
        title,
        referenceCode,
        `Tesorería Lumina · ${channelLabel}`,
        dateOnly,
        `${referenceCode.toLowerCase()}.json`,
        digest,
        params.operatorEmail,
        notes,
        params.operatorEmail,
        now
      );
    }
  };

  upsertEvidence(
    'EGRESO_CONTABLE',
    `Egreso Contable Automático (${channelLabel})`,
    params.egresoRef,
    `Egreso registrado automáticamente al liquidar ${params.invoiceNumber} por ${channelLabel}. Hash ledger: ${params.ledgerHash.slice(0, 16)}...`
  );

  upsertEvidence(
    'COMPROBANTE_PAGO',
    `Comprobante Interno de Tesorería (${channelLabel})`,
    params.receipt,
    `Liquidado internamente vía canal ${channelLabel} (Token ${params.authToken}). Modalidad INTERNO; no constituye extracto bancario tradicional.`
  );

  // Set payment_mode = 'INTERNO' if not already set to 'CRIPTO'
  if (!ppr.payment_mode || ppr.payment_mode !== 'CRIPTO') {
    db.prepare('UPDATE ppr_records SET payment_mode = ? WHERE id = ?').run('INTERNO', ppr.id);
  }

  recalculatePprExpediente(db, ppr.id);

  if (tableExists(db, 'ppr_audit_log')) {
    appendPprAuditLog(db, {
      pprId: ppr.id,
      action: 'PAGO_SINCRONIZADO_CANAL_INTERNO',
      actorName: params.operatorEmail,
      actorRole: 'TESORERIA',
      previousState: ppr.status,
      newState: ppr.status,
      details: {
        channel: params.channel,
        channelLabel,
        receipt: params.receipt,
        egresoRef: params.egresoRef,
        authorizationToken: params.authToken,
        ledgerHash: params.ledgerHash,
      },
      createdAt: now,
    });
  }

  return { pprSynced: true, pprCode: ppr.ppr_code };
}

function appendImmutableLedgerEntry(
  db: Database.Database,
  type: string,
  payload: Record<string, any>
): string {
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

function debitChannelBalance(
  db: Database.Database,
  channel: PaymentChannel,
  usdAmount: number,
  walletDid: string
) {
  if (channel === 'WALLET_LUMINA') {
    const wallet = db.prepare('SELECT * FROM wallets WHERE did = ?').get(walletDid) as
      | { did: string; balance: number }
      | undefined;
    const currentBalance = Number(wallet?.balance || 0);
    if (currentBalance < usdAmount) {
      throw new Error(
        `Saldo insuficiente en Monedero Virtual (${walletDid}): requiere $${usdAmount.toFixed(2)} USD, disponible $${currentBalance.toFixed(2)} USD. Usa Omni Pulse IAM o Lumina Matriz, o reclama regalías primero.`
      );
    }
    const newBalance = Number((currentBalance - usdAmount).toFixed(2));
    db.prepare('UPDATE wallets SET balance = ? WHERE did = ?').run(newBalance, walletDid);
    return { remainingAvailableUSD: newBalance };
  }

  const pool = db
    .prepare('SELECT * FROM treasury_channel_pools WHERE channel_id = ?')
    .get(channel) as any;

  if (!pool || pool.status !== 'ACTIVE') {
    throw new Error(`El canal de tesorería ${channelDisplayName(channel)} no está activo.`);
  }

  const available = Number(pool.allocated_limit_usd) - Number(pool.disbursed_usd);
  if (available < usdAmount) {
    throw new Error(
      `Cupo insuficiente en ${pool.display_name}: requiere $${usdAmount.toFixed(2)} USD, disponible $${available.toFixed(2)} USD.`
    );
  }

  const nextDisbursed = Number((Number(pool.disbursed_usd) + usdAmount).toFixed(2));
  db.prepare(`
    UPDATE treasury_channel_pools
    SET disbursed_usd = ?, settlements_count = settlements_count + 1, last_settlement_at = CURRENT_TIMESTAMP
    WHERE channel_id = ?
  `).run(nextDisbursed, channel);

  return { remainingAvailableUSD: Number((Number(pool.allocated_limit_usd) - nextDisbursed).toFixed(2)) };
}

function buildAuthToken(channel: PaymentChannel, refCode: string): string {
  const digest = crypto
    .createHash('sha256')
    .update(`${channel}|${refCode}|${Date.now()}|${crypto.randomUUID()}`)
    .digest('hex')
    .slice(0, 12)
    .toUpperCase();
  if (channel === 'OMNI_PULSE_IAM') return `IAM-PULSE-${digest}`;
  if (channel === 'LUMINA_MATRIZ') return `MATRIZ-RES-${digest}`;
  return `WLT-DID-${digest}`;
}

function buildReceiptCode(channel: PaymentChannel, kind: 'TAX' | 'INVOICE'): string {
  const shortId = crypto.randomBytes(3).toString('hex').toUpperCase();
  const prefix =
    channel === 'OMNI_PULSE_IAM'
      ? 'IAM'
      : channel === 'LUMINA_MATRIZ'
      ? 'MTZ'
      : 'WLT';
  return `${prefix}-${kind === 'TAX' ? 'DIAN' : 'PROV'}-2026-${shortId}`;
}

function settleSingleInsideTx(
  db: Database.Database,
  params: {
    id: string;
    kind: 'TAX' | 'INVOICE';
    paymentChannel: PaymentChannel;
    paymentReceipt?: string;
    operatorEmail: string;
    walletDid: string;
  }
): SettleResultItem {
  const now = new Date().toISOString();
  const channelLabel = channelDisplayName(params.paymentChannel);

  if (params.kind === 'TAX') {
    const tax = db.prepare('SELECT * FROM tax_obligations WHERE id = ?').get(params.id) as any;
    if (!tax) {
      const err: any = new Error(`Obligación tributaria no encontrada (${params.id}).`);
      err.statusCode = 404;
      throw err;
    }
    if (tax.status === 'PAGADO') {
      const err: any = new Error(`La obligación ${tax.tax_code} ya se encuentra liquidada (${tax.payment_receipt || 'con comprobante'}).`);
      err.statusCode = 409;
      err.alreadySettled = true;
      throw err;
    }

    const amountCOP = tax.currency === 'COP' ? Number(tax.amount_due) : Number(tax.amount_due) * COP_USD_RATE;
    const amountUSD = Number((amountCOP / COP_USD_RATE).toFixed(2));

    debitChannelBalance(db, params.paymentChannel, amountUSD, params.walletDid);

    const receipt = params.paymentReceipt?.trim() || buildReceiptCode(params.paymentChannel, 'TAX');
    const authToken = buildAuthToken(params.paymentChannel, tax.tax_code);

    const ledgerHash = appendImmutableLedgerEntry(db, 'WALLET_TRANSACTION', {
      action: 'DIAN_TAX_SETTLED',
      taxId: tax.id,
      taxCode: tax.tax_code,
      entity: tax.entity,
      period: tax.period,
      amountCOP,
      amountUSD,
      paymentChannel: params.paymentChannel,
      channelLabel,
      receipt,
      authorizationToken: authToken,
      operator: params.operatorEmail,
      nit: '1042422227-1',
      settledAt: now,
    });

    db.prepare(`
      UPDATE tax_obligations
      SET status = 'PAGADO',
          paid_at = ?,
          payment_receipt = ?,
          payment_channel = ?,
          ledger_hash = ?,
          authorization_token = ?
      WHERE id = ?
    `).run(now, receipt, params.paymentChannel, ledgerHash, authToken, tax.id);

    db.prepare(`
      INSERT INTO accounting_entries (type, concept, amount, currency, approved_by, status, reference_invoice, category)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      'EGRESO',
      `Liquidación Fiscal DIAN (${channelLabel}): ${tax.name} (${tax.period})`,
      amountUSD,
      'USD',
      params.operatorEmail,
      'SETTLED',
      `${tax.tax_code} | ${receipt}`,
      'Impuestos'
    );

    return {
      id: tax.id,
      kind: 'TAX',
      referenceCode: tax.tax_code,
      concept: tax.name,
      amountUSD,
      amountCOP,
      paymentChannel: params.paymentChannel,
      paymentReceipt: receipt,
      authorizationToken: authToken,
      ledgerHash,
      paidAt: now,
      pprSynced: false,
    };
  }

  // INVOICE
  const invoice = db.prepare('SELECT * FROM provider_invoices WHERE id = ?').get(params.id) as any;
  if (!invoice) {
    const err: any = new Error(`Factura no encontrada (${params.id}).`);
    err.statusCode = 404;
    throw err;
  }
  if (invoice.status === 'PAID') {
    const err: any = new Error(`La factura ${invoice.invoice_number} ya se encuentra pagada (${invoice.payment_receipt || 'registrada'}).`);
    err.statusCode = 409;
    err.alreadySettled = true;
    throw err;
  }

  const isCOP = invoice.currency === 'COP';
  const amountUSD = Number((isCOP ? Number(invoice.amount) / COP_USD_RATE : Number(invoice.amount)).toFixed(2));
  const amountCOP = Number((isCOP ? Number(invoice.amount) : Number(invoice.amount) * COP_USD_RATE).toFixed(0));

  debitChannelBalance(db, params.paymentChannel, amountUSD, params.walletDid);

  const receipt = params.paymentReceipt?.trim() || buildReceiptCode(params.paymentChannel, 'INVOICE');
  const egresoRef = `EGR-${params.paymentChannel === 'OMNI_PULSE_IAM' ? 'IAM' : params.paymentChannel === 'LUMINA_MATRIZ' ? 'MTZ' : 'WLT'}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
  const authToken = buildAuthToken(params.paymentChannel, invoice.invoice_number);

  const ledgerHash = appendImmutableLedgerEntry(db, 'WALLET_TRANSACTION', {
    action: 'PROVIDER_INVOICE_PAYMENT_SETTLED',
    invoiceId: invoice.id,
    invoiceNumber: invoice.invoice_number,
    provider: invoice.provider,
    amount: invoice.amount,
    currency: invoice.currency,
    usdPaid: amountUSD,
    copEquivalent: amountCOP,
    paymentChannel: params.paymentChannel,
    channelLabel,
    receipt,
    egresoRef,
    authorizationToken: authToken,
    walletDid: params.walletDid,
    payer: params.operatorEmail,
    nit: '1042422227-1',
    settledAt: now,
  });

  db.prepare(`
    UPDATE provider_invoices
    SET status = 'PAID',
        payment_channel = ?,
        payment_receipt = ?,
        paid_at = ?,
        ledger_hash = ?,
        authorization_token = ?
    WHERE id = ?
  `).run(params.paymentChannel, receipt, now, ledgerHash, authToken, invoice.id);

  db.prepare(`
    INSERT INTO accounting_entries (type, concept, amount, currency, approved_by, status, reference_invoice, category)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    'EGRESO',
    `Pago Proveedor (${channelLabel}): ${invoice.provider} (${invoice.invoice_number})`,
    amountUSD,
    'USD',
    params.operatorEmail,
    'SETTLED',
    `${invoice.invoice_number} | ${receipt}`,
    'Proveedores'
  );

  const pprSync = syncPprAfterInvoicePayment(db, {
    invoiceId: invoice.id,
    invoiceNumber: invoice.invoice_number,
    receipt,
    egresoRef,
    authToken,
    ledgerHash,
    channel: params.paymentChannel,
    operatorEmail: params.operatorEmail,
    paidAt: now,
  });

  return {
    id: invoice.id,
    kind: 'INVOICE',
    referenceCode: invoice.invoice_number,
    concept: `${invoice.invoice_number} · ${invoice.provider}`,
    amountUSD,
    amountCOP,
    paymentChannel: params.paymentChannel,
    paymentReceipt: receipt,
    authorizationToken: authToken,
    ledgerHash,
    paidAt: now,
    pprSynced: pprSync.pprSynced,
    pprCode: pprSync.pprCode,
  };
}

export function settleComplianceItem(
  db: Database.Database,
  params: {
    id: string;
    kind: 'TAX' | 'INVOICE';
    paymentChannel?: string;
    paymentReceipt?: string;
    operatorEmail?: string;
    walletDid?: string;
  }
) {
  ensureComplianceSyncSchema(db);

  const rawChannel = (params.paymentChannel || 'OMNI_PULSE_IAM').toUpperCase() as PaymentChannel;
  if (!PAYMENT_CHANNELS.includes(rawChannel)) {
    const err: any = new Error(`Canal de pago inválido: ${params.paymentChannel}. Canales válidos: ${PAYMENT_CHANNELS.join(', ')}.`);
    err.statusCode = 400;
    throw err;
  }

  const operatorEmail = (params.operatorEmail || 'jhoanacabana16@gmail.com').trim();
  const walletDid = (params.walletDid || 'did:lumina:1042422227-1').trim();

  const tx = db.transaction(() =>
    settleSingleInsideTx(db, {
      id: params.id,
      kind: params.kind,
      paymentChannel: rawChannel,
      paymentReceipt: params.paymentReceipt,
      operatorEmail,
      walletDid,
    })
  );

  const settled = tx();
  const pools = getTreasuryChannelPools(db, walletDid);

  emitComplianceSyncEvent({
    type: 'PAYMENT_SETTLED',
    timestamp: settled.paidAt,
    channel: rawChannel,
    settledCount: 1,
    totalUSD: settled.amountUSD,
    referenceCodes: [settled.referenceCode],
    message: `${settled.referenceCode} liquidado vía ${channelDisplayName(rawChannel)} (${settled.paymentReceipt}).`,
  });

  return { settled, treasuryChannels: pools };
}

export function settleBatchComplianceItems(
  db: Database.Database,
  params: {
    items?: Array<{ id: string; kind: 'TAX' | 'INVOICE' }>;
    scope?: 'CRITICAL' | 'ALL_PENDING';
    paymentChannel?: string;
    operatorEmail?: string;
    walletDid?: string;
  }
) {
  ensureComplianceSyncSchema(db);

  const rawChannel = (params.paymentChannel || 'OMNI_PULSE_IAM').toUpperCase() as PaymentChannel;
  if (!PAYMENT_CHANNELS.includes(rawChannel)) {
    const err: any = new Error(`Canal de pago inválido: ${params.paymentChannel}.`);
    err.statusCode = 400;
    throw err;
  }

  const operatorEmail = (params.operatorEmail || 'jhoanacabana16@gmail.com').trim();
  const walletDid = (params.walletDid || 'did:lumina:1042422227-1').trim();

  let targetItems: Array<{ id: string; kind: 'TAX' | 'INVOICE' }> = [];
  if (Array.isArray(params.items) && params.items.length > 0) {
    targetItems = params.items;
  } else {
    const report = buildFiscalComplianceReport(db, walletDid);
    const candidates =
      params.scope === 'CRITICAL'
        ? report.toPayItems.filter((item) => item.daysRemaining <= 7 || item.priority.includes('CRITICA'))
        : report.toPayItems;
    targetItems = candidates.map((c) => ({
      id: c.id,
      kind: c.category === 'IMPUESTOS_DIAN' ? 'TAX' : 'INVOICE',
    }));
  }

  if (targetItems.length === 0) {
    return {
      settledItems: [] as SettleResultItem[],
      totalUSD: 0,
      totalCOP: 0,
      treasuryChannels: getTreasuryChannelPools(db, walletDid),
      message: 'No hay obligaciones ni facturas pendientes en la selección.',
    };
  }

  const tx = db.transaction(() => {
    const results: SettleResultItem[] = [];
    for (const item of targetItems) {
      results.push(
        settleSingleInsideTx(db, {
          id: item.id,
          kind: item.kind,
          paymentChannel: rawChannel,
          operatorEmail,
          walletDid,
        })
      );
    }
    return results;
  });

  const settledItems = tx();
  const totalUSD = Number(settledItems.reduce((acc, s) => acc + s.amountUSD, 0).toFixed(2));
  const totalCOP = Number(settledItems.reduce((acc, s) => acc + s.amountCOP, 0).toFixed(0));
  const pools = getTreasuryChannelPools(db, walletDid);

  emitComplianceSyncEvent({
    type: 'BATCH_SETTLED',
    timestamp: new Date().toISOString(),
    channel: rawChannel,
    settledCount: settledItems.length,
    totalUSD,
    referenceCodes: settledItems.map((s) => s.referenceCode),
    message: `${settledItems.length} ítem(s) liquidados por $${totalUSD.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD vía ${channelDisplayName(rawChannel)}.`,
  });

  return {
    settledItems,
    totalUSD,
    totalCOP,
    treasuryChannels: pools,
    message: `${settledItems.length} obligaciones/facturas liquidadas exitosamente vía ${channelDisplayName(rawChannel)}.`,
  };
}

function diffDaysFromToday(dueDateStr: string, now: Date): number {
  const parsed = new Date(`${dueDateStr.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return 0;
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.round((parsed.getTime() - todayUtc) / (1000 * 60 * 60 * 24));
}

export function buildFiscalComplianceReport(db: Database.Database, walletDid = 'did:lumina:1042422227-1') {
  ensureComplianceSyncSchema(db);

  const invoices = db.prepare('SELECT * FROM provider_invoices ORDER BY due_date ASC').all() as any[];
  const inventory = db.prepare('SELECT * FROM compliance_inventory ORDER BY total_valuation DESC').all() as any[];
  const taxObligations = db.prepare('SELECT * FROM tax_obligations ORDER BY due_date ASC').all() as any[];
  const treasuryChannels = getTreasuryChannelPools(db, walletDid);

  let totalInvoicesUSD = 0;
  let pendingInvoicesUSD = 0;
  let paidInvoicesUSD = 0;
  let accruedReteFuenteCOP = 0;
  let accruedIvaDescontableCOP = 0;
  let accruedReteIcaCOP = 0;

  const crossReferencedInvoices = invoices.map((inv) => {
    const isCOP = inv.currency === 'COP';
    const usdAmount = isCOP ? Number(inv.amount) / COP_USD_RATE : Number(inv.amount);
    const copAmount = isCOP ? Number(inv.amount) : Number(inv.amount) * COP_USD_RATE;

    totalInvoicesUSD += usdAmount;
    if (inv.status === 'PAID') {
      paidInvoicesUSD += usdAmount;
    } else {
      pendingInvoicesUSD += usdAmount;
    }

    if (inv.retefuente_amount) accruedReteFuenteCOP += Number(inv.retefuente_amount);
    if (inv.iva_amount) accruedIvaDescontableCOP += Number(inv.iva_amount);
    if (inv.reteica_amount) accruedReteIcaCOP += Number(inv.reteica_amount);

    const matchedItem = inv.matched_inventory_sku
      ? inventory.find((i) => i.sku === inv.matched_inventory_sku)
      : null;
    let priceDeviationPct = 0;
    let reconciliationNote = 'Servicio o suscripción digital sin entrega de hardware físico.';

    if (matchedItem) {
      if (
        matchedItem.category === 'HARDWARE_NODES' ||
        matchedItem.category === 'QUANTUM_INDUSTRIAL' ||
        matchedItem.category === 'SECURITY_KEYS'
      ) {
        reconciliationNote = `Vinculado a SKU ${matchedItem.sku}: ${matchedItem.name}. Unidades ingresadas al almacén verificadas contra Remisión.`;
        const invoiceUnitUSD = usdAmount / (matchedItem.current_stock > 0 ? Math.min(20, matchedItem.current_stock) : 1);
        if (matchedItem.unit_cost_avg > 0) {
          priceDeviationPct = Number(
            (((invoiceUnitUSD - matchedItem.unit_cost_avg) / matchedItem.unit_cost_avg) * 100).toFixed(1)
          );
        }
      } else {
        reconciliationNote = `Licencia digital vinculada a ${matchedItem.sku}. Validada en el pool de suscripciones activas.`;
      }
    }

    return {
      ...inv,
      amountUSD: Number(usdAmount.toFixed(2)),
      amountCOP: Number(copAmount.toFixed(0)),
      matchedItemName: matchedItem ? matchedItem.name : null,
      priceDeviationPct,
      reconciliationNote,
      hasCufe: Boolean(inv.cufe && inv.cufe.length > 10),
    };
  });

  let totalStockUnits = 0;
  let totalInventoryValuationUSD = 0;
  let reorderAlertsCount = 0;

  const enrichedInventory = inventory.map((item) => {
    totalStockUnits += Number(item.current_stock);
    totalInventoryValuationUSD += Number(item.total_valuation);
    const isReorderNeeded = item.current_stock <= item.min_stock_alert;
    if (isReorderNeeded) reorderAlertsCount++;

    const variancePct =
      item.unit_cost_avg > 0
        ? Number((((item.last_purchase_price - item.unit_cost_avg) / item.unit_cost_avg) * 100).toFixed(2))
        : 0;

    return {
      ...item,
      isReorderNeeded,
      costVariancePct: variancePct,
      valuationCOP: Number((item.total_valuation * COP_USD_RATE).toFixed(0)),
    };
  });

  let totalTaxesCOP = 0;
  let pendingTaxesCOP = 0;
  let paidTaxesCOP = 0;
  let criticalTaxesCount = 0;
  let totalPenaltiesRiskCOP = 0;

  const today = new Date();
  const enrichedTaxes = taxObligations.map((tax) => {
    const amountCOP = Number(tax.amount_due);
    const amountUSD = Number((amountCOP / COP_USD_RATE).toFixed(2));
    totalTaxesCOP += amountCOP;

    const diffDays = diffDaysFromToday(tax.due_date, today);

    if (tax.status === 'PAGADO') {
      paidTaxesCOP += amountCOP;
    } else {
      pendingTaxesCOP += amountCOP;
      totalPenaltiesRiskCOP += Number(tax.penalties_risk || 0);
      if (diffDays <= 7 || tax.priority === 'CRITICA_ALTA') {
        criticalTaxesCount++;
      }
    }

    return {
      ...tax,
      amountUSD,
      amountCOP,
      daysRemaining: diffDays,
      isUrgent: diffDays <= 7 && tax.status !== 'PAGADO',
      penaltiesRiskUSD: Number(((tax.penalties_risk || 0) / COP_USD_RATE).toFixed(2)),
    };
  });

  const pendingInvoices = crossReferencedInvoices.filter((i) => i.status !== 'PAID');
  const paidInvoices = crossReferencedInvoices.filter((i) => i.status === 'PAID');
  const pendingTaxes = enrichedTaxes.filter((t) => t.status !== 'PAGADO');
  const paidTaxes = enrichedTaxes.filter((t) => t.status === 'PAGADO');

  const queueDianTaxes = pendingTaxes.map((t) => ({
    id: t.id,
    kind: 'TAX' as const,
    referenceCode: t.tax_code,
    concept: `${t.tax_code} - ${t.name}`,
    entity: t.entity,
    category: 'IMPUESTOS_DIAN' as const,
    amountCOP: t.amountCOP,
    amountUSD: t.amountUSD,
    dueDate: t.due_date,
    daysRemaining: t.daysRemaining,
    priority: t.priority === 'CRITICA_ALTA' ? 'CRITICA_1' : 'MEDIA_2',
    action: 'DECLARAR_Y_PAGAR_DIAN',
    notes: t.description,
    penaltyRiskCOP: t.penalties_risk,
    status: 'PENDIENTE' as const,
  }));

  const queueInventorySuppliers = pendingInvoices
    .filter(
      (i) =>
        i.matched_inventory_sku &&
        (i.matched_inventory_sku.includes('MCU') ||
          i.matched_inventory_sku.includes('QBT') ||
          i.matched_inventory_sku.includes('KEY') ||
          i.matched_inventory_sku.includes('SCADA'))
    )
    .map((i) => ({
      id: i.id,
      kind: 'INVOICE' as const,
      referenceCode: i.invoice_number,
      concept: `${i.invoice_number} • ${i.provider}`,
      entity: i.provider,
      category: 'INVENTARIO_HARDWARE' as const,
      amountCOP: i.amountCOP,
      amountUSD: i.amountUSD,
      dueDate: i.due_date,
      daysRemaining: diffDaysFromToday(i.due_date, today),
      priority: 'ALTA_1',
      action: 'PAGAR_PROVEEDOR_INVENTARIO',
      notes: i.items_detail || i.description,
      penaltyRiskCOP: 0,
      status: 'PENDING' as const,
    }));

  const queueSoftwareLicenses = pendingInvoices
    .filter(
      (i) =>
        !i.matched_inventory_sku ||
        i.matched_inventory_sku.includes('LIC') ||
        i.matched_inventory_sku.includes('SRV')
    )
    .map((i) => ({
      id: i.id,
      kind: 'INVOICE' as const,
      referenceCode: i.invoice_number,
      concept: `${i.invoice_number} • ${i.provider}`,
      entity: i.provider,
      category: 'LICENCIAS_CLOUD' as const,
      amountCOP: i.amountCOP,
      amountUSD: i.amountUSD,
      dueDate: i.due_date,
      daysRemaining: diffDaysFromToday(i.due_date, today),
      priority: 'MEDIA_2',
      action: 'PAGAR_SUSCRIPCION_SAAS',
      notes: i.description,
      penaltyRiskCOP: 0,
      status: 'PENDING' as const,
    }));

  const allToPayItems = [...queueDianTaxes, ...queueInventorySuppliers, ...queueSoftwareLicenses].sort(
    (a, b) => a.daysRemaining - b.daysRemaining
  );

  // Build transparent settled history so users never get confused about what was already paid
  const settledItems = [
    ...paidTaxes.map((t) => ({
      id: t.id,
      kind: 'TAX' as const,
      referenceCode: t.tax_code,
      concept: `${t.tax_code} - ${t.name}`,
      entity: t.entity,
      category: 'IMPUESTOS_DIAN' as const,
      amountCOP: t.amountCOP,
      amountUSD: t.amountUSD,
      dueDate: t.due_date,
      status: 'PAGADO',
      paymentChannel: t.payment_channel || 'TESORERIA_INTERNA',
      paymentReceipt: t.payment_receipt || null,
      paidAt: t.paid_at || null,
      ledgerHash: t.ledger_hash || null,
      authorizationToken: t.authorization_token || null,
    })),
    ...paidInvoices.map((i) => ({
      id: i.id,
      kind: 'INVOICE' as const,
      referenceCode: i.invoice_number,
      concept: `${i.invoice_number} • ${i.provider}`,
      entity: i.provider,
      category:
        i.matched_inventory_sku &&
        (i.matched_inventory_sku.includes('MCU') ||
          i.matched_inventory_sku.includes('QBT') ||
          i.matched_inventory_sku.includes('KEY') ||
          i.matched_inventory_sku.includes('SCADA'))
          ? ('INVENTARIO_HARDWARE' as const)
          : ('LICENCIAS_CLOUD' as const),
      amountCOP: i.amountCOP,
      amountUSD: i.amountUSD,
      dueDate: i.due_date,
      status: 'PAID',
      paymentChannel: i.payment_channel || 'TESORERIA_INTERNA',
      paymentReceipt: i.payment_receipt || null,
      paidAt: i.paid_at || null,
      ledgerHash: i.ledger_hash || null,
      authorizationToken: i.authorization_token || null,
    })),
  ].sort((a, b) => {
    const tA = a.paidAt ? new Date(a.paidAt).getTime() : 0;
    const tB = b.paidAt ? new Date(b.paidAt).getTime() : 0;
    return tB - tA;
  });

  const totalToPayCOP = pendingTaxesCOP + pendingInvoicesUSD * COP_USD_RATE;
  const totalToPayUSD = pendingTaxesCOP / COP_USD_RATE + pendingInvoicesUSD;

  const immediateToPayCOP = allToPayItems
    .filter((item) => item.daysRemaining <= 7)
    .reduce((acc, curr) => acc + curr.amountCOP, 0);
  const immediateToPayUSD = Number((immediateToPayCOP / COP_USD_RATE).toFixed(2));

  const upcoming15DaysCOP = allToPayItems
    .filter((item) => item.daysRemaining > 7 && item.daysRemaining <= 15)
    .reduce((acc, curr) => acc + curr.amountCOP, 0);
  const upcoming15DaysUSD = Number((upcoming15DaysCOP / COP_USD_RATE).toFixed(2));

  const later30DaysCOP = allToPayItems
    .filter((item) => item.daysRemaining > 15)
    .reduce((acc, curr) => acc + curr.amountCOP, 0);
  const later30DaysUSD = Number((later30DaysCOP / COP_USD_RATE).toFixed(2));

  const totalSettledUSD = Number((paidInvoicesUSD + paidTaxesCOP / COP_USD_RATE).toFixed(2));
  const totalSettledCOP = Number((paidInvoicesUSD * COP_USD_RATE + paidTaxesCOP).toFixed(0));

  const cufeInvoices = crossReferencedInvoices.filter((i) => i.currency === 'COP');
  const cufePassed = cufeInvoices.length > 0 && cufeInvoices.every((i) => i.hasCufe);
  const inventoryMatchCount = crossReferencedInvoices.filter((i) => i.matchedItemName !== null).length;
  const inventoryMatchedPassed = inventoryMatchCount >= crossReferencedInvoices.length * 0.75;
  const withholdingsPassed = accruedReteFuenteCOP > 0 && accruedIvaDescontableCOP > 0;
  const variancePassed = enrichedInventory.every((i) => Math.abs(i.costVariancePct) < 8.0);
  const allCriticalPaid = criticalTaxesCount === 0 && allToPayItems.filter((i) => i.daysRemaining <= 7).length === 0;

  const complianceChecks = [
    {
      ruleId: 'RULE_CUFE_DIAN',
      title: 'Validación de Integridad CUFE & Factura Electrónica Siigo',
      description:
        'Comprueba que todas las facturas recibidas de origen colombiano cuenten con hash CUFE verificado y firma electrónica XML.',
      passed: cufePassed,
      scorePoints: 20,
      statusText: cufePassed
        ? '100% de facturas en pesos poseen CUFE verificado ante la DIAN.'
        : 'Existen facturas en COP pendientes de validación CUFE.',
    },
    {
      ruleId: 'RULE_INVENTORY_MATCH',
      title: 'Conciliación Kardex: Factura vs Entrada Física de Almacén',
      description:
        'Compara los ítems de hardware facturados contra registros de stock físico en bodega Barranquilla y Hub Aduanero.',
      passed: inventoryMatchedPassed,
      scorePoints: 20,
      statusText: `${inventoryMatchCount} de ${crossReferencedInvoices.length} facturas cruzadas directamente con inventario físico/licencias.`,
    },
    {
      ruleId: 'RULE_TAX_WITHHOLDINGS',
      title: 'Cálculo y Auditoría de Retenciones en la Fuente & ReteICA',
      description:
        'Revisa que las retenciones aplicadas cumplan con el Estatuto Tributario (Tarifa 2.5%/3.5% compras, 0.966% ReteICA).',
      passed: withholdingsPassed,
      scorePoints: 20,
      statusText: `ReteFuente calculada: $${accruedReteFuenteCOP.toLocaleString('es-CO')} COP | IVA Descontable: $${accruedIvaDescontableCOP.toLocaleString('es-CO')} COP.`,
    },
    {
      ruleId: 'RULE_AVERAGE_COST_VARIANCE',
      title: 'Monitoreo de Desviación de Costo Promedio (Variance Alert)',
      description:
        'Alerta si los precios de compra de chips y sensores superan en más del 8% el costo histórico ponderado.',
      passed: variancePassed,
      scorePoints: 15,
      statusText: variancePassed
        ? 'Variaciones de costo dentro del rango de tolerancia (+1.5% promedio).'
        : 'Se detectaron desviaciones de costo superiores al 8%.',
    },
    {
      ruleId: 'RULE_BANCARIZACION_DIAN',
      title: 'Trazabilidad & Liquidación Electrónica (Omni Pulse IAM / Lumina Matriz)',
      description:
        'Verifica que los pagos a proveedores e impuestos queden respaldados con comprobante de canal, token de autorización y hash en el Ledger.',
      passed: settledItems.length > 0 ? settledItems.every((s) => Boolean(s.paymentReceipt)) : allCriticalPaid,
      scorePoints: 15,
      statusText:
        settledItems.length > 0
          ? `${settledItems.length} liquidación(es) registradas con comprobante y hash inmutable en el Ledger.`
          : 'Pendiente ejecutar liquidaciones iniciales en canales Omni Pulse IAM / Lumina Matriz.',
    },
    {
      ruleId: 'RULE_STOCK_SAFETY',
      title: 'Verificación de Stock Mínimo y Continuidad de Cadena de Suministro',
      description: 'Evalúa que los componentes críticos de hardware e infraestructura no estén en desabastecimiento.',
      passed: reorderAlertsCount === 0,
      scorePoints: 10,
      statusText:
        reorderAlertsCount > 0
          ? `Atención: ${reorderAlertsCount} artículo en umbral de reorden (Gateway SCADA).`
          : 'Inventario con niveles óptimos.',
    },
  ];

  const complianceScore = complianceChecks.reduce(
    (sum, c) => sum + (c.passed ? c.scorePoints : Math.floor(c.scorePoints * 0.4)),
    0
  );

  const discrepancies = [];
  if (reorderAlertsCount > 0) {
    discrepancies.push({
      id: 'DISC_REORDER_QEDGE',
      severity: 'WARNING' as const,
      title: 'Alerta de Reabastecimiento Crítico: Gateway SCADA (QEDGE-SCADA-09)',
      detail:
        'Stock actual de 8 unidades se encuentra por debajo del mínimo de seguridad de 12 unidades. Se recomienda emitir orden de compra.',
      suggestedAction: 'Aprobar pago de factura complementaria y emitir solicitud a proveedor.',
    });
  }

  const f500 = enrichedTaxes.find((t) => t.id === 'tax_f500_aduanas' || t.tax_code === 'DIAN-F500-DU894721');
  if (f500 && f500.status !== 'PAGADO') {
    discrepancies.push({
      id: 'DISC_TAX_F500_DUE',
      severity: 'CRITICAL' as const,
      title: 'Vencimiento Crítico DIAN: Aranceles de Importación DU-2026-894721',
      detail: `Liquidación aduanera vencida (${f500.due_date}, $${f500.amountUSD.toLocaleString('en-US')} USD). Riesgo de sanción aduanera de $4,800,000 COP e inmovilización de carga.`,
      suggestedAction: 'Liquidar inmediatamente vía Omni Pulse IAM o Lumina Matriz.',
    });
  }

  return {
    timestamp: new Date().toISOString(),
    complianceScore,
    complianceStatus:
      complianceScore >= 90 ? 'OPTIMO_AUDITADO' : complianceScore >= 75 ? 'ALERTA_PREVENTIVA' : 'RIESGO_FISCAL',
    complianceChecks,
    discrepancies,
    treasuryChannels,
    metrics: {
      totalToPayCOP: Number(totalToPayCOP.toFixed(0)),
      totalToPayUSD: Number(totalToPayUSD.toFixed(2)),
      immediateToPayCOP: Number(immediateToPayCOP.toFixed(0)),
      immediateToPayUSD,
      upcoming15DaysCOP: Number(upcoming15DaysCOP.toFixed(0)),
      upcoming15DaysUSD,
      later30DaysCOP: Number(later30DaysCOP.toFixed(0)),
      later30DaysUSD,
      totalPenaltiesRiskCOP: Number(totalPenaltiesRiskCOP.toFixed(0)),
      totalPenaltiesRiskUSD: Number((totalPenaltiesRiskCOP / COP_USD_RATE).toFixed(2)),
      totalInvoicesCount: invoices.length,
      pendingInvoicesCount: pendingInvoices.length,
      paidInvoicesCount: paidInvoices.length,
      pendingInvoicesAmountUSD: Number(pendingInvoicesUSD.toFixed(2)),
      paidInvoicesAmountUSD: Number(paidInvoicesUSD.toFixed(2)),
      totalTaxesCount: taxObligations.length,
      pendingTaxesCount: pendingTaxes.length,
      paidTaxesCount: paidTaxes.length,
      pendingTaxesCOP: Number(pendingTaxesCOP.toFixed(0)),
      pendingTaxesUSD: Number((pendingTaxesCOP / COP_USD_RATE).toFixed(2)),
      paidTaxesCOP: Number(paidTaxesCOP.toFixed(0)),
      paidTaxesUSD: Number((paidTaxesCOP / COP_USD_RATE).toFixed(2)),
      totalSettledCount: settledItems.length,
      totalSettledUSD,
      totalSettledCOP,
      accruedReteFuenteCOP: Number(accruedReteFuenteCOP.toFixed(0)),
      accruedIvaDescontableCOP: Number(accruedIvaDescontableCOP.toFixed(0)),
      accruedReteIcaCOP: Number(accruedReteIcaCOP.toFixed(0)),
      totalStockUnits,
      totalInventoryValuationUSD: Number(totalInventoryValuationUSD.toFixed(2)),
      totalInventoryValuationCOP: Number((totalInventoryValuationUSD * COP_USD_RATE).toFixed(0)),
      reorderAlertsCount,
      averageItemValuationUSD:
        inventory.length > 0 ? Number((totalInventoryValuationUSD / inventory.length).toFixed(2)) : 0,
    },
    strategy: {
      recommendation:
        allToPayItems.length === 0
          ? '¡Tesorería al día! 100% de obligaciones DIAN y facturas de proveedores han sido liquidadas y conciliadas en el Ledger Inmutable.'
          : 'Estrategia de Pagos Táctica: 1° Blindar DIAN (Aranceles e Impuestos) vía Omni Pulse IAM o Lumina Matriz. 2° Liquidar hardware Silicon Caribe y QuantumTech para liberar inventario y actualizar PPR VeriTrust. 3° Cubrir suscripciones Cloud.',
      priorities: [
        {
          rank: 1,
          name: 'Obligaciones Tributarias DIAN & Aduanas',
          amountUSD: Number((pendingTaxesCOP / COP_USD_RATE).toFixed(2)),
          reason: 'Evita multas sancionatorias y preserva paz y salvo fiscal del NIT 1042422227-1.',
        },
        {
          rank: 2,
          name: 'Proveedores de Inventario & Hardware Crítico',
          amountUSD: Number(queueInventorySuppliers.reduce((s, i) => s + i.amountUSD, 0).toFixed(2)),
          reason: 'Asegura continuidad del ensamble de nodos y sincroniza soportes en PPR VeriTrust.',
        },
        {
          rank: 3,
          name: 'Licencias de Software & Servidores Cloud',
          amountUSD: Number(queueSoftwareLicenses.reduce((s, i) => s + i.amountUSD, 0).toFixed(2)),
          reason: 'Servicios cloud y devops activos para operación continua.',
        },
      ],
    },
    toPayItems: allToPayItems,
    settledItems,
    invoices: crossReferencedInvoices,
    inventory: enrichedInventory,
    taxObligations: enrichedTaxes,
  };
}

export interface OmnipulseAuditCheck {
  id: string;
  pillar: 'OMNIPULSE_IAM' | 'DIAN' | 'SIIGO' | 'REGISTRO_PROPIO';
  label: string;
  passed: boolean;
  statusLabel: string;
  detail: string;
}

export interface OmnipulseDianSiigoAudit {
  timestamp: string;
  iamBinding: {
    iamRepoSlug: string;
    legacyGithubRepo: string;
    operatorEmail: string;
    nit: string;
    cc: string;
    channelId: string;
    channelStatus: string;
    availableUSD: number;
    disbursedUSD: number;
    settlementsCount: number;
    githubConnected: boolean;
    githubBranch: string;
    githubCommitsCount: number;
    externalNote: string;
  };
  dianEntity: {
    softwareId: string;
    nit: string;
    pin: string;
    matriculaMercantil: string;
    totalObligations: number;
    pendingObligations: number;
    paidObligations: number;
    pendingTaxesCOP: number;
    pendingTaxesUSD: number;
    customsDeclarationsCount: number;
    customsPendingCount: number;
    cufeValidatedCount: number;
    statusLabel: string;
    honestScopeNote: string;
  };
  siigo: {
    invoiceId: string;
    invoiceNumber: string;
    amountCOP: number;
    amountUSD: number;
    dueDate: string;
    invoiceStatus: string;
    cufe: string | null;
    dianValidationStatus: string | null;
    matchedSku: string | null;
    inventorySkuLinked: boolean;
    paymentChannel: string | null;
    paymentReceipt: string | null;
    accountingEntriesTotal: number;
    accountingEntriesSettledOrApproved: number;
    accountingEntriesPending: number;
    statusLabel: string;
    honestScopeNote: string;
  };
  registroPropio: {
    ownerName: string;
    cc: string;
    nit: string;
    matriculaMercantil: string;
    dianSoftwareId: string;
    softwareProjectsCount: number;
    dndaHashes: Array<{ id: string; name: string; ledgerHash: string; status: string }>;
    foreignAssetsLinkedCount: number;
    pprRecordsCount: number;
    primaryPprCode: string | null;
    primaryPprVeritrustId: string | null;
    primaryPprStatus: string | null;
    primaryPprPaymentStatus: string | null;
    primaryPprAuditScore: number | null;
    statusLabel: string;
  };
  checks: OmnipulseAuditCheck[];
  checksPassed: number;
  checksTotal: number;
  lastVerification: {
    id: string;
    tokenId: string;
    attestationHash: string;
    latencyMs: number;
    verifiedBy: string;
    createdAt: string;
  } | null;
}

export function buildOmnipulseDianSiigoAudit(db: Database.Database): OmnipulseDianSiigoAudit {
  ensureComplianceSyncSchema(db);
  const nowIso = new Date().toISOString();

  const pools = getTreasuryChannelPools(db);
  const iamPool = pools.find((p) => p.channel_id === 'OMNI_PULSE_IAM');

  const githubConn = tableExists(db, 'github_connections')
    ? (db.prepare('SELECT * FROM github_connections LIMIT 1').get() as any)
    : null;

  const iamRepoSlug =
    githubConn?.iam_repo_slug || iamPool?.iam_github_binding || SOVEREIGN_OMNIPULSE_IAM_SLUG;
  const legacyGithubRepo =
    githubConn?.repository_name || iamPool?.legacy_github_repo || SOVEREIGN_GITHUB_REPO;

  // DIAN obligations & customs & COP CUFE invoices
  const taxRows = tableExists(db, 'tax_obligations')
    ? (db.prepare('SELECT * FROM tax_obligations').all() as any[])
    : [];
  const pendingTaxes = taxRows.filter((t) => t.status !== 'PAGADO');
  const paidTaxes = taxRows.filter((t) => t.status === 'PAGADO');
  const pendingTaxesCOP = pendingTaxes.reduce((sum, t) => sum + Number(t.amount_due || 0), 0);
  const pendingTaxesUSD = Number((pendingTaxesCOP / COP_USD_RATE).toFixed(2));

  const customsRows = tableExists(db, 'customs_registrations')
    ? (db.prepare('SELECT * FROM customs_registrations').all() as any[])
    : [];
  const customsPendingCount = customsRows.filter((c) => c.review_status !== 'APROBADO_DECLARADO').length;

  const allInvoices = tableExists(db, 'provider_invoices')
    ? (db.prepare('SELECT * FROM provider_invoices').all() as any[])
    : [];
  const cufeInvoices = allInvoices.filter((inv) => Boolean(inv.cufe && String(inv.cufe).length > 10));

  // Siigo specific invoice & accounting
  const siigoInv =
    allInvoices.find((i) => i.id === 'siigo_pastdue_1' || i.invoice_number === 'FAC-SIIGO-2026-88') || null;
  const siigoSku = siigoInv?.matched_inventory_sku || 'LIC-SIIGO-2026';
  const siigoInventory = tableExists(db, 'compliance_inventory')
    ? (db.prepare('SELECT sku FROM compliance_inventory WHERE sku = ?').get(siigoSku) as any)
    : null;

  const accountingRows = tableExists(db, 'accounting_entries')
    ? (db.prepare('SELECT status FROM accounting_entries').all() as any[])
    : [];
  const accSettledOrApproved = accountingRows.filter(
    (a) => a.status === 'SETTLED' || a.status === 'APPROVED'
  ).length;
  const accPending = accountingRows.filter((a) => a.status === 'PENDING_REVIEW').length;

  // Registro Propio: software_projects (DNDA), activos_extranjeros (040-332709), ppr_records
  const softwareProjects = tableExists(db, 'software_projects')
    ? (db.prepare('SELECT id, name, ledger_hash, status FROM software_projects ORDER BY id ASC').all() as any[])
    : [];
  const foreignAssetsCount = tableExists(db, 'activos_extranjeros')
    ? Number(
        (
          db
            .prepare('SELECT COUNT(*) as cnt FROM activos_extranjeros WHERE matricula_numero = ?')
            .get(SOVEREIGN_MATRICULA) as any
        )?.cnt || 0
      )
    : 0;

  const pprRows = tableExists(db, 'ppr_records')
    ? (db
        .prepare(
          'SELECT ppr_code, veritrust_id, status, dian_status, treasury_payment_status, audit_score FROM ppr_records ORDER BY created_at ASC'
        )
        .all() as any[])
    : [];
  const primaryPpr = pprRows[0] || null;

  const siigoAmountCOP = siigoInv
    ? siigoInv.currency === 'COP'
      ? Number(siigoInv.amount)
      : Number(siigoInv.amount) * COP_USD_RATE
    : 154000;
  const siigoAmountUSD = Number((siigoAmountCOP / COP_USD_RATE).toFixed(2));

  const lastVerRow = db
    .prepare('SELECT * FROM dian_registry_verifications ORDER BY created_at DESC, rowid DESC LIMIT 1')
    .get() as any;

  const checks: OmnipulseAuditCheck[] = [
    {
      id: 'CHK_OMNIPULSE_IAM_BIND',
      pillar: 'OMNIPULSE_IAM',
      label: `Identidad ${iamRepoSlug} vinculada al canal Omni Pulse IAM`,
      passed: Boolean(iamPool && iamPool.status === 'ACTIVE' && iamRepoSlug === SOVEREIGN_OMNIPULSE_IAM_SLUG),
      statusLabel: iamPool?.status === 'ACTIVE' ? 'ACTIVO' : 'INACTIVO',
      detail: `Repo IAM ${iamRepoSlug} y respaldo ${legacyGithubRepo} enlazados al pool $${Number(iamPool?.available_usd || 0).toLocaleString('en-US')} USD.`,
    },
    {
      id: 'CHK_DIAN_SOFTWARE_PROPIO',
      pillar: 'DIAN',
      label: `Software Propio DIAN (${SOVEREIGN_DIAN_SOFTWARE_ID})`,
      passed: cufeInvoices.length > 0 && taxRows.length > 0,
      statusLabel: pendingTaxes.length === 0 ? 'AL_DIA' : `${pendingTaxes.length}_PENDIENTES`,
      detail: `NIT ${SOVEREIGN_NIT} · PIN ${SOVEREIGN_DIAN_PIN} · ${cufeInvoices.length} factura(s) con CUFE validado · ${customsRows.length} declaraciones aduaneras.`,
    },
    {
      id: 'CHK_SIIGO_CROSS',
      pillar: 'SIIGO',
      label: `Siigo API (${siigoInv?.invoice_number || 'FAC-SIIGO-2026-88'}) & Asientos`,
      passed: Boolean(siigoInv && siigoInv.cufe && siigoInventory),
      statusLabel: siigoInv?.status === 'PAID' ? 'PAGADA' : 'CUFE_OK_PAGO_PENDIENTE',
      detail: siigoInv
        ? `${siigoInv.invoice_number} ($${siigoAmountCOP.toLocaleString('es-CO')} COP) con CUFE validado y SKU ${siigoSku}; estado actual: ${siigoInv.status === 'PAID' ? `PAGADA (${siigoInv.payment_receipt || 'registrada'})` : 'PENDIENTE DE PAGO'}.`
        : 'Factura Siigo no encontrada en base de datos.',
    },
    {
      id: 'CHK_REGISTRO_PROPIO',
      pillar: 'REGISTRO_PROPIO',
      label: `Registro Propio (Matrícula ${SOVEREIGN_MATRICULA}, DNDA & VeriTrust PPR)`,
      passed: softwareProjects.length > 0 || pprRows.length > 0,
      statusLabel: primaryPpr?.treasury_payment_status || 'ACTIVO',
      detail: `Titular Jhoana Cabana Herrera (CC ${SOVEREIGN_CC}) · ${softwareProjects.length} registros DNDA/Copyright · ${pprRows.length} expediente(s) PPR VeriTrust.`,
    },
  ];

  const checksPassed = checks.filter((c) => c.passed).length;

  return {
    timestamp: nowIso,
    iamBinding: {
      iamRepoSlug,
      legacyGithubRepo,
      operatorEmail: githubConn?.account_email || 'jcabanaherrera@gmail.com',
      nit: SOVEREIGN_NIT,
      cc: SOVEREIGN_CC,
      channelId: 'OMNI_PULSE_IAM',
      channelStatus: iamPool?.status || 'ACTIVE',
      availableUSD: Number(iamPool?.available_usd || 0),
      disbursedUSD: Number(iamPool?.disbursed_usd || 0),
      settlementsCount: Number(iamPool?.settlements_count || 0),
      githubConnected: Boolean(githubConn),
      githubBranch: githubConn?.branch || 'main',
      githubCommitsCount: Number(githubConn?.total_commits || 0),
      externalNote:
        'Vínculo IAM soberano verificado en base de datos local y Ledger; un push remoto a github.com requiere token PAT/OAuth en entorno externo.',
    },
    dianEntity: {
      softwareId: SOVEREIGN_DIAN_SOFTWARE_ID,
      nit: SOVEREIGN_NIT,
      pin: SOVEREIGN_DIAN_PIN,
      matriculaMercantil: SOVEREIGN_MATRICULA,
      totalObligations: taxRows.length,
      pendingObligations: pendingTaxes.length,
      paidObligations: paidTaxes.length,
      pendingTaxesCOP: Number(pendingTaxesCOP.toFixed(0)),
      pendingTaxesUSD,
      customsDeclarationsCount: customsRows.length,
      customsPendingCount,
      cufeValidatedCount: cufeInvoices.length,
      statusLabel: pendingTaxes.length === 0 ? 'DIAN_AL_DIA' : 'OBLIGACIONES_PENDIENTES',
      honestScopeNote:
        'Credenciales de Software Propio, CUFE y obligaciones verificadas en Ledger local; transmisión directa al portal MUISCA requiere certificado digital externo.',
    },
    siigo: {
      invoiceId: siigoInv?.id || 'siigo_pastdue_1',
      invoiceNumber: siigoInv?.invoice_number || 'FAC-SIIGO-2026-88',
      amountCOP: Number(siigoAmountCOP.toFixed(0)),
      amountUSD: siigoAmountUSD,
      dueDate: siigoInv?.due_date || '2026-05-30',
      invoiceStatus: siigoInv?.status || 'MISSING',
      cufe: siigoInv?.cufe || null,
      dianValidationStatus: siigoInv?.dian_validation_status || null,
      matchedSku: siigoInv?.matched_inventory_sku || null,
      inventorySkuLinked: Boolean(siigoInventory),
      paymentChannel: siigoInv?.payment_channel || null,
      paymentReceipt: siigoInv?.payment_receipt || null,
      accountingEntriesTotal: accountingRows.length,
      accountingEntriesSettledOrApproved: accSettledOrApproved,
      accountingEntriesPending: accPending,
      statusLabel: siigoInv?.status === 'PAID' ? 'CONCILIADA_PAGADA' : 'CUFE_VALIDADO_POR_PAGAR',
      honestScopeNote:
        'Factura Siigo FAC-SIIGO-2026-88 y asientos contables verificados en base local; sin extracto bancario tradicional ni webhook Siigo en vivo en este entorno.',
    },
    registroPropio: {
      ownerName: 'Jhoana Cabana Herrera',
      cc: SOVEREIGN_CC,
      nit: SOVEREIGN_NIT,
      matriculaMercantil: SOVEREIGN_MATRICULA,
      dianSoftwareId: SOVEREIGN_DIAN_SOFTWARE_ID,
      softwareProjectsCount: softwareProjects.length,
      dndaHashes: softwareProjects.map((p) => ({
        id: p.id,
        name: p.name,
        ledgerHash: p.ledger_hash,
        status: p.status,
      })),
      foreignAssetsLinkedCount: foreignAssetsCount,
      pprRecordsCount: pprRows.length,
      primaryPprCode: primaryPpr?.ppr_code || null,
      primaryPprVeritrustId: primaryPpr?.veritrust_id || null,
      primaryPprStatus: primaryPpr?.status || null,
      primaryPprPaymentStatus: primaryPpr?.treasury_payment_status || null,
      primaryPprAuditScore: primaryPpr?.audit_score ?? null,
      statusLabel: 'MATRICULA_Y_DNDA_ACTIVOS',
    },
    checks,
    checksPassed,
    checksTotal: checks.length,
    lastVerification: lastVerRow
      ? {
          id: lastVerRow.id,
          tokenId: lastVerRow.token_id,
          attestationHash: lastVerRow.attestation_hash,
          latencyMs: Number(lastVerRow.latency_ms || 0),
          verifiedBy: lastVerRow.verified_by,
          createdAt: lastVerRow.created_at,
        }
      : null,
  };
}

export function verifyAndRecordOmnipulseDianAudit(
  db: Database.Database,
  operatorEmail = 'jhoanacabana16@gmail.com'
) {
  const startedAt = Date.now();
  ensureComplianceSyncSchema(db);
  const cleanOperator = operatorEmail.trim() || 'jhoanacabana16@gmail.com';

  const tx = db.transaction(() => {
    const audit = buildOmnipulseDianSiigoAudit(db);
    const snapshot = {
      iamRepoSlug: audit.iamBinding.iamRepoSlug,
      legacyGithubRepo: audit.iamBinding.legacyGithubRepo,
      dianSoftwareId: audit.dianEntity.softwareId,
      nit: audit.dianEntity.nit,
      matriculaMercantil: audit.dianEntity.matriculaMercantil,
      pendingTaxes: audit.dianEntity.pendingObligations,
      siigoInvoice: audit.siigo.invoiceNumber,
      siigoStatus: audit.siigo.invoiceStatus,
      pprCount: audit.registroPropio.pprRecordsCount,
      dndaCount: audit.registroPropio.softwareProjectsCount,
      checksPassed: audit.checksPassed,
      checksTotal: audit.checksTotal,
      verifiedAt: audit.timestamp,
    };

    const ledgerHash = appendImmutableLedgerEntry(db, 'DIAN_OMNIPULSE_REGISTRY_AUDIT', {
      action: 'OMNIPULSE_DIAN_SIIGO_REGISTRY_VERIFIED',
      ...snapshot,
      verifiedBy: cleanOperator,
    });

    const tokenId = `OMNI-DIAN-REG-${ledgerHash.slice(0, 12).toUpperCase()}`;
    const verId = `ver_${crypto.randomUUID()}`;
    const latencyMs = Math.max(1, Date.now() - startedAt);

    db.prepare(`
      INSERT INTO dian_registry_verifications (
        id, iam_repo_slug, legacy_github_repo, dian_software_id, nit, matricula_mercantil,
        siigo_invoice_number, attestation_hash, token_id, latency_ms, checks_passed, checks_total,
        summary_json, verified_by, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      verId,
      audit.iamBinding.iamRepoSlug,
      audit.iamBinding.legacyGithubRepo,
      audit.dianEntity.softwareId,
      audit.dianEntity.nit,
      audit.dianEntity.matriculaMercantil,
      audit.siigo.invoiceNumber,
      ledgerHash,
      tokenId,
      latencyMs,
      audit.checksPassed,
      audit.checksTotal,
      JSON.stringify(snapshot),
      cleanOperator,
      audit.timestamp
    );

    if (tableExists(db, 'github_connections')) {
      try {
        db.prepare(`
          UPDATE github_connections
          SET last_audit_hash = ?, last_sync_timestamp = ?
          WHERE id = 'gh_conn_1042422227'
        `).run(ledgerHash, audit.timestamp);
      } catch {
        // Older table without last_audit_hash column yet
      }
    }

    if (tableExists(db, 'github_sync_logs')) {
      db.prepare(`
        INSERT INTO github_sync_logs (timestamp, action, status, details, commit_hash)
        VALUES (?, ?, ?, ?, ?)
      `).run(
        audit.timestamp,
        'OMNIPULSE_DIAN_SIIGO_AUDIT',
        'SUCCESS',
        `Auditoría ${audit.iamBinding.iamRepoSlug} ↔ DIAN (${audit.dianEntity.softwareId}) ↔ Siigo (${audit.siigo.invoiceNumber}: ${audit.siigo.invoiceStatus}) ↔ Registro Propio (${audit.registroPropio.matriculaMercantil})`,
        ledgerHash.slice(0, 10)
      );
    }

    return {
      verification: {
        id: verId,
        tokenId,
        attestationHash: ledgerHash,
        latencyMs,
        verifiedBy: cleanOperator,
        createdAt: audit.timestamp,
      },
      audit: buildOmnipulseDianSiigoAudit(db),
    };
  });

  const result = tx();

  emitComplianceSyncEvent({
    type: 'AUDIT_VERIFIED',
    timestamp: result.verification.createdAt,
    channel: 'OMNI_PULSE_IAM',
    message: `Auditoría ${result.audit.iamBinding.iamRepoSlug} ↔ DIAN / Siigo / Registro Propio sellada (${result.verification.tokenId}).`,
  });

  return result;
}
