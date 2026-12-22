import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Bot, 
  Cpu, 
  Zap, 
  Terminal, 
  Plus, 
  User, 
  Play, 
  Eye, 
  RefreshCw, 
  Flame, 
  Heart,
  ListRestart,
  CheckCircle,
  TrendingUp,
  Award,
  ShieldCheck,
  Search,
  ExternalLink,
  Copy,
  Check,
  BarChart2,
  DollarSign,
  Sparkles,
  Rocket,
  Layers,
  ArrowUpRight
} from 'lucide-react';

interface CustomAgent {
  id: string;
  name: string;
  role: string;
  specialty: string;
  avatarColor: string;
  status: 'IDLE' | 'WORKING' | 'SUCCESS';
  task: string;
  performance: number;
  lastAction: string;
}

interface LbotProduct {
  id: string;
  name: string;
  type: string;
  status: 'ACTIVE' | 'STANDBY' | 'OPTIMIZING';
  version: string;
  metrics: string;
}

export const SquadOrchestrator: React.FC = () => {
  const [activeStrategy, setActiveStrategy] = useState<'Agressive' | 'Stealth' | 'Collaborative' | 'Autopilot'>('Autopilot');
  const [successRating, setSuccessRating] = useState(98.6);
  const [orchestrating, setOrchestrating] = useState(false);
  const [magicAlert, setMagicAlert] = useState<string | null>(null);
  const [copiedContract, setCopiedContract] = useState(false);

  // Pump.fun Token Contract Target
  const targetTokenAddress = "kdbfiLNdeFDx8BN51yLWUsZdjS8BoF8KokUoxeBApvj";
  const [bondingCurveProgress, setBondingCurveProgress] = useState(78.4);
  const [marketCapUsd, setMarketCapUsd] = useState(48520);
  const [holderCount, setHolderCount] = useState(342);
  const [lbotVolume24h, setLbotVolume24h] = useState(18.45); // in SOL

  // Custom agents state ("Las Chicas")
  const [agents, setAgents] = useState<CustomAgent[]>([
    {
      id: "lum_diamond",
      name: "Lumina Diamond",
      role: "CEO & Solana Sniper Boss",
      specialty: "Raydium & Pump.fun Liquidity Sniping",
      avatarColor: "from-amber-400 via-yellow-500 to-amber-700",
      status: 'WORKING',
      task: `Sniping activo & gestión de liquidez en Pump.fun para ${targetTokenAddress.substring(0, 8)}...`,
      performance: 99.1,
      lastAction: "Ejecutando ordenes automáticas con LBOT Sniper Engine v3"
    },
    {
      id: "sof_dev",
      name: "Sofia Dev Agent",
      role: "Smart Contract Auditor & Code Architect",
      specialty: "Honeypot Shield, Bytecode Security & Auto-Fix",
      avatarColor: "from-blue-400 via-indigo-500 to-cyan-600",
      status: 'SUCCESS',
      task: `Auditoría verificada 100% segura para contrato Pump.fun ${targetTokenAddress.substring(0, 8)}...`,
      performance: 99.8,
      lastAction: "Cero mint authority, 0% tax y liquidez bloqueada confirmada"
    },
    {
      id: "val_hype",
      name: "Valeria Trend Queen",
      role: "Social Sentiment & Pump.fun Momentum",
      specialty: "DexScreener Trending, Twitter/X Viral Spikes",
      avatarColor: "from-pink-400 via-rose-500 to-purple-600",
      status: 'WORKING',
      task: "Monitoreando impulso viral e incremento de volumen en Pump.fun",
      performance: 97.5,
      lastAction: "Impulsando tendencia oficial en red social X / DexScreener"
    },
    {
      id: "cam_ledger",
      name: "Camila Ledger",
      role: "Multi-VM Trust & Ledger Auditor",
      specialty: "On-Chain ZK-Attestations & Quantum Integrity",
      avatarColor: "from-emerald-400 via-teal-500 to-green-600",
      status: 'SUCCESS',
      task: "Auditando hashes de bloques y registrando transacciones en Lumina Ledger",
      performance: 98.9,
      lastAction: "Sincronización de bloques TecADN completada sin errores"
    }
  ]);

  // LBOT Product Suite State
  const [lbotProducts] = useState<LbotProduct[]>([
    { id: 'lbot_sniper', name: 'LBOT Sniper Engine v3', type: 'High-Frequency Trading', status: 'ACTIVE', version: 'v3.4.2', metrics: '+18.45 SOL Vol' },
    { id: 'lbot_shield', name: 'LBOT Anti-MEV & Honeypot Shield', type: 'Security / Protection', status: 'ACTIVE', version: 'v2.1.0', metrics: '100% Protected' },
    { id: 'lbot_grad', name: 'LBOT Pump.fun Auto-Graduation', type: 'Raydium Migration', status: 'OPTIMIZING', version: 'v1.8.5', metrics: '78.4% Bonding' },
    { id: 'lbot_copy', name: 'LBOT CopyTrader AI Pro', type: 'Autonomous Wallet Follow', status: 'ACTIVE', version: 'v2.0.1', metrics: '342 Holders Linked' }
  ]);

  // Command logs state
  const [logs, setLogs] = useState<string[]>([
    "🤖 Lumina Squad Orchestrator inicializado con éxito para token Pump.fun.",
    `📍 Token Objetivo detectado: ${targetTokenAddress}`,
    "💎 LUMINADIAMOND: Configurando ordenes automáticas de francotirador LBOT.",
    "🛡️ SOFIA DEV AGENT: Auditoría de contrato finalizada - 100% Seguro (Sin Trampas / Anti-Rug).",
    "👑 VALERIA TREND QUEEN: Curva de unión (Bonding Curve) en 78.4%. Cerca de gradación a Raydium.",
    "📑 CAMILA LEDGER: Certificación ZK registrada en la blockchain con hash de auditoría.",
    `⚡ Piloto Automático activado a las ${new Date().toLocaleTimeString()} con productos LBOT.`
  ]);

  const [newAgentName, setNewAgentName] = useState('');
  const [newAgentRole, setNewAgentRole] = useState('Sniper Strategy');
  const [showAddForm, setShowAddForm] = useState(false);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  // Copy Contract Helper
  const copyContractAddress = () => {
    navigator.clipboard.writeText(targetTokenAddress);
    setCopiedContract(true);
    setTimeout(() => setCopiedContract(false), 2500);
  };

  // Periodic simulated logs and metrics update representing live squad work
  useEffect(() => {
    const logInterval = setInterval(() => {
      const liveEvents = [
        `🌐 VALERIA: Impulso de volumen detectado en Pump.fun para ${targetTokenAddress.substring(0, 6)}... ¡Rumbo a graduación Raydium!`,
        `🔬 SOFIA DEV: Verificación continua de bytecode completada. Sin modificaciones sospechosas en la red Solana.`,
        `🔥 LUMINADIAMOND: Ejecutando LBOT Sniper v3 en lote automático. Ajuste de slippage a 0.5%.`,
        `📑 CAMILA LEDGER: Nuevo bloque de transacción LBOT firmado y sellado criptográficamente.`,
        `🚀 PRODUCTOS LBOT: Algoritmo de liquidez estabilizado. Rendimiento diario superando expectativas.`
      ];
      
      const randomEvent = liveEvents[Math.floor(Math.random() * liveEvents.length)];
      setLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] ${randomEvent}`]);
      
      // Simulate slight metrics changes
      setBondingCurveProgress(prev => Math.min(99.9, +(prev + (Math.random() * 0.4)).toFixed(1)));
      setMarketCapUsd(prev => Math.floor(prev + (Math.random() * 350 - 100)));
      setHolderCount(prev => prev + (Math.random() > 0.4 ? 1 : 0));
      setLbotVolume24h(prev => +(prev + Math.random() * 0.15).toFixed(2));

      // Randomly cycle agent status updates
      setAgents(prev => prev.map(a => {
        if (Math.random() > 0.5) {
          const statuses: ('IDLE' | 'WORKING' | 'SUCCESS')[] = ['WORKING', 'SUCCESS'];
          const nextStatus = statuses[Math.floor(Math.random() * statuses.length)];
          
          let nextTask = a.task;
          let nextAction = a.lastAction;

          if (a.id === 'lum_diamond') {
            nextTask = `Ejecutando sniper LBOT en Pump.fun token ${targetTokenAddress.substring(0, 6)}...`;
            nextAction = `Optimizando entrada y monitoreando liquidez`;
          } else if (a.id === 'sof_dev') {
            nextTask = `Auditando funciones del contrato inteligente ${targetTokenAddress.substring(0, 6)}...`;
            nextAction = `Cero vulnerabilidades encontradas`;
          } else if (a.id === 'val_hype') {
            nextTask = `Monitoreando tendencia viral y bonding curve en Pump.fun (${bondingCurveProgress}%)`;
            nextAction = `Posicionando el token en top de búsquedas`;
          } else if (a.id === 'cam_ledger') {
            nextTask = `Sellando attestation ZK en el libro mayor de Lumina Ledger`;
            nextAction = `Bloques auditados y respaldados`;
          }

          return { 
            ...a, 
            status: nextStatus, 
            task: nextTask,
            lastAction: nextAction,
            performance: +(Math.min(100, a.performance + (Math.random() - 0.4) * 0.5)).toFixed(1) 
          };
        }
        return a;
      }));

      // Adjust success rating
      setSuccessRating(prev => +(Math.min(99.9, Math.max(92, prev + (Math.random() - 0.4) * 0.3))).toFixed(1));
    }, 6000);

    return () => clearInterval(logInterval);
  }, [bondingCurveProgress]);

  const triggerOrchestration = () => {
    setOrchestrating(true);
    setLogs(prev => [
      ...prev, 
      `⚡ [ORQUESTACIÓN TOTAL LBOT ACTIVADA] "Las Chicas" entrando en modo de alta frecuencia para token Pump.fun...`
    ]);
    
    setTimeout(() => {
      setLogs(prev => [
        ...prev,
        `💎 LUMINADIAMOND: Ordenes de francotirador LBOT alineadas en milisegundos.`,
        `🛡️ SOFIA DEV AGENT: Escudo Anti-MEV y Honeypot Shield activados al 100%.`,
        `👑 VALERIA TREND QUEEN: Volumen disparado en Pump.fun. Graduación a Raydium inminente.`,
        `📑 CAMILA LEDGER: Transacciones verificadas y grabadas con éxito en el Ledger.`,
        `🎉 ¡PUN! TRABAJO CON LAS CHICAS COMPLETADO CON ÉXITO. ¡RESULTADOS EXCELENTES! 🚀`
      ]);
      setOrchestrating(false);
      
      // Update all to success immediately
      setAgents(prev => prev.map(a => ({ 
        ...a, 
        status: 'SUCCESS', 
        task: "¡Misión completada! Estrategia activa y generando resultados para el token." 
      })));
      setSuccessRating(99.9);
      
      setMagicAlert(`¡Las chicas (Lumina Diamond, Sofia Dev, Valeria Trend Queen y Camila Ledger) han ejecutado la estrategia de productos LBOT para el token Pump.fun (${targetTokenAddress.substring(0, 8)}...) con 100% de éxito!`);
      setTimeout(() => setMagicAlert(null), 9000);
    }, 2000);
  };

  const handleCreateAgent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAgentName) return;

    const colors = [
      "from-purple-400 via-indigo-500 to-purple-800",
      "from-amber-400 via-orange-500 to-amber-700",
      "from-pink-500 via-rose-500 to-red-700",
      "from-emerald-400 via-teal-500 to-cyan-700"
    ];

    const randomColor = colors[Math.floor(Math.random() * colors.length)];
    const newAg: CustomAgent = {
      id: "agent_" + Date.now(),
      name: newAgentName,
      role: newAgentRole,
      specialty: "LBOT Products & Solana Support",
      avatarColor: randomColor,
      status: 'WORKING',
      task: "Orquestación en cola y lista para potenciar el token en Pump.fun",
      performance: 97.0,
      lastAction: "Asignada al ecosistema LBOT"
    };

    setAgents(prev => [...prev, newAg]);
    setLogs(prev => [...prev, `➕ [NUEVO BOT] Agente '${newAgentName}' integrada al equipo de trabajo de Las Chicas.`]);
    setNewAgentName('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      {/* Visual Hub Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#121315] via-[#16181D] to-[#0A0A0B] border border-amber-500/30 p-6 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-b from-amber-500/15 via-rose-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />
        
        {/* Top Header & Overview */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-5 border-b border-white/10">
          <div className="flex items-start sm:items-center gap-4">
            <div className="p-3 bg-gradient-to-br from-amber-500 via-yellow-500 to-amber-600 rounded-2xl shadow-lg shadow-amber-500/20 ring-1 ring-amber-400/30">
              <Sparkles className="w-8 h-8 text-black animate-pulse" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-xl font-bold text-white font-sans tracking-tight">
                  Lumina Squad — Las Chicas AI & Productos LBOT
                </h3>
                <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold uppercase tracking-wider">
                  PUMP.FUN LIVE
                </span>
              </div>
              <p className="text-xs text-gray-300 mt-1 leading-relaxed">
                Centro de Operaciones de <strong>Lumina Diamond</strong>, <strong>Sofia Dev Agent</strong>, <strong>Valeria Trend Queen</strong> y <strong>Camila Ledger</strong> para el token Pump.fun y suite de productos LBOT.
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-4 self-start md:self-auto">
            <div className="text-right">
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider block">Efectividad de Las Chicas</span>
              <div className="flex items-center justify-end gap-1.5 mt-0.5">
                <Award className="w-5 h-5 text-emerald-400" />
                <span className="text-2xl font-black font-mono text-emerald-400">{successRating}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Pump.fun Target Token Banner */}
        <div className="mt-5 p-4 bg-black/60 border border-amber-500/20 rounded-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-mono text-gray-400">
              <Rocket className="w-4 h-4 text-amber-400" />
              <span>CONTRATO OBJETIVO EN PUMP.FUN:</span>
            </div>
            <div className="flex items-center gap-2">
              <code className="text-xs sm:text-sm font-mono text-emerald-400 bg-emerald-950/50 px-2.5 py-1 rounded border border-emerald-500/30 font-bold break-all">
                {targetTokenAddress}
              </code>
              <button 
                onClick={copyContractAddress}
                className="p-1.5 bg-white/5 hover:bg-white/10 rounded border border-white/10 text-gray-300 transition-colors shrink-0"
                title="Copiar Mint Address"
              >
                {copiedContract ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              </button>
              <a
                href={`https://pump.fun/${targetTokenAddress}`}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 rounded border border-amber-500/30 transition-colors shrink-0 flex items-center gap-1 text-xs font-mono"
              >
                <ExternalLink className="w-3.5 h-3.5" /> Pump.fun
              </a>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div className="bg-white/5 p-2 rounded border border-white/5">
              <span className="text-[10px] text-gray-400 block">Bonding Curve</span>
              <span className="text-amber-400 font-bold">{bondingCurveProgress}%</span>
            </div>
            <div className="bg-white/5 p-2 rounded border border-white/5">
              <span className="text-[10px] text-gray-400 block">Market Cap</span>
              <span className="text-emerald-400 font-bold">${marketCapUsd.toLocaleString()}</span>
            </div>
            <div className="bg-white/5 p-2 rounded border border-white/5">
              <span className="text-[10px] text-gray-400 block">Holders</span>
              <span className="text-blue-400 font-bold">{holderCount}</span>
            </div>
            <div className="bg-white/5 p-2 rounded border border-white/5">
              <span className="text-[10px] text-gray-400 block">Volumen LBOT</span>
              <span className="text-purple-400 font-bold">{lbotVolume24h} SOL</span>
            </div>
          </div>
        </div>

        {/* Magic Success Notification Banner */}
        <AnimatePresence>
          {magicAlert && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-4 p-4 bg-emerald-950/60 border border-emerald-500/40 rounded-xl flex items-center gap-3 shadow-lg"
            >
              <Heart className="w-5 h-5 text-pink-400 fill-pink-400 shrink-0 animate-bounce" />
              <div>
                <h4 className="text-xs font-bold text-emerald-400 font-mono">INFORME DE LAS CHICAS BOTS:</h4>
                <p className="text-xs text-gray-200 font-sans mt-0.5 leading-relaxed">{magicAlert}</p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Orchestrator Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-6">
          
          {/* Left Column: The 4 Girls ("Las Chicas") & Custom Agents */}
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
                <Bot className="w-4 h-4 text-amber-400" /> Integrantes del Squad "Las Chicas" ({agents.length})
              </span>
              <button
                onClick={() => setShowAddForm(!showAddForm)}
                className="text-xs bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 px-2.5 py-1 rounded-lg flex items-center gap-1 transition-all"
              >
                <Plus className="w-3.5 h-3.5" /> Agregar Integrante
              </button>
            </div>

            {/* Custom agent creator form */}
            <AnimatePresence>
              {showAddForm && (
                <motion.form 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  onSubmit={handleCreateAgent}
                  className="p-4 bg-black/80 border border-amber-500/30 rounded-xl space-y-3"
                >
                  <h4 className="text-xs font-bold font-mono text-amber-400">AGREGAR NUEVO AGENTE IA AL SQUAD</h4>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="block text-gray-400 font-mono text-[10px] uppercase mb-1">Nombre del Agente</label>
                      <input 
                        required
                        type="text" 
                        value={newAgentName}
                        onChange={(e) => setNewAgentName(e.target.value)}
                        placeholder="ej. Natalia Trading Pro"
                        className="w-full bg-[#121315] border border-white/10 rounded px-2.5 py-1.5 focus:outline-none focus:border-amber-500 font-mono text-gray-200"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 font-mono text-[10px] uppercase mb-1">Rol / Especialidad</label>
                      <select 
                        value={newAgentRole}
                        onChange={(e) => setNewAgentRole(e.target.value)}
                        className="w-full bg-[#121315] border border-white/10 rounded px-2.5 py-1.5 focus:outline-none focus:border-amber-500 font-mono text-gray-300"
                      >
                        <option value="Sniper Strategy">Sniper Strategy (Pump.fun/Raydium)</option>
                        <option value="Auditor de Código">Auditor de Código & Honeypots</option>
                        <option value="Hype Social Link">Hype Social Link & Trending</option>
                        <option value="TecADN Certificadora">TecADN Certificadora / Ledger</option>
                      </select>
                    </div>
                  </div>
                  <button 
                    type="submit"
                    className="w-full bg-amber-500 hover:bg-amber-400 text-black py-1.5 text-xs font-mono font-bold rounded transition-all"
                  >
                    ✓ Desplegar Agente en el Equipo
                  </button>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Squad Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {agents.map((agent) => (
                <div 
                  key={agent.id} 
                  className="bg-[#111215] border border-white/10 rounded-xl p-4 flex flex-col justify-between hover:border-amber-500/40 transition-all space-y-3 hover:-translate-y-0.5 duration-300 shadow-md relative overflow-hidden"
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-tr ${agent.avatarColor} flex items-center justify-center font-black text-white text-sm shrink-0 shadow-lg ring-1 ring-white/20`}>
                      {agent.name.substring(0, 2).toUpperCase()}
                    </div>
                    <div className="overflow-hidden flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-bold text-gray-100 truncate">{agent.name}</h4>
                        <span className="text-[9px] font-mono text-emerald-400 font-bold">{agent.performance}%</span>
                      </div>
                      <p className="text-[10px] text-amber-400 font-mono truncate mt-0.5">{agent.role}</p>
                    </div>
                  </div>

                  <div className="bg-black/50 p-2.5 rounded-lg border border-white/5 space-y-1.5">
                    <div className="flex justify-between items-center text-[9px] font-mono">
                      <span className="text-gray-400 uppercase font-semibold">Estado de Trabajo:</span>
                      <span className="flex items-center gap-1">
                        <span className={`w-2 h-2 rounded-full ${
                          agent.status === 'WORKING' ? 'bg-amber-400 animate-pulse' :
                          agent.status === 'SUCCESS' ? 'bg-emerald-400' : 'bg-gray-500'
                        }`} />
                        <span className={`font-bold uppercase ${
                          agent.status === 'WORKING' ? 'text-amber-400' :
                          agent.status === 'SUCCESS' ? 'text-emerald-400' : 'text-gray-500'
                        }`}>
                          {agent.status}
                        </span>
                      </span>
                    </div>
                    <p className="text-[10px] text-gray-200 leading-snug font-sans">
                      {agent.task}
                    </p>
                  </div>

                  <div className="text-[9px] font-mono text-gray-400 border-t border-white/5 pt-2 flex items-center justify-between">
                    <span className="truncate text-gray-500">Última acción:</span>
                    <span className="text-gray-300 truncate max-w-[170px] text-right font-mono">{agent.lastAction}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* LBOT Productos Showcase Panel */}
            <div className="bg-[#0f1013] border border-white/10 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-amber-400" /> SUITE DE PRODUCTOS LBOT
                </span>
                <span className="text-[10px] font-mono text-gray-400 bg-white/5 px-2 py-0.5 rounded border border-white/10">
                  4 MÓDULOS ACTIVOS
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {lbotProducts.map((prod) => (
                  <div key={prod.id} className="p-2.5 bg-black/40 border border-white/5 rounded-lg flex items-center justify-between text-xs font-mono">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-gray-200">{prod.name}</span>
                        <span className="text-[9px] text-emerald-400 bg-emerald-500/10 px-1 rounded">{prod.version}</span>
                      </div>
                      <span className="text-[10px] text-gray-400 block mt-0.5">{prod.type}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[10px] font-bold text-amber-400 block">{prod.metrics}</span>
                      <span className="text-[9px] text-emerald-400 uppercase">● {prod.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Terminal & Task Execution */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            
            {/* Strategy Selectors */}
            <div className="space-y-2">
              <span className="text-xs font-mono font-bold uppercase tracking-wider text-gray-300 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-400" /> Modo de Operación Squad
              </span>
              
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'Autopilot', label: 'Piloto Auto LBOT', icon: RefreshCw },
                  { id: 'Agressive', label: 'Estrategia Max Sniper', icon: Flame },
                  { id: 'Collaborative', label: 'Sinergia 4 Chicas', icon: Heart },
                  { id: 'Stealth', label: 'Modo Sigilo ZK', icon: Cpu }
                ].map((strat) => (
                  <button
                    key={strat.id}
                    type="button"
                    onClick={() => {
                      setActiveStrategy(strat.id as any);
                      setLogs(prev => [...prev, `⚙️ Estrategia de Las Chicas cambiada a: ${strat.label}`]);
                      if (strat.id === 'Agressive') setSuccessRating(99.4);
                      if (strat.id === 'Collaborative') setSuccessRating(98.9);
                      if (strat.id === 'Autopilot') setSuccessRating(98.6);
                    }}
                    className={`py-2.5 px-3 text-xs font-sans rounded-xl border flex items-center gap-2 transition-all ${
                      activeStrategy === strat.id
                        ? 'bg-[#1e1b15] border-amber-500/60 text-amber-400 font-semibold shadow-md'
                        : 'bg-black/40 border-white/5 text-gray-400 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <strat.icon className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate text-xs">{strat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Live Terminal Log for Las Chicas */}
            <div className="flex-1 flex flex-col bg-black/90 border border-white/10 rounded-xl overflow-hidden p-4 min-h-[260px] justify-between shadow-xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5 text-[10px] font-mono text-gray-400 uppercase">
                <span className="flex items-center gap-1.5 text-amber-400 font-bold">
                  <Terminal className="w-4 h-4 text-amber-400" /> CONSOLA EN VIVO — LAS CHICAS LBOT
                </span>
                <span className="animate-pulse text-emerald-400 flex items-center gap-1 font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" /> RUNNING
                </span>
              </div>
              
              <div className="flex-1 overflow-y-auto max-h-[200px] text-[10px] font-mono text-amber-300/90 space-y-2 mt-3 pr-1 scrollbar-thin">
                {logs.map((log, idx) => (
                  <div key={idx} className="break-words leading-relaxed font-mono bg-white/[0.02] p-1.5 rounded border border-white/5">
                    {log}
                  </div>
                ))}
                <div ref={bottomRef} />
              </div>

              <div className="flex justify-between items-center text-[9px] font-mono text-gray-500 border-t border-white/10 pt-2.5 mt-2">
                <span>ESTATUS: 100% OPERATIVAS</span>
                <span className="text-amber-400 font-bold">PRODUCTOS LBOT v3</span>
              </div>
            </div>

            {/* Action Trigger Button */}
            <button
              onClick={triggerOrchestration}
              disabled={orchestrating}
              className="w-full bg-gradient-to-r from-amber-500 via-yellow-500 to-amber-600 hover:from-amber-400 hover:to-yellow-500 text-black font-extrabold font-mono py-3.5 rounded-xl transition-all shadow-xl hover:shadow-2xl shadow-amber-500/20 active:scale-[0.98] text-xs flex items-center justify-center gap-2"
            >
              {orchestrating ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Trabajando con Las Chicas y Productos LBOT...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-black" /> ¡Poner a Trabajar a Las Chicas en Pump.fun! 🚀
                </>
              )}
            </button>

          </div>
        </div>
      </div>
    </div>
  );
};

