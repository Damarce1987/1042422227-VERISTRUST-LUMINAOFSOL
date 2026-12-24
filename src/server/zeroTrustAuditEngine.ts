import Database from 'better-sqlite3';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { buildDianLedgerExportPayload, renderDianLedgerXml } from './dianLedgerExportEngine';
import { validateDianXml } from '../lib/dianXmlValidator';

export interface VerifiedLedgerBlock {
  id: number;
  timestamp: string;
  type: string;
  prevHash: string | null;
  storedHash: string;
  recomputedHash: string;
  prevLinkOk: boolean;
  hashOk: boolean;
  blockValid: boolean;
  dataPreview: string;
}

export interface DiskFileInfo {
  name: string;
  exists: boolean;
  sizeBytes: number;
  modifiedAt: string | null;
  note: string;
}

export interface ValidatorEntry {
  id: string;
  scope: 'INTERNAL' | 'EXTERNAL';
  category: string;
  name: string;
  status: 'PASS' | 'WARN' | 'FAIL' | 'PENDING_EXTERNAL';
  detail: string;
}

export interface SolidityAuditFinding {
  code: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
  title: string;
  line: number | null;
  detail: string;
  recommendation: string;
}

export interface SolidityAuditReport {
  filename: string;
  byteLength: number;
  lineCount: number;
  pragmaVersion: string | null;
  hasSpdxLicense: boolean;
  contractsFound: string[];
  standardsDetected: string[];
  score: number;
  findings: SolidityAuditFinding[];
  disclaimer: string;
}

export interface ConfigRealityComparison {
  setting: string;
  configuredValue: string;
  realityStatus: 'IMPLEMENTADO' | 'PARCIAL' | 'NO_IMPLEMENTADO' | 'CONFLICTO_DISCO';
  explanation: string;
}

export interface ChainLayerSummary {
  id: string;
  title: string;
  realName: string;
  kind: 'LOCAL_CHAIN' | 'INTERNAL_BRIDGE' | 'DEMO_SEED' | 'PUBLIC_BLOCKCHAIN';
  status: 'ACTIVO_REAL' | 'PARCIAL_REAL' | 'SEMILLA_DEMO' | 'PENDIENTE_EXTERNO';
  recordCount: number;
  cryptography: string;
  storage: string;
  consensus: string;
  summary: string;
}

export interface BridgeLinkStatus {
  id: string;
  from: string;
  to: string;
  status: 'CONECTADO_REAL' | 'LISTO_SIN_DATOS' | 'DESCONECTADO_DEMO' | 'PENDIENTE_FIRMA';
  evidence: string;
  actionHint: string;
}

export interface ComparisonRow {
  dimension: string;
  firstBlockchainLocal: string;
  quantumLedgerConcept: string;
  solanaPublicChain: string;
}

export interface ChainAndBridgeArchitecture {
  schemaColumns: Array<{ name: string; type: string; role: string }>;
  ledgerTypeBreakdown: Array<{ type: string; count: number }>;
  layers: ChainLayerSummary[];
  bridgeLinks: BridgeLinkStatus[];
  comparisonMatrix: ComparisonRow[];
  finopsDemoHashCount: number;
  bridgeCheckpointCount: number;
  latestCheckpointHash: string | null;
  bridgeWallets: Array<{ id: string; network: string; label: string; active: number }>;
}

const KNOWN_DB_FILES: Array<{ name: string; note: string }> = [
  { name: 'lumina_ledger.db', note: 'Base de datos SQLite principal (persistencia contable, DIAN y ANM).' },
  { name: 'lumina_ledger.db-wal', note: 'Write-Ahead Log activo de SQLite (transacciones pendientes de checkpoint).' },
  { name: 'lumina_ledger.db-shm', note: 'Memoria compartida de índices WAL.' },
  { name: 'lumina_ledger.db.bak', note: 'Copia de respaldo previa.' },
  { name: 'lumina_ledger.db.corrupt', note: 'Respaldo antiguo corrupto conservado en disco (no está en uso activo).' },
];

const MAX_SOLIDITY_BYTES = 512 * 1024;

function tableExists(db: Database.Database, tableName: string): boolean {
  const row = db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?")
    .get(tableName) as { name?: string } | undefined;
  return Boolean(row?.name);
}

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

export function inspectLedgerBlockchain(db: Database.Database) {
  if (!tableExists(db, 'ledger')) {
    return {
      totalBlocks: 0,
      validBlocks: 0,
      brokenBlocks: 0,
      chainIntact: true,
      genesisHash: null,
      latestHash: null,
      blocks: [] as VerifiedLedgerBlock[],
      bridgeTransfers: [] as any[],
      testSetDocuments: [] as any[],
    };
  }

  const rows = db
    .prepare('SELECT id, timestamp, type, data, prev_hash, hash FROM ledger ORDER BY id ASC')
    .all() as Array<{
    id: number;
    timestamp: string;
    type: string;
    data: string;
    prev_hash: string | null;
    hash: string;
  }>;

  const blocks: VerifiedLedgerBlock[] = [];
  let prevStoredHash: string | null = '0';
  let validBlocks = 0;
  let brokenBlocks = 0;

  for (let i = 0; i < rows.length; i++) {
    const r = rows[i];
    const recomputed = computeLedgerHash(r.id, r.timestamp, r.type, r.data, r.prev_hash);
    const prevLinkOk = i === 0 ? true : r.prev_hash === prevStoredHash;
    const hashOk = r.hash === recomputed;
    const blockValid = prevLinkOk && hashOk;
    if (blockValid) validBlocks += 1;
    else brokenBlocks += 1;

    blocks.push({
      id: r.id,
      timestamp: r.timestamp,
      type: r.type,
      prevHash: r.prev_hash,
      storedHash: r.hash,
      recomputedHash: recomputed,
      prevLinkOk,
      hashOk,
      blockValid,
      dataPreview: String(r.data || '').slice(0, 220),
    });

    prevStoredHash = r.hash;
  }

  const bridgeTransfers = tableExists(db, 'bridge_transfers')
    ? (db
        .prepare(
          'SELECT id, status, source_tx_hash, destination_tx_hash, created_at FROM bridge_transfers WHERE deleted_at IS NULL ORDER BY created_at DESC LIMIT 10'
        )
        .all() as any[])
    : [];

  const testSetDocuments = tableExists(db, 'dian_test_set_documents')
    ? (db
        .prepare(
          'SELECT id, document_number, doc_type, status, cufe_or_cude, preflight_passed, issue_date FROM dian_test_set_documents ORDER BY seq_number ASC LIMIT 20'
        )
        .all() as any[])
    : [];

  return {
    totalBlocks: rows.length,
    validBlocks,
    brokenBlocks,
    chainIntact: brokenBlocks === 0,
    genesisHash: blocks[0]?.storedHash || null,
    latestHash: blocks[blocks.length - 1]?.storedHash || null,
    blocks: blocks.slice(-30).reverse(), // newest first for UI readability
    bridgeTransfers,
    testSetDocuments,
  };
}

export function inspectDiskAndDatabaseState(db: Database.Database) {
  const cwd = path.resolve(process.cwd());
  let filesystem = {
    totalBytes: 0,
    freeBytes: 0,
    usedBytes: 0,
    usedPct: 0,
    available: false,
  };

  try {
    if (typeof fs.statfsSync === 'function') {
      const stat = fs.statfsSync(cwd);
      const totalBytes = Number(stat.blocks) * Number(stat.bsize);
      const freeBytes = Number(stat.bavail) * Number(stat.bsize);
      const usedBytes = Math.max(0, totalBytes - freeBytes);
      filesystem = {
        totalBytes,
        freeBytes,
        usedBytes,
        usedPct: totalBytes > 0 ? Math.round((usedBytes / totalBytes) * 100) : 0,
        available: true,
      };
    }
  } catch {
    filesystem.available = false;
  }

  const dbFiles: DiskFileInfo[] = KNOWN_DB_FILES.map((item) => {
    const resolved = path.resolve(cwd, item.name);
    if (!resolved.startsWith(cwd + path.sep)) {
      return { name: item.name, exists: false, sizeBytes: 0, modifiedAt: null, note: item.note };
    }
    try {
      const st = fs.statSync(resolved);
      return {
        name: item.name,
        exists: true,
        sizeBytes: st.size,
        modifiedAt: st.mtime.toISOString(),
        note: item.note,
      };
    } catch {
      return { name: item.name, exists: false, sizeBytes: 0, modifiedAt: null, note: item.note };
    }
  });

  let quickCheck = 'unknown';
  let journalMode = 'unknown';
  try {
    quickCheck = String(db.pragma('quick_check', { simple: true }));
    journalMode = String(db.pragma('journal_mode', { simple: true }));
  } catch {
    quickCheck = 'error';
  }

  const totalDbBytes = dbFiles.reduce((acc, f) => acc + f.sizeBytes, 0);

  return {
    filesystem,
    dbFiles,
    totalDbBytes,
    sqlite: {
      quickCheck,
      journalMode,
      persistsToDisk: true,
    },
  };
}

function scanWorkspaceExtensions(baseDir: string, exts: string[]): string[] {
  const results: string[] = [];
  const resolvedBase = path.resolve(baseDir);
  if (!fs.existsSync(resolvedBase)) return results;

  const stack = [resolvedBase];
  const skipDirs = new Set(['node_modules', '.git', 'dist']);

  while (stack.length > 0 && results.length < 100) {
    const current = stack.pop()!;
    let entries: fs.Dirent[] = [];
    try {
      entries = fs.readdirSync(current, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      const fullPath = path.resolve(current, entry.name);
      if (!fullPath.startsWith(resolvedBase + path.sep)) continue;
      if (entry.isDirectory()) {
        if (!skipDirs.has(entry.name)) stack.push(fullPath);
      } else if (exts.some((ext) => entry.name.endsWith(ext))) {
        results.push(path.relative(process.cwd(), fullPath).replace(/\\/g, '/'));
      }
    }
  }
  return results.sort();
}

export function loadStealthMirrorConfigAndReality() {
  const cwd = path.resolve(process.cwd());
  const configPath = path.resolve(cwd, 'public/assets/aistudio/luminaofsol-stealth-mirror-config_3c8d535d.json');
  let rawConfig: any = null;
  let configExists = false;

  if (configPath.startsWith(cwd + path.sep) && fs.existsSync(configPath)) {
    try {
      rawConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
      configExists = true;
    } catch {
      rawConfig = null;
    }
  }

  const solFiles = scanWorkspaceExtensions(path.join(cwd, 'src'), ['.sol']);
  const rootSolFiles = scanWorkspaceExtensions(path.join(cwd, 'contracts'), ['.sol']);
  const rsFiles = scanWorkspaceExtensions(path.join(cwd, 'src'), ['.rs']);
  const terraformWorkflowExists = fs.existsSync(path.resolve(cwd, '.github/workflows/terraform.yml'));

  const comparisons: ConfigRealityComparison[] = [
    {
      setting: 'network.node_rpc_endpoints.primary_base_chain',
      configuredValue: rawConfig?.network?.node_rpc_endpoints?.primary_base_chain || 'N/A',
      realityStatus: 'NO_IMPLEMENTADO',
      explanation: 'Es un dominio local (.local) de ejemplo, no un nodo WebSocket público activo. En producción usamos Solana RPC oficial HTTPS.',
    },
    {
      setting: 'privacy_and_zero_footprint.persist_to_disk',
      configuredValue: String(rawConfig?.privacy_and_zero_footprint?.persist_to_disk ?? 'N/A'),
      realityStatus: 'CONFLICTO_DISCO',
      explanation: 'Tu archivo pide RAM-only (persist_to_disk: false), pero esta app guarda contabilidad, facturas DIAN y usuario ANM en lumina_ledger.db en disco para no perder registros al reiniciar.',
    },
    {
      setting: 'privacy_and_zero_footprint.disable_local_storage / cookies',
      configuredValue: 'true / true',
      realityStatus: 'PARCIAL',
      explanation: 'Este inspector opera en memoria RAM (no escribe en localStorage ni cookies). Usa la auditoría de almacenamiento del navegador abajo para ver si otras vistas dejaron claves.',
    },
    {
      setting: 'privacy_and_zero_footprint.visibility_state',
      configuredValue: rawConfig?.privacy_and_zero_footprint?.visibility_state || 'null-visibility',
      realityStatus: 'IMPLEMENTADO',
      explanation: 'Implementado en este panel mediante el interruptor "Visibilidad Nula" en memoria RAM que oculta montos, NITs y hashes hasta revelarlos bajo demanda.',
    },
    {
      setting: 'zkp_cluster.proof_system',
      configuredValue: rawConfig?.zkp_cluster?.proof_system || 'zk-STARK / Noir',
      realityStatus: 'NO_IMPLEMENTADO',
      explanation: 'No hay prover local-wasm Noir/zk-STARK compilado en este servidor Node/Vite. Las pruebas criptográficas activas hoy son cadenas SHA-256 y firmas/hashes SHA-384.',
    },
    {
      setting: 'trading_interface.dex_routing.evm_rwa_standard',
      configuredValue: rawConfig?.trading_interface?.dex_routing?.evm_rwa_standard || 'ERC-1400',
      realityStatus: solFiles.length + rootSolFiles.length > 0 ? 'PARCIAL' : 'NO_IMPLEMENTADO',
      explanation:
        solFiles.length + rootSolFiles.length > 0
          ? `Se encontraron ${solFiles.length + rootSolFiles.length} archivo(s) .sol en el proyecto.`
          : '0 archivos Solidity (.sol) encontrados en el proyecto. Usa el auditor estático de la pestaña .SOL para revisar contratos reales antes de desplegarlos.',
    },
  ];

  return {
    configExists,
    configAssetUrl: '/assets/aistudio/luminaofsol-stealth-mirror-config_3c8d535d.json',
    rawConfig,
    comparisons,
    repositoryFiles: {
      solidityFiles: [...solFiles, ...rootSolFiles],
      rustFiles: rsFiles,
      terraformWorkflowExists,
    },
  };
}

export function auditSoliditySource(rawCode: string, filename = 'contract.sol'): SolidityAuditReport {
  const code = String(rawCode || '');
  const byteLength = Buffer.byteLength(code, 'utf8');
  if (!code.trim()) {
    throw Object.assign(new Error('Pega o sube el código fuente de un contrato .sol para auditar.'), {
      statusCode: 400,
    });
  }
  if (byteLength > MAX_SOLIDITY_BYTES) {
    throw Object.assign(new Error('El contrato .sol supera el límite seguro de 512 KB.'), {
      statusCode: 413,
    });
  }

  const lines = code.split(/\r?\n/);
  const findLine = (re: RegExp): number | null => {
    for (let i = 0; i < lines.length; i++) {
      if (re.test(lines[i])) return i + 1;
    }
    return null;
  };

  const findings: SolidityAuditFinding[] = [];
  const hasSpdxLicense = /SPDX-License-Identifier\s*:/i.test(code);
  const pragmaMatch = code.match(/pragma\s+solidity\s+([^;]+);/i);
  const pragmaVersion = pragmaMatch ? pragmaMatch[1].trim() : null;

  const contractMatches = Array.from(code.matchAll(/\b(?:contract|interface|library)\s+([A-Za-z_][A-Za-z0-9_]*)/g));
  const contractsFound = Array.from(new Set(contractMatches.map((m) => m[1])));

  const standardsDetected: string[] = [];
  if (/ERC1400|IERC1400|transferByPartition|partition/i.test(code)) standardsDetected.push('ERC-1400 (RWA/Security)');
  if (/ERC20|IERC20|totalSupply|transferFrom/i.test(code)) standardsDetected.push('ERC-20');
  if (/ERC721|IERC721|tokenURI/i.test(code)) standardsDetected.push('ERC-721');
  if (/AccessControl|onlyOwner|Ownable/i.test(code)) standardsDetected.push('Control de Acceso');
  if (/ReentrancyGuard|nonReentrant/i.test(code)) standardsDetected.push('ReentrancyGuard');

  if (!hasSpdxLicense) {
    findings.push({
      code: 'SOL_NO_SPDX',
      severity: 'LOW',
      title: 'Falta licencia SPDX',
      line: 1,
      detail: 'No se encontró comentario SPDX-License-Identifier al inicio del archivo.',
      recommendation: 'Agrega `// SPDX-License-Identifier: MIT` (o tu licencia correspondiente).',
    });
  }

  if (!pragmaVersion) {
    findings.push({
      code: 'SOL_NO_PRAGMA',
      severity: 'MEDIUM',
      title: 'Falta directiva pragma solidity',
      line: 1,
      detail: 'No se encontró versión fija del compilador Solidity.',
      recommendation: 'Fija una versión moderna, por ejemplo `pragma solidity 0.8.24;`.',
    });
  } else if (/\^?\s*0\.[4-7]\./.test(pragmaVersion)) {
    findings.push({
      code: 'SOL_OLD_COMPILER',
      severity: 'HIGH',
      title: 'Versión antigua de Solidity (< 0.8.0)',
      line: findLine(/pragma\s+solidity/i),
      detail: `Detectado pragma "${pragmaVersion}" sin protección integrada contra overflow/underflow.`,
      recommendation: 'Actualiza a Solidity >= 0.8.20.',
    });
  }

  if (/\btx\.origin\b/.test(code)) {
    findings.push({
      code: 'SOL_TX_ORIGIN',
      severity: 'HIGH',
      title: 'Uso peligroso de tx.origin',
      line: findLine(/\btx\.origin\b/),
      detail: 'Usar `tx.origin` para autorización permite ataques de phishing mediante contratos intermedios.',
      recommendation: 'Reemplaza `tx.origin` por `msg.sender`.',
    });
  }

  if (/\bselfdestruct\b|\bsuicide\b/.test(code)) {
    findings.push({
      code: 'SOL_SELFDESTRUCT',
      severity: 'HIGH',
      title: 'Uso de selfdestruct / suicide',
      line: findLine(/\bselfdestruct\b|\bsuicide\b/),
      detail: 'Destrucción forzada del contrato; deprecado en EIP-6780 y de alto riesgo en activos RWA.',
      recommendation: 'Usa un mecanismo pausable (`Pausable`) en lugar de `selfdestruct`.',
    });
  }

  if (/\bdelegatecall\b/.test(code)) {
    findings.push({
      code: 'SOL_DELEGATECALL',
      severity: 'HIGH',
      title: 'Llamada de bajo nivel delegatecall',
      line: findLine(/\bdelegatecall\b/),
      detail: '`delegatecall` ejecuta código externo en el contexto de almacenamiento de este contrato.',
      recommendation: 'Audita manualmente que la dirección destino sea inmutable o protegida por proxy auditado.',
    });
  }

  if (/\.call\s*\{[^}]*value\s*:|\.call\.value\s*\(/.test(code) && !/nonReentrant/i.test(code)) {
    findings.push({
      code: 'SOL_REENTRANCY_RISK',
      severity: 'HIGH',
      title: 'Posible riesgo de reentrancia (call con value sin nonReentrant)',
      line: findLine(/\.call\s*\{|\.call\.value/),
      detail: 'Se detectó envío de ETH/valor mediante `.call` sin el modificador `nonReentrant`.',
      recommendation: 'Aplica el patrón Checks-Effects-Interactions y `ReentrancyGuard`.',
    });
  }

  if (/block\.timestamp|now\b/.test(code)) {
    findings.push({
      code: 'SOL_TIMESTAMP_DEP',
      severity: 'LOW',
      title: 'Dependencia en block.timestamp',
      line: findLine(/block\.timestamp/),
      detail: 'Los validadores tienen un pequeño margen de variación sobre `block.timestamp`.',
      recommendation: 'No lo uses para aleatoriedad ni ventanas críticas menores a varios minutos.',
    });
  }

  if (findings.length === 0) {
    findings.push({
      code: 'SOL_CLEAN_BASIC',
      severity: 'INFO',
      title: 'Sin alertas críticas en inspección estática básica',
      line: null,
      detail: 'No se detectaron patrones clásicos de riesgo (`tx.origin`, `selfdestruct`, `delegatecall`, reentrancia evidente).',
      recommendation: 'Antes de mainnet, compila con `solc`/`Foundry` y ejecuta Slither + auditoría externa.',
    });
  }

  const penalty = findings.reduce((acc, f) => {
    if (f.severity === 'HIGH') return acc + 25;
    if (f.severity === 'MEDIUM') return acc + 12;
    if (f.severity === 'LOW') return acc + 5;
    return acc;
  }, 0);

  return {
    filename: filename.replace(/[^\w.-]/g, '_').slice(0, 80) || 'contract.sol',
    byteLength,
    lineCount: lines.length,
    pragmaVersion,
    hasSpdxLicense,
    contractsFound,
    standardsDetected,
    score: Math.max(0, 100 - penalty),
    findings,
    disclaimer:
      'Auditoría estática local de patrones comunes en Solidity (.sol). No compila bytecode ni reemplaza pruebas en Foundry/Hardhat, Slither ni una auditoría criptográfica profesional.',
  };
}

async function probeSolanaRpcSlot(url: string): Promise<{ ok: boolean; slot: number | null; note: string }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'getSlot' }),
      signal: controller.signal,
    });
    if (!res.ok) return { ok: false, slot: null, note: `HTTP ${res.status}` };
    const json = (await res.json()) as { result?: number };
    return typeof json.result === 'number'
      ? { ok: true, slot: json.result, note: `Slot en vivo ${json.result}` }
      : { ok: false, slot: null, note: 'Sin resultado slot' };
  } catch (err: any) {
    return { ok: false, slot: null, note: err?.name === 'AbortError' ? 'Timeout 3s' : 'Sin conexión' };
  } finally {
    clearTimeout(timer);
  }
}

function safeTableCount(db: Database.Database, tableName: string): number {
  if (!tableExists(db, tableName)) return 0;
  try {
    const row = db.prepare(`SELECT COUNT(*) AS c FROM "${tableName}"`).get() as { c?: number } | undefined;
    return Number(row?.c || 0);
  } catch {
    return 0;
  }
}

export function buildChainAndBridgeArchitecture(
  db: Database.Database,
  solanaLive: { mainnet: { ok: boolean; slot: number | null; note: string }; devnet: { ok: boolean; slot: number | null; note: string } } = {
    mainnet: { ok: false, slot: null, note: 'Sin sonda RPC' },
    devnet: { ok: false, slot: null, note: 'Sin sonda RPC' },
  }
): ChainAndBridgeArchitecture {
  const ledgerExists = tableExists(db, 'ledger');
  const ledgerCount = safeTableCount(db, 'ledger');
  const bridgeWalletsCount = safeTableCount(db, 'bridge_wallets');
  const bridgeTransfersCount = safeTableCount(db, 'bridge_transfers');
  const finopsBridgeCount = safeTableCount(db, 'finops_bridge_operations');
  const rwaAssetsCount = safeTableCount(db, 'rwa_bridge_assets');
  const rwaPoolsCount = safeTableCount(db, 'rwa_amm_pools');
  const solanaHierarchyCount = safeTableCount(db, 'solana_loader_hierarchy');
  const solanaDeploymentsCount = safeTableCount(db, 'solana_program_deployments');

  const ledgerTypeBreakdown = ledgerExists
    ? (db.prepare('SELECT type, COUNT(*) AS count FROM ledger GROUP BY type ORDER BY count DESC').all() as Array<{
        type: string;
        count: number;
      }>)
    : [];

  const dianExportsAnchored = ledgerTypeBreakdown.find((t) => t.type === 'DIAN_LEDGER_EXPORT')?.count || 0;
  const attestationsAnchored = ledgerTypeBreakdown.find((t) => t.type === 'ATTESTATION')?.count || 0;
  const bridgeCheckpointCount = ledgerTypeBreakdown.find((t) => t.type === 'BRIDGE_CHECKPOINT')?.count || 0;

  const latestCheckpointRow = ledgerExists
    ? (db.prepare("SELECT hash FROM ledger WHERE type = 'BRIDGE_CHECKPOINT' ORDER BY id DESC LIMIT 1").get() as
        | { hash?: string }
        | undefined)
    : undefined;

  const bridgeWallets = tableExists(db, 'bridge_wallets')
    ? (db
        .prepare('SELECT id, network, label, active FROM bridge_wallets WHERE deleted_at IS NULL ORDER BY id ASC LIMIT 10')
        .all() as Array<{ id: string; network: string; label: string; active: number }>)
    : [];

  let finopsDemoHashCount = 0;
  if (tableExists(db, 'finops_bridge_operations')) {
    const ops = db
      .prepare('SELECT solana_tx_hash, internal_hash FROM finops_bridge_operations')
      .all() as Array<{ solana_tx_hash?: string | null; internal_hash?: string | null }>;
    finopsDemoHashCount = ops.filter(
      (o) =>
        String(o.solana_tx_hash || '').includes('...') ||
        String(o.solana_tx_hash || '').includes('SolanaMainnet') ||
        String(o.internal_hash || '').startsWith('0xint_')
    ).length;
  }

  const schemaColumns = [
    { name: 'id', type: 'INTEGER PK', role: 'Número secuencial del bloque (altura de cadena local).' },
    { name: 'timestamp', type: 'DATETIME', role: 'Fecha y hora exacta en UTC al crear el registro.' },
    { name: 'type', type: 'TEXT', role: 'Categoría del evento (ATTESTATION, DIAN_LEDGER_EXPORT, BRIDGE_CHECKPOINT, etc.).' },
    { name: 'data', type: 'TEXT (JSON)', role: 'Carga útil del hecho registrado o su resumen SHA-256.' },
    { name: 'prev_hash', type: 'TEXT', role: 'Huella del bloque anterior ("0" para el bloque génesis).' },
    { name: 'hash', type: 'TEXT (64 hex)', role: 'Huella SHA-256 de (id + timestamp + type + data + prev_hash).' },
  ];

  const layers: ChainLayerSummary[] = [
    {
      id: 'layer_local_ledger',
      title: '1. Primera Blockchain Local ("Quantum Ledger" en la UI)',
      realName: 'Tabla SQLite: ledger (en lumina_ledger.db)',
      kind: 'LOCAL_CHAIN',
      status: ledgerCount > 0 ? 'ACTIVO_REAL' : 'PARCIAL_REAL',
      recordCount: ledgerCount,
      cryptography: 'SHA-256 clásico (Node crypto)',
      storage: 'Disco local SQLite (modo WAL)',
      consensus: 'Centralizado (1 solo servidor)',
      summary:
        'Es la misma cadena que algunas pantallas llaman "Quantum Ledger". No corre en computador cuántico ni en Amazon QLDB: es un libro append-only real con encadenamiento SHA-256 verificable bloque por bloque.',
    },
    {
      id: 'layer_lumina_bridge',
      title: '2. Lumina Bridge (Liquidación y QR Verificable)',
      realName: 'Tablas SQLite: bridge_wallets + bridge_transfers',
      kind: 'INTERNAL_BRIDGE',
      status: bridgeTransfersCount > 0 ? 'ACTIVO_REAL' : 'PARCIAL_REAL',
      recordCount: bridgeWalletsCount + bridgeTransfersCount,
      cryptography: 'QR verificable / hashes de referencia (sin llaves privadas)',
      storage: 'Disco local SQLite',
      consensus: 'Orquestación interna del backend',
      summary: `Tiene ${bridgeWalletsCount} wallets Solana configuradas y ${bridgeTransfersCount} transferencias ejecutadas. No custodia semillas ni claves privadas.`,
    },
    {
      id: 'layer_rwa_finops',
      title: '3. Puentes FinOps y RWA (Tablas Comerciales)',
      realName: 'finops_bridge_operations + rwa_bridge_assets + rwa_amm_pools',
      kind: 'DEMO_SEED',
      status: finopsDemoHashCount > 0 ? 'SEMILLA_DEMO' : 'PARCIAL_REAL',
      recordCount: finopsBridgeCount + rwaAssetsCount + rwaPoolsCount,
      cryptography: 'Referencias de demostración / hashes semilla',
      storage: 'Disco local SQLite',
      consensus: 'Simulado / interno',
      summary:
        finopsDemoHashCount > 0
          ? `Contiene ${finopsBridgeCount} operaciones FinOps y ${rwaAssetsCount} activos RWA. Se detectaron ${finopsDemoHashCount} hash(es) de ejemplo (con "..." o "0xint_") que NO son firmas reales de Solana Mainnet.`
          : `Contiene ${finopsBridgeCount} operaciones FinOps, ${rwaAssetsCount} activos RWA y ${rwaPoolsCount} pools AMM.`,
    },
    {
      id: 'layer_solana_public',
      title: '4. Blockchain Pública Real (Solana Mainnet / Devnet)',
      realName: 'RPC HTTPS oficial de Solana + catálogo local de programas',
      kind: 'PUBLIC_BLOCKCHAIN',
      status: solanaLive.mainnet.ok || solanaLive.devnet.ok ? 'ACTIVO_REAL' : 'PENDIENTE_EXTERNO',
      recordCount: solanaHierarchyCount + solanaDeploymentsCount,
      cryptography: 'Ed25519 + SHA-256 + Proof of History',
      storage: 'Red global distribuida de validadores Solana',
      consensus: 'Distribuido (Tower BFT + PoH)',
      summary: `Única blockchain pública y descentralizada conectada hoy. Mainnet: ${solanaLive.mainnet.note} · Devnet: ${solanaLive.devnet.note}.`,
    },
  ];

  const bridgeLinks: BridgeLinkStatus[] = [
    {
      id: 'link_dian_ledger',
      from: 'Exportador DIAN (XML / JSON)',
      to: 'Primera Blockchain (ledger)',
      status: dianExportsAnchored > 0 ? 'CONECTADO_REAL' : 'LISTO_SIN_DATOS',
      evidence: `${dianExportsAnchored} bloque(s) DIAN_LEDGER_EXPORT encadenados con SHA-256.`,
      actionHint: 'Cada exportación nueva deja una huella real inmutable en ledger.',
    },
    {
      id: 'link_ppr_ledger',
      from: 'Módulo PPR Veritrust',
      to: 'Primera Blockchain (ledger)',
      status: attestationsAnchored > 0 ? 'CONECTADO_REAL' : 'LISTO_SIN_DATOS',
      evidence: `${attestationsAnchored} bloque(s) ATTESTATION encadenados.`,
      actionHint: 'Registra evidencias y aprobaciones auditables.',
    },
    {
      id: 'link_bridges_ledger',
      from: 'Puentes internos (Lumina Bridge / RWA / FinOps)',
      to: 'Primera Blockchain (ledger)',
      status: bridgeCheckpointCount > 0 ? 'CONECTADO_REAL' : 'LISTO_SIN_DATOS',
      evidence:
        bridgeCheckpointCount > 0
          ? `${bridgeCheckpointCount} checkpoint(s) BRIDGE_CHECKPOINT anclados (último: ${latestCheckpointRow?.hash?.slice(0, 14) || '—'}…).`
          : 'Todavía no existe un checkpoint criptográfico que una las tablas de puentes con la cadena ledger.',
      actionHint: 'Usa el botón "Conectar Checkpoint de Puentes" abajo para sellar el estado actual en ledger.',
    },
    {
      id: 'link_finops_solana',
      from: 'FinOps Bridge (operaciones semilla)',
      to: 'Solana Mainnet',
      status: finopsDemoHashCount > 0 ? 'DESCONECTADO_DEMO' : 'PENDIENTE_FIRMA',
      evidence:
        finopsDemoHashCount > 0
          ? `${finopsDemoHashCount} registro(s) tienen hashes placeholder ("...SolanaMainnet" / "0xint_").`
          : 'Sin operaciones placeholder detectadas.',
      actionHint: 'No deben usarse como comprobantes fiscales ni on-chain reales.',
    },
    {
      id: 'link_ledger_solana',
      from: 'Primera Blockchain (ledger)',
      to: 'Solana On-Chain (Memo Program)',
      status: 'PENDIENTE_FIRMA',
      evidence: 'RPC en vivo disponible (lectura de slots), sin transacción de anclaje firmada externamente aún.',
      actionHint: 'Para anclar un hash real en Solana, se firma externamente con tu wallet Phantom (nunca guardamos llaves privadas).',
    },
  ];

  const comparisonMatrix: ComparisonRow[] = [
    {
      dimension: '¿Qué es realmente?',
      firstBlockchainLocal: 'Tabla SQLite "ledger" encadenada con SHA-256.',
      quantumLedgerConcept: 'Nombre usado en la UI y diseño futuro (QLDB / Post-Cuántico NIST).',
      solanaPublicChain: 'Red blockchain pública global de alta velocidad.',
    },
    {
      dimension: '¿Está activa hoy?',
      firstBlockchainLocal: `Sí (${ledgerCount} bloques verificados en disco).`,
      quantumLedgerConcept: 'Solo como etiqueta visual y arquitectura objetivo (sin nodo QLDB ni Kyber/Dilithium nativo).',
      solanaPublicChain: solanaLive.mainnet.ok ? 'Sí (lectura RPC Mainnet y Devnet en vivo).' : 'Lectura RPC configurable.',
    },
    {
      dimension: 'Criptografía real',
      firstBlockchainLocal: 'SHA-256 clásico (Node crypto).',
      quantumLedgerConcept: 'Planeado: ML-KEM (Kyber) / Dilithium / zk-STARK.',
      solanaPublicChain: 'Ed25519 + SHA-256 + Proof of History.',
    },
    {
      dimension: '¿Quién valida?',
      firstBlockchainLocal: '1 solo servidor local (SQLite).',
      quantumLedgerConcept: 'Cloud administrado / clúster criptográfico externo (no conectado).',
      solanaPublicChain: 'Miles de validadores independientes en todo el mundo.',
    },
    {
      dimension: 'Costo por registro',
      firstBlockchainLocal: 'Gratis (instantáneo en local).',
      quantumLedgerConcept: 'Dependería de proveedor cloud / hardware HSM.',
      solanaPublicChain: 'Comisión real de red en SOL (requiere firma en Phantom).',
    },
    {
      dimension: 'Uso recomendado',
      firstBlockchainLocal: 'Bitácora interna auditable de DIAN, PPR y checkpoints de puentes.',
      quantumLedgerConcept: 'Hoja de ruta futura (no afirmar que ya opera como cuántica real).',
      solanaPublicChain: 'Anclaje público inmutable de hashes y liquidación real.',
    },
  ];

  return {
    schemaColumns,
    ledgerTypeBreakdown,
    layers,
    bridgeLinks,
    comparisonMatrix,
    finopsDemoHashCount,
    bridgeCheckpointCount,
    latestCheckpointHash: latestCheckpointRow?.hash || null,
    bridgeWallets,
  };
}

export function anchorBridgeSnapshotToLedger(db: Database.Database) {
  if (!tableExists(db, 'ledger')) {
    throw Object.assign(new Error('La tabla ledger (primera blockchain local) no existe aún.'), {
      statusCode: 500,
    });
  }

  const arch = buildChainAndBridgeArchitecture(db);
  const lastRow = db.prepare('SELECT id, hash FROM ledger ORDER BY id DESC LIMIT 1').get() as
    | { id: number; hash: string }
    | undefined;
  const prevHash = lastRow?.hash || '0';

  const snapshotCore = {
    module: 'LUMINA_BRIDGE_CONNECTOR',
    purpose: 'Conectar y sellar el estado real de los puentes internos en la primera blockchain (ledger).',
    previousLedgerBlockId: lastRow?.id || 0,
    layers: arch.layers.map((l) => ({
      id: l.id,
      status: l.status,
      recordCount: l.recordCount,
    })),
    finopsDemoHashCount: arch.finopsDemoHashCount,
    solanaOnChainSigned: false,
    note: 'Checkpoint local SHA-256 real. No envía transacciones a Solana Mainnet ni usa llaves privadas.',
    createdAt: new Date().toISOString(),
  };

  const stateDigest = crypto.createHash('sha256').update(JSON.stringify(snapshotCore)).digest('hex');
  const payload = { ...snapshotCore, stateDigest };
  const dataStr = JSON.stringify(payload);

  const tx = db.transaction(() => {
    const info = db
      .prepare('INSERT INTO ledger (type, data, prev_hash, hash) VALUES (?, ?, ?, ?)')
      .run('BRIDGE_CHECKPOINT', dataStr, prevHash, 'TEMP');
    const newId = Number(info.lastInsertRowid);
    const row = db.prepare('SELECT timestamp FROM ledger WHERE id = ?').get(newId) as { timestamp: string };
    const finalHash = computeLedgerHash(newId, row.timestamp, 'BRIDGE_CHECKPOINT', dataStr, prevHash);
    db.prepare('UPDATE ledger SET hash = ? WHERE id = ?').run(finalHash, newId);
    return {
      blockId: newId,
      timestamp: row.timestamp,
      type: 'BRIDGE_CHECKPOINT',
      prevHash,
      hash: finalHash,
      stateDigest,
      finopsDemoHashCount: arch.finopsDemoHashCount,
    };
  });

  return tx();
}

export async function buildZeroTrustOverview(
  db: Database.Database,
  options: { skipNetworkProbe?: boolean } = {}
) {
  const blockchain = inspectLedgerBlockchain(db);
  const disk = inspectDiskAndDatabaseState(db);
  const configAudit = loadStealthMirrorConfigAndReality();

  // Live internal DIAN XML validation check over current verified export
  let xmlReportSummary = {
    readiness: 'ERROR_ESTRUCTURAL',
    complianceScore: 0,
    blockingFailures: 0,
    passed: 0,
    totalChecks: 0,
    failingCodes: [] as string[],
  };
  try {
    const exportPayload = buildDianLedgerExportPayload(db, { scope: 'verified', recordAudit: false });
    const xml = renderDianLedgerXml(exportPayload);
    const val = validateDianXml(xml);
    xmlReportSummary = {
      readiness: val.readiness,
      complianceScore: val.complianceScore,
      blockingFailures: val.summary.blockingFailures,
      passed: val.summary.passed,
      totalChecks: val.summary.totalChecks,
      failingCodes: val.checks.filter((c) => c.status === 'FAIL').map((c) => c.code),
    };
  } catch {
    xmlReportSummary.readiness = 'ERROR_ESTRUCTURAL';
  }

  const mainnet = options.skipNetworkProbe
    ? { ok: false, slot: null, note: 'Omitido en prueba local' }
    : await probeSolanaRpcSlot('https://api.mainnet-beta.solana.com');
  const devnet = options.skipNetworkProbe
    ? { ok: false, slot: null, note: 'Omitido en prueba local' }
    : await probeSolanaRpcSlot('https://api.devnet.solana.com');

  const anmStatus = tableExists(db, 'anm_account_profile')
    ? (db.prepare("SELECT client_id, event_id, account_status, credential_protection_mode FROM anm_account_profile WHERE id = 'default'").get() as any)
    : null;

  const validators: ValidatorEntry[] = [
    // INTERNAL
    {
      id: 'int_ledger_sha256',
      scope: 'INTERNAL',
      category: 'Blockchain Local',
      name: 'Verificador de cadena SHA-256 (prev_hash → hash)',
      status: blockchain.chainIntact ? 'PASS' : 'FAIL',
      detail: `${blockchain.validBlocks}/${blockchain.totalBlocks} bloques con enlaces SHA-256 verificados en SQLite.`,
    },
    {
      id: 'int_sqlite_integrity',
      scope: 'INTERNAL',
      category: 'Disco & DB',
      name: 'Integridad SQLite (PRAGMA quick_check)',
      status: disk.sqlite.quickCheck === 'ok' ? 'PASS' : 'FAIL',
      detail: `quick_check="${disk.sqlite.quickCheck}" · journal_mode="${disk.sqlite.journalMode}" · ${(disk.totalDbBytes / 1024).toFixed(0)} KB en archivos DB.`,
    },
    {
      id: 'int_dian_xml_ubl',
      scope: 'INTERNAL',
      category: 'DIAN XML UBL 2.1',
      name: 'Validador interno XML UBL 2.1 + XAdES-EPES',
      status: xmlReportSummary.readiness === 'LISTO_PARA_ENVIO' ? 'PASS' : 'WARN',
      detail: `Score ${xmlReportSummary.complianceScore}% (${xmlReportSummary.passed}/${xmlReportSummary.totalChecks} OK). Bloqueos: ${xmlReportSummary.failingCodes.join(', ') || 'ninguno'}.`,
    },
    {
      id: 'int_zero_password',
      scope: 'INTERNAL',
      category: 'Zero-Trust',
      name: 'Guardia cero contraseñas almacenadas (ANM)',
      status: anmStatus?.credential_protection_mode === 'ZERO_PASSWORD_STORAGE' ? 'PASS' : 'WARN',
      detail: anmStatus
        ? `Usuario ANM #${anmStatus.client_id} protegido en modo ${anmStatus.credential_protection_mode}.`
        : 'Perfil ANM no inicializado aún.',
    },
    {
      id: 'int_solidity_scanner',
      scope: 'INTERNAL',
      category: 'Contratos .SOL',
      name: 'Auditor estático Solidity (.sol)',
      status: configAudit.repositoryFiles.solidityFiles.length > 0 ? 'PASS' : 'WARN',
      detail:
        configAudit.repositoryFiles.solidityFiles.length > 0
          ? `${configAudit.repositoryFiles.solidityFiles.length} archivo(s) .sol encontrados.`
          : '0 contratos .sol en el proyecto; auditor listo para pegar o subir archivos.',
    },
    // EXTERNAL
    {
      id: 'ext_solana_mainnet',
      scope: 'EXTERNAL',
      category: 'Solana',
      name: 'Solana Mainnet RPC (api.mainnet-beta.solana.com)',
      status: mainnet.ok ? 'PASS' : 'PENDING_EXTERNAL',
      detail: mainnet.note,
    },
    {
      id: 'ext_solana_devnet',
      scope: 'EXTERNAL',
      category: 'Solana',
      name: 'Solana Devnet RPC (api.devnet.solana.com)',
      status: devnet.ok ? 'PASS' : 'PENDING_EXTERNAL',
      detail: `${devnet.note} · Ejecución de swaps simulada sin llaves privadas.`,
    },
    {
      id: 'ext_dian_portal',
      scope: 'EXTERNAL',
      category: 'DIAN',
      name: 'Portal Habilitación DIAN (vpfe-hab.dian.gov.co)',
      status: 'PENDING_EXTERNAL',
      detail: 'Requiere Software ID de 36 chars, TestSetId y firma digital externa .p12/.pfx (XAdES-EPES) + validación CA/OCSP.',
    },
    {
      id: 'ext_stealth_wss',
      scope: 'EXTERNAL',
      category: 'Stealth Mirror',
      name: 'wss://rpc-stealth.luminaofsol.local/v1/base',
      status: 'PENDING_EXTERNAL',
      detail: 'Alias local (.local) no resoluble desde internet; no existe nodo WebSocket conectado.',
    },
  ];

  const architecture = buildChainAndBridgeArchitecture(db, { mainnet, devnet });

  return {
    checkedAt: new Date().toISOString(),
    blockchain,
    disk,
    configAudit,
    xmlReportSummary,
    validators,
    architecture,
    honestSummary:
      'La "primera blockchain" y lo que varias pantallas llaman "Quantum Ledger" son en realidad la misma tabla SQLite (ledger) encadenada con SHA-256 clásico. Solana es la única blockchain pública real conectada por RPC hoy. No existen contratos .sol ni prover zk-STARK/Noir WASM en este servidor; el disco sí persiste lumina_ledger.db para proteger tu contabilidad.',
  };
}
