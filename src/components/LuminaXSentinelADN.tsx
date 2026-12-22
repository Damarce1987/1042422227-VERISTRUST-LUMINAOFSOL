import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldCheck, 
  Binary, 
  Activity, 
  BrainCircuit, 
  Lock, 
  Zap,
  Eye,
  Radar
} from 'lucide-react';

export const LuminaXSentinelADN: React.FC = () => {
  const [activeFrequencyFilter, setActiveFrequencyFilter] = useState(true);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="bg-gradient-to-br from-[#0c0d11] to-[#1a1b22] border border-[#2A2B2F] rounded-2xl p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4">
          <BrainCircuit className="w-16 h-16 text-purple-900/30" />
        </div>
        
        <h2 className="text-2xl font-bold text-white mb-2">LuminaX Sentinel ADN</h2>
        <p className="text-gray-400 text-sm max-w-xl">
          Arquitectura de discernimiento consciente. Filtrado activo de intenciones y validación de integridad funcional en tiempo real.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-[#151619] p-6 rounded-xl border border-[#2A2B2F]">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-white">Filtro de Frecuencia</h3>
          </div>
          <button 
            onClick={() => setActiveFrequencyFilter(!activeFrequencyFilter)}
            className={`w-full py-2 rounded-lg text-xs font-bold transition-all ${
              activeFrequencyFilter ? 'bg-emerald-500 text-black' : 'bg-[#2A2B2F] text-gray-400'
            }`}
          >
            {activeFrequencyFilter ? 'ACTIVO (Limpiando Ruido)' : 'INACTIVO'}
          </button>
        </div>

        <div className="bg-[#151619] p-6 rounded-xl border border-[#2A2B2F]">
            <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400">
              <Binary className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-white">Validación TecADN</h3>
          </div>
          <div className="text-emerald-400 font-mono text-xl font-bold">100% Coherente</div>
          <p className="text-gray-500 text-xs">Integridad funcional validada</p>
        </div>

        <div className="bg-[#151619] p-6 rounded-xl border border-[#2A2B2F]">
            <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-white">Estado del Escudo</h3>
          </div>
          <div className="text-blue-400 font-mono text-xl font-bold">Encrip. Efímero</div>
          <p className="text-gray-500 text-xs">Privacidad de pensamiento activa</p>
        </div>
      </div>
      
      <div className="bg-[#151619] p-6 rounded-xl border border-[#2A2B2F] text-center">
        <Radar className="w-12 h-12 text-gray-700 mx-auto mb-4" />
        <h4 className="text-white font-medium mb-1">Motor de Discernimiento en Espera</h4>
        <p className="text-gray-500 text-sm">Escaneando intenciones para alinear valores y frecuencia...</p>
      </div>
    </motion.div>
  );
};
