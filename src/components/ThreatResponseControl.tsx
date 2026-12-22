import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ShieldAlert, Zap, Lock, RefreshCcw } from 'lucide-react';

export const ThreatResponseControl = () => {
  const [threatStatus, setThreatStatus] = useState<'IDLE' | 'DEFENDING' | 'SEVERED'>('IDLE');

  const handleSeverLinks = () => {
    setThreatStatus('DEFENDING');
    setTimeout(() => {
      setThreatStatus('SEVERED');
    }, 2000);
  };

  const reset = () => setThreatStatus('IDLE');

  return (
    <div className="bg-[#0d1117] border border-[#1f2937] rounded-xl p-6 shadow-xl">
      <div className="flex items-center gap-3 mb-6">
        <ShieldAlert className="w-6 h-6 text-red-500" />
        <h2 className="text-xl font-bold text-gray-100 font-mono tracking-wider">THREAT_RESPONSE_CONTROL</h2>
      </div>

      <div className="flex flex-col items-center justify-center p-8 border border-white/5 rounded-lg bg-black/40">
        <div className={`text-4xl font-black font-mono mb-6 ${
          threatStatus === 'IDLE' ? 'text-emerald-400' : 
          threatStatus === 'DEFENDING' ? 'text-amber-400 animate-pulse' : 'text-red-500'
        }`}>
          {threatStatus === 'IDLE' ? 'SYSTEM_SECURE' : 
           threatStatus === 'DEFENDING' ? 'DEFENDING...' : 'LINKS_SEVERED'}
        </div>

        <div className="flex gap-4">
          <button 
            onClick={handleSeverLinks}
            disabled={threatStatus !== 'IDLE'}
            className="flex items-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-500 text-white font-bold rounded-lg disabled:opacity-50 transition-all font-mono"
          >
            <Zap className="w-5 h-5" /> SEVER_COMPROMISING_LINKS
          </button>
          
          <button 
            onClick={reset}
            disabled={threatStatus === 'IDLE'}
            className="p-3 bg-white/5 hover:bg-white/10 text-gray-300 rounded-lg disabled:opacity-50 transition-all"
          >
            <RefreshCcw className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
};
