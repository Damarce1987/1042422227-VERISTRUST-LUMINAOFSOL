import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CreditCard, 
  ArrowRightLeft, 
  ShieldCheck, 
  Database, 
  Activity, 
  Globe, 
  Zap, 
  Lock, 
  RefreshCw, 
  Building2, 
  Coins, 
  Fingerprint,
  BarChart3,
  ExternalLink,
  ChevronRight,
  Clock,
  Layers,
  Cpu
} from 'lucide-react';

interface Transaction {
  id: string;
  type: 'FIAT_TO_CRYPTO' | 'CRYPTO_TO_FIAT' | 'SETTLEMENT';
  amount: number;
  currency: string;
  status: 'PROCESSED' | 'MIRRORING' | 'SETTLED' | 'ZKP_VERIFYING';
  timestamp: string;
  hash: string;
}

export const LumxGatewayFinance: React.FC = () => {
  const [activeLayer, setActiveLayer] = useState<'gateway' | 'ledger' | 'compliance'>('gateway');
  const [isMirroring, setIsMirroring] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [trm, setTrm] = useState(4050.25);

  useEffect(() => {
    // Generate initial dummy transactions
    const initialTxs: Transaction[] = [
      { id: 'TX-8841', type: 'FIAT_TO_CRYPTO', amount: 15000, currency: 'COP', status: 'SETTLED', timestamp: '2026-08-22 08:30:15', hash: '0x7f...a2c3' },
      { id: 'TX-8842', type: 'SETTLEMENT', amount: 2500, currency: 'USD', status: 'PROCESSED', timestamp: '2026-08-22 08:35:10', hash: '0x9d...e1f0' },
      { id: 'TX-8843', type: 'CRYPTO_TO_FIAT', amount: 8900000, currency: 'COP', status: 'MIRRORING', timestamp: '2026-08-22 08:40:05', hash: '0x1b...3d4e' },
    ];
    setTransactions(initialTxs);

    const interval = setInterval(() => {
      setTrm(prev => prev + (Math.random() - 0.5) * 5);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6 font-mono text-gray-200">
      {/* Header & Infrastructure Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 p-6 rounded-3xl bg-[#0D0E12] border border-amber-500/20 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-10">
            <Cpu className="w-24 h-24 text-amber-500" />
          </div>
          
          <div className="flex items-start justify-between relative z-10">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 bg-amber-500/20 rounded-xl border border-amber-500/30 text-amber-400">
                  <Building2 className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-xl font-extrabold text-white tracking-tight">Lumx Gateway Finance</h2>
                  <p className="text-xs text-amber-400/80 font-bold uppercase tracking-widest">Sovereign Payment Infrastructure (LatAm)</p>
                </div>
              </div>
              <p className="text-sm text-gray-400 max-w-xl leading-relaxed">
                Infraestructura de liquidación instantánea con stablecoins integrada nativamente con el libro mayor de <span className="text-white font-bold">BTG Pactual</span> y Bitso Business.
              </p>
            </div>
            
            <div className="text-right">
              <span className="text-[10px] text-gray-500 block uppercase mb-1">Stack de Ejecución</span>
              <div className="flex items-center gap-2 justify-end">
                <span className="px-2 py-0.5 rounded bg-orange-500/10 border border-orange-500/30 text-orange-400 text-[10px] font-bold">RUST (AXUM)</span>
                <span className="px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/30 text-blue-400 text-[10px] font-bold">K8S AWS</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8">
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-[10px] text-gray-500 block uppercase">Latencia Gateway</span>
              <span className="text-lg font-bold text-emerald-400">12ms <span className="text-[10px] font-normal text-gray-500">avg</span></span>
            </div>
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-[10px] text-gray-500 block uppercase">BTG Ledger Sync</span>
              <span className="text-lg font-bold text-cyan-400">ACTIVE</span>
            </div>
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-[10px] text-gray-500 block uppercase">Mirror Status</span>
              <span className={`text-lg font-bold ${isMirroring ? 'text-amber-400' : 'text-red-400'}`}>
                {isMirroring ? 'SYNCHRONIZED' : 'OFFLINE'}
              </span>
            </div>
            <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-[10px] text-gray-500 block uppercase">TRM Actual</span>
              <span className="text-lg font-bold text-white">${trm.toLocaleString('es-CO', { maximumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>

        <div className="p-6 rounded-3xl bg-gradient-to-br from-[#12141C] to-[#0D0E12] border border-blue-500/20 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Lock className="w-4 h-4 text-blue-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">Protocolo de Privacidad</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">Mirror-Processing</span>
                <span className="text-blue-400 font-bold">ACTIVATED</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">ZK-Proofs Verifier</span>
                <span className="text-emerald-400 font-bold">VALIDATED</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-400">Compliance Logic</span>
                <span className="text-white">LATAM-FINREG-2026</span>
              </div>
            </div>
          </div>
          
          <div className="mt-6 p-4 rounded-2xl bg-blue-500/5 border border-blue-500/20">
            <div className="flex items-center gap-2 text-[10px] text-blue-300 font-bold mb-2">
              <Fingerprint className="w-3.5 h-3.5" />
              <span>ZERO-KNOWLEDGE ATTESTATION</span>
            </div>
            <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
              <motion.div 
                className="h-full bg-blue-500" 
                animate={{ width: ['0%', '100%'] }} 
                transition={{ duration: 3, repeat: Infinity }} 
              />
            </div>
          </div>
        </div>
      </div>

      {/* Main Operations Area */}
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
        {/* Navigation Layers */}
        <div className="xl:col-span-1 space-y-3">
          {[
            { id: 'gateway', name: 'Gateway de Pagos', icon: CreditCard, color: 'amber' },
            { id: 'ledger', name: 'Libro Mayor BTG', icon: Database, color: 'blue' },
            { id: 'compliance', name: 'Cumplimiento & KYC', icon: ShieldCheck, color: 'emerald' },
          ].map(layer => (
            <button
              key={layer.id}
              onClick={() => setActiveLayer(layer.id as any)}
              className={`w-full p-4 rounded-2xl border text-left transition-all flex items-center gap-3 group cursor-pointer ${
                activeLayer === layer.id
                  ? `bg-${layer.color}-500/10 border-${layer.color}-500/40 text-${layer.color}-400`
                  : 'bg-[#12141C] border-white/5 text-gray-500 hover:border-white/10 hover:text-gray-300'
              }`}
            >
              <layer.icon className="w-5 h-5 shrink-0" />
              <span className="text-sm font-bold flex-1">{layer.name}</span>
              <ChevronRight className={`w-4 h-4 transition-transform ${activeLayer === layer.id ? 'translate-x-1 opacity-100' : 'opacity-0'}`} />
            </button>
          ))}

          <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-4">
            <h4 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">Estado Microservicios</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-400">Payment-Engine (Rust)</span>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span className="text-[9px] text-emerald-400 font-bold">UP</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-400">BTG-Bridge-V2</span>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  <span className="text-[9px] text-emerald-400 font-bold">UP</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-gray-400">Bitso-Liquidity-Pool</span>
                <div className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  <span className="text-[9px] text-amber-400 font-bold">BUSY</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* View Content */}
        <div className="xl:col-span-3 space-y-6">
          <AnimatePresence mode="wait">
            {activeLayer === 'gateway' && (
              <motion.div
                key="gateway-view"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                {/* Gateway Controls */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-6 rounded-3xl bg-[#0D0E12] border border-white/5 space-y-4">
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <ArrowRightLeft className="w-4 h-4 text-amber-400" />
                      Conversión Fiat-to-Crypto
                    </h4>
                    <div className="space-y-4">
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-[10px] text-gray-500 font-bold">ORIGEN (COP)</span>
                        <input 
                          type="text" 
                          defaultValue="15.000.000" 
                          className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-6 pt-8 text-xl font-bold text-white focus:outline-none focus:border-amber-500/50"
                        />
                      </div>
                      <div className="flex justify-center -my-3 relative z-10">
                        <button className="p-2 rounded-full bg-amber-500 text-black border-4 border-[#0D0E12] hover:scale-110 transition cursor-pointer">
                          <RefreshCw className="w-4 h-4" />
                        </button>
                      </div>
                      <div className="relative">
                        <span className="absolute left-3 top-2.5 text-[10px] text-gray-500 font-bold">DESTINO (USDC)</span>
                        <input 
                          type="text" 
                          defaultValue="3.703,48" 
                          className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-6 pt-8 text-xl font-bold text-emerald-400 focus:outline-none"
                          readOnly
                        />
                      </div>
                      <button className="w-full py-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black font-extrabold uppercase tracking-widest text-xs transition shadow-lg shadow-amber-500/20 cursor-pointer">
                        Ejecutar Liquidación Inmediata
                      </button>
                    </div>
                  </div>

                  <div className="p-6 rounded-3xl bg-[#0D0E12] border border-white/5 flex flex-col justify-between">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="text-sm font-bold text-white">Métricas de Flujo</h4>
                        <BarChart3 className="w-4 h-4 text-gray-500" />
                      </div>
                      <div className="h-32 flex items-end gap-1 px-2">
                        {[40, 70, 45, 90, 65, 80, 55, 30, 85, 95, 60].map((h, i) => (
                          <div key={i} className="flex-1 bg-gradient-to-t from-amber-600/20 to-amber-400/60 rounded-t-sm" style={{ height: `${h}%` }} />
                        ))}
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1">
                          <span className="text-[10px] text-gray-500 uppercase">Volumen 24h</span>
                          <span className="text-sm font-bold text-white">$4.2M USD</span>
                        </div>
                        <div className="space-y-1 text-right">
                          <span className="text-[10px] text-gray-500 uppercase">Transacciones</span>
                          <span className="text-sm font-bold text-white">1,284</span>
                        </div>
                      </div>
                    </div>
                    <div className="pt-4 border-t border-white/5">
                      <div className="flex items-center justify-between text-[10px]">
                        <span className="text-gray-400">Bitso Pool Liquidity:</span>
                        <span className="text-emerald-400 font-bold">$12.5M USDC</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="p-6 rounded-3xl bg-[#0D0E12] border border-white/5">
                  <div className="flex items-center justify-between mb-6">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider">Historial de Operaciones Lumx</h4>
                    <button className="text-[10px] text-amber-400 hover:underline cursor-pointer flex items-center gap-1">
                      Ver Explorador <ExternalLink className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="text-gray-500 border-b border-white/5">
                          <th className="pb-3 font-bold uppercase tracking-widest">ID</th>
                          <th className="pb-3 font-bold uppercase tracking-widest">Tipo</th>
                          <th className="pb-3 font-bold uppercase tracking-widest">Monto</th>
                          <th className="pb-3 font-bold uppercase tracking-widest">Estado</th>
                          <th className="pb-3 font-bold uppercase tracking-widest">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/5">
                        {transactions.map(tx => (
                          <tr key={tx.id} className="hover:bg-white/[0.02] transition">
                            <td className="py-4 font-bold text-slate-200">{tx.id}</td>
                            <td className="py-4">
                              <span className="px-2 py-0.5 rounded-lg bg-white/5 text-[10px] text-gray-400 font-bold">
                                {tx.type}
                              </span>
                            </td>
                            <td className="py-4">
                              <div className="flex flex-col">
                                <span className="font-bold text-white">${tx.amount.toLocaleString()}</span>
                                <span className="text-[10px] text-gray-500">{tx.currency}</span>
                              </div>
                            </td>
                            <td className="py-4">
                              <div className="flex items-center gap-1.5">
                                <div className={`w-1.5 h-1.5 rounded-full ${
                                  tx.status === 'SETTLED' ? 'bg-emerald-500' : 'bg-amber-500'
                                }`} />
                                <span className={`font-bold ${
                                  tx.status === 'SETTLED' ? 'text-emerald-400' : 'text-amber-400'
                                }`}>
                                  {tx.status}
                                </span>
                              </div>
                            </td>
                            <td className="py-4 text-gray-500 font-mono">{tx.timestamp}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </motion.div>
            )}

            {activeLayer === 'ledger' && (
              <motion.div
                key="ledger-view"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="p-8 rounded-3xl bg-[#0D0E12] border border-blue-500/10 flex flex-col items-center justify-center min-h-[400px] text-center space-y-6"
              >
                <div className="w-20 h-20 rounded-full bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 animate-pulse">
                  <Database className="w-10 h-10" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">Sincronización BTG Pactual Ledger</h3>
                  <p className="text-gray-400 max-w-md mt-2 mx-auto">
                    Visualización en tiempo real del libro mayor institucional. Todas las transacciones son espejadas bajo el estándar Mirror-Processing.
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4 w-full max-w-lg">
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-left">
                    <span className="text-[10px] text-gray-500 block uppercase">Último Bloque</span>
                    <span className="text-sm font-bold text-white">#8,941,284</span>
                  </div>
                  <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-left">
                    <span className="text-[10px] text-gray-500 block uppercase">Conexión BTG</span>
                    <span className="text-sm font-bold text-emerald-400">ESTABLISHED</span>
                  </div>
                </div>
                <button className="px-6 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs transition">
                  Ver Libro Mayor Completo
                </button>
              </motion.div>
            )}

            {activeLayer === 'compliance' && (
              <motion.div
                key="compliance-view"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="p-6 rounded-3xl bg-[#0D0E12] border border-emerald-500/10">
                  <div className="flex items-center gap-3 mb-6">
                    <ShieldCheck className="w-6 h-6 text-emerald-400" />
                    <div>
                      <h3 className="text-lg font-bold text-white">Motor de Cumplimiento LatAm</h3>
                      <p className="text-xs text-gray-400">Validación automatizada bajo estándares bancarios internacionales.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[
                      { label: 'SARLAFT/AML', status: 'VALIDATED', desc: 'Prevención de lavado de activos.' },
                      { label: 'KYC/KYB', status: 'SYNCHRONIZED', desc: 'Verificación de identidad soberana.' },
                      { label: 'TAX REPORTING', status: 'READY', desc: 'Reportes automáticos para DIAN/AFIP.' },
                    ].map((item, i) => (
                      <div key={i} className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20">
                        <span className="text-[10px] font-bold text-emerald-400 block mb-1">{item.label}</span>
                        <span className="text-sm font-bold text-white">{item.status}</span>
                        <p className="text-[9px] text-gray-500 mt-2">{item.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-900/10 to-transparent border border-emerald-500/10 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                      <Globe className="w-6 h-6" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-white">Nodos Regionales LatAm</h4>
                      <p className="text-[10px] text-gray-500">Colombia, Brasil, México, Argentina (Uptime 99.99%)</p>
                    </div>
                  </div>
                  <div className="flex -space-x-2">
                    {[1, 2, 3, 4].map(i => (
                      <div key={i} className="w-8 h-8 rounded-full bg-emerald-500/20 border border-[#0D0E12] flex items-center justify-center text-[10px] font-bold text-emerald-300">
                        N{i}
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Footer Branding */}
      <div className="pt-6 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4 text-[10px] text-gray-500 font-mono">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" /> UPTIME: 342 DÍAS
          </span>
          <span className="flex items-center gap-1">
            <Layers className="w-3 h-3" /> VERSIÓN: 2.4.0-STABLE
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-white/5">INFRAESTRUCTURA INMUTABLE</span>
          <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400">ECOS DE PENSAMIENTO ENGINE</span>
        </div>
      </div>
    </div>
  );
};
