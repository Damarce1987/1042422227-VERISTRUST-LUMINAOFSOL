import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  Lock, 
  Activity, 
  EyeOff, 
  RefreshCw, 
  AlertTriangle, 
  CheckCircle2, 
  Cpu, 
  Server, 
  Database,
  Search,
  Filter,
  Zap,
  Fingerprint,
  Layers,
  ArrowRight,
  Globe
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

// --- Mock Data Generators ---
const generateAuditLogs = () => [
  { id: 'TX-9901', timestamp: new Date().toISOString(), type: 'ROOT_VALIDATION', status: 'VERIFIED', node: 'Node-Alpha-AirGapped' },
  { id: 'TX-9902', timestamp: new Date(Date.now() - 1000).toISOString(), type: 'METADATA_MIRROR', status: 'SYNCED', node: 'Mirror-Proxy-01' },
  { id: 'TX-9903', timestamp: new Date(Date.now() - 2000).toISOString(), type: 'ZKP_ATTESTATION', status: 'PROVED', node: 'Enclave-Shield-X' },
  { id: 'TX-9904', timestamp: new Date(Date.now() - 5000).toISOString(), type: 'FREQ_FILTER', status: 'CLEANED', node: 'Invisibility-Layer' },
  { id: 'TX-9905', timestamp: new Date(Date.now() - 10000).toISOString(), type: 'FLOW_ISOLATION', status: 'ISOLATED', node: 'Root-Inspector' },
];

const generateAnomalyData = () => Array.from({ length: 20 }, (_, i) => ({
  time: i,
  value: Math.floor(Math.random() * 30) + 10,
  noise: Math.floor(Math.random() * 10),
}));

export const VeritrustRootIntegrity: React.FC = () => {
  const [activeLayer, setActiveLayer] = useState<'enclave' | 'mirror' | 'filter' | 'audit'>('enclave');
  const [isScanning, setIsScanning] = useState(false);
  const [anomalyStatus, setAnomalyStatus] = useState<'nominal' | 'warning' | 'alert'>('nominal');
  const [auditLogs, setAuditLogs] = useState(generateAuditLogs());
  const [anomalyData, setAnomalyData] = useState(generateAnomalyData());
  const [zkpProving, setZkpProving] = useState(false);

  // Simulation: Periodic anomaly updates
  useEffect(() => {
    const interval = setInterval(() => {
      setAnomalyData(prev => {
        const newData = [...prev.slice(1), { 
          time: prev[prev.length - 1].time + 1, 
          value: Math.floor(Math.random() * 30) + 10,
          noise: Math.floor(Math.random() * 10)
        }];
        const lastVal = newData[newData.length - 1].value;
        if (lastVal > 35) setAnomalyStatus('alert');
        else if (lastVal > 30) setAnomalyStatus('warning');
        else setAnomalyStatus('nominal');
        return newData;
      });
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const runZkpProof = () => {
    setZkpProving(true);
    setTimeout(() => {
      setZkpProving(false);
      setAuditLogs(prev => [
        { id: `TX-${Math.floor(Math.random() * 9000) + 1000}`, timestamp: new Date().toISOString(), type: 'ZKP_ATTESTATION', status: 'PROVED', node: 'Enclave-Shield-X' },
        ...prev.slice(0, 4)
      ]);
    }, 2000);
  };

  return (
    <div className="space-y-6 text-left">
      {/* Header Section */}
      <div className="bg-gradient-to-br from-[#111827] to-[#1a1c24] border border-[#2A2B2F] rounded-2xl p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 blur-[100px] rounded-full -mr-20 -mt-20 pointer-events-none"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 bg-indigo-500/20 rounded-lg">
              <Shield className="w-6 h-6 text-indigo-400" />
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight">Veritrust Luminaofsol Root Integrity</h1>
          </div>
          <p className="text-gray-400 max-w-2xl text-lg font-medium">
            Arquitectura de resguardo de integridad bancaria con enfoque en anonimato total y soberanía de datos.
          </p>
          <div className="flex flex-wrap gap-4 mt-8">
            <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
              <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse"></div>
              <span className="text-emerald-400 text-xs font-mono font-bold uppercase">Sistema Estanco: Activo</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full">
              <Layers className="w-4 h-4 text-indigo-400" />
              <span className="text-indigo-400 text-xs font-mono font-bold uppercase">Capa Loom-Shield: Operativa</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full">
              <Globe className="w-4 h-4 text-gray-400" />
              <span className="text-gray-400 text-xs font-mono font-bold uppercase">Production Node: Luminaofsol.vercel.app</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Layer Control & Visualizer */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Layer Selector Tabs */}
          <div className="flex bg-[#151619] border border-[#2A2B2F] p-1.5 rounded-xl gap-2">
            {[
              { id: 'enclave', label: 'Enclave Seguro', icon: Lock },
              { id: 'mirror', label: 'Mirroring (Invisibilidad)', icon: EyeOff },
              { id: 'filter', label: 'Filtro de Frecuencia', icon: Filter },
              { id: 'audit', label: 'Auditoría Inmutable', icon: Database },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveLayer(tab.id as any)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-bold transition-all duration-300 ${
                  activeLayer === tab.id 
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' 
                    : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Layer Detail Card */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeLayer}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-[#151619] border border-[#2A2B2F] rounded-xl p-8 min-h-[400px] flex flex-col shadow-xl"
            >
              {activeLayer === 'enclave' && (
                <div className="space-y-6">
                  <div className="flex justify-between items-start">
                    <div>
                      <h2 className="text-2xl font-bold text-white mb-2">Aislamiento en Enclave Protegido</h2>
                      <p className="text-gray-400">La lógica de negocio reside en un entorno air-gapped que opera con ZKP.</p>
                    </div>
                    <button 
                      onClick={runZkpProof}
                      disabled={zkpProving}
                      className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-indigo-900 text-white font-bold rounded-lg transition-colors flex items-center gap-2"
                    >
                      {zkpProving ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Fingerprint className="w-4 h-4" />}
                      {zkpProving ? 'Generando Prueba ZKP...' : 'Ejecutar Validación ZKP'}
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
                    <div className="p-4 bg-black/40 border border-[#2A2B2F] rounded-xl">
                      <span className="text-xs text-gray-500 uppercase font-bold block mb-2">Latencia Ultra Baja</span>
                      <span className="text-3xl font-mono text-emerald-400 font-bold">1.2ms</span>
                    </div>
                    <div className="p-4 bg-black/40 border border-[#2A2B2F] rounded-xl">
                      <span className="text-xs text-gray-500 uppercase font-bold block mb-2">Concurrencia gRPC</span>
                      <span className="text-3xl font-mono text-white font-bold">140k/s</span>
                    </div>
                    <div className="p-4 bg-black/40 border border-[#2A2B2F] rounded-xl">
                      <span className="text-xs text-gray-500 uppercase font-bold block mb-2">Integridad del Root</span>
                      <span className="text-3xl font-mono text-indigo-400 font-bold">100.0%</span>
                    </div>
                  </div>

                  <div className="mt-8 p-6 bg-indigo-500/5 border border-indigo-500/20 rounded-xl relative overflow-hidden">
                    <div className="flex items-start gap-4">
                      <Zap className="w-6 h-6 text-indigo-400 mt-1" />
                      <div>
                        <h4 className="text-white font-bold mb-1">Estatus del Nodo Enclave</h4>
                        <p className="text-gray-400 text-sm">Operando bajo protocolo Loom-Shield. Sin fuga de intenciones detectada.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeLayer === 'mirror' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-white mb-2">Capa de Ofuscación (Mirroring)</h2>
                  <p className="text-gray-400">Minimización de huella digital mediante el procesamiento de ecos de datos validados.</p>
                  
                  <div className="relative h-48 bg-black/40 rounded-xl border border-dashed border-[#2A2B2F] flex items-center justify-center overflow-hidden">
                    <div className="absolute inset-0 flex items-center justify-center opacity-20">
                      <div className="w-64 h-64 border-4 border-indigo-500/30 rounded-full animate-ping"></div>
                    </div>
                    <div className="relative z-10 flex flex-col items-center gap-4">
                      <div className="flex gap-12">
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-12 h-12 bg-[#1A1C24] border border-[#2A2B2F] rounded-full flex items-center justify-center">
                            <Database className="w-5 h-5 text-gray-500" />
                          </div>
                          <span className="text-[10px] text-gray-500 font-bold uppercase">Datos Reales</span>
                        </div>
                        <div className="flex items-center">
                          <ArrowRight className="w-6 h-6 text-indigo-500 animate-pulse" />
                        </div>
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-12 h-12 bg-indigo-500/20 border border-indigo-500/50 rounded-full flex items-center justify-center">
                            <Zap className="w-5 h-5 text-indigo-400" />
                          </div>
                          <span className="text-[10px] text-indigo-400 font-bold uppercase">Espejo (Mirror)</span>
                        </div>
                      </div>
                      <p className="text-xs font-mono text-gray-500 italic">"Operamos únicamente con el eco del valor, no con el valor mismo."</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-xl">
                      <h4 className="text-emerald-400 font-bold text-sm mb-1 uppercase">Invisible a Observadores</h4>
                      <p className="text-gray-400 text-xs italic font-medium">99.99% de reducción en metadatos públicos</p>
                    </div>
                    <div className="p-4 bg-indigo-500/5 border border-indigo-500/20 rounded-xl">
                      <h4 className="text-indigo-400 font-bold text-sm mb-1 uppercase">Soberanía de Datos</h4>
                      <p className="text-gray-400 text-xs italic font-medium">Cifrado SurrealDB Field-Level activo</p>
                    </div>
                  </div>
                </div>
              )}

              {activeLayer === 'filter' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-white mb-2">Filtro de Frecuencia</h2>
                  <p className="text-gray-400">Eliminación de ruido y señales de exposición pública en tiempo real.</p>
                  
                  <div className="h-64 mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={anomalyData}>
                        <defs>
                          <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#222326" vertical={false} />
                        <XAxis dataKey="time" hide />
                        <YAxis hide domain={[0, 50]} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0D0E10', border: '1px solid #2A2B2F', borderRadius: '12px', fontSize: '12px' }}
                          itemStyle={{ color: '#6366f1' }}
                        />
                        <Area type="monotone" dataKey="value" stroke="#6366f1" fillOpacity={1} fill="url(#colorVal)" strokeWidth={3} />
                        <Area type="monotone" dataKey="noise" stroke="#ef4444" fill="transparent" strokeWidth={1} strokeDasharray="5 5" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 bg-rose-500/5 border border-rose-500/20 rounded-xl">
                    <div className="flex items-center gap-3">
                      <Filter className="w-5 h-5 text-rose-400" />
                      <span className="text-sm text-gray-300 font-bold uppercase">Ruido Filtrado Hoy:</span>
                    </div>
                    <span className="text-rose-400 font-mono font-bold">1,244 señales sospechosas</span>
                  </div>
                </div>
              )}

              {activeLayer === 'audit' && (
                <div className="space-y-6">
                  <h2 className="text-2xl font-bold text-white mb-2">Auditoría Interna Inmutable</h2>
                  <p className="text-gray-400">Registros de solo lectura basados en criptografía descentralizada.</p>
                  
                  <div className="space-y-3">
                    {auditLogs.map((log) => (
                      <div key={log.id} className="flex items-center justify-between p-4 bg-black/40 border border-[#2A2B2F] rounded-xl hover:border-indigo-500/50 transition-colors group">
                        <div className="flex items-center gap-4">
                          <div className={`p-2 rounded-lg ${log.status === 'VERIFIED' || log.status === 'PROVED' ? 'bg-emerald-500/10' : 'bg-indigo-500/10'}`}>
                            {log.status === 'VERIFIED' ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <Shield className="w-4 h-4 text-indigo-400" />}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-white font-mono text-sm font-bold tracking-tight">{log.id}</span>
                              <span className="px-2 py-0.5 bg-[#1A1C24] text-[9px] text-gray-500 font-bold border border-[#2A2B2F] rounded uppercase">
                                {log.type}
                              </span>
                            </div>
                            <span className="text-[10px] text-gray-500 font-mono">{log.timestamp}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] font-mono text-gray-400 block">{log.node}</span>
                          <span className={`text-[10px] font-bold uppercase ${log.status === 'VERIFIED' ? 'text-emerald-400' : 'text-indigo-400'}`}>
                            {log.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <button className="w-full py-3 bg-[#1A1C24] border border-[#2A2B2F] rounded-xl text-gray-400 text-xs font-bold uppercase hover:bg-white/5 transition-all">
                    Ver Archivo Completo (Solo Lectura)
                  </button>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Right Column: Metrics & Alerts */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Anomaly Status Card */}
          <div className={`p-6 rounded-2xl border transition-all duration-500 ${
            anomalyStatus === 'nominal' ? 'bg-emerald-500/5 border-emerald-500/20 shadow-emerald-500/5' :
            anomalyStatus === 'warning' ? 'bg-amber-500/5 border-amber-500/20 shadow-amber-500/5' :
            'bg-rose-500/5 border-rose-500/20 shadow-rose-500/10'
          }`}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-white uppercase tracking-tight">Monitoreo de Anomalías</h3>
              <Activity className={`w-5 h-5 ${
                anomalyStatus === 'nominal' ? 'text-emerald-400' :
                anomalyStatus === 'warning' ? 'text-amber-400' :
                'text-rose-400'
              }`} />
            </div>
            
            <div className="flex flex-col items-center gap-4 py-4">
              <div className="relative">
                <div className={`w-32 h-32 rounded-full border-4 flex items-center justify-center transition-all duration-500 ${
                  anomalyStatus === 'nominal' ? 'border-emerald-500/20 shadow-[0_0_40px_rgba(16,185,129,0.1)]' :
                  anomalyStatus === 'warning' ? 'border-amber-500/20 shadow-[0_0_40px_rgba(245,158,11,0.1)]' :
                  'border-rose-500/20 shadow-[0_0_40px_rgba(244,63,94,0.1)]'
                }`}>
                  <span className={`text-4xl font-mono font-bold ${
                    anomalyStatus === 'nominal' ? 'text-emerald-400' :
                    anomalyStatus === 'warning' ? 'text-amber-400' :
                    'text-rose-400'
                  }`}>
                    {anomalyStatus === 'nominal' ? 'SAFE' : anomalyStatus === 'warning' ? 'RISK' : 'ALERT'}
                  </span>
                </div>
              </div>
              <p className="text-gray-400 text-sm text-center font-medium">
                {anomalyStatus === 'nominal' ? 'Root Integrity estable. Sin anomalías en flujo.' :
                 anomalyStatus === 'warning' ? 'Detectada fluctuación de frecuencia fuera de rango.' :
                 'Alerta crítica: Intento de exposición de metadatos aislado.'}
              </p>
            </div>
          </div>

          {/* Infrastructure Stats */}
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 shadow-xl">
            <h3 className="text-sm font-bold text-gray-500 uppercase tracking-widest mb-6">Infraestructura Air-Gapped</h3>
            <div className="space-y-4">
              {[
                { label: 'Nodos de Inspección', value: '12 Activos', icon: Cpu, color: 'text-indigo-400' },
                { label: 'Encriptación SurrealDB', value: 'AES-256-GCM', icon: Lock, color: 'text-emerald-400' },
                { label: 'Protocolo de Red', value: 'Go gRPC / TLS 1.3', icon: Server, color: 'text-blue-400' },
                { label: 'Capa de Invisibilidad', value: '99.9% Estanqueidad', icon: EyeOff, color: 'text-purple-400' },
              ].map((stat, i) => (
                <div key={i} className="flex items-center justify-between p-3 bg-black/20 rounded-xl border border-transparent hover:border-[#2A2B2F] transition-all">
                  <div className="flex items-center gap-3">
                    <stat.icon className={`w-4 h-4 ${stat.color}`} />
                    <span className="text-xs font-bold text-gray-400 uppercase">{stat.label}</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-white">{stat.value}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Roadmap Info */}
          <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-2xl p-6 shadow-xl">
            <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-widest mb-4">Roadmap Veritrust</h3>
            <div className="space-y-3">
              {[
                'Despliegue de nodos de inspección',
                'Implementación de filtro de frecuencia',
                'Integración de validación de integridad',
                'Configuración de mirroring invisible',
                'Auditoría estanqueidad post-despliegue'
              ].map((step, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${i < 3 ? 'bg-indigo-600 text-white' : 'bg-[#151619] border border-[#2A2B2F] text-gray-600'}`}>
                    <span className="text-[10px] font-bold">{i + 1}</span>
                  </div>
                  <span className={`text-xs font-medium ${i < 3 ? 'text-gray-200' : 'text-gray-500'}`}>{step}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

      </div>

      {/* Footer Branding */}
      <div className="pt-12 pb-6 text-center border-t border-[#2A2B2F]">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Shield className="w-5 h-5 text-indigo-500" />
          <span className="text-xl font-bold text-white tracking-tighter">VERITRUST LUMINAOFSOL</span>
        </div>
        <p className="text-gray-500 text-xs font-mono uppercase tracking-[0.2em]">
          Zero-Knowledge Root Integrity Architecture © 2026
        </p>
      </div>
    </div>
  );
};
