import React, { useState } from 'react';
import { Package, ArrowRightLeft, Globe } from 'lucide-react';
import { DianSiigoFiscalScanner } from './DianSiigoFiscalScanner';
import { RwaAssetBridgeView } from './RwaAssetBridgeView';
import { RwaMarketExplorerView } from './RwaMarketExplorerView';

interface UnifiedInventoryHubProps {
  initialSubTab?: 'kardex' | 'rwa_bridge' | 'rwa_markets';
}

export const UnifiedInventoryHub: React.FC<UnifiedInventoryHubProps> = ({
  initialSubTab = 'kardex'
}) => {
  const [subTab, setSubTab] = useState<'kardex' | 'rwa_bridge' | 'rwa_markets'>(initialSubTab);

  const tabs = [
    { id: 'kardex', label: 'Inventario Físico y Licencias (Kardex)', icon: Package },
    { id: 'rwa_bridge', label: 'Puente RWA Solana y Liquidez', icon: ArrowRightLeft },
    { id: 'rwa_markets', label: 'Mercados RWA y Emisores', icon: Globe }
  ] as const;

  return (
    <div className="space-y-6">
      <div className="border-b border-white/10 pb-4">
        <p className="text-xs text-slate-400">
          Control de Stock <span aria-hidden="true">·</span> Costo Promedio Ponderado <span aria-hidden="true">·</span> Activos Tokenizados
        </p>
        <h2 className="text-2xl font-bold tracking-tight text-white mt-0.5">
          Inventario y Activos
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Registro de inventario físico y licencias con alertas de reposición, cruce con facturas y puente RWA en Solana.
        </p>
      </div>

      <div className="flex items-center gap-1.5 p-1 bg-[#111318] border border-white/10 rounded-xl overflow-x-auto custom-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35'
                  : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {subTab === 'kardex' && <DianSiigoFiscalScanner defaultSection="inventory" />}

      {subTab === 'rwa_bridge' && <RwaAssetBridgeView />}

      {subTab === 'rwa_markets' && <RwaMarketExplorerView />}
    </div>
  );
};
