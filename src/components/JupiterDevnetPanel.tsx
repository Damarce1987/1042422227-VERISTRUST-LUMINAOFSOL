import React, { useState, useEffect, useCallback } from 'react';
import {
  Zap,
  RefreshCw,
  Play,
  ShieldCheck,
  Activity,
  Clock,
  CheckCircle2,
  AlertTriangle,
  ArrowRightLeft,
  Terminal,
} from 'lucide-react';

interface RetryTelemetryItem {
  attempt: number;
  endpoint: string;
  statusCode: number | null;
  outcome: string;
  error: string | null;
  expCapMs: number;
  backoffDelayMs: number;
  durationMs: number;
  timestamp: string;
}

interface JupiterDevnetPanelProps {
  defaultWalletAddress?: string;
  onSuccessBanner?: (msg: string) => void;
  onErrorBanner?: (msg: string) => void;
}

export const JupiterDevnetPanel: React.FC<JupiterDevnetPanelProps> = ({
  defaultWalletAddress = 'PaymEPK2oqwT9TXAVfadjztH2H6KfLEB9Hhd5Q5frvP',
  onSuccessBanner,
  onErrorBanner,
}) => {
  const [statusData, setStatusData] = useState<any>(null);
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [busyAction, setBusyAction] = useState<'quote' | 'execute' | 'resilience' | null>(null);

  const [selectedPairId, setSelectedPairId] = useState('SOL_TO_USDC_DEVNET');
  const [amountHuman, setAmountHuman] = useState('0.25');
  const [slippageBps, setSlippageBps] = useState('50');
  const [walletAddress, setWalletAddress] = useState(defaultWalletAddress);
  const [injectFailures, setInjectFailures] = useState<number>(1);

  const [activeQuote, setActiveQuote] = useState<any>(null);
  const [lastExecution, setLastExecution] = useState<any>(null);
  const [resilienceReport, setResilienceReport] = useState<any>(null);

  const loadStatus = useCallback(async () => {
    setLoadingStatus(true);
    try {
      const res = await fetch('/api/jupiter-devnet/status');
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Error consultando estado de Solana Devnet.');
      }
      setStatusData(data);
    } catch (err: any) {
      onErrorBanner?.(err?.message || 'Error consultando estado Jupiter Devnet.');
    } finally {
      setLoadingStatus(false);
    }
  }, [onErrorBanner]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  useEffect(() => {
    if (defaultWalletAddress) setWalletAddress(defaultWalletAddress);
  }, [defaultWalletAddress]);

  const pairs: any[] = statusData?.pairs || [];
  const selectedPair = pairs.find((p) => p.id === selectedPairId) || pairs[0];

  const toRawUnits = (human: string, decimals: number): string => {
    const val = Number(human);
    if (!Number.isFinite(val) || val <= 0) return '0';
    return String(Math.floor(val * Math.pow(10, decimals)));
  };

  const formatRawUnits = (raw: string, decimals: number): string => {
    const num = Number(raw || '0');
    if (!Number.isFinite(num)) return '0';
    return (num / Math.pow(10, decimals)).toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 6,
    });
  };

  const handleRequestQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPair) return;
    const amountRaw = toRawUnits(amountHuman, selectedPair.inputDecimals);
    if (amountRaw === '0') {
      onErrorBanner?.('Ingresa un monto mayor a 0 para cotizar.');
      return;
    }

    setBusyAction('quote');
    onErrorBanner?.('');
    try {
      const res = await fetch('/api/jupiter-devnet/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          inputMint: selectedPair.inputMint,
          outputMint: selectedPair.outputMint,
          amountRaw,
          slippageBps: Number(slippageBps || 50),
          simulateTransientFailures: injectFailures,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Fallo al cotizar en Jupiter Devnet.');
      }
      setActiveQuote(data.quote);
      setLastExecution(null);
      onSuccessBanner?.(
        `Cotización ${data.quote.quoteId} lista (${data.quote.quoteSource}) · Slot Devnet #${data.quote.devnetSnapshot.slot.toLocaleString()} · ${data.quote.attempts} intento(s).`
      );
      await loadStatus();
    } catch (err: any) {
      onErrorBanner?.(err?.message || 'Error ejecutando cotización Jupiter Devnet.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleSimulateExecute = async () => {
    if (!activeQuote) return;
    setBusyAction('execute');
    try {
      const res = await fetch('/api/jupiter-devnet/simulate-execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quoteId: activeQuote.quoteId,
          userPublicKey: walletAddress,
          idempotencyKey: `IDEMP-${activeQuote.quoteId}`,
          priorityFeeLamports: 5000,
          simulateTransientFailures: injectFailures,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Error simulando orden en Devnet.');
      }
      setLastExecution(data.execution);
      onSuccessBanner?.(
        `Simulación ${data.execution.executionId} ${data.idempotentReplay ? '(Replay Idempotente)' : 'ejecutada'} en Devnet · ${data.execution.computeUnitsConsumed.toLocaleString()} CU.`
      );
      await loadStatus();
    } catch (err: any) {
      onErrorBanner?.(err?.message || 'Error en simulación de orden Devnet.');
    } finally {
      setBusyAction(null);
    }
  };

  const handleRunResilienceTest = async () => {
    setBusyAction('resilience');
    try {
      const res = await fetch('/api/jupiter-devnet/run-resilience-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userPublicKey: walletAddress,
          transientFailures: 2,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Fallo la prueba de resiliencia.');
      }
      setResilienceReport(data);
      setActiveQuote(data.quote);
      setLastExecution(data.execution);
      onSuccessBanner?.(
        `Prueba Devnet + Backoff con Jitter: ${data.verdict} (${data.summary.retriesExecuted} reintentos recuperados, ${data.summary.totalBackoffJitterMs}ms backoff).`
      );
      await loadStatus();
    } catch (err: any) {
      onErrorBanner?.(err?.message || 'Error ejecutando prueba de resiliencia.');
    } finally {
      setBusyAction(null);
    }
  };

  const retryPolicy = statusData?.jupiterConfig?.retryPolicy;

  return (
    <div className="space-y-6 text-xs">
      {/* Header Strip: Solana Devnet Live + Backoff Policy */}
      <div className="bg-[#151619] border border-white/10 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-bold">
              CLUSTER: SOLANA DEVNET
            </span>
            <span className="px-2 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/30 text-cyan-300">
              BACKOFF EXPONENCIAL + FULL JITTER
            </span>
          </div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Zap className="w-4 h-4 text-amber-400" />
            Cliente Jupiter &amp; Simulador de Órdenes en Solana Devnet
          </h2>
          <p className="text-gray-400">
            Cotiza rutas Jupiter, ancla el blockhash en vivo de Solana Devnet y simula órdenes con reintentos automáticos, jitter aleatorio, idempotencia y bitácora hash.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRunResilienceTest}
            disabled={busyAction !== null}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{busyAction === 'resilience' ? 'Probando Backoff...' : 'Probar Quote + Exec + Backoff'}</span>
          </button>
          <button
            type="button"
            onClick={loadStatus}
            disabled={loadingStatus}
            className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingStatus ? 'animate-spin' : ''}`} />
            <span>Sync Devnet</span>
          </button>
        </div>
      </div>

      {/* Live Devnet & Policy Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="p-4 bg-[#151619] border border-white/10 rounded-xl">
          <span className="text-[11px] text-gray-400 block">Slot Solana Devnet</span>
          <span className="text-lg font-bold font-mono tabular-nums text-emerald-400">
            #{statusData?.devnet?.slot ? Number(statusData.devnet.slot).toLocaleString() : '—'}
          </span>
          <span className="text-[10px] font-mono text-gray-500 block">
            {statusData?.devnet?.source || 'CONNECTING'} ({statusData?.devnet?.latencyMs ?? '—'} ms)
          </span>
        </div>

        <div className="p-4 bg-[#151619] border border-white/10 rounded-xl">
          <span className="text-[11px] text-gray-400 block">Blockhash Devnet Activo</span>
          <span className="text-xs font-bold font-mono text-cyan-300 truncate block mt-1">
            {statusData?.devnet?.blockhash || '—'}
          </span>
          <span className="text-[10px] font-mono text-gray-500 block mt-1">
            Altura válida: {statusData?.devnet?.lastValidBlockHeight?.toLocaleString() || '—'}
          </span>
        </div>

        <div className="p-4 bg-[#151619] border border-white/10 rounded-xl">
          <span className="text-[11px] text-gray-400 block">Política de Reintentos</span>
          <span className="text-lg font-bold font-mono tabular-nums text-amber-300">
            Max {retryPolicy?.maxRetries ?? 4} Reintentos
          </span>
          <span className="text-[10px] font-mono text-gray-500 block">
            Base {retryPolicy?.baseDelayMs ?? 300}ms · Tope {retryPolicy?.maxDelayMs ?? 8000}ms · {retryPolicy?.jitterStrategy || 'full'} jitter
          </span>
        </div>

        <div className="p-4 bg-[#151619] border border-white/10 rounded-xl">
          <span className="text-[11px] text-gray-400 block">Simulaciones Registradas</span>
          <span className="text-lg font-bold font-mono tabular-nums text-white">
            {statusData?.recentExecutions?.length ?? 0} órdenes
          </span>
          <span className="text-[10px] font-mono text-gray-500 block">
            {statusData?.recentQuotes?.length ?? 0} cotizaciones guardadas
          </span>
        </div>
      </div>

      {/* Main 2-Col Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Quote & Execution Controls */}
        <div className="lg:col-span-5 bg-[#151619] border border-white/10 rounded-2xl p-5 space-y-4">
          <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
            <ArrowRightLeft className="w-4 h-4" />
            1. Parámetros de Cotización y Simulación
          </h3>

          <form onSubmit={handleRequestQuote} className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-gray-300 font-semibold block">Par de Activos (Solana Devnet):</label>
              <select
                value={selectedPairId}
                onChange={(e) => {
                  const nextId = e.target.value;
                  setSelectedPairId(nextId);
                  const found = pairs.find((p) => p.id === nextId);
                  if (found) setAmountHuman(found.defaultAmountHuman);
                }}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-slate-100"
              >
                {pairs.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-gray-300 font-semibold block">
                  Monto ({selectedPair?.inputSymbol || 'IN'}):
                </label>
                <input
                  type="number"
                  step="any"
                  min="0.0001"
                  value={amountHuman}
                  onChange={(e) => setAmountHuman(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 font-mono text-slate-100"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="text-gray-300 font-semibold block">Slippage (bps):</label>
                <input
                  type="number"
                  min="1"
                  max="5000"
                  value={slippageBps}
                  onChange={(e) => setSlippageBps(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 font-mono text-slate-100"
                  required
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-gray-300 font-semibold block">Billetera Solana (Signer Simulado):</label>
              <input
                type="text"
                value={walletAddress}
                onChange={(e) => setWalletAddress(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 font-mono text-[11px] text-slate-100"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="text-gray-300 font-semibold block">
                Prueba de Fallos Transitorios HTTP 429/503 (Backoff + Jitter):
              </label>
              <select
                value={injectFailures}
                onChange={(e) => setInjectFailures(Number(e.target.value))}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-slate-200 font-mono"
              >
                <option value={0}>0 fallos inyectados (Conexión directa)</option>
                <option value={1}>1 fallo transitorio 429 (Verifica 1 reintento con jitter)</option>
                <option value={2}>2 fallos transitorios 429→503 (Verifica backoff exponencial)</option>
                <option value={3}>3 fallos transitorios 429→503→429 (Estrés máximo)</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              <button
                type="submit"
                disabled={busyAction !== null}
                className="py-2.5 px-3 bg-cyan-600 hover:bg-cyan-500 text-black font-bold rounded-xl cursor-pointer disabled:opacity-50"
              >
                {busyAction === 'quote' ? 'Cotizando...' : '1. Cotizar Jupiter'}
              </button>
              <button
                type="button"
                onClick={handleSimulateExecute}
                disabled={!activeQuote || busyAction !== null}
                className="py-2.5 px-3 bg-emerald-600 hover:bg-emerald-500 text-black font-bold rounded-xl cursor-pointer disabled:opacity-40"
              >
                {busyAction === 'execute' ? 'Simulando...' : '2. Simular Ejecución'}
              </button>
            </div>
          </form>

          {resilienceReport && (
            <div className="p-3.5 rounded-xl bg-emerald-950/25 border border-emerald-500/35 space-y-1 font-mono text-[11px]">
              <div className="flex items-center justify-between text-emerald-300 font-bold">
                <span>VEREDICTO PRUEBA RESILIENCIA</span>
                <span>{resilienceReport.verdict}</span>
              </div>
              <div className="text-gray-300">
                Reintentos recuperados: {resilienceReport.summary.retriesExecuted} · Jitter total: {resilienceReport.summary.totalBackoffJitterMs} ms
              </div>
            </div>
          )}
        </div>

        {/* Right: Quote Details + Execution Simulation Logs + Retry Telemetry */}
        <div className="lg:col-span-7 space-y-5">
          {activeQuote ? (
            <div className="bg-[#151619] border border-white/10 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <span className="text-[10px] font-mono text-cyan-300 block">COTIZACIÓN ACTIVA · {activeQuote.quoteSource}</span>
                  <h4 className="text-sm font-bold text-white font-mono">{activeQuote.quoteId}</h4>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-black/50 border border-white/10 font-mono text-[11px] text-emerald-300">
                  {activeQuote.attempts} intento(s) · {activeQuote.totalLatencyMs} ms
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 font-mono text-[11px]">
                <div className="p-3 rounded-xl bg-black/40 border border-white/10">
                  <span className="text-gray-400 block">Salida Esperada</span>
                  <span className="text-emerald-400 font-bold text-sm">
                    {selectedPair
                      ? `${formatRawUnits(activeQuote.outAmount, selectedPair.outputDecimals)} ${selectedPair.outputSymbol}`
                      : activeQuote.outAmount}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-black/40 border border-white/10">
                  <span className="text-gray-400 block">Mínimo Garantizado</span>
                  <span className="text-slate-200 font-bold text-sm">
                    {selectedPair
                      ? `${formatRawUnits(activeQuote.otherAmountThreshold, selectedPair.outputDecimals)} ${selectedPair.outputSymbol}`
                      : activeQuote.otherAmountThreshold}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-black/40 border border-white/10">
                  <span className="text-gray-400 block">Impacto / Ruta</span>
                  <span className="text-amber-300 font-bold text-sm">
                    {Number(activeQuote.priceImpactPct || 0).toFixed(4)}%
                  </span>
                  <span className="text-[10px] text-gray-400 block truncate">
                    {activeQuote.routePlan?.[0]?.label || 'Jupiter AMM'}
                  </span>
                </div>
              </div>

              {/* Retry & Jitter Telemetry Trace */}
              <div className="space-y-2">
                <h5 className="text-[11px] font-bold text-gray-300 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-amber-400" />
                  Trazabilidad de Reintentos, Backoff Exponencial y Jitter
                </h5>
                <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                  {(activeQuote.retryTelemetry || []).map((t: RetryTelemetryItem, i: number) => (
                    <div
                      key={i}
                      className={`px-3 py-2 rounded-lg border font-mono text-[10px] flex flex-wrap items-center justify-between gap-2 ${
                        t.outcome === 'SUCCESS'
                          ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300'
                          : 'bg-amber-950/20 border-amber-500/30 text-amber-300'
                      }`}
                    >
                      <span>
                        Intento #{t.attempt} · {t.outcome} {t.statusCode ? `(HTTP ${t.statusCode})` : ''}
                      </span>
                      <span>
                        {t.backoffDelayMs > 0
                          ? `Backoff+Jitter: ${t.backoffDelayMs}ms (Tope exp: ${t.expCapMs}ms)`
                          : `Latencia OK: ${t.durationMs}ms`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 text-center text-gray-400 space-y-2">
              <Clock className="w-7 h-7 text-cyan-400 mx-auto opacity-80" />
              <p className="text-sm font-semibold text-slate-200">Sin cotización activa todavía</p>
              <p>Pulsa &quot;1. Cotizar Jupiter&quot; o &quot;Probar Quote + Exec + Backoff&quot; para ejecutar el flujo completo en Solana Devnet.</p>
            </div>
          )}

          {lastExecution && (
            <div className="bg-[#151619] border border-emerald-500/30 rounded-2xl p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-emerald-400 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  Simulación de Orden Confirmada ({lastExecution.executionId})
                </h4>
                <span className="font-mono text-[11px] text-cyan-300">
                  {lastExecution.computeUnitsConsumed.toLocaleString()} CU · Slot #{lastExecution.devnetSlot.toLocaleString()}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 font-mono text-[10px]">
                <div className="p-2.5 bg-black/40 border border-white/10 rounded-lg truncate">
                  <span className="text-gray-400">Correlation ID: </span>
                  <span className="text-slate-200">{lastExecution.correlationId}</span>
                </div>
                <div className="p-2.5 bg-black/40 border border-white/10 rounded-lg truncate">
                  <span className="text-gray-400">Ledger Hash: </span>
                  <span className="text-emerald-300">{lastExecution.ledgerHash || 'ANCORADO'}</span>
                </div>
              </div>

              <div className="bg-[#0A0B0E] border border-white/10 rounded-xl p-3 font-mono text-[10px] text-slate-300 space-y-1 max-h-40 overflow-y-auto">
                <div className="flex items-center gap-1.5 text-cyan-400 font-bold mb-1">
                  <Terminal className="w-3.5 h-3.5" />
                  <span>Solana Devnet Simulation Logs ({lastExecution.executionSource})</span>
                </div>
                {(lastExecution.simulationLogs || []).map((line: string, idx: number) => (
                  <div key={idx} className="break-all">
                    {line}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Persisted Execution History */}
      <div className="bg-[#151619] border border-white/10 rounded-2xl p-5 space-y-3">
        <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
          <ShieldCheck className="w-4 h-4" />
          Historial Persistente de Simulaciones Jupiter Devnet
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 text-[11px]">
                <th className="py-2.5 px-3">Ejecución</th>
                <th className="py-2.5 px-3">Origen / Cluster</th>
                <th className="py-2.5 px-3 text-right">Slot Devnet</th>
                <th className="py-2.5 px-3 text-right">Compute Units</th>
                <th className="py-2.5 px-3 text-right">Reintentos</th>
                <th className="py-2.5 px-3 text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-mono text-[11px]">
              {(statusData?.recentExecutions || []).map((ex: any) => {
                const retryCount = (ex.retry_telemetry || []).filter((r: any) => r.outcome !== 'SUCCESS').length;
                return (
                  <tr key={ex.execution_id} className="hover:bg-white/[0.02]">
                    <td className="py-2 px-3 text-cyan-300">{ex.execution_id}</td>
                    <td className="py-2 px-3 text-gray-300">{ex.execution_source}</td>
                    <td className="py-2 px-3 text-right tabular-nums text-slate-200">
                      #{Number(ex.devnet_slot).toLocaleString()}
                    </td>
                    <td className="py-2 px-3 text-right tabular-nums text-slate-200">
                      {Number(ex.compute_units_consumed).toLocaleString()} CU
                    </td>
                    <td className="py-2 px-3 text-right tabular-nums text-amber-300">
                      {retryCount}
                    </td>
                    <td className="py-2 px-3 text-right text-emerald-400 font-bold">
                      {ex.status}
                    </td>
                  </tr>
                );
              })}
              {(!statusData?.recentExecutions || statusData.recentExecutions.length === 0) && (
                <tr>
                  <td colSpan={6} className="py-5 text-center text-gray-500 font-sans">
                    No hay simulaciones Devnet registradas aún. Ejecuta una cotización y simulación arriba.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
