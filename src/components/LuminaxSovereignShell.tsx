import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  Lock, 
  EyeOff, 
  Cpu, 
  Database, 
  Activity, 
  Fingerprint, 
  Terminal, 
  Network, 
  Zap,
  HardDrive,
  FileText,
  AlertCircle,
  CheckCircle2,
  Settings,
  RefreshCw,
  Layers,
  ChevronRight
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

// --- Mock Data Generators ---
const generatePrivacyPulseData = () => Array.from({ length: 24 }, (_, i) => ({
  time: `${i}:00`,
  integrity: 95 + Math.random() * 5,
  entropy: Math.random() * 10,
}));

const roadmapSteps = [
  { id: 1, title: 'Core Liquidación Rust (Tokio)', status: 'COMPLETED', desc: 'Refactorización del core de liquidación con alta disponibilidad.' },
  { id: 2, title: 'Lumina Oráculos en Tiempo Real', status: 'IN_PROGRESS', desc: 'Validación de riesgos predictivos y auditoría inmutable.' },
  { id: 3, title: 'Despliegue Bridge API (mTLS)', status: 'PENDING', desc: 'Endpoints seguros para terceros y OpenAPI Universal SDK.' },
  { id: 4, title: 'Lumina Sovereign & Tokenización', status: 'PENDING', desc: 'Tokenización de activos en la capa de liquidación.' },
  { id: 5, title: 'Auditoría de Seguridad & Carga', status: 'PENDING', desc: 'Auditoría de seguridad y pruebas de carga masiva en Kubernetes.' },
];

export const LuminaxSovereignShell: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'monitor' | 'mirror' | 'ip' | 'settings'>('monitor');
  const [isMirrorModeActive, setIsMirrorModeActive] = useState(true);
  const [encryptionLevel, setEncryptionLevel] = useState(256);
  const [pulseData, setPulseData] = useState(generatePrivacyPulseData());
  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setPulseData(prev => [
        ...prev.slice(1),
        { 
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
          integrity: 95 + Math.random() * 5,
          entropy: Math.random() * 10
        }
      ]);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const triggerScan = () => {
    setIsScanning(true);
    setTimeout(() => setIsScanning(false), 3000);
  };

  return (
    <div className="space-y-6 text-left max-w-7xl mx-auto">
      {/* Sovereign Header */}
      <div className="bg-[#0A0B0E] border border-[#1C1E26] rounded-2xl p-8 relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-blue-500/5 blur-[120px] rounded-full -mr-40 -mt-40 pointer-events-none"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl shadow-lg shadow-blue-500/5">
              <Shield className="w-8 h-8 text-blue-400" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-white tracking-tight">LuminaX Sovereign Shell</h1>
              <p className="text-gray-400 font-medium mt-1">Privacidad Soberana & Blindaje Cognitivo</p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-4 mt-8">
            <div className="flex items-center gap-2 px-4 py-2 bg-blue-500/10 border border-blue-500/20 rounded-lg">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
              <span className="text-blue-400 text-[10px] font-mono font-bold uppercase tracking-widest">AES-GCM-256 Active</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-[#1C1E26] border border-[#2A2D3A] rounded-lg">
              <Terminal className="w-4 h-4 text-gray-500" />
              <span className="text-gray-500 text-[10px] font-mono font-bold uppercase tracking-widest">Sandbox: Isolated</span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 bg-[#1C1E26] border border-[#2A2D3A] rounded-lg">
              <Network className="w-4 h-4 text-gray-500" />
              <span className="text-gray-500 text-[10px] font-mono font-bold uppercase tracking-widest">Z-Knowledge Node</span>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Navigation Sidebar */}
        <div className="xl:col-span-3 space-y-4">
          <div className="bg-[#0D0E12] border border-[#1C1E26] p-2 rounded-2xl flex flex-col gap-1 shadow-xl">
            {[
              { id: 'monitor', label: 'Real-time Audit', icon: Activity },
              { id: 'mirror', label: 'Mirror Mode', icon: EyeOff },
              { id: 'ip', label: 'DNDA Assets', icon: FileText },
              { id: 'settings', label: 'Encryption Ops', icon: Settings },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-bold transition-all ${
                  activeTab === tab.id 
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-500/20' 
                    : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          <div className="bg-gradient-to-br from-blue-900/10 to-transparent border border-blue-500/10 p-6 rounded-2xl">
            <h3 className="text-xs font-bold text-blue-400 uppercase tracking-[0.2em] mb-4">Sovereign Roadmap</h3>
            <div className="space-y-4">
              {roadmapSteps.map((step) => (
                <div key={step.id} className="flex gap-3">
                  <div className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                    step.status === 'COMPLETED' ? 'bg-blue-400' :
                    step.status === 'IN_PROGRESS' ? 'bg-amber-400 animate-pulse' :
                    'bg-gray-700'
                  }`} />
                  <div>
                    <p className={`text-[11px] font-bold ${step.status === 'PENDING' ? 'text-gray-600' : 'text-gray-300'}`}>{step.title}</p>
                    <p className="text-[9px] text-gray-500 font-medium leading-tight">{step.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="xl:col-span-9 space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="bg-[#0D0E12] border border-[#1C1E26] rounded-2xl p-8 min-h-[500px] shadow-2xl relative overflow-hidden"
            >
              {activeTab === 'monitor' && (
                <div className="space-y-8">
                  <div className="flex justify-between items-center">
                    <div>
                      <h2 className="text-2xl font-bold text-white tracking-tight">Privacidad en Tiempo Real</h2>
                      <p className="text-gray-400 text-sm">Detección de intrusos y fugas de datos en la red privada.</p>
                    </div>
                    <button 
                      onClick={triggerScan}
                      disabled={isScanning}
                      className="px-6 py-2.5 bg-[#1C1E26] hover:bg-[#2A2D3A] border border-[#2A2D3A] rounded-xl text-white text-xs font-bold transition-all flex items-center gap-2"
                    >
                      {isScanning ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Activity className="w-3 h-3" />}
                      {isScanning ? 'Sincronizando Malla...' : 'Iniciar Auditoría de Red'}
                    </button>
                  </div>

                  <div className="h-64 mt-4">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={pulseData}>
                        <defs>
                          <linearGradient id="colorIntegrity" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1C1E26" vertical={false} />
                        <XAxis dataKey="time" hide />
                        <YAxis hide domain={[0, 110]} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#0A0B0E', border: '1px solid #1C1E26', borderRadius: '12px', fontSize: '10px' }}
                          labelClassName="text-gray-500"
                        />
                        <Area type="monotone" dataKey="integrity" stroke="#3b82f6" fillOpacity={1} fill="url(#colorIntegrity)" strokeWidth={3} />
                        <Area type="monotone" dataKey="entropy" stroke="#ef4444" fill="transparent" strokeDasharray="4 4" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="p-5 bg-black/40 border border-[#1C1E26] rounded-2xl">
                      <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest block mb-2">Network Integrity</span>
                      <span className="text-3xl font-mono text-white font-bold tracking-tighter">99.98%</span>
                    </div>
                    <div className="p-5 bg-black/40 border border-[#1C1E26] rounded-2xl">
                      <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest block mb-2">Encrypted Traffic</span>
                      <span className="text-3xl font-mono text-blue-400 font-bold tracking-tighter">1.2 TB</span>
                    </div>
                    <div className="p-5 bg-black/40 border border-[#1C1E26] rounded-2xl">
                      <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest block mb-2">Unauthorized Leaks</span>
                      <span className="text-3xl font-mono text-emerald-400 font-bold tracking-tighter">0.00</span>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'mirror' && (
                <div className="space-y-8">
                  <div className="flex justify-between items-start">
                    <div className="max-w-md">
                      <h2 className="text-2xl font-bold text-white tracking-tight">Entorno Mirror Mode</h2>
                      <p className="text-gray-400 text-sm mt-1">El sistema no almacena intenciones, solo procesa señales volátiles. Blindaje cognitivo contra algoritmos externos.</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-bold text-gray-500 uppercase">Status:</span>
                      <button 
                        onClick={() => setIsMirrorModeActive(!isMirrorModeActive)}
                        className={`relative w-12 h-6 rounded-full transition-colors ${isMirrorModeActive ? 'bg-blue-600' : 'bg-gray-800'}`}
                      >
                        <div className={`absolute top-1 left-1 w-4 h-4 bg-white rounded-full transition-transform ${isMirrorModeActive ? 'translate-x-6' : ''}`} />
                      </button>
                    </div>
                  </div>

                  <div className="relative p-12 bg-blue-500/5 border border-blue-500/10 rounded-[32px] flex flex-col items-center gap-8 overflow-hidden">
                    <div className="absolute inset-0 bg-grid-white/5 [mask-image:linear-gradient(0deg,transparent,black,transparent)]"></div>
                    <div className="relative z-10 flex flex-col items-center text-center gap-4">
                      <div className="w-24 h-24 bg-blue-600/20 border border-blue-500/30 rounded-full flex items-center justify-center shadow-inner">
                        <Layers className={`w-10 h-10 text-blue-400 ${isMirrorModeActive ? 'animate-pulse' : 'opacity-20'}`} />
                      </div>
                      <h4 className="text-white font-bold text-xl">Malla de Privacidad Activa</h4>
                      <p className="text-gray-500 text-xs max-w-xs font-medium leading-relaxed italic">
                        "El flujo de pensamiento no es almacenado, sino procesado como ecos de datos volátiles."
                      </p>
                    </div>

                    <div className="flex gap-20 relative z-10">
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-10 h-10 bg-gray-900 border border-gray-800 rounded-lg flex items-center justify-center">
                          <Cpu className="w-5 h-5 text-gray-600" />
                        </div>
                        <span className="text-[8px] font-mono text-gray-600 uppercase font-bold">Raw Input</span>
                      </div>
                      <div className="flex items-center">
                        <div className="w-24 h-px bg-gradient-to-r from-gray-800 via-blue-500 to-gray-800"></div>
                      </div>
                      <div className="flex flex-col items-center gap-2">
                        <div className="w-10 h-10 bg-blue-600/20 border border-blue-500/40 rounded-lg flex items-center justify-center">
                          <Zap className="w-5 h-5 text-blue-400" />
                        </div>
                        <span className="text-[8px] font-mono text-blue-400 uppercase font-bold">Sovereign Echo</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-6 bg-[#1C1E26] border border-[#2A2D3A] rounded-2xl">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-amber-500/10 rounded-lg">
                        <AlertCircle className="w-5 h-5 text-amber-500" />
                      </div>
                      <div>
                        <p className="text-white font-bold text-sm">Filtro Ético de Frecuencia</p>
                        <p className="text-gray-500 text-xs mt-0.5">Bloqueando 14 interferencias algorítmicas externas en las últimas 2 horas.</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'ip' && (
                <div className="space-y-8">
                  <div className="flex justify-between items-end">
                    <div>
                      <h2 className="text-2xl font-bold text-white tracking-tight">Registro de Propiedad Intelectual</h2>
                      <p className="text-gray-400 text-sm mt-1">Gestión de activos digitales e inmutabilidad DNDA/SIC.</p>
                    </div>
                    <button className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all">
                      Nueva Inscripción DNDA
                    </button>
                  </div>

                  <div className="space-y-3">
                    {[
                      { id: 'LMX-ALGO-01', title: 'Cognitive Shield v2.4', type: 'ALGORITHM', hash: '5f9ea3429bcff7ca512...', status: 'REGISTERED' },
                      { id: 'LMX-NET-09', title: 'Sovereign Mesh Core', type: 'INFRASTRUCTURE', hash: '2bcff7ca512eeea3210...', status: 'PENDING' },
                      { id: 'LMX-DATA-11', title: 'Zero-Knowledge Protocol', type: 'ENCRYPTION', hash: '7ca512eeea3210ab03b...', status: 'REGISTERED' },
                    ].map((asset) => (
                      <div key={asset.id} className="p-5 bg-black/40 border border-[#1C1E26] rounded-2xl flex items-center justify-between hover:border-blue-500/30 transition-all group">
                        <div className="flex items-center gap-5">
                          <div className="w-12 h-12 bg-[#1C1E26] border border-[#2A2D3A] rounded-xl flex items-center justify-center group-hover:bg-blue-500/5 transition-all">
                            <FileText className="w-6 h-6 text-gray-500 group-hover:text-blue-400" />
                          </div>
                          <div>
                            <p className="text-white font-bold tracking-tight">{asset.title}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] text-gray-500 font-mono select-all">SHA256: {asset.hash}</span>
                              <span className="text-[8px] px-1.5 py-0.5 bg-gray-800 text-gray-500 rounded font-bold uppercase">{asset.type}</span>
                            </div>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${asset.status === 'REGISTERED' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-amber-500/10 text-amber-500'}`}>
                            {asset.status}
                          </span>
                          <span className="text-[10px] text-gray-600 font-mono">{asset.id}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-3 p-6 bg-blue-500/5 border border-blue-500/10 rounded-2xl">
                    <Database className="w-6 h-6 text-blue-400" />
                    <div>
                      <p className="text-white font-bold text-sm">Offline Data Vault Sync</p>
                      <p className="text-gray-500 text-xs">Respaldo de activos DNDA en bóveda física aislada. Última sincronización: Hace 12h.</p>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'settings' && (
                <div className="space-y-8">
                  <h2 className="text-2xl font-bold text-white tracking-tight">Encryption & Security Configuration</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <div className="space-y-4">
                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">Cipher Strength (AES-GCM)</label>
                        <div className="grid grid-cols-3 gap-2">
                          {[128, 256, 512].map((lvl) => (
                            <button
                              key={lvl}
                              onClick={() => setEncryptionLevel(lvl)}
                              className={`py-3 px-4 rounded-xl font-mono font-bold text-xs transition-all ${
                                encryptionLevel === lvl 
                                  ? 'bg-blue-600 text-white border border-blue-400/50 shadow-lg shadow-blue-500/20' 
                                  : 'bg-[#1C1E26] text-gray-500 border border-[#2A2D3A]'
                              }`}
                            >
                              {lvl} Bits
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-4">
                        <label className="text-[10px] font-bold text-gray-500 uppercase tracking-widest block">Hardware Auth Key (FIDO2)</label>
                        <div className="p-4 bg-black/40 border border-[#1C1E26] rounded-xl flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Lock className="w-4 h-4 text-emerald-400" />
                            <span className="text-xs text-gray-300 font-medium">LuminaKey-88012-X</span>
                          </div>
                          <span className="text-[10px] font-bold text-emerald-400 uppercase">Connected</span>
                        </div>
                      </div>
                    </div>

                    <div className="p-8 bg-[#1C1E26] border border-[#2A2D3A] rounded-2xl flex flex-col items-center justify-center text-center gap-6">
                      <div className="w-16 h-16 bg-blue-600/10 border border-blue-500/20 rounded-full flex items-center justify-center shadow-lg">
                        <Fingerprint className="w-8 h-8 text-blue-400" />
                      </div>
                      <div>
                        <h4 className="text-white font-bold mb-1">Biometric Authentication</h4>
                        <p className="text-gray-500 text-xs leading-relaxed">
                          La ejecución local in-memory requiere validación biométrica continua para accesos de nivel Root.
                        </p>
                      </div>
                      <button className="w-full py-3 bg-white/5 border border-white/10 rounded-xl text-white text-[10px] font-bold uppercase tracking-widest hover:bg-white/10 transition-all">
                        Configure Biometrics
                      </button>
                    </div>
                  </div>
                  
                  <div className="pt-8 border-t border-[#1C1E26]">
                    <div className="flex items-center gap-3 text-rose-500/70">
                      <AlertCircle className="w-4 h-4" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Security Warning: Shell isolation is absolute.</span>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Sovereign Branding Footer */}
      <div className="pt-12 pb-6 text-center border-t border-[#1C1E26]">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Shield className="w-5 h-5 text-blue-500" />
          <span className="text-xl font-bold text-white tracking-tighter">LUMINAX SOVEREIGN SHELL</span>
        </div>
        <p className="text-gray-500 text-[10px] font-mono uppercase tracking-[0.3em]">
          Cognitive Armor & Privacy Infrastructure © 2026
        </p>
      </div>
    </div>
  );
};
