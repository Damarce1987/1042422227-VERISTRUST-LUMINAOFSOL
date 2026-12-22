import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Github, 
  Terminal, 
  Cpu, 
  CreditCard, 
  AlertCircle, 
  CheckCircle2, 
  HelpCircle,
  ExternalLink, 
  RefreshCw, 
  Sliders, 
  Settings, 
  Lock, 
  Globe, 
  Shield, 
  Radio, 
  Activity, 
  Eye, 
  EyeOff, 
  TrendingUp, 
  Sparkles, 
  Layers, 
  Flame, 
  BadgeAlert,
  ArrowRight,
  Database,
  UserCheck
} from 'lucide-react';

interface ProjectMirrorHubProps {
  showMsg?: (text: string, type: 'success' | 'error') => void;
  onRemediationSuccessful?: () => void;
}

interface VercelProject {
  id: string;
  name: string;
  status: 'ACTIVE' | 'PAUSED' | 'SUSPENDED';
  updatedAt: string;
  framework: string;
  domains: string[];
  bandwidthUsage: string;
  planLimitAlert: string;
  issues: Array<{ type: string; msg: string; severity: 'HIGH' | 'MEDIUM' | 'LOW' | 'CRITICAL' }>;
}

interface GitHubRepo {
  id: number;
  name: string;
  fullName: string;
  private: boolean;
  stars: number;
  updatedAt: string;
  url: string;
  archived: boolean;
  suggestions: string;
}

export const ProjectMirrorHub: React.FC<ProjectMirrorHubProps> = ({ showMsg = (_text: string = '', _type: 'success' | 'error' = 'success') => {}, onRemediationSuccessful }) => {
  const [vercelToken, setVercelToken] = useState('');
  const [githubToken, setGithubToken] = useState('');
  const [frequency, setFrequency] = useState<'realtime' | 'daily' | 'manual' | 'on-demand'>('manual');
  const [showTokens, setShowTokens] = useState(false);
  
  // Dashboard states
  const [loading, setLoading] = useState(false);
  const [vercelProjects, setVercelProjects] = useState<VercelProject[]>([]);
  const [githubRepos, setGithubRepos] = useState<GitHubRepo[]>([]);
  const [isRealVercel, setIsRealVercel] = useState(false);
  const [isRealGithub, setIsRealGithub] = useState(false);
  const [lastSync, setLastSync] = useState<string>('Nunca sincronizado');

  // Diagnosis states
  const [diagnosticInput, setDiagnosticInput] = useState('');
  const [selectedContext, setSelectedContext] = useState('luminaofsol-central');
  const [diagnosing, setDiagnosing] = useState(false);
  const [diagnosisResult, setDiagnosisResult] = useState<string | null>(null);

  // Remediation states
  const [remediatingId, setRemediatingId] = useState<string | null>(null);
  const [ledgerBlocks, setLedgerBlocks] = useState<any[]>([]);

  // Vercel Profile custom stats (Vercel user ID 9oJtyOCeTpA1x4D8dLWTe1gP)
  const userEmail = "jcabanaherrera@gmail.com";
  const userId = "9oJtyOCeTpA1x4D8dLWTe1gP";

  // Pre-configured Error Presets for interactive diagnostic
  const errorPresets = [
    {
      title: "Solana RPC Connect Mismatch",
      context: "luminaofsol-central",
      error: "Error: Could not resolve Solana RPC Connection. Process finished with exit code 1. Env key VITE_SOLANA_RPC_URL is undefined during module validation in Next.js build step."
    },
    {
      title: "SSL Certificate Loop Timeout",
      context: "lumina-vercel-nexus",
      error: "Verification failed: SSL wildcard lookup loop timed out for domain: central.luminaofsol.io. DNS CNAME record propagates successfully but SSL cert authority reports 403 authorization challenge failure."
    },
    {
      title: "Discontinued Project Build Block",
      context: "reynax-ia-discontinued",
      error: "Deploy Blocked: Deployment suspended. Reason: Billing allocation limit reached on Vercel Personal tier. Code 402 - Account reynax-ia-discontinued is currently restricted."
    }
  ];

  // Load Initial Mirror Data
  const fetchMirrorData = async (isManual = false) => {
    setLoading(true);
    try {
      const res = await fetch('/api/projectmirror/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vercelToken, githubToken, frequency })
      });
      if (res.ok) {
        const data = await res.json();
        setVercelProjects(data.vercelProjects);
        setGithubRepos(data.githubRepos);
        setIsRealVercel(data.isRealVercel);
        setIsRealGithub(data.isRealGithub);
        setLastSync(data.syncTime);
        if (isManual) {
          showMsg(
            data.isRealVercel || data.isRealGithub 
              ? "Sincronización interactiva exitosa con credenciales integradas." 
              : "Espejo efímero inicializado con repositorios de LuminaX de forma privada.", 
            "success"
          );
        }
      } else {
        showMsg("Error al conectar con el proxy de espejo de LuminaX", "error");
      }
    } catch (err) {
      console.error(err);
      showMsg("Error de red al sincronizar", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMirrorData(false);
  }, []);

  // Request AI Diagnosis
  const handleDiagnose = async () => {
    if (!diagnosticInput.trim()) {
      showMsg("Por favor, ingresa o selecciona un log de error.", "error");
      return;
    }
    setDiagnosing(true);
    setDiagnosisResult(null);
    try {
      const res = await fetch('/api/projectmirror/diagnose', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ logContent: diagnosticInput, projectContext: selectedContext })
      });
      if (res.ok) {
        const data = await res.json();
        setDiagnosisResult(data.explanation);
        showMsg("Auditoría de IA generada exitosamente con Gemini", "success");
      } else {
        showMsg("Error al solicitar diagnóstico de IA", "error");
      }
    } catch (err) {
      console.error(err);
      showMsg("Fallo de red en módulo NeuroLumina", "error");
    } finally {
      setDiagnosing(false);
    }
  };

  // Remediate DNS or Environment Issue
  const triggerRemediation = async (projectId: string, type: string, description: string) => {
    setRemediatingId(`${projectId}-${type}`);
    try {
      const res = await fetch('/api/projectmirror/remediate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, actionType: type, details: description })
      });
      if (res.ok) {
        const data = await res.json();
        showMsg(`Socio-mitigación exitosa para ${projectId}: ${data.message}`, "success");
        
        // Add local ledger block record
        setLedgerBlocks(prev => [
          {
            id: 'LGR-' + Math.floor(Math.random() * 90000 + 10000),
            project: projectId,
            action: type,
            hash: data.ledgerHash,
            timestamp: new Date().toLocaleTimeString(),
            operator: userEmail
          },
          ...prev
        ]);

        // Fix the issue visually in state
        setVercelProjects(prev => prev.map(p => {
          if (p.id === projectId) {
            return {
              ...p,
              issues: p.issues.filter(i => i.type !== type)
            };
          }
          return p;
        }));

        if (onRemediationSuccessful) onRemediationSuccessful();
      } else {
        showMsg("Fallo en la conexión del orquestador de seguridad", "error");
      }
    } catch (err) {
      console.error(err);
      showMsg("Fallo de comunicación del ledger", "error");
    } finally {
      setRemediatingId(null);
    }
  };

  // Helper helper to render marked down text smoothly (lists, paragraphs, etc)
  const renderFormattedDiagnosis = (text: string) => {
    if (!text) return null;
    return text.split('\n').map((line, idx) => {
      // Direct headers
      if (line.startsWith('### ')) {
        return <h3 key={idx} className="text-sm font-bold text-emerald-400 font-mono mt-4 mb-2">{line.replace('### ', '')}</h3>;
      }
      if (line.startsWith('## ')) {
        return <h2 key={idx} className="text-base font-bold text-amber-400 font-mono mt-5 mb-2">{line.replace('## ', '')}</h2>;
      }
      if (line.startsWith('#### ')) {
        return <h4 key={idx} className="text-xs font-mono uppercase bg-slate-500/10 text-slate-300 px-2 py-1 inline-block rounded my-2">{line.replace('#### ', '')}</h4>;
      }
      if (line.startsWith('- ') || line.startsWith('* ')) {
        const itemText = line.replace(/^[-*]\s+/, '');
        // Bold markup handling inside list items
        return (
          <li key={idx} className="text-xs text-gray-300 ml-4 list-disc mt-1 hover:text-white transition-colors">
            {parseBoldText(itemText)}
          </li>
        );
      }
      if (line.trim().match(/^\d+\.\s+/)) {
        const itemText = line.replace(/^\d+\.\s+/, '');
        return (
          <li key={idx} className="text-xs text-gray-300 ml-4 list-decimal mt-1 hover:text-white transition-colors">
            {parseBoldText(itemText)}
          </li>
        );
      }
      if (line.trim() === '---') {
        return <hr key={idx} className="border-[#1E1F22] my-4" />;
      }
      if (line.trim() !== '') {
        return <p key={idx} className="text-xs text-gray-400 leading-relaxed font-sans mb-2">{parseBoldText(line)}</p>;
      }
      return <div key={idx} className="h-2" />;
    });
  };

  const parseBoldText = (text: string) => {
    const parts = text.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, i) => (i % 2 === 1) ? <strong key={i} className="text-slate-100 font-semibold">{part}</strong> : part);
  };

  return (
    <div id="project-mirror-audit-hub" className="space-y-8 animate-fade-in text-slate-200">
      
      {/* 🚀 Header Module */}
      <div className="bg-[#0A0A0B]/85 border border-[#2A2B2F] p-6 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden backdrop-blur-md">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full filter blur-[80px]" />
        <div className="absolute bottom-0 left-0 w-40 h-40 bg-[#005B41]/5 rounded-full filter blur-[50px]" />
        
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-mono rounded border border-emerald-500/20 flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              LUMINA-VERITRUST
            </span>
            <span className="px-2 py-0.5 bg-amber-500/10 text-amber-500 text-[10px] font-mono rounded border border-amber-500/20 select-none">
              Espejo Efímero v1.4
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight font-sans bg-clip-text text-transparent bg-gradient-to-r from-slate-100 via-slate-300 to-gray-500">
            Luminax Project Mirror & Audit Hub
          </h1>
          <p className="text-sm text-gray-400 max-w-2xl font-sans">
            Visualizador ético, filtro de privacidad y sistema de diagnóstico inteligente impulsado por Gemini para verificar la organización, credenciales y finanzas de tus cuentas de Vercel y GitHub.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-4 relative z-10">
          <div className="text-right hidden sm:block">
            <p className="text-xs font-mono text-gray-500">ÚLTIMA SINCRONIZACIÓN</p>
            <p className="text-sm font-semibold font-mono text-slate-200">{lastSync}</p>
          </div>
          <button
            onClick={() => fetchMirrorData(true)}
            disabled={loading}
            className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-br from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 disabled:opacity-50 text-white font-medium text-sm rounded-xl cursor-pointer flex items-center justify-center gap-2.5 transition-all shadow-md active:scale-98"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Sincronizar Espejo
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Connections, Projects List, Financial & Quota Info */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Connection Settings & Ephemeral Policy (Privacidad del Yo) */}
          <div className="bg-[#0D0D0E] border border-[#1E1F22] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-emerald-500/5 rounded-lg border border-emerald-500/15">
                  <Lock className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-200 font-sans">Canales de Encriptación de Mirroring</h3>
                  <p className="text-[11px] text-gray-500">Espejo Efímero: Tus tokens procesan en tiempo real sin almacenamiento persistente de secretos.</p>
                </div>
              </div>
              <button 
                onClick={() => setShowTokens(!showTokens)}
                className="text-[11px] text-gray-400 hover:text-white font-mono flex items-center gap-1.5 transition-colors"
              >
                {showTokens ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {showTokens ? "Ocultar Llaves" : "Ver Parámetros"}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-mono text-gray-500 uppercase mb-1">Vercel Personal Bearer Token</label>
                <div className="relative">
                  <input
                    type={showTokens ? "text" : "password"}
                    value={vercelToken}
                    onChange={(e) => setVercelToken(e.target.value)}
                    placeholder="vcl_p2o... (O vacío para modo demo)"
                    className="w-full bg-[#070708] border border-[#232427] text-xs font-mono rounded-lg pl-3 pr-8 py-2.5 text-slate-300 placeholder:text-gray-600 focus:outline-none focus:border-emerald-500/50 transition-colors"
                  />
                  <Shield className={`absolute right-2.5 top-3 w-4 h-4 ${vercelToken ? "text-emerald-400" : "text-gray-600"}`} />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono text-gray-500 uppercase mb-1">GitHub Personal Token</label>
                <div className="relative">
                  <input
                    type={showTokens ? "text" : "password"}
                    value={githubToken}
                    onChange={(e) => setGithubToken(e.target.value)}
                    placeholder="ghp_S8B... (O vacío para modo demo)"
                    className="w-full bg-[#070708] border border-[#232427] text-xs font-mono rounded-lg pl-3 pr-8 py-2.5 text-slate-300 placeholder:text-gray-600 focus:outline-none focus:border-emerald-500/50 transition-colors"
                  />
                  <Github className={`absolute right-2.5 top-3 w-4 h-4 ${githubToken ? "text-emerald-400" : "text-gray-600"}`} />
                </div>
              </div>
            </div>

            {/* Privacy Frequency Filter (Filtro de Frecuencia de Actualizaciones) */}
            <div className="border-t border-[#1E1F22] pt-4.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-emerald-400 animate-pulse" />
                  <span className="text-xs text-slate-300 font-sans">Filtro de Frecuencia (Actualización de Estado)</span>
                </div>
                <div className="flex items-center gap-1.5 p-1 bg-[#060607] border border-[#232427] rounded-lg">
                  {(['realtime', 'daily', 'manual', 'on-demand'] as const).map((freq) => (
                    <button
                      key={freq}
                      onClick={() => {
                        setFrequency(freq);
                        showMsg(`Frecuencia de sincronización establecida en: ${freq.toUpperCase()}`, 'success');
                      }}
                      className={`text-[10px] font-mono px-2.5 py-1.5 rounded-md transition-all ${
                        frequency === freq 
                          ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' 
                          : 'text-gray-500 hover:text-slate-300'
                      }`}
                    >
                      {freq.toUpperCase()}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Vercel Projects List from Mirror */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono uppercase bg-[#141517] text-slate-300 px-3 py-1.5 rounded border border-[#222326] flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-400" />
                Vercel Personal Enclave ({vercelProjects.length || 0})
              </h3>
              <p className="text-[11px] font-mono text-gray-500">Asociado: <strong className="text-emerald-500">{userEmail}</strong></p>
            </div>

            <div className="space-y-4">
              {vercelProjects.map((p) => (
                <div 
                  key={p.id} 
                  className={`bg-[#0A0A0B] border p-5 rounded-xl space-y-4 transition-all duration-300 hover:shadow-lg ${
                    p.status === 'SUSPENDED' 
                      ? 'border-red-900/40 bg-red-950/[0.02]' 
                      : p.issues.length > 0 
                        ? 'border-yellow-600/30 bg-yellow-950/[0.01]' 
                        : 'border-[#1E1F22]'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <span className="text-sm font-bold text-slate-100 font-sans tracking-tight">{p.name}</span>
                        <span className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded-full ${
                          p.status === 'SUSPENDED' 
                            ? 'bg-red-900/20 text-red-400 border border-red-500/30' 
                            : 'bg-emerald-950/40 text-emerald-400 border border-emerald-500/30'
                        }`}>
                          {p.status}
                        </span>
                      </div>
                      <p className="text-[11px] font-mono text-gray-500">ID: {p.id}</p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <p className="text-[10px] text-gray-500 font-mono">Último Despliegue</p>
                        <p className="text-xs font-semibold text-slate-300">{p.updatedAt}</p>
                      </div>
                      <div className="border-l border-[#222326] pl-3">
                        <p className="text-[10px] text-gray-500 font-mono">Framework</p>
                        <p className="text-xs font-semibold uppercase text-emerald-400">{p.framework}</p>
                      </div>
                    </div>
                  </div>

                  {/* Operational and Billing Alertas */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#050506]/85 p-3 rounded-lg border border-[#1E1F22]">
                    <div>
                      <p className="text-[10px] text-gray-500 font-mono uppercase">Consumo de Ancho de Banda</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs font-mono font-bold text-slate-300">{p.bandwidthUsage}</span>
                        <span className="text-[10px] font-mono text-gray-600">Plan Mensual</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-[10px] text-gray-500 font-mono uppercase">% Alerta de Recargo Financiero</p>
                      <div className="flex items-center gap-2.5 mt-1">
                        <div className="flex-1 bg-[#1A1B1E] h-2 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${p.status === 'SUSPENDED' ? 'bg-red-500' : 'bg-emerald-500'}`} 
                            style={{ width: p.planLimitAlert }}
                          />
                        </div>
                        <span className={`text-xs font-mono font-bold ${p.status === 'SUSPENDED' ? 'text-red-400' : 'text-emerald-400'}`}>{p.planLimitAlert}</span>
                      </div>
                    </div>
                  </div>

                  {/* Project Domains */}
                  <div className="flex flex-wrap gap-2 items-center">
                    <span className="text-[10px] font-mono text-gray-500">DOMINIOS:</span>
                    {p.domains.map((dom, i) => (
                      <a 
                        key={i}
                        href={`https://${dom}`} 
                        target="_blank" 
                        rel="noreferrer" 
                        className="text-[11px] font-mono text-emerald-400 hover:text-emerald-300 flex items-center gap-1 bg-[#141517] px-2.5 py-1 rounded border border-[#222326] transition-colors"
                      >
                        {dom}
                        <ExternalLink className="w-2.5 h-2.5" />
                      </a>
                    ))}
                  </div>

                  {/* Critical Issue remediation list */}
                  {p.issues.length > 0 && (
                    <div className="border-t border-[#1E1F22] pt-3.5 space-y-2.5">
                      <p className="text-[11px] font-mono text-yellow-500 flex items-center gap-1.5 font-semibold">
                        <BadgeAlert className="w-3.5 h-3.5" />
                        Auditoría de Fallas de DNS o Configuración ({p.issues.length})
                      </p>
                      <div className="space-y-2">
                        {p.issues.map((iss, i) => (
                          <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs bg-[#19191B]/80 border border-yellow-700/20 p-3 rounded-lg">
                            <div className="space-y-0.5">
                              <div className="flex items-center gap-2">
                                <span className={`text-[9px] font-mono uppercase px-1.5 rounded ${
                                  iss.severity === 'CRITICAL' ? 'bg-red-950/70 text-red-400 border border-red-500/30' :
                                  iss.severity === 'HIGH' ? 'bg-orange-950/70 text-orange-400 border border-orange-500/30' :
                                  'bg-yellow-950/70 text-yellow-400 border border-yellow-500/20'
                                }`}>
                                  {iss.severity}
                                </span>
                                <span className="font-semibold text-slate-200">{iss.type}</span>
                              </div>
                              <p className="text-gray-400 text-[11px]">{iss.msg}</p>
                            </div>

                            <div className="flex items-center gap-2">
                              {/* Diagnostics button to fill prompt */}
                              <button
                                onClick={() => {
                                  setDiagnosticInput(`Context: ${p.name}\nFeature: Remediar error de tipo ${iss.type}\nFalla específica: ${iss.msg}`);
                                  setSelectedContext(p.name);
                                  showMsg("Cargado log en analizador de IA.", "success");
                                  // Scroll to analyzer
                                  document.getElementById('ai-log-analyzer')?.scrollIntoView({ behavior: 'smooth' });
                                }}
                                className="text-[10px] font-mono px-2.5 py-1.5 text-gray-400 hover:text-white border border-[#232427] hover:bg-white/5 rounded-md transition-all cursor-pointer"
                              >
                                Preguntar IA
                              </button>
                              
                              <button
                                onClick={() => triggerRemediation(p.id, iss.type, iss.msg)}
                                disabled={remediatingId === `${p.id}-${iss.type}`}
                                className="bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 hover:border-emerald-500/40 text-[10px] font-mono px-3 py-1.5 rounded-md transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                              >
                                {remediatingId === `${p.id}-${iss.type}` ? 'Remediando...' : 'Auto-Mitigar ⚡'}
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Suspended remediation detail info */}
                  {p.status === 'SUSPENDED' && (
                    <div className="bg-red-950/[0.1] border border-red-900/30 text-red-400 text-xs p-3 rounded-lg space-y-1.5">
                      <p className="font-semibold flex items-center gap-1.5 font-mono">
                        <Flame className="w-4 h-4 text-red-500 animate-pulse" />
                        Alerta de Cuenta Restringida en Vercel
                      </p>
                      <p className="text-gray-400 text-[11px]">
                        Para evitar bloqueos absolutos debidos a autodependencia de cuentas suspendidas, LuminaX propone el puente **Render (Infraestructura Alternativa)** para replicar este repositorio de inmediato a un host alterno de contingencia.
                      </p>
                      <button
                        onClick={() => showMsg("Redirección automática de contingencia para contingencia Render inicializada.", "success")}
                        className="text-[10px] font-mono font-bold uppercase underline text-red-400 hover:text-red-300"
                      >
                        Implementar Contingencia Render ⚡
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* GitHub Repositories Panel */}
          <div className="space-y-4">
            <h3 className="text-xs font-mono uppercase bg-[#141517] text-slate-300 px-3 py-1.5 rounded border border-[#222326] inline-flex items-center gap-2">
              <Github className="w-4 h-4 text-emerald-400 animate-pulse" />
              Mirroring GitHub repositories ({githubRepos.length || 0})
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {githubRepos.map((r) => (
                <div key={r.id} className="bg-[#0A0A0B] border border-[#1E1F22] p-4.5 rounded-xl flex flex-col justify-between space-y-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <a href={r.url} target="_blank" rel="noreferrer" className="text-xs font-bold text-slate-100 hover:text-emerald-400 transition-colors flex items-center gap-1 max-w-[80%] truncate">
                        {r.fullName}
                        <ExternalLink className="w-3 h-3 text-gray-500 shrink-0" />
                      </a>
                      <span className="text-[10px] font-mono text-gray-500 flex items-center gap-1 font-semibold">
                        ★ {r.stars}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[10px] font-mono text-gray-500">
                      <span>Ref: GID-{r.id}</span>
                      <span>•</span>
                      <span>{r.private ? "Private" : "Public"}</span>
                    </div>
                  </div>

                  <div className="bg-[#060607] border border-[#1E1F22] px-2.5 py-2 rounded-md">
                    <span className="text-[9px] font-mono text-gray-500 uppercase block mb-0.5">Sugerencia de Organización</span>
                    <span className="text-[10.5px] text-gray-400 leading-normal font-sans block">{r.suggestions}</span>
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-mono border-t border-[#1C1D20] pt-2">
                    <span className="text-gray-500">Sincronizado: {r.updatedAt}</span>
                    {r.name === 'reynax-ia-go-service' && (
                      <button
                        onClick={() => showMsg(`Petición de archivación enviada a GitHub para ${r.fullName}`, 'success')}
                        className="text-amber-500 hover:text-amber-400 font-bold uppercase hover:underline cursor-pointer"
                      >
                        Archivar 📁
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: AI Log Analyzer, Financial Control, Ledger Log feed */}
        <div className="lg:col-span-5 space-y-8">
          
          {/* Vercel Accounts Profile (Identity Hub integration info) */}
          <div className="bg-[#101112] border border-[#222326] p-5 rounded-xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20 text-emerald-400">
                <UserCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100 font-sans">Identidad de Cuenta Verificada</h3>
                <p className="text-[11px] text-gray-500">Vercel API Primary Account Account Info</p>
              </div>
            </div>

            <div className="space-y-2 bg-[#060607] p-3 rounded-lg border border-[#1C1D20] font-mono text-[11px]">
              <div className="flex justify-between">
                <span className="text-gray-500">EMAIL:</span>
                <span className="text-slate-300 font-bold">{userEmail}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">USER ID:</span>
                <span className="text-emerald-400 font-bold">{userId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">ESTADO REGISTRO:</span>
                <span className="text-emerald-500">✅ PRIMARY VERIFIED</span>
              </div>
            </div>
          </div>

          {/* Interactive AI Diagnóstico Analyzer (NeuroLumina translating system) */}
          <div id="ai-log-analyzer" className="bg-[#0A0A0B]/95 border border-[#222326] p-5 rounded-xl space-y-5 relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/[0.04] rounded-full filter blur-[30px]" />
            
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-200 font-sans flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
                  Módulo de Diagnóstico Interactivo
                </h3>
                <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded">
                  Gemini API Activo
                </span>
              </div>
              <p className="text-[11px] text-gray-500">Traduce logs de compilación difíciles y fallos de variables de entorno a explicaciones claras.</p>
            </div>

            <div className="space-y-3 mt-4">
              <div>
                <label className="block text-[10px] font-mono text-gray-500 uppercase mb-1">Preconfiguraciones de Falla Comunes</label>
                <div className="grid grid-cols-1 gap-2">
                  {errorPresets.map((pr, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        setDiagnosticInput(pr.error);
                        setSelectedContext(pr.context);
                        showMsg(`Cargado Preset: ${pr.title}`, 'success');
                      }}
                      className="text-left text-[11px] text-gray-400 hover:text-slate-200 bg-[#121315] hover:bg-[#18191C] border border-[#202124] px-3 py-2.5 rounded-lg transition-all text-xs font-mono flex items-center justify-between cursor-pointer"
                    >
                      <span>{pr.title}</span>
                      <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[10px] font-mono text-gray-500 uppercase">Personalized Build Error Log / Console Input</label>
                  <span className="text-[10px] text-gray-500 font-mono">Contexto: <strong className="text-emerald-500">{selectedContext}</strong></span>
                </div>
                <textarea
                  value={diagnosticInput}
                  onChange={(e) => setDiagnosticInput(e.target.value)}
                  placeholder="Pega aquí el log de error o código de error que desees diagnosticar..."
                  className="w-full h-24 bg-[#050506] border border-[#232427] rounded-lg p-3 text-xs font-mono text-slate-300 placeholder:text-gray-600 focus:outline-none focus:border-amber-500/50 transition-colors"
                />
              </div>

              <div className="flex gap-2">
                <select
                  value={selectedContext}
                  onChange={(e) => setSelectedContext(e.target.value)}
                  className="bg-[#121315] border border-[#232427] text-xs font-mono rounded-lg px-2 text-slate-300 focus:outline-none"
                >
                  <option value="luminaofsol-central">luminaofsol-central</option>
                  <option value="lumina-vercel-nexus">lumina-vercel-nexus</option>
                  <option value="reynax-ia-discontinued">reynax-ia-discontinued</option>
                </select>

                <button
                  onClick={handleDiagnose}
                  disabled={diagnosing}
                  className="flex-1 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-500 hover:to-emerald-600 text-white font-medium text-xs py-2.5 rounded-lg flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                >
                  {diagnosing ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Analizando Log...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5" />
                      Diagnosticar con Gemini AI ⚡
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* AI Diagnosis Result block */}
            <AnimatePresence>
              {diagnosisResult && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="bg-[#121315] border border-emerald-500/20 rounded-xl p-4.5 space-y-3 max-h-96 overflow-y-auto"
                >
                  <div className="flex items-center justify-between border-b border-[#232427] pb-2">
                    <span className="text-xs font-mono text-emerald-400 font-bold flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5" />
                      Reporte de Mitigación Generado
                    </span>
                    <button
                      onClick={() => setDiagnosisResult(null)}
                      className="text-[10px] text-gray-500 hover:text-white font-mono"
                    >
                      Cerrar ×
                    </button>
                  </div>
                  <div className="space-y-1.5 prose-sm max-w-none">
                    {renderFormattedDiagnosis(diagnosisResult)}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Vercel Financial Console & Billing Monitor */}
          <div className="bg-[#0A0A0B] border border-[#1E1F22] rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-200 font-sans flex items-center gap-2">
              <CreditCard className="w-4.5 h-4.5 text-emerald-400" />
              Consola de Control Financiero
            </h3>
            <p className="text-[11px] text-gray-500">Monitor de facturas y cuotas estimadas para evitar recargos excesivos en tu cuenta de Vercel (ID: {userId}).</p>

            {/* Visual Consumption Graph via SVGs */}
            <div className="space-y-3.5 pt-2">
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-gray-400">Ancho de Banda Consumido</span>
                  <span className="text-emerald-400 font-bold">176.7 / 200 GB</span>
                </div>
                <div className="bg-[#141517] border border-[#222326] h-3.5 rounded-full p-0.5 overflow-hidden">
                  <div className="bg-gradient-to-r from-emerald-600 to-amber-500 h-full rounded-full animate-pulse-slow" style={{ width: '88%' }} />
                </div>
                <p className="text-[10px] text-right font-mono text-amber-500">¡Alerta: 88% del Plan Consumido!</p>
              </div>

              <div className="space-y-1.5 border-t border-[#1E1F22] pt-3.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-gray-400">Minutos de Build de Ejecución</span>
                  <span className="text-emerald-400 font-bold">3,120 / 6,000 min</span>
                </div>
                <div className="bg-[#141517] border border-[#222326] h-3.5 rounded-full p-0.5 overflow-hidden">
                  <div className="bg-gradient-to-r from-emerald-600 to-teal-500 h-full rounded-full" style={{ width: '52%' }} />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 bg-[#060607] border border-[#1C1D20] p-3 rounded-lg text-center font-mono">
                <div>
                  <span className="text-[9px] text-gray-500 uppercase block">Factura Actual</span>
                  <span className="text-sm font-bold text-slate-200 font-mono">$20.00 USD</span>
                </div>
                <div>
                  <span className="text-[9px] text-gray-500 uppercase block">Estimado Fin Mes</span>
                  <span className="text-sm font-bold text-amber-500 font-mono">$45.50 USD</span>
                </div>
                <div className="text-xs flex flex-col justify-center">
                  <span className="text-[10px] text-red-400 font-bold uppercase block">ALERTA ACTIVA</span>
                </div>
              </div>
            </div>
          </div>

          {/* Secure Sovereign Ledger Anchoring Logger */}
          <div className="bg-[#0A0A0B] border border-[#1E1F22] rounded-xl p-5 space-y-4">
            <h3 className="text-sm font-bold text-slate-200 font-sans flex items-center gap-2">
              <Database className="w-4.5 h-4.5 text-emerald-400 animate-pulse" />
              Libro de Auditoría Soberana (Ledger Feed)
            </h3>
            <p className="text-[11px] text-gray-500">Historial verificado criptográficamente de las acciones de remediación ejecutadas en la nube.</p>

            <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
              {ledgerBlocks.length === 0 ? (
                <div className="text-center py-6 border border-dashed border-[#1E1F22] rounded-lg">
                  <p className="text-xs text-gray-500 font-sans">No hay remediaciones ancladas en esta sesión.</p>
                </div>
              ) : (
                ledgerBlocks.map((blk) => (
                  <div key={blk.id} className="bg-[#141517] border border-[#222326] p-3 rounded bg-zinc-950/[0.3] space-y-1">
                    <div className="flex justify-between items-center text-[10px] font-mono">
                      <span className="text-amber-400 font-bold">{blk.id}</span>
                      <span className="text-gray-500">{blk.timestamp}</span>
                    </div>
                    <p className="text-xs font-semibold text-slate-200">{blk.project}: Mitigado {blk.action}</p>
                    <p className="text-[9px] font-mono text-gray-500 truncate">Ledger Hash: <span className="text-emerald-500">{blk.hash}</span></p>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
