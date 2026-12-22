import React, { useState, useEffect } from 'react';
import Projects from '../projects/Projects';
import Models from '../models/Models';
import { 
  Database as DbIcon, 
  Cpu, 
  GitBranch, 
  ShieldCheck, 
  Zap, 
  PlusCircle, 
  Binary, 
  Anchor, 
  HardDrive, 
  FolderGit2, 
  RefreshCw,
  Clock,
  User,
  ExternalLink,
  Search,
  Github,
  Calendar,
  Settings,
  Users,
  Award,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Home
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DBStatus {
  fileSize: number;
  journalMode: string;
  synchronous: string;
  integrity: string;
  counts: {
    ledger: number;
    wallets: number;
    identities: number;
    credentials: number;
    active_accounts: number;
    accounting_entries: number;
    customs_registrations: number;
    software_projects: number;
  };
  indexes: any[];
  timestamp: number;
}

interface SoftwareProject {
  id: string;
  name: string;
  repository: string;
  category: string;
  version: string;
  release_date: string;
  owner: string;
  owner_cc: string;
  ledger_hash: string;
  status: string;
  description: string;
}

export const CompanyDashboard: React.FC = () => {
  const [dbStatus, setDbStatus] = useState<DBStatus | null>(null);
  const [projects, setProjects] = useState<SoftwareProject[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [optimizing, setOptimizing] = useState<boolean>(false);
  const [optResult, setOptResult] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // --- ESTADO EXCLUSIVO GITHUB ENTERPRISE (PRUEBA DE 30 DÍAS) & SOLANA WORKSPACE ---
  const [activeTabGH, setActiveTabGH] = useState<'status' | 'security' | 'actions' | 'roadmap' | 'projects' | 'models'>('roadmap');
  const [isSyncingGH, setIsSyncingGH] = useState<boolean>(false);
  const [ghSyncMessage, setGhSyncMessage] = useState<string | null>(null);
  const [ssoEnabled, setSsoEnabled] = useState<boolean>(true);
  const [copilotSeats, setCopilotSeats] = useState<number>(18); // 18 de 30 asientos asignados
  const [ghActionMinutes, setGhActionMinutes] = useState<number>(3420); // 3,420 de 50,000 minutos usados
  const [daysRemaining, setDaysRemaining] = useState<number>(30); // 30 días de prueba gratis de GitHub Enterprise

  // Wallet Simulation
  const [connectedWallets, setConnectedWallets] = useState<string[]>([]);
  const [activeWalletAddress, setActiveWalletAddress] = useState<string | null>(null);

  // Roadmap State for Lumina Bridge & Nexus System
  const [roadmapSteps, setRoadmapSteps] = useState([
    { 
      id: 1, 
      title: "Core de Liquidación en Rust",
      text: "Refactorización del core de liquidación hacia un modelo de alta disponibilidad con Rust (Tokio) y comunicación asíncrona.", 
      checked: true,
      phase: "Fase 1"
    },
    { 
      id: 2, 
      title: "Lumina Oráculos en Tiempo Real",
      text: "Implementación de la capa Lumina Oráculos para validación de riesgos predictivos, tasas interbancarias y auditoría inmutable.", 
      checked: true,
      phase: "Fase 2"
    },
    { 
      id: 3, 
      title: "Despliegue del Bridge API & mTLS",
      text: "Despliegue del Bridge API para endpoints de terceros bajo protocolos de seguridad mTLS y OpenAPI Universal SDK.", 
      checked: false,
      phase: "Fase 3"
    },
    { 
      id: 4, 
      title: "Lumina Sovereign & Tokenización",
      text: "Integración del motor Lumina Sovereign para tokenización de activos de liquidación institucional y respaldo multi-activo.", 
      checked: false,
      phase: "Fase 4"
    },
    { 
      id: 5, 
      title: "Auditoría de Seguridad & Carga Masiva",
      text: "Auditoría técnica de seguridad formal con pruebas de carga estresada para escalabilidad masiva en Kubernetes multi-cloud.", 
      checked: false,
      phase: "Fase 5"
    }
  ]);

  // Live Simulated Action Logs
  const [actionLogs, setActionLogs] = useState<string[]>([
    "🚀 Initializing GitHub Actions runner setup for LuminaOfSol",
    "✔ Validating workflow configuration: .github/workflows/trading_bot_ci.yml",
    "✔ Connecting to secure Solana API endpoint: https://api.mainnet-beta.solana.com",
    "✔ Secret SOLANA_API_KEY is successfully mapped to Vercel Enterprise Deployment",
    "🤖 Mirror Architecture: Sandbox container initialized for 'Lumina_SVM_Bot_01'",
    "✔ All policies verified. 0 vulnerability alerts detected."
  ]);
  const [newLogInput, setNewLogInput] = useState<string>('');

  // Form states for registering a new software asset
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newProjId, setNewProjId] = useState<string>('');
  const [newProjName, setNewProjName] = useState<string>('');
  const [newProjRepo, setNewProjRepo] = useState<string>('github.com/luminaofsol/');
  const [newProjCategory, setNewProjCategory] = useState<string>('LuminaX Oracle Layer');
  const [newProjVer, setNewProjVer] = useState<string>('v1.0.0');
  const [newProjDesc, setNewProjDesc] = useState<string>('');
  const [newProjStatus, setNewProjStatus] = useState<string>('DEVELOPMENT');
  const [registering, setRegistering] = useState<boolean>(false);
  const [registeredSuccess, setRegisteredSuccess] = useState<string | null>(null);

  // Fetch SQLite & Repository statistics
  const fetchStats = async () => {
    try {
      setLoading(true);
      try {
        const resDB = await fetch('/api/database/status');
        if (resDB.ok) {
          const dataDB = await resDB.json();
          setDbStatus(dataDB);
        }
      } catch (dbErr) {
        console.warn('Database status fetch fallback', dbErr);
      }

      try {
        const resProj = await fetch('/api/projects');
        if (resProj.ok) {
          const dataProj = await resProj.json();
          setProjects(dataProj.projects || []);
        }
      } catch (projErr) {
        console.warn('Projects fetch fallback', projErr);
      }
    } catch (err) {
      console.warn('Error fetching database status & projects', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  // Trigger real backend SQL optimization
  const handleOptimizeDB = async () => {
    setOptimizing(true);
    setOptResult(null);
    try {
      const res = await fetch('/api/database/optimize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      const data = await res.json();
      if (data.success) {
        setOptResult(`Compactación finalizada con éxito en ${data.durationMs}ms. Se activó Diario de Escritura Adelantada (WAL) y re-indexado completo de llaves.`);
        // Refresh values
        await fetchStats();
      } else {
        setOptResult(`Fallo en el optimizador: ${data.error}`);
      }
    } catch (err: any) {
      setOptResult(`Error de red: ${err.message}`);
    } finally {
      setOptimizing(false);
    }
  };

  // --- INTERACTION HANDLERS FOR THE GITHUB & SOLANA WORKSPACE ---
  
  const toggleRoadmapStep = (id: number) => {
    setRoadmapSteps(prev => 
      prev.map(step => 
        step.id === id ? { ...step, checked: !step.checked } : step
      )
    );
    const step = roadmapSteps.find(s => s.id === id);
    if (step) {
      setActionLogs(prev => [
        `⚙ Hito del Roadmap modificado: [${step.title}] -> ${!step.checked ? 'COMPLETADO' : 'PENDIENTE'}`,
        ...prev
      ]);
    }
  };

  const handleConnectWallet = () => {
    const chars = '123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';
    let addr = 'LumiPh';
    for (let i = 0; i < 32; i++) {
      addr += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    addr += 'v6D';
    setConnectedWallets(prev => [...prev, addr]);
    setActiveWalletAddress(addr);
    setActionLogs(prev => [
      `✔ Billetera Phantom agregada: ${addr.substring(0, 8)}...${addr.substring(addr.length - 8)}`,
      `🤖 Se cargó el Solana Wallet Provider en el ecosistema LuminaOfSol`,
      ...prev
    ]);
  };

  const handleSwitchWallet = (address: string) => {
    setActiveWalletAddress(address);
    setActionLogs(prev => [
      `🔄 Cambiando a billetera activa: ${address.substring(0, 8)}...`,
      ...prev
    ]);
  };

  const handleSignHash = () => {
    if (!activeWalletAddress) {
      alert('Por favor conecta la Wallet Phantom primero.');
      return;
    }
    const randomHash = Array.from({length: 32}, () => Math.floor(Math.random()*16).toString(16)).join('');
    setActionLogs(prev => [
      `✍ Firma criptográfica generada: sol_sig_0x${randomHash.substring(0, 16)}...`,
      `✔ Commit autorizado mediante Phantom Wallet y anclado al repositorio de LuminaOfSol`,
      ...prev
    ]);
  };

  const handleSyncGitHub = () => {
    setIsSyncingGH(true);
    setGhSyncMessage(null);
    setTimeout(() => {
      setIsSyncingGH(false);
      setGhSyncMessage('¡Sincronización de espejo realizada con éxito con LuminaOfSol Enterprise GitHub!');
      setActionLogs(prev => [
        "✔ Sincronización exitosa con la API de GitHub Enterprise v3 (Espejo de Contenedores)",
        "✔ Las variables de entorno de Solana (Raydium & DexScreener APIs) fueron cargadas como secretos",
        "✔ Vercel Enterprise Deployment configurado y listo para producción continuada (CI/CD)",
        ...prev
      ]);
    }, 1200);
  };

  const triggerBotWorkflow = () => {
    setGhActionMinutes(prev => Math.min(prev + 320, 50000));
    setActionLogs(prev => [
      `⚡ Ejecución manual iniciada: GITHUB_WORKFLOW_DISPATCH [Trading Bot Live Runner]`,
      `🐳 Levantando pod de Kubernetes aislado (Mirror Sandbox Container: sol-bot-sandbox-${Math.floor(Math.random() * 100)})`,
      `✔ Conexión establecida con pools de liquidez de Raydium y DexScreener`,
      `📈 Tareas distribuidas. Se consumieron 320 minutos de ejecución de GitHub Actions.`,
      ...prev
    ]);
  };

  const handleAddCustomLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLogInput.trim()) return;
    setActionLogs(prev => [`💬 USER_SIGNAL: ${newLogInput}`, ...prev]);
    setNewLogInput('');
  };

  // Submit a genuine software project and anchor it in the Quantum Ledger
  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjId || !newProjName || !newProjRepo) {
      alert('Por favor completa los campos requeridos (*)');
      return;
    }

    setRegistering(true);
    setRegisteredSuccess(null);
    try {
      const res = await fetch('/api/projects/add', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: newProjId,
          name: newProjName,
          repository: newProjRepo,
          category: newProjCategory,
          version: newProjVer,
          status: newProjStatus,
          description: newProjDesc,
          owner: 'Jhoana Cabana Herrera',
          owner_cc: '1042422227'
        })
      });

      const data = await res.json();
      if (data.success) {
        setRegisteredSuccess(`Proyecto registrado y anclado al Quantum Ledger con Hash: ${data.ledgerHash}`);
        // Reset Form
        setNewProjId('');
        setNewProjName('');
        setNewProjRepo('github.com/luminaofsol/');
        setNewProjDesc('');
        // Refresh list
        await fetchStats();
        setTimeout(() => {
          setShowAddForm(false);
          setRegisteredSuccess(null);
        }, 5000);
      } else {
        alert(`Error al registrar: ${data.error}`);
      }
    } catch (err: any) {
      alert(`Error de conexión: ${err.message}`);
    } finally {
      setRegistering(false);
    }
  };

  // Formatter for byte sizes
  const formatKB = (bytes: number) => {
    if (!bytes) return '0.00 KB';
    return `${(bytes / 1024).toFixed(2)} KB`;
  };

  // Filter projects based on query
  const filteredProjects = projects.filter(p => {
    const term = searchQuery.toLowerCase();
    return (
      p.id.toLowerCase().includes(term) ||
      p.name.toLowerCase().includes(term) ||
      p.category.toLowerCase().includes(term) ||
      p.description.toLowerCase().includes(term) ||
      p.status.toLowerCase().includes(term)
    );
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="space-y-8"
    >
      {/* Upper Status/Strategy Card */}
      <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-r from-amber-950/20 via-[#101112] to-[#0A0A0B] p-6 md:p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-mono text-amber-500 tracking-wider uppercase">Luminax Trust-Chain Orchestrator</span>
            <h1 className="text-3xl font-bold font-sans text-white mt-1">Orquestación de Identidad Soberana y CA-Roots</h1>
            <p className="text-gray-400 text-sm mt-1">
              Plataforma para la gestión segura de certificados, identidad soberana y validación criptográfica en entornos Nativo Luminax.
            </p>
          </div>
          <button 
            onClick={fetchStats}
            className="flex items-center gap-2 self-start md:self-auto px-4 py-2 rounded-lg text-xs font-mono text-amber-500 border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Sincronizar Métricas
          </button>
        </div>
      </div>

      {/* SECCIÓN EXCLUSIVA: PORTAL DE CONTROL GITHUB ENTERPRISE & LUMINAOFSOL ECOSYSTEM */}
      <div className="rounded-2xl border border-purple-500/20 bg-[#121316] p-6 md:p-8 shadow-2xl relative overflow-hidden space-y-6">
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

        {/* Portal Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-white/5 pb-6 relative z-10">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1 px-2.5 py-1 rounded bg-purple-500/10 text-purple-400 text-xs font-mono font-bold border border-purple-500/20">
                <Github className="w-3.5 h-3.5" /> GitHub Enterprise Trial
              </span>
              <span className="flex items-center gap-1 px-2.5 py-1 rounded bg-amber-500/10 text-amber-500 text-xs font-mono font-bold border border-amber-500/20 animate-pulse">
                <Clock className="w-3.5 h-3.5" /> {daysRemaining} Días Restantes
              </span>
              <span className="flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 text-xs font-mono font-bold border border-emerald-500/20">
                <CheckCircle2 className="w-3.5 h-3.5" /> LuminaOfSol Org Activa
              </span>
            </div>
            
            <h2 className="text-2xl font-black text-white tracking-tight font-sans">
              Luminax Trust-Chain Hub
            </h2>
            <p className="text-xs text-gray-400 leading-normal font-sans max-w-2xl text-left">
              <span className="text-amber-500 font-bold">Tagline:</span> Arquitectura de Identidad Soberana y Gestión Segura de CA-Roots bajo paradigma Nativo Luminax.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mt-4 p-4 bg-white/5 rounded-xl border border-white/5 backdrop-blur-sm">
              <div className="flex items-center gap-3 text-gray-300">
                <div className="p-2 bg-amber-500/10 rounded-lg border border-amber-500/20">
                  <Home className="w-4 h-4 text-amber-500" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">Sede Central</p>
                  <p className="text-xs font-bold font-sans">Luminaofsol - Casa Matriz</p>
                </div>
              </div>
              <div className="flex items-center gap-3 text-gray-300 border-t sm:border-t-0 sm:border-l border-white/5 pt-3 sm:pt-0 sm:pl-4">
                <div className="p-2 bg-purple-500/10 rounded-lg border border-purple-500/20">
                  <MapPin className="w-4 h-4 text-purple-500" />
                </div>
                <div>
                  <p className="text-[10px] text-gray-500 font-mono uppercase tracking-widest">Ubicación</p>
                  <a 
                    href="https://maps.app.goo.gl/8X6B8e44og53pc8B7" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-xs font-bold font-sans hover:text-amber-500 transition-colors flex items-center gap-1"
                  >
                    Cl. 16 #15A-147, San Antonio, Soledad
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            {/* Sync Button */}
            <button
              onClick={handleSyncGitHub}
              disabled={isSyncingGH}
              className="flex items-center justify-center gap-2 px-4 py-2.5 bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white text-xs font-mono font-bold rounded-lg transition-all shadow-lg hover:shadow-purple-500/20 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncingGH ? 'animate-spin' : ''}`} />
              {isSyncingGH ? 'Sincronizando Espejo...' : 'Sincronizar con GitHub Enterprise'}
            </button>

            {/* Phantom Wallet Management */}
            <div className="flex flex-col gap-2">
              <button
                onClick={handleConnectWallet}
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-zinc-900 border border-white/5 hover:bg-zinc-800 text-gray-300 text-xs font-mono font-bold rounded-lg transition-all cursor-pointer"
              >
                <Anchor className="w-4 h-4" />
                Agregar Billetera Phantom
              </button>
              {connectedWallets.length > 0 && (
                <select
                  value={activeWalletAddress || ''}
                  onChange={(e) => handleSwitchWallet(e.target.value)}
                  className="bg-zinc-950 border border-white/10 rounded px-2 py-1.5 text-gray-300 text-[10px] focus:outline-none"
                >
                  {connectedWallets.map(addr => (
                    <option key={addr} value={addr}>
                      {addr.substring(0, 8)}...{addr.substring(addr.length - 8)}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
        </div>

        {/* Sync Success Dialog */}
        <AnimatePresence>
          {ghSyncMessage && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-mono flex items-center justify-between gap-4"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{ghSyncMessage}</span>
              </div>
              <button 
                onClick={() => setGhSyncMessage(null)}
                className="text-[10px] hover:underline font-bold uppercase cursor-pointer"
              >
                Cerrar
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Phantom Connected Details Bar bar */}
        {activeWalletAddress && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="p-3 bg-emerald-500/5 border border-emerald-500/15 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono text-emerald-400"
          >
            <div className="flex items-center gap-2 truncate w-full sm:w-auto">
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping" />
              <span className="font-bold text-gray-400">Phantom Address:</span>
              <span className="truncate select-all text-white font-semibold">{activeWalletAddress}</span>
            </div>
            <button
              onClick={handleSignHash}
              className="px-3 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold rounded cursor-pointer transition-colors uppercase"
            >
              Firmar Commit Criptográficamente
            </button>
          </motion.div>
        )}

        {/* Workspace Sub-Tabs Navigation */}
        <div className="flex border-b border-white/5 pb-px gap-2">
          {[
            { id: 'roadmap', label: 'Roadmap & Hitos', count: roadmapSteps.filter(s => s.checked).length + '/5' },
            { id: 'actions', label: 'CI/CD & Mirror Architecture', count: 'Console' },
            { id: 'status', label: 'Ecosistema & Stack Técnico', count: 'Phantom Auth' },
            { id: 'projects', label: 'Proyectos', count: 'Activos' },
            { id: 'models', label: 'Modelos', count: 'Negocio' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTabGH(tab.id as any)}
              className={`px-4 py-2 border-b-2 text-xs font-mono transition-all cursor-pointer font-bold relative ${
                activeTabGH === tab.id 
                  ? 'border-purple-500 text-purple-400' 
                  : 'border-transparent text-gray-400 hover:text-white'
              }`}
            >
              {tab.label}
              <span className="ml-1.5 text-[9px] bg-white/5 text-gray-500 px-1 rounded font-normal font-mono">
                {tab.count}
              </span>
            </button>
          ))}
        </div>

        {/* Tab Content 1: Roadmap & Checklist */}
        {activeTabGH === 'roadmap' && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Roadmap Progress Overview */}
            <div className="bg-black/40 border border-white/5 rounded-xl p-5 space-y-3">
              <div className="flex justify-between items-center text-xs font-mono">
                <span className="text-gray-400 uppercase font-bold">Progreso del Roadmap Técnico:</span>
                <span className="text-purple-400 font-bold">{Math.round((roadmapSteps.filter(s => s.checked).length / 5) * 100)}% Completado</span>
              </div>
              <div className="w-full bg-white/5 rounded-full h-2 relative overflow-hidden">
                <motion.div 
                  className="bg-gradient-to-r from-purple-500 to-amber-500 h-full rounded-full animate-pulse"
                  initial={{ width: 0 }}
                  animate={{ width: `${(roadmapSteps.filter(s => s.checked).length / 5) * 100}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
              <p className="text-[10px] text-gray-500 font-sans leading-normal text-left">
                Modifica los hitos del cronograma interactivo para simular el avance de tu equipo técnico en el desarrollo del ecosistema LuminaOfSol.
              </p>
            </div>

            {/* Checklist items */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {roadmapSteps.map((step) => (
                <div 
                  key={step.id}
                  onClick={() => toggleRoadmapStep(step.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer select-none text-left flex items-start gap-3 ${
                    step.checked 
                      ? 'bg-purple-950/10 border-purple-500/20 hover:border-purple-500/40' 
                      : 'bg-black/30 border-white/5 hover:border-white/10'
                  }`}
                >
                  <div className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center transition-all ${
                    step.checked 
                      ? 'bg-purple-500 border-purple-500 text-white' 
                      : 'border-gray-600 bg-black/40'
                  }`}>
                    {step.checked && <CheckCircle2 className="w-3 h-3 text-black stroke-[3px]" />}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-white font-sans">{step.title}</span>
                      <span className={`text-[9px] px-1.5 py-0.2 rounded font-mono font-bold uppercase ${
                        step.id === 1 || step.id === 4 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/10'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/10'
                      }`}>
                        {step.phase}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-400 leading-normal">{step.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Tab Content 2: CI/CD & Actions Console */}
        {activeTabGH === 'actions' && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6"
          >
            {/* CI/CD Controllers */}
            <div className="lg:col-span-1 space-y-4">
              <div className="bg-black/40 border border-white/5 rounded-xl p-5 space-y-4 text-left">
                <h4 className="text-xs font-mono font-bold text-purple-400 uppercase tracking-wider">Consumo de Recursos GH Actions</h4>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-gray-500">Minutos consumidos:</span>
                    <span className="text-white font-bold">{ghActionMinutes.toLocaleString()} / 50,000 min</span>
                  </div>
                  <div className="w-full bg-white/5 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-purple-500 h-full" style={{ width: `${(ghActionMinutes / 50000) * 100}%` }} />
                  </div>
                </div>

                <div className="space-y-2 pt-2">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-gray-500">Copilot Seats Asignados:</span>
                    <span className="text-white font-bold">{copilotSeats} / 30 Licencias</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setCopilotSeats(prev => Math.min(prev + 1, 30))}
                      className="px-2.5 py-1 bg-white/5 hover:bg-white/10 rounded border border-white/10 text-[10px] font-mono font-bold text-gray-300 cursor-pointer"
                    >
                      + Asignar Licencia
                    </button>
                    <button
                      onClick={() => setCopilotSeats(prev => Math.max(prev - 1, 0))}
                      className="px-2.5 py-1 bg-white/5 hover:bg-white/10 rounded border border-white/10 text-[10px] font-mono font-bold text-gray-300 cursor-pointer"
                    >
                      - Retirar Licencia
                    </button>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/5">
                  <button
                    onClick={triggerBotWorkflow}
                    className="w-full py-2 bg-gradient-to-r from-purple-600 to-amber-600 hover:from-purple-500 hover:to-amber-500 text-white font-bold font-mono text-xs rounded-lg transition-all shadow-md cursor-pointer"
                  >
                    🚀 Disparar Workflow de Bots
                  </button>
                  <span className="block text-[9px] text-gray-500 font-mono mt-1.5 text-center leading-relaxed">
                    Consume 320 minutos y simula la compilación aislada de bots de trading.
                  </span>
                </div>
              </div>

              {/* Mirror Architecture Isolated Sandbox Node */}
              <div className="bg-black/30 border border-white/5 rounded-xl p-5 text-left space-y-3">
                <span className="text-[10px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-2 py-0.5 rounded font-mono font-bold">
                  Mirror Architecture Node
                </span>
                <p className="text-xs text-gray-400 leading-normal">
                  Los bots de trading se ejecutan en **Contenedores Docker Aislados** con balanceo de carga continuo en Kubernetes, mientras que los despliegues de control e inspección se gestionan de manera centralizada en la organización LuminaOfSol de GitHub.
                </p>
                <div className="flex items-center gap-2 text-xs font-mono text-gray-400 pt-1">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
                  <span>Pools de Liquidez: Raydium / DexScreener</span>
                </div>
              </div>
            </div>

            {/* Simulated Live Console Logs */}
            <div className="lg:col-span-2 flex flex-col bg-black rounded-xl border border-white/10 overflow-hidden h-[320px]">
              <div className="bg-zinc-900 px-4 py-2 flex items-center justify-between border-b border-white/5">
                <div className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 bg-purple-500/10 border border-purple-500/30 rounded flex items-center justify-center">
                    <span className="w-1.5 h-1.5 bg-purple-400 rounded-full animate-pulse" />
                  </span>
                  <span className="text-xs font-mono text-gray-300 font-semibold">GitHub Actions Live Runner console</span>
                </div>
                <span className="text-[9px] font-mono text-gray-500 font-bold">Active Node Instance #042</span>
              </div>

              {/* Logs Content */}
              <div className="flex-1 p-4 overflow-y-auto space-y-1.5 font-mono text-xs text-left bg-black text-gray-300 select-text">
                {actionLogs.map((log, idx) => (
                  <div key={idx} className="leading-relaxed">
                    <span className="text-gray-600 mr-2">[{new Date().toLocaleTimeString()}]</span>
                    <span className={log.startsWith('✔') ? 'text-green-400' : log.startsWith('❌') ? 'text-rose-400' : log.startsWith('💬') ? 'text-amber-400' : 'text-gray-300'}>
                      {log}
                    </span>
                  </div>
                ))}
              </div>

              {/* Inject Custom Signal */}
              <form onSubmit={handleAddCustomLog} className="bg-zinc-900 border-t border-white/5 p-2 flex gap-2">
                <input
                  type="text"
                  placeholder="Enviar señal manual al runner (ej: sync_wallet)..."
                  value={newLogInput}
                  onChange={(e) => setNewLogInput(e.target.value)}
                  className="flex-1 bg-black border border-white/10 rounded px-3 py-1.5 text-xs text-white font-mono focus:outline-none focus:border-purple-500"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-purple-600 hover:bg-purple-500 text-white font-bold font-mono text-xs rounded transition-colors cursor-pointer"
                >
                  Enviar Señal
                </button>
              </form>
            </div>
          </motion.div>
        )}

        {/* Tab Content 3: Architecture Stack Specs */}
        {activeTabGH === 'status' && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 text-left"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {[
                { 
                  layer: "Frontend & UI", 
                  tech: "Next.js 14", 
                  desc: "Interfases ultra-fluidas con Tailwind CSS y Framer Motion.",
                  status: "Sincronizado" 
                },
                { 
                  layer: "Backend & Logic", 
                  tech: "Node.js + NestJS", 
                  desc: "Manejo de Webhooks de Solana orientados a eventos asíncronos.",
                  status: "Sincronizado" 
                },
                { 
                  layer: "Persistent DB", 
                  tech: "Supabase + PostgreSQL", 
                  desc: "Prisma ORM para la auditoría de balances de tesorería y facturación.",
                  status: "Configurado" 
                },
                { 
                  layer: "Sovereign Auth", 
                  tech: "NextAuth & Phantom SDK", 
                  desc: "Acceso criptográfico sin contraseñas basado en billeteras de Solana.",
                  status: "Configurado" 
                },
                { 
                  layer: "Cloud Delivery", 
                  tech: "Actions & Vercel Enterprise", 
                  desc: "Despliegue robusto continuo bajo políticas estrictas de seguridad.",
                  status: "Sincronizado" 
                }
              ].map((layer, idx) => (
                <div key={idx} className="bg-black/30 border border-white/5 p-4 rounded-xl flex flex-col justify-between space-y-3 hover:border-purple-500/20 transition-all">
                  <div className="space-y-1">
                    <span className="text-[9px] text-purple-400 font-mono font-bold uppercase block">{layer.layer}</span>
                    <h5 className="text-xs font-black text-white font-sans">{layer.tech}</h5>
                    <p className="text-[10px] text-gray-400 leading-relaxed">{layer.desc}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-white/5">
                    <span className="text-[9px] font-mono text-gray-500 font-semibold">Estado:</span>
                    <span className="text-[9px] font-mono text-green-400 font-bold bg-green-500/10 px-1.5 py-0.2 rounded border border-green-500/20">
                      {layer.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-zinc-950/40 border border-white/5 rounded-xl space-y-2">
                <h4 className="text-xs font-mono font-bold text-amber-500 uppercase flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" /> Políticas de Repositorio & Gobernanza
                </h4>
                <p className="text-[11px] text-gray-400 leading-relaxed font-sans">
                  La organización LuminaOfSol en GitHub Enterprise exige la aprobación de firmas criptográficas para todos los commits de producción. Los secretos de Solana (API keys para Raydium y DexScreener) están cifrados bajo políticas de hardware HSM locales y no se exponen al navegador cliente.
                </p>
              </div>

              <div className="p-4 bg-zinc-950/40 border border-white/5 rounded-xl space-y-2">
                <h4 className="text-xs font-mono font-bold text-amber-500 uppercase flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5" /> Cumplimiento Fiscal & Facturación
                </h4>
                <p className="text-[11px] text-gray-400 leading-relaxed font-sans">
                  Integración robusta de facturación electrónica con firmas digitales, garantizando total transparencia tributaria y reportes automáticos de tesorería descentralizada directamente enlazados al ledger de auditoría local.
                </p>
              </div>
            </div>
          </motion.div>
        )}

        {activeTabGH === 'projects' && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Projects />
          </motion.div>
        )}

        {activeTabGH === 'models' && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <Models />
          </motion.div>
        )}

        {/* GOOGLE BUSINESS INTEGRATION: SEDE FUNDACIONAL */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-2xl border border-white/10 bg-[#121316] overflow-hidden shadow-2xl"
        >
          <div className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 p-6 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-white/10 rounded-xl">
                <Search className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white font-sans">Google Business Profile</h3>
                <p className="text-xs text-gray-400 font-mono uppercase tracking-widest">Sede Fundacional & Operativa</p>
              </div>
            </div>
          </div>
          
          <div className="p-8 grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="space-y-8">
              <div className="space-y-2">
                <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Home className="w-4 h-4 text-amber-500" /> Luminaofsol HQ
                </h4>
                <p className="text-gray-400 text-sm leading-relaxed">
                  Conocida cariñosamente como la <span className="text-amber-500/80 italic">"Casa de la Información"</span>, nuestra sede en Soledad es el núcleo donde converge la orquestación cuántica y la identidad soberana.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5 space-y-3">
                  <div className="flex items-center gap-2 text-blue-400">
                    <MapPin className="w-4 h-4" />
                    <span className="text-[10px] font-mono font-bold uppercase">Dirección Física</span>
                  </div>
                  <p className="text-xs text-gray-300 font-sans leading-relaxed">
                    Cl. 16 #15A-147, San Antonio<br />
                    Soledad, Atlántico, Colombia
                  </p>
                  <a 
                    href="https://maps.app.goo.gl/8X6B8e44og53pc8B7"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-[10px] font-bold text-blue-400 hover:text-blue-300 transition-colors"
                  >
                    Ver en Google Maps <ExternalLink className="w-3 h-3" />
                  </a>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5 space-y-3">
                  <div className="flex items-center gap-2 text-purple-400">
                    <Clock className="w-4 h-4" />
                    <span className="text-[10px] font-mono font-bold uppercase">Horario de Sincronización</span>
                  </div>
                  <ul className="text-xs text-gray-300 space-y-1 font-sans">
                    <li className="flex justify-between"><span>Lun - Vie:</span> <span>08:00 - 18:00</span></li>
                    <li className="flex justify-between"><span>Sábados:</span> <span>09:00 - 13:00</span></li>
                    <li className="flex justify-between text-amber-500/60 italic"><span>Remoto:</span> <span>24/7 Quantum Ledger</span></li>
                  </ul>
                </div>
              </div>
            </div>

            <div className="relative rounded-2xl overflow-hidden border border-white/10 group h-[300px] lg:h-auto">
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10" />
              <img 
                src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=1000" 
                alt="Headquarters Architecture"
                className="w-full h-full object-cover grayscale opacity-40 group-hover:grayscale-0 group-hover:opacity-100 transition-all duration-700"
              />
              <div className="absolute bottom-6 left-6 z-20">
                <p className="text-xs font-mono font-bold text-white uppercase tracking-widest drop-shadow-lg">Nativo Luminax — Sede San Antonio</p>
                <p className="text-[10px] text-gray-400 drop-shadow-lg">Coordenadas de Alta Integridad</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {loading && !dbStatus ? (
        <div className="flex flex-col items-center justify-center p-20 space-y-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-500"></div>
          <p className="text-xs font-mono text-gray-500">Recuperando registros e integridad del ledger local...</p>
        </div>
      ) : (
        <>
          {/* Main Grid: DB Health & Tables Info */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Database Engine Health Panel */}
            <div className="lg:col-span-1 bg-[#111215] border border-white/5 rounded-2xl p-6 shadow-lg flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-amber-500/10 rounded-lg border border-amber-500/20">
                    <DbIcon className="w-5 h-5 text-amber-500" />
                  </div>
                  <div>
                    <h2 className="text-lg font-bold text-white font-sans">Base de Datos Local</h2>
                    <p className="text-xs text-gray-400 font-mono">sqlite3: /lumina_ledger.db</p>
                  </div>
                </div>

                <div className="space-y-4 mt-6">
                  {/* File status */}
                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-xs text-gray-400 font-sans flex items-center gap-1.5">
                      <HardDrive className="w-3.5 h-3.5 text-gray-500" /> Tamaño en disco:
                    </span>
                    <span className="text-sm font-mono text-white font-semibold">
                      {dbStatus ? formatKB(dbStatus.fileSize) : 'N/A'}
                    </span>
                  </div>

                  {/* WAL mode indicator */}
                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-xs text-gray-400 font-sans flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-500" /> Journaling:
                    </span>
                    <span className={`text-xs font-mono px-2 py-0.5 rounded ${dbStatus?.journalMode === 'wal' ? 'bg-green-500/10 text-green-400 border border-green-500/20' : 'bg-yellow-500/10 text-yellow-500'}`}>
                      {dbStatus ? dbStatus.journalMode.toUpperCase() : 'N/A'}
                    </span>
                  </div>

                  {/* Sync Pragma indicator */}
                  <div className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-xs text-gray-400 font-sans flex items-center gap-1.5">
                      <Cpu className="w-3.5 h-3.5 text-gray-500" /> Sincronización:
                    </span>
                    <span className="text-xs font-mono text-gray-300">
                      PRAGMA = {dbStatus ? dbStatus.synchronous : 'N/A'}
                    </span>
                  </div>

                  {/* Integrity Check indicator */}
                  <div className="flex justify-between items-center py-2">
                    <span className="text-xs text-gray-400 font-sans flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5 text-green-500" /> Prueba de integridad:
                    </span>
                    <span className="text-xs font-mono text-green-400 bg-green-500/10 px-2 py-0.5 rounded border border-green-500/10">
                      {dbStatus ? dbStatus.integrity : 'N/A'}
                    </span>
                  </div>
                </div>

                {optResult && (
                  <div className="mt-4 p-3 bg-amber-500/10 border border-amber-500/20 rounded-lg text-xs text-amber-400 font-mono leading-relaxed">
                    {optResult}
                  </div>
                )}
              </div>

              <div className="mt-6 pt-4 border-t border-white/5">
                <button
                  type="button"
                  disabled={optimizing}
                  onClick={handleOptimizeDB}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-mono tracking-wide text-black bg-amber-500 hover:bg-amber-400 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-bold cursor-pointer"
                >
                  <Cpu className="w-4 h-4" />
                  {optimizing ? 'Compactando SQL...' : 'Optimizar Base de Datos (WAL & Indices)'}
                </button>
              </div>
            </div>

            {/* Local Databases & Counter Metrology */}
            <div className="lg:col-span-2 bg-[#111215] border border-white/5 rounded-2xl p-6 shadow-lg">
              <h2 className="text-lg font-bold text-white mb-2 font-sans flex items-center gap-2">
                <Binary className="w-5 h-5 text-amber-500" />
                Métricas de Tablas Relacionales (Metrología SQL)
              </h2>
              <p className="text-xs text-gray-400 mb-6 font-mono">
                Registros reales detectados para la interoperabilidad de LuminaX en Android y Windows.
              </p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  { name: 'Quantum Ledger', key: 'ledger', icon: Anchor, desc: 'Bloques de auditoría temporal' },
                  { name: 'Billeteras', key: 'wallets', icon: DbIcon, desc: 'DIDs, saldos y NITs vinculados' },
                  { name: 'Identidades', key: 'identities', icon: User, desc: 'Llaves públicas cifradas' },
                  { name: 'Credenciales', key: 'credentials', icon: ShieldCheck, desc: 'VCs de verificación industrial' },
                  { name: 'Cuentas Activas', key: 'active_accounts', icon: GitBranch, desc: 'Repositorios y credenciales directas' },
                  { name: 'Contabilidad DIAN', key: 'accounting_entries', icon: HardDrive, desc: 'Flujos fiscales de caja Reynax' },
                  { name: 'Componentes Aduana', key: 'customs_registrations', icon: Cpu, desc: 'Chips y hardware Sentinel' },
                  { name: 'Proyectos de Software', key: 'software_projects', icon: FolderGit2, desc: 'Clasificación de propiedad intelectual' },
                ].map((item) => {
                  const count = dbStatus?.counts ? (dbStatus.counts as any)[item.key] : 0;
                  return (
                    <div 
                      key={item.key} 
                      className="bg-black/40 border border-white/5 p-4 rounded-xl flex flex-col justify-between hover:border-amber-500/20 transition-all"
                    >
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-xs font-mono font-bold text-gray-400">{item.name}</span>
                        <item.icon className="w-4 h-4 text-amber-500" />
                      </div>
                      <div className="mt-3">
                        <span className="text-2xl font-mono font-bold text-white">{count}</span>
                        <p className="text-[10px] text-gray-500 font-sans mt-0.5 leading-snug">{item.desc}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Index details */}
              <div className="mt-6 bg-black/30 border border-white/5 rounded-xl p-4">
                <h3 className="text-xs font-mono font-bold text-amber-400 mb-2 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5" /> Estado de Indices de Alto Rendimiento
                </h3>
                <p className="text-[11px] text-gray-400 leading-relaxed font-sans">
                  Para potenciar la velocidad de su motor de inferencia local en trading, se han establecido índices B-Tree automáticos sobre las siguientes llaves foráneas:
                  <span className="text-amber-500 font-mono ml-1">ledger.type, ledger.hash, accounting_entries.status, software_projects.status</span>.
                </p>
              </div>
            </div>

          </div>

          {/* Software Project Governance Section */}
          <div className="bg-[#111215] border border-white/5 rounded-2xl p-6 shadow-lg">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 pb-4 border-b border-white/5">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <FolderGit2 className="w-5 h-5 text-amber-500" />
                  Portafolio y Gobernanza de Software (Local & Cloud Assets)
                </h2>
                <p className="text-xs text-gray-400 mt-1">
                  Repositorios reales creados bajo la titularidad de Luminaofsol y Reynax IA, auditados mediante firma criptográfica.
                </p>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="relative">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    placeholder="Filtrar software..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-9 pr-4 py-2 w-48 rounded-lg text-xs bg-black border border-white/5 text-gray-300 focus:outline-none focus:border-amber-500/40 transition-all font-mono"
                  />
                </div>

                <button
                  onClick={() => setShowAddForm(!showAddForm)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-amber-500/10 border border-amber-500/30 text-amber-500 hover:bg-amber-500/20 text-xs font-mono rounded-lg transition-all cursor-pointer font-semibold"
                >
                  <PlusCircle className="w-4 h-4" />
                  {showAddForm ? 'Cerrar Registro' : 'Registrar Software'}
                </button>
              </div>
            </div>

            {/* Animation and adding form */}
            <AnimatePresence>
              {showAddForm && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden mb-6"
                >
                  <form onSubmit={handleAddProject} className="bg-black/40 border border-white/5 rounded-xl p-6 space-y-4">
                    <h3 className="text-sm font-bold text-amber-500 font-mono mb-2">Registrar Nuevo Software & Anidar en Quantum Ledger</h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-[11px] font-mono text-gray-400 mb-1">ID Único de Software *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. SOL_SVM_FFI_BRIDGE"
                          value={newProjId}
                          onChange={(e) => setNewProjId(e.target.value.toUpperCase().replace(/\s+/g, '_'))}
                          className="w-full text-xs bg-black border border-white/10 rounded px-3 py-2 text-white focus:outline-none focus:border-amber-500 font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-gray-400 mb-1">Nombre Comercial del Software *</label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Solana SVM Native C++ Bridge"
                          value={newProjName}
                          onChange={(e) => setNewProjName(e.target.value)}
                          className="w-full text-xs bg-black border border-white/10 rounded px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-gray-400 mb-1">Repositorio GitHub / Azure *</label>
                        <input
                          type="text"
                          required
                          placeholder="github.com/luminaofsol/svm-ffi"
                          value={newProjRepo}
                          onChange={(e) => setNewProjRepo(e.target.value)}
                          className="w-full text-xs bg-black border border-white/10 rounded px-3 py-2 text-white focus:outline-none focus:border-amber-500 font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-gray-400 mb-1">Categoría Técnica</label>
                        <select
                          value={newProjCategory}
                          onChange={(e) => setNewProjCategory(e.target.value)}
                          className="w-full text-xs bg-black border border-white/10 rounded px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                        >
                          <option value="LuminaX Oracle Layer">LuminaX Oracle Layer</option>
                          <option value="Geoprocessing & Earth Systems">Geoprocessing & Earth Systems</option>
                          <option value="DEX Trading & Arbitrage Machine">DEX Trading & Arbitrage Machine</option>
                          <option value="C++ Native Hardware Bridges">C++ Native Hardware Bridges</option>
                          <option value="Neural BioLLM Synaptic Nodes">Neural BioLLM Synaptic Nodes</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-gray-400 mb-1">Versión Actual</label>
                        <input
                          type="text"
                          value={newProjVer}
                          onChange={(e) => setNewProjVer(e.target.value)}
                          className="w-full text-xs bg-black border border-white/10 rounded px-3 py-2 text-white focus:outline-none focus:border-amber-500 font-mono"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-gray-400 mb-1">Estado de la Patente/Release</label>
                        <select
                          value={newProjStatus}
                          onChange={(e) => setNewProjStatus(e.target.value)}
                          className="w-full text-xs bg-black border border-white/10 rounded px-3 py-2 text-white focus:outline-none focus:border-amber-500 font-mono"
                        >
                          <option value="DEVELOPMENT">DEVELOPMENT</option>
                          <option value="BETA">BETA</option>
                          <option value="RELEASED">RELEASED (Producción)</option>
                          <option value="AUDITED">AUDITED (Verificado)</option>
                          <option value="ACTIVE">ACTIVE (En Operación)</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-gray-400 mb-1">Descripción Breve de sus Funciones de Hardware/Software</label>
                      <textarea
                        rows={2}
                        placeholder="Define el firmware, endpoints de Vertex AI, soporte nativo x64, o capas FFI..."
                        value={newProjDesc}
                        onChange={(e) => setNewProjDesc(e.target.value)}
                        className="w-full text-xs bg-black border border-white/10 rounded px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                      />
                    </div>

                    {registeredSuccess && (
                      <div className="p-3 bg-green-500/10 border border-green-500/20 text-green-400 rounded-lg text-xs font-mono flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 flex-shrink-0" />
                        {registeredSuccess}
                      </div>
                    )}

                    <div className="flex justify-end gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddForm(false)}
                        className="px-4 py-2 border border-white/5 hover:bg-white/5 text-xs font-mono rounded text-gray-400 cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="submit"
                        disabled={registering}
                        className="px-4 py-2 bg-amber-500 text-black font-semibold text-xs font-mono rounded hover:bg-amber-400 transition-all cursor-pointer flex items-center gap-1.5"
                      >
                        {registering ? 'Procesando Hash...' : 'Anclar y Firmar Proyecto'}
                      </button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Projects List Render */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredProjects.length === 0 ? (
                <div className="col-span-2 text-center p-12 bg-black/20 border border-white/5 rounded-xl text-gray-400 text-xs font-mono">
                  No se encontraron herramientas registradas bajo ese término de búsqueda.
                </div>
              ) : (
                filteredProjects.map((proj) => (
                  <div 
                    key={proj.id}
                    className="bg-black/30 border border-white/5 hover:border-amber-500/30 p-5 rounded-xl flex flex-col justify-between space-y-4 hover:shadow-md transition-all"
                  >
                    <div>
                      {/* Badge status */}
                      <div className="flex justify-between items-start">
                        <span className="text-[10px] font-mono tracking-wider font-bold bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded border border-amber-500/20">
                          {proj.category}
                        </span>
                        
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-mono text-gray-500 font-semibold">{proj.version}</span>
                          <span className={`w-2 h-2 rounded-full ${
                            proj.status === 'RELEASED' || proj.status === 'ACTIVE'
                              ? 'bg-green-500 animate-pulse'
                              : proj.status === 'AUDITED'
                              ? 'bg-blue-400'
                              : 'bg-yellow-500'
                          }`} />
                          <span className="text-[10px] font-mono text-gray-400 uppercase font-semibold">{proj.status}</span>
                        </div>
                      </div>

                      <h3 className="text-base font-bold text-white mt-3 font-sans">{proj.name}</h3>
                      
                      <div className="flex items-center gap-1 mt-1 text-xs text-gray-500 font-mono">
                        <GitBranch className="w-3 h-3" />
                        <span>{proj.repository}</span>
                      </div>

                      <p className="text-xs text-gray-400 mt-3 font-normal leading-relaxed">
                        {proj.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-white/5 flex flex-col space-y-2">
                      <div className="flex justify-between items-center text-[10px] font-mono text-gray-500">
                        <span className="flex items-center gap-1"><User className="w-3 h-3 text-amber-500/70" /> Jhoana Cabana — C.C. 1042422227</span>
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {proj.release_date.split(' ')[0]}</span>
                      </div>

                      {proj.ledger_hash && (
                        <div className="bg-black border border-white/5 rounded p-2 flex items-center justify-between mt-2">
                          <div className="flex items-center gap-1.5 overflow-hidden">
                            <Anchor className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                            <span className="text-[10px] text-gray-500 font-mono">Ledger Node Anchor:</span>
                            <span className="text-[10px] text-amber-500/80 font-mono truncate max-w-xs">{proj.ledger_hash}</span>
                          </div>
                          <span className="text-[8px] bg-green-500/10 text-green-400 px-1.5 py-0.5 rounded border border-green-500/20 uppercase font-mono font-bold flex-shrink-0">
                            Validado 100%
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
};
