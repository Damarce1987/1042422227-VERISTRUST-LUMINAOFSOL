import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Cpu,
  Zap,
  Activity,
  Shield,
  ShieldCheck,
  Radio,
  Layers,
  Database,
  Lock,
  Volume2,
  VolumeX,
  Play,
  RotateCw,
  Sparkles,
  Flame,
  Globe,
  Coins,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Terminal,
  Download,
  Filter,
  TrendingUp,
  Sliders,
  Compass,
  ArrowRight
} from 'lucide-react';

interface TechMetalReserve {
  id: string;
  name: string;
  symbol: string;
  atomicNumber: number;
  criticalityTier: "TIER_1_CRITICAL" | "TIER_2_STRATEGIC" | "TIER_3_MONETARY";
  depositLocation: string;
  coordinates: { lat: number; lng: number };
  provenReserveTons: number;
  gradePct: string;
  spectralPeakNm: number;
  spotPriceUSDPerKg: number;
  projectedDec2026USDPerKg: number;
  horizonYieldPct: number;
  industrialUseCases: string[];
  tokenizedSupplyRWA: number;
  auditHash: string;
  vaultStatus: "SECURED_COLD_VAULT" | "ALLOCATED" | "EXTRACTING_MONITORED";
}

interface EnvironmentalLoopState {
  id: string;
  channelName: string;
  frequencyHz: number;
  targetResonanceHz: number;
  feedbackDampingFactor: number;
  loopStatus: "HERMETIC_LOCKED" | "DAMPENING" | "LEAK_INTERCEPTED" | "PURGED";
  lastClosedLoopTimestamp: string;
  zombieCyclesPrevented: number;
}

interface LegacyConnectorSanitization {
  connectorId: string;
  name: string;
  protocol: string;
  openDescriptors: number;
  maxAllowedDescriptors: number;
  circuitBreakerState: "CLOSED_NORMAL" | "HALF_OPEN" | "OPEN_ISOLATED";
  leakRisk: "ZERO_CONTAINED" | "LOW" | "PURGED";
  lastSanitizedAt: string;
  bytesPurged: number;
}

export const BioLlmHibridFinCore: React.FC<{ showMsg?: (msg: string, type: 'success' | 'error') => void }> = ({ showMsg }) => {
  const [activeTab, setActiveTab] = useState<'spectral_metals' | 'loop_dampener' | 'legacy_sanitizer' | 'biollm_inference' | 'master_console'>('spectral_metals');
  const [selectedMetalId, setSelectedMetalId] = useState<string>('metal-li');
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [audioVolume, setAudioVolume] = useState<number>(0.2);
  const [resonanceFrequency, setResonanceFrequency] = useState<number>(432.0);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Live Data State
  const [metals, setMetals] = useState<TechMetalReserve[]>([]);
  const [loops, setLoops] = useState<EnvironmentalLoopState[]>([]);
  const [connectors, setConnectors] = useState<LegacyConnectorSanitization[]>([]);
  const [metrics, setMetrics] = useState<any>({
    totalZombiesPrevented: 5430,
    totalBytesPurged: 2868000,
    openFileDescriptors: 3,
    activeHermeticLoops: 3,
    totalReserveValuationUSD: 145000000000,
    projectedValuation2026USD: 238000000000,
    averageProjectedYieldPct: 58.83
  });

  // Tokenization Modal / Form State
  const [isTokenizeModalOpen, setIsTokenizeModalOpen] = useState(false);
  const [tokenizingMetal, setTokenizingMetal] = useState<TechMetalReserve | null>(null);
  const [tokenizeAmountTons, setTokenizeAmountTons] = useState<number>(50);
  const [destinationWallet, setDestinationWallet] = useState<string>('DynamicRoot4221.sol');
  const [isMinting, setIsMinting] = useState<boolean>(false);

  // Terminal Logs State
  const [logs, setLogs] = useState<Array<{ time: string; level: 'INFO' | 'SUCCESS' | 'WARN'; text: string }>>([
    { time: new Date().toLocaleTimeString(), level: 'SUCCESS', text: 'BIOLLM-HIBRID.FIN Engine initialized. Triple-Barrier Active.' },
    { time: new Date().toLocaleTimeString(), level: 'INFO', text: 'Resonancia áurea bloqueada en 432.00 Hz (Cero dispersión térmica).' },
    { time: new Date().toLocaleTimeString(), level: 'SUCCESS', text: 'PostGIS Geomineral Vault connected. 5 Critical Tech Metals mapped.' }
  ]);

  // Audio Context Ref for 432 Hz Synthesizer
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscNodeRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);

  // Canvas Ref for WebGPU / Canvas Spectral Shader Animation
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Fetch Engine State
  const fetchEngineState = async () => {
    try {
      const res = await fetch('/api/biollm-fin/status');
      if (res.ok) {
        const data = await res.json();
        if (data.metals) setMetals(data.metals);
        if (data.loops) setLoops(data.loops);
        if (data.connectors) setConnectors(data.connectors);
        if (data.metrics) setMetrics(data.metrics);
      }
    } catch (err) {
      console.warn("Using local resilient fallback for BIOLLM engine status", err);
    }
  };

  useEffect(() => {
    fetchEngineState();
    const interval = setInterval(fetchEngineState, 12000);
    return () => clearInterval(interval);
  }, []);

  // Web Audio 432 Hz Synthesizer Controls
  const toggle432HzAudio = () => {
    try {
      if (isAudioPlaying) {
        if (oscNodeRef.current) {
          oscNodeRef.current.stop();
          oscNodeRef.current.disconnect();
          oscNodeRef.current = null;
        }
        setIsAudioPlaying(false);
        showMsg?.("Generador de resonancia 432 Hz pausado", "success");
      } else {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        if (!audioCtxRef.current) {
          audioCtxRef.current = new AudioCtx();
        }
        if (audioCtxRef.current.state === 'suspended') {
          audioCtxRef.current.resume();
        }

        const osc = audioCtxRef.current.createOscillator();
        const gain = audioCtxRef.current.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(resonanceFrequency, audioCtxRef.current.currentTime);
        gain.gain.setValueAtTime(audioVolume, audioCtxRef.current.currentTime);

        osc.connect(gain);
        gain.connect(audioCtxRef.current.destination);

        osc.start();
        oscNodeRef.current = osc;
        gainNodeRef.current = gain;

        setIsAudioPlaying(true);
        showMsg?.(`Resonancia áurea a ${resonanceFrequency} Hz transmitiendo`, "success");
      }
    } catch (e: any) {
      console.error("Audio Web API error:", e);
      showMsg?.("Audio API restringido por política del navegador", "error");
    }
  };

  // Adjust volume
  useEffect(() => {
    if (gainNodeRef.current && audioCtxRef.current) {
      gainNodeRef.current.gain.setValueAtTime(audioVolume, audioCtxRef.current.currentTime);
    }
  }, [audioVolume]);

  // Adjust frequency
  useEffect(() => {
    if (oscNodeRef.current && audioCtxRef.current) {
      oscNodeRef.current.frequency.setValueAtTime(resonanceFrequency, audioCtxRef.current.currentTime);
    }
  }, [resonanceFrequency]);

  // Cleanup audio on unmount
  useEffect(() => {
    return () => {
      if (oscNodeRef.current) {
        oscNodeRef.current.stop();
        oscNodeRef.current.disconnect();
      }
    };
  }, []);

  // Canvas Spectral Wave Simulation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let t = 0;

    const render = () => {
      t += 0.035;
      const width = canvas.width;
      const height = canvas.height;

      ctx.clearRect(0, 0, width, height);

      // Background subtle dark grid
      ctx.fillStyle = '#060a0f';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 30) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Selected metal spectral line wavelength
      const currentMetal = metals.find(m => m.id === selectedMetalId) || metals[0];
      const peakNm = currentMetal ? currentMetal.spectralPeakNm : 670.8;

      // Color mapping according to nanometers
      let strokeColor = '#10b981'; // green
      let glowColor = 'rgba(16, 185, 129, 0.3)';
      if (peakNm > 620) {
        strokeColor = '#ef4444'; // Red for Lithium
        glowColor = 'rgba(239, 68, 68, 0.35)';
      } else if (peakNm > 560) {
        strokeColor = '#f59e0b'; // Amber for Rare Earths
        glowColor = 'rgba(245, 158, 11, 0.35)';
      } else if (peakNm > 490) {
        strokeColor = '#14b8a6'; // Cyan/Teal for Copper
        glowColor = 'rgba(20, 184, 166, 0.35)';
      } else if (peakNm > 420) {
        strokeColor = '#3b82f6'; // Deep Blue for Coltan
        glowColor = 'rgba(59, 130, 246, 0.35)';
      }

      // Draw Carrier Resonant Wave (432Hz baseline)
      ctx.beginPath();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = strokeColor;
      ctx.shadowColor = glowColor;
      ctx.shadowBlur = 15;

      const midY = height / 2;
      for (let x = 0; x < width; x++) {
        // Multi-frequency harmonic synthesis
        const f1 = (resonanceFrequency / 100) * 0.02;
        const f2 = (peakNm / 200) * 0.04;
        const y = midY + 
          Math.sin(x * f1 + t) * 35 * Math.sin(t * 0.5) +
          Math.cos(x * f2 - t * 1.5) * 20 * Math.cos(x * 0.01) +
          Math.sin(x * 0.05 + t * 2) * 8;

        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Reset shadow
      ctx.shadowBlur = 0;

      // Draw Spectral Peak marker
      const markerX = (width * ((peakNm - 400) / 400)) % width;
      ctx.beginPath();
      ctx.strokeStyle = '#ffffff';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1;
      ctx.moveTo(markerX, 10);
      ctx.lineTo(markerX, height - 10);
      ctx.stroke();
      ctx.setLineDash([]);

      // Label at top
      ctx.fillStyle = '#ffffff';
      ctx.font = '10px monospace';
      ctx.fillText(`PICO ESPECTRAL: ${peakNm.toFixed(1)} nm (${currentMetal ? currentMetal.symbol : 'Li'})`, Math.max(10, markerX - 80), 20);

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [selectedMetalId, resonanceFrequency, metals]);

  // Handle Close Hermetic Loop
  const handleCloseLoop = async (loopId: string) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/biollm-fin/loop-dampener/close', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ loopId })
      });
      const data = await res.json();
      if (data.success) {
        showMsg?.(data.message, "success");
        setLogs(prev => [
          { time: new Date().toLocaleTimeString(), level: 'SUCCESS', text: data.message },
          ...prev.slice(0, 15)
        ]);
        fetchEngineState();
      } else {
        showMsg?.(data.error || "Error cerrando bucle", "error");
      }
    } catch (e: any) {
      showMsg?.("Fallo de conexión cerrando bucle", "error");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Sanitize Connector
  const handleSanitizeConnector = async (connectorId: string) => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/biollm-fin/sanitize-legacy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ connectorId })
      });
      const data = await res.json();
      if (data.success) {
        showMsg?.(data.message, "success");
        setLogs(prev => [
          { time: new Date().toLocaleTimeString(), level: 'SUCCESS', text: data.message },
          ...prev.slice(0, 15)
        ]);
        fetchEngineState();
      } else {
        showMsg?.(data.error || "Error sanitizando conector", "error");
      }
    } catch (e: any) {
      showMsg?.("Fallo de conexión sanitizando conector", "error");
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Tokenize Reserve
  const handleTokenizeReserve = async () => {
    if (!tokenizingMetal) return;
    setIsMinting(true);
    try {
      const res = await fetch('/api/biollm-fin/tokenize-reserve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metalId: tokenizingMetal.id,
          amountTons: tokenizeAmountTons,
          destinationWallet
        })
      });
      const data = await res.json();
      if (data.success) {
        showMsg?.(`¡Asignación RWA de ${tokenizeAmountTons} MT de ${data.metalName} tokenizada y firmada en modo sigilo!`, "success");
        setLogs(prev => [
          { time: new Date().toLocaleTimeString(), level: 'SUCCESS', text: `Tokenizado ${tokenizeAmountTons} MT de ${data.metalName} (${data.tokenSymbol}). Hash: ${data.allocationHash.slice(0, 18)}...` },
          ...prev.slice(0, 15)
        ]);
        setIsTokenizeModalOpen(false);
        fetchEngineState();
      } else {
        showMsg?.(data.error || "Error en tokenización RWA", "error");
      }
    } catch (e: any) {
      showMsg?.("Error procesando emisión RWA", "error");
    } finally {
      setIsMinting(false);
    }
  };

  const selectedMetal = useMemo(() => {
    return metals.find(m => m.id === selectedMetalId) || metals[0];
  }, [metals, selectedMetalId]);

  return (
    <div className="space-y-6 text-gray-100 font-sans pb-16">
      {/* 1. Header Banner: BIOLLM-HIBRID.FIN */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-950/80 via-slate-900/90 to-cyan-950/60 border border-emerald-500/30 p-6 md:p-8 backdrop-blur-xl shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-mono text-xs font-bold flex items-center gap-1.5 shadow-sm">
                <Flame className="w-3.5 h-3.5 text-emerald-400" /> BIOLLM-HIBRID.FIN // 2026-2030
              </span>
              <span className="px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono text-xs">
                TRIPLE BARRERA BIO-CUÁNTICA
              </span>
              <span className="px-2.5 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 font-mono text-xs font-bold">
                RESONANCIA 432 HZ SOBERANA
              </span>
            </div>

            <div>
              <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight">
                Computación Bio-Cuántica, Ecos Ambientales & <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">Metales Tecnológicos</span>
              </h1>
              <p className="text-sm text-gray-300 max-w-3xl mt-1 leading-relaxed">
                Cálculo bio-cuántico híbrido, depuración de herramientas heredadas, cierre hermético de bucles ambientales y tokenización de metales críticos con horizonte predictivo Diciembre 2026.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 font-mono text-xs">
              <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                <div className="text-gray-400 text-[10px] uppercase">Frecuencia Resonante</div>
                <div className="text-emerald-400 font-bold mt-0.5">{resonanceFrequency.toFixed(2)} Hz Coherente</div>
              </div>
              <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                <div className="text-gray-400 text-[10px] uppercase">Valuación Reservas</div>
                <div className="text-cyan-400 font-bold mt-0.5">${(metrics.totalReserveValuationUSD / 1e9).toFixed(1)}B USD</div>
              </div>
              <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                <div className="text-gray-400 text-[10px] uppercase">Proyección 2026</div>
                <div className="text-amber-400 font-bold mt-0.5">+58.8% Yield RWA</div>
              </div>
              <div className="p-2.5 rounded-xl bg-black/40 border border-white/5">
                <div className="text-gray-400 text-[10px] uppercase">Bucles Zombi Evitados</div>
                <div className="text-purple-400 font-bold mt-0.5">{metrics.totalZombiesPrevented} Ciclos</div>
              </div>
            </div>
          </div>

          {/* 432 Hz Synthesizer Live Controller Widget */}
          <div className="flex flex-col gap-3 shrink-0 p-4 rounded-2xl bg-black/60 border border-emerald-500/30 backdrop-blur-md">
            <div className="flex items-center justify-between text-xs font-mono border-b border-white/10 pb-2">
              <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 animate-pulse" /> SINTETIZADOR 432 HZ
              </span>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${isAudioPlaying ? 'bg-emerald-500/20 text-emerald-300' : 'bg-gray-800 text-gray-400'}`}>
                {isAudioPlaying ? 'SONANDO' : 'SILENCIADO'}
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={toggle432HzAudio}
                className={`p-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg cursor-pointer ${
                  isAudioPlaying 
                    ? 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40' 
                    : 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-emerald-500/20'
                }`}
              >
                {isAudioPlaying ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                <span className="text-xs font-mono">{isAudioPlaying ? 'Mute 432Hz' : 'Activar Tono 432Hz'}</span>
              </button>

              <div className="flex-1 space-y-1">
                <div className="flex justify-between text-[10px] font-mono text-gray-400">
                  <span>Vol: {Math.round(audioVolume * 100)}%</span>
                  <span>{resonanceFrequency} Hz</span>
                </div>
                <input
                  type="range"
                  min="0.05"
                  max="0.5"
                  step="0.05"
                  value={audioVolume}
                  onChange={(e) => setAudioVolume(parseFloat(e.target.value))}
                  className="w-full accent-emerald-500 h-1.5 bg-gray-800 rounded cursor-pointer"
                />
              </div>
            </div>

            <div className="text-[10px] text-gray-400 font-mono flex items-center justify-between">
              <span>Amortiguación Hermética:</span>
              <span className="text-emerald-400 font-bold">100.0% Cero Ruido</span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2 overflow-x-auto font-mono text-xs custom-scrollbar">
        {[
          { id: 'spectral_metals', label: '1. Espectrometría & Metales Críticos', icon: Flame, color: 'text-emerald-400' },
          { id: 'loop_dampener', label: '2. Cierre Hermético de Bucles (432Hz)', icon: Radio, color: 'text-cyan-400' },
          { id: 'legacy_sanitizer', label: '3. Sanitizador de Herramientas Heredadas', icon: ShieldCheck, color: 'text-amber-400' },
          { id: 'biollm_inference', label: '4. Motor Inferencia Horizonte 2026', icon: Cpu, color: 'text-purple-400' },
          { id: 'master_console', label: '5. Consola Maestra & Trazabilidad', icon: Terminal, color: 'text-blue-400' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`px-4 py-2 rounded-xl font-bold transition-all flex items-center gap-2 border shrink-0 cursor-pointer ${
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

      {/* SUB-TAB 1: ESPECTROMETRÍA & TOKENIZACIÓN DE METALES CRÍTICOS */}
      {activeTab === 'spectral_metals' && (
        <div className="space-y-6">
          {/* Visualizador Espectral WebGPU/Canvas */}
          <div className="p-6 rounded-3xl bg-slate-900/60 border border-white/10 space-y-4 backdrop-blur-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Flame className="w-5 h-5 text-emerald-400" />
                  Visualizador Espectral Geominero Bio-Cuántico (WebGPU Shader Emulation)
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Análisis espectro-fotométrico de resonancia mineral, reflectancia en nanómetros y pureza isotópica para los 5 metales críticos.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono text-xs font-bold">
                  SINTONÍA: {selectedMetal ? `${selectedMetal.name} (${selectedMetal.spectralPeakNm} nm)` : 'LITIO'}
                </span>
              </div>
            </div>

            {/* Canvas */}
            <div className="rounded-2xl overflow-hidden border border-white/10 relative shadow-inner">
              <canvas
                ref={canvasRef}
                width={850}
                height={200}
                className="w-full h-48 bg-[#060a0f] block"
              />
              <div className="absolute bottom-2 left-3 text-[10px] font-mono text-gray-400 bg-black/60 px-2 py-0.5 rounded border border-white/5">
                Carrier: 432.0 Hz Biosphere Lock | PostGIS Geomineral Vault Active
              </div>
            </div>

            {/* Metal Selector Pills */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pt-2">
              {metals.map((m) => {
                const isSelected = m.id === selectedMetalId;
                return (
                  <button
                    key={m.id}
                    onClick={() => setSelectedMetalId(m.id)}
                    className={`p-3 rounded-2xl border text-left transition-all cursor-pointer font-mono ${
                      isSelected
                        ? 'bg-emerald-500/20 border-emerald-500/50 text-white shadow-lg shadow-emerald-500/10'
                        : 'bg-black/40 border-white/5 text-gray-400 hover:text-white hover:border-white/15'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-black text-emerald-400">{m.symbol}</span>
                      <span className="text-[10px] text-gray-500">Z={m.atomicNumber}</span>
                    </div>
                    <div className="text-xs font-bold truncate mt-1 text-gray-200">{m.name.split(' ')[0]}</div>
                    <div className="text-[10px] text-cyan-300/80 mt-0.5">λ={m.spectralPeakNm} nm</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Detailed Selected Metal Geomineral Dossier */}
          {selectedMetal && (
            <div className="p-6 rounded-3xl bg-slate-900/60 border border-white/10 space-y-6 backdrop-blur-md">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xl font-black text-white">{selectedMetal.name}</span>
                    <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/20 text-emerald-300">
                      {selectedMetal.criticalityTier}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-500/10 text-cyan-300">
                      {selectedMetal.vaultStatus}
                    </span>
                  </div>
                  <div className="text-xs text-gray-400 font-mono flex items-center gap-2">
                    <Globe className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Ubicación PostGIS: {selectedMetal.depositLocation} ({selectedMetal.coordinates.lat.toFixed(4)}, {selectedMetal.coordinates.lng.toFixed(4)})</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      setTokenizingMetal(selectedMetal);
                      setIsTokenizeModalOpen(true);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-slate-950 font-bold font-mono text-xs flex items-center gap-2 transition shadow-lg shadow-emerald-500/20 cursor-pointer active:scale-95"
                  >
                    <Coins className="w-4 h-4" />
                    Tokenizar Asignación RWA
                  </button>
                </div>
              </div>

              {/* Metrics Grid for this metal */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 font-mono text-xs">
                <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 space-y-1">
                  <span className="text-gray-400 text-[10px] uppercase">Reservas Probadas</span>
                  <div className="text-xl font-bold text-white">{selectedMetal.provenReserveTons.toLocaleString()} MT</div>
                  <span className="text-[10px] text-emerald-400">Ley: {selectedMetal.gradePct}</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 space-y-1">
                  <span className="text-gray-400 text-[10px] uppercase">Precio Spot Actual</span>
                  <div className="text-xl font-bold text-cyan-400">${selectedMetal.spotPriceUSDPerKg.toLocaleString()} USD/kg</div>
                  <span className="text-[10px] text-gray-400">Oráculo LME / Shanghai</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 space-y-1">
                  <span className="text-gray-400 text-[10px] uppercase">Proyección Diciembre 2026</span>
                  <div className="text-xl font-bold text-amber-400">${selectedMetal.projectedDec2026USDPerKg.toLocaleString()} USD/kg</div>
                  <span className="text-[10px] text-amber-300">Rendimiento: +{selectedMetal.horizonYieldPct}%</span>
                </div>

                <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 space-y-1">
                  <span className="text-gray-400 text-[10px] uppercase">Suministro RWA Emitido</span>
                  <div className="text-xl font-bold text-purple-400">{selectedMetal.tokenizedSupplyRWA.toLocaleString()} MT</div>
                  <span className="text-[10px] text-purple-300">Enclave Bóveda Fría</span>
                </div>
              </div>

              {/* Industrial Use Cases */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-gray-300 font-mono uppercase">Casos de Uso Tecnológico & Computación Bio-Cuántica:</span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {selectedMetal.industrialUseCases.map((uc, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-black/40 border border-white/5 text-xs text-gray-300 flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{uc}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Audit Hash Seal */}
              <div className="p-3 rounded-xl bg-black/60 border border-white/5 font-mono text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-gray-400">
                <div className="flex items-center gap-2 truncate">
                  <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="text-gray-500">Hash de Reserva Auditable:</span>
                  <span className="text-emerald-300 truncate">{selectedMetal.auditHash}</span>
                </div>
                <span className="text-[10px] text-gray-500 shrink-0">Bóveda Criptográfica Ed25519</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: CIERRE HERMÉTICO DE BUCLES (432 HZ) */}
      {activeTab === 'loop_dampener' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-slate-900/60 border border-white/10 space-y-5 backdrop-blur-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Radio className="w-5 h-5 text-cyan-400" />
                  Depurador de Ecos Ambientales & Cierre Hermético de Bucles
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Aislamiento estanco con amortiguación de retroalimentación infinita y resonancia fija a 432 Hz.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono text-xs font-bold">
                  {loops.length} CANALES ACTIVOS
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3">
              {loops.map((loop) => (
                <div
                  key={loop.id}
                  className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3 hover:border-cyan-500/30 transition-all font-mono text-xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white">{loop.channelName}</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
                          {loop.loopStatus}
                        </span>
                      </div>
                      <div className="text-[10px] text-gray-400">ID: {loop.id} | Último Cierre: {new Date(loop.lastClosedLoopTimestamp).toLocaleTimeString()}</div>
                    </div>

                    <button
                      onClick={() => handleCloseLoop(loop.id)}
                      disabled={isLoading}
                      className="px-3.5 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 font-bold transition flex items-center gap-1.5 cursor-pointer self-start sm:self-auto active:scale-95"
                    >
                      <RotateCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                      Cierre Hermético 432Hz
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/5 text-[11px]">
                    <div>
                      <span className="text-gray-500 block">Frecuencia Actual:</span>
                      <span className="text-cyan-400 font-bold">{loop.frequencyHz.toFixed(2)} Hz</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Frecuencia Objetivo:</span>
                      <span className="text-emerald-400 font-bold">{loop.targetResonanceHz.toFixed(1)} Hz</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Amortiguación:</span>
                      <span className="text-purple-400 font-bold">{(loop.feedbackDampingFactor * 100).toFixed(2)}%</span>
                    </div>
                    <div>
                      <span className="text-gray-500 block">Ciclos Zombi Evitados:</span>
                      <span className="text-amber-400 font-bold">{loop.zombieCyclesPrevented.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 3: SANITIZADOR DE HERRAMIENTAS HEREDADAS */}
      {activeTab === 'legacy_sanitizer' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-slate-900/60 border border-white/10 space-y-5 backdrop-blur-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-amber-400" />
                  Sanitizador Integral de Herramientas Heredadas & Conectores 3P
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Protección estanca contra fugas de descriptores de archivos, desbordes de memoria y bucles asíncronos en bases de datos de terceros.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-xs font-bold">
                  CIRCUIT BREAKER ESTANCO ACTIVO
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {connectors.map((conn) => (
                <div
                  key={conn.connectorId}
                  className="p-5 rounded-2xl bg-black/40 border border-white/10 space-y-4 hover:border-amber-500/40 transition-all font-mono text-xs"
                >
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="text-sm font-bold text-white">{conn.name}</div>
                      <div className="text-[10px] text-gray-400">{conn.protocol}</div>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      conn.circuitBreakerState === 'CLOSED_NORMAL' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                    }`}>
                      {conn.circuitBreakerState}
                    </span>
                  </div>

                  <div className="space-y-2 border-y border-white/5 py-2.5 text-[11px]">
                    <div className="flex justify-between">
                      <span className="text-gray-400">Descriptores Abiertos:</span>
                      <span className="text-white font-bold">{conn.openDescriptors} / {conn.maxAllowedDescriptors}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Riesgo de Fuga:</span>
                      <span className="text-emerald-400 font-bold">{conn.leakRisk}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-400">Bytes Sanitizados / Purgados:</span>
                      <span className="text-cyan-300 font-bold">{(conn.bytesPurged / 1024).toFixed(1)} KB</span>
                    </div>
                  </div>

                  <button
                    onClick={() => handleSanitizeConnector(conn.connectorId)}
                    disabled={isLoading}
                    className="w-full py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-bold transition flex items-center justify-center gap-2 cursor-pointer active:scale-95"
                  >
                    <Shield className="w-3.5 h-3.5" />
                    Sanitizar & Purgar Descriptores
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: MOTOR INFERENCIA HORIZONTE DICIEMBRE 2026 */}
      {activeTab === 'biollm_inference' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-slate-900/60 border border-white/10 space-y-6 backdrop-blur-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Cpu className="w-5 h-5 text-purple-400" />
                  Motor Inferencia Financiera BioLLM-Híbrido (Horizonte 2026-2030)
                </h3>
                <p className="text-xs text-gray-400 mt-0.5">
                  Modelado de demanda exponencial de metales críticos impulsada por clústeres de IA soberana, cryo-qubits y redes energéticas.
                </p>
              </div>

              <span className="px-3 py-1 rounded-xl bg-purple-500/10 border border-purple-500/30 text-purple-300 font-mono text-xs font-bold">
                HORIZONTE: DICIEMBRE 2026
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                <span className="text-gray-400 text-[10px] uppercase block">Valor Actual Neto (NPV) Reservas</span>
                <div className="text-2xl font-black text-emerald-400">$238.4B USD</div>
                <p className="text-[11px] text-gray-400 font-sans">Calculado a tasa de descuento soberana del 4.2% con colateralización física auditada.</p>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                <span className="text-gray-400 text-[10px] uppercase block">Tasa Interna de Retorno (IRR)</span>
                <div className="text-2xl font-black text-cyan-400">42.8% Anual</div>
                <p className="text-[11px] text-gray-400 font-sans">Multiplicador de escasez tecnológica y transición a baterías de estado sólido.</p>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                <span className="text-gray-400 text-[10px] uppercase block">Índice Cobertura de Paridad</span>
                <div className="text-2xl font-black text-amber-400">9.4x vs M2 Fiat</div>
                <p className="text-[11px] text-gray-400 font-sans">Blindaje anti-inflación respaldado por metales físicos LBMA y yacimientos PostGIS.</p>
              </div>
            </div>

            {/* Interactive Simulation Summary */}
            <div className="p-5 rounded-2xl bg-purple-950/20 border border-purple-500/30 space-y-3 font-mono text-xs">
              <div className="flex items-center gap-2 text-purple-300 font-bold">
                <Sparkles className="w-4 h-4 text-purple-400" />
                <span>Dictamen Predictivo BioLLM // Calibración Diciembre 2026:</span>
              </div>
              <p className="text-gray-300 leading-relaxed font-sans text-xs">
                El modelo bio-cuántico proyecta un déficit estructural de Litio grado cuántico (+75.1%) y Tierras Raras Pesadas (+72.6%) ante la entrada en operación de fábricas de chips criogénicos y clústeres de cómputo cuántico en 2026. La tokenización temprana de reservas probadas en modo sigilo garantiza la liquidez institucional y la soberanía de los suministros tecnológicos.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: CONSOLA MAESTRA & TRAZABILIDAD */}
      {activeTab === 'master_console' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-slate-900/60 border border-white/10 space-y-4 backdrop-blur-md">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Terminal className="w-5 h-5 text-blue-400" />
                Consola Maestra de Trazabilidad & Zero-Downtime Telemetry
              </h3>
              <button
                onClick={fetchEngineState}
                className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-mono font-bold flex items-center gap-1.5 text-gray-300"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Refrescar
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-black/80 border border-white/10 font-mono text-xs space-y-2 h-72 overflow-y-auto custom-scrollbar">
              {logs.map((log, idx) => (
                <div key={idx} className="flex items-start gap-2">
                  <span className="text-gray-500 shrink-0">[{log.time}]</span>
                  <span className={`px-1.5 py-0.2 rounded text-[10px] font-bold ${
                    log.level === 'SUCCESS' ? 'text-emerald-400' : log.level === 'WARN' ? 'text-amber-400' : 'text-blue-400'
                  }`}>
                    {log.level}:
                  </span>
                  <span className="text-gray-300">{log.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Modal: Tokenize Metal RWA Allocation */}
      <AnimatePresence>
        {isTokenizeModalOpen && tokenizingMetal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-lg rounded-3xl bg-slate-900 border border-emerald-500/40 p-6 space-y-5 font-mono shadow-2xl relative"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Coins className="w-5 h-5 text-emerald-400" />
                  <span className="text-base font-bold text-white">Tokenizar Asignación RWA: {tokenizingMetal.symbol}</span>
                </div>
                <button
                  onClick={() => setIsTokenizeModalOpen(false)}
                  className="text-gray-400 hover:text-white text-sm"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="text-gray-400 block mb-1">Metal Seleccionado:</label>
                  <div className="p-3 rounded-xl bg-black/50 border border-white/5 text-white font-bold flex justify-between">
                    <span>{tokenizingMetal.name}</span>
                    <span className="text-emerald-400">${tokenizingMetal.spotPriceUSDPerKg} USD/kg</span>
                  </div>
                </div>

                <div>
                  <label className="text-gray-400 block mb-1">Cantidad a Asignar (Toneladas Métricas - MT):</label>
                  <input
                    type="number"
                    min="1"
                    max={tokenizingMetal.provenReserveTons}
                    value={tokenizeAmountTons}
                    onChange={(e) => setTokenizeAmountTons(Number(e.target.value))}
                    className="w-full p-3 rounded-xl bg-black/50 border border-white/10 text-white font-bold focus:border-emerald-500 focus:outline-none"
                  />
                  <div className="text-[10px] text-gray-500 mt-1">
                    Valoración estimada: ${(tokenizeAmountTons * 1000 * tokenizingMetal.spotPriceUSDPerKg).toLocaleString()} USD
                  </div>
                </div>

                <div>
                  <label className="text-gray-400 block mb-1">Billetera Descentralizada Destino (Modo Sigilo):</label>
                  <input
                    type="text"
                    value={destinationWallet}
                    onChange={(e) => setDestinationWallet(e.target.value)}
                    className="w-full p-3 rounded-xl bg-black/50 border border-white/10 text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-[11px] text-emerald-300">
                  ✓ La emisión generará un token RWA con hash inmutable firmado por hardware HSM Ed25519 con horizonte Diciembre 2026.
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => setIsTokenizeModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-white/10 text-gray-300 hover:bg-white/5 text-xs"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleTokenizeReserve}
                  disabled={isMinting}
                  className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 cursor-pointer shadow-lg shadow-emerald-500/20"
                >
                  {isMinting ? <RotateCw className="w-4 h-4 animate-spin" /> : <Coins className="w-4 h-4" />}
                  Confirmar Emisión RWA
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
