import React from 'react';

export default function Models() {
  return (
    <div className="p-6 bg-[#121316] border border-white/10 rounded-2xl shadow-lg">
      <h2 className="text-xl font-black text-white mb-6 tracking-tight">Modelos de Negocio</h2>
      <ul className="space-y-4">
        <li className="p-4 bg-black/30 border border-white/5 rounded-xl text-gray-300 font-mono text-sm">
          <strong className="text-white block mb-1">Business Model Canvas</strong>
          Estructura integral del modelo de negocio operativo.
        </li>
        <li className="p-4 bg-black/30 border border-white/5 rounded-xl text-gray-300 font-mono text-sm">
          <strong className="text-white block mb-1">Revenue Streams</strong>
          Análisis detallado de flujos de ingresos y rentabilidad.
        </li>
        <li className="p-4 bg-black/30 border border-white/5 rounded-xl text-gray-300 font-mono text-sm">
          <strong className="text-white block mb-1">Partnerships</strong>
          Alianzas estratégicas para expansión del ecosistema.
        </li>
      </ul>
    </div>
  );
}
