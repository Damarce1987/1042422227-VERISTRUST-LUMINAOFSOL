import React, { useState } from 'react';
import { BookOpen, Database, Coins } from 'lucide-react';
import { ProviderToolsDashboard } from './ProviderToolsDashboard';
import { LuminaxGlobalReserveLedger } from './LuminaxGlobalReserveLedger';
import { LuminaFinanceHubLMA } from './LuminaFinanceHubLMA';

interface UnifiedLedgerHubProps {
  onPaymentSettled?: () => void;
  immutableLedgerSlot?: React.ReactNode;
  initialSubTab?: 'accounting' | 'reserves' | 'immutable_log' | 'lma_hub';
}

export const UnifiedLedgerHub: React.FC<UnifiedLedgerHubProps> = ({
  onPaymentSettled,
  immutableLedgerSlot,
  initialSubTab = 'accounting'
}) => {
  const [subTab, setSubTab] = useState<'accounting' | 'reserves' | 'immutable_log' | 'lma_hub'>(initialSubTab);

  const tabs = [
    { id: 'accounting', label: 'Libro Mayor Contable (Ingresos y Egresos)', icon: BookOpen },
    { id: 'reserves', label: 'Reservas y Conciliación', icon: Database },
    { id: 'lma_hub', label: 'Libro de Transacciones LMA', icon: Coins },
    ...(immutableLedgerSlot ? [{ id: 'immutable_log', label: 'Bitácora Criptográfica', icon: Database }] as const : [])
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-white/10 pb-4">
        <p className="text-xs text-slate-400">
          Contabilidad Real <span aria-hidden="true">·</span> Ingresos, Egresos y Aduanas DIAN <span aria-hidden="true">·</span> Exportación PDF y CSV
        </p>
        <h2 className="text-2xl font-bold tracking-tight text-white mt-0.5">
          Libro Mayor y Contabilidad
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Asientos contables de caja, aprobación manual de egresos, declaraciones de aduana y conciliación histórica.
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
              onClick={() => setSubTab(tab.id as any)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/35'
                  : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {subTab === 'accounting' && (
        <ProviderToolsDashboard
          defaultSubTab="siigo"
          onPaymentSettled={onPaymentSettled}
        />
      )}

      {subTab === 'reserves' && <LuminaxGlobalReserveLedger />}

      {subTab === 'lma_hub' && <LuminaFinanceHubLMA />}

      {subTab === 'immutable_log' && immutableLedgerSlot}
    </div>
  );
};
