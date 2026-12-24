import { describe, it, expect, beforeEach } from 'vitest';
import Database from 'better-sqlite3';
import crypto from 'crypto';
import {
  anchorBridgeSnapshotToLedger,
  auditSoliditySource,
  buildChainAndBridgeArchitecture,
  buildZeroTrustOverview,
  inspectDiskAndDatabaseState,
  inspectLedgerBlockchain,
} from '../src/server/zeroTrustAuditEngine';

function computeHash(id: number, timestamp: string, type: string, data: string, prevHash: string | null) {
  return crypto
    .createHash('sha256')
    .update(`${id}${timestamp}${type}${data}${prevHash}`)
    .digest('hex');
}

function createChainedDb() {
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

  const insert = (ts: string, type: string, payload: object, prevHash: string) => {
    const data = JSON.stringify(payload);
    const info = db
      .prepare('INSERT INTO ledger (timestamp, type, data, prev_hash, hash) VALUES (?, ?, ?, ?, ?)')
      .run(ts, type, data, prevHash, 'TEMP');
    const id = Number(info.lastInsertRowid);
    const hash = computeHash(id, ts, type, data, prevHash);
    db.prepare('UPDATE ledger SET hash = ? WHERE id = ?').run(hash, id);
    return hash;
  };

  const h1 = insert('2026-12-23 10:00:00', 'GENESIS', { ok: true }, '0');
  insert('2026-12-23 10:05:00', 'DIAN_LEDGER_EXPORT', { count: 3 }, h1);
  return db;
}

describe('Zero-Trust Blockchain, Solidity & Disk Audit Engine', () => {
  let db: Database.Database;

  beforeEach(() => {
    db = createChainedDb();
  });

  it('verifies intact SHA-256 ledger chain and detects tampered blocks immediately', () => {
    const intact = inspectLedgerBlockchain(db);
    expect(intact.totalBlocks).toBe(2);
    expect(intact.validBlocks).toBe(2);
    expect(intact.chainIntact).toBe(true);

    // Tamper block #1 data silently
    db.prepare("UPDATE ledger SET data = ? WHERE id = 1").run('{"ok":false}');
    const tampered = inspectLedgerBlockchain(db);
    expect(tampered.chainIntact).toBe(false);
    expect(tampered.brokenBlocks).toBe(1);
  });

  it('detects common high-risk Solidity (.sol) vulnerabilities and standards', () => {
    const risky = `// SPDX-License-Identifier: MIT
pragma solidity ^0.7.6;
contract UnsafeRwa {
  function pay(address payable to) external {
    require(tx.origin == msg.sender);
    to.call{value: 1 ether}("");
    to.delegatecall("");
    selfdestruct(to);
  }
}`;
    const report = auditSoliditySource(risky, 'UnsafeRwa.sol');
    const codes = report.findings.map((f) => f.code);
    expect(codes).toContain('SOL_OLD_COMPILER');
    expect(codes).toContain('SOL_TX_ORIGIN');
    expect(codes).toContain('SOL_REENTRANCY_RISK');
    expect(codes).toContain('SOL_DELEGATECALL');
    expect(codes).toContain('SOL_SELFDESTRUCT');
    expect(report.score).toBe(0);
  });

  it('reports disk state, sqlite quick_check, and internal vs external validators honestly', async () => {
    const disk = inspectDiskAndDatabaseState(db);
    expect(disk.sqlite.quickCheck).toBe('ok');
    expect(disk.sqlite.persistsToDisk).toBe(true);

    const overview = await buildZeroTrustOverview(db, { skipNetworkProbe: true });
    expect(overview.validators.some((v) => v.scope === 'INTERNAL' && v.id === 'int_ledger_sha256')).toBe(true);
    expect(overview.validators.some((v) => v.scope === 'EXTERNAL' && v.id === 'ext_dian_portal')).toBe(true);
    expect(overview.configAudit.comparisons.some((c) => c.realityStatus === 'CONFLICTO_DISCO')).toBe(true);
    expect(overview.architecture.comparisonMatrix.length).toBeGreaterThanOrEqual(5);
  });

  it('distinguishes demo FinOps hashes and anchors a valid BRIDGE_CHECKPOINT block into ledger', () => {
    db.exec(`
      CREATE TABLE finops_bridge_operations (
        id TEXT PRIMARY KEY,
        solana_tx_hash TEXT,
        internal_hash TEXT
      );
      INSERT INTO finops_bridge_operations (id, solana_tx_hash, internal_hash)
      VALUES ('op_1', '5xKm93...SolanaMainnet', '0xint_demo');
    `);

    const before = buildChainAndBridgeArchitecture(db);
    expect(before.finopsDemoHashCount).toBe(1);
    expect(before.bridgeCheckpointCount).toBe(0);
    expect(before.bridgeLinks.some((l) => l.status === 'DESCONECTADO_DEMO')).toBe(true);

    const checkpoint = anchorBridgeSnapshotToLedger(db);
    expect(checkpoint.type).toBe('BRIDGE_CHECKPOINT');
    expect(checkpoint.hash).toMatch(/^[a-f0-9]{64}$/);

    const chainAfter = inspectLedgerBlockchain(db);
    expect(chainAfter.totalBlocks).toBe(3);
    expect(chainAfter.chainIntact).toBe(true);

    const after = buildChainAndBridgeArchitecture(db);
    expect(after.bridgeCheckpointCount).toBe(1);
    expect(after.bridgeLinks.find((l) => l.id === 'link_bridges_ledger')?.status).toBe('CONECTADO_REAL');
  });
});
