import React from 'react';

export default function Projects() {
  return (
    <div className="p-6 bg-[#121316] border border-white/10 rounded-2xl shadow-lg">
      <h2 className="text-xl font-black text-white mb-6 tracking-tight">Proyectos Activos</h2>
      <ul className="space-y-4">
        <li className="p-4 bg-black/30 border border-white/5 rounded-xl text-gray-300 font-mono text-sm">
          <strong className="text-white block mb-1">MiningProjectA</strong>
          Exploración minera y análisis de datos en terreno.
        </li>
        <li className="p-4 bg-black/30 border border-white/5 rounded-xl text-gray-300 font-mono text-sm">
          <strong className="text-white block mb-1">FinanceExpansion</strong>
          Escalamiento de infraestructura financiera y cumplimiento.
        </li>
        <li className="p-4 bg-black/30 border border-white/5 rounded-xl text-gray-300 font-mono text-sm">
          <strong className="text-white block mb-1">DigitalWalletsPilot</strong>
          Piloto de billeteras digitales para gestión de activos en Solana.
        </li>
      </ul>
    </div>
  );
}
