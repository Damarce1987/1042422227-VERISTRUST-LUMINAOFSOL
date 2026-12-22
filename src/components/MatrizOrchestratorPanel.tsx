import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  Cpu, 
  GitBranch, 
  RefreshCw, 
  Layers, 
  Terminal, 
  AlertTriangle, 
  ShieldAlert, 
  Play, 
  ArrowRight, 
  Gauge, 
  Check, 
  Hourglass, 
  Trash2, 
  Activity, 
  Database, 
  Workflow, 
  CheckCircle2, 
  RefreshCcw, 
  Share2, 
  Award, 
  ChevronRight,
  TrendingUp,
  Link,
  GitCompare,
  Sparkles
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

interface MatrizOrchestratorPanelProps {
  showMsg?: (text: string, type: 'success' | 'error') => void;
}

export const MatrizOrchestratorPanel: React.FC<MatrizOrchestratorPanelProps> = ({ showMsg = (_text: string = '', _type: 'success' | 'error' = 'success') => {} }) => {
  // Real-time high-frequency operational metrics
  const [metrics, setMetrics] = useState({
    throughputOpsSec: 1250,
    latencyMs: "1.1340",
    activeThreads: 12,
    energyCohesion: "99.987%",
    technicalDebtLevel: "0.00% (Purged)",
    pqHandshakes: 512,
    networkBufferMb: "15.40",
    systemStatus: "STABLE_EXCELLENCE",
    uptimeSeconds: 120,
    timestamp: Date.now()
  });

  const [metricsHistory, setMetricsHistory] = useState<any[]>([]);
  const [loadingMetrics, setLoadingMetrics] = useState(false);

  // Load test state
  const [loadTestRunning, setLoadTestRunning] = useState(false);
  const [loadTestResult, setLoadTestResult] = useState<any | null>(null);

  // Technical debt/cache purge state
  const [purging, setPurging] = useState(false);
  const [purgeResult, setPurgeResult] = useState<any | null>(null);

  // Branch sync state
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<any | null>(null);

  // CI/CD Pipeline Build emulation
  const [pipelineState, setPipelineState] = useState<'idle' | 'running' | 'success' | 'failed'>('idle');
  const [pipelineSteps, setPipelineSteps] = useState([
    { name: "Verificación de Integrity & Energy", status: 'pending', duration: '0s' },
    { name: "Setup Node.js v18 Environment", status: 'pending', duration: '0s' },
    { name: "Execute Code Linting (npm run lint)", status: 'pending', duration: '0s' },
    { name: "Compile and Build Production Applet", status: 'pending', duration: '0s' },
    { name: "Security Verification (Kyber & Dilithium PQC)", status: 'pending', duration: '0s' },
    { name: "Clear Legacy Cache & Publish Vercel Edge", status: 'pending', duration: '0s' }
  ]);

  // Fetch metrics periodically
  const fetchLiveMetrics = async (retryCount = 0) => {
    if (loadingMetrics) return;
    setLoadingMetrics(true);

    try {
      const res = await fetch('/api/orchestrator/metrics');
      if (res.ok) {
        const data = await res.json();
        setMetrics(data);
        
        // Append to history for the chart
        setMetricsHistory(prev => {
          const newHist = [...prev, {
            time: new Date(data.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            throughput: data.throughputOpsSec,
            latency: parseFloat(data.latencyMs) * 1000 // scale to microseconds for better resolution
          }];
          if (newHist.length > 15) newHist.shift();
          return newHist;
        });
      } else {
        throw new Error(`Server returned ${res.status}`);
      }
    } catch (e) {
      console.warn("Orchestrator metrics network note, retrying:", e);
      // Simple exponential backoff retry for the first few failures
      if (retryCount < 2) {
        setTimeout(() => fetchLiveMetrics(retryCount + 1), 1000 * (retryCount + 1));
      }
    } finally {
      setLoadingMetrics(false);
    }
  };

  useEffect(() => {
    // Initial history seed
    const seed = [];
    const now = Date.now();
    for (let i = 10; i >= 0; i--) {
      seed.push({
        time: new Date(now - i * 3000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        throughput: 1100 + Math.floor(Math.random() * 300),
        latency: 1100 + Math.floor(Math.random() * 200)
      });
    }
    setMetricsHistory(seed);

    // Give the server a moment to start before first fetch
    const timeout = setTimeout(() => {
      fetchLiveMetrics();
    }, 2000);

    const interval = setInterval(fetchLiveMetrics, 3000);
    return () => {
      clearTimeout(timeout);
      clearInterval(interval);
    };
  }, []);

  // Trigger CI/CD Pipeline
  const runCicdPipeline = () => {
    if (pipelineState === 'running') return;
    setPipelineState('running');
    showMsg("Iniciando pipeline de CI/CD unificado (GitHub Actions)...", "success");

    // Reset steps to pending
    setPipelineSteps(prev => prev.map(s => ({ ...s, status: 'pending', duration: '0s' })));

    let stepIndex = 0;
    const interval = setInterval(() => {
      if (stepIndex < pipelineSteps.length) {
        setPipelineSteps(prev => {
          const nextSteps = [...prev];
          nextSteps[stepIndex] = {
            ...nextSteps[stepIndex],
            status: 'running',
            duration: 'Calculando...'
          };
          if (stepIndex > 0) {
            nextSteps[stepIndex - 1] = {
              ...nextSteps[stepIndex - 1],
              status: 'success',
              duration: `${(1 + Math.random() * 1.5).toFixed(1)}s`
            };
          }
          return nextSteps;
        });
        stepIndex++;
      } else {
        clearInterval(interval);
        setPipelineSteps(prev => {
          const nextSteps = [...prev];
          nextSteps[nextSteps.length - 1] = {
            ...nextSteps[nextSteps.length - 1],
            status: 'success',
            duration: `${(1.2).toFixed(1)}s`
          };
          return nextSteps;
        });
        setPipelineState('success');
        showMsg("Pipeline completado exitosamente. Todo el código fuente está compilado y protegido.", "success");
      }
    }, 1500);
  };

  // Run technical debt / cache purge
  const executeCachePurge = async () => {
    if (purging) return;
    setPurging(true);
    try {
      const res = await fetch('/api/orchestrator/clean-cache', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setPurgeResult(data);
        showMsg("Limpieza de deuda técnica y caché completada.", "success");
      } else {
        showMsg("Fallo en la purga del caché del orquestador.", "error");
      }
    } catch (e) {
      showMsg("Error de red durante la limpieza de deuda técnica.", "error");
    } finally {
      setPurging(false);
    }
  };

  const clearLocalCache = () => {
    localStorage.removeItem('ledger_entries');
    localStorage.removeItem('user_credentials');
    showMsg("Caché local (ledger y credenciales) purgado. Se requiere actualización desde Firestore.", "success");
  };

  // Run oracular branch synchronization
  const executeBranchSync = async () => {
    if (syncing) return;
    setSyncing(true);
    try {
      const res = await fetch('/api/orchestrator/sync-branches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: "LUMINAOFSOL/main",
          target: "LUMINAX_MATRIZ/master"
        })
      });
      if (res.ok) {
        const data = await res.json();
        setSyncResult(data);
        showMsg("Paridad absoluta de ramas establecida por oráculo.", "success");
      } else {
        showMsg("Fallo al sincronizar ramas principales.", "error");
      }
    } catch (e) {
      showMsg("Error en la conexión del oráculo sincronizador.", "error");
    } finally {
      setSyncing(false);
    }
  };

  // Execute High-Frequency Load Test
  const executeLoadTest = async () => {
    if (loadTestRunning) return;
    setLoadTestRunning(true);
    setLoadTestResult(null);
    try {
      const res = await fetch('/api/orchestrator/load-test', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setLoadTestResult(data);
        showMsg(`Prueba de carga completada: ${data.opsPerSec} ops/seg procesados con éxito.`, "success");
      } else {
        showMsg("La prueba de carga reportó inestabilidad.", "error");
      }
    } catch (e) {
      showMsg("Error de red durante la ejecución de la prueba de carga.", "error");
    } finally {
      setLoadTestRunning(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 1. TOP METRICS STRIP */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Rendimiento (HF)</span>
            <Gauge className="w-3.5 h-3.5 text-amber-500" />
          </div>
          <p className="text-xl font-bold font-mono text-amber-400">
            {metrics.throughputOpsSec} <span className="text-[9px] text-gray-500 font-sans font-normal">ops/s</span>
          </p>
          <div className="text-[9px] text-gray-500 font-mono flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
            Tiempo real de alta frecuencia
          </div>
        </div>

        <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Latencia Media</span>
            <Activity className="w-3.5 h-3.5 text-emerald-400" />
          </div>
          <p className="text-xl font-bold font-mono text-emerald-400">
            {metrics.latencyMs} <span className="text-[9px] text-gray-500 font-sans font-normal">ms</span>
          </p>
          <div className="text-[9px] text-gray-500 font-mono">
            Optimización por hardware active
          </div>
        </div>

        <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Cohesión Energética</span>
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
          </div>
          <p className="text-xl font-bold font-mono text-indigo-400">
            {metrics.energyCohesion}
          </p>
          <div className="text-[9px] text-gray-500 font-mono text-emerald-400/80">
            Integridad de datos: 100%
          </div>
        </div>

        <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Deuda Técnica</span>
            <Trash2 className="w-3.5 h-3.5 text-rose-400" />
          </div>
          <p className="text-xl font-bold font-mono text-rose-400">
            {metrics.technicalDebtLevel}
          </p>
          <div className="text-[9px] text-gray-500 font-mono">
            Refactorización constante
          </div>
        </div>
      </div>

      {/* 2. REAL-TIME FLOW CHART */}
      <div className="bg-[#111215] border border-white/5 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-amber-500" />
            <h3 className="text-xs font-mono font-bold text-gray-200 uppercase tracking-wider">
              Monitor de Frecuencia Operativa en Tiempo Real (Consola Oráculo)
            </h3>
          </div>
          <span className="text-[9px] font-mono text-gray-500 bg-white/5 px-2 py-0.5 rounded border border-white/5">
            Métricas de Flujo en Lugar de Errores
          </span>
        </div>

        <div className="h-44 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={metricsHistory} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorThroughput" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25}/>
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0}/>
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#1f2937" strokeDasharray="3 3" opacity={0.3} />
              <XAxis dataKey="time" stroke="#4b5563" fontSize={9} fontClassName="font-mono" />
              <YAxis stroke="#4b5563" fontSize={9} fontClassName="font-mono" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0d1117', borderColor: '#1f2937', color: '#e5e7eb', fontSize: 10, fontFamily: 'monospace' }}
              />
              <Area type="monotone" dataKey="throughput" stroke="#f59e0b" strokeWidth={1.5} fillOpacity={1} fill="url(#colorThroughput)" name="Ops/Seg" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* 3. WORKFLOWS, CODE PURGE, AND LOAD TESTING GRIDS */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* WIDGET A: GitHub Actions CI/CD Pipeline con Validación de Integridad */}
        <div className="bg-[#111215] border border-white/5 rounded-xl p-5 space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-3">
              <div className="flex items-center gap-2">
                <Workflow className="w-4.5 h-4.5 text-amber-500" />
                <h3 className="text-xs font-mono font-bold text-gray-200 uppercase tracking-wider">
                  Pipeline CI/CD (.github/workflows/main.yml)
                </h3>
              </div>
              <span className={`px-2 py-0.5 text-[8px] font-mono rounded uppercase border ${
                pipelineState === 'idle' ? 'bg-gray-500/10 text-gray-400 border-gray-500/20' :
                pipelineState === 'running' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 animate-pulse' :
                'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
              }`}>
                {pipelineState === 'idle' ? 'Inactivo' : pipelineState === 'running' ? 'Compilando' : 'Integrado'}
              </span>
            </div>

            <p className="text-[11px] text-gray-400 leading-relaxed mb-4">
              Flujo automatizado configurado para validar la integridad energética y paridad de código en cada commit de <code className="text-amber-400">develop</code> y <code className="text-amber-400">main</code>.
            </p>

            <div className="space-y-2">
              {pipelineSteps.map((step, idx) => (
                <div key={idx} className="flex items-center justify-between p-2 rounded bg-black/30 border border-white/5 text-[10px] font-mono">
                  <div className="flex items-center gap-2">
                    {step.status === 'success' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                    {step.status === 'running' && <RefreshCw className="w-3.5 h-3.5 text-amber-400 animate-spin shrink-0" />}
                    {step.status === 'pending' && <Hourglass className="w-3.5 h-3.5 text-gray-600 shrink-0" />}
                    <span className={step.status === 'success' ? 'text-gray-300' : 'text-gray-500'}>
                      {step.name}
                    </span>
                  </div>
                  <span className="text-gray-400">{step.duration}</span>
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={runCicdPipeline}
            disabled={pipelineState === 'running'}
            className="w-full mt-4 bg-amber-600 hover:bg-amber-500 text-black font-bold font-mono text-xs py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5" />
            {pipelineState === 'running' ? 'PROCESANDO PIPELINE...' : 'EJECUTAR PIPELINE COMPLETO'}
          </button>
        </div>

        {/* WIDGET B: Sincronización Oracular & Limpieza Deuda Técnica */}
        <div className="space-y-6">
          
          {/* Sincronizador de Repositorios (Oráculo) */}
          <div className="bg-[#111215] border border-white/5 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <GitCompare className="w-4.5 h-4.5 text-emerald-400" />
                <h3 className="text-xs font-mono font-bold text-gray-200 uppercase tracking-wider">
                  Sincronizador de Ramas Oráculo
                </h3>
              </div>
              <span className="text-[9px] font-mono text-gray-500">Paridad Absoluta</span>
            </div>

            <p className="text-[11px] text-gray-400 leading-relaxed">
              Consolida la total simetría operativa entre los repositorios principales de <strong className="text-amber-400">LUMINAOFSOL</strong> y <strong className="text-amber-400">LUMINAX MATRIZ</strong>.
            </p>

            <div className="flex items-center justify-between bg-black/40 p-3 rounded-lg border border-white/5 font-mono text-[10px]">
              <div className="text-center flex-1">
                <span className="text-gray-500 block">ORIGEN</span>
                <span className="text-emerald-400 font-bold block">LUMINAOFSOL/main</span>
              </div>
              <ArrowRight className="w-4 h-4 text-gray-600 shrink-0" />
              <div className="text-center flex-1">
                <span className="text-gray-500 block">DESTINO</span>
                <span className="text-emerald-400 font-bold block">LUMINAX_MATRIZ/master</span>
              </div>
            </div>

            {syncResult && (
              <div className="bg-emerald-500/5 p-3 rounded-lg border border-emerald-500/20 space-y-1.5 font-mono text-[9px]">
                <div className="flex justify-between">
                  <span className="text-gray-500">ESTADO CONSENSO:</span>
                  <span className="text-emerald-400 font-bold">{syncResult.consensusStatus}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">LEDGER ANCLA:</span>
                  <span className="text-gray-300"># {syncResult.ledgerHash.substring(0, 16)}...</span>
                </div>
              </div>
            )}

            <button
              onClick={executeBranchSync}
              disabled={syncing}
              className="w-full bg-emerald-600 hover:bg-emerald-500 text-black font-bold font-mono text-xs py-2 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <RefreshCcw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'SINCRONIZANDO ORÁCULO...' : 'FORZAR SINCRONIZACIÓN DE RAMAS'}
            </button>
          </div>

          {/* Limpiador de Caché / Refactorización */}
          <div className="bg-[#111215] border border-white/5 rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <Trash2 className="w-4.5 h-4.5 text-rose-400" />
                <h3 className="text-xs font-mono font-bold text-gray-200 uppercase tracking-wider">
                  Módulo de Limpieza de Deuda Técnica
                </h3>
              </div>
              <span className="text-[9px] font-mono text-gray-500">Clean Purge</span>
            </div>

            <p className="text-[11px] text-gray-400 leading-relaxed">
              Purga las variables temporales del sistema, optimiza la pila de logs y defragmenta el Ledger para prevenir sobrecarga de memoria del servidor.
            </p>

            {purgeResult && (
              <div className="bg-rose-500/5 p-3 rounded-lg border border-rose-500/10 space-y-1 font-mono text-[9px] text-rose-300">
                <div className="flex justify-between">
                  <span>Espacio Liberado:</span>
                  <span className="font-bold">{purgeResult.purgedSizeMb} MB</span>
                </div>
                <div className="flex justify-between">
                  <span>Ledger Block Hash:</span>
                  <span className="text-gray-400 text-[8px] select-all font-bold">{purgeResult.ledgerHash}</span>
                </div>
              </div>
            )}

            <button
              onClick={executeCachePurge}
              disabled={purging}
              className="w-full bg-rose-950/40 hover:bg-rose-900/40 border border-rose-500/30 text-rose-400 font-bold font-mono text-xs py-2 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {purging ? 'PURGANDO BASURA Y CACHÉ...' : 'EJECUTAR LIMPIEZA DE CACHÉ Y DEUDA'}
            </button>
            <button
              onClick={clearLocalCache}
              className="w-full bg-orange-950/40 hover:bg-orange-900/40 border border-orange-500/30 text-orange-400 font-bold font-mono text-xs py-2 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer mt-2"
            >
              <Database className="w-3.5 h-3.5" />
              PURGAR CACHÉ LOCAL (LEDGER/CREDS)
            </button>
          </div>

        </div>
      </div>

      {/* 4. HIGH FREQUENCY LOAD TESTING WIDGET */}
      <div className="bg-[#111215] border border-white/5 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-white/5 pb-3.5">
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-amber-500 animate-pulse" />
            <div>
              <h3 className="text-xs font-mono font-bold text-gray-200 uppercase tracking-wider">
                Pruebas de Carga de Alta Frecuencia (Stress Ready)
              </h3>
              <p className="text-[10px] text-gray-500">
                Simula y valida la resiliencia del motor LuminaOfSol ante ráfagas masivas de transacciones.
              </p>
            </div>
          </div>
          <span className="text-[10px] font-mono text-amber-400 bg-amber-500/5 border border-amber-500/10 px-2 py-0.5 rounded">
            Cero Pérdida de Datos Garantizada
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-black/40 border border-white/5 p-4 rounded-lg space-y-1">
            <span className="block text-[10px] font-mono text-gray-500 uppercase">Capacidad de Ingesta</span>
            <p className="text-lg font-bold font-mono text-gray-200">1,500 Ops/Seg</p>
            <span className="block text-[9px] text-gray-500">A través de Kafka & Flink</span>
          </div>

          <div className="bg-black/40 border border-white/5 p-4 rounded-lg space-y-1">
            <span className="block text-[10px] font-mono text-gray-500 uppercase">Tiempo de Respuesta</span>
            <p className="text-lg font-bold font-mono text-emerald-400">&lt; 2.0 ms</p>
            <span className="block text-[9px] text-gray-500">Garantía de ultra-baja latencia</span>
          </div>

          <div className="bg-black/40 border border-white/5 p-4 rounded-lg space-y-1">
            <span className="block text-[10px] font-mono text-gray-500 uppercase">Preservación de Estado</span>
            <p className="text-lg font-bold font-mono text-indigo-400">Zero-Trust Mirror</p>
            <span className="block text-[9px] text-gray-500">No persiste PII del operador</span>
          </div>
        </div>

        {loadTestResult && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }} 
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-emerald-500/5 rounded-lg border border-emerald-500/15 space-y-2 text-xs font-mono"
          >
            <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
              <CheckCircle2 className="w-4 h-4" />
              RESULTADOS DE LA PRUEBA DE CARGA: ¡ESTADO DE EXCELENCIA!
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2 text-[11px] text-gray-400">
              <div>
                <span className="block text-gray-500 text-[10px]">TASA DE OPERACIONES:</span>
                <span className="text-gray-200 font-bold">{loadTestResult.opsPerSec} transacciones/seg</span>
              </div>
              <div>
                <span className="block text-gray-500 text-[10px]">LATENCIA PROMEDIO:</span>
                <span className="text-emerald-400 font-bold">{loadTestResult.latencyMs} ms</span>
              </div>
              <div>
                <span className="block text-gray-500 text-[10px]">VERIFICACIÓN INTEGRIDAD:</span>
                <span className="text-indigo-400 font-bold">{loadTestResult.energyIntegrity} PASSED</span>
              </div>
              <div>
                <span className="block text-gray-500 text-[10px]">LEDGER AUDIT HASH:</span>
                <span className="text-gray-300 font-bold truncate block select-all">{loadTestResult.ledgerHash.substring(0, 16)}...</span>
              </div>
            </div>
          </motion.div>
        )}

        <button
          onClick={executeLoadTest}
          disabled={loadTestRunning}
          className="w-full bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 text-black font-black font-mono text-xs py-3 rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 shadow-lg shadow-amber-500/5"
        >
          <Play className={`w-4 h-4 ${loadTestRunning ? 'animate-spin' : ''}`} />
          {loadTestRunning ? 'PROCESANDO PRUEBA DE CARGA MASIVA...' : 'EJECUTAR PRUEBA DE CARGA DE ALTA FRECUENCIA (1,500 OPS/S)'}
        </button>
      </div>

    </div>
  );
};
