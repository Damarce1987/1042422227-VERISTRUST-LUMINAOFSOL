import React, { useCallback, useEffect, useState } from 'react';
import { Receipt, CreditCard, Mail, ShieldCheck, ArrowRightLeft } from 'lucide-react';
import { DianSiigoFiscalScanner } from './DianSiigoFiscalScanner';
import { ProviderToolsDashboard } from './ProviderToolsDashboard';
import { LuminaXEmailRoutingHub } from './LuminaXEmailRoutingHub';
import { PprVeriTrustPanel } from './PprVeriTrustPanel';
import { LuminaSettlementBridgePanel } from './LuminaSettlementBridgePanel';

type InvoicesSubTab = 'dian_topay' | 'providers' | 'ppr_veritrust' | 'bridge_settlement' | 'entity_mail';

interface UnifiedInvoicesHubProps {
  onPaymentSettled?: () => void;
  initialSubTab?: InvoicesSubTab;
}

export const UnifiedInvoicesHub: React.FC<UnifiedInvoicesHubProps> = ({
  onPaymentSettled,
  initialSubTab = 'dian_topay'
}) => {
  const [subTab, setSubTab] = useState<InvoicesSubTab>(initialSubTab);
  const [syncVersion, setSyncVersion] = useState<number>(0);

  const handleGlobalSync = useCallback(() => {
    setSyncVersion((v) => v + 1);
    onPaymentSettled?.();
  }, [onPaymentSettled]);

  useEffect(() => {
    if (typeof EventSource === 'undefined') return;
    const source = new EventSource('/api/compliance/stream');
    source.addEventListener('compliance_sync', (ev: MessageEvent) => {
      try {
        const parsed = JSON.parse(ev.data);
        if (parsed?.type && parsed.type !== 'CONNECTED') {
          setSyncVersion((v) => v + 1);
          onPaymentSettled?.();
        }
      } catch {
        // ignore malformed keepalive
      }
    });
    return () => {
      source.close();
    };
  }, [onPaymentSettled]);

  const tabs = [
    { id: 'dian_topay', label: 'Facturas DIAN e Impuestos "A Pagar"', icon: Receipt },
    { id: 'providers', label: 'Proveedores y Pago Directo', icon: CreditCard },
    { id: 'ppr_veritrust', label: 'Registro Probatorio PPR (VeriTrust)', icon: ShieldCheck },
    { id: 'bridge_settlement', label: 'Lumina Bridge → Settlement (Solana)', icon: ArrowRightLeft },
    { id: 'entity_mail', label: 'Envíos Oficiales (DIAN, Bancos, Judicial)', icon: Mail }
  ] as const;

  return (
    <div className="space-y-6">
      <div className="border-b border-white/10 pb-4">
        <p className="text-xs text-slate-400">
          Cumplimiento Fiscal <span aria-hidden="true">·</span> Siigo &amp; DIAN <span aria-hidden="true">·</span> NIT 1042422227-1
        </p>
        <h2 className="text-2xl font-bold tracking-tight text-white mt-0.5">
          Facturas, Proveedores y DIAN
        </h2>
        <p className="text-sm text-slate-400 mt-1">
          Control sincronizado en tiempo real de facturas por pagar con CUFE, obligaciones tributarias, canales Omni Pulse IAM / Lumina Matriz, registro probatorio PPR VeriTrust y liquidación en Solana vía Lumina Bridge.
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

      {subTab === 'dian_topay' && (
        <DianSiigoFiscalScanner
          defaultSection="to_pay"
          onPaymentSettled={handleGlobalSync}
          syncVersion={syncVersion}
        />
      )}

      {subTab === 'providers' && (
        <ProviderToolsDashboard
          defaultSubTab="invoices"
          onPaymentSettled={handleGlobalSync}
          syncVersion={syncVersion}
        />
      )}

      {subTab === 'ppr_veritrust' && (
        <PprVeriTrustPanel
          onPaymentSettled={handleGlobalSync}
          syncVersion={syncVersion}
        />
      )}

      {subTab === 'bridge_settlement' && (
        <LuminaSettlementBridgePanel
          onSettlementLinked={handleGlobalSync}
        />
      )}

      {subTab === 'entity_mail' && <LuminaXEmailRoutingHub />}
    </div>
  );
};
