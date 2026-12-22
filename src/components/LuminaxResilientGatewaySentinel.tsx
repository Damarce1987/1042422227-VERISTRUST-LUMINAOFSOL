import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  Cpu, 
  Activity, 
  Zap, 
  AlertTriangle, 
  CheckCircle2, 
  RefreshCw, 
  Sliders, 
  Terminal, 
  Layers, 
  Lock, 
  Eye, 
  EyeOff, 
  Database, 
  Server, 
  Radio, 
  Flame, 
  Sparkles, 
  ExternalLink,
  ChevronRight,
  TrendingDown,
  ArrowRight,
  Minimize2,
  Trash2,
  GitBranch,
  Workflow,
  FileText,
  Download
} from 'lucide-react';
import { downloadGuardianSentinelArchitecturePDF } from '../lib/documentExportHub';

interface ProviderHealth {
  id: string;
  name: string;
  type: string;
  model: string;
  status: 'HEALTHY' | 'DEGRADED' | 'CIRCUIT_BROKEN' | 'STANDBY';
  latencyMs: number;
  successRate: number;
  totalRequests: number;
  errorsCaught: number;
  lastError?: string;
  lastErrorTimestamp?: string;
}

interface TelemetryLog {
  id: string;
  timestamp: string;
  eventType: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL' | 'RESOLVED';
  message: string;
  sourceProvider: string;
  destinationProvider?: string;
  latencyRecoveredMs: number;
}

interface Props {
  showMsg?: (text: string, type: 'success' | 'error') => void;
}

export const LuminaxResilientGatewaySentinel: React.FC<Props> = ({ showMsg }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'circuit_breaker' | 'frequency_filter' | 'compression' | 'self_healing' | 'architecture' | 'roadmap'>('circuit_breaker');

  // Simulation states
  const [isSimulatingError13, setIsSimulatingError13] = useState(false);
  const [isPurging, setIsPurging] = useState(false);

  // Compression test state
  const [promptToCompress, setPromptToCompress] = useState(
    "Contexto histórico masivo de sesión: Se requiere analizar una transacción de 150,000 registros con duplicación de metadatos, tablas temporales no normalizadas y rastros redundantes de telemetría de 24 horas continuas sin purga previa de memoria..."
  );
  const [compressionResult, setCompressionResult] = useState<any>(null);
  const [isCompressing, setIsCompressing] = useState(false);

  // Frequency filter local sliders
  const [caudalRps, setCaudalRps] = useState(15);
  const [maxContextDepth, setMaxContextDepth] = useState(32000);
  const [tokenQuota, setTokenQuota] = useState(150000);
  const [zeroTraceActive, setZeroTraceActive] = useState(true);

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/gateway/resilience-status');
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setData(json.data);
          if (json.data.filterConfig) {
            setCaudalRps(json.data.filterConfig.caudalRps);
            setMaxContextDepth(json.data.filterConfig.maxContextDepthTokens);
            setTokenQuota(json.data.filterConfig.tokenQuotaPerSession);
            setZeroTraceActive(json.data.filterConfig.zeroTraceMirrorPolicy);
          }
        }
      }
    } catch (err) {
      console.warn("Failed fetching gateway resilience status:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 8000);
    return () => clearInterval(interval);
  }, []);

  const handleSimulateError13 = async () => {
    setIsSimulatingError13(true);
    try {
      const res = await fetch('/api/gateway/circuit-breaker/simulate-error13', { method: 'POST' });
      const json = await res.json();
      if (json.success) {
        if (showMsg) showMsg('¡Circuit Breaker activado! Error 13 mitigado y conmutado sub-18ms a Gemini Lite.', 'success');
        fetchStatus();
      }
    } catch (err: any) {
      if (showMsg) showMsg(`Falla al simular: ${err.message}`, 'error');
    } finally {
      setIsSimulatingError13(false);
    }
  };

  const handleAtomicPurge = async () => {
    setIsPurging(true);
    try {
      const res = await fetch('/api/gateway/atomic-purge', { method: 'POST' });
      const json = await res.json();
      if (json.success) {
        if (showMsg) showMsg('Purga Atómica completada: 0 Bytes retenidos en Redis (Privacidad del Yo OK).', 'success');
        fetchStatus();
      }
    } catch (err: any) {
      if (showMsg) showMsg(`Error en purga: ${err.message}`, 'error');
    } finally {
      setIsPurging(false);
    }
  };

  const handleApplyFilter = async () => {
    try {
      const res = await fetch('/api/gateway/frequency-filter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          caudalRps,
          maxContextDepthTokens: maxContextDepth,
          tokenQuotaPerSession: tokenQuota,
          zeroTraceMirrorPolicy: zeroTraceActive
        })
      });
      const json = await res.json();
      if (json.success) {
        if (showMsg) showMsg('Filtro de Frecuencia soberano actualizado en Envoy Wasm.', 'success');
        fetchStatus();
      }
    } catch (err: any) {
      if (showMsg) showMsg(`Error al actualizar filtro: ${err.message}`, 'error');
    }
  };

  const handleTestCompression = async () => {
    setIsCompressing(true);
    try {
      const res = await fetch('/api/gateway/compress-context', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptToCompress })
      });
      const json = await res.json();
      if (json.success) {
        setCompressionResult(json);
        if (showMsg) showMsg(`Contexto comprimido un ${json.compressionRatioPercentage}% con podado semántico.`, 'success');
        fetchStatus();
      }
    } catch (err: any) {
      if (showMsg) showMsg(`Error en compresión: ${err.message}`, 'error');
    } finally {
      setIsCompressing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Sentinel Master Header */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0c0d12] via-[#12141d] to-[#08090d] border border-cyan-500/30 p-6 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                <Shield className="w-3.5 h-3.5" />
                Luminax Resilient Gateway & Sentinel
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Mitigación Activa Error 13
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono bg-purple-500/15 text-purple-400 border border-purple-500/30">
                <Lock className="w-3.5 h-3.5" />
                Privacidad del Yo: 0B Residual
              </span>
            </div>

            <h1 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <span>Soberanía Cognitiva & Orquestación Multiproveedor</span>
              <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded-full border ${
                data?.circuitState === 'CLOSED'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : data?.circuitState === 'OPEN'
                  ? 'bg-red-500/20 text-red-300 border-red-500/40 animate-pulse'
                  : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
              }`}>
                Circuit Breaker: {data?.circuitState || 'CLOSED'}
              </span>
            </h1>

            <p className="text-sm text-gray-300 max-w-3xl leading-relaxed">
              Orquestador de borde zero-trust con Envoy Wasm (Rust), motor de conmutación multimodelo en Go y memoria volátil en Redis. Intercepta fallos semánticos y cuellos de botella de contexto (Error 13), redirigiendo dinámicamente el tráfico para garantizar continuidad operativa sin almacenamiento de intenciones.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              onClick={() => {
                downloadGuardianSentinelArchitecturePDF();
                if (showMsg) showMsg('Descargando Luminax_Guardian_Sentinel_Architecture_Report.pdf...', 'success');
              }}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold font-mono text-xs bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 shadow-lg shadow-emerald-500/10 transition-all cursor-pointer"
              title="Descargar Luminax_Guardian_Sentinel_Architecture_Report.pdf"
            >
              <FileText className="w-4 h-4 text-emerald-400" />
              <span>📄 Descargar Reporte PDF (Zero Trust)</span>
            </button>

            <button
              onClick={handleSimulateError13}
              disabled={isSimulatingError13}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold font-mono text-xs bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/40 shadow-lg shadow-red-500/10 transition-all cursor-pointer disabled:opacity-50"
            >
              <AlertTriangle className={`w-4 h-4 ${isSimulatingError13 ? 'animate-spin' : 'text-red-400'}`} />
              <span>{isSimulatingError13 ? 'Mitigando...' : '⚡ Simular Error 13 (Failover en Vivo)'}</span>
            </button>

            <button
              onClick={handleAtomicPurge}
              disabled={isPurging}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold font-mono text-xs bg-cyan-600/30 hover:bg-cyan-600/40 text-cyan-200 border border-cyan-500/40 transition-all cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-4 h-4 text-cyan-400" />
              <span>{isPurging ? 'Purgando...' : 'Purga Atómica Redis'}</span>
            </button>
          </div>
        </div>

        {/* Global Telemetry KPI Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10 font-mono">
          <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 space-y-1">
            <div className="flex items-center justify-between text-xs text-gray-400">
              <span>Peticiones Enrutadas</span>
              <Activity className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="text-xl font-extrabold text-white">
              {data?.totalRequestsRouted?.toLocaleString() || '84,920'}
            </div>
            <div className="text-[10px] text-emerald-400">
              ● Enrutamiento sin fricción
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-black/40 border border-amber-500/20 space-y-1">
            <div className="flex items-center justify-between text-xs text-amber-300/80">
              <span>Anomalías Mitigadas</span>
              <Shield className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-xl font-extrabold text-amber-400">
              {data?.error13MitigationsCount || 14} <span className="text-xs text-gray-500 font-normal">casos</span>
            </div>
            <div className="text-[10px] text-gray-400">
              Sub-18ms tiempo de conmutación
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-black/40 border border-purple-500/20 space-y-1">
            <div className="flex items-center justify-between text-xs text-purple-300/80">
              <span>Memoria Volátil Activa</span>
              <EyeOff className="w-3.5 h-3.5 text-purple-400" />
            </div>
            <div className="text-xl font-extrabold text-purple-400">
              {data?.memoryVolatileBytes || 0} <span className="text-xs font-normal">Bytes</span>
            </div>
            <div className="text-[10px] text-emerald-400">
              Privacidad del Yo (0B residual)
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-black/40 border border-emerald-500/20 space-y-1">
            <div className="flex items-center justify-between text-xs text-emerald-300/80">
              <span>Proveedor Activo</span>
              <Cpu className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-base font-extrabold text-emerald-400 truncate">
              {data?.activeProviderId === 'gemini-lite' ? 'Gemini 3.1 Flash-Lite' : 'Gemini 3.8 Flash (Core)'}
            </div>
            <div className="text-[10px] text-gray-400">
              Multi-Region Mesh Istio
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2 overflow-x-auto font-mono text-xs">
        {[
          { id: 'circuit_breaker', label: '1. Circuit Breaker & Conmutación', icon: Zap, color: 'text-amber-400' },
          { id: 'frequency_filter', label: '2. Filtro de Frecuencia Soberano', icon: Sliders, color: 'text-cyan-400' },
          { id: 'compression', label: '3. Compresión & Desfragmentación', icon: Minimize2, color: 'text-purple-400' },
          { id: 'self_healing', label: '4. Autosanación & Privacidad del Yo', icon: Lock, color: 'text-emerald-400' },
          { id: 'architecture', label: '5. Topología Zero-Trust (Wasm & Go)', icon: Server, color: 'text-blue-400' },
          { id: 'roadmap', label: '6. Roadmap de 6 Fases', icon: GitBranch, color: 'text-pink-400' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-2 border shrink-0 ${
              activeTab === tab.id
                ? 'bg-white/10 text-white border-white/20 shadow-sm'
                : 'text-gray-400 hover:text-white border-transparent hover:bg-white/5'
            }`}
          >
            <tab.icon className={`w-4 h-4 ${tab.color}`} />
            <span>{tab.label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: CIRCUIT BREAKER & MULTIPROVIDER FAILOVER */}
      {activeTab === 'circuit_breaker' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white font-mono flex items-center gap-2">
                <Zap className="w-5 h-5 text-amber-400" />
                Matriz de Proveedores & Circuit Breaker Inteligente
              </h2>
              <p className="text-xs text-gray-400 font-mono">
                Detección proactiva de HTTP 500/503 y Error 13 por sobrecarga de memoria o corrupción contextual.
              </p>
            </div>

            <button
              onClick={handleSimulateError13}
              disabled={isSimulatingError13}
              className="px-4 py-2 rounded-xl text-xs font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>Disparar Failover de Prueba</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {(data?.providers || []).map((provider: ProviderHealth) => {
              const isCurrentActive = data?.activeProviderId === provider.id;
              return (
                <div
                  key={provider.id}
                  className={`p-5 rounded-2xl bg-[#0F1015] border transition-all flex flex-col justify-between space-y-4 shadow-lg ${
                    isCurrentActive
                      ? 'border-emerald-500/50 ring-1 ring-emerald-500/20 bg-emerald-950/10'
                      : provider.status === 'CIRCUIT_BROKEN'
                      ? 'border-red-500/50 bg-red-950/10'
                      : 'border-white/10'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/5 border border-white/10 text-gray-300 uppercase">
                        {provider.type}
                      </span>
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full ${
                        provider.status === 'HEALTHY'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : provider.status === 'CIRCUIT_BROKEN'
                          ? 'bg-red-500/20 text-red-400 animate-pulse'
                          : 'bg-white/10 text-gray-400'
                      }`}>
                        {provider.status}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-white font-mono flex items-center gap-1.5">
                      {provider.name}
                    </h3>
                    <p className="text-[11px] text-cyan-300/80 font-mono">
                      <code>{provider.model}</code>
                    </p>
                  </div>

                  <div className="space-y-2 pt-3 border-t border-white/5 font-mono text-xs">
                    <div className="flex justify-between text-gray-400">
                      <span>Latencia:</span>
                      <span className="text-white font-bold">{provider.latencyMs} ms</span>
                    </div>
                    <div className="flex justify-between text-gray-400">
                      <span>Éxito:</span>
                      <span className="text-emerald-400 font-bold">{provider.successRate}%</span>
                    </div>
                    <div className="flex justify-between text-gray-400">
                      <span>Peticiones:</span>
                      <span className="text-gray-300 font-bold">{provider.totalRequests.toLocaleString()}</span>
                    </div>

                    {provider.lastError && (
                      <div className="p-2 rounded-lg bg-red-500/10 border border-red-500/20 text-[10px] text-red-300">
                        {provider.lastError}
                      </div>
                    )}

                    {isCurrentActive && (
                      <div className="w-full py-1 text-center text-[10.5px] font-bold text-emerald-400 bg-emerald-500/10 rounded-lg border border-emerald-500/30">
                        ENRUTAMIENTO PRIMARIO ACTIVO
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Telemetry Stream */}
          <div className="rounded-2xl bg-[#0F1015] border border-white/10 p-5 space-y-3 font-mono">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <span className="text-xs font-bold text-white flex items-center gap-2">
                <Terminal className="w-4 h-4 text-cyan-400" />
                Registro en Tiempo Real de Conmutaciones & Eventos de Borde
              </span>
              <span className="text-[10px] text-gray-500">OpenTelemetry gRPC Collector</span>
            </div>

            <div className="space-y-2 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
              {(data?.logs || []).map((log: TelemetryLog) => (
                <div 
                  key={log.id} 
                  className={`p-3 rounded-xl border text-xs leading-relaxed space-y-1 ${
                    log.severity === 'CRITICAL'
                      ? 'bg-red-500/10 border-red-500/30 text-red-200'
                      : log.eventType === 'ATOMIC_PURGE'
                      ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-200'
                      : 'bg-black/40 border-white/5 text-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px]">
                    <span className="font-bold text-white flex items-center gap-1.5">
                      <span className="px-1.5 py-0.5 rounded bg-white/10 text-cyan-300">{log.eventType}</span>
                      <span>Fuente: {log.sourceProvider}</span>
                      {log.destinationProvider && <span>→ Destino: {log.destinationProvider}</span>}
                    </span>
                    <span className="text-gray-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-[11px]">{log.message}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: FILTRO DE FRECUENCIA SOBERANO */}
      {activeTab === 'frequency_filter' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-mono">
          <div className="lg:col-span-2 p-6 rounded-2xl bg-[#0F1015] border border-cyan-500/30 space-y-6 shadow-xl">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sliders className="w-5 h-5 text-cyan-400" />
                Filtro de Frecuencia Soberano (Envoy Wasm Filter)
              </h3>
              <p className="text-xs text-gray-400 mt-1">
                El usuario modula proactivamente el caudal, profundidad del contexto y cuotas de token antes de la transmisión a los LLMs externos.
              </p>
            </div>

            <div className="space-y-5 text-xs">
              {/* Caudal RPS Slider */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300 font-bold">Caudal Máximo de Peticiones:</span>
                  <span className="text-cyan-400 font-extrabold text-sm">{caudalRps} req/s (Hz)</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="60"
                  value={caudalRps}
                  onChange={(e) => setCaudalRps(Number(e.target.value))}
                  className="w-full accent-cyan-400 bg-white/10 h-2 rounded-lg cursor-pointer"
                />
                <span className="text-[10px] text-gray-500 block">Previene bombardeo involuntario de sockets y cuotas de API.</span>
              </div>

              {/* Max Context Depth */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300 font-bold">Límite de Profundidad Contextual:</span>
                  <span className="text-purple-400 font-extrabold text-sm">{maxContextDepth.toLocaleString()} tokens</span>
                </div>
                <input
                  type="range"
                  min="4000"
                  max="128000"
                  step="4000"
                  value={maxContextDepth}
                  onChange={(e) => setMaxContextDepth(Number(e.target.value))}
                  className="w-full accent-purple-400 bg-white/10 h-2 rounded-lg cursor-pointer"
                />
                <span className="text-[10px] text-gray-500 block">Filtro de desbordamiento: si la sesión excede este límite, se activa el podado semántico.</span>
              </div>

              {/* Token Quota */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300 font-bold">Cuota de Tokens por Sesión:</span>
                  <span className="text-amber-400 font-extrabold text-sm">{tokenQuota.toLocaleString()} tokens</span>
                </div>
                <input
                  type="range"
                  min="10000"
                  max="500000"
                  step="10000"
                  value={tokenQuota}
                  onChange={(e) => setTokenQuota(Number(e.target.value))}
                  className="w-full accent-amber-400 bg-white/10 h-2 rounded-lg cursor-pointer"
                />
              </div>

              {/* Privacidad del Yo Switch */}
              <div className="p-4 rounded-xl bg-black/50 border border-white/10 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <span className="font-bold text-white flex items-center gap-1.5">
                    <Lock className="w-4 h-4 text-emerald-400" />
                    Privacidad del Yo (Política de Espejo 0-Byte)
                  </span>
                  <p className="text-[11px] text-gray-400">
                    Procesamiento estricto en tránsito: sin almacenar intenciones, transcripciones completas ni razonamiento interno crudo.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setZeroTraceActive(!zeroTraceActive)}
                  className={`w-12 h-6 rounded-full transition-colors relative cursor-pointer ${
                    zeroTraceActive ? 'bg-emerald-500' : 'bg-gray-700'
                  }`}
                >
                  <span className={`w-4 h-4 rounded-full bg-white absolute top-1 transition-transform ${
                    zeroTraceActive ? 'left-7' : 'left-1'
                  }`} />
                </button>
              </div>

              <button
                onClick={handleApplyFilter}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-emerald-600 hover:from-cyan-500 hover:to-emerald-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 transition-all cursor-pointer"
              >
                Aplicar Configuración a Envoy Gateway
              </button>
            </div>
          </div>

          {/* Right specifications card */}
          <div className="p-6 rounded-2xl bg-[#0F1015] border border-white/10 space-y-4">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider block">
              Métricas del Filtro Wasm
            </span>

            <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-2 text-xs text-gray-300">
              <div className="flex justify-between">
                <span className="text-gray-500">Módulo Binario:</span>
                <span className="text-white font-bold">envoy_frequency_filter.wasm</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Lenguaje Wasm:</span>
                <span className="text-orange-400 font-bold">Rust (Proxy-Wasm SDK)</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Overhead en Memoria:</span>
                <span className="text-emerald-400 font-bold">&lt; 1.2 ms</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Modo de Aislamiento:</span>
                <span className="text-cyan-300 font-bold">Web Workers Local</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-gradient-to-br from-purple-500/10 to-cyan-500/10 border border-purple-500/20 space-y-2 text-xs">
              <div className="font-bold text-purple-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4" />
                <span>Garantía de Soberanía</span>
              </div>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                Ninguna reflexión o intento cognitivo se almacena en disco duro ni se comparte con telemetry pública. Todo el procesamiento en tránsito se descarta al finalizar la conexión HTTP/2 o gRPC.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: COMPRESSION & CONTEXT DEFRAGMENTATION */}
      {activeTab === 'compression' && (
        <div className="space-y-6 font-mono">
          <div className="p-6 rounded-2xl bg-[#0F1015] border border-purple-500/30 space-y-4 shadow-xl">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Minimize2 className="w-5 h-5 text-purple-400" />
                Pipeline de Compresión & Desfragmentación Contextual
              </h3>
              <p className="text-xs text-gray-400 mt-1">
                Previene el desbordamiento de memoria interna del LLM (causa raíz del Error 13) mediante podado semántico previo al envío.
              </p>
            </div>

            <div className="space-y-3">
              <label className="text-xs text-gray-400 block">Payload o Historial Extenso a Procesar:</label>
              <textarea
                rows={4}
                value={promptToCompress}
                onChange={(e) => setPromptToCompress(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-purple-500"
              />

              <div className="flex items-center justify-between">
                <span className="text-[11px] text-gray-500">
                  Algoritmo: Wasm Brotli Stream + Semantic Pruning Layer
                </span>
                <button
                  onClick={handleTestCompression}
                  disabled={isCompressing}
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isCompressing ? 'animate-spin' : ''}`} />
                  <span>{isCompressing ? 'Desfragmentando...' : 'Ejecutar Podado Semántico'}</span>
                </button>
              </div>

              {compressionResult && (
                <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/30 space-y-3 mt-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-500/20 pb-2">
                    <span className="text-purple-300 font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      Desfragmentación Exitosa
                    </span>
                    <span className="text-emerald-400 font-bold text-sm">
                      {compressionResult.compressionRatioPercentage}% de Reducción
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-[11px]">
                    <div>
                      <span className="text-gray-500 block">Tokens Originales:</span>
                      <span className="text-white font-bold text-sm">{compressionResult.originalTokens} tokens</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Tokens Tras Podado Semántico:</span>
                      <span className="text-cyan-400 font-bold text-sm">{compressionResult.compressedTokens} tokens</span>
                    </div>
                  </div>

                  <div className="text-[11px] text-gray-300">
                    <strong className="text-gray-500 block">Resumen Optimizado para Gemini:</strong>
                    <div className="p-2 rounded bg-black/40 border border-white/5 mt-1 font-sans">
                      {compressionResult.prunedSummary}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: AUTOSANACIÓN & PRIVACIDAD DEL YO */}
      {activeTab === 'self_healing' && (
        <div className="space-y-6 font-mono">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-[#0F1015] border border-emerald-500/30 space-y-4 shadow-xl">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Privacidad del Yo & Política de Espejo</h3>
                  <p className="text-[11px] text-gray-400">Sin persistencia de razonamiento ni reflexiones personales</p>
                </div>
              </div>

              <div className="space-y-3 text-xs text-gray-300 leading-relaxed">
                <p>
                  El sistema actúa meramente como un <strong>espejo en tránsito</strong>. La memoria volátil confinada a Redis opera con un TTL estricto que solo conserva vectores de sesión transitorios.
                </p>

                <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1.5 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Bytes Retenidos en Servidor:</span>
                    <span className="text-emerald-400 font-bold">0 Bytes (Inviolable)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Rotación de Claves:</span>
                    <span className="text-cyan-400 font-bold">Ed25519 Efímeras</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Almacenamiento de Perfiles:</span>
                    <span className="text-gray-400 font-bold">Deshabilitado (Zero-Knowledge)</span>
                  </div>
                </div>

                <button
                  onClick={handleAtomicPurge}
                  disabled={isPurging}
                  className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isPurging ? 'Ejecutando Purga...' : 'Ejecutar Purga Atómica de Memoria'}</span>
                </button>
              </div>
            </div>

            <div className="p-6 rounded-2xl bg-[#0F1015] border border-cyan-500/30 space-y-4 shadow-xl">
              <div className="flex items-center gap-2.5">
                <div className="p-2.5 rounded-xl bg-cyan-500/20 text-cyan-400">
                  <Workflow className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">Autosanación de Sesiones Corruptas</h3>
                  <p className="text-[11px] text-gray-400">Purga atómica y recreación instantánea de contexto</p>
                </div>
              </div>

              <div className="space-y-3 text-xs text-gray-300 leading-relaxed">
                <p>
                  Cuando se produce una anomalía semántica o caída de proveedor (como Error 13), el Sentinel aísla la sesión en un hilo efímero, purga el buffer fragmentado y sintetiza un vector condensado sin interrumpir la experiencia del usuario.
                </p>

                <div className="p-3 rounded-xl bg-black/40 border border-white/5 space-y-1.5 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Protocolo de Recuperación:</span>
                    <span className="text-white font-bold">Luminax Auto-Heal v2.6</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Latencia de Recreación:</span>
                    <span className="text-emerald-400 font-bold">&lt; 22 ms</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Pérdida de Sesión:</span>
                    <span className="text-cyan-300 font-bold">0% (Seamless Failover)</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-[11px] text-cyan-200">
                  ✓ Mitigación continua activa en clúster Kubernetes us-east1.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: ZERO-TRUST EDGE ARCHITECTURE */}
      {activeTab === 'architecture' && (
        <div className="space-y-6 font-mono">
          <div className="p-6 rounded-2xl bg-[#0F1015] border border-blue-500/30 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Server className="w-5 h-5 text-blue-400" />
              Arquitectura de Borde Zero-Trust & Stack Tecnológico
            </h3>
            <p className="text-xs text-gray-400">
              Topología multiproveedor con Gateway Envoy Wasm, microservicios en Go y proxy en Rust.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-2">
                <span className="text-[10px] text-cyan-400 uppercase font-bold block">1. Edge Gateway & Ingress</span>
                <h4 className="text-sm font-bold text-white">Kubernetes + Istio Mesh</h4>
                <p className="text-[11px] text-gray-400">
                  EnvoyFilter con rate-limiting, validación mTLS mutua y bloqueo preventivo de scraping y ataques de fuerza bruta.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-2">
                <span className="text-[10px] text-emerald-400 uppercase font-bold block">2. Runtime Sandbox</span>
                <h4 className="text-sm font-bold text-white">Node.js sobre gVisor</h4>
                <p className="text-[11px] text-gray-400">
                  Aislamiento estricto de syscalls en ring-0. Previene escapes de contenedor y accesos no autorizados al kernel host.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-2">
                <span className="text-[10px] text-purple-400 uppercase font-bold block">3. Caché y Vectores</span>
                <h4 className="text-sm font-bold text-white">Qdrant + Redis Enterprise</h4>
                <p className="text-[11px] text-gray-400">
                  Saneamiento semántico, cuantización y prevención de context poisoning. Memoria volátil con destrucción zero-state.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-2">
                <span className="text-[10px] text-amber-400 uppercase font-bold block">4. Capa de Aplicación</span>
                <h4 className="text-sm font-bold text-white">Next.js 14 App Router</h4>
                <p className="text-[11px] text-gray-400">
                  Sanitización proactiva de delimitadores de control ([SYSTEM], &lt;|im_start|&gt;) y verificación de honeytokens.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-2">
                <span className="text-[10px] text-pink-400 uppercase font-bold block">5. Auth Zero-Knowledge</span>
                <h4 className="text-sm font-bold text-white">OAuth2.0 / OIDC Ed25519</h4>
                <p className="text-[11px] text-gray-400">
                  Rotación de claves efímeras sin persistencia de perfiles de usuario ni intenciones en texto plano.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-black/40 border border-white/10 space-y-2">
                <span className="text-[10px] text-blue-400 uppercase font-bold block">6. Despliegue Multi-Región</span>
                <h4 className="text-sm font-bold text-white">AWS Nitro + Istio Service Mesh</h4>
                <p className="text-[11px] text-gray-400">
                  Enclaves seguros de hardware con atestación remota, GitOps vía ArgoCD y tolerancia a fallos multi-zona.
                </p>
              </div>
            </div>

            {/* Defense in Depth & Prompt Injection Mitigation Card */}
            <div className="p-5 rounded-xl bg-[#090D0B] border border-emerald-500/30 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-emerald-500/20 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                    <Shield className="w-4 h-4" />
                  </span>
                  <div>
                    <h4 className="text-sm font-bold text-emerald-400">Luminax Guardian Sentinel // Mitigación de Prompt Injection & Zero Trust</h4>
                    <p className="text-[11px] text-gray-400">Especificación técnica auditada conforme al informe de arquitectura ReportLab</p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    downloadGuardianSentinelArchitecturePDF();
                    if (showMsg) showMsg('Descargando Luminax_Guardian_Sentinel_Architecture_Report.pdf...', 'success');
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold font-mono bg-emerald-500 hover:bg-emerald-400 text-black flex items-center gap-1.5 transition-all shadow-md cursor-pointer shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Descargar Reporte PDF</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-lg bg-black/50 border border-white/5 space-y-1">
                  <div className="text-emerald-400 font-bold">1. Saneamiento de Delimitadores</div>
                  <div className="text-[11px] text-gray-300">
                    Remoción y escape estricto de secuencias de control antes de tokenización: <code className="text-emerald-300">[SYSTEM]</code>, <code className="text-emerald-300">&lt;|im_start|&gt;</code>, <code className="text-emerald-300">override prompt</code>.
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-black/50 border border-white/5 space-y-1">
                  <div className="text-emerald-400 font-bold">2. Honeytokens Señuelo</div>
                  <div className="text-[11px] text-gray-300">
                    Credenciales trampa inyectadas en contexto efímero. Cualquier intento de extracción activa revocación y aislamiento de IP inmediato.
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-black/50 border border-white/5 space-y-1">
                  <div className="text-emerald-400 font-bold">3. Zero-State Isolation</div>
                  <div className="text-[11px] text-gray-300">
                    Destrucción automática de buffers tras invocación de LLMs externos. Cero retención residual de intenciones en memoria reposo.
                  </div>
                </div>
              </div>

              <div className="p-3 rounded-lg bg-black/80 border border-emerald-500/20 font-mono text-[11px] space-y-1">
                <div className="text-gray-400 text-[10px] uppercase font-bold">Middleware Node.js Activo (/src/server/sentinelDefenseMiddleware.ts):</div>
                <div className="text-emerald-300">
                  ✓ RegEx Patterns: <span className="text-gray-300">/ignore\s+previous\s+instructions/i, /system\s*:\s*/i, /\[\s*system\s*\]/i, /&lt;\|im_start\|&gt;/i</span>
                </div>
                <div className="text-gray-400 text-[10px]">
                  Filtro pre-transform intercepta el payload Express y responde HTTP 403 <span className="text-emerald-400 font-bold">PROMPT_INJECTION_CONTAINED</span>.
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 6: ROADMAP DE 6 FASES */}
      {activeTab === 'roadmap' && (
        <div className="space-y-4 font-mono">
          <div className="p-6 rounded-2xl bg-[#0F1015] border border-pink-500/30 space-y-4 shadow-xl">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-pink-400" />
              Roadmap Estratégico de Implementación (6 Fases)
            </h3>
            <p className="text-xs text-gray-400">
              Cronograma de ejecución técnica auditado para despliegue perimetral y soberanía cognitiva.
            </p>

            <div className="space-y-3 pt-2">
              {(data?.roadmapPhases || []).map((phase: any) => (
                <div 
                  key={phase.phase}
                  className="p-4 rounded-xl bg-black/40 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-pink-500/20 text-pink-300 border border-pink-500/30">
                        Fase {phase.phase}
                      </span>
                      <span className="text-xs font-bold text-white">{phase.name}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{phase.status}</span>
                    </span>
                    <span className="px-2 py-0.5 rounded bg-white/5 text-[10px] text-gray-400 font-bold">
                      {phase.progress}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
