import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Server,
  Database,
  Lock,
  Globe,
  Cpu,
  Layers,
  Activity,
  Zap,
  Eye,
  EyeOff,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Terminal,
  Send,
  FileText,
  Building2,
  Key,
  Radio,
  ExternalLink,
  ChevronRight,
  ArrowRight,
  Clock,
  Fingerprint,
  TrendingUp,
  Boxes
} from 'lucide-react';

export interface OffshoreNode {
  id: string;
  location: string;
  flag: string;
  jurisdiction: string;
  role: string;
  status: 'OPERATIONAL' | 'SHIELDED' | 'ROUTING';
  latencyMs: number;
  uptime: string;
  tunnelType: string;
  encryption: string;
  activeTunnels: number;
}

export interface EnterpriseAuditLog {
  id: string;
  timestamp: string;
  event: string;
  category: 'SECURITY' | 'ZERO_TRUST' | 'FINANCE_E2E' | 'FLOW_FILTER' | 'NODE_MESH';
  severity: 'INFO' | 'PROTECTED' | 'ROTATION';
  merkleHash: string;
  node: string;
  metadataStored: boolean;
}

export interface SegregatedVault {
  id: string;
  name: string;
  purpose: string;
  jurisdiction: string;
  balanceUsd: number;
  currencySplit: string;
  encryptionMode: string;
  status: 'LOCKED' | 'ARMED' | 'ISOLATED';
}

export const LuminaOfSolEnterpriseEcosystem: React.FC = () => {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<'iceberg' | 'nodes' | 'finance' | 'flow_filter' | 'audit_logs' | 'roadmap'>('iceberg');

  // Real-time dynamic state
  const [stealthModeActive, setStealthModeActive] = useState<boolean>(true);
  const [frequencyHz, setFrequencyHz] = useState<number>(64);
  const [packetPaddingLevel, setPacketPaddingLevel] = useState<number>(85);
  const [jitterMs, setJitterMs] = useState<number>(12);
  const [selectedIcebergLevel, setSelectedIcebergLevel] = useState<'ALL' | 'VISIBLE' | 'FLOTATION' | 'INVISIBLE'>('ALL');
  const [anycastReRouteActive, setAnycastReRouteActive] = useState<boolean>(false);
  const [copyFeedback, setCopyFeedback] = useState<string | null>(null);

  // Financial E2E Transaction simulator state
  const [sourceVault, setSourceVault] = useState<string>('VAULT-OPS-01');
  const [targetVault, setTargetVault] = useState<string>('VAULT-COLD-02');
  const [transferAmount, setTransferAmount] = useState<number>(25000);
  const [isSimulatingTx, setIsSimulatingTx] = useState<boolean>(false);
  const [lastTxReceipt, setLastTxReceipt] = useState<{
    txId: string;
    hash: string;
    e2eCipher: string;
    dynamicToken: string;
    timestamp: string;
  } | null>(null);

  // Offshore Nodes Data
  const [nodes, setNodes] = useState<OffshoreNode[]>([
    {
      id: 'NODE-CH-01',
      location: 'Zúrich, Suiza',
      flag: '🇨🇭',
      jurisdiction: 'Swiss Federal Act on Data Protection (FADP)',
      role: 'Bóveda Criptográfica y Gestión de Claves Maestras',
      status: 'OPERATIONAL',
      latencyMs: 11,
      uptime: '99.999%',
      tunnelType: 'WireGuard Dynamic Mesh',
      encryption: 'AES-256-GCM + Ed25519',
      activeTunnels: 128
    },
    {
      id: 'NODE-IS-02',
      location: 'Reikiavik, Islandia',
      flag: '🇮🇸',
      jurisdiction: 'Icelandic Data Protection & Freedom of Info Act',
      role: 'Logs de Auditoría Silenciosos e Inmutabilidad Sharded',
      status: 'SHIELDED',
      latencyMs: 17,
      uptime: '99.998%',
      tunnelType: 'IPsec Post-Quantum Guard',
      encryption: 'Kyber-768 + AES-256',
      activeTunnels: 94
    },
    {
      id: 'NODE-SG-03',
      location: 'Singapur (Central Hub)',
      flag: '🇸🇬',
      jurisdiction: 'Monetary Authority of Singapore (MAS) Framework',
      role: 'Gateway de Liquidación Financiera Anycast L7',
      status: 'ROUTING',
      latencyMs: 13,
      uptime: '100%',
      tunnelType: 'Multi-Cloud Anycast BGP',
      encryption: 'ChaCha20-Poly1305',
      activeTunnels: 210
    },
    {
      id: 'NODE-PA-04',
      location: 'Ciudad de Panamá',
      flag: '🇵🇦',
      jurisdiction: 'Ley 81 de Protección de Datos Personales',
      role: 'Segregación Total de Activos & Custodia Fría Offshore',
      status: 'OPERATIONAL',
      latencyMs: 21,
      uptime: '99.995%',
      tunnelType: 'Zero-Trace Stealth Proxy',
      encryption: 'AES-256-CTR + HMAC-SHA512',
      activeTunnels: 64
    }
  ]);

  // Segregated Vaults
  const vaults: SegregatedVault[] = [
    {
      id: 'VAULT-OPS-01',
      name: 'Bóveda de Operaciones Comerciales',
      purpose: 'Liquidación diaria de servicios, APIs y proveedores',
      jurisdiction: 'Singapur',
      balanceUsd: 485000,
      currencySplit: '60% USDC / 20% LMA / 20% EUR',
      encryptionMode: 'AES-256 Multi-Key Ring',
      status: 'ARMED'
    },
    {
      id: 'VAULT-COLD-02',
      name: 'Reserva Estratégica Soberana (Cold Vault)',
      purpose: 'Custodia institucional a largo plazo fuera de jurisdicción de riesgo',
      jurisdiction: 'Suiza',
      balanceUsd: 3250000,
      currencySplit: '50% Sol / 30% BTC / 20% LMA',
      encryptionMode: 'Threshold Ed25519 (3-de-5 M-of-N)',
      status: 'LOCKED'
    },
    {
      id: 'VAULT-ESCROW-03',
      name: 'Bóveda de Compensación y Arbitraje',
      purpose: 'Garantías RWA de predictibilidad mineral y contratos smart',
      jurisdiction: 'Panamá',
      balanceUsd: 920000,
      currencySplit: '100% RWA Synthetic Stablecoin',
      encryptionMode: 'ZKP Timelock Zero-Leak',
      status: 'ISOLATED'
    }
  ];

  // Logs de Auditoría Silenciosos
  const [auditLogs, setAuditLogs] = useState<EnterpriseAuditLog[]>([
    {
      id: 'LOG-8819A',
      timestamp: '2026-09-11 18:14:02 UTC',
      event: 'Rotación de túnel WireGuard efímero entre nodo Zúrich e Islandia sin retención de metadatos',
      category: 'NODE_MESH',
      severity: 'ROTATION',
      merkleHash: '0x3f7b...e912a7',
      node: 'NODE-CH-01',
      metadataStored: false
    },
    {
      id: 'LOG-8818B',
      timestamp: '2026-09-11 18:12:45 UTC',
      event: 'Filtrado Anycast Capa 7 bloqueó 1,420 sondeos de escaneo de puertos en borde de Singapur',
      category: 'SECURITY',
      severity: 'PROTECTED',
      merkleHash: '0x81ca...73bf21',
      node: 'NODE-SG-03',
      metadataStored: false
    },
    {
      id: 'LOG-8817C',
      timestamp: '2026-09-11 18:09:11 UTC',
      event: 'Transacción E2E cifrada validada mediante Token MFA dinámico con máscara de identidad',
      category: 'FINANCE_E2E',
      severity: 'INFO',
      merkleHash: '0x55bc...4419ad',
      node: 'NODE-PA-04',
      metadataStored: false
    },
    {
      id: 'LOG-8816D',
      timestamp: '2026-09-11 18:05:30 UTC',
      event: 'Inyección de padding estocástico en buffer de red: supresión de firmas temporales activa',
      category: 'FLOW_FILTER',
      severity: 'PROTECTED',
      merkleHash: '0x992e...110bf8',
      node: 'ALL-ANYCAST',
      metadataStored: false
    }
  ]);

  // Handle Anycast Re-route test
  const triggerAnycastReRoute = () => {
    setAnycastReRouteActive(true);
    setTimeout(() => {
      setNodes(prev =>
        prev.map(n => ({
          ...n,
          latencyMs: Math.max(8, Math.round(n.latencyMs * (0.85 + Math.random() * 0.2)))
        }))
      );
      setAuditLogs(prev => [
        {
          id: `LOG-${Date.now().toString(36).toUpperCase()}`,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC',
          event: 'Re-enrutamiento preventivo Anycast BGP ejecutado con éxito. Rutas de baja latencia re-balanceadas.',
          category: 'ZERO_TRUST',
          severity: 'ROTATION',
          merkleHash: '0x' + Math.random().toString(16).substring(2, 10) + '...' + Math.random().toString(16).substring(2, 8),
          node: 'ANYCAST-GLOBAL',
          metadataStored: false
        },
        ...prev
      ]);
      setAnycastReRouteActive(false);
    }, 1200);
  };

  // Simulate E2E Encrypted Financial Tx
  const handleExecuteE2ETx = () => {
    setIsSimulatingTx(true);
    setTimeout(() => {
      const generatedHash = '0x' + Array.from({ length: 16 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
      const generatedToken = 'DYN-' + Math.random().toString(36).substring(2, 8).toUpperCase();
      const generatedCipher = 'AES256GCM-' + Math.random().toString(36).substring(2, 10).toUpperCase();

      const receipt = {
        txId: 'E2E-TX-' + Math.random().toString(36).substring(2, 7).toUpperCase(),
        hash: generatedHash,
        e2eCipher: generatedCipher,
        dynamicToken: generatedToken,
        timestamp: new Date().toISOString()
      };

      setLastTxReceipt(receipt);
      setIsSimulatingTx(false);

      setAuditLogs(prev => [
        {
          id: `LOG-${Date.now().toString(36).toUpperCase()}`,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19) + ' UTC',
          event: `Transferencia E2E autorizada por $${transferAmount.toLocaleString()} USD entre ${sourceVault} y ${targetVault}. Firma efímera validada.`,
          category: 'FINANCE_E2E',
          severity: 'INFO',
          merkleHash: generatedHash.substring(0, 8) + '...' + generatedHash.substring(generatedHash.length - 6),
          node: 'NODE-CH-01',
          metadataStored: false
        },
        ...prev
      ]);
    }, 1100);
  };

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopyFeedback(label);
    setTimeout(() => setCopyFeedback(null), 2500);
  };

  // Roadmap Items
  const roadmapItems = [
    {
      phase: 1,
      title: 'Despliegue de la capa de acceso seguro mediante proxies de perfil bajo',
      description: 'Enrutamiento Anycast global con proxies BGP de baja firma acústica y digital, impidiendo el reconocimiento de red externo.',
      progress: 100,
      status: 'COMPLETADO',
      deliverables: ['Proxies Anycast de baja firma', 'Filtro anti-escaneo de puertos', 'Certificados mTLS efímeros']
    },
    {
      phase: 2,
      title: 'Configuración de almacenamiento de datos en jurisdicciones con leyes de privacidad robustas',
      description: 'Clústeres fragmentados (sharded) en Suiza, Islandia y Panamá con cifrado en reposo AES-256 GCM y separación estricta de llaves.',
      progress: 95,
      status: 'OPERACIONAL',
      deliverables: ['Shard en Zúrich (FADP)', 'Shard en Reikiavik (Freedom of Info)', 'Zero-Knowledge Key Ring']
    },
    {
      phase: 3,
      title: 'Implementación del protocolo de comunicación profesional sin trazas de metadatos',
      description: 'Ofuscación de encabezados TCP/UDP, supresión de fingerprints TLS y adición de paquetes señuelo (packet padding).',
      progress: 88,
      status: 'EN EJECUCIÓN',
      deliverables: ['Packet Padding Estocástico', 'Supresión de huellas JA3/JA4', 'Túneles WireGuard de rotación horaria']
    },
    {
      phase: 4,
      title: 'Establecimiento de nodos de control financiero con segregación de cuentas',
      description: 'Separación criptográfica de tesorería operativa, fondos de liquidación comercial y bóvedas frías fuera del perímetro de riesgo.',
      progress: 82,
      status: 'EN EJECUCIÓN',
      deliverables: ['Segregación M-of-N', 'Puentes de liquidación E2E', 'Integración LMA/Solana SPL']
    },
    {
      phase: 5,
      title: 'Auditoría continua de seguridad con monitoreo de eventos silencioso',
      description: 'Pipeline de observabilidad sin persistencia de estado personal ni IPs de usuarios; solo hashes Merkle inmutables y verificables.',
      progress: 75,
      status: 'ACTIVO CONTINUO',
      deliverables: ['Silent Event Stream', 'Atestación remota de silicio', 'Árbol Merkle de integridad ética']
    }
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 space-y-6 text-slate-200">
      {/* Top Banner / Identity */}
      <div className="bg-slate-900/90 border border-emerald-500/30 rounded-2xl p-6 shadow-2xl backdrop-blur-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20"></div>

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                <ShieldCheck className="w-3.5 h-3.5" />
                BLINDAJE EMPRESARIAL ACTIVO
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/20 text-blue-300 border border-blue-500/30">
                <Globe className="w-3.5 h-3.5" />
                ANYCAST LAYER 7 & ZERO-TRUST
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                <Lock className="w-3.5 h-3.5" />
                AES-256 GCM OFFSHORE
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
              LuminaOfSol Enterprise Ecosystem
            </h1>
            <p className="text-emerald-400 font-medium text-base sm:text-lg">
              Arquitectura de resiliencia empresarial y blindaje tecnológico de alto rendimiento.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <button
              onClick={triggerAnycastReRoute}
              disabled={anycastReRouteActive}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all border ${
                anycastReRouteActive
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200 animate-pulse'
                  : 'bg-slate-800 hover:bg-slate-700/80 border-slate-700 text-white'
              }`}
            >
              <RefreshCw className={`w-4 h-4 ${anycastReRouteActive ? 'animate-spin' : ''}`} />
              {anycastReRouteActive ? 'Re-enrutando Anycast BGP...' : 'Re-balancear Anycast BGP'}
            </button>
            <div className="bg-slate-950/80 border border-slate-800 rounded-xl px-4 py-2 text-right">
              <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Estado de Red</div>
              <div className="text-sm font-bold text-emerald-400 flex items-center justify-end gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                100% INTACTO (0 BRECHAS)
              </div>
            </div>
          </div>
        </div>

        {/* Stack Overview Bar */}
        <div className="mt-6 pt-5 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 text-xs">
          <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/60">
            <div className="text-slate-400 font-mono">FRONTEND</div>
            <div className="text-white font-semibold mt-0.5">Next.js Ofuscado</div>
            <div className="text-[10px] text-emerald-400/80">Renderizado Estático</div>
          </div>
          <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/60">
            <div className="text-slate-400 font-mono">BACKEND</div>
            <div className="text-white font-semibold mt-0.5">Microservicios Go</div>
            <div className="text-[10px] text-emerald-400/80">Distribuido Global</div>
          </div>
          <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/60">
            <div className="text-slate-400 font-mono">DATABASE</div>
            <div className="text-white font-semibold mt-0.5">Offshore Sharded</div>
            <div className="text-[10px] text-emerald-400/80">Cifrado AES-256 GCM</div>
          </div>
          <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/60">
            <div className="text-slate-400 font-mono">AUTH & MFA</div>
            <div className="text-white font-semibold mt-0.5">Tokens Dinámicos</div>
            <div className="text-[10px] text-emerald-400/80">Máscara de Identidad</div>
          </div>
          <div className="bg-slate-950/60 p-2.5 rounded-lg border border-slate-800/60 col-span-2 sm:col-span-1">
            <div className="text-slate-400 font-mono">DEPLOYMENT</div>
            <div className="text-white font-semibold mt-0.5">Cloud Agnóstico</div>
            <div className="text-[10px] text-emerald-400/80">Anycast BGP + WAF L7</div>
          </div>
        </div>
      </div>

      {/* Navigation Pills */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {[
          { id: 'iceberg', label: 'Arquitectura Iceberg', icon: Layers },
          { id: 'nodes', label: 'Nodos Offshore & Red Go', icon: Server },
          { id: 'finance', label: 'Núcleo Financiero E2E', icon: Lock },
          { id: 'flow_filter', label: 'Filtro de Frecuencia & Tráfico', icon: Sliders },
          { id: 'audit_logs', label: 'Logs de Auditoría Silenciosos', icon: Terminal },
          { id: 'roadmap', label: 'Roadmap de Resiliencia 2026-2030', icon: TrendingUp }
        ].map(tab => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                isSelected
                  ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                  : 'bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: ARQUITECTURA ICEBERG */}
      {activeTab === 'iceberg' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Concept Explanation */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-emerald-400" />
                  Arquitectura de Iceberg: Doble Plano de Defensa
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  La estructura técnica divide las operaciones en dos planos independientes: una fachada visible corporativa estándar y un núcleo criptográfico invisible no correlacionable.
                </p>
              </div>
              <div className="flex items-center gap-2 bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
                {(['ALL', 'VISIBLE', 'FLOTATION', 'INVISIBLE'] as const).map(lvl => (
                  <button
                    key={lvl}
                    onClick={() => setSelectedIcebergLevel(lvl)}
                    className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                      selectedIcebergLevel === lvl
                        ? 'bg-emerald-500 text-slate-950 font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {lvl === 'ALL' ? 'Todos los Planos' : lvl === 'VISIBLE' ? 'Capa Visible' : lvl === 'FLOTATION' ? 'Flotación (L7)' : 'Núcleo Invisible'}
                  </button>
                ))}
              </div>
            </div>

            {/* Iceberg Interactive Diagram */}
            <div className="space-y-4">
              {/* Plano 1: Capa Visible Profesional */}
              {(selectedIcebergLevel === 'ALL' || selectedIcebergLevel === 'VISIBLE') && (
                <div className="bg-gradient-to-r from-sky-950/40 to-slate-900/60 border border-sky-500/30 rounded-xl p-5 relative overflow-hidden">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-sky-500/20 text-sky-300 border border-sky-500/30">
                          SUPERFICIE • 20% VISIBLE
                        </span>
                        <h3 className="text-base font-bold text-white">Capa Visible Profesional</h3>
                      </div>
                      <p className="text-xs text-slate-300 max-w-2xl">
                        Superficie expuesta a internet público y clientes comerciales. Cumple con estándares corporativos, normativas fiscales y documentación API convencional.
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-2">
                        {[
                          'Portal Next.js con ofuscación de código',
                          'APIs REST públicas y documentación Swagger',
                          'Facturación fiscal y compliance tributario',
                          'Puntos de enlace con partners bancarios'
                        ].map((item, idx) => (
                          <div key={idx} className="bg-slate-950/70 p-2.5 rounded-lg border border-sky-500/20 text-xs text-sky-100 flex items-center gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                            {item}
                          </div>
                        ))}
                      </div>
                    </div>
                    <Eye className="w-8 h-8 text-sky-400/40 shrink-0 hidden sm:block" />
                  </div>
                </div>
              )}

              {/* Línea de Flotación */}
              {(selectedIcebergLevel === 'ALL' || selectedIcebergLevel === 'FLOTATION') && (
                <div className="relative py-2 flex items-center justify-center">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t-2 border-dashed border-emerald-500/40"></div>
                  </div>
                  <div className="relative bg-slate-950 px-4 py-1 rounded-full border border-emerald-500/50 text-[11px] font-mono text-emerald-300 flex items-center gap-2 shadow-lg">
                    <Zap className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                    LÍNEA DE FLOTACIÓN: Cifrado E2E • Enrutamiento Anycast BGP • WAF Capa 7
                  </div>
                </div>
              )}

              {/* Plano 2: Núcleo Interno Invisible */}
              {(selectedIcebergLevel === 'ALL' || selectedIcebergLevel === 'INVISIBLE') && (
                <div className="bg-gradient-to-r from-emerald-950/40 to-slate-950 border border-emerald-500/40 rounded-xl p-5 relative overflow-hidden shadow-2xl">
                  <div className="flex items-start justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          SUB-SUPERFICIE • 80% INVISIBLE
                        </span>
                        <h3 className="text-base font-bold text-white">Núcleo Interno Invisible & Nodos Offshore</h3>
                      </div>
                      <p className="text-xs text-slate-300 max-w-2xl">
                        Infraestructura protegida que opera fuera de jurisdicciones de alto riesgo. Comunica los servicios exclusivamente mediante túneles WireGuard/IPsec sin retención de metadatos ni logs de usuario.
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 pt-2">
                        {[
                          'Microservicios en Go (Golang) distribuidos',
                          'Bases de datos Sharded con AES-256 en Suiza/Islandia',
                          'Túneles VPN dinámicos con Zero-Trust',
                          'Filtro de frecuencia de datos anti-análisis'
                        ].map((item, idx) => (
                          <div key={idx} className="bg-slate-950/80 p-2.5 rounded-lg border border-emerald-500/30 text-xs text-emerald-100 flex items-center gap-2">
                            <Lock className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            {item}
                          </div>
                        ))}
                      </div>
                    </div>
                    <EyeOff className="w-8 h-8 text-emerald-400/40 shrink-0 hidden sm:block" />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Quick Resiliency Assessment Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-white">Resistencia a Reversión y Censura</h4>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Los nodos operan en jurisdicciones con amparo legal de privacidad (FADP Suiza, Ley Islandesa y Ley 81 de Panamá). Cualquier contingencia local activa el aislamiento automático del nodo sin afectar el núcleo.
              </p>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  <Fingerprint className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-white">Enmascaramiento de Identidad Dinámica</h4>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                El usuario y los administradores interactúan mediante identidades sintéticas rotativas sustentadas en Zero-Knowledge Proofs (ZKP), impidiendo la correlación de hábitos transaccionales.
              </p>
            </div>

            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  <Sliders className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-white">Defensa Contra Análisis de Tráfico</h4>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                El generador de paquetes con padding estocástico mantiene un flujo constante de telecomunicación independientemente de si hay actividad real o latente, neutralizando el espionaje de paquetes.
              </p>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 2: NODOS OFFSHORE & RED GO */}
      {activeTab === 'nodes' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Server className="w-5 h-5 text-emerald-400" />
                  Malla Global de Microservicios Go (Golang)
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Nodos de cómputo distribuidos geográficamente en jurisdicciones neutrales y de alta privacidad.
                </p>
              </div>
              <div className="text-xs font-mono text-slate-400 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
                Latencia Promedio Anycast: <span className="text-emerald-400 font-bold">14.2 ms</span>
              </div>
            </div>

            {/* Nodes Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {nodes.map(node => (
                <div
                  key={node.id}
                  className="bg-slate-950 border border-slate-800 hover:border-emerald-500/40 rounded-xl p-5 transition-all space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-lg">{node.flag}</span>
                        <h3 className="text-base font-bold text-white">{node.location}</h3>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          {node.id}
                        </span>
                      </div>
                      <p className="text-xs text-emerald-400/90 font-medium mt-1">{node.role}</p>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded text-[10px] font-bold ${
                        node.status === 'OPERATIONAL'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : node.status === 'SHIELDED'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                      }`}
                    >
                      {node.status}
                    </span>
                  </div>

                  <div className="bg-slate-900/90 rounded-lg p-3 space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-400">
                      <span>Jurisdicción Legal:</span>
                      <span className="text-white font-medium text-right">{node.jurisdiction}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Protocolo Túnel:</span>
                      <span className="text-emerald-400 font-mono">{node.tunnelType}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Cifrado de Capa:</span>
                      <span className="text-slate-300 font-mono">{node.encryption}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                    <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800/60">
                      <div className="text-[10px] text-slate-400">Latencia</div>
                      <div className="text-sm font-bold text-white">{node.latencyMs} ms</div>
                    </div>
                    <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800/60">
                      <div className="text-[10px] text-slate-400">Uptime</div>
                      <div className="text-sm font-bold text-emerald-400">{node.uptime}</div>
                    </div>
                    <div className="bg-slate-900/60 p-2 rounded-lg border border-slate-800/60">
                      <div className="text-[10px] text-slate-400">Túneles Activos</div>
                      <div className="text-sm font-bold text-cyan-400">{node.activeTunnels}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 3: NÚCLEO FINANCIERO E2E */}
      {activeTab === 'finance' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Segregated Vaults Display */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Lock className="w-5 h-5 text-emerald-400" />
                Segregación Institucional de Cuentas & Bóvedas
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Aislamiento físico y lógico de capitales para impedir la exposición conjunta en caso de litigios o eventos imprevistos.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {vaults.map(v => (
                <div key={v.id} className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono text-emerald-400 font-semibold">{v.id}</span>
                      <h3 className="text-base font-bold text-white mt-0.5">{v.name}</h3>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-800 text-slate-300">
                      {v.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">{v.purpose}</p>

                  <div className="bg-slate-900/90 p-3 rounded-lg space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-400">Jurisdicción:</span>
                      <span className="text-white font-medium">{v.jurisdiction}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Balance Asignado:</span>
                      <span className="text-emerald-400 font-bold font-mono">
                        ${v.balanceUsd.toLocaleString()} USD
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-400">Composición:</span>
                      <span className="text-slate-300">{v.currencySplit}</span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-slate-800">
                      <span className="text-slate-400">Cifrado:</span>
                      <span className="text-purple-300 font-mono text-[11px]">{v.encryptionMode}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Interactive E2E Transfer Simulator */}
          <div className="bg-slate-900/80 border border-emerald-500/30 rounded-2xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <Key className="w-5 h-5 text-emerald-400" />
                  Simulador de Transferencia Financiera Cifrada de Extremo a Extremo
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Ejecuta pagos o rebalanceos entre bóvedas sin propagar metadatos bancarios estándar ni números de cuenta visibles.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded text-xs font-mono bg-emerald-500/10 text-emerald-300 border border-emerald-500/20">
                AES-256-GCM + ZKP TOKEN
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1.5">Bóveda de Origen</label>
                <select
                  value={sourceVault}
                  onChange={e => setSourceVault(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="VAULT-OPS-01">VAULT-OPS-01 (Operaciones - Singapur)</option>
                  <option value="VAULT-COLD-02">VAULT-COLD-02 (Reserva Soberana - Suiza)</option>
                  <option value="VAULT-ESCROW-03">VAULT-ESCROW-03 (Compensación - Panamá)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1.5">Bóveda de Destino</label>
                <select
                  value={targetVault}
                  onChange={e => setTargetVault(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="VAULT-COLD-02">VAULT-COLD-02 (Reserva Soberana - Suiza)</option>
                  <option value="VAULT-OPS-01">VAULT-OPS-01 (Operaciones - Singapur)</option>
                  <option value="VAULT-ESCROW-03">VAULT-ESCROW-03 (Compensación - Panamá)</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1.5">Monto de Liquidación (USD)</label>
                <input
                  type="number"
                  value={transferAmount}
                  onChange={e => setTransferAmount(Number(e.target.value))}
                  step="5000"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                onClick={handleExecuteE2ETx}
                disabled={isSimulatingTx}
                className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50"
              >
                {isSimulatingTx ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Cifrando Paquete y Ofuscando Metadatos...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    Ejecutar Transferencia E2E con Máscara de Identidad
                  </>
                )}
              </button>
            </div>

            {/* Last Transaction Receipt */}
            {lastTxReceipt && (
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-slate-950 border border-emerald-500/40 rounded-xl p-4 space-y-2 text-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Comprobante de Liquidación E2E Generado
                  </span>
                  <span className="font-mono text-slate-400 text-[10px]">{lastTxReceipt.timestamp}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 font-mono text-[11px] pt-1">
                  <div className="bg-slate-900 p-2 rounded">
                    <span className="text-slate-500 block text-[9px]">ID TRANSACCIÓN:</span>
                    <span className="text-white">{lastTxReceipt.txId}</span>
                  </div>
                  <div className="bg-slate-900 p-2 rounded">
                    <span className="text-slate-500 block text-[9px]">HASH MERKLE INMUTABLE:</span>
                    <span className="text-emerald-400">{lastTxReceipt.hash}</span>
                  </div>
                  <div className="bg-slate-900 p-2 rounded">
                    <span className="text-slate-500 block text-[9px]">TOKEN DINÁMICO ZKP:</span>
                    <span className="text-purple-300">{lastTxReceipt.dynamicToken}</span>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      )}

      {/* TAB 4: FILTRO DE FRECUENCIA & CONTROL DE FLUJO */}
      {activeTab === 'flow_filter' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Sliders className="w-5 h-5 text-emerald-400" />
                Filtro de Frecuencia de Datos & Blindaje Anti-Análisis de Tráfico
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Modula la tasa de paquetes y agrega ruido estocástico deliberado para impedir que atacantes externos deduzcan volúmenes o momentos de actividad mediante análisis estadístico.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Slider 1: Frecuencia de Modulación */}
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-white">Frecuencia Base (Hz)</span>
                  <span className="text-xs font-mono font-bold text-emerald-400">{frequencyHz} Hz</span>
                </div>
                <input
                  type="range"
                  min="16"
                  max="128"
                  value={frequencyHz}
                  onChange={e => setFrequencyHz(Number(e.target.value))}
                  className="w-full accent-emerald-500"
                />
                <p className="text-[11px] text-slate-400">
                  Controla la cadencia de emisión de latidos de sincronización entre microservicios.
                </p>
              </div>

              {/* Slider 2: Packet Padding */}
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-white">Nivel de Packet Padding (%)</span>
                  <span className="text-xs font-mono font-bold text-blue-400">{packetPaddingLevel}%</span>
                </div>
                <input
                  type="range"
                  min="20"
                  max="100"
                  value={packetPaddingLevel}
                  onChange={e => setPacketPaddingLevel(Number(e.target.value))}
                  className="w-full accent-blue-500"
                />
                <p className="text-[11px] text-slate-400">
                  Agrega bytes sintéticos cifrados a cada carga útil para forzar un tamaño uniforme de paquete (MTU estandarizado).
                </p>
              </div>

              {/* Slider 3: Jitter Temporal */}
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-white">Jitter Estocástico</span>
                  <span className="text-xs font-mono font-bold text-purple-400">±{jitterMs} ms</span>
                </div>
                <input
                  type="range"
                  min="2"
                  max="40"
                  value={jitterMs}
                  onChange={e => setJitterMs(Number(e.target.value))}
                  className="w-full accent-purple-500"
                />
                <p className="text-[11px] text-slate-400">
                  Introduce variaciones aleatorias de microsegundos en la entrega para neutralizar la correlación de tiempo.
                </p>
              </div>
            </div>

            {/* Live Traffic Simulation Wave */}
            <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  Espectro de Flujo de Datos Ofuscado (Canal Anycast WireGuard)
                </span>
                <span className="text-[11px] font-mono text-emerald-400">
                  ESTADO: EMISIÓN CONTINUA / RUIDO INSERTADO
                </span>
              </div>

              <div className="h-28 w-full bg-slate-900/60 rounded-lg p-3 flex items-end justify-between gap-1 overflow-hidden">
                {Array.from({ length: 36 }).map((_, i) => {
                  const baseHeight = 25 + Math.sin((i + frequencyHz) * 0.4) * 20;
                  const noise = (Math.sin(i * 1.7) * packetPaddingLevel) / 4;
                  const heightPercent = Math.min(95, Math.max(15, baseHeight + noise));
                  return (
                    <div
                      key={i}
                      style={{ height: `${heightPercent}%` }}
                      className={`w-full rounded-t transition-all duration-300 ${
                        i % 2 === 0 ? 'bg-emerald-500/70' : 'bg-cyan-500/60'
                      }`}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 5: LOGS DE AUDITORÍA SILENCIOSOS */}
      {activeTab === 'audit_logs' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-emerald-400" />
                  Logs de Auditoría Silenciosos e Inmutables
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Registro criptográfico con encadenamiento tipo Merkle. Estrictamente sin almacenamiento de intenciones ni IPs personales.
                </p>
              </div>

              <button
                onClick={() => {
                  const exportContent = JSON.stringify(auditLogs, null, 2);
                  const blob = new Blob([exportContent], { type: 'application/json' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `luminaofsol-silent-audit-${Date.now()}.json`;
                  a.click();
                }}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center gap-2 border border-slate-700 transition-all self-start sm:self-auto"
              >
                <FileText className="w-4 h-4 text-emerald-400" />
                Descargar Registro Inmutable (JSON)
              </button>
            </div>

            <div className="space-y-3">
              {auditLogs.map(log => (
                <div
                  key={log.id}
                  className="bg-slate-950 border border-slate-800/80 rounded-xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-emerald-400">{log.id}</span>
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          log.severity === 'ROTATION'
                            ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                            : log.severity === 'PROTECTED'
                            ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                            : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        }`}
                      >
                        {log.severity}
                      </span>
                      <span className="text-[10px] text-slate-500 font-mono">{log.node}</span>
                    </div>
                    <p className="text-white font-medium">{log.event}</p>
                    <div className="text-[10px] text-slate-400 flex items-center gap-3">
                      <span>Hash Merkle: <span className="font-mono text-slate-300">{log.merkleHash}</span></span>
                      <span>•</span>
                      <span className="text-emerald-400">Zero-Metadata: Confirmado</span>
                    </div>
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 whitespace-nowrap self-end sm:self-center">
                    {log.timestamp}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 6: ROADMAP 2026-2030 */}
      {activeTab === 'roadmap' && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                Roadmap de Blindaje & Resiliencia Empresarial 2026 - 2030
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Fases estratégicas de despliegue, auditoría y consolidación de soberanía de infraestructura corporativa.
              </p>
            </div>

            <div className="space-y-4">
              {roadmapItems.map(item => (
                <div
                  key={item.phase}
                  className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center justify-center">
                        {item.phase}
                      </span>
                      <h3 className="text-base font-bold text-white">{item.title}</h3>
                    </div>
                    <span
                      className={`px-2.5 py-0.5 rounded text-xs font-bold self-start sm:self-auto ${
                        item.status === 'COMPLETADO'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                      }`}
                    >
                      {item.status} ({item.progress}%)
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{item.description}</p>

                  <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-emerald-500 to-cyan-400 h-full rounded-full transition-all duration-500"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>

                  <div className="pt-2 flex flex-wrap gap-2">
                    {item.deliverables.map((deliv, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-md text-[11px] bg-slate-900 text-slate-300 border border-slate-800 flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        {deliv}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};
