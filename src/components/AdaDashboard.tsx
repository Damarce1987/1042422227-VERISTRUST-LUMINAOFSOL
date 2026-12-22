import React from 'react';
import { HeartHandshake, BookOpen, Stethoscope, Users, ShieldCheck, Mail } from 'lucide-react';
import { motion } from 'motion/react';

export const AdaDashboard: React.FC = () => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -15 }}
      className="space-y-8"
    >
      {/* Header */}
      <div className="rounded-2xl border border-amber-500/20 bg-gradient-to-r from-amber-950/20 via-[#121315] to-[#0A0A0B] p-8">
        <h1 className="text-3xl font-bold text-white mb-2">Ada Health</h1>
        <p className="text-gray-400">Contribuyendo a mejores soluciones de salud y excelencia clínica.</p>
        <button className="mt-4 bg-amber-600 hover:bg-amber-500 text-black font-semibold px-4 py-2 rounded-lg text-sm">
          Descarga Ada
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { title: "Biblioteca Médica", icon: BookOpen, desc: "Información confiable para mejores decisiones de salud." },
          { title: "Cuídate", icon: Stethoscope, desc: "Comprende y controla tus síntomas en minutos." },
          { title: "Salud Global", icon: Users, desc: "Iniciativas para la excelencia clínica global." }
        ].map((item, i) => (
          <div key={i} className="bg-[#111215] border border-white/5 rounded-xl p-6">
            <item.icon className="w-8 h-8 text-amber-500 mb-4" />
            <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
            <p className="text-sm text-gray-400">{item.desc}</p>
          </div>
        ))}
      </div>
      
      {/* Footer Info */}
      <div className="bg-[#111215] border border-white/5 rounded-xl p-6 text-sm text-gray-500 font-mono">
        <p>© Ada Health GmbH 2026 | ISO 27001 | EN ISO 13485</p>
      </div>
    </motion.div>
  );
};
