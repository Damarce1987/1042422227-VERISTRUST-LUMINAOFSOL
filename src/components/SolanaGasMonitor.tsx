import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Zap, 
  Activity, 
  TrendingUp, 
  AlertCircle, 
  Gauge, 
  Clock,
  ArrowRightLeft,
  ChevronRight
} from 'lucide-react';

interface GasMetrics {
  currentFee: number; // in microlamports per CU
  congestion: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  priorityLevel: 'NONE' | 'LOW' | 'MEDIUM' | 'HIGH' | 'EXTREME';
  suggestedFee: number;
  avgSlotTime: number;
  tps: number;
}

export const SolanaGasMonitor: React.FC = () => {
  const [metrics, setMetrics] = useState<GasMetrics>({
    currentFee: 5000,
    congestion: 'LOW',
    priorityLevel: 'LOW',
    suggestedFee: 7500,
    avgSlotTime: 402,
    tps: 2850
  });

  const [history, setHistory] = useState<number[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setMetrics(prev => {
        const volatility = Math.random() > 0.8 ? 2000 : 500;
        const change = (Math.random() - 0.5) * volatility;
        const newFee = Math.max(1000, Math.floor(prev.currentFee + change));
        
        let congestion: GasMetrics['congestion'] = 'LOW';
        if (newFee > 20000) congestion = 'CRITICAL';
        else if (newFee > 10000) congestion = 'HIGH';
        else if (newFee > 5000) congestion = 'MEDIUM';

        let priorityLevel: GasMetrics['priorityLevel'] = 'LOW';
        if (congestion === 'CRITICAL') priorityLevel = 'EXTREME';
        else if (congestion === 'HIGH') priorityLevel = 'HIGH';
        else if (congestion === 'MEDIUM') priorityLevel = 'MEDIUM';

        const suggestedFee = Math.floor(newFee * (priorityLevel === 'EXTREME' ? 2.5 : 1.5));

        return {
          currentFee: newFee,
          congestion,
          priorityLevel,
          suggestedFee,
          avgSlotTime: 400 + Math.floor(Math.random() * 20),
          tps: 2500 + Math.floor(Math.random() * 1000)
        };
      });
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    setHistory(prev => [...prev.slice(-29), metrics.currentFee]);
  }, [metrics.currentFee]);

  const getCongestionColor = (level: GasMetrics['congestion']) => {
    switch (level) {
      case 'LOW': return 'text-emerald-400';
      case 'MEDIUM': return 'text-amber-400';
      case 'HIGH': return 'text-orange-400';
      case 'CRITICAL': return 'text-rose-500';
      default: return 'text-gray-400';
    }
  };

  const getCongestionBg = (level: GasMetrics['congestion']) => {
    switch (level) {
      case 'LOW': return 'bg-emerald-500/10 border-emerald-500/20';
      case 'MEDIUM': return 'bg-amber-500/10 border-amber-500/20';
      case 'HIGH': return 'bg-orange-500/10 border-orange-500/20';
      case 'CRITICAL': return 'bg-rose-500/10 border-rose-500/20';
      default: return 'bg-white/5 border-white/10';
    }
  };

  return (
    <div className="bg-[#0D1117] border border-[#2A2B2F] rounded-2xl p-6 shadow-2xl relative overflow-hidden group">
      {/* Background Glow */}
      <div className={`absolute top-0 right-0 w-32 h-32 blur-3xl opacity-20 pointer-events-none transition-colors duration-500 ${
        metrics.congestion === 'CRITICAL' ? 'bg-rose-500' : 
        metrics.congestion === 'HIGH' ? 'bg-orange-500' : 
        'bg-emerald-500'
      }`} />

      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className={`p-2 rounded-xl border ${getCongestionBg(metrics.congestion)}`}>
            <Zap className={`w-5 h-5 ${getCongestionColor(metrics.congestion)}`} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-100 font-mono tracking-wider">SOLANA_NETWORK_ENGINE</h3>
            <p className="text-[10px] text-gray-500 font-mono flex items-center gap-1 uppercase tracking-tighter">
              <Activity className="w-3 h-3" /> Real-time Fee Propagation
            </p>
          </div>
        </div>
        <div className={`px-2.5 py-1 rounded-full border text-[10px] font-bold font-mono tracking-widest ${getCongestionBg(metrics.congestion)} ${getCongestionColor(metrics.congestion)}`}>
          {metrics.congestion} CONGESTION
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="p-4 bg-black/40 border border-white/5 rounded-xl">
          <span className="text-[9px] font-mono text-gray-500 uppercase block mb-1">Current Base Fee</span>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-bold font-mono text-gray-100">{metrics.currentFee.toLocaleString()}</span>
            <span className="text-[9px] text-gray-500 font-mono">µlamports/CU</span>
          </div>
        </div>
        <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-xl">
          <span className="text-[9px] font-mono text-emerald-500/70 uppercase block mb-1">Suggested Priority</span>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-bold font-mono text-emerald-400">{metrics.suggestedFee.toLocaleString()}</span>
            <span className="text-[9px] text-emerald-600 font-mono">µlamports/CU</span>
          </div>
        </div>
      </div>

      {/* Visual Chart Placeholder/Mini-chart */}
      <div className="h-16 flex items-end gap-1 mb-6 px-1">
        {history.map((val, idx) => {
          const height = (val / 30000) * 100;
          return (
            <motion.div
              key={idx}
              initial={{ height: 0 }}
              animate={{ height: `${height}%` }}
              className={`flex-1 rounded-t-sm transition-colors ${
                val > 20000 ? 'bg-rose-500/50' : 
                val > 10000 ? 'bg-orange-500/50' : 
                'bg-emerald-500/50'
              }`}
            />
          );
        })}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between text-[11px] font-mono p-2.5 bg-black/20 rounded-lg border border-white/5">
          <div className="flex items-center gap-2 text-gray-400">
            <Gauge className="w-3.5 h-3.5" />
            <span>Network Throughput</span>
          </div>
          <span className="text-gray-100 font-bold">{metrics.tps.toLocaleString()} TPS</span>
        </div>
        <div className="flex items-center justify-between text-[11px] font-mono p-2.5 bg-black/20 rounded-lg border border-white/5">
          <div className="flex items-center gap-2 text-gray-400">
            <Clock className="w-3.5 h-3.5" />
            <span>Avg Slot Time</span>
          </div>
          <span className="text-gray-100 font-bold">{metrics.avgSlotTime} ms</span>
        </div>
      </div>

      <div className="mt-6 pt-4 border-t border-white/5">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[10px] font-mono text-gray-500 uppercase">Auto-Adjust Strategy</span>
          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">LBOT-OPTIMIZED</span>
        </div>
        <div className="p-3 bg-[#161B22] border border-white/10 rounded-xl flex items-center justify-between group/btn cursor-pointer hover:border-emerald-500/30 transition-all">
          <div className="flex items-center gap-3">
            <div className="p-1.5 bg-emerald-500/10 rounded-lg">
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <span className="text-[11px] font-bold text-gray-200">Sync Priority to LBOT Trading</span>
          </div>
          <ChevronRight className="w-4 h-4 text-gray-600 group-hover/btn:text-emerald-400 transition-colors" />
        </div>
      </div>

      {metrics.congestion === 'CRITICAL' && (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg flex items-start gap-3"
        >
          <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
          <p className="text-[10px] text-rose-200/70 leading-relaxed font-sans">
            Extreme network congestion detected. Sniper orders may require up to 2.5x base fee for inclusion.
          </p>
        </motion.div>
      )}
    </div>
  );
};
