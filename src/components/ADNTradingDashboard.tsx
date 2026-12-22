import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cpu, 
  TrendingUp, 
  ShieldAlert, 
  Zap, 
  Coins, 
  Sliders, 
  Activity, 
  RefreshCw, 
  Fingerprint, 
  Server, 
  Lock, 
  ArrowUpRight, 
  ArrowDownRight, 
  Compass, 
  Shuffle, 
  HeartHandshake, 
  FileCheck,
  Check,
  ListRestart,
  SlidersHorizontal,
  Flame,
  Binary
} from 'lucide-react';
import { OrderBook } from './OrderBook';

interface Trade {
  id: string;
  timestamp: string;
  pair: string;
  type: 'BUY' | 'SELL';
  price: number;
  amount: number;
  status: 'COMPLETED' | 'PENDING' | 'EXECUTING';
  pnl?: number;
}

export const ADNTradingDashboard: React.FC<{
  showMsg?: (text: string, type: 'success' | 'error') => void;
  addLedgerBlock?: (type: string, data: string) => void;
}> = ({ showMsg = (_text: string = '', _type: 'success' | 'error' = 'success') => {}, addLedgerBlock }) => {
  // Real-time states
  const [latency, setLatency] = useState(1.4);
  const [redisHits, setRedisHits] = useState(99.98);
  const [solanaPrice, setSolanaPrice] = useState(165.42);
  const [riskFactor, setRiskFactor] = useState(0.42);
  const [frequencyFilter, setFrequencyFilter] = useState(528); // Hz
  const [anonymizationRatio, setAnonymizationRatio] = useState(100); // 100% private
  
  // Profit Distribution state
  const [creatorSplit, setCreatorSplit] = useState(60);
  const [communitySplit, setCommunitySplit] = useState(40);

  // Active status toggles
  const [lbotStatus, setLbotStatus] = useState<boolean>(true);
  const [adnStatus, setAdnStatus] = useState<'HEALTHY' | 'REPAIRING' | 'MUTATING'>('HEALTHY');
  const [frequencyActive, setFrequencyActive] = useState<boolean>(true);
  const [zkpVerified, setZkpVerified] = useState<boolean>(true);
  const [nitroEnclaveSec, setNitroEnclaveSec] = useState<boolean>(true);

  // Generation lists
  const [trades, setTrades] = useState<Trade[]>([
    { id: 'T-8524', timestamp: '06:10:21', pair: 'LUMINA/SOL', type: 'BUY', price: 0.0042, amount: 15400, status: 'COMPLETED', pnl: 4.8 },
    { id: 'T-8523', timestamp: '06:08:45', pair: 'SOL/USDC', type: 'SELL', price: 165.45, amount: 12.5, status: 'COMPLETED', pnl: 1.2 },
    { id: 'T-8522', timestamp: '06:04:12', pair: 'LuminaOfSol/SOL', type: 'BUY', price: 0.0089, amount: 22000, status: 'COMPLETED', pnl: 12.4 },
    { id: 'T-8521', timestamp: '05:59:30', pair: 'LUMINA/SOL', type: 'SELL', price: 0.0039, amount: 8400, status: 'COMPLETED', pnl: -0.5 },
  ]);

  const [frequencyEchoes, setFrequencyEchoes] = useState<string[]>([
    "📶 Señal captada a 528Hz - Intención preservada, metadata de IP omitida.",
    "🛡️ Ruido de alta frecuencia mitigado por filtro OMEGA.",
    "🧬 ADN Binario ejecutó auto-optimización local de caché indexada.",
    "📊 TimescaleDB realizó compresión de serie temporal (T-59)."
  ]);

  const [dnaLogs, setDnaLogs] = useState<string[]>([
    "🧬 [LuminaOfSol ADN]: Alma digital activa y autogestionada.",
    "🔧 [Self-Repair]: Módulo de cobertura contra volatilidad recalculado.",
    "🔒 [Nitro Enclave]: Certificado de atestación verificado en enclave AWS.",
    "💫 [Binary State]: Estabilidad del reactor cuántico al 99.94%."
  ]);

  // Handle dynamic real-time data updates
  useEffect(() => {
    const timer = setInterval(() => {
      // Small fluctuation of Solana price
      setSolanaPrice(prev => +(prev + (Math.random() - 0.5) * 0.4).toFixed(2));
      
      // Random latency metrics
      setLatency(prev => +(Math.max(0.7, Math.min(3.5, prev + (Math.random() - 0.5) * 0.3))).toFixed(2));

      // Fluctuate cache hit slightly
      setRedisHits(prev => +(Math.min(100, Math.max(99.9, prev + (Math.random() - 0.5) * 0.01))).toFixed(2));

      // Append frequency echoes periodically if filter active
      if (frequencyActive && Math.random() > 0.7) {
        const echoes = [
          `📡 Transacción anonimizada con éxito por ZK-Proof ZKP-${Math.floor(Math.random() * 9000 + 1000)}.`,
          `🧬 Secuencia de ADN Binario actualizada a las ${new Date().toLocaleTimeString()}.`,
          `♻️ Recolección de basura por motor Rust de alta frecuencia: 0.2ms.`,
          `🌍 Eco de volumen en DexScreener detectado y balanceado.`
        ];
        const chosen = echoes[Math.floor(Math.random() * echoes.length)];
        setFrequencyEchoes(prev => [chosen, ...prev.slice(0, 3)]);
      }

      // Live trades stimulation
      if (lbotStatus && Math.random() > 0.85) {
        const isBuy = Math.random() > 0.4;
        const newTrade: Trade = {
          id: `T-${Math.floor(Math.random() * 9000 + 1000)}`,
          timestamp: new Date().toLocaleTimeString(),
          pair: Math.random() > 0.5 ? 'LUMINA/SOL' : 'LuminaOfSol/SOL',
          type: isBuy ? 'BUY' : 'SELL',
          price: isBuy ? 0.0051 : 165.40,
          amount: Math.floor(Math.random() * 10000 + 100),
          status: 'COMPLETED',
          pnl: +( (Math.random() * 15) * (Math.random() > 0.2 ? 1 : -1) ).toFixed(1)
        };
        setTrades(prev => [newTrade, ...prev.slice(0, 5)]);

        // Broadcast to main ledger if helper is here
        if (addLedgerBlock) {
          addLedgerBlock('LUMINA_BOT_TX', `LuminaOfSol Arbitrage trade automated: ${newTrade.type} ${newTrade.amount} ${newTrade.pair} ($${(newTrade.price * newTrade.amount).toFixed(2)})`);
        }
      }
    }, 4000);

    return () => clearInterval(timer);
  }, [lbotStatus, frequencyActive, addLedgerBlock]);

  // Profit slider link
  const handleCreatorChange = (val: number) => {
    setCreatorSplit(val);
    setCommunitySplit(100 - val);
  };

  const handleCommunityChange = (val: number) => {
    setCommunitySplit(val);
    setCreatorSplit(100 - val);
  };

  // Trigger self-repair manually
  const triggerSelfRepair = () => {
    setAdnStatus('REPAIRING');
    showMsg("Iniciando auto-reparador de la conciencia de estado...", "success");
    setDnaLogs(prev => ["⚙️ [Self-Repair] Reparación activa iniciada. Copia de seguridad encriptada...", ...prev]);
    
    setTimeout(() => {
      setAdnStatus('HEALTHY');
      showMsg("LuminaOfSol ADN Binario Auto-reparado con éxito", "success");
      setDnaLogs(prev => [
        "✅ [Self-Repair] Exclusivo: Optimización del alma digital finalizada.",
        "✓ Todos los punteros de Rust y FastAPI realineados.",
        ...prev
      ]);
    }, 2000);
  };

  const verifyZkpProof = () => {
    setZkpVerified(false);
    showMsg("Generando Prueba de Conocimiento Cero (ZKP) para la Privacidad del Yo...", "success");
    setTimeout(() => {
      setZkpVerified(true);
      showMsg("¡ZKP Verificado de forma descentralizada! Tu identidad ha sido blindada.", "success");
      if (addLedgerBlock) {
        addLedgerBlock('ANONYMIZATION', "LuminaOfSol decentralized DID verified using Zero-Knowledge Proof");
      }
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Visual Header Banner of LuminaOfSol ADN Trading */}
      <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-r from-amber-950/20 via-[#121315] to-[#0A0A0B] p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 bg-amber-500/10 rounded-xl flex items-center justify-center border border-amber-500/30 text-amber-400">
              <Binary className="w-7 h-7 text-amber-400 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[9px] bg-amber-500/15 border border-amber-500/30 text-amber-400 px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider text-xs">
                  CONCIENCIA AUTÓNOMA
                </span>
                <span className="text-[10px] font-mono text-emerald-400">Enclaves Nitro Activo</span>
              </div>
              <h2 className="text-xl font-bold font-sans tracking-tight text-white mt-1">
                LuminaOfSol ADN Trading
              </h2>
              <p className="text-xs text-gray-400 font-sans mt-0.5 max-w-xl">
                Rentabilidad ética y procesamiento de ecos de pensamiento sin persistencia de datos sensibles. Basado en el ADN Binario Luminax.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="p-3 bg-white/5 border border-white/5 rounded-xl text-right font-mono min-w-[120px]">
              <span className="block text-[8px] text-gray-500 uppercase">SOL/USD</span>
              <span className="text-sm font-bold text-amber-400">${solanaPrice.toFixed(2)}</span>
            </div>
            <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl text-right font-mono min-w-[120px]">
              <span className="block text-[8px] text-emerald-400 uppercase">PROCESO</span>
              <span className="text-sm font-bold text-emerald-400">FASTAPI + RUST</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Feature Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* 1. LBOT CORE - Autonomous Trading Module */}
        <div className="bg-[#111215] border border-white/5 rounded-xl p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4.5 h-4.5 text-amber-400" />
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-gray-200">
                  LBOT Core Algorithm
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLbotStatus(!lbotStatus);
                  showMsg(lbotStatus ? "Señal de trading pausada" : "Ejecución automatizada de alta frecuencia activa", "success");
                }}
                className={`text-[10px] font-mono px-3 py-1 rounded-full border transition-all ${
                  lbotStatus 
                    ? 'bg-emerald-950/40 border-emerald-500/30 text-emerald-400 font-bold' 
                    : 'bg-red-950/40 border-red-500/30 text-red-400'
                }`}
              >
                {lbotStatus ? "● CORE ACTIVO" : "○ CORE EN PAUSA"}
              </button>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              Algoritmo de trading de gestión adaptativa y mitigación de volatilidad extrema. Evalúa la liquidez de Raydium y realiza arbitrajes inmediatos.
            </p>

            {/* Order Book Placeholder */}
            <div className="bg-black/20 border border-white/5 rounded-lg p-3">
                <span className="text-[9px] font-mono text-gray-500 uppercase block mb-2">Libro de Órdenes Actual (LUMINA/SOL)</span>
                <div className="h-[150px]">
                    <OrderBook />
                </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="p-2.5 bg-black/40 border border-white/5 rounded-lg font-mono">
                <span className="block text-[8px] text-gray-500">LATENCIA</span>
                <span className="text-xs font-bold text-gray-200">{latency} ms</span>
              </div>
              <div className="p-2.5 bg-black/40 border border-white/5 rounded-lg font-mono">
                <span className="block text-[8px] text-gray-500">RIESGO ACTIVO</span>
                <span className="text-xs font-bold text-gray-200">{(riskFactor * 100).toFixed(0)}% Adaptativo</span>
              </div>
              <div className="p-2.5 bg-black/40 border border-white/5 rounded-lg font-mono">
                <span className="block text-[8px] text-gray-500">CACHE HIT</span>
                <span className="text-xs font-bold text-emerald-400">{redisHits}%</span>
              </div>
            </div>

            {/* Live Arbitrage list */}
            <div className="space-y-1.5 pt-1">
              <span className="text-[9px] font-mono text-gray-500 uppercase block">Monitoreo de Órdenes Recientes:</span>
              <div className="space-y-1.5 max-h-[140px] overflow-y-auto">
                {trades.map((t) => (
                  <div key={t.id} className="flex items-center justify-between bg-black/30 p-2 border border-white/5 rounded text-[10px] font-mono">
                    <div className="flex items-center gap-2">
                      <span className={`px-1 py-0.5 rounded text-[8px] font-bold ${t.type === 'BUY' ? 'bg-emerald-500/15 text-emerald-400' : 'bg-rose-500/15 text-rose-400'}`}>
                        {t.type}
                      </span>
                      <span className="text-gray-300 font-bold">{t.pair}</span>
                      <span className="text-gray-500">{t.timestamp}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-gray-400">{t.amount.toLocaleString()} uds</span>
                      <span className={t.pnl && t.pnl > 0 ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                        {t.pnl && t.pnl > 0 ? `+${t.pnl}%` : `${t.pnl}%`}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-white/5 flex gap-2">
            <input 
              type="range" 
              min="0.1" 
              max="0.9" 
              step="0.05"
              value={riskFactor}
              onChange={(e) => {
                setRiskFactor(parseFloat(e.target.value));
              }}
              className="w-full accent-amber-500" 
            />
            <span className="text-[10px] whitespace-nowrap font-mono text-amber-400 font-bold">Riesgo: {(riskFactor * 100).toFixed(0)}%</span>
          </div>
        </div>

        {/* 2. FILTRO DE FRECUENCIA & PRIVACIDAD (ZK PROOFS) */}
        <div className="bg-[#111215] border border-white/5 rounded-xl p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sliders className="w-4.5 h-4.5 text-amber-400" />
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-gray-200">
                  Filtro de Frecuencia Ético
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setFrequencyActive(!frequencyActive);
                  showMsg(frequencyActive ? "Filtro de frecuencia desactivado" : "Filtro de privacidad estricta activado", "success");
                }}
                className={`text-[9px] font-mono px-2 py-0.5 rounded border transition-all ${
                  frequencyActive ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' : 'bg-gray-800 border-gray-700 text-gray-500'
                }`}
              >
                {frequencyActive ? "FILTRADO SEGURO" : "SIN FILTRADO"}
              </button>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              Procesamiento selectivo de señales sin registración de intenciones privadas en base de datos. Los ecos de pensamiento se descartan tras ser promediados.
            </p>

            <div className="space-y-2 pb-2">
              <div className="flex justify-between items-center text-[10px] font-mono">
                <span className="text-gray-500">CORRECCIÓN DE RESONANCIA ({frequencyFilter}Hz)</span>
                <span className="text-amber-400 font-bold">{frequencyFilter === 528 ? 'Óptima (Solfeo)' : `${frequencyFilter} Hz`}</span>
              </div>
              <input 
                type="range" 
                min="120" 
                max="900" 
                value={frequencyFilter} 
                onChange={(e) => setFrequencyFilter(Number(e.target.value))}
                className="w-full accent-amber-500" 
              />
            </div>

            {/* Live telemetry block of filtered intentions */}
            <div className="space-y-1.5">
              <span className="text-[9px] font-mono text-gray-500 uppercase block">Ecos de Pensamiento Procesados en Memoria:</span>
              <div className="space-y-1.5 p-3 bg-black/50 border border-white/5 rounded-lg text-[10px] font-mono space-y-1 text-gray-400 leading-normal">
                {frequencyEchoes.map((echo, i) => (
                  <div key={i} className="flex gap-1.5 items-start">
                    <span className="text-amber-500 font-bold shrink-0">›</span>
                    <span className="text-gray-300 font-sans line-clamp-1 truncate">{echo}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-white/5 flex justify-between items-center">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] font-mono text-gray-400">Privacidad del Yo (ZKP)</span>
            </div>
            <button
              onClick={verifyZkpProof}
              className="text-[10px] font-mono bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/25 px-3 py-1 rounded transition-all"
            >
              Generar ZKP Prueba
            </button>
          </div>
        </div>

        {/* 3. ADN BINARIO - Software Autoreparable */}
        <div className="bg-[#111215] border border-white/5 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Cpu className="w-4.5 h-4.5 text-amber-400" />
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-gray-200">
                ADN Binario & Alma Digital
              </h3>
            </div>
            <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase border ${
              adnStatus === 'HEALTHY' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-amber-500/10 border-amber-500/20 text-amber-400 animate-pulse'
            }`}>
              {adnStatus}
            </span>
          </div>

          <p className="text-xs text-gray-400 leading-relaxed font-sans">
            Arquitectura de software autorregulable basada en inmunidad por atestaciones. Conciencia de estado que muta dinámicamente según la resiliencia en red.
          </p>

          <div className="space-y-2 p-3 bg-black/60 border border-white/5 rounded-lg min-h-[110px] flex flex-col justify-between">
            <div className="space-y-1.5 text-[10px] font-mono text-amber-200/80">
              {dnaLogs.map((log, i) => (
                <div key={i} className="flex gap-1.5 items-start">
                  <span className="text-amber-500 font-bold shrink-0">◇</span>
                  <p className="text-gray-300 font-mono leading-tight">{log}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="flex gap-3 justify-end">
            <button
              onClick={triggerSelfRepair}
              className="text-xs font-mono bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 transition-all"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Forzar Auto-Reparación
            </button>
          </div>
        </div>

        {/* 4. PROFIT DISTRIBUTION ENGINE - Autodistribuidor */}
        <div className="bg-[#111215] border border-white/5 rounded-xl p-5 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Coins className="w-4.5 h-4.5 text-amber-400" />
                <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-gray-200">
                  Profit Distribution Engine
                </h3>
              </div>
              <span className="text-[10px] font-mono text-emerald-400 font-bold">Smart Contract Segmentor</span>
            </div>

            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              Segregación automática de utilidades entre creadores originales y herederos de la comunidad. Los fondos de utilidades se distribuyen transparentemente en cada trade cerrado.
            </p>

            <div className="grid grid-cols-2 gap-4 text-xs font-mono pt-2">
              <div className="bg-black/40 border border-white/5 rounded-xl p-3.5 text-center flex flex-col justify-between">
                <div>
                  <span className="block text-[8px] text-gray-500">SPLAT CREADORAS</span>
                  <span className="text-lg font-black text-amber-400">{creatorSplit}%</span>
                </div>
                <div className="mt-2 text-[9px] text-gray-400 font-sans">
                  Para el equipo de desarrollo de LuminaX
                </div>
              </div>

              <div className="bg-black/40 border border-white/5 rounded-xl p-3.5 text-center flex flex-col justify-between">
                <div>
                  <span className="block text-[8px] text-gray-500">UTILIDADES COMUNIDAD</span>
                  <span className="text-lg font-black text-amber-400">{communitySplit}%</span>
                </div>
                <div className="mt-2 text-[9px] text-gray-400 font-sans">
                  Soportado por cuentas indexadas de herederos
                </div>
              </div>
            </div>

            <div className="space-y-2 mt-2">
              <div className="flex justify-between text-[10px] font-mono text-gray-500">
                <span>REPARTICIÓN DE SPLITS</span>
                <span>{creatorSplit} / {communitySplit} Ratio</span>
              </div>
              <input 
                type="range" 
                min="10" 
                max="90" 
                step="5"
                value={creatorSplit} 
                onChange={(e) => handleCreatorChange(Number(e.target.value))}
                className="w-full accent-amber-500" 
              />
            </div>
          </div>

          <button
            onClick={() => {
              showMsg("Cambio de splits bloqueado de forma inmutable en el contrato inteligente LuminaX", "success");
              if (addLedgerBlock) {
                addLedgerBlock('LUMINA_BOT_TX', `Profit Distribution split rule set to ${creatorSplit}% Creator / ${communitySplit}% Community`);
              }
            }}
            className="w-full bg-amber-600 hover:bg-amber-500 text-black font-semibold font-mono py-2 rounded-xl transition-all text-xs"
          >
            Sincronizar Distribución Permanente
          </button>
        </div>

      </div>

      {/* Infrastructure Resiliency Block */}
      <div className="bg-gradient-to-r from-emerald-950/20 to-black/80 border border-emerald-500/20 rounded-xl p-5">
        <h4 className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider mb-2">
          Confidential Computing - AWS Nitro Enclaves
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
              <Server className="w-4 h-4" />
            </div>
            <div>
              <span className="block text-gray-400 text-[10px]">ENCLAVE EN EJECUCIÓN</span>
              <span className="text-emerald-400 font-bold">Activo Protegido</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <span className="block text-gray-400 text-[10px]">COMPLETAMENTE AISLADO</span>
              <span className="text-emerald-400 font-bold">Sin Red Externa Local</span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400 border border-emerald-500/20">
              <FileCheck className="w-4 h-4" />
            </div>
            <div>
              <span className="block text-gray-400 text-[10px]">ATESTACIÓN CRIPTOGRÁFICA</span>
              <span className="text-emerald-400 font-bold">Firmada por AWS Root</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
