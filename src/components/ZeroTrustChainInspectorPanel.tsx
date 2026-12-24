import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Blocks,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  FileCode2,
  FileUp,
  GitBranch,
  HardDrive,
  Link2,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';

interface VerifiedBlock {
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

interface ValidatorEntry {
  id: string;
  scope: 'INTERNAL' | 'EXTERNAL';
  category: string;
  name: string;
  status: 'PASS' | 'WARN' | 'FAIL' | 'PENDING_EXTERNAL';
  detail: string;
}

interface DiskFileInfo {
  name: string;
  exists: boolean;
  sizeBytes: number;
  modifiedAt: string | null;
  note: string;
}

interface SolidityFinding {
  code: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW' | 'INFO';
  title: string;
  line: number | null;
  detail: string;
  recommendation: string;
}

interface SolidityReport {
  filename: string;
  byteLength: number;
  lineCount: number;
  pragmaVersion: string | null;
  hasSpdxLicense: boolean;
  contractsFound: string[];
  standardsDetected: string[];
  score: number;
  findings: SolidityFinding[];
  disclaimer: string;
}

interface ConfigComparison {
  setting: string;
  configuredValue: string;
  realityStatus: 'IMPLEMENTADO' | 'PARCIAL' | 'NO_IMPLEMENTADO' | 'CONFLICTO_DISCO';
  explanation: string;
}

interface OverviewPayload {
  checkedAt: string;
  honestSummary: string;
  blockchain: {
    totalBlocks: number;
    validBlocks: number;
    brokenBlocks: number;
    chainIntact: boolean;
    genesisHash: string | null;
    latestHash: string | null;
    blocks: VerifiedBlock[];
    bridgeTransfers: Array<{
      id: string;
      status: string;
      source_tx_hash: string | null;
      destination_tx_hash: string | null;
      created_at: string;
    }>;
    testSetDocuments: Array<{
      id: string;
      document_number: string;
      doc_type: string;
      status: string;
      cufe_or_cude: string | null;
      preflight_passed: number;
      issue_date: string;
    }>;
  };
  disk: {
    filesystem: {
      totalBytes: number;
      freeBytes: number;
      usedBytes: number;
      usedPct: number;
      available: boolean;
    };
    dbFiles: DiskFileInfo[];
    totalDbBytes: number;
    sqlite: {
      quickCheck: string;
      journalMode: string;
      persistsToDisk: boolean;
    };
  };
  configAudit: {
    configExists: boolean;
    configAssetUrl: string;
    comparisons: ConfigComparison[];
    repositoryFiles: {
      solidityFiles: string[];
      rustFiles: string[];
      terraformWorkflowExists: boolean;
    };
  };
  xmlReportSummary: {
    readiness: string;
    complianceScore: number;
    blockingFailures: number;
    passed: number;
    totalChecks: number;
    failingCodes: string[];
  };
  validators: ValidatorEntry[];
  architecture?: {
    schemaColumns: Array<{ name: string; type: string; role: string }>;
    ledgerTypeBreakdown: Array<{ type: string; count: number }>;
    layers: Array<{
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
    }>;
    bridgeLinks: Array<{
      id: string;
      from: string;
      to: string;
      status: 'CONECTADO_REAL' | 'LISTO_SIN_DATOS' | 'DESCONECTADO_DEMO' | 'PENDIENTE_FIRMA';
      evidence: string;
      actionHint: string;
    }>;
    comparisonMatrix: Array<{
      dimension: string;
      firstBlockchainLocal: string;
      quantumLedgerConcept: string;
      solanaPublicChain: string;
    }>;
    finopsDemoHashCount: number;
    bridgeCheckpointCount: number;
    latestCheckpointHash: string | null;
    bridgeWallets: Array<{ id: string; network: string; label: string; active: number }>;
  };
}

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes >= 1024 * 1024 * 1024) return `${(bytes / 1024 / 1024 / 1024).toFixed(2)} GB`;
  if (bytes >= 1024 * 1024) return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
  if (bytes >= 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${bytes} B`;
}

const SAMPLE_SOL_TEST = `// SPDX-License-Identifier: MIT
pragma solidity 0.8.24;

// Ejemplo de prueba estática ERC-1400 (NO desplegado)
contract LuminaRwaSample {
    mapping(address => uint256) public balances;
    address public owner;

    constructor() {
        owner = msg.sender;
    }

    function withdraw(uint256 amount) external {
        require(balances[msg.sender] >= amount, "Saldo insuficiente");
        (bool ok, ) = msg.sender.call{value: amount}("");
        require(ok, "Fallo envio");
        balances[msg.sender] -= amount;
    }
}
`;

export const ZeroTrustChainInspectorPanel: React.FC = () => {
  const [section, setSection] = useState<'architecture' | 'chain' | 'validators' | 'solidity' | 'disk'>('architecture');
  const [nullVisibility, setNullVisibility] = useState(true); // RAM-only Null Visibility default ON!
  const [data, setData] = useState<OverviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [connectingBridge, setConnectingBridge] = useState(false);

  // Browser footprint audit (computed purely in RAM)
  const [browserFootprint, setBrowserFootprint] = useState({
    localStorageKeys: 0,
    sessionStorageKeys: 0,
    cookiesCount: 0,
  });

  // Solidity auditor state (RAM-only)
  const [solCode, setSolCode] = useState('');
  const [solFilename, setSolFilename] = useState('contract.sol');
  const [solReport, setSolReport] = useState<SolidityReport | null>(null);
  const [auditingSol, setAuditingSol] = useState(false);
  const solFileRef = useRef<HTMLInputElement | null>(null);

  const mask = (value: string | null | undefined, visibleChars = 10): string => {
    if (!value) return '—';
    if (!nullVisibility) return value;
    if (value.length <= visibleChars) return '••••••••';
    return `${value.slice(0, 4)}••••••••${value.slice(-4)}`;
  };

  const scanBrowserFootprint = () => {
    if (typeof window === 'undefined') return;
    let ls = 0;
    let ss = 0;
    let ck = 0;
    try {
      ls = window.localStorage.length;
    } catch {}
    try {
      ss = window.sessionStorage.length;
    } catch {}
    try {
      ck = document.cookie ? document.cookie.split(';').filter((c) => c.trim()).length : 0;
    } catch {}
    setBrowserFootprint({ localStorageKeys: ls, sessionStorageKeys: ss, cookiesCount: ck });
  };

  const fetchOverview = async () => {
    setLoading(true);
    setError(null);
    scanBrowserFootprint();
    try {
      const res = await fetch('/api/zero-trust/overview');
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'No se pudo cargar la inspección Zero-Trust.');
      }
      setData(json);
    } catch (err: any) {
      setError(err.message || 'Error consultando el servidor.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const handlePurgeEphemeralRam = () => {
    setSolCode('');
    setSolReport(null);
    setNullVisibility(true);
    setFeedback('Memoria efímera del inspector purgada (RAM cero). La base de datos contable en disco no se borró.');
  };

  const handleConnectBridgeSnapshot = async () => {
    setConnectingBridge(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch('/api/zero-trust/connect-bridge-snapshot', {
        method: 'POST',
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'No se pudo anclar el checkpoint de puentes.');
      }
      setFeedback(
        `Puentes conectados en la primera blockchain (Bloque #${json.checkpoint.blockId} · BRIDGE_CHECKPOINT). Huella SHA-256 encadenada en local.`
      );
      await fetchOverview();
    } catch (err: any) {
      setError(err.message || 'Error conectando checkpoint de puentes.');
    } finally {
      setConnectingBridge(false);
    }
  };

  const handleAuditSolidity = async (overrideCode?: string, overrideName?: string) => {
    const code = overrideCode ?? solCode;
    const filename = overrideName ?? solFilename;
    if (!code.trim()) {
      setError('Pega o carga un archivo .sol para auditar.');
      return;
    }
    setAuditingSol(true);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch('/api/zero-trust/audit-solidity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code, filename }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Error auditando contrato Solidity.');
      }
      setSolReport(json.report);
      setFeedback(`Auditoría estática completada para ${json.report.filename} (Puntaje ${json.report.score}/100).`);
    } catch (err: any) {
      setError(err.message || 'Error en el auditor .sol.');
    } finally {
      setAuditingSol(false);
    }
  };

  const handleSolFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 512 * 1024) {
      setError('El archivo .sol supera el límite de 512 KB.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      setSolCode(text);
      setSolFilename(file.name);
      handleAuditSolidity(text, file.name);
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  if (loading && !data) {
    return (
      <div className="p-8 bg-black/40 border border-white/10 rounded-2xl text-center text-sm text-slate-400">
        Verificando cadena de bloques SHA-256, validadores internos/externos, contratos .sol y disco…
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Top Banner + Null Visibility RAM Control */}
      <div className="bg-gradient-to-br from-[#0d131c] via-[#101622] to-[#0a0e14] border border-cyan-500/30 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-300">
              <Blocks className="w-4 h-4" />
              Explorador Blockchain · Zero-Trust · Contratos .SOL · Disco &amp; Visibilidad Nula
            </div>
            <h3 className="text-xl font-bold text-white">
              Comprensión Total de la Cadena y Seguridad Local
            </h3>
            <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
              {data?.honestSummary}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setNullVisibility((prev) => !prev)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                nullVisibility
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                  : 'bg-amber-500/20 border-amber-500/40 text-amber-200'
              }`}
            >
              {nullVisibility ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              {nullVisibility ? 'Visibilidad Nula: ACTIVA' : 'Datos Visibles (Bajo Demanda)'}
            </button>

            <button
              type="button"
              onClick={handlePurgeEphemeralRam}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-rose-500/20 border border-white/10 text-slate-200 hover:text-rose-200 text-xs font-semibold transition cursor-pointer"
              title="Limpiar datos efímeros en RAM"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Purgar RAM
            </button>

            <button
              type="button"
              onClick={fetchOverview}
              disabled={loading}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 cursor-pointer"
              title="Re-verificar todo"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Sub-navigation */}
        <div className="flex flex-wrap gap-1.5 pt-2 border-t border-white/10">
          {[
            { id: 'architecture', label: '1. Quantum Ledger vs Puentes', icon: GitBranch },
            { id: 'chain', label: '2. Bloques y Transacciones', icon: Link2 },
            { id: 'validators', label: '3. Validadores Internos vs Externos', icon: ShieldCheck },
            { id: 'solidity', label: '4. Contratos Smart (.SOL)', icon: FileCode2 },
            { id: 'disk', label: '5. Disco, Storage y Stealth-Mirror', icon: HardDrive },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSection(tab.id as any)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  section === tab.id
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40'
                    : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {feedback && (
          <div className="flex items-center gap-2 bg-emerald-950/35 border border-emerald-500/35 rounded-xl p-3 text-xs text-emerald-200">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}
        {error && (
          <div className="flex items-center gap-2 bg-rose-950/35 border border-rose-500/35 rounded-xl p-3 text-xs text-rose-200">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* SECTION 1: FIRST BLOCKCHAIN vs QUANTUM LEDGER vs BRIDGES */}
      {section === 'architecture' && data?.architecture && (
        <div className="space-y-5">
          {/* Plain answer box */}
          <div className="bg-gradient-to-br from-[#0f1724] to-[#0a0f18] border border-cyan-500/35 rounded-2xl p-5 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
              <div className="space-y-1">
                <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-cyan-300">
                  Aclaración Directa de Arquitectura
                </div>
                <h4 className="text-lg font-bold text-white">
                  ¿Qué es la primera blockchain y qué es &quot;Quantum Ledger&quot;?
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
                  Son <strong className="text-white">la misma cadena local</strong>: la tabla SQLite <code className="text-cyan-300">ledger</code> en <code className="text-cyan-300">lumina_ledger.db</code>. Algunas pantallas la llaman <strong className="text-amber-300">&quot;Quantum Ledger&quot;</strong> (o mencionan Amazon QLDB / cifrado post-cuántico NIST), pero hoy funciona con <strong className="text-emerald-300">SHA-256 clásico en local</strong>. La única blockchain pública y descentralizada conectada hoy es <strong className="text-cyan-300">Solana</strong> (solo lectura RPC en vivo).
                </p>
              </div>
              <button
                type="button"
                onClick={handleConnectBridgeSnapshot}
                disabled={connectingBridge}
                className="shrink-0 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-bold transition cursor-pointer"
              >
                <GitBranch className="w-4 h-4" />
                {connectingBridge ? 'Conectando…' : 'Conectar Checkpoint de Puentes'}
              </button>
            </div>
            {data.architecture.bridgeCheckpointCount > 0 && (
              <div className="text-[11px] font-mono text-emerald-300 bg-emerald-950/25 border border-emerald-500/30 rounded-xl px-3 py-2">
                Checkpoints BRIDGE_CHECKPOINT anclados en ledger: <strong>{data.architecture.bridgeCheckpointCount}</strong> · Último hash: {mask(data.architecture.latestCheckpointHash)}
              </div>
            )}
          </div>

          {/* 4 real layers */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {data.architecture.layers.map((layer) => (
              <div
                key={layer.id}
                className={`p-4 rounded-2xl border space-y-2.5 ${
                  layer.status === 'ACTIVO_REAL'
                    ? 'bg-[#0d1117] border-emerald-500/30'
                    : layer.status === 'SEMILLA_DEMO'
                    ? 'bg-amber-950/15 border-amber-500/35'
                    : 'bg-[#0d1117] border-white/10'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-white">{layer.title}</div>
                    <div className="text-[11px] font-mono text-cyan-300 mt-0.5">{layer.realName}</div>
                  </div>
                  <span
                    className={`text-[10px] font-mono font-bold uppercase ${
                      layer.status === 'ACTIVO_REAL'
                        ? 'text-emerald-400'
                        : layer.status === 'SEMILLA_DEMO'
                        ? 'text-amber-300'
                        : 'text-slate-300'
                    }`}
                  >
                    {layer.status === 'ACTIVO_REAL'
                      ? 'ACTIVO REAL'
                      : layer.status === 'SEMILLA_DEMO'
                      ? 'CON DATOS DEMO'
                      : layer.status === 'PARCIAL_REAL'
                      ? 'LISTO / PARCIAL'
                      : 'PENDIENTE EXTERNO'}
                  </span>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{layer.summary}</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[10.5px] font-mono text-slate-400 pt-1 border-t border-white/10">
                  <div>Registros: <span className="text-white">{layer.recordCount}</span></div>
                  <div>Cripto: <span className="text-slate-200">{layer.cryptography}</span></div>
                  <div>Almacén: <span className="text-slate-200">{layer.storage}</span></div>
                  <div>Consenso: <span className="text-slate-200">{layer.consensus}</span></div>
                </div>
              </div>
            ))}
          </div>

          {/* Schema structure of First Blockchain (ledger) */}
          <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
              <h4 className="text-xs font-bold text-white uppercase font-mono">
                Estructura Real de la Primera Blockchain (tabla SQLite: ledger)
              </h4>
              <div className="text-[11px] font-mono text-slate-400">
                Tipos hoy:{' '}
                {data.architecture.ledgerTypeBreakdown.map((t) => `${t.type} (${t.count})`).join(' · ') || 'vacía'}
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {data.architecture.schemaColumns.map((col) => (
                <div key={col.name} className="p-3 rounded-xl bg-black/45 border border-white/10 space-y-1">
                  <div className="flex items-center justify-between gap-2 font-mono text-xs">
                    <span className="font-bold text-cyan-300">{col.name}</span>
                    <span className="text-[10px] text-slate-500">{col.type}</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-snug">{col.role}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Bridge Connections Map */}
          <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-4 space-y-3">
            <div className="border-b border-white/10 pb-2.5">
              <h4 className="text-xs font-bold text-white uppercase font-mono">
                Estado de los Puentes entre Capas
              </h4>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Qué está conectado de verdad, qué tiene datos de ejemplo y qué requiere tu firma externa en Phantom.
              </p>
            </div>
            <div className="space-y-2.5">
              {data.architecture.bridgeLinks.map((link) => (
                <div
                  key={link.id}
                  className={`p-3 rounded-xl border space-y-1 text-xs ${
                    link.status === 'CONECTADO_REAL'
                      ? 'bg-emerald-950/15 border-emerald-500/30'
                      : link.status === 'DESCONECTADO_DEMO'
                      ? 'bg-amber-950/20 border-amber-500/35'
                      : 'bg-black/40 border-white/10'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5 font-semibold text-white">
                      <span>{link.from}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span>{link.to}</span>
                    </div>
                    <span
                      className={`text-[10px] font-mono font-bold uppercase ${
                        link.status === 'CONECTADO_REAL'
                          ? 'text-emerald-400'
                          : link.status === 'DESCONECTADO_DEMO'
                          ? 'text-amber-300'
                          : 'text-slate-300'
                      }`}
                    >
                      {link.status === 'CONECTADO_REAL'
                        ? 'CONECTADO (REAL)'
                        : link.status === 'DESCONECTADO_DEMO'
                        ? 'DATOS DEMO'
                        : link.status === 'PENDIENTE_FIRMA'
                        ? 'PENDIENTE FIRMA PHANTOM'
                        : 'SIN ENLACE AÚN'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-300">{link.evidence}</div>
                  <div className="text-[10.5px] text-cyan-300/90">{link.actionHint}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Comparison Table */}
          <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-4 space-y-3 overflow-x-auto">
            <h4 className="text-xs font-bold text-white uppercase font-mono border-b border-white/10 pb-2.5">
              Comparativa: Primera Blockchain Local vs &quot;Quantum Ledger&quot; vs Solana
            </h4>
            <table className="w-full text-left text-xs min-w-[680px]">
              <thead>
                <tr className="text-[10.5px] font-mono uppercase text-slate-400 border-b border-white/10">
                  <th className="py-2 pr-3">Aspecto</th>
                  <th className="py-2 pr-3 text-emerald-300">Primera Blockchain (ledger)</th>
                  <th className="py-2 pr-3 text-amber-300">&quot;Quantum Ledger&quot; (etiqueta/meta)</th>
                  <th className="py-2 text-cyan-300">Solana (pública real)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {data.architecture.comparisonMatrix.map((row) => (
                  <tr key={row.dimension} className="align-top">
                    <td className="py-2.5 pr-3 font-semibold text-white">{row.dimension}</td>
                    <td className="py-2.5 pr-3 text-slate-300">{row.firstBlockchainLocal}</td>
                    <td className="py-2.5 pr-3 text-slate-300">{row.quantumLedgerConcept}</td>
                    <td className="py-2.5 text-slate-300">{row.solanaPublicChain}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SECTION 2: BLOCKS & TRANSACTIONS */}
      {section === 'chain' && data && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-[#0d1117] border border-white/10 rounded-xl p-4">
              <div className="text-[10px] font-mono uppercase text-slate-400">Bloques en SQLite Ledger</div>
              <div className="text-2xl font-bold font-mono text-white mt-0.5">{data.blockchain.totalBlocks}</div>
            </div>
            <div className="bg-[#0d1117] border border-white/10 rounded-xl p-4">
              <div className="text-[10px] font-mono uppercase text-slate-400">Enlaces SHA-256 Válidos</div>
              <div className="text-2xl font-bold font-mono text-emerald-400 mt-0.5">
                {data.blockchain.validBlocks}/{data.blockchain.totalBlocks}
              </div>
            </div>
            <div className="bg-[#0d1117] border border-white/10 rounded-xl p-4">
              <div className="text-[10px] font-mono uppercase text-slate-400">Integridad de Cadena</div>
              <div className={`text-sm font-bold font-mono mt-1.5 ${data.blockchain.chainIntact ? 'text-emerald-300' : 'text-rose-300'}`}>
                {data.blockchain.chainIntact ? 'INTACTA ✓' : 'ALTERADA ✕'}
              </div>
            </div>
            <div className="bg-[#0d1117] border border-white/10 rounded-xl p-4">
              <div className="text-[10px] font-mono uppercase text-slate-400">Docs Set DIAN / Bridge</div>
              <div className="text-2xl font-bold font-mono text-cyan-300 mt-0.5">
                {data.blockchain.testSetDocuments.length} / {data.blockchain.bridgeTransfers.length}
              </div>
            </div>
          </div>

          {/* Plain-Spanish explanation */}
          <div className="bg-black/40 border border-white/10 rounded-xl p-4 text-xs text-slate-300 leading-relaxed">
            <strong className="text-white">¿Cómo funciona esta cadena de bloques?</strong> Cada registro nuevo toma el{' '}
            <code className="text-cyan-300">hash</code> del bloque anterior (<code className="text-cyan-300">prev_hash</code>),
            lo mezcla con su número, fecha, tipo y datos, y calcula una huella única <strong className="text-emerald-300">SHA-256</strong>.
            Si alguien altera aunque sea una letra en un bloque viejo, su huella deja de coincidir y toda la cadena lo delata de inmediato.
          </div>

          {/* Block list */}
          <div className="space-y-2.5">
            {data.blockchain.blocks.map((block) => (
              <div
                key={block.id}
                className={`p-4 rounded-xl border space-y-2 ${
                  block.blockValid
                    ? 'bg-[#0d1117] border-emerald-500/25'
                    : 'bg-rose-950/25 border-rose-500/45'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-xs font-bold text-cyan-300">Bloque #{block.id}</span>
                    <span className="text-xs font-semibold text-white">{block.type}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{block.timestamp}</span>
                  </div>
                  <span
                    className={`text-[10px] font-mono font-bold uppercase ${
                      block.blockValid ? 'text-emerald-400' : 'text-rose-400'
                    }`}
                  >
                    {block.blockValid ? 'ENLACE SHA-256 VÁLIDO' : 'DISCREPANCIA DETECTADA'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] font-mono">
                  <div className="bg-black/50 rounded-lg px-3 py-1.5 text-slate-400 truncate">
                    prev_hash: <span className="text-slate-200">{mask(block.prevHash)}</span>
                  </div>
                  <div className="bg-black/50 rounded-lg px-3 py-1.5 text-slate-400 truncate">
                    hash: <span className="text-emerald-300">{mask(block.storedHash)}</span>
                  </div>
                </div>

                <div className="text-[11px] font-mono text-slate-400 bg-black/30 rounded-lg px-3 py-2 break-all">
                  {nullVisibility ? 'Datos ocultos por modo Visibilidad Nula (pulsa "Datos Visibles" arriba para inspeccionar).' : block.dataPreview}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 2: INTERNAL VS EXTERNAL VALIDATORS */}
      {section === 'validators' && data && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {(['INTERNAL', 'EXTERNAL'] as const).map((scope) => (
            <div key={scope} className="bg-[#0d1117] border border-white/10 rounded-2xl p-5 space-y-3">
              <div className="border-b border-white/10 pb-2.5">
                <h4 className="text-sm font-bold text-white uppercase font-mono">
                  {scope === 'INTERNAL'
                    ? 'Validadores Internos (Corren aquí en local)'
                    : 'Validadores Externos (Red / Entidad Oficial)'}
                </h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {scope === 'INTERNAL'
                    ? 'Verificaciones criptográficas, estructurales XML UBL DIAN y de seguridad que sí podemos probar sin terceros.'
                    : 'Verificaciones que dependen de RPCs públicos, certificados privados .p12 o portales gubernamentales.'}
                </p>
              </div>

              <div className="space-y-2.5">
                {data.validators
                  .filter((v) => v.scope === scope)
                  .map((v) => (
                    <div
                      key={v.id}
                      className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                        v.status === 'PASS'
                          ? 'bg-emerald-950/15 border-emerald-500/25'
                          : v.status === 'FAIL'
                          ? 'bg-rose-950/25 border-rose-500/40'
                          : v.status === 'WARN'
                          ? 'bg-amber-950/15 border-amber-500/25'
                          : 'bg-black/40 border-white/10'
                      }`}
                    >
                      {v.status === 'PASS' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      ) : v.status === 'FAIL' ? (
                        <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      )}
                      <div className="space-y-0.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-white">{v.name}</span>
                          <span className="text-[9.5px] font-mono text-slate-400 uppercase">{v.category}</span>
                        </div>
                        <div className="text-[11px] text-slate-300 leading-relaxed">{v.detail}</div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* SECTION 3: SOLIDITY SMART CONTRACTS (.SOL) */}
      {section === 'solidity' && data && (
        <div className="space-y-5">
          <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="bg-black/40 border border-amber-500/25 rounded-xl p-3.5 space-y-1">
              <div className="text-[10px] font-mono uppercase text-amber-300">Archivos Solidity (.sol) en Repo</div>
              <div className="text-2xl font-bold font-mono text-white">
                {data.configAudit.repositoryFiles.solidityFiles.length}
              </div>
              <div className="text-[11px] text-slate-400">
                {data.configAudit.repositoryFiles.solidityFiles.length === 0
                  ? 'No hay contratos .sol guardados todavía en este proyecto.'
                  : data.configAudit.repositoryFiles.solidityFiles.join(', ')}
              </div>
            </div>
            <div className="bg-black/40 border border-cyan-500/25 rounded-xl p-3.5 space-y-1">
              <div className="text-[10px] font-mono uppercase text-cyan-300">Archivos Rust (.rs) en Repo</div>
              <div className="text-2xl font-bold font-mono text-white">
                {data.configAudit.repositoryFiles.rustFiles.length}
              </div>
              <div className="text-[11px] text-slate-400 truncate">
                {data.configAudit.repositoryFiles.rustFiles.join(', ') || 'Ninguno'}
              </div>
            </div>
            <div className="bg-black/40 border border-white/10 rounded-xl p-3.5 space-y-1">
              <div className="text-[10px] font-mono uppercase text-slate-400">Infraestructura (Terraform)</div>
              <div className="text-sm font-bold font-mono text-white mt-1">
                {data.configAudit.repositoryFiles.terraformWorkflowExists
                  ? '.github/workflows/terraform.yml'
                  : 'No detectado'}
              </div>
              <div className="text-[11px] text-slate-400">
                Plantilla CI/CD (requiere main.tf y cuenta Terraform Cloud).
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            <div className="xl:col-span-6 bg-[#0d1117] border border-white/10 rounded-2xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                <h4 className="text-xs font-bold text-white uppercase font-mono">
                  Auditor Estático Solidity (.sol)
                </h4>
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setSolCode(SAMPLE_SOL_TEST);
                      setSolFilename('LuminaRwaSample.sol');
                      handleAuditSolidity(SAMPLE_SOL_TEST, 'LuminaRwaSample.sol');
                    }}
                    className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-[10px] text-amber-300 cursor-pointer"
                  >
                    Probar Ejemplo (.sol)
                  </button>
                  <button
                    type="button"
                    onClick={() => solFileRef.current?.click()}
                    className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/35 text-[10px] text-emerald-300 cursor-pointer"
                  >
                    <FileUp className="w-3 h-3" /> Subir .sol
                  </button>
                  <input
                    ref={solFileRef}
                    type="file"
                    accept=".sol,.txt"
                    onChange={handleSolFileUpload}
                    className="hidden"
                  />
                </div>
              </div>

              <textarea
                value={solCode}
                onChange={(e) => setSolCode(e.target.value)}
                spellCheck={false}
                placeholder="Pega aquí el código fuente Solidity (.sol) de tu contrato para revisar reentrancia, tx.origin, delegatecall, selfdestruct y estándares..."
                className="w-full min-h-[280px] bg-black/70 border border-white/10 rounded-xl p-3 text-[11px] font-mono text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50"
              />

              <button
                type="button"
                onClick={() => handleAuditSolidity()}
                disabled={auditingSol || !solCode.trim()}
                className="w-full py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-bold transition cursor-pointer"
              >
                {auditingSol ? 'Auditando…' : 'Auditar Contrato .SOL'}
              </button>
            </div>

            <div className="xl:col-span-6 bg-[#0d1117] border border-white/10 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <h4 className="text-xs font-bold text-white uppercase font-mono">
                  Resultado de Seguridad Solidity
                </h4>
                {solReport && (
                  <span className={`font-mono text-sm font-bold ${solReport.score >= 80 ? 'text-emerald-400' : solReport.score >= 50 ? 'text-amber-300' : 'text-rose-400'}`}>
                    {solReport.score}/100
                  </span>
                )}
              </div>

              {!solReport ? (
                <div className="p-8 text-center text-xs text-slate-500">
                  Pega o sube un contrato <code className="text-slate-300">.sol</code> (o pulsa &quot;Probar Ejemplo&quot;) para detectar vulnerabilidades comunes al instante.
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono bg-black/40 border border-white/10 rounded-xl p-3">
                    <div>Pragma: <span className="text-white">{solReport.pragmaVersion || 'Ausente'}</span></div>
                    <div>SPDX: <span className={solReport.hasSpdxLicense ? 'text-emerald-300' : 'text-amber-300'}>{solReport.hasSpdxLicense ? 'Sí' : 'No'}</span></div>
                    <div className="col-span-2 truncate">Contratos: <span className="text-cyan-300">{solReport.contractsFound.join(', ') || 'Ninguno'}</span></div>
                  </div>

                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {solReport.findings.map((f, idx) => (
                      <div
                        key={`${f.code}-${idx}`}
                        className={`p-3 rounded-xl border text-xs space-y-1 ${
                          f.severity === 'HIGH'
                            ? 'bg-rose-950/25 border-rose-500/40'
                            : f.severity === 'MEDIUM'
                            ? 'bg-amber-950/20 border-amber-500/35'
                            : 'bg-black/40 border-white/10'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-white flex items-center gap-1.5">
                            {f.severity === 'HIGH' ? <ShieldAlert className="w-3.5 h-3.5 text-rose-400" /> : <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />}
                            {f.title}
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            {f.severity}{f.line ? ` · L${f.line}` : ''}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-300">{f.detail}</p>
                        <p className="text-[10.5px] text-amber-300/90">Recomendación: {f.recommendation}</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-[10.5px] text-slate-500">{solReport.disclaimer}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 4: DISK, BROWSER STORAGE & STEALTH-MIRROR CONFIG */}
      {section === 'disk' && data && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-white font-mono uppercase">
                <HardDrive className="w-4 h-4 text-cyan-400" />
                Disco del Servidor
              </div>
              <div className="text-xl font-bold font-mono text-white">
                {formatBytes(data.disk.filesystem.usedBytes)} / {formatBytes(data.disk.filesystem.totalBytes)}
              </div>
              <div className="w-full h-2 bg-black/60 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 rounded-full"
                  style={{ width: `${Math.max(2, data.disk.filesystem.usedPct)}%` }}
                />
              </div>
              <div className="text-[11px] text-slate-400 font-mono">
                Libre: {formatBytes(data.disk.filesystem.freeBytes)} ({data.disk.filesystem.usedPct}% usado)
              </div>
            </div>

            <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-white font-mono uppercase">
                <Database className="w-4 h-4 text-emerald-400" />
                Salud SQLite en Disco
              </div>
              <div className="text-xl font-bold font-mono text-emerald-400">
                quick_check: {data.disk.sqlite.quickCheck}
              </div>
              <div className="text-[11px] text-slate-300 font-mono">
                Modo: {data.disk.sqlite.journalMode.toUpperCase()} · Total DB: {formatBytes(data.disk.totalDbBytes)}
              </div>
              <div className="text-[11px] text-amber-300">
                Persistencia en disco ACTIVA (protege facturas y registros).
              </div>
            </div>

            <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-white font-mono uppercase">
                <Lock className="w-4 h-4 text-amber-400" />
                Huella en Navegador (Hoy)
              </div>
              <div className="space-y-1 text-xs font-mono text-slate-200">
                <div>localStorage keys: <strong className={browserFootprint.localStorageKeys === 0 ? 'text-emerald-400' : 'text-amber-300'}>{browserFootprint.localStorageKeys}</strong></div>
                <div>sessionStorage keys: <strong className={browserFootprint.sessionStorageKeys === 0 ? 'text-emerald-400' : 'text-amber-300'}>{browserFootprint.sessionStorageKeys}</strong></div>
                <div>cookies visibles: <strong className={browserFootprint.cookiesCount === 0 ? 'text-emerald-400' : 'text-amber-300'}>{browserFootprint.cookiesCount}</strong></div>
              </div>
              <div className="text-[10.5px] text-slate-400">
                Este panel no guarda nada en navegador (100% RAM).
              </div>
            </div>
          </div>

          {/* DB Files Table */}
          <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-4 space-y-3">
            <h4 className="text-xs font-bold text-white uppercase font-mono">
              Archivos SQLite en Disco
            </h4>
            <div className="space-y-2">
              {data.disk.dbFiles.map((f) => (
                <div
                  key={f.name}
                  className="p-3 rounded-xl bg-black/40 border border-white/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs"
                >
                  <div className="space-y-0.5">
                    <div className="font-mono font-semibold text-white">
                      {f.name}{' '}
                      {f.name.includes('corrupt') && f.exists && (
                        <span className="text-[10px] text-amber-300 font-bold ml-1">(respaldo antiguo)</span>
                      )}
                    </div>
                    <div className="text-[11px] text-slate-400">{f.note}</div>
                  </div>
                  <div className="font-mono text-cyan-300 shrink-0">
                    {f.exists ? formatBytes(f.sizeBytes) : 'No existe'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Honest Stealth-Mirror Config Comparison */}
          <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
              <h4 className="text-xs font-bold text-white uppercase font-mono">
                Comparativa Realidad vs Config Adjunto (stealth-mirror.json)
              </h4>
              {data.configAudit.configExists && (
                <a
                  href={data.configAudit.configAssetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[11px] font-mono text-cyan-300 hover:text-cyan-200 underline"
                >
                  Ver JSON adjunto
                </a>
              )}
            </div>

            <div className="space-y-2.5">
              {data.configAudit.comparisons.map((c) => (
                <div key={c.setting} className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-cyan-300 font-semibold">{c.setting}</span>
                    <span
                      className={`text-[10px] font-mono font-bold uppercase ${
                        c.realityStatus === 'IMPLEMENTADO'
                          ? 'text-emerald-400'
                          : c.realityStatus === 'PARCIAL'
                          ? 'text-cyan-300'
                          : c.realityStatus === 'CONFLICTO_DISCO'
                          ? 'text-amber-300'
                          : 'text-rose-300'
                      }`}
                    >
                      {c.realityStatus}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono">Valor pedido: {c.configuredValue}</div>
                  <div className="text-[11px] text-slate-200 leading-relaxed">{c.explanation}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
