import React, { useState } from 'react';
import { Building2, Scale, TrendingUp, ShieldCheck, Calculator, Link2 } from 'lucide-react';
import { CompanyDashboard } from './CompanyDashboard';
import { LuminaxFinancialMirror } from './LuminaxFinancialMirror';
import { LuminaxSalesIntelligenceEngine } from './LuminaxSalesIntelligenceEngine';
import { OperationalMonitorHub } from './OperationalMonitorHub';
import { BudgetScalingMatrixHub } from './BudgetScalingMatrixHub';
import { UnifiedSyncZkpHub } from './UnifiedSyncZkpHub';

interface UnifiedBusinessHubProps {
  onNotify: (msg: string, type?: 'success' | 'error') => void;
  initialSubTab?: 'projects_models' | 'sync_zkp' | 'operational_monitor' | 'budget_matrix' | 'financial_mirror' | 'sales';
}

export const UnifiedBusinessHub: React.FC<UnifiedBusinessHubProps> = ({
  onNotify,
  initialSubTab = 'projects_models'
}) => {
  const [subTab, setSubTab] = useState<'projects_models' | 'sync_zkp' | 'operational_monitor' | 'budget_matrix' | 'financial_mirror' | 'sales'>(initialSubTab);

  const tabs = [
    { id: 'projects_models', label: 'Proyectos y Modelos de Negocio', icon: Building2 },
    { id: 'sync_zkp', label: 'Sincronización 3 Motores & ZKP', icon: Link2 },
    { id: 'operational_monitor', label: 'Monitoreo Operativo y Cuarentena', icon: ShieldCheck },
    { id: 'budget_matrix', label: 'Presupuesto y Escala', icon: Calculator },
    { id: 'financial_mirror', label: 'Espejo Financiero, Bancos y Centrales', icon: Scale },
    { id: 'sales', label: 'Inteligencia Comercial y Ventas', icon: TrendingUp }
  ] as const;

  return (
    <div className="space-y-6">
      <div className="border-b border-white/10 pb-4">
        <p className="text-xs text-slate-400">
          Estrategia y Saneamiento <span aria-hidden="true">·</span> 3 Motores y 8 Bots <span aria-hidden="true">·</span> Anclaje ZKP Blockchain
        </p>
        <h2 className="text-2xl font-bold tracking-tight text-white mt-0.5">
          Modelos de Negocio y Finanzas
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Orquestación de los 3 motores, 8 bots institucionales con marco regulatorio, cuarentena operativa, presupuesto real y anclaje ZKP.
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

      {subTab === 'projects_models' && <CompanyDashboard />}

      {subTab === 'sync_zkp' && <UnifiedSyncZkpHub onNotify={onNotify} />}

      {subTab === 'operational_monitor' && <OperationalMonitorHub onNotify={onNotify} />}

      {subTab === 'budget_matrix' && <BudgetScalingMatrixHub onNotify={onNotify} />}

      {subTab === 'financial_mirror' && <LuminaxFinancialMirror onNotify={onNotify} />}

      {subTab === 'sales' && <LuminaxSalesIntelligenceEngine />}
    </div>
  );
};
