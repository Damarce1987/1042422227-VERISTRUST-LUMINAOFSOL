import React, { useState, useEffect, useMemo } from 'react';
import {
  Cpu,
  ShieldCheck,
  Lock,
  AlertTriangle,
  Search,
  RefreshCw,
  CheckCircle2,
  Layers,
  Terminal,
  Plus,
  ExternalLink,
  Copy,
  Check
} from 'lucide-react';

type UpgradeModel = 'VALIDATOR_SOFTWARE_ONLY' | 'UPGRADE_AUTHORITY_ACTIVE' | 'IMMUTABLE_REVOKED';

interface HierarchyNode {
  id: string;
  program_id: string;
  name: string;
  role: 'ROOT_LOADER' | 'BUILTIN_PROGRAM' | 'PROGRAM_LOADER';
  owner_program_id: string;
  upgrade_mechanism: string;
  status: string;
  summary: string;
}

interface LifecycleStage {
  step: string;
  title: string;
  loader: string;
  description: string;
}

interface ProgramRecord {
  id: string;
  program_id: string;
  name: string;
  category: string;
  owner_loader: string;
  executable: number;
  upgrade_model: UpgradeModel;
  program_data_account: string | null;
  upgrade_authority: string | null;
  data_len_bytes: number;
  lamports: number;
  last_deployed_slot: number;
  risk_verdict: string;
  notes: string;
}

interface InspectionResult {
  id: string;
  programId: string;
  name: string;
  cluster: string;
  verificationSource: string;
  ownerLoader: string;
  executable: boolean;
  upgradeModel: UpgradeModel;
  upgradeAuthority: string | null;
  programDataAccount: string | null;
  lastDeployedSlot: number | null;
  dataLenBytes: number;
  lamports: number;
  governanceVerdict: string;
  upgradePolicySummary: string;
  inspectedAt: string;
}

interface InspectionHistoryRow {
  id: string;
  program_id: string;
  cluster: string;
  verification_source: string;
  owner_loader: string;
  executable: number;
  upgrade_model: UpgradeModel;
  upgrade_authority: string | null;
  last_deployed_slot: number | null;
  governance_verdict: string;
  inspected_at: string;
}

const UPGRADE_META: Record<
  UpgradeModel,
  {
    label: string;
    shortLabel: string;
    textColor: string;
    surfaceStyle: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  VALIDATOR_SOFTWARE_ONLY: {
    label: 'Solo Actualizable vía Validator Software Upgrade',
    shortLabel: 'Validator Upgrade Only',
    textColor: 'text-cyan-400',
    surfaceStyle: 'border-cyan-500/35 bg-cyan-950/15',
    icon: Cpu
  },
  IMMUTABLE_REVOKED: {
    label: 'Bytecode Inmutable (Sin Upgrade Authority)',
    shortLabel: 'Inmutable (--final)',
    textColor: 'text-emerald-400',
    surfaceStyle: 'border-emerald-500/35 bg-emerald-950/15',
    icon: Lock
  },
  UPGRADE_AUTHORITY_ACTIVE: {
    label: 'Upgrade Authority Activa (Mutabilidad Controlada)',
    shortLabel: 'Authority Activa',
    textColor: 'text-amber-400',
    surfaceStyle: 'border-amber-500/35 bg-amber-950/15',
    icon: AlertTriangle
  }
};

const QUICK_PRESETS = [
  { label: 'NativeLoader', id: 'NativeLoader1111111111111111111111111111111' },
  { label: 'System', id: '11111111111111111111111111111111' },
  { label: 'Stake', id: 'Stake11111111111111111111111111111111111111' },
  { label: 'Vote', id: 'Vote111111111111111111111111111111111111111' },
  { label: 'BPFLoaderUpgradeable', id: 'BPFLoaderUpgradeab1e11111111111111111111111' },
  { label: 'SPL Token', id: 'TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA' },
  { label: 'Token-2022', id: 'TokenzQdBNbLqP5VEhdkAS6EPFLC1PHnBqCXEpPxuEb' }
];

export const SolanaProgramLoaderAuditView: React.FC = () => {
  const [nativeLoaderId, setNativeLoaderId] = useState<string>('NativeLoader1111111111111111111111111111111');
  const [hierarchyNodes, setHierarchyNodes] = useState<HierarchyNode[]>([]);
  const [lifecycleStages, setLifecycleStages] = useState<LifecycleStage[]>([]);
  const [programs, setPrograms] = useState<ProgramRecord[]>([]);
  const [recentInspections, setRecentInspections] = useState<InspectionHistoryRow[]>([]);
  const [stats, setStats] = useState({
    totalPrograms: 0,
    nativeBuiltinCount: 0,
    upgradeableCount: 0,
    immutableCount: 0
  });

  const [loading, setLoading] = useState<boolean>(true);
  const [inspecting, setInspecting] = useState<boolean>(false);
  const [programIdInput, setProgramIdInput] = useState<string>('NativeLoader1111111111111111111111111111111');
  const [clusterMode, setClusterMode] = useState<'mainnet-beta' | 'registry'>('mainnet-beta');
  const [inspectionResult, setInspectionResult] = useState<InspectionResult | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Registry Filters
  const [upgradeFilter, setUpgradeFilter] = useState<'ALL' | UpgradeModel>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Register custom program form
  const [showRegisterForm, setShowRegisterForm] = useState<boolean>(false);
  const [newProgId, setNewProgId] = useState<string>('');
  const [newProgName, setNewProgName] = useState<string>('');
  const [newProgLoader, setNewProgLoader] = useState<string>('BPFLoaderUpgradeab1e11111111111111111111111');
  const [newProgAuthority, setNewProgAuthority] = useState<string>('');
  const [newProgNotes, setNewProgNotes] = useState<string>('');
  const [savingNewProg, setSavingNewProg] = useState<boolean>(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [hierRes, regRes] = await Promise.all([
        fetch('/api/solana-programs/hierarchy'),
        fetch('/api/solana-programs/registry')
      ]);
      const hierJson = await hierRes.json();
      const regJson = await regRes.json();

      if (hierJson.success) {
        setNativeLoaderId(hierJson.nativeLoaderId || nativeLoaderId);
        setHierarchyNodes(hierJson.nodes || []);
        setLifecycleStages(hierJson.lifecycleStages || []);
      }
      if (regJson.success) {
        setPrograms(regJson.programs || []);
        setRecentInspections(regJson.recentInspections || []);
        if (regJson.stats) setStats(regJson.stats);
      }
    } catch {
      setErrorMsg('No se pudo cargar la jerarquía de Native Loader y el registro Solana.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleCopy = (value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedId(value);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const inspectProgram = async (targetId: string, clusterOverride?: 'mainnet-beta' | 'registry') => {
    const clean = targetId.trim();
    if (!clean) return;
    setProgramIdInput(clean);
    setInspecting(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/solana-programs/inspect', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          programId: clean,
          cluster: clusterOverride || clusterMode
        })
      });
      const data = await res.json();
      if (data.success && data.inspection) {
        setInspectionResult(data.inspection);
        const regRes = await fetch('/api/solana-programs/registry');
        const regJson = await regRes.json();
        if (regJson.success) {
          setRecentInspections(regJson.recentInspections || []);
        }
      } else {
        setErrorMsg(data.error || 'Error inspeccionando el programa en Solana.');
      }
    } catch {
      setErrorMsg('Error de conexión con /api/solana-programs/inspect.');
    } finally {
      setInspecting(false);
    }
  };

  const handleInspectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await inspectProgram(programIdInput);
  };

  const handleRegisterProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingNewProg(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/solana-programs/registry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          programId: newProgId,
          name: newProgName,
          category: 'LUMINAX_ECOSYSTEM',
          ownerLoader: newProgLoader,
          upgradeAuthority: newProgAuthority || null,
          notes: newProgNotes
        })
      });
      const data = await res.json();
      if (data.success) {
        setShowRegisterForm(false);
        setNewProgId('');
        setNewProgName('');
        setNewProgAuthority('');
        setNewProgNotes('');
        await loadAll();
      } else {
        setErrorMsg(data.error || 'No se pudo registrar el programa.');
      }
    } catch {
      setErrorMsg('Error registrando programa en el inventario.');
    } finally {
      setSavingNewProg(false);
    }
  };

  const builtins = useMemo(
    () => hierarchyNodes.filter((n) => n.role === 'BUILTIN_PROGRAM'),
    [hierarchyNodes]
  );

  const loaders = useMemo(
    () => hierarchyNodes.filter((n) => n.role === 'PROGRAM_LOADER'),
    [hierarchyNodes]
  );

  const filteredPrograms = useMemo(() => {
    return programs.filter((p) => {
      const matchesModel = upgradeFilter === 'ALL' || p.upgrade_model === upgradeFilter;
      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.program_id.toLowerCase().includes(q) ||
        p.owner_loader.toLowerCase().includes(q);
      return matchesModel && matchesSearch;
    });
  }, [programs, upgradeFilter, searchTerm]);

  const activeMeta = inspectionResult ? UPGRADE_META[inspectionResult.upgradeModel] : null;
  const ActiveIcon = activeMeta?.icon || ShieldCheck;

  return (
    <div className="space-y-6 text-slate-100">
      {/* Header & Native Loader Baseline */}
      <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-400 font-mono">
            <span>{nativeLoaderId}</span>
            <span aria-hidden="true">·</span>
            <span>Builtins (System, Stake, Vote)</span>
            <span aria-hidden="true">·</span>
            <span>BPF / Loader v4</span>
            <span aria-hidden="true">·</span>
            <a
              href="https://solana.com/docs/core/programs/program-deployment"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-slate-300 hover:text-white underline underline-offset-4"
            >
              <span>Solana Program Deployment Docs</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-400 shrink-0" />
            <span>Auditoría de Despliegue Solana &amp; Native Loader</span>
          </h2>
          <p className="text-xs text-gray-400 max-w-3xl leading-relaxed">
            Verifica la cadena de propiedad desde <span className="font-mono text-slate-200">{nativeLoaderId}</span> (actualizable únicamente mediante actualización del software del validador) hacia builtins, loaders BPF/v4 y autoridades de actualización de programas LuminaX.
          </p>
        </div>

        <div className="grid grid-cols-4 gap-4 border-t lg:border-t-0 lg:border-l border-white/10 pt-3 lg:pt-0 lg:pl-6 font-mono tabular-nums text-xs shrink-0">
          <div>
            <span className="text-[11px] text-gray-400 block font-sans">Auditados</span>
            <span className="text-lg font-bold text-white">{stats.totalPrograms}</span>
          </div>
          <div>
            <span className="text-[11px] text-gray-400 block font-sans">Native Builtins</span>
            <span className="text-lg font-bold text-cyan-400">{stats.nativeBuiltinCount}</span>
          </div>
          <div>
            <span className="text-[11px] text-gray-400 block font-sans">Upgradeables</span>
            <span className="text-lg font-bold text-amber-400">{stats.upgradeableCount}</span>
          </div>
          <div>
            <span className="text-[11px] text-gray-400 block font-sans">Inmutables</span>
            <span className="text-lg font-bold text-emerald-400">{stats.immutableCount}</span>
          </div>
        </div>
      </div>

      {/* Interactive On-Chain / Registry Verifier */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <form
          onSubmit={handleInspectSubmit}
          className="lg:col-span-5 bg-[#0E1118] border border-white/10 rounded-2xl p-5 space-y-4"
        >
          <div className="border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-white">Inspector de Program ID &amp; Loader</h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Consulta on-chain en Mainnet-Beta (`getAccountInfo`) o en el inventario soberano para validar owner loader, ejecutabilidad y autoridad de actualización.
            </p>
          </div>

          <div className="space-y-1.5 text-xs">
            <label htmlFor="solana-program-id" className="text-gray-300 font-semibold block">
              Program ID / Dirección Base58
            </label>
            <input
              id="solana-program-id"
              type="text"
              value={programIdInput}
              onChange={(e) => setProgramIdInput(e.target.value)}
              placeholder="Ej: NativeLoader1111111111111111111111111111111"
              className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2.5 text-xs font-mono text-slate-100 placeholder-gray-500 focus:outline-none focus:border-cyan-500/50"
            />
          </div>

          <div className="space-y-1.5 text-xs">
            <span className="text-gray-400 text-[11px] block">Accesos rápidos de verificación:</span>
            <div className="flex flex-wrap gap-1.5">
              {QUICK_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => inspectProgram(preset.id)}
                  className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono transition-colors whitespace-nowrap cursor-pointer ${
                    programIdInput === preset.id
                      ? 'bg-cyan-500/15 border-cyan-500/45 text-cyan-200 font-semibold'
                      : 'bg-black/40 border-white/10 text-gray-300 hover:text-white hover:border-white/20'
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <span className="text-gray-300 font-semibold block">Modo de Verificación</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setClusterMode('mainnet-beta')}
                className={`px-3 py-2 rounded-xl border text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  clusterMode === 'mainnet-beta'
                    ? 'bg-cyan-500/15 border-cyan-500/45 text-cyan-200 font-semibold'
                    : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                }`}
              >
                Mainnet-Beta RPC Live
              </button>
              <button
                type="button"
                onClick={() => setClusterMode('registry')}
                className={`px-3 py-2 rounded-xl border text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  clusterMode === 'registry'
                    ? 'bg-cyan-500/15 border-cyan-500/45 text-cyan-200 font-semibold'
                    : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                }`}
              >
                Inventario Local LuminaX
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={inspecting}
            className="w-full py-2.5 px-4 bg-cyan-600 hover:bg-cyan-500 text-black font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
          >
            {inspecting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Consultando Cuenta Ejecutable...</span>
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                <span>Verificar Loader &amp; Autoridad</span>
              </>
            )}
          </button>
        </form>

        {/* Right: Inspection Verdict */}
        <div className="lg:col-span-7 space-y-5">
          {inspectionResult && activeMeta ? (
            <div className={`border rounded-2xl p-5 space-y-4 ${activeMeta.surfaceStyle}`}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-white/10 pb-4">
                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-gray-400 tabular-nums">
                    <span>{inspectionResult.verificationSource}</span>
                    <span aria-hidden="true">·</span>
                    <span>executable: {inspectionResult.executable ? 'true' : 'false'}</span>
                    {inspectionResult.lastDeployedSlot ? (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>Slot {inspectionResult.lastDeployedSlot.toLocaleString()}</span>
                      </>
                    ) : null}
                  </div>
                  <h3 className={`text-base font-bold flex items-center gap-2 ${activeMeta.textColor}`}>
                    <ActiveIcon className="w-5 h-5 shrink-0" />
                    <span>{activeMeta.label}</span>
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-white font-semibold pt-0.5">
                    <span>{inspectionResult.name}</span>
                  </div>
                </div>

                <div className="text-left sm:text-right font-mono tabular-nums text-xs shrink-0">
                  <span className="text-[11px] text-gray-400 block font-sans">Espacio / Lamports</span>
                  <span className="text-slate-100 font-semibold">
                    {inspectionResult.dataLenBytes.toLocaleString()} B · {inspectionResult.lamports.toLocaleString()} lamports
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <span className="text-[11px] text-gray-400 font-semibold block">Program ID Consultado</span>
                  <div className="flex items-center gap-2 font-mono text-slate-100 break-all">
                    <span>{inspectionResult.programId}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(inspectionResult.programId)}
                      className="text-gray-400 hover:text-white shrink-0 cursor-pointer"
                      aria-label="Copiar Program ID"
                    >
                      {copiedId === inspectionResult.programId ? (
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] text-gray-400 font-semibold block">Owner Loader</span>
                  <p className="font-mono text-cyan-200 break-all">{inspectionResult.ownerLoader}</p>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] text-gray-400 font-semibold block">Upgrade Authority</span>
                  <p className="font-mono text-slate-200 break-all">
                    {inspectionResult.upgradeAuthority || 'None (Revocada / Inmutable)'}
                  </p>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] text-gray-400 font-semibold block">ProgramData Account (PDA)</span>
                  <p className="font-mono text-slate-300 break-all">
                    {inspectionResult.programDataAccount || 'N/A (Cuenta única o Builtin nativo)'}
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-black/45 border border-white/10 rounded-xl text-xs text-slate-200 leading-relaxed space-y-1">
                <div className="font-semibold text-white">Dictamen de Gobernanza &amp; Seguridad:</div>
                <p>{inspectionResult.governanceVerdict}</p>
                <p className="text-[11px] text-gray-400">{inspectionResult.upgradePolicySummary}</p>
              </div>
            </div>
          ) : (
            <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-6 space-y-4">
              <div className="flex items-start gap-3">
                <Terminal className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-white">
                    Modelo de Propiedad y Actualización en Solana
                  </h3>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    <span className="font-mono text-slate-200">{nativeLoaderId}</span> es el cargador raíz del runtime. Es dueño de los builtins (<span className="text-slate-200">System, Stake, Vote</span>) y de los demás cargadores (<span className="text-slate-200">BPFLoader1, BPFLoader2, BPFLoaderUpgradeable, LoaderV4</span>). A diferencia de los contratos de usuario, ni el Native Loader ni los builtins tienen <span className="font-mono text-slate-200">upgrade_authority</span> on-chain: solo se actualizan mediante actualización del software del validador.
                  </p>
                </div>
              </div>
              <div className="pt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => inspectProgram(nativeLoaderId)}
                  className="px-4 py-2 bg-white/10 hover:bg-white/15 text-white text-xs font-semibold rounded-xl transition-colors whitespace-nowrap cursor-pointer"
                >
                  Inspeccionar NativeLoader111... ahora
                </button>
              </div>
            </div>
          )}

          {/* Recent Inspection History */}
          {recentInspections.length > 0 && (
            <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <h3 className="text-xs font-bold text-white">Historial de Inspecciones On-Chain</h3>
                <span className="text-[11px] font-mono tabular-nums text-gray-400">
                  {recentInspections.length} consultas
                </span>
              </div>
              <div className="divide-y divide-white/10">
                {recentInspections.slice(0, 5).map((row) => {
                  const meta = UPGRADE_META[row.upgrade_model] || UPGRADE_META.IMMUTABLE_REVOKED;
                  const RowIcon = meta.icon;
                  return (
                    <button
                      key={row.id}
                      type="button"
                      onClick={() => inspectProgram(row.program_id, 'registry')}
                      className="w-full py-2.5 px-2 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-white/[0.03] rounded-lg transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-mono text-slate-100 truncate">{row.program_id}</div>
                        <div className="text-[11px] text-gray-400 font-mono tabular-nums flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span>{row.verification_source}</span>
                          <span aria-hidden="true">·</span>
                          <span>Owner: {row.owner_loader.slice(0, 14)}...</span>
                          <span aria-hidden="true">·</span>
                          <span>{row.inspected_at}</span>
                        </div>
                      </div>
                      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 ${meta.textColor}`}>
                        <RowIcon className="w-3.5 h-3.5" />
                        <span>{meta.shortLabel}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Native Loader Ownership Hierarchy & Deployment Lifecycle */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-[#0E1118] border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              <span>Jerarquía de Propiedad del Native Loader</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Haz clic en cualquier builtin o loader para inspeccionar su estado ejecutable y mecanismo de actualización.
            </p>
          </div>

          <div className="space-y-4">
            {/* Builtins owned by NativeLoader */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-cyan-300">
                Programas Builtin (Owner: {nativeLoaderId})
              </div>
              <div className="divide-y divide-white/10 border border-white/10 rounded-xl bg-black/30">
                {builtins.map((node) => (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => inspectProgram(node.program_id)}
                    className="w-full px-3.5 py-2.5 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-white/[0.04] transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white">{node.name}</div>
                      <div className="text-[11px] text-gray-400 mt-0.5">{node.summary}</div>
                    </div>
                    <div className="text-left sm:text-right font-mono text-[11px] text-cyan-300 shrink-0">
                      <div>{node.program_id}</div>
                      <div className="text-gray-400 font-sans">{node.upgrade_mechanism}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Loaders owned by NativeLoader */}
            <div className="space-y-2">
              <div className="text-xs font-semibold text-amber-300">
                Program Loaders (Owner: {nativeLoaderId})
              </div>
              <div className="divide-y divide-white/10 border border-white/10 rounded-xl bg-black/30">
                {loaders.map((node) => (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => inspectProgram(node.program_id)}
                    className="w-full px-3.5 py-2.5 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-white/[0.04] transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white">{node.name}</div>
                      <div className="text-[11px] text-gray-400 mt-0.5">{node.summary}</div>
                    </div>
                    <div className="text-left sm:text-right font-mono text-[11px] text-amber-300 shrink-0">
                      <div>{node.program_id}</div>
                      <div className="text-gray-400 font-sans">{node.upgrade_mechanism}</div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Deployment Lifecycle */}
        <div className="lg:col-span-5 bg-[#0E1118] border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-white">Ciclo de Despliegue &amp; Actualización</h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Flujo técnico de bytecode sBPF frente a programas nativos del validador.
            </p>
          </div>
          <ol className="divide-y divide-white/10">
            {lifecycleStages.map((stage) => (
              <li key={stage.step} className="py-3 first:pt-0 last:pb-0 space-y-1">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-white">
                    <span className="font-mono tabular-nums text-cyan-400 mr-1.5">{stage.step}.</span>
                    {stage.title}
                  </span>
                  <span className="font-mono text-[11px] text-gray-400 shrink-0">{stage.loader}</span>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">{stage.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </div>

      {/* Program Registry & Governance Table */}
      <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h3 className="text-sm font-bold text-white">
              Inventario Auditado de Programas &amp; Autoridades (Solana + LuminaX)
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Supervisa qué programas son nativos de validador, cuáles siguen con autoridad mutable y cuáles están sellados de forma inmutable.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-black/50 p-1 rounded-xl border border-white/10">
              {[
                { id: 'ALL', label: 'Todos' },
                { id: 'VALIDATOR_SOFTWARE_ONLY', label: 'Validator Only' },
                { id: 'UPGRADE_AUTHORITY_ACTIVE', label: 'Upgradeables' },
                { id: 'IMMUTABLE_REVOKED', label: 'Inmutables' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setUpgradeFilter(tab.id as any)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    upgradeFilter === tab.id
                      ? 'bg-cyan-500/20 text-cyan-200'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Filtrar programa o loader..."
                className="bg-black/60 border border-white/10 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 w-48"
              />
            </div>

            <button
              type="button"
              onClick={() => setShowRegisterForm(!showRegisterForm)}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/15 text-white rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Registrar Programa</span>
            </button>
          </div>
        </div>

        {showRegisterForm && (
          <form
            onSubmit={handleRegisterProgram}
            className="p-4 bg-black/40 border border-white/10 rounded-xl grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 items-end text-xs"
          >
            <div>
              <label className="text-[11px] text-gray-400 block mb-1">Program ID (Base58)</label>
              <input
                type="text"
                required
                value={newProgId}
                onChange={(e) => setNewProgId(e.target.value)}
                placeholder="Ej: 9uST9ZT7..."
                className="w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-2 font-mono text-white"
              />
            </div>
            <div>
              <label className="text-[11px] text-gray-400 block mb-1">Nombre del Programa</label>
              <input
                type="text"
                required
                value={newProgName}
                onChange={(e) => setNewProgName(e.target.value)}
                placeholder="Ej: LuminaX RWA Vault"
                className="w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-2 text-white"
              />
            </div>
            <div>
              <label className="text-[11px] text-gray-400 block mb-1">Owner Loader</label>
              <select
                value={newProgLoader}
                onChange={(e) => setNewProgLoader(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-2 text-white"
              >
                <option value="BPFLoaderUpgradeab1e11111111111111111111111">BPFLoaderUpgradeable (v3)</option>
                <option value="BPFLoader2111111111111111111111111111111111">BPFLoader2 (Inmutable)</option>
                <option value="LoaderV411111111111111111111111111111111111">LoaderV4</option>
                <option value="NativeLoader1111111111111111111111111111111">NativeLoader</option>
              </select>
            </div>
            <div>
              <label className="text-[11px] text-gray-400 block mb-1">Upgrade Authority (vacío si es final)</label>
              <input
                type="text"
                value={newProgAuthority}
                onChange={(e) => setNewProgAuthority(e.target.value)}
                placeholder="Pubkey o Multisig"
                className="w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-2 font-mono text-white"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                disabled={savingNewProg}
                className="w-full py-2 px-3 bg-cyan-600 hover:bg-cyan-500 text-black font-bold rounded-lg whitespace-nowrap cursor-pointer disabled:opacity-50"
              >
                {savingNewProg ? 'Guardando...' : 'Guardar & Auditar'}
              </button>
            </div>
          </form>
        )}

        {loading ? (
          <div className="space-y-2 py-4">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-11 bg-white/[0.04] rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filteredPrograms.length === 0 ? (
          <div className="py-8 text-center text-xs text-gray-400 space-y-2">
            <AlertTriangle className="w-5 h-5 text-amber-400 mx-auto" />
            <p>No hay programas que coincidan con el filtro aplicado.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[11px] text-gray-400 font-semibold">
                  <th className="py-2.5 pr-4">Programa &amp; Program ID</th>
                  <th className="py-2.5 px-3">Owner Loader</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Modelo de Actualización</th>
                  <th className="py-2.5 px-3">Autoridad / Mecanismo</th>
                  <th className="py-2.5 pl-3 text-right whitespace-nowrap">Slot / Tamaño</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredPrograms.map((prog) => {
                  const meta = UPGRADE_META[prog.upgrade_model] || UPGRADE_META.IMMUTABLE_REVOKED;
                  const RowIcon = meta.icon;
                  return (
                    <tr
                      key={prog.id}
                      onClick={() => inspectProgram(prog.program_id)}
                      className="hover:bg-white/[0.03] cursor-pointer transition-colors"
                    >
                      <td className="py-3 pr-4">
                        <div className="font-semibold text-white flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>{prog.name}</span>
                        </div>
                        <div className="font-mono text-[11px] text-gray-400 mt-0.5">{prog.program_id}</div>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-cyan-300">
                        {prog.owner_loader}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 font-semibold ${meta.textColor}`}>
                          <RowIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>{meta.shortLabel}</span>
                        </span>
                      </td>
                      <td className="py-3 px-3 font-mono text-[11px] text-gray-300 max-w-xs truncate">
                        {prog.upgrade_authority || 'None (Inmutable)'}
                      </td>
                      <td className="py-3 pl-3 text-right font-mono tabular-nums text-gray-300 whitespace-nowrap">
                        <div>{prog.last_deployed_slot > 0 ? `Slot ${prog.last_deployed_slot.toLocaleString()}` : 'Genesis'}</div>
                        <div className="text-[11px] text-gray-500">{prog.data_len_bytes.toLocaleString()} B</div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
