import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Wallet, 
  FileText, 
  Activity, 
  CheckCircle2, 
  Lock, 
  Server, 
  Search, 
  Zap, 
  RefreshCw, 
  Globe, 
  Cpu, 
  ArrowUpRight, 
  BarChart3, 
  Database, 
  Copy, 
  Check, 
  KeyRound, 
  Users, 
  Layers, 
  AlertTriangle, 
  Sparkles,
  Download,
  Filter
} from 'lucide-react';

interface WalletSyncItem {
  id: string;
  name: string;
  address: string;
  chain: 'SOLANA' | 'ETHEREUM' | 'BITCOIN' | 'POLYGON';
  balanceUsd: number;
  status: 'SYNCED' | 'SYNCING' | 'ATTENTION';
  lastBlock: number;
}

interface PaymentEvidence {
  id: string;
  txHash: string;
  sender: string;
  recipient: string;
  amount: number;
  asset: string;
  timestamp: string;
  zkProof: string;
  status: 'VERIFIED' | 'PENDING' | 'REJECTED';
  provider: string;
}

interface KycRecord {
  id: string;
  entityName: string;
  country: string;
  riskScore: number; // 0-100
  amlStatus: 'PASSED' | 'REVIEW' | 'FLAGGED';
  travelRule: 'COMPLIANT' | 'EXEMPT' | 'PENDING';
  lastAudit: string;
}

interface EventMeshMetric {
  event: string;
  latencyMs: number;
  throughputTps: number;
  hash: string;
  timestamp: string;
}

export const LuminaxGlobalReserveLedger: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'OVERVIEW' | 'WALLETS' | 'AUDIT_PROOF' | 'KYC_AML' | 'EVENT_MESH'>('OVERVIEW');
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [assetFilter, setAssetFilter] = useState<string>('ALL');

  // Stats state
  const [totalReserveUsd, setTotalReserveUsd] = useState(1482930420);
  const [liveTps, setLiveTps] = useState(18420);
  const [zkVerificationsCount, setZkVerificationsCount] = useState(992841);
  const [complianceScore, setComplianceScore] = useState(99.8);

  // Wallet list
  const [wallets, setWallets] = useState<WalletSyncItem[]>([
    { id: 'w-1', name: 'Treasury Vault Alpha', address: 'PaymEPK2oqwT9TXAVfadjztH2H6KfLEB9Hhd5Q5frvP', chain: 'SOLANA', balanceUsd: 482910000, status: 'SYNCED', lastBlock: 284910291 },
    { id: 'w-2', name: 'Cold Reserve Ethereum #1', address: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', chain: 'ETHEREUM', balanceUsd: 590200000, status: 'SYNCED', lastBlock: 19842109 },
    { id: 'w-3', name: 'Bitcoin Liquidity Node', address: 'bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh', chain: 'BITCOIN', balanceUsd: 280120000, status: 'SYNCED', lastBlock: 852104 },
    { id: 'w-4', name: 'Polygon Settlement Pool', address: '0x3F5CE5FBFe3E9af3971dD833D26bA9b5C936f0bE', chain: 'POLYGON', balanceUsd: 129700420, status: 'SYNCED', lastBlock: 60281920 }
  ]);

  // Evidence Ledger
  const [evidences, setEvidences] = useState<PaymentEvidence[]>([
    {
      id: 'PE-9841',
      txHash: '0x8f2a41d9c73e1b0922f3e8412891f94c03b11892c9022394a1b029283f129c81',
      sender: 'LGRL-Vault-US-East',
      recipient: 'Supplier-Global-Logistics-SA',
      amount: 1250000,
      asset: 'USDC-Solana',
      timestamp: new Date().toLocaleTimeString(),
      zkProof: 'zk-proof-circom-0x9812a4b88f',
      status: 'VERIFIED',
      provider: 'AWS Global Accelerator / CockroachDB'
    },
    {
      id: 'PE-9842',
      txHash: '0x12b49c00e1293a127f311100f912e84122100e42f9011a00a1200c921f00a911',
      sender: 'Node-Europe-Frankfurt',
      recipient: 'Quantum-Cloud-Provider-GmbH',
      amount: 480000,
      asset: 'USDT-Ethereum',
      timestamp: new Date(Date.now() - 30000).toLocaleTimeString(),
      zkProof: 'zk-proof-circom-0x12a9f4c330',
      status: 'VERIFIED',
      provider: 'gRPC / Go Microservices'
    },
    {
      id: 'PE-9843',
      txHash: '0x55018a32b0019283f88d1209e9921c4311009822a9011400e9812c33d1100d21',
      sender: 'APAC-Treasury-Tokyo',
      recipient: 'Semiconductor-Materials-Inc',
      amount: 3100000,
      asset: 'SOL-Wrapped',
      timestamp: new Date(Date.now() - 75000).toLocaleTimeString(),
      zkProof: 'zk-proof-circom-0x77c128f990',
      status: 'VERIFIED',
      provider: 'CockroachDB Multi-Region'
    }
  ]);

  // KYC/AML records
  const [kycRecords] = useState<KycRecord[]>([
    { id: 'KYC-001', entityName: 'Lumina Industrial Corp (Global)', country: 'USA / Delaware', riskScore: 2, amlStatus: 'PASSED', travelRule: 'COMPLIANT', lastAudit: '2026-08-10' },
    { id: 'KYC-002', entityName: 'Nexus Tech Financial GmbH', country: 'Germany / Frankfurt', riskScore: 5, amlStatus: 'PASSED', travelRule: 'COMPLIANT', lastAudit: '2026-08-09' },
    { id: 'KYC-003', entityName: 'Andean Quantum Materials S.A.C.', country: 'Peru / Lima', riskScore: 8, amlStatus: 'PASSED', travelRule: 'COMPLIANT', lastAudit: '2026-08-08' },
    { id: 'KYC-004', entityName: 'Sora Energy Holdings Ltd', country: 'Japan / Tokyo', riskScore: 4, amlStatus: 'PASSED', travelRule: 'COMPLIANT', lastAudit: '2026-08-10' }
  ]);

  // Event mesh live feed
  const [events, setEvents] = useState<EventMeshMetric[]>([
    { event: 'EVENT_WALLET_SYNC_ACK', latencyMs: 1.2, throughputTps: 18450, hash: '0x99a1...38f', timestamp: new Date().toLocaleTimeString() },
    { event: 'EVENT_CIRCOM_ZK_VERIFIED', latencyMs: 0.8, throughputTps: 18420, hash: '0x12d3...e81', timestamp: new Date().toLocaleTimeString() },
    { event: 'EVENT_COCKROACH_COMMIT_OK', latencyMs: 2.1, throughputTps: 18410, hash: '0x77c2...a19', timestamp: new Date().toLocaleTimeString() }
  ]);

  // Live simulation ticker
  useEffect(() => {
    const timer = setInterval(() => {
      // Simulate live balance & TPS fluctuation
      setLiveTps(prev => Math.floor(18000 + Math.random() * 1200));
      setZkVerificationsCount(prev => prev + 1);
      setTotalReserveUsd(prev => prev + Math.floor((Math.random() - 0.4) * 1500));

      // Append new event
      const newEventTypes = ['EVENT_EVIDENCE_HASH_SEALED', 'EVENT_GRPC_PAYLOAD_ROUTED', 'EVENT_AML_AUTOMATED_PASS', 'EVENT_ZK_PROOF_GEN_OK'];
      const chosenEvent = newEventTypes[Math.floor(Math.random() * newEventTypes.length)];
      
      setEvents(prev => [
        {
          event: chosenEvent,
          latencyMs: +(Math.random() * 2 + 0.5).toFixed(2),
          throughputTps: Math.floor(18000 + Math.random() * 1200),
          hash: '0x' + Math.random().toString(16).substring(2, 10) + '...' + Math.random().toString(16).substring(2, 6),
          timestamp: new Date().toLocaleTimeString()
        },
        ...prev.slice(0, 14)
      ]);
    }, 3500);

    return () => clearInterval(timer);
  }, []);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(text);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const handleGenerateProof = () => {
    const newProof: PaymentEvidence = {
      id: `PE-${Math.floor(1000 + Math.random() * 9000)}`,
      txHash: '0x' + Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join(''),
      sender: 'LGRL-Reserve-Node-' + Math.floor(Math.random() * 10),
      recipient: 'Vendor-Partner-Encrypted-' + Math.floor(Math.random() * 100),
      amount: Math.floor(50000 + Math.random() * 5000000),
      asset: 'USDC-Solana-ZK',
      timestamp: new Date().toLocaleTimeString(),
      zkProof: 'zk-proof-circom-0x' + Math.random().toString(16).substring(2, 12),
      status: 'VERIFIED',
      provider: 'CockroachDB Global Cluster'
    };

    setEvidences(prev => [newProof, ...prev]);
  };

  return (
    <div className="flex flex-col h-full bg-[#07080A] text-gray-100 font-sans selection:bg-amber-500/30 overflow-hidden">
      
      {/* Top Main Banner & Global Stats */}
      <div className="bg-gradient-to-r from-[#0C0D11] via-[#12141A] to-[#0C0D11] border-b border-amber-500/20 p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-b from-amber-500/10 via-emerald-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="p-2 bg-gradient-to-br from-amber-500 to-yellow-600 rounded-xl shadow-lg shadow-amber-500/20 text-black">
                <Database className="w-6 h-6 animate-pulse" />
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                Luminax Global Reserve Ledger (LGRL)
              </h1>
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold uppercase tracking-wider">
                ● Live Global Mesh
              </span>
            </div>
            <p className="text-xs text-gray-400 max-w-2xl leading-relaxed">
              Orquestación descentralizada de activos financieros con transparencia total, evidencia de pagos inmutable mediante hashing asimétrico, ZK-Proofs y sincronización distribuida en tiempo real (CockroachDB & gRPC).
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono text-xs">
            <div className="bg-black/50 p-3 rounded-xl border border-white/10">
              <span className="text-[10px] text-gray-400 block uppercase font-sans">Reservas Totales</span>
              <span className="text-sm sm:text-base font-bold text-amber-400">
                ${totalReserveUsd.toLocaleString()}
              </span>
            </div>

            <div className="bg-black/50 p-3 rounded-xl border border-white/10">
              <span className="text-[10px] text-gray-400 block uppercase font-sans">Event Mesh TPS</span>
              <span className="text-sm sm:text-base font-bold text-emerald-400">
                {liveTps.toLocaleString()} <span className="text-[10px] font-normal text-emerald-500/80">req/s</span>
              </span>
            </div>

            <div className="bg-black/50 p-3 rounded-xl border border-white/10">
              <span className="text-[10px] text-gray-400 block uppercase font-sans">Atestaciones ZK</span>
              <span className="text-sm sm:text-base font-bold text-blue-400">
                {zkVerificationsCount.toLocaleString()}
              </span>
            </div>

            <div className="bg-black/50 p-3 rounded-xl border border-white/10">
              <span className="text-[10px] text-gray-400 block uppercase font-sans">Cumplimiento KYC</span>
              <span className="text-sm sm:text-base font-bold text-purple-400">
                {complianceScore}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="bg-[#0C0D11]/90 backdrop-blur-md border-b border-white/10 px-6 py-2.5">
        <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto scrollbar-none text-xs font-mono">
          {[
            { id: 'OVERVIEW', label: 'Resumen Ejecutivo', icon: Activity },
            { id: 'WALLETS', label: 'Sincronización Billeteras', icon: Wallet },
            { id: 'AUDIT_PROOF', label: 'Evidencia de Pagos & Hashing', icon: Lock },
            { id: 'KYC_AML', label: 'Cumplimiento KYC / AML', icon: ShieldCheck },
            { id: 'EVENT_MESH', label: 'Bus de Eventos (gRPC/NATS)', icon: Cpu }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all whitespace-nowrap ${
                  isActive 
                    ? 'bg-amber-500/15 text-amber-400 border border-amber-500/30 font-bold shadow-md' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-gray-400'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main View Area */}
      <div className="flex-1 overflow-y-auto p-6 max-w-7xl mx-auto w-full space-y-6">
        <AnimatePresence mode="wait">
          
          {/* OVERVIEW TAB */}
          {activeTab === 'OVERVIEW' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Architecture Stack Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-5 bg-[#0F1117] border border-white/10 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Server className="w-4 h-4" /> Microservicios Go + gRPC
                    </span>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono">
                      Hexagonal
                    </span>
                  </div>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    Motor asíncrono con arquitectura hexagonal de alta frecuencia, enrutando transacciones financieras globales con latencia sub-milisegundo.
                  </p>
                  <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-gray-400">
                    <span>Nodos Activos:</span>
                    <span className="text-white font-bold">12 Regiones AWS</span>
                  </div>
                </div>

                <div className="p-5 bg-[#0F1117] border border-white/10 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Database className="w-4 h-4" /> CockroachDB Global SQL
                    </span>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono">
                      Consistent
                    </span>
                  </div>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    Persistencia distribuida multi-región garantizando consistencia ACID sin punto único de falla para registros contables críticos.
                  </p>
                  <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-gray-400">
                    <span>Replicación:</span>
                    <span className="text-white font-bold">Consenso Raft</span>
                  </div>
                </div>

                <div className="p-5 bg-[#0F1117] border border-white/10 rounded-2xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                      <Lock className="w-4 h-4" /> Zero-Knowledge (Circom ZK)
                    </span>
                    <span className="text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded font-mono">
                      Privacy Mirroring
                    </span>
                  </div>
                  <p className="text-xs text-gray-300 leading-relaxed">
                    Pruebas de conocimiento cero que validan la legitimidad del saldo y el pago sin exponer identidades ni montos sensibles en público.
                  </p>
                  <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] font-mono text-gray-400">
                    <span>Atestaciones:</span>
                    <span className="text-white font-bold">Circom Snarkjs</span>
                  </div>
                </div>
              </div>

              {/* Roadmap & Milestones */}
              <div className="p-6 bg-[#0F1117] border border-white/10 rounded-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h2 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-400" /> Hoja de Ruta LGRL 2026 - 2030
                  </h2>
                  <span className="text-xs font-mono text-emerald-400">Fase 3 de 5 Completada</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs font-mono">
                  {[
                    { step: '01', title: 'Nodo Integración', desc: 'Billeteras asimétricas & cifrado', status: 'COMPLETE' },
                    { step: '02', title: 'Motor Reconciliación', desc: 'Evidencia de pago por hashing', status: 'COMPLETE' },
                    { step: '03', title: 'Bus de Eventos', desc: 'gRPC & NATS Event Mesh', status: 'IN_PROGRESS' },
                    { step: '04', title: 'Reportabilidad', desc: 'Auditoría para proveedores', status: 'UPCOMING' },
                    { step: '05', title: 'Soberanía Final', desc: 'Control total del usuario', status: 'UPCOMING' }
                  ].map((m, idx) => (
                    <div 
                      key={idx} 
                      className={`p-3.5 rounded-xl border ${
                        m.status === 'COMPLETE' 
                          ? 'bg-emerald-950/20 border-emerald-500/30 text-emerald-300' 
                          : m.status === 'IN_PROGRESS'
                          ? 'bg-amber-950/20 border-amber-500/40 text-amber-300'
                          : 'bg-black/40 border-white/5 text-gray-500'
                      }`}
                    >
                      <span className="text-[10px] font-bold block mb-1">FASE {m.step}</span>
                      <h3 className="font-bold text-white text-xs mb-1">{m.title}</h3>
                      <p className="text-[10px] text-gray-400 font-sans leading-tight">{m.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* WALLETS TAB */}
          {activeTab === 'WALLETS' && (
            <motion.div
              key="wallets"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white font-mono flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-amber-400" /> Billeteras Digitales Sincronizadas
                  </h2>
                  <p className="text-xs text-gray-400">Sincronización asíncrona de nodos de reserva globales.</p>
                </div>
                <button 
                  onClick={() => {
                    setWallets(prev => prev.map(w => ({ ...w, lastBlock: w.lastBlock + 1 })));
                  }}
                  className="px-3 py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-lg text-xs font-mono flex items-center gap-1.5 transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Forzar Sync de Bloque
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {wallets.map(w => (
                  <div key={w.id} className="p-5 bg-[#0F1117] border border-white/10 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <span className="p-2 bg-white/5 rounded-lg border border-white/10 text-amber-400 font-mono font-bold text-xs">
                          {w.chain}
                        </span>
                        <div>
                          <h3 className="text-xs font-bold text-white">{w.name}</h3>
                          <span className="text-[10px] font-mono text-gray-400 block">Bloque: #{w.lastBlock.toLocaleString()}</span>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        ● {w.status}
                      </span>
                    </div>

                    <div className="bg-black/50 p-3 rounded-xl border border-white/5 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-mono text-gray-400 block">DIRECCIÓN PÚBLICA</span>
                        <code className="text-xs font-mono text-emerald-300">{w.address.substring(0, 16)}...{w.address.substring(w.address.length - 8)}</code>
                      </div>
                      <button 
                        onClick={() => copyToClipboard(w.address)}
                        className="p-1.5 hover:bg-white/10 rounded text-gray-400 hover:text-white transition-colors"
                      >
                        {copiedHash === w.address ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs font-mono pt-1">
                      <span className="text-gray-400">Balance Contable:</span>
                      <span className="text-amber-400 font-bold">${w.balanceUsd.toLocaleString()} USD</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* AUDIT PROOF & HASHING TAB */}
          {activeTab === 'AUDIT_PROOF' && (
            <motion.div
              key="audit"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-white font-mono flex items-center gap-2">
                    <Lock className="w-5 h-5 text-emerald-400" /> Evidencia de Pagos por Hashing Inmutable
                  </h2>
                  <p className="text-xs text-gray-400">Certificados criptográficos ZK de atestación financiera.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(evidences, null, 2));
                      const downloadAnchor = document.createElement('a');
                      downloadAnchor.setAttribute("href", dataStr);
                      downloadAnchor.setAttribute("download", `lgrl_evidences_${Date.now()}.json`);
                      document.body.appendChild(downloadAnchor);
                      downloadAnchor.click();
                      downloadAnchor.remove();
                    }}
                    className="px-3 py-2 bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 rounded-xl text-xs font-mono flex items-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" /> Exportar JSON
                  </button>
                  <button
                    onClick={handleGenerateProof}
                    className="px-4 py-2 bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-mono font-bold text-xs rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
                  >
                    <Zap className="w-4 h-4 fill-black" /> Generar Nueva Evidencia ZK
                  </button>
                </div>
              </div>

              {/* Search & Filter Bar */}
              <div className="flex flex-col sm:flex-row gap-3 bg-[#0F1117] p-3 rounded-xl border border-white/10">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Buscar por ID, remitente, destinatario o hash..."
                    className="w-full bg-black/50 border border-white/10 rounded-lg pl-9 pr-3 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-amber-500/50"
                  />
                </div>
                <select
                  value={assetFilter}
                  onChange={e => setAssetFilter(e.target.value)}
                  className="bg-black/50 border border-white/10 rounded-lg px-3 py-1.5 text-xs font-mono text-gray-300 focus:outline-none focus:border-amber-500/50"
                >
                  <option value="ALL">Todos los Activos</option>
                  <option value="USDC-Solana">USDC-Solana</option>
                  <option value="USDT-Ethereum">USDT-Ethereum</option>
                  <option value="SOL-Wrapped">SOL-Wrapped</option>
                </select>
              </div>

              <div className="space-y-3">
                {evidences
                  .filter(ev => {
                    const matchesSearch = 
                      ev.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      ev.sender.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      ev.recipient.toLowerCase().includes(searchQuery.toLowerCase()) ||
                      ev.txHash.toLowerCase().includes(searchQuery.toLowerCase());
                    const matchesAsset = assetFilter === 'ALL' || ev.asset.includes(assetFilter);
                    return matchesSearch && matchesAsset;
                  })
                  .map(ev => (
                  <div key={ev.id} className="p-4 bg-[#0F1117] border border-white/10 rounded-2xl space-y-2 font-mono text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/5 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded font-bold">
                          {ev.id}
                        </span>
                        <span className="text-gray-300 font-sans font-bold">{ev.sender} → {ev.recipient}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-emerald-400 font-bold">${ev.amount.toLocaleString()} ({ev.asset})</span>
                        <span className="text-[10px] bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/30">
                          {ev.status}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] pt-1">
                      <div>
                        <span className="text-gray-500 block">HASH DE LA TRANSACCIÓN (SHA-256):</span>
                        <code className="text-amber-300/90 break-all">{ev.txHash}</code>
                      </div>
                      <div>
                        <span className="text-gray-500 block">CIRCOM ZK-PROOF CERTIFICATE:</span>
                        <code className="text-blue-300/90 break-all">{ev.zkProof}</code>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-gray-500 pt-1">
                      <span>Procesado por: {ev.provider}</span>
                      <span>Hora: {ev.timestamp}</span>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* KYC / AML TAB */}
          {activeTab === 'KYC_AML' && (
            <motion.div
              key="kyc"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white font-mono flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-purple-400" /> Monitoreo KYC / AML & Travel Rule
                  </h2>
                  <p className="text-xs text-gray-400">Verificación normativa en tiempo real para entidades corporativas.</p>
                </div>
              </div>

              <div className="bg-[#0F1117] border border-white/10 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs font-mono">
                    <thead>
                      <tr className="bg-black/60 border-b border-white/10 text-gray-400">
                        <th className="p-3">ID Entidad</th>
                        <th className="p-3">Nombre Corporativo</th>
                        <th className="p-3">Jurisdicción</th>
                        <th className="p-3">Riesgo IA</th>
                        <th className="p-3">Estatus AML</th>
                        <th className="p-3">Travel Rule</th>
                        <th className="p-3">Última Auditoría</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {kycRecords.map(k => (
                        <tr key={k.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="p-3 text-amber-400 font-bold">{k.id}</td>
                          <td className="p-3 font-sans font-semibold text-white">{k.entityName}</td>
                          <td className="p-3 text-gray-400">{k.country}</td>
                          <td className="p-3">
                            <span className="text-emerald-400 font-bold">{k.riskScore}/100</span>
                          </td>
                          <td className="p-3">
                            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-bold">
                              {k.amlStatus}
                            </span>
                          </td>
                          <td className="p-3">
                            <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded font-bold">
                              {k.travelRule}
                            </span>
                          </td>
                          <td className="p-3 text-gray-400">{k.lastAudit}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {/* EVENT MESH TAB */}
          {activeTab === 'EVENT_MESH' && (
            <motion.div
              key="eventmesh"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white font-mono flex items-center gap-2">
                    <Cpu className="w-5 h-5 text-blue-400" /> Bus de Eventos gRPC / NATS Event Mesh
                  </h2>
                  <p className="text-xs text-gray-400">Flujo distribuido de eventos financieros de alta frecuencia.</p>
                </div>
                <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20">
                  Latencia Promedio: ~1.2 ms
                </span>
              </div>

              <div className="bg-black/80 border border-white/10 rounded-2xl p-4 space-y-2 font-mono text-xs">
                <div className="flex justify-between text-[10px] text-gray-500 border-b border-white/10 pb-2">
                  <span>EVENTO DISPARADO</span>
                  <span>LATENCIA</span>
                  <span>THROUGHPUT</span>
                  <span>HASH VERIFICADOR</span>
                  <span>HORA</span>
                </div>

                <div className="space-y-1.5 max-h-[360px] overflow-y-auto pr-1">
                  {events.map((e, idx) => (
                    <div key={idx} className="flex flex-wrap items-center justify-between p-2 bg-white/[0.02] border border-white/5 rounded">
                      <span className="text-amber-400 font-bold">{e.event}</span>
                      <span className="text-emerald-400">{e.latencyMs} ms</span>
                      <span className="text-blue-400">{e.throughputTps} tps</span>
                      <span className="text-gray-400">{e.hash}</span>
                      <span className="text-gray-500">{e.timestamp}</span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

    </div>
  );
};
