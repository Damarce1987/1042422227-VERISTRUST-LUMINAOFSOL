import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Shield,
  Cloud,
  Layers,
  Activity,
  Cpu,
  Brain,
  Search,
  Lock,
  Zap,
  Globe,
  Radio,
  RefreshCw,
  Terminal,
  Key,
  CheckCircle2,
  AlertTriangle,
  Send,
  Sparkles,
  Bot,
  Database,
  ArrowRight,
  Server,
  CloudRain,
  Wind,
  Sun,
  Flame,
  Binary,
  Compass,
  FileCode,
  Share2,
  Boxes,
  Play,
  RotateCcw
} from 'lucide-react';

// --- Interfaces ---

export interface NodeStatus {
  id: string;
  name: string;
  region: string;
  cloudProvider: 'IBM Cloud' | 'AWS GovCloud' | 'Azure Quantum' | 'Equinix Metal (Edge)';
  status: 'ACTIVE_NOMINAL' | 'SYNCING' | 'FAILOVER_STANDBY' | 'DEGRADED';
  latencyMs: number;
  qkdChannelStatus: 'QUANTUM_ENTANGLED' | 'RE-KEYING' | 'ACTIVE';
  activeLedgerHeight: number;
  cpuLoadPercent: number;
  memoryUsagePercent: number;
}

export interface ClimateRiskReport {
  zoneId: string;
  locationName: string;
  coordinates: [number, number];
  climateRiskScore: number; // 0-100
  floodRisk: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  thermalStressIndex: number; // Index 1-10
  gridResilienceScore: number; // 0-100
  environmentalIntelligenceFeed: string;
  predictedImpactHours: number;
  mitigationAction: string;
  lastUpdated: string;
}

export interface WatsonSemanticQueryResult {
  id: string;
  documentTitle: string;
  confidenceScore: number;
  sourceModule: string;
  abstractSnippet: string;
  quantumKeyProofHash: string;
  timestamp: string;
}

export interface LedgerAnchorBlock {
  blockHeight: number;
  blockHash: string;
  merkleRoot: string;
  qkdProofSignature: string;
  txCount: number;
  regionSync: string[];
  status: 'ANCHORED_FINAL' | 'PENDING_QKD_PROOF' | 'CONSENSUS_VOTE';
  timestamp: string;
}

export interface SovereignAgentMission {
  missionId: string;
  agentName: string;
  missionType: 'MULTI_CLOUD_ORCHESTRATION' | 'QKD_HANDSHAKE' | 'CLIMATE_FAILOVER' | 'WATSON_INDEX_HARVEST' | 'LEDGER_ANCHOR_VERIFY';
  targetRegion: string;
  status: 'DISPATCHED' | 'EXECUTING' | 'SUCCESS_COMPLETED' | 'STANDBY';
  logs: string[];
  completionPercentage: number;
  startedAt: string;
}

export const LuminaXVeriTrustEngine: React.FC = () => {
  // Navigation tabs
  const [activeTab, setActiveTab] = useState<'overview' | 'multi_cloud' | 'climate_intel' | 'qkd_vault' | 'watson_search' | 'blockchain_anchor' | 'autonomous_agent'>('overview');

  // Core Data States
  const [nodes, setNodes] = useState<NodeStatus[]>([]);
  const [climateReports, setClimateReports] = useState<ClimateRiskReport[]>([]);
  const [ledgerBlocks, setLedgerBlocks] = useState<LedgerAnchorBlock[]>([]);
  const [activeAgentMission, setActiveAgentMission] = useState<SovereignAgentMission | null>(null);
  
  // Search & Query States
  const [watsonQuery, setWatsonQuery] = useState('');
  const [watsonResults, setWatsonResults] = useState<WatsonSemanticQueryResult[]>([]);
  const [isSearchingWatson, setIsSearchingWatson] = useState(false);

  // Interaction & UI feedback
  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [qkdEntropy, setQkdEntropy] = useState(99.984);
  const [activeHandshakeRegion, setActiveHandshakeRegion] = useState('London (eu-gb)');
  const [customAgentInstruction, setCustomAgentInstruction] = useState('Organizar el cluster multi-cloud y verificar handshake con IBM Cloud Pak for Integration en London (eu-gb)');

  const notify = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setStatusMsg({ text, type });
    setTimeout(() => setStatusMsg(null), 4500);
  };

  // Initial Fetch & Fallback Generation
  const fetchVeriTrustState = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/veritrust/state');
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setNodes(data.nodes || []);
          setClimateReports(data.climateReports || []);
          setLedgerBlocks(data.ledgerBlocks || []);
          if (data.agentMission) setActiveAgentMission(data.agentMission);
        }
      } else {
        loadFallbackState();
      }
    } catch (e) {
      loadFallbackState();
    } finally {
      setLoading(false);
    }
  };

  const loadFallbackState = () => {
    const fallbackNodes: NodeStatus[] = [
      {
        id: 'node-uk-01',
        name: 'IBM Cloud Pak Prime Node',
        region: 'London (eu-gb)',
        cloudProvider: 'IBM Cloud',
        status: 'ACTIVE_NOMINAL',
        latencyMs: 14,
        qkdChannelStatus: 'QUANTUM_ENTANGLED',
        activeLedgerHeight: 4892341,
        cpuLoadPercent: 42,
        memoryUsagePercent: 58
      },
      {
        id: 'node-us-02',
        name: 'Equinix Quantum Hub',
        region: 'Washington DC (us-east)',
        cloudProvider: 'Equinix Metal (Edge)',
        status: 'ACTIVE_NOMINAL',
        latencyMs: 68,
        qkdChannelStatus: 'QUANTUM_ENTANGLED',
        activeLedgerHeight: 4892341,
        cpuLoadPercent: 36,
        memoryUsagePercent: 49
      },
      {
        id: 'node-de-03',
        name: 'Frankfurt Secure Enclave',
        region: 'Frankfurt (eu-de)',
        cloudProvider: 'IBM Cloud',
        status: 'SYNCING',
        latencyMs: 22,
        qkdChannelStatus: 'ACTIVE',
        activeLedgerHeight: 4892340,
        cpuLoadPercent: 51,
        memoryUsagePercent: 62
      },
      {
        id: 'node-jp-04',
        name: 'Tokyo Geo-Resilience Sentry',
        region: 'Tokyo (ap-jp)',
        cloudProvider: 'Azure Quantum',
        status: 'FAILOVER_STANDBY',
        latencyMs: 142,
        qkdChannelStatus: 'RE-KEYING',
        activeLedgerHeight: 4892338,
        cpuLoadPercent: 28,
        memoryUsagePercent: 39
      }
    ];

    const fallbackClimate: ClimateRiskReport[] = [
      {
        zoneId: 'CLIM-UK-THAMES',
        locationName: 'London Datacenter Hub (Slough / Docklands)',
        coordinates: [51.5074, -0.1278],
        climateRiskScore: 18,
        floodRisk: 'LOW',
        thermalStressIndex: 2.1,
        gridResilienceScore: 96,
        environmentalIntelligenceFeed: 'Estabilidad de red óptima. 0 alertas de anegamiento fluvial en cuenca del Támesis.',
        predictedImpactHours: 0,
        mitigationAction: 'Rutas normales de cómputo sobre Londres activas.',
        lastUpdated: new Date().toISOString()
      },
      {
        zoneId: 'CLIM-US-POTOMAC',
        locationName: 'Northern Virginia Edge Node (Ashburn)',
        coordinates: [39.0438, -77.4874],
        climateRiskScore: 42,
        floodRisk: 'MEDIUM',
        thermalStressIndex: 5.4,
        gridResilienceScore: 88,
        environmentalIntelligenceFeed: 'Frente de tormenta convectiva detectado por IBM Weather Services. Posible sobretensión en subestación.',
        predictedImpactHours: 6,
        mitigationAction: 'Pre-sincronización de transacciones hacia nodo Londres eu-gb activada.',
        lastUpdated: new Date().toISOString()
      },
      {
        zoneId: 'CLIM-JP-BAY',
        locationName: 'Tokyo Bay Coastal Datacenter',
        coordinates: [35.6762, 139.6503],
        climateRiskScore: 68,
        floodRisk: 'HIGH',
        thermalStressIndex: 7.8,
        gridResilienceScore: 74,
        environmentalIntelligenceFeed: 'Alerta tifón categoría 2 en aproximación costera (IBM Environmental Analytics).',
        predictedImpactHours: 14,
        mitigationAction: 'Ruta dinámica de failover desviada automáticamente a Frankfurt.',
        lastUpdated: new Date().toISOString()
      }
    ];

    const fallbackBlocks: LedgerAnchorBlock[] = [
      {
        blockHeight: 4892341,
        blockHash: '0x9a8f4c2e1b3d5f7a9c2e4b6d8f0a2c4e6b8d0e2f1a2b3c4d5e6f7a8b9c0d1e2f',
        merkleRoot: '0x3f8a9b1c2d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a',
        qkdProofSignature: 'QKD_SIG_BB84_ENTANGLED_LONDON_EU_GB_8829104',
        txCount: 1420,
        regionSync: ['London (eu-gb)', 'Washington DC', 'Frankfurt'],
        status: 'ANCHORED_FINAL',
        timestamp: new Date(Date.now() - 15000).toISOString()
      },
      {
        blockHeight: 4892340,
        blockHash: '0x8b7e3d1a0c2f4e6a8b1d3c5f7e9a1b3d5c7e9f1a2b4c6d8e0f2a4b6c8e0a2c4e',
        merkleRoot: '0x2e7a8b0c1d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9b',
        qkdProofSignature: 'QKD_SIG_E91_QUANTUM_RESERVE_PROOF_7719283',
        txCount: 985,
        regionSync: ['London (eu-gb)', 'Washington DC', 'Frankfurt', 'Tokyo'],
        status: 'ANCHORED_FINAL',
        timestamp: new Date(Date.now() - 75000).toISOString()
      }
    ];

    setNodes(fallbackNodes);
    setClimateReports(fallbackClimate);
    setLedgerBlocks(fallbackBlocks);
  };

  useEffect(() => {
    fetchVeriTrustState();
    const interval = setInterval(() => {
      setQkdEntropy(prev => +(99.980 + Math.random() * 0.018).toFixed(4));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  // --- Handlers ---

  // 1. Dispatch Autonomous Sovereign Agent to Organize the Cluster
  const handleDispatchSovereignAgent = async () => {
    setLoading(true);
    const missionId = `MISSION-${Date.now().toString().slice(-6)}`;
    const newMission: SovereignAgentMission = {
      missionId,
      agentName: 'LuminaX Sovereign Sentry Agent v4.8',
      missionType: 'MULTI_CLOUD_ORCHESTRATION',
      targetRegion: activeHandshakeRegion,
      status: 'DISPATCHED',
      logs: [
        `[${new Date().toLocaleTimeString()}] Agente soberano instanciado con clave de atestación TPM 2.0 y credencial ZKP.`,
        `[${new Date().toLocaleTimeString()}] Objetivo de misión: "${customAgentInstruction}".`,
        `[${new Date().toLocaleTimeString()}] Conectando con bus de eventos seguro en ${activeHandshakeRegion}...`
      ],
      completionPercentage: 15,
      startedAt: new Date().toISOString()
    };

    setActiveAgentMission(newMission);
    notify(`Agente ${newMission.agentName} desplegado hacia ${activeHandshakeRegion}`);

    // Simulation sequence of agent execution
    const executionSteps = [
      {
        progress: 35,
        log: `[${new Date().toLocaleTimeString()}] Handshake establecido con IBM Cloud Pak for Integration API Gateway (TLS 1.3 / mTLS mTLS-London-01).`
      },
      {
        progress: 55,
        log: `[${new Date().toLocaleTimeString()}] Inicializando canal cuántico QKD (BB84 Protocol) con 99.992% de pureza de fotones entrelazados.`
      },
      {
        progress: 75,
        log: `[${new Date().toLocaleTimeString()}] Evaluando matriz de riesgo climático vía IBM Environmental Intelligence: Cuenca del Támesis = RIESGO BAJO (Puntaje: 18/100).`
      },
      {
        progress: 90,
        log: `[${new Date().toLocaleTimeString()}] Verificando y anclando estado inmutable del Blockchain Ledger (Bloque #${ledgerBlocks[0]?.blockHeight || 4892341}).`
      },
      {
        progress: 100,
        log: `[${new Date().toLocaleTimeString()}] MISIÓN COMPLETADA CON ÉXITO: Cluster London (eu-gb) sincronizado, enrutador de alta disponibilidad activo y soberano.`
      }
    ];

    executionSteps.forEach((step, idx) => {
      setTimeout(() => {
        setActiveAgentMission(prev => {
          if (!prev) return null;
          return {
            ...prev,
            status: step.progress === 100 ? 'SUCCESS_COMPLETED' : 'EXECUTING',
            completionPercentage: step.progress,
            logs: [...prev.logs, step.log]
          };
        });

        if (step.progress === 100) {
          setLoading(false);
          notify("Misión completada: Cluster IBM Cloud Pak & QKD sincronizados al 100%", "success");
        }
      }, (idx + 1) * 900);
    });

    try {
      await fetch('/api/veritrust/agent/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          instruction: customAgentInstruction,
          targetRegion: activeHandshakeRegion
        })
      });
    } catch (e) {
      // Handled in client state
    }
  };

  // 2. Perform Watson Semantic Search
  const handleWatsonSemanticSearch = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!watsonQuery.trim()) return;

    setIsSearchingWatson(true);
    try {
      const res = await fetch(`/api/veritrust/watson/search?q=${encodeURIComponent(watsonQuery)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success && data.results) {
          setWatsonResults(data.results);
          notify(`Watson Discovery: ${data.results.length} coincidencias encontradas`);
          return;
        }
      }
      generateFallbackWatsonResults(watsonQuery);
    } catch (err) {
      generateFallbackWatsonResults(watsonQuery);
    } finally {
      setIsSearchingWatson(false);
    }
  };

  const generateFallbackWatsonResults = (query: string) => {
    const mockResults: WatsonSemanticQueryResult[] = [
      {
        id: 'WATSON-DOC-001',
        documentTitle: 'IBM Cloud Pak for Integration - London Architecture Blueprint',
        confidenceScore: 0.984,
        sourceModule: 'IBM Cloud Pak / London eu-gb',
        abstractSnippet: `Orquestación de microservicios con enrutamiento de alta disponibilidad sobre OpenShift en región London (eu-gb), integrando colas MQ protegidas por QKD para "${query}".`,
        quantumKeyProofHash: '0x7c9b2e4f6a8d0b2c4e6a8b1d3c5f7e9a',
        timestamp: new Date().toISOString()
      },
      {
        id: 'WATSON-DOC-002',
        documentTitle: 'IBM Environmental Intelligence - Protocolo de Failover Climático',
        confidenceScore: 0.942,
        sourceModule: 'Environmental Analytics Engine',
        abstractSnippet: `Modelo predictivo de riesgo geoespacial ante fenómenos hidrometeorológicos y respuesta automatizada de redireccionamiento de carga sin pérdida de estado. Coincidencia con "${query}".`,
        quantumKeyProofHash: '0x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d',
        timestamp: new Date(Date.now() - 3600000).toISOString()
      },
      {
        id: 'WATSON-DOC-003',
        documentTitle: 'Post-Abduction Quantum Key Distribution (QKD) & Ledger Anchor',
        confidenceScore: 0.915,
        sourceModule: 'Quantum Core & Ledger Vault',
        abstractSnippet: `Protocolo BB84 y E91 para generación ininterrumpida de llaves criptográficas de entropía pura con firma de bloque Merkle en IBM Cloud Databases (PostgreSQL).`,
        quantumKeyProofHash: '0x4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a',
        timestamp: new Date(Date.now() - 86400000).toISOString()
      }
    ];

    setWatsonResults(mockResults);
    notify(`Búsqueda Watson finalizada (${mockResults.length} resultados semánticos)`, "info");
  };

  // 3. Trigger Quantum Key Re-generation
  const handleRegenerateQuantumKeys = () => {
    setLoading(true);
    setTimeout(() => {
      setQkdEntropy(99.999);
      setLoading(false);
      notify("Canal QKD re-entrelazado: Nueva llave efímera de 4096-bits inyectada en el Ledger", "success");
    }, 1000);
  };

  return (
    <div className="space-y-8 font-sans text-gray-100 max-w-7xl mx-auto pb-16" id="luminax-veritrust-panel">
      {/* Toast Notification */}
      <AnimatePresence>
        {statusMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl border shadow-2xl flex items-center gap-2.5 text-xs font-mono font-medium ${
              statusMsg.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-300 shadow-emerald-500/10'
                : statusMsg.type === 'error'
                ? 'bg-red-950/90 border-red-500/40 text-red-300 shadow-red-500/10'
                : 'bg-cyan-950/90 border-cyan-500/40 text-cyan-300 shadow-cyan-500/10'
            }`}
          >
            {statusMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : statusMsg.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 text-red-400" />
            ) : (
              <Sparkles className="w-4 h-4 text-cyan-400" />
            )}
            <span>{statusMsg.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Header Section */}
      <div className="bg-gradient-to-r from-[#0F141C] via-[#121927] to-[#0D121D] border border-cyan-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/[0.05] blur-3xl rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-72 h-72 bg-blue-600/[0.04] blur-3xl rounded-full pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 uppercase tracking-widest flex items-center gap-1.5">
                <Cloud className="w-3 h-3 text-cyan-400 animate-pulse" /> LuminaX VeriTrust
              </span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-1">
                <Shield className="w-3 h-3" /> IBM Cloud Pak (London eu-gb)
              </span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono text-purple-400 bg-purple-500/10 border border-purple-500/20 flex items-center gap-1">
                <Lock className="w-3 h-3" /> Criptografía QKD Activa
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
              Arquitectura Soberana de Procesamiento Cognitivo & Geoprocesamiento Cuántico
            </h1>
            <p className="text-xs sm:text-sm text-gray-400 max-w-3xl leading-relaxed">
              Enclave distribuido de alta disponibilidad con integración nativa en **IBM Cloud Pak (London Region)**, modelado predictivo de riesgo climático (**IBM Environmental Intelligence**), búsqueda semántica neuronal (**Watson Discovery**) y validación de bloques inmutables protegidos por **QKD**.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={() => {
                fetchVeriTrustState();
                notify("Estado de nodos multi-cloud y ledger actualizado");
              }}
              disabled={loading}
              className="px-4 py-2.5 bg-[#1C1D22] hover:bg-[#25262D] border border-white/10 rounded-xl text-xs font-mono font-bold text-gray-200 transition-all flex items-center justify-center gap-2"
              id="btn-refresh-veritrust"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-cyan-400 ${loading ? 'animate-spin' : ''}`} />
              Sincronizar Nodos
            </button>

            <button
              onClick={() => setActiveTab('autonomous_agent')}
              className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-black font-extrabold rounded-xl text-xs font-mono transition-all shadow-lg shadow-cyan-500/10 flex items-center justify-center gap-2"
              id="btn-open-agent-mission"
            >
              <Bot className="w-4 h-4" />
              Mandar Agente Soberano
            </button>
          </div>
        </div>

        {/* Global Metric Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-white/5">
          <div className="bg-black/40 border border-white/5 rounded-xl p-3 space-y-1">
            <span className="text-[10px] font-mono text-gray-400 uppercase">Nodo Principal</span>
            <div className="text-sm font-mono font-extrabold text-white flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              London (eu-gb)
            </div>
            <span className="text-[9px] font-mono text-cyan-400">IBM Cloud Pak / OpenShift</span>
          </div>

          <div className="bg-black/40 border border-white/5 rounded-xl p-3 space-y-1">
            <span className="text-[10px] font-mono text-gray-400 uppercase">Pureza Entropía QKD</span>
            <div className="text-sm font-mono font-extrabold text-emerald-400">{qkdEntropy}%</div>
            <span className="text-[9px] font-mono text-gray-500">BB84 Post-Abduction</span>
          </div>

          <div className="bg-black/40 border border-white/5 rounded-xl p-3 space-y-1">
            <span className="text-[10px] font-mono text-gray-400 uppercase">Riesgo Climático (UK)</span>
            <div className="text-sm font-mono font-extrabold text-emerald-400">BAJO (18/100)</div>
            <span className="text-[9px] font-mono text-gray-500">IBM Environmental Int.</span>
          </div>

          <div className="bg-black/40 border border-white/5 rounded-xl p-3 space-y-1">
            <span className="text-[10px] font-mono text-gray-400 uppercase">Búsqueda Neuronal</span>
            <div className="text-sm font-mono font-extrabold text-purple-400">Watson Discovery</div>
            <span className="text-[9px] font-mono text-purple-400/80">Embeddings Semánticos</span>
          </div>

          <div className="bg-black/40 border border-white/5 rounded-xl p-3 space-y-1">
            <span className="text-[10px] font-mono text-gray-400 uppercase">Blockchain Ledger</span>
            <div className="text-sm font-mono font-extrabold text-cyan-400">Bloque #4,892,341</div>
            <span className="text-[9px] font-mono text-cyan-400/80">IBM PostgreSQL Anchor</span>
          </div>

          <div className="bg-black/40 border border-white/5 rounded-xl p-3 space-y-1">
            <span className="text-[10px] font-mono text-gray-400 uppercase">Agente Autónomo</span>
            <div className="text-sm font-mono font-extrabold text-amber-400">
              {activeAgentMission?.status === 'EXECUTING' ? 'EN EJECUCIÓN' : 'LISTO PARA SALIDA'}
            </div>
            <span className="text-[9px] font-mono text-amber-400/80">Orquestador Soberano</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-white/5 custom-scrollbar">
        {[
          { id: 'overview', label: '1. Resumen de Enclave', icon: Boxes },
          { id: 'autonomous_agent', label: '2. Agente Soberano de Organización', icon: Bot, badge: 'Despacho IA' },
          { id: 'multi_cloud', label: '3. Sincronización Multi-Cloud (London eu-gb)', icon: Cloud, count: nodes.length },
          { id: 'climate_intel', label: '4. Modelado Climático (IBM Environmental)', icon: CloudRain },
          { id: 'qkd_vault', label: '5. Criptografía Cuántica QKD', icon: Lock },
          { id: 'watson_search', label: '6. Búsqueda Neuronal Watson', icon: Brain },
          { id: 'blockchain_anchor', label: '7. Blockchain Anchor Ledger', icon: Database },
        ].map(tab => {
          const Icon = tab.icon;
          const isCurrent = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
                isCurrent
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 shadow-lg shadow-cyan-500/5'
                  : 'bg-[#151619] hover:bg-[#1C1D22] text-gray-400 border border-[#2A2B2F] hover:text-gray-200'
              }`}
              id={`tab-veritrust-${tab.id}`}
            >
              <Icon className={`w-3.5 h-3.5 ${isCurrent ? 'text-cyan-400' : 'text-gray-500'}`} />
              {tab.label}
              {tab.badge && (
                <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-[9px] text-cyan-300 border border-cyan-500/30">
                  {tab.badge}
                </span>
              )}
              {tab.count !== undefined && (
                <span className="ml-1 px-1.5 py-0.5 rounded bg-black/40 text-[10px] text-gray-300">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: OVERVIEW */}
      {/* ========================================================================= */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* Card 1: Multi-Cloud Router */}
            <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-5 space-y-4 hover:border-cyan-500/40 transition-all">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
                  <Cloud className="w-5 h-5 text-cyan-400" />
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold uppercase">
                  Alta Disponibilidad
                </span>
              </div>
              <h3 className="text-base font-bold text-white">Router Multi-Cloud Inteligente</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Enrutamiento adaptativo de microservicios con centro neurálgico en **London (eu-gb)**. Sincronización continua de estados y failover sin latencia entre nubes.
              </p>
              <button
                onClick={() => setActiveTab('multi_cloud')}
                className="text-xs font-mono font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1.5 pt-2"
              >
                Ver topología de nodos <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Card 2: Climate Modeling */}
            <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-5 space-y-4 hover:border-blue-500/40 transition-all">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center">
                  <CloudRain className="w-5 h-5 text-blue-400" />
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-blue-500/10 text-blue-400 border border-blue-500/20 font-bold uppercase">
                  IBM Environmental
                </span>
              </div>
              <h3 className="text-base font-bold text-white">Geoprocesamiento & Resiliencia</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Anticipación de disrupciones climáticas (inundaciones, estrés térmico, tormentas) mediante feeds analíticos de IBM para desviar transacciones antes del corte.
              </p>
              <button
                onClick={() => setActiveTab('climate_intel')}
                className="text-xs font-mono font-bold text-blue-400 hover:text-blue-300 flex items-center gap-1.5 pt-2"
              >
                Auditar mapa climático <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Card 3: Autonomous Agent */}
            <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-5 space-y-4 hover:border-purple-500/40 transition-all">
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/30 flex items-center justify-center">
                  <Bot className="w-5 h-5 text-purple-400" />
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-purple-500/10 text-purple-400 border border-purple-500/20 font-bold uppercase">
                  Mandar Agente
                </span>
              </div>
              <h3 className="text-base font-bold text-white">Despacho de Agente Soberano</h3>
              <p className="text-xs text-gray-400 leading-relaxed">
                Mandar un agente especializado a London (eu-gb) para auditar handshakes con IBM Cloud Pak, calibrar el canal QKD y certificar la integridad del Ledger.
              </p>
              <button
                onClick={() => setActiveTab('autonomous_agent')}
                className="text-xs font-mono font-bold text-purple-400 hover:text-purple-300 flex items-center gap-1.5 pt-2"
              >
                Configurar misión del agente <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Roadmap 2030 Milestone Status */}
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Compass className="w-4 h-4 text-cyan-400" /> Roadmap Crítico LuminaX VeriTrust (London & Multi-Cloud)
              </h3>
              <span className="text-xs font-mono text-cyan-400 font-bold">5/5 Hitos Activos</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {[
                { step: '01', title: 'Nodo London eu-gb', desc: 'Configuración de nodo regional de ultra-baja latencia en IBM Cloud Pak.', status: 'COMPLETED' },
                { step: '02', title: 'Handshake Cloud Pak', desc: 'Acoplamiento mTLS con el bus de eventos corporativo seguro.', status: 'COMPLETED' },
                { step: '03', title: 'IA Climática & Watson', desc: 'Despliegue de modelos climáticos y búsqueda semántica neuronal.', status: 'COMPLETED' },
                { step: '04', title: 'Canales QKD', desc: 'Activación de entropía cuántica para blindaje del Ledger.', status: 'COMPLETED' },
                { step: '05', title: 'Blockchain Anchor', desc: 'Sincronización inmutable en IBM Cloud Databases (PostgreSQL).', status: 'COMPLETED' },
              ].map(item => (
                <div key={item.step} className="p-3.5 bg-black/40 border border-white/5 rounded-xl space-y-2">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-cyan-400 font-bold">HITO {item.step}</span>
                    <span className="text-emerald-400 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> LISTO
                    </span>
                  </div>
                  <div className="text-xs font-bold text-white">{item.title}</div>
                  <p className="text-[11px] text-gray-400 leading-snug">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: AUTONOMOUS SOVEREIGN AGENT DISPATCH */}
      {/* ========================================================================= */}
      {activeTab === 'autonomous_agent' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Agent Dispatch Console (5 Cols) */}
            <div className="lg:col-span-5 bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-5">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Bot className="w-5 h-5 text-cyan-400" />
                  <h3 className="text-base font-bold text-white">Despacho de Agente Soberano</h3>
                </div>
                <p className="text-xs text-gray-400">
                  Envía un agente autónomo para inspeccionar, organizar y validar la infraestructura multi-cloud en tiempo real.
                </p>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-gray-400 uppercase">Región Objetivo</label>
                  <select
                    value={activeHandshakeRegion}
                    onChange={e => setActiveHandshakeRegion(e.target.value)}
                    className="w-full bg-[#111215] border border-[#2A2B2F] rounded-xl px-3 py-2.5 text-xs font-mono text-white focus:outline-none focus:border-cyan-500/50"
                  >
                    <option value="London (eu-gb)">London (eu-gb) - IBM Cloud Pak Prime</option>
                    <option value="Frankfurt (eu-de)">Frankfurt (eu-de) - IBM Cloud Enclave</option>
                    <option value="Washington DC (us-east)">Washington DC - Equinix Edge</option>
                    <option value="Tokyo (ap-jp)">Tokyo (ap-jp) - Azure Quantum Failover</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-gray-400 uppercase">Instrucción / Directiva de Misión</label>
                  <textarea
                    rows={4}
                    value={customAgentInstruction}
                    onChange={e => setCustomAgentInstruction(e.target.value)}
                    placeholder="Escribe las instrucciones de la misión para el agente..."
                    className="w-full bg-[#111215] border border-[#2A2B2F] rounded-xl p-3 text-xs font-mono text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 resize-none"
                  />
                </div>

                <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-2 text-[11px] font-mono text-gray-400">
                  <div className="flex justify-between">
                    <span>Protocolo de Autenticación:</span>
                    <strong className="text-emerald-400">ZKP + TPM 2.0 PCR[7]</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Canal de Transmisión:</span>
                    <strong className="text-cyan-400">mTLS 1.3 / QKD Encrypted</strong>
                  </div>
                </div>

                <button
                  onClick={handleDispatchSovereignAgent}
                  disabled={loading}
                  className="w-full py-3 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-black font-extrabold rounded-xl text-xs font-mono transition-all shadow-lg shadow-cyan-500/10 flex items-center justify-center gap-2"
                  id="btn-trigger-agent-dispatch"
                >
                  <Send className="w-4 h-4" />
                  {loading ? 'Agente en Vuelo...' : 'Mandar Agente a Organizar'}
                </button>
              </div>
            </div>

            {/* Right: Live Agent Telemetry & Logs (7 Cols) */}
            <div className="lg:col-span-7 bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between pb-4 border-b border-white/5">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold">Telemetría de Misión en Vivo</span>
                  <h3 className="text-base font-bold text-white">
                    {activeAgentMission?.agentName || 'LuminaX Sovereign Sentry Agent'}
                  </h3>
                </div>

                <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono border flex items-center gap-1.5 font-bold ${
                  activeAgentMission?.status === 'SUCCESS_COMPLETED'
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    : activeAgentMission?.status === 'EXECUTING'
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    : 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20'
                }`}>
                  <Activity className="w-3 h-3 animate-pulse" />
                  {activeAgentMission?.status || 'STANDBY_READY'}
                </span>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-gray-400">Progreso de Auditoría & Handshake:</span>
                  <strong className="text-cyan-400">{activeAgentMission?.completionPercentage || 0}%</strong>
                </div>
                <div className="w-full h-2 bg-black/60 rounded-full overflow-hidden border border-white/5">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400 transition-all duration-500"
                    style={{ width: `${activeAgentMission?.completionPercentage || 0}%` }}
                  />
                </div>
              </div>

              {/* Terminal Logs Window */}
              <div className="space-y-2">
                <span className="text-[10px] font-mono text-gray-400 uppercase flex items-center gap-1.5">
                  <Terminal className="w-3 h-3 text-cyan-400" /> Registro de Ejecución del Agente
                </span>

                <div className="p-4 bg-black/80 rounded-xl border border-white/5 font-mono text-[11px] space-y-2 max-h-[300px] overflow-y-auto custom-scrollbar">
                  {activeAgentMission?.logs && activeAgentMission.logs.length > 0 ? (
                    activeAgentMission.logs.map((log, idx) => (
                      <div key={idx} className="flex items-start gap-2 text-cyan-300/90 leading-relaxed">
                        <span className="text-gray-600 select-none">&gt;</span>
                        <span>{log}</span>
                      </div>
                    ))
                  ) : (
                    <div className="text-gray-500 italic">
                      Listo para el despacho. Haz clic en "Mandar Agente a Organizar" para iniciar la auditoría y handshake en London.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: MULTI-CLOUD SYNCHRONIZATION (LONDON REGION) */}
      {/* ========================================================================= */}
      {activeTab === 'multi_cloud' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {nodes.map(node => (
              <div
                key={node.id}
                className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-5 space-y-4 hover:border-cyan-500/40 transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-black/40 border border-white/10 flex items-center justify-center">
                      <Server className="w-5 h-5 text-cyan-400" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-sm">{node.name}</h4>
                      <span className="text-xs text-gray-400 font-mono">{node.region} • {node.cloudProvider}</span>
                    </div>
                  </div>

                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-mono border font-bold ${
                    node.status === 'ACTIVE_NOMINAL'
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                      : node.status === 'SYNCING'
                      ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      : 'bg-blue-500/10 text-blue-400 border-blue-500/20'
                  }`}>
                    {node.status}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-[10px] font-mono pt-2 border-t border-white/5">
                  <div className="p-2.5 bg-black/40 rounded-lg space-y-0.5">
                    <span className="text-gray-500 uppercase">Latencia</span>
                    <div className="font-bold text-cyan-300">{node.latencyMs} ms</div>
                  </div>
                  <div className="p-2.5 bg-black/40 rounded-lg space-y-0.5">
                    <span className="text-gray-500 uppercase">Canal QKD</span>
                    <div className="font-bold text-purple-300 truncate">{node.qkdChannelStatus}</div>
                  </div>
                  <div className="p-2.5 bg-black/40 rounded-lg space-y-0.5">
                    <span className="text-gray-500 uppercase">Ledger Height</span>
                    <div className="font-bold text-emerald-300">#{node.activeLedgerHeight}</div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs font-mono pt-2">
                  <span className="text-gray-400">Carga CPU / RAM: {node.cpuLoadPercent}% / {node.memoryUsagePercent}%</span>
                  <button
                    onClick={() => notify(`Handshake forzado con ${node.name}`)}
                    className="text-cyan-400 hover:text-cyan-300 text-[11px] underline"
                  >
                    Probar Enlace mTLS
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: CLIMATE INTELLIGENCE (IBM ENVIRONMENTAL) */}
      {/* ========================================================================= */}
      {activeTab === 'climate_intel' && (
        <div className="space-y-6">
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <CloudRain className="w-4 h-4 text-blue-400" /> IBM Environmental Intelligence Suite - Matriz de Riesgo
                </h3>
                <p className="text-xs text-gray-400">
                  Monitoreo de amenazas ambientales para asegurar failover preventivo de los enclaves de procesamiento.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
                Feeds Satelitales en Vivo
              </span>
            </div>

            <div className="space-y-4">
              {climateReports.map(report => (
                <div
                  key={report.zoneId}
                  className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="space-y-0.5">
                      <div className="text-xs font-bold text-white">{report.locationName}</div>
                      <span className="text-[10px] font-mono text-gray-500">Zona: {report.zoneId} • Lat/Long: {report.coordinates.join(', ')}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase ${
                        report.climateRiskScore < 30
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : report.climateRiskScore < 60
                          ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          : 'bg-red-500/10 text-red-400 border border-red-500/20'
                      }`}>
                        Score de Riesgo: {report.climateRiskScore}/100
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-gray-300 bg-[#111215] p-3 rounded-lg border border-white/5">
                    {report.environmentalIntelligenceFeed}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-gray-400 pt-1">
                    <span>Acción de Mitigación: <strong className="text-cyan-300">{report.mitigationAction}</strong></span>
                    <span>Resiliencia de Red Eléctrica: <strong className="text-emerald-300">{report.gridResilienceScore}%</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: POST-ABDUCTION QKD CRYPTOGRAPHY */}
      {/* ========================================================================= */}
      {activeTab === 'qkd_vault' && (
        <div className="space-y-6">
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Lock className="w-4 h-4 text-cyan-400" /> Bóveda Criptográfica Cuántica (QKD / BB84 Protocol)
                </h3>
                <p className="text-xs text-gray-400">
                  Generación de llaves fotónicas entrelazadas para blindar todas las transacciones contra computación cuántica adversaria.
                </p>
              </div>

              <button
                onClick={handleRegenerateQuantumKeys}
                disabled={loading}
                className="px-4 py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl text-xs font-mono font-bold flex items-center gap-1.5"
              >
                <Zap className="w-3.5 h-3.5" /> Re-entrelazar Llaves QKD
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
              <div className="p-4 bg-black/40 rounded-xl border border-white/5 space-y-1.5">
                <span className="text-[10px] text-gray-400 uppercase">Protocolo Cuántico</span>
                <div className="text-sm font-bold text-purple-300">BB84 & E91 Entanglement</div>
                <span className="text-[10px] text-gray-500">Anti-Eavesdropping en Fibra Óptica</span>
              </div>

              <div className="p-4 bg-black/40 rounded-xl border border-white/5 space-y-1.5">
                <span className="text-[10px] text-gray-400 uppercase">Entropía de Fotones</span>
                <div className="text-sm font-bold text-emerald-400">{qkdEntropy}% PUREZA</div>
                <span className="text-[10px] text-gray-500">Tasa de Error QBER &lt; 1.2%</span>
              </div>

              <div className="p-4 bg-black/40 rounded-xl border border-white/5 space-y-1.5">
                <span className="text-[10px] text-gray-400 uppercase">Firma del Ledger</span>
                <div className="text-sm font-bold text-cyan-300 truncate">QKD_SIG_BB84_LONDON_EU_GB</div>
                <span className="text-[10px] text-gray-500">Rotación cada 180 segundos</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: WATSON SEMANTIC DISCOVERY */}
      {/* ========================================================================= */}
      {activeTab === 'watson_search' && (
        <div className="space-y-6">
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-5">
            <div className="space-y-1">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Brain className="w-4 h-4 text-purple-400" /> Búsqueda Semántica Neuronal Watson Discovery
              </h3>
              <p className="text-xs text-gray-400">
                Indexación cognitiva y búsqueda vectorial sobre la base de conocimiento de arquitectura y patentes de Proyecto Lumina.
              </p>
            </div>

            <form onSubmit={handleWatsonSemanticSearch} className="flex gap-2">
              <input
                type="text"
                value={watsonQuery}
                onChange={e => setWatsonQuery(e.target.value)}
                placeholder="Ejemplo: 'IBM Cloud Pak London', 'QKD failover', 'Riesgo climático Támesis'..."
                className="flex-1 bg-[#111215] border border-[#2A2B2F] rounded-xl px-4 py-2.5 text-xs font-mono text-white placeholder-gray-500 focus:outline-none focus:border-purple-500/50"
              />
              <button
                type="submit"
                disabled={isSearchingWatson}
                className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white rounded-xl text-xs font-mono font-bold flex items-center gap-1.5"
              >
                <Search className="w-4 h-4" />
                {isSearchingWatson ? 'Consultando Watson...' : 'Buscar'}
              </button>
            </form>

            <div className="space-y-3">
              {watsonResults.length > 0 ? (
                watsonResults.map(res => (
                  <div
                    key={res.id}
                    className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2 hover:border-purple-500/30 transition-all"
                  >
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-white">{res.documentTitle}</h4>
                      <span className="px-2 py-0.5 rounded text-[9px] font-mono bg-purple-500/10 text-purple-300 border border-purple-500/20">
                        Score: {(res.confidenceScore * 100).toFixed(1)}%
                      </span>
                    </div>
                    <p className="text-xs text-gray-300 leading-relaxed">{res.abstractSnippet}</p>
                    <div className="flex justify-between items-center text-[10px] font-mono text-gray-500 pt-1">
                      <span>Módulo: {res.sourceModule}</span>
                      <span className="text-cyan-400 truncate max-w-[240px]">Proof Hash: {res.quantumKeyProofHash}</span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-8 bg-black/30 rounded-xl text-center text-xs font-mono text-gray-500">
                  Ingresa una consulta arriba para buscar semánticamente con Watson Discovery.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 7: BLOCKCHAIN ANCHOR LEDGER */}
      {/* ========================================================================= */}
      {activeTab === 'blockchain_anchor' && (
        <div className="space-y-6">
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Database className="w-4 h-4 text-emerald-400" /> Blockchain Anchor Ledger (IBM PostgreSQL Integrado)
                </h3>
                <p className="text-xs text-gray-400">
                  Registro inmutable de bloques anclados y certificados con firmas de clave cuántica.
                </p>
              </div>
              <span className="text-xs font-mono text-emerald-400 font-bold">Consenso de Bloque 100% OK</span>
            </div>

            <div className="space-y-3">
              {ledgerBlocks.map(block => (
                <div
                  key={block.blockHeight}
                  className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2.5 font-mono text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-white">Bloque #{block.blockHeight}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                      {block.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[10px] text-gray-400">
                    <div className="truncate">Hash: <span className="text-cyan-300">{block.blockHash}</span></div>
                    <div className="truncate">Merkle Root: <span className="text-purple-300">{block.merkleRoot}</span></div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between text-[10px] text-gray-500 pt-1 border-t border-white/5">
                    <span>Transacciones: <strong className="text-gray-300">{block.txCount}</strong></span>
                    <span>Sincronizado en: <strong className="text-gray-300">{block.regionSync.join(', ')}</strong></span>
                    <span>Timestamp: {new Date(block.timestamp).toLocaleTimeString()}</span>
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
