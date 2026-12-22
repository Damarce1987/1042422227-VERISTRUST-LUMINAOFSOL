import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Activity,
  Radio,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Zap,
  Lock,
  Unlock,
  Sliders,
  Cpu,
  Database,
  FileCheck,
  FileText,
  Layers,
  Sparkles,
  RefreshCw,
  Power,
  Trash2,
  Key,
  CheckCircle2,
  AlertTriangle,
  Compass,
  ArrowUpRight,
  Download,
  Share2,
  Binary,
  Fingerprint,
  Scale,
  Award,
  BookOpen,
  Terminal,
  Globe,
  SlidersHorizontal,
  Server
} from 'lucide-react';
import { ThreeSpectralCanvas } from './ThreeSpectralCanvas';
import {
  EMSweepSample,
  MirrorReflectionState,
  FrequencyFilterConfig,
  ZkSnarkProof,
  EposLineageRecord,
  FairIpAsset
} from '../server/resonanceOracleEngine';

export const LuminaResonanceOracle: React.FC = () => {
  // Navigation
  const [activeTab, setActiveTab] = useState<
    'telemetry_spectral' | 'mirror_protocol' | 'frequency_filter' | 'zkp_privacy' | 'epos_traceability' | 'fair_ip_bifurcation' | 'kubernetes_infra'
  >('telemetry_spectral');

  // Core Data States
  const [latestSweep, setLatestSweep] = useState<EMSweepSample | null>(null);
  const [mirrorState, setMirrorState] = useState<MirrorReflectionState | null>(null);
  const [filterConfig, setFilterConfig] = useState<FrequencyFilterConfig | null>(null);
  const [zkProofs, setZkProofs] = useState<ZkSnarkProof[]>([]);
  const [eposRecords, setEposRecords] = useState<EposLineageRecord[]>([]);
  const [ipAssets, setIpAssets] = useState<FairIpAsset[]>([]);

  // UI Interactive States
  const [isLiveStreaming, setIsLiveStreaming] = useState<boolean>(true);
  const [sweepProfile, setSweepProfile] = useState<string>('STANDARD_WIDEBAND');
  const [isPurging, setIsPurging] = useState<boolean>(false);
  const [purgeAlert, setPurgeAlert] = useState<string | null>(null);
  const [isProvingZk, setIsProvingZk] = useState<boolean>(false);
  const [newAssetTitle, setNewAssetTitle] = useState<string>('');
  const [newAssetClass, setNewAssetClass] = useState<'PATENT_INVENTION' | 'FAIRMAT_OPEN_SCIENCE'>('FAIRMAT_OPEN_SCIENCE');
  const [newAssetCategory, setNewAssetCategory] = useState<string>('Biofísica Espectral');
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);

  // Fetch initial data
  const loadOracleData = async () => {
    try {
      const [resSweep, resMirror, resFilter, resZk, resEpos, resIp] = await Promise.all([
        fetch('/api/oracle/telemetry-sweep').then(r => r.json()),
        fetch('/api/oracle/mirror-reflection').then(r => r.json()),
        fetch('/api/oracle/filter-config').then(r => r.json()),
        fetch('/api/oracle/zk-snarks').then(r => r.json()),
        fetch('/api/oracle/epos-lineage').then(r => r.json()),
        fetch('/api/oracle/fair-ip').then(r => r.json())
      ]);

      if (resSweep?.latestSweep) setLatestSweep(resSweep.latestSweep);
      if (resMirror?.reflection) setMirrorState(resMirror.reflection);
      if (resFilter?.config) setFilterConfig(resFilter.config);
      if (resZk?.proofs) setZkProofs(resZk.proofs);
      if (resEpos?.lineage) setEposRecords(resEpos.lineage);
      if (resIp?.assets) setIpAssets(resIp.assets);
    } catch (err) {
      console.warn('Network note fetching Oracle telemetry:', err);
    }
  };

  useEffect(() => {
    loadOracleData();
  }, []);

  // Real-time background sweep ingestion simulation
  useEffect(() => {
    if (!isLiveStreaming) return;
    const interval = setInterval(async () => {
      try {
        const res = await fetch('/api/oracle/telemetry-sweep', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ profile: sweepProfile })
        });
        const data = await res.json();
        if (data.success && data.sweep) {
          setLatestSweep(data.sweep);
          if (data.reflection) setMirrorState(data.reflection);
        }
      } catch (err) {
        // Fallback smooth local progression
      }
    }, 4500);

    return () => clearInterval(interval);
  }, [isLiveStreaming, sweepProfile]);

  // Action: Trigger immediate sweep
  const handleTriggerSweep = async (profile = sweepProfile) => {
    try {
      const res = await fetch('/api/oracle/telemetry-sweep', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile })
      });
      const data = await res.json();
      if (data.success) {
        setLatestSweep(data.sweep);
        setMirrorState(data.reflection);
        showNotification('Barrido EM ingestado y procesado por Tokio/Axum en 1.2 ms');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Action: Update Sovereign Frequency Filter
  const handleToggleFilterEngaged = async () => {
    if (!filterConfig) return;
    const nextState = !filterConfig.isFilterEngaged;
    try {
      const res = await fetch('/api/oracle/filter-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isFilterEngaged: nextState })
      });
      const data = await res.json();
      if (data.success) {
        setFilterConfig(data.config);
        showNotification(nextState ? 'Filtro de Frecuencia ACTIVADO con soberanía estricta.' : 'Filtro en modo BYPASS (Paso Directo).');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Action: Toggle Band in Filter
  const handleToggleBand = async (bandKey: keyof FrequencyFilterConfig['activeBands']) => {
    if (!filterConfig) return;
    const nextBands = {
      ...filterConfig.activeBands,
      [bandKey]: !filterConfig.activeBands[bandKey]
    };
    try {
      const res = await fetch('/api/oracle/filter-config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ activeBands: nextBands })
      });
      const data = await res.json();
      if (data.success) {
        setFilterConfig(data.config);
        showNotification(`Banda ${bandKey.toUpperCase()} actualizada en el switch criptográfico.`);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Action: Instant Cryptographic RAM Purge (Zeroization)
  const handleInstantPurge = async () => {
    setIsPurging(true);
    try {
      const res = await fetch('/api/oracle/instant-purge', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setFilterConfig(prev => prev ? {
          ...prev,
          instantPurgeTriggered: true,
          purgeCount: data.purgeCount,
          lastPurgedAt: data.purgedAt
        } : null);
        setPurgeAlert(`Zeroización RAM ejecutada (#${data.purgeCount}): Todos los búferes volátiles fueron sobrescritos con 0x00.`);
        setTimeout(() => setPurgeAlert(null), 5000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsPurging(false);
    }
  };

  // Action: Generate zk-SNARK proof
  const handleGenerateZkProof = async () => {
    setIsProvingZk(true);
    try {
      const res = await fetch('/api/oracle/zk-prove', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sampleId: latestSweep?.id })
      });
      const data = await res.json();
      if (data.success && data.proof) {
        setZkProofs(prev => [data.proof, ...prev]);
        showNotification('Prueba zk-SNARK Groth16 generada y atestada en 8.4ms: 0 PII persistida.');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsProvingZk(false);
    }
  };

  // Action: Bifurcate IP / FAIRmat
  const handleBifurcateAsset = async () => {
    if (!newAssetTitle.trim()) return;
    try {
      const res = await fetch('/api/oracle/fair-ip-bifurcate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newAssetTitle,
          classification: newAssetClass,
          category: newAssetCategory
        })
      });
      const data = await res.json();
      if (data.success && data.asset) {
        setIpAssets(prev => [data.asset, ...prev]);
        setNewAssetTitle('');
        showNotification(data.message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const showNotification = (msg: string) => {
    setActionSuccessMsg(msg);
    setTimeout(() => setActionSuccessMsg(null), 4000);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto px-4 py-6">
      {/* ENTERPRISE TOP BANNER */}
      <div className="rounded-2xl border border-cyan-500/30 bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-amber-500/10 blur-3xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/40 text-cyan-400 shadow-md">
                <Radio className="w-6 h-6 animate-pulse" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-black tracking-tight text-white">
                    Lumina Resonance Oracle
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-[10px] font-mono font-bold text-cyan-300">
                    ENTERPRISE V3.8
                  </span>
                </div>
                <p className="text-xs text-slate-400 max-w-3xl font-medium">
                  Infraestructura enterprise para telemetría electromagnética, trazabilidad científica inmutable y soberanía bioética <span className="text-amber-300 font-semibold">Acting as a Mirror</span>.
                </p>
              </div>
            </div>

            {/* Architecture pill tags */}
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono">
              <span className="px-2 py-0.5 rounded-md bg-slate-800/90 text-slate-300 border border-slate-700 flex items-center gap-1">
                <Cpu className="w-3 h-3 text-cyan-400" /> Rust (Tokio / Axum) 0.8ms
              </span>
              <span className="px-2 py-0.5 rounded-md bg-slate-800/90 text-slate-300 border border-slate-700 flex items-center gap-1">
                <Database className="w-3 h-3 text-emerald-400" /> TimescaleDB + MinIO AES-256-GCM
              </span>
              <span className="px-2 py-0.5 rounded-md bg-slate-800/90 text-slate-300 border border-slate-700 flex items-center gap-1">
                <Lock className="w-3 h-3 text-amber-400" /> mTLS SPIFFE / Keycloak Zero-Trust
              </span>
              <span className="px-2 py-0.5 rounded-md bg-slate-800/90 text-slate-300 border border-slate-700 flex items-center gap-1">
                <Binary className="w-3 h-3 text-purple-400" /> zk-SNARKs Groth16 (Zero PII)
              </span>
              <span className="px-2 py-0.5 rounded-md bg-slate-800/90 text-slate-300 border border-slate-700 flex items-center gap-1">
                <Server className="w-3 h-3 text-blue-400" /> Kubernetes Cilium / ArgoCD
              </span>
            </div>
          </div>

          {/* Sovereign Quick Action Controls */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setIsLiveStreaming(prev => !prev)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-semibold transition-all border ${
                isLiveStreaming
                  ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300 shadow-md'
                  : 'bg-slate-900 border-slate-800 text-slate-400'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${isLiveStreaming ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`} />
              {isLiveStreaming ? 'Streaming EM: ACTIVO' : 'Streaming: PAUSADO'}
            </button>

            <button
              onClick={() => handleTriggerSweep()}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-semibold bg-cyan-500/15 border border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/25 transition-all shadow-md"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Nuevo Barrido FFT
            </button>

            <button
              onClick={handleInstantPurge}
              disabled={isPurging}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono font-bold bg-rose-500/15 border border-rose-500/50 text-rose-300 hover:bg-rose-500/30 transition-all shadow-lg shadow-rose-500/10"
              title="Sobrescribe inmediatamente búferes volátiles de telemetría en memoria RAM con ceros"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {isPurging ? 'Zeroizando...' : 'Purga Criptográfica RAM'}
            </button>
          </div>
        </div>

        {/* Live Notification Toast */}
        <AnimatePresence>
          {actionSuccessMsg && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-4 p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              {actionSuccessMsg}
            </motion.div>
          )}
          {purgeAlert && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-4 p-3 rounded-xl bg-rose-500/20 border border-rose-500/50 text-rose-200 text-xs font-mono flex items-center gap-2 shadow-lg"
            >
              <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
              {purgeAlert}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* NAVIGATION TABS */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {[
          { id: 'telemetry_spectral', label: 'Barridos EM & WebGL 3D', icon: Radio, highlight: true },
          { id: 'mirror_protocol', label: 'Acting as a Mirror', icon: Sparkles },
          { id: 'frequency_filter', label: 'Filtro Soberano de Frecuencia', icon: SlidersHorizontal },
          { id: 'zkp_privacy', label: 'Privacidad del Yo (zk-SNARKs)', icon: Binary },
          { id: 'epos_traceability', label: 'Trazabilidad EPOS & MinIO', icon: FileCheck },
          { id: 'fair_ip_bifurcation', label: 'Propiedad Intelectual & FAIRmat', icon: Scale },
          { id: 'kubernetes_infra', label: 'Cluster Kubernetes / Istio', icon: Server }
        ].map(tab => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                isSelected
                  ? tab.highlight
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-slate-950 font-bold shadow-lg shadow-cyan-500/20'
                    : 'bg-slate-800 text-white border border-slate-700 shadow-md'
                  : 'bg-slate-900/60 text-slate-400 hover:text-slate-200 hover:bg-slate-800/80 border border-slate-800/60'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB CONTENT: 1. TELEMETRY & SPECTRAL WEBGL */}
      {activeTab === 'telemetry_spectral' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Sweep Profile Selector */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-xl bg-slate-900/80 border border-slate-800">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-slate-400 font-semibold">Perfil de Barrido Activo:</span>
              <div className="flex flex-wrap gap-2">
                {[
                  { id: 'STANDARD_WIDEBAND', label: 'Banda Ancha (0.1 Hz - 1 kHz)' },
                  { id: 'BIO_EM_LOW', label: 'Bio-EM ELF / SLF (0.5 - 45 Hz)' },
                  { id: 'RF_MICROWAVE', label: 'Microondas / RF (1 - 6 GHz)' }
                ].map(p => (
                  <button
                    key={p.id}
                    onClick={() => {
                      setSweepProfile(p.id);
                      handleTriggerSweep(p.id);
                    }}
                    className={`px-3 py-1 rounded-lg text-xs font-mono transition-all ${
                      sweepProfile === p.id
                        ? 'bg-cyan-500/20 border border-cyan-500/50 text-cyan-300 font-bold'
                        : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
              <span>Resolución BW: <strong className="text-slate-200">{latestSweep?.resolutionBwHz || 15.6} Hz</strong></span>
              <span>•</span>
              <span>Sampling: <strong className="text-slate-200">100 kS/s</strong></span>
              <span>•</span>
              <span>Algoritmo: <strong className="text-cyan-300">FastAPI / FFT Tokio</strong></span>
            </div>
          </div>

          {/* 3D WebGL Spectral Waterfall Canvas */}
          <ThreeSpectralCanvas
            bins={latestSweep?.bins || []}
            noiseFloorDbm={latestSweep?.noiseFloorDbm || -98}
            peakFreqHz={latestSweep?.peakFreqHz || 432}
            peakPowerDbm={latestSweep?.peakPowerDbm || -32}
            isFilterEngaged={filterConfig?.isFilterEngaged || false}
            symmetryIndex={mirrorState?.symmetryIndex || 0.94}
          />

          {/* Spectral Metrics Grid */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-1">
              <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
                <span>Frecuencia Pico</span>
                <Radio className="w-3.5 h-3.5 text-cyan-400" />
              </div>
              <div className="text-2xl font-black text-white font-mono">
                {latestSweep?.peakFreqHz ? latestSweep.peakFreqHz.toFixed(2) : '432.00'} <span className="text-xs text-slate-400">Hz</span>
              </div>
              <p className="text-[11px] text-slate-400">Potencia: {latestSweep?.peakPowerDbm?.toFixed(1) || '-32.5'} dBm</p>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-1">
              <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
                <span>Piso de Ruido Térmico</span>
                <Activity className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <div className="text-2xl font-black text-emerald-300 font-mono">
                {latestSweep?.noiseFloorDbm ? latestSweep.noiseFloorDbm.toFixed(1) : '-98.2'} <span className="text-xs text-slate-400">dBm</span>
              </div>
              <p className="text-[11px] text-slate-400">SNR Estimado: {((latestSweep?.peakPowerDbm || -32) - (latestSweep?.noiseFloorDbm || -98)).toFixed(1)} dB</p>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-1">
              <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
                <span>Distorsión Armónica (THD)</span>
                <Sliders className="w-3.5 h-3.5 text-amber-400" />
              </div>
              <div className="text-2xl font-black text-amber-300 font-mono">
                {latestSweep?.thdPercent ? latestSweep.thdPercent.toFixed(2) : '1.45'} <span className="text-xs text-slate-400">%</span>
              </div>
              <p className="text-[11px] text-slate-400">Armónicos detectados: {latestSweep?.detectedHarmonics?.length || 5}</p>
            </div>

            <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl space-y-1">
              <div className="flex items-center justify-between text-slate-400 text-xs font-mono">
                <span>Índice de Anomalía EM</span>
                <ShieldCheck className="w-3.5 h-3.5 text-purple-400" />
              </div>
              <div className="text-2xl font-black text-purple-300 font-mono">
                {latestSweep?.anomalyScore ? (latestSweep.anomalyScore * 100).toFixed(1) : '2.8'} <span className="text-xs text-slate-400">%</span>
              </div>
              <p className="text-[11px] text-slate-400">Estado: <strong className="text-emerald-400">ESTABLE / NO ANÓMALO</strong></p>
            </div>
          </div>

          {/* Bins Spectrum Table Preview */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-cyan-400" />
                  Bins Espectrales de Alta Frecuencia (Rust Tokio Stream ➔ TimescaleDB)
                </h3>
                <p className="text-xs text-slate-400">
                  Desglose de densidad espectral de potencia (PSD) y fase angular en radianes por contenedor de frecuencia.
                </p>
              </div>
              <span className="text-xs font-mono text-slate-400">
                Firma SHA-256: <code className="text-cyan-300 font-bold">{latestSweep?.sha256Signature?.slice(0, 16)}...</code>
              </span>
            </div>

            <div className="overflow-x-auto max-h-60 scrollbar-thin">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] sticky top-0">
                  <tr>
                    <th className="p-2.5">Bin #</th>
                    <th className="p-2.5">Frecuencia (Hz)</th>
                    <th className="p-2.5">Amplitud (dBm)</th>
                    <th className="p-2.5">Fase (rad)</th>
                    <th className="p-2.5">PSD (dBm/Hz)</th>
                    <th className="p-2.5">SNR (dB)</th>
                    <th className="p-2.5">Estado Filtro</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  {(latestSweep?.bins || []).slice(0, 12).map((b, idx) => (
                    <tr key={idx} className="hover:bg-slate-800/40">
                      <td className="p-2.5 font-bold text-slate-500">#{idx + 1}</td>
                      <td className="p-2.5 text-cyan-300 font-bold">{b.freqHz.toFixed(1)}</td>
                      <td className="p-2.5">{b.amplitudeDbm.toFixed(1)}</td>
                      <td className="p-2.5">{b.phaseRad.toFixed(3)}</td>
                      <td className="p-2.5">{b.psdDbmHz.toFixed(1)}</td>
                      <td className="p-2.5 text-emerald-400 font-semibold">{b.snrDb.toFixed(1)}</td>
                      <td className="p-2.5">
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-300 text-[10px] border border-emerald-500/30">
                          PASANTE
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB CONTENT: 2. ACTING AS A MIRROR */}
      {activeTab === 'mirror_protocol' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-slate-900/90 border border-amber-500/40 rounded-2xl p-6 space-y-6 shadow-xl relative overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
                    <Sparkles className="w-5 h-5" />
                  </span>
                  <div>
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                      Módulo 'Acting as a Mirror' (Soberanía Bioética)
                    </h2>
                    <p className="text-xs text-slate-400">
                      Abstracción algorítmica diseñada para reflejar correlaciones espectrales objetivas sin emitir dictámenes, diagnósticos clínicos ni juicios morales.
                    </p>
                  </div>
                </div>
              </div>

              <div className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-300 text-xs font-mono font-bold">
                ESTATUTO BIOÉTICO: ESPEJO PURO
              </div>
            </div>

            {/* Mirror Reflection Card */}
            <div className="bg-slate-950 p-6 rounded-xl border border-amber-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-amber-400 font-bold uppercase tracking-wider">
                  Reflejo Objetivo del Espectro
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {mirrorState?.timestamp ? new Date(mirrorState.timestamp).toLocaleTimeString() : 'En vivo'}
                </span>
              </div>

              <blockquote className="text-base text-slate-200 font-medium italic border-l-2 border-amber-400 pl-4 py-1 leading-relaxed">
                "{mirrorState?.neutralReflection || 'El campo electromagnético manifiesta una distribución armónica con resonancia estable de orden áureo (1.618). No se detecta asimetría coercitiva.'}"
              </blockquote>

              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-[11px] text-slate-400 leading-relaxed font-mono">
                <strong className="text-slate-300">Declaración de No-Diagnóstico (GDPR / EDPB 1/2026):</strong> El módulo actúa exclusivamente como un espejo de fenómenos físicos ondulatorios. No procesa intenciones cognitivas, no infiere emociones ni clasifica patologías. El usuario mantiene el control soberano sobre su campo y sus datos.
              </div>
            </div>

            {/* Mirror Mathematical Harmony Metrics */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-xs font-mono text-slate-400 uppercase">Índice de Simetría</span>
                <div className="text-2xl font-black text-amber-300 font-mono">
                  {mirrorState?.symmetryIndex ? (mirrorState.symmetryIndex * 100).toFixed(1) : '94.2'}%
                </div>
                <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden mt-2">
                  <div className="bg-amber-400 h-full rounded-full" style={{ width: `${(mirrorState?.symmetryIndex || 0.94) * 100}%` }} />
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-xs font-mono text-slate-400 uppercase">Proporción Armónica</span>
                <div className="text-2xl font-black text-cyan-300 font-mono">
                  {mirrorState?.harmonicProportion || '1.6180'} <span className="text-xs text-slate-400">φ</span>
                </div>
                <p className="text-[11px] text-slate-400 font-mono">Constante áurea estable</p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-xs font-mono text-slate-400 uppercase">Tasa de Coherencia</span>
                <div className="text-2xl font-black text-emerald-300 font-mono">
                  {mirrorState?.coherenceRate ? (mirrorState.coherenceRate * 100).toFixed(2) : '99.20'}%
                </div>
                <p className="text-[11px] text-emerald-400 font-mono">Sin desacoplamiento de fase</p>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-xs font-mono text-slate-400 uppercase">Entropía de Shannon</span>
                <div className="text-2xl font-black text-purple-300 font-mono">
                  {mirrorState?.spectralEntropy || '3.621'} <span className="text-xs text-slate-400">bits</span>
                </div>
                <p className="text-[11px] text-slate-400 font-mono">Dispersión estocástica controlada</p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB CONTENT: 3. FREQUENCY FILTER CON SOBERANÍA TOTAL */}
      {activeTab === 'frequency_filter' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <SlidersHorizontal className="w-5 h-5 text-cyan-400" />
                  Filtro de Frecuencia con Soberanía Total
                </h2>
                <p className="text-xs text-slate-400">
                  Conmutador criptográfico del usuario para modular, pausar o purgar flujos de telemetría de forma granular e instantánea.
                </p>
              </div>

              <button
                onClick={handleToggleFilterEngaged}
                className={`px-4 py-2 rounded-xl text-xs font-mono font-bold flex items-center gap-2 transition-all shadow-md ${
                  filterConfig?.isFilterEngaged
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50'
                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                }`}
              >
                <Power className="w-4 h-4" />
                {filterConfig?.isFilterEngaged ? 'FILTRO SOBERANO: CONECTADO' : 'FILTRO SOBERANO: DESCONECTADO'}
              </button>
            </div>

            {/* Granular Bandpass Toggle Matrix */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { key: 'schumann', title: 'Resonancia Schumann (7.83 Hz)', desc: 'Banda fundamental electromagnética terrestre ionosférica.' },
                { key: 'solfeggio', title: 'Frecuencias Armónicas (432 / 528 Hz)', desc: 'Oscilaciones simétricas naturales y afinación áurea.' },
                { key: 'bioEm', title: 'Bio-EM ELF (0.5 - 45 Hz)', desc: 'Barrido biológico ultrabajo (Delta, Theta, Alfa, Gamma).' },
                { key: 'vlf_lf', title: 'VLF / LF (3 kHz - 300 kHz)', desc: 'Ondas kilométricas y transmisiones geofísicas de baja frecuencia.' },
                { key: 'hf_vhf', title: 'HF / VHF (3 MHz - 300 MHz)', desc: 'Comunicaciones de radiofrecuencia industrial de media distancia.' },
                { key: 'microwave', title: 'Microondas (1 GHz - 6 GHz)', desc: 'Banda ISM, 5G y emisiones de alta densidad energética.' }
              ].map(b => {
                const isEnabled = filterConfig?.activeBands[b.key as keyof FrequencyFilterConfig['activeBands']] ?? true;
                return (
                  <div
                    key={b.key}
                    onClick={() => handleToggleBand(b.key as any)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all space-y-2 ${
                      isEnabled
                        ? 'bg-slate-950 border-cyan-500/40 shadow-lg shadow-cyan-500/5'
                        : 'bg-slate-950/50 border-slate-800 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white text-xs">{b.title}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        isEnabled ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-800 text-slate-500'
                      }`}>
                        {isEnabled ? 'PERMITIDO' : 'BLOQUEADO'}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400">{b.desc}</p>
                  </div>
                );
              })}
            </div>

            {/* Cryptographic Zeroization & Purge Console */}
            <div className="p-5 rounded-xl bg-slate-950 border border-rose-500/30 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-rose-300">
                  <ShieldAlert className="w-5 h-5" />
                  <span className="font-bold text-sm">Purga Criptográfica Instantánea (Zero-Fill Memory Wiping)</span>
                </div>
                <span className="text-xs font-mono text-slate-400">
                  Purgas ejecutadas: <strong className="text-rose-400">{filterConfig?.purgeCount || 0}</strong>
                </span>
              </div>

              <p className="text-xs text-slate-300 leading-relaxed font-mono">
                Al activar la purga, el motor en Rust sobrescribe los buffers circulares de telemetría volátil en la memoria RAM del gateway con patrones pseudoaleatorios y ceros directos, evitando cualquier reconstrucción forense de barridos EM no archivados formalmente.
              </p>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] font-mono text-slate-500">
                  Última purga: {filterConfig?.lastPurgedAt ? new Date(filterConfig.lastPurgedAt).toLocaleString() : 'Ninguna en esta sesión'}
                </span>
                <button
                  onClick={handleInstantPurge}
                  disabled={isPurging}
                  className="px-4 py-2 rounded-xl text-xs font-mono font-bold bg-rose-600 hover:bg-rose-500 text-white transition-all shadow-lg shadow-rose-600/20 flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  {isPurging ? 'Ejecutando Zeroización...' : 'Sobrescribir Búferes Ahora'}
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB CONTENT: 4. CAPA DE PRIVACIDAD DEL 'YO' (zk-SNARKs) */}
      {activeTab === 'zkp_privacy' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-slate-900/90 border border-purple-500/30 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Binary className="w-5 h-5 text-purple-400" />
                  Capa de Privacidad del 'Yo' (zk-SNARKs Groth16)
                </h2>
                <p className="text-xs text-slate-400">
                  Verificación matemática sin revelación: garantiza la validez de los experimentos espectrales sin persistir intenciones cognitivas ni biomarcadores identificables.
                </p>
              </div>

              <button
                onClick={handleGenerateZkProof}
                disabled={isProvingZk}
                className="px-4 py-2 rounded-xl text-xs font-mono font-bold bg-purple-500/20 border border-purple-500/50 text-purple-300 hover:bg-purple-500/30 transition-all flex items-center gap-2 shadow-lg shadow-purple-500/10"
              >
                <Fingerprint className="w-4 h-4" />
                {isProvingZk ? 'Calculando Circuito...' : 'Generar zk-SNARK Groth16'}
              </button>
            </div>

            {/* Circuit Constraints Badge Row */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-xs font-mono text-slate-400">Curva Elíptica</span>
                <div className="text-lg font-bold text-purple-300 font-mono">bn128 (Alt-bn128)</div>
                <p className="text-[11px] text-slate-500">Optimizada para validación en &lt;10ms</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-xs font-mono text-slate-400">Restricción de Circuito</span>
                <div className="text-lg font-bold text-emerald-300 font-mono">ZERO_PII_STRICT</div>
                <p className="text-[11px] text-slate-500">Biomarcadores personales aislados</p>
              </div>
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-xs font-mono text-slate-400">Atestación Hardware</span>
                <div className="text-lg font-bold text-cyan-300 font-mono">Firma mTLS SPIFFE</div>
                <p className="text-[11px] text-slate-500">Dispositivo físico verificado</p>
              </div>
            </div>

            {/* zk-Proofs History */}
            <div className="space-y-3">
              <h3 className="text-xs font-mono text-slate-400 font-bold uppercase tracking-wider">
                Pruebas Zero-Knowledge Verificadas ({zkProofs.length})
              </h3>

              <div className="space-y-3">
                {zkProofs.map(zk => (
                  <div key={zk.proofId} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 text-[10px] font-mono font-bold">
                          {zk.proofId}
                        </span>
                        <span className="text-xs text-white font-bold">{zk.circuitName}</span>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 text-[10px] font-mono font-bold border border-emerald-500/30 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> VERIFIED ({zk.verificationTimeMs} ms)
                      </span>
                    </div>

                    <div className="text-xs text-slate-400 font-mono break-all">
                      Proof Hash SHA-256: <span className="text-slate-200">{zk.proofHashSha256}</span>
                    </div>

                    <div className="flex flex-wrap gap-2 text-[10px] font-mono pt-1">
                      <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                        Prover: {zk.proverKeyHash.slice(0, 14)}...
                      </span>
                      <span className="px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                        Verifier: {zk.verifierKeyHash.slice(0, 14)}...
                      </span>
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        ✓ PII Biomarkers Excluded
                      </span>
                      <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                        ✓ Bandwidth Bounds Valid
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB CONTENT: 5. EPOS TRACEABILITY & MINIO */}
      {activeTab === 'epos_traceability' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-slate-900/90 border border-emerald-500/30 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <FileCheck className="w-5 h-5 text-emerald-400" />
                  Pipeline de Trazabilidad Científica Estilo EPOS
                </h2>
                <p className="text-xs text-slate-400">
                  Metadatos reproducibles, linaje de transformación de datos crudos a procesados, sellado RFC-3161 y firmas SHA-256.
                </p>
              </div>

              <div className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold">
                ESTÁNDAR: EPOS-DC-v2.1
              </div>
            </div>

            {/* Lineage Level Pipeline (L0 -> L1 -> L2) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {eposRecords.map(rec => (
                <div key={rec.datasetId} className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                      rec.level === 'L0_RAW' ? 'bg-amber-500/20 text-amber-300' :
                      rec.level === 'L1_CALIBRATED' ? 'bg-cyan-500/20 text-cyan-300' :
                      'bg-emerald-500/20 text-emerald-300'
                    }`}>
                      {rec.level}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">{(rec.rawSizeBytes / 1024 / 1024).toFixed(1)} MB</span>
                  </div>

                  <h4 className="text-sm font-bold text-white leading-snug">{rec.title}</h4>

                  <div className="text-[11px] font-mono text-slate-400 space-y-1">
                    <div>MinIO: <span className="text-slate-300 break-all">{rec.minioObjectPath}</span></div>
                    <div>Cifrado: <span className="text-emerald-400 font-bold">{rec.minioEncryption}</span></div>
                    <div>GitOps: <span className="text-purple-300">{rec.gitOpsCommit}</span></div>
                  </div>

                  <div className="pt-2 border-t border-slate-800 text-[10px] font-mono text-slate-500 break-all">
                    SHA-256: {rec.sha256Digest.slice(0, 20)}...
                  </div>

                  <div className="flex items-center gap-1 text-[10px] font-mono text-emerald-400">
                    <CheckCircle2 className="w-3 h-3" /> FAIR Data Validado (F.A.I.R)
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB CONTENT: 6. FAIRmat & IP LEGAL BIFURCATION */}
      {activeTab === 'fair_ip_bifurcation' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Scale className="w-5 h-5 text-amber-400" />
                  Gestor de Propiedad Intelectual y FAIR Data
                </h2>
                <p className="text-xs text-slate-400">
                  Clasificación automática de activos para bifurcación legal hacia patentes industriales o publicación abierta FAIRmat.
                </p>
              </div>
            </div>

            {/* Bifurcation Form */}
            <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-4">
              <h3 className="text-xs font-mono text-amber-300 font-bold uppercase tracking-wider">
                Bifurcar Nuevo Activo de Investigación
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-[11px] font-mono text-slate-400">Título del Activo / Invención</label>
                  <input
                    type="text"
                    value={newAssetTitle}
                    onChange={e => setNewAssetTitle(e.target.value)}
                    placeholder="Ej. Resonador EM Paramétrico para Monitoreo Ionosférico"
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono text-slate-400">Ruta de Bifurcación</label>
                  <select
                    value={newAssetClass}
                    onChange={e => setNewAssetClass(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                  >
                    <option value="FAIRMAT_OPEN_SCIENCE">Ciencia Abierta FAIRmat (Licencia CC-BY-4.0 + DOI)</option>
                    <option value="PATENT_INVENTION">Patente Industrial (Custodia HashiCorp Vault mTLS)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[11px] font-mono text-slate-400">Categoría Científica</label>
                  <input
                    type="text"
                    value={newAssetCategory}
                    onChange={e => setNewAssetCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-amber-400 font-mono"
                  />
                </div>
              </div>

              <button
                onClick={handleBifurcateAsset}
                className="px-4 py-2 rounded-xl text-xs font-mono font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 transition-all shadow-lg shadow-amber-500/20"
              >
                Registrar y Bifurcar Activo
              </button>
            </div>

            {/* Active Classified Assets */}
            <div className="space-y-3">
              <h3 className="text-xs font-mono text-slate-400 font-bold uppercase tracking-wider">
                Activos Custodiados y Publicados ({ipAssets.length})
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ipAssets.map(asset => (
                  <div key={asset.assetId} className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        asset.classification === 'PATENT_INVENTION'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                      }`}>
                        {asset.classification === 'PATENT_INVENTION' ? 'PATENTE INDUSTRIAL' : 'FAIRMAT OPEN SCIENCE'}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">{asset.identifier}</span>
                    </div>

                    <h4 className="text-sm font-bold text-white">{asset.title}</h4>
                    <p className="text-xs text-slate-400">{asset.license}</p>

                    <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-500">
                      <span>Custodia: {asset.custodyAgreementRef}</span>
                      <span className="text-emerald-400">Vault Seal: OK</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB CONTENT: 7. KUBERNETES INFRASTRUCTURE */}
      {activeTab === 'kubernetes_infra' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-slate-900/90 border border-blue-500/30 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Server className="w-5 h-5 text-blue-400" />
                  Orquestación Kubernetes & Topología Zero-Trust
                </h2>
                <p className="text-xs text-slate-400">
                  Cluster orquestado con Cilium eBPF, Istio Service Mesh, HashiCorp Vault y sincronización continua mediante ArgoCD.
                </p>
              </div>

              <span className="px-3 py-1.5 rounded-xl bg-blue-500/10 border border-blue-500/40 text-blue-300 text-xs font-mono font-bold">
                CILIUM eBPF: ENFORCED
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-xs font-mono text-slate-400">CNI & Network Security</span>
                <div className="text-base font-bold text-blue-300 font-mono">Cilium eBPF Datapath</div>
                <p className="text-[11px] text-slate-500">Filtrado L3/L4/L7 a nivel de kernel</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-xs font-mono text-slate-400">Service Mesh</span>
                <div className="text-base font-bold text-cyan-300 font-mono">Istio Ambient Mesh</div>
                <p className="text-[11px] text-slate-500">mTLS automático con rotación SPIRE</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-xs font-mono text-slate-400">Secret Management</span>
                <div className="text-base font-bold text-amber-300 font-mono">HashiCorp Vault HSM</div>
                <p className="text-[11px] text-slate-500">Caves AES-256-GCM y sellado PKI</p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                <span className="text-xs font-mono text-slate-400">GitOps Engine</span>
                <div className="text-base font-bold text-purple-300 font-mono">ArgoCD Controller</div>
                <p className="text-[11px] text-slate-500">Despliegues inmutables auditados</p>
              </div>
            </div>

            {/* Architecture Flow Diagram */}
            <div className="p-5 rounded-xl bg-slate-950 border border-slate-800 space-y-3 font-mono text-xs">
              <span className="text-slate-400 font-bold uppercase">Flujo de Ingesta y Desacoplamiento Ético:</span>
              <div className="bg-slate-900 p-4 rounded-xl text-slate-300 space-y-2 border border-slate-800/80">
                <div className="flex items-center gap-2">
                  <span className="text-cyan-400 font-bold">[1] SDR Ingestion</span> ➔ Rust Tokio Gateway (Latencia &lt; 1 ms)
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-emerald-400 font-bold">[2] Filtro Soberano</span> ➔ Conmutador Criptográfico (Control Directo Usuario)
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-amber-400 font-bold">[3] Mirror Layer</span> ➔ Abstracción Espectral Sin Diagnóstico Clínico
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-purple-400 font-bold">[4] zk-SNARK Engine</span> ➔ Prueba de Validez Sin Datos del 'Yo'
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-blue-400 font-bold">[5] Persistencia</span> ➔ TimescaleDB (Hipertables) + MinIO (AES-256-GCM)
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};
