import React, { useState } from 'react';
import { DianSiigoFiscalScanner, ToPaySummaryWidget } from './DianSiigoFiscalScanner';
import { ProviderToolsDashboard } from './ProviderToolsDashboard';
import { ShieldCheck, Layers, Sparkles, CreditCard, LayoutDashboard } from 'lucide-react';

export const SiigoFacturacion: React.FC<{ onPaymentSettled?: () => void }> = ({ onPaymentSettled }) => {
  const [activeTab, setActiveTab] = useState<'scanner' | 'widget' | 'provider_tools'>('scanner');

  return (
    <div className="space-y-6">
      {/* Top Header Mode Toggle */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-2.5 bg-[#0F1115] rounded-xl border border-white/5">
        <div className="flex items-center gap-2.5 px-2">
          <ShieldCheck className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
            Suite Fiscal DIAN &amp; Facturación Electrónica Siigo
          </span>
        </div>

        <div className="flex items-center gap-1.5 p-1 bg-black/40 rounded-lg border border-white/5 flex-wrap">
          <button
            onClick={() => setActiveTab('scanner')}
            className={`px-3 py-1.5 text-xs font-mono font-bold rounded-md transition-all flex items-center gap-1.5 ${
              activeTab === 'scanner'
                ? 'bg-amber-500 text-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5" />
            Scanner Completo &amp; "A Pagar Mija"
          </button>

          <button
            onClick={() => setActiveTab('widget')}
            className={`px-3 py-1.5 text-xs font-mono font-bold rounded-md transition-all flex items-center gap-1.5 ${
              activeTab === 'widget'
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            Widget Resumen "To-Pay"
          </button>

          <button
            onClick={() => setActiveTab('provider_tools')}
            className={`px-3 py-1.5 text-xs font-mono font-bold rounded-md transition-all flex items-center gap-1.5 ${
              activeTab === 'provider_tools'
                ? 'bg-white/10 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Módulo Proveedores &amp; Despliegues
          </button>
        </div>
      </div>

      {/* Main Content */}
      {activeTab === 'scanner' && (
        <DianSiigoFiscalScanner onPaymentSettled={onPaymentSettled} />
      )}

      {activeTab === 'widget' && (
        <ToPaySummaryWidget onNavigateToFull={() => setActiveTab('scanner')} onPaymentSettled={onPaymentSettled} />
      )}

      {activeTab === 'provider_tools' && (
        <ProviderToolsDashboard defaultSubTab="siigo" onPaymentSettled={onPaymentSettled} />
      )}
    </div>
  );
};
