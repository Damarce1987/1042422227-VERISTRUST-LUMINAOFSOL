import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Dna, 
  BrainCircuit, 
  Zap, 
  ShieldCheck, 
  Lock, 
  Activity, 
  Cpu, 
  Fingerprint, 
  Waves, 
  Microscope,
  Atom,
  Wind,
  Layers,
  Search,
  CheckCircle2,
  AlertTriangle,
  Globe,
  Settings,
  ChevronRight
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar,
  ScatterChart,
  Scatter,
  ZAxis
} from 'recharts';

// --- Types ---
interface SynapticEvent {
  id: string;
  type: 'COGNITIVE' | 'SYNTHETIC' | 'QUANTUM';
  intensity: number;
  timestamp: number;
}

interface GeneticMarker {
  sequence: string;
  type: string;
  integrity: number;
  risk: 'LOW' | 'MEDIUM' | 'HIGH';
}

// --- Mock Data ---
const GENETIC_SEQUENCES = [
  { sequence: 'ATGC-TAGC-CCGA-TTGA', type: 'Neuro-Enhancer', integrity: 98.2, risk: 'LOW' },
  { sequence: 'GGTA-CCTT-AAGC-TTCG', type: 'Synaptic-Buffer', integrity: 94.5, risk: 'LOW' },
  { sequence: 'TTAA-CCGG-AATT-GGCC', type: 'Bio-Encryption', integrity: 99.9, risk: 'LOW' },
  { sequence: 'ACTG-GATC-CATG-TAGC', type: 'Synthetic-Resonator', integrity: 82.1, risk: 'MEDIUM' },
];

const COGNITIVE_DATA = [
  { subject: 'Attention', A: 120, B: 110, fullMark: 150 },
  { subject: 'Memory', A: 98, B: 130, fullMark: 150 },
  { subject: 'Processing', A: 86, B: 130, fullMark: 150 },
  { subject: 'Empathy', A: 99, B: 100, fullMark: 150 },
  { subject: 'Logic', A: 85, B: 90, fullMark: 150 },
  { subject: 'Intuition', A: 65, B: 85, fullMark: 150 },
];

// --- Neural Visualization Component ---
const NeuralCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    const particles: any[] = [];
    const numParticles = 60;

    const resize = () => {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
    };

    window.addEventListener('resize', resize);
    resize();

    for (let i = 0; i < numParticles; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        radius: Math.random() * 2 + 1,
        color: i % 2 === 0 ? '#10b981' : '#3b82f6'
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach((p, i) => {
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0 || p.x > canvas.width) p.vx *= -1;
        if (p.y < 0 || p.y > canvas.height) p.vy *= -1;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.globalAlpha = 0.6;
        ctx.fill();

        // Draw connections
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = '#ffffff';
            ctx.globalAlpha = (1 - dist / 100) * 0.1;
            ctx.stroke();
          }
        }
      });

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="w-full h-full opacity-40" />;
};

export const QuantumConsciousnessEngine: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'tecadn' | 'quantum' | 'biollm' | 'security'>('tecadn');
  const [quantumNoise, setQuantumNoise] = useState<number[]>([]);
  const [status, setStatus] = useState<'SYNCHRONIZED' | 'DRIFTING' | 'SECURE'>('SYNCHRONIZED');
  const [isAegisLocked, setIsAegisLocked] = useState(true);

  // Simulate Quantum Noise Feed
  useEffect(() => {
    const interval = setInterval(() => {
      setQuantumNoise(prev => {
        const next = [...prev, Math.random() * 100];
        if (next.length > 20) return next.slice(1);
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#050608] text-gray-300 font-sans overflow-x-hidden selection:bg-emerald-500/30">
      {/* Dynamic Background */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_rgba(16,185,129,0.03),_transparent_70%)]" />
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-emerald-500/10 to-transparent" />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 py-12 space-y-12">
        
        {/* Header Engine State */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-8 pb-12 border-b border-white/5">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl shadow-[0_0_20px_rgba(16,185,129,0.1)]">
                <Atom className="w-8 h-8 text-emerald-400 animate-spin-slow" />
              </div>
              <div>
                <h1 className="text-4xl font-bold text-white tracking-tighter uppercase">Luminax Quantum</h1>
                <p className="text-emerald-500/60 font-mono text-xs font-bold tracking-[0.3em] uppercase">Consciousness Engine v1.0.4</p>
              </div>
            </div>
            <p className="max-w-xl text-gray-500 text-sm leading-relaxed">
              Sintetizando la convergencia entre arquitecturas algorítmicas de IA y marcos genéticos sintéticos. 
              Operando en infraestructura soberana BSL-1 con cifrado post-cuántico Kyber.
            </p>
          </div>

          <div className="flex flex-wrap gap-6">
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-gray-600 font-bold uppercase tracking-widest mb-1">Aegis Protection</span>
              <div className={`flex items-center gap-3 px-4 py-2 rounded-xl border transition-all ${isAegisLocked ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' : 'bg-red-500/5 border-red-500/20 text-red-400'}`}>
                {isAegisLocked ? <ShieldCheck className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                <span className="text-xs font-bold font-mono">{isAegisLocked ? 'KYBER-768 ACTIVE' : 'VULNERABLE'}</span>
              </div>
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[10px] text-gray-600 font-bold uppercase tracking-widest mb-1">Engine Status</span>
              <div className="flex items-center gap-3 px-4 py-2 bg-white/5 border border-white/10 rounded-xl">
                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                <span className="text-xs font-bold font-mono text-white tracking-widest">{status}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Navigation & Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left: Navigation Sidebar */}
          <aside className="lg:col-span-3 space-y-6">
            <nav className="bg-[#0A0B0E] border border-white/5 rounded-2xl p-2 flex flex-col gap-1 shadow-2xl">
              {[
                { id: 'tecadn', label: 'TecADN Analyzer', icon: Dna },
                { id: 'quantum', label: 'Quantum Consciousness', icon: BrainCircuit },
                { id: 'biollm', label: 'BioLLM Translation', icon: Microscope },
                { id: 'security', label: 'Bio-Security', icon: Lock },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`flex items-center gap-4 px-4 py-4 rounded-xl text-sm font-bold transition-all group ${
                    activeTab === tab.id 
                      ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20' 
                      : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                  }`}
                >
                  <tab.icon className={`w-5 h-5 transition-transform ${activeTab === tab.id ? 'scale-110' : 'group-hover:scale-110'}`} />
                  {tab.label}
                  <ChevronRight className={`ml-auto w-4 h-4 transition-transform ${activeTab === tab.id ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2'}`} />
                </button>
              ))}
            </nav>

            <div className="bg-[#0A0B0E] border border-white/5 rounded-2xl p-6 space-y-6 overflow-hidden relative group">
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] relative z-10">Neural Flux</h3>
              <div className="h-48 relative z-10">
                <NeuralCanvas />
              </div>
              <div className="flex justify-between items-center relative z-10 pt-4 border-t border-white/5">
                <span className="text-[10px] text-gray-500 font-bold uppercase">Synaptic Density</span>
                <span className="text-emerald-400 font-mono text-xs">0.82 PHz</span>
              </div>
            </div>
          </aside>

          {/* Right: Feature View */}
          <main className="lg:col-span-9 space-y-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3, ease: 'easeOut' }}
                className="space-y-8"
              >
                {activeTab === 'tecadn' && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* Sequence Monitor */}
                    <section className="bg-[#0A0B0E] border border-white/5 rounded-3xl p-8 shadow-2xl space-y-8">
                      <div className="flex justify-between items-start">
                        <div>
                          <h2 className="text-2xl font-bold text-white tracking-tight">Sequence Monitor</h2>
                          <p className="text-gray-500 text-xs mt-1">Detección de repeticiones en tándem y firmas sintéticas.</p>
                        </div>
                        <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl">
                          <Activity className="w-5 h-5 text-emerald-400" />
                        </div>
                      </div>

                      <div className="space-y-3">
                        {GENETIC_SEQUENCES.map((g, idx) => (
                          <div key={idx} className="p-4 bg-white/5 border border-white/5 rounded-2xl hover:border-emerald-500/30 transition-all cursor-pointer group">
                            <div className="flex justify-between items-center mb-3">
                              <span className="text-xs font-mono font-bold text-emerald-400">{g.type}</span>
                              <div className={`px-2 py-0.5 rounded text-[9px] font-bold ${g.risk === 'LOW' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-yellow-500/10 text-yellow-400'}`}>
                                {g.risk} RISK
                              </div>
                            </div>
                            <p className="text-xs font-mono text-gray-400 mb-4 tracking-widest bg-black/40 p-2 rounded-lg border border-white/5 group-hover:text-white transition-colors">
                              {g.sequence}
                            </p>
                            <div className="flex justify-between text-[10px] font-bold">
                              <span className="text-gray-600 uppercase">Integrity Index</span>
                              <span className="text-white">{g.integrity}%</span>
                            </div>
                            <div className="w-full h-1 bg-white/5 rounded-full mt-2 overflow-hidden">
                              <motion.div 
                                initial={{ width: 0 }}
                                animate={{ width: `${g.integrity}%` }}
                                className={`h-full ${g.risk === 'LOW' ? 'bg-emerald-500' : 'bg-yellow-500'}`} 
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Biometric Resonator */}
                    <section className="bg-[#0A0B0E] border border-white/5 rounded-3xl p-8 shadow-2xl space-y-8">
                      <div className="flex justify-between items-start">
                        <div>
                          <h2 className="text-2xl font-bold text-white tracking-tight">Biometric Resonator</h2>
                          <p className="text-gray-500 text-xs mt-1">Manifestaciones armónicas de datos genómicos.</p>
                        </div>
                        <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-2xl">
                          <Waves className="w-5 h-5 text-blue-400" />
                        </div>
                      </div>

                      <div className="h-64 flex items-center justify-center relative">
                        <div className="absolute inset-0 flex items-center justify-center">
                          <motion.div 
                            animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.6, 0.3] }}
                            transition={{ duration: 4, repeat: Infinity }}
                            className="w-48 h-48 border border-emerald-500/20 rounded-full"
                          />
                          <motion.div 
                            animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.4, 0.2] }}
                            transition={{ duration: 6, repeat: Infinity }}
                            className="absolute w-64 h-64 border border-blue-500/10 rounded-full"
                          />
                        </div>
                        <Fingerprint className="w-24 h-24 text-emerald-400/40 relative z-10" />
                      </div>

                      <div className="space-y-6 pt-4 border-t border-white/5">
                        <div className="flex justify-between items-center">
                          <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Harmonic Convergence</span>
                          <span className="text-white font-mono text-sm font-bold">432.1 Hz</span>
                        </div>
                        <div className="flex gap-2">
                          {[1, 2, 3, 4, 5, 6].map(i => (
                            <motion.div 
                              key={i}
                              animate={{ height: [10, 30, 10] }}
                              transition={{ duration: 1 + i * 0.2, repeat: Infinity }}
                              className="flex-1 bg-gradient-to-t from-emerald-500/40 to-blue-500/40 rounded-full"
                            />
                          ))}
                        </div>
                        <button className="w-full py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-[0.2em] rounded-2xl transition-all shadow-lg shadow-emerald-500/20">
                          Resonate Signature
                        </button>
                      </div>
                    </section>
                  </div>
                )}

                {activeTab === 'quantum' && (
                  <div className="space-y-8">
                    <section className="bg-[#0A0B0E] border border-white/5 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 p-8 opacity-10">
                        <Wind className="w-32 h-32 text-emerald-400" />
                      </div>
                      
                      <div className="relative z-10 mb-12">
                        <h2 className="text-3xl font-bold text-white tracking-tight">Stochastic Neural Flux</h2>
                        <p className="text-gray-500 text-sm mt-2 max-w-md">
                          Inyección de ruido estocástico para la emulación de conciencia cuántica y procesamiento no determinista.
                        </p>
                      </div>

                      <div className="h-80 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart data={quantumNoise.map((val, i) => ({ i, val }))}>
                            <defs>
                              <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                              </linearGradient>
                            </defs>
                            <XAxis dataKey="i" hide />
                            <YAxis hide domain={[0, 100]} />
                            <Tooltip content={() => null} />
                            <Area 
                              type="monotone" 
                              dataKey="val" 
                              stroke="#10b981" 
                              fillOpacity={1} 
                              fill="url(#colorVal)" 
                              strokeWidth={3}
                              animationDuration={0}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-12 pt-8 border-t border-white/5">
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                          <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest block mb-2">Entropy</span>
                          <span className="text-xl font-bold text-white font-mono">0.9998</span>
                        </div>
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                          <span className="text-[10px] text-gray-600 font-bold uppercase tracking-widest block mb-2">Entanglement</span>
                          <span className="text-xl font-bold text-blue-400 font-mono">82%</span>
                        </div>
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                          <span className="text-[10px] text-gray-600 font-bold uppercase tracking-widest block mb-2">Coherence</span>
                          <span className="text-xl font-bold text-emerald-400 font-mono">STABLE</span>
                        </div>
                        <div className="bg-white/5 p-4 rounded-2xl border border-white/5">
                          <span className="text-[10px] text-gray-600 font-bold uppercase tracking-widest block mb-2">Nodes</span>
                          <span className="text-xl font-bold text-white font-mono">1.2K</span>
                        </div>
                      </div>
                    </section>

                    <section className="bg-[#0A0B0E] border border-white/5 rounded-3xl p-8 shadow-2xl">
                      <div className="flex flex-col md:flex-row justify-between gap-12">
                        <div className="space-y-6 flex-1">
                          <h3 className="text-xl font-bold text-white">Cognitive Mapping</h3>
                          <p className="text-sm text-gray-500 leading-relaxed">
                            Mapeo de facultades cognitivas expandidas mediante el enlace neural seguro. El motor optimiza la intuición algorítmica.
                          </p>
                          <div className="space-y-4">
                            {[
                              { label: 'Neural Plasticity', val: 92 },
                              { label: 'Quantum Overlap', val: 74 },
                              { label: 'Sync Rate', val: 88 },
                            ].map(stat => (
                              <div key={stat.label} className="space-y-2">
                                <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest">
                                  <span className="text-gray-500">{stat.label}</span>
                                  <span className="text-white">{stat.val}%</span>
                                </div>
                                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                  <div className="h-full bg-emerald-500" style={{ width: `${stat.val}%` }} />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                        <div className="h-80 flex-1">
                          <ResponsiveContainer width="100%" height="100%">
                            <RadarChart cx="50%" cy="50%" outerRadius="80%" data={COGNITIVE_DATA}>
                              <PolarGrid stroke="#ffffff10" />
                              <PolarAngleAxis dataKey="subject" tick={{ fill: '#6b7280', fontSize: 10, fontWeight: 'bold' }} />
                              <Radar
                                name="Current"
                                dataKey="A"
                                stroke="#10b981"
                                fill="#10b981"
                                fillOpacity={0.4}
                              />
                            </RadarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </section>
                  </div>
                )}

                {activeTab === 'biollm' && (
                  <div className="bg-[#0A0B0E] border border-white/5 rounded-3xl p-8 shadow-2xl space-y-12">
                    <div className="flex justify-between items-start">
                      <div className="max-w-xl">
                        <h2 className="text-3xl font-bold text-white tracking-tight">BioLLM Interpretation</h2>
                        <p className="text-gray-500 text-sm mt-3 leading-relaxed">
                          Traducción polipeptídica y decodificación de lenguajes biológicos mediante modelos de lenguaje de gran escala optimizados para genómica.
                        </p>
                      </div>
                      <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-3xl">
                        <Microscope className="w-8 h-8 text-purple-400" />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="bg-black/40 border border-white/5 p-6 rounded-2xl space-y-4">
                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2">
                          <Cpu className="w-4 h-4 text-emerald-400" />
                          Nucleotide Input
                        </h4>
                        <textarea 
                          placeholder="Introduce secuencia TecADN para interpretación..."
                          className="w-full h-48 bg-transparent border-none focus:ring-0 text-emerald-400 font-mono text-sm placeholder:text-gray-700 resize-none"
                        />
                        <button className="w-full py-4 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold text-[10px] uppercase tracking-[0.2em] rounded-xl transition-all">
                          Initiate Translation Pipeline
                        </button>
                      </div>

                      <div className="bg-white/5 border border-white/5 p-6 rounded-2xl flex flex-col">
                        <h4 className="text-xs font-bold text-gray-500 uppercase tracking-widest flex items-center gap-2 mb-6">
                          <Globe className="w-4 h-4 text-blue-400" />
                          Output Synthesis
                        </h4>
                        <div className="flex-1 space-y-4 font-mono text-xs text-gray-400">
                          <p className="flex gap-3">
                            <span className="text-emerald-500/40 tracking-tighter">[0.02ms]</span>
                            <span className="animate-pulse">_ Awaiting synthesis instruction...</span>
                          </p>
                          <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-xl hidden">
                            <p className="text-emerald-400 leading-relaxed">
                              SÍNTESIS COMPLETADA: Se ha detectado una estructura de triple hélice con resonancia armónica en la octava de Do#. La secuencia sugiere una optimización del factor de regeneración sináptica.
                            </p>
                          </div>
                        </div>
                        <div className="mt-auto pt-6 border-t border-white/5 flex gap-4">
                          <div className="flex-1 p-3 bg-black/40 rounded-xl text-center">
                            <span className="text-[10px] text-gray-600 block mb-1 uppercase font-bold">Confidence</span>
                            <span className="text-white font-bold">99.4%</span>
                          </div>
                          <div className="flex-1 p-3 bg-black/40 rounded-xl text-center">
                            <span className="text-[10px] text-gray-600 block mb-1 uppercase font-bold">Latency</span>
                            <span className="text-white font-bold">42ms</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'security' && (
                  <div className="space-y-8">
                    <div className="bg-[#0A0B0E] border border-white/5 rounded-3xl p-8 shadow-2xl relative overflow-hidden group">
                      <div className="absolute inset-0 bg-gradient-to-r from-red-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="flex justify-between items-center mb-12">
                        <div>
                          <h2 className="text-3xl font-bold text-white tracking-tight">Biosecurity & Aegis ID</h2>
                          <p className="text-gray-500 text-sm mt-2">Protección post-cuántica y filtrado de privacidad ética.</p>
                        </div>
                        <ShieldCheck className="w-12 h-12 text-emerald-400 opacity-20" />
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {[
                          { title: 'Kyber Encryption', status: 'ACTIVE', desc: 'Resistente a ataques de Shor.', icon: Lock },
                          { title: 'Synthetic Filtering', status: 'OPERATIONAL', desc: 'Detección de firmas no humanas.', icon: Search },
                          { title: 'Zero-Persistence', status: 'ENABLED', desc: 'No se almacenan rastros genómicos.', icon: Layers },
                        ].map(item => (
                          <div key={item.title} className="p-6 bg-white/5 border border-white/10 rounded-3xl hover:bg-white/10 transition-all">
                            <item.icon className="w-6 h-6 text-emerald-400 mb-6" />
                            <h4 className="text-sm font-bold text-white mb-2">{item.title}</h4>
                            <p className="text-xs text-gray-500 mb-4 leading-relaxed">{item.desc}</p>
                            <span className="text-[10px] font-mono font-bold text-emerald-500 tracking-widest">{item.status}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="p-12 bg-emerald-500/5 border border-emerald-500/10 rounded-3xl flex flex-col md:flex-row items-center gap-12">
                      <div className="relative">
                        <motion.div 
                          animate={{ rotate: 360 }}
                          transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                          className="w-48 h-48 border border-dashed border-emerald-500/20 rounded-full flex items-center justify-center"
                        />
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Fingerprint className="w-16 h-16 text-emerald-400" />
                        </div>
                      </div>
                      <div className="space-y-6 text-center md:text-left">
                        <h3 className="text-2xl font-bold text-white tracking-tight">Identity Validation Protocol</h3>
                        <p className="text-gray-400 text-sm max-w-md leading-relaxed">
                          Active el escaneo para verificar la integridad de su firma biológica y asegurar el enlace neural. 
                          Los datos se procesan localmente sin dejar rastro en la red.
                        </p>
                        <button className="px-10 py-4 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-[0.3em] rounded-2xl transition-all shadow-xl shadow-emerald-500/20">
                          Initiate Validation Scan
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </main>
        </div>

        {/* Global Stats Bar */}
        <footer className="grid grid-cols-2 md:grid-cols-4 gap-4 p-8 bg-[#0A0B0E] border border-white/5 rounded-3xl shadow-2xl">
          <div className="space-y-1">
            <span className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">Processing Power</span>
            <p className="text-xl font-bold text-white">4.2 EFLOPS</p>
          </div>
          <div className="space-y-1">
            <span className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">Network Latency</span>
            <p className="text-xl font-bold text-blue-400">0.002 ms</p>
          </div>
          <div className="space-y-1">
            <span className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">Sovereignty Index</span>
            <p className="text-xl font-bold text-emerald-400">100% SECURE</p>
          </div>
          <div className="space-y-1">
            <span className="text-[10px] text-gray-600 font-bold uppercase tracking-widest">Biometric Node</span>
            <p className="text-xl font-bold text-white">COL-BAQ-N2</p>
          </div>
        </footer>

        {/* Branding */}
        <div className="flex flex-col items-center gap-4 pb-12 opacity-40 grayscale hover:grayscale-0 hover:opacity-100 transition-all duration-700">
          <div className="flex items-center gap-3">
            <Zap className="w-5 h-5 text-emerald-500" />
            <span className="text-xl font-bold text-white tracking-tighter">LUMINAX CORE</span>
          </div>
          <p className="text-[9px] text-gray-600 font-mono uppercase tracking-[0.6em]">
            Soberanía Algorítmica & Genética © 2026
          </p>
        </div>
      </div>
    </div>
  );
};

export default QuantumConsciousnessEngine;
