import React, { useState } from 'react';
import { BookOpen, Database, Coins, FileCode2, FileJson, ShieldCheck, Blocks } from 'lucide-react';
import { ProviderToolsDashboard } from './ProviderToolsDashboard';
import { LuminaxGlobalReserveLedger } from './LuminaxGlobalReserveLedger';
import { LuminaFinanceHubLMA } from './LuminaFinanceHubLMA';
import { DianLedgerExportPanel } from './DianLedgerExportPanel';
import { DianXmlValidatorPanel } from './DianXmlValidatorPanel';
import { ZeroTrustChainInspectorPanel } from './ZeroTrustChainInspectorPanel';

type LedgerSubTab = 'accounting' | 'dian_export' | 'xml_validator' | 'zero_trust' | 'reserves' | 'immutable_log' | 'lma_hub';

interface UnifiedLedgerHubProps {
  onPaymentSettled?: () => void;
  immutableLedgerSlot?: React.ReactNode;
  initialSubTab?: LedgerSubTab;
}

export const UnifiedLedgerHub: React.FC<UnifiedLedgerHubProps> = ({
  onPaymentSettled,
  immutableLedgerSlot,
  initialSubTab = 'accounting'
}) => {
  const [subTab, setSubTab] = useState<LedgerSubTab>(initialSubTab);
  const [quickDownloading, setQuickDownloading] = useState<'xml' | 'json' | null>(null);
  const [quickError, setQuickError] = useState<string | null>(null);
  const [xmlToValidate, setXmlToValidate] = useState<string>('');

  const handleQuickExport = async (format: 'xml' | 'json') => {
    setQuickDownloading(format);
    setQuickError(null);
    try {
      const res = await fetch(`/api/ledger/export/dian?format=${format}&scope=verified`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `Error HTTP ${res.status}`);
      }
      const text = await res.text();
      const match = (res.headers.get('Content-Disposition') || '').match(/filename="([^"]+)"/);
      const filename = match?.[1] || `DIAN_Ledger_verified.${format}`;
      const blob = new Blob([text], {
        type: format === 'xml' ? 'application/xml;charset=utf-8' : 'application/json;charset=utf-8',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err: any) {
      setQuickError(err.message || 'No se pudo exportar.');
    } finally {
      setQuickDownloading(null);
    }
  };

  const tabs = [
    { id: 'accounting', label: 'Libro Mayor Contable (Ingresos y Egresos)', icon: BookOpen },
    { id: 'dian_export', label: 'Exportación DIAN (XML / JSON)', icon: ShieldCheck },
    { id: 'xml_validator', label: 'Validador XML (Firma DIAN)', icon: FileCode2 },
    { id: 'zero_trust', label: 'Zero-Trust · Bloques · .SOL · Disco', icon: Blocks },
    { id: 'reserves', label: 'Reservas y Conciliación', icon: Database },
    { id: 'lma_hub', label: 'Libro de Transacciones LMA', icon: Coins },
    ...(immutableLedgerSlot ? [{ id: 'immutable_log', label: 'Bitácora Criptográfica', icon: Database }] as const : [])
  ];

  return (
    <div className="space-y-6">
      <div className="border-b border-white/10 pb-4 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <div>
          <p className="text-xs text-slate-400">
            Contabilidad Real <span aria-hidden="true">·</span> Ingresos, Egresos y Aduanas DIAN <span aria-hidden="true">·</span> Exportación PDF, CSV, XML y JSON
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-white mt-0.5">
            Libro Mayor y Contabilidad
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Asientos contables de caja, aprobación manual de egresos, declaraciones de aduana y exportación oficial DIAN (UBL 2.1 XML / JSON).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleQuickExport('xml')}
            disabled={quickDownloading !== null}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-300 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
          >
            <FileCode2 className="w-3.5 h-3.5" />
            {quickDownloading === 'xml' ? 'Generando…' : 'DIAN XML'}
          </button>
          <button
            type="button"
            onClick={() => handleQuickExport('json')}
            disabled={quickDownloading !== null}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 text-xs font-semibold transition cursor-pointer disabled:opacity-50"
          >
            <FileJson className="w-3.5 h-3.5" />
            {quickDownloading === 'json' ? 'Generando…' : 'DIAN JSON'}
          </button>
        </div>
      </div>

      {quickError && (
        <div className="p-3 rounded-xl bg-rose-950/35 border border-rose-500/35 text-xs text-rose-200">
          {quickError}
        </div>
      )}

      <div className="flex items-center gap-1.5 p-1 bg-[#111318] border border-white/10 rounded-xl overflow-x-auto custom-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id as LedgerSubTab)}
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

      {subTab === 'dian_export' && (
        <DianLedgerExportPanel
          onInspectXml={(xml) => {
            setXmlToValidate(xml);
            setSubTab('xml_validator');
          }}
        />
      )}

      {subTab === 'xml_validator' && (
        <DianXmlValidatorPanel initialXml={xmlToValidate} />
      )}

      {subTab === 'zero_trust' && <ZeroTrustChainInspectorPanel />}

      {subTab === 'reserves' && <LuminaxGlobalReserveLedger />}

      {subTab === 'lma_hub' && <LuminaFinanceHubLMA />}

      {subTab === 'immutable_log' && immutableLedgerSlot}
    </div>
  );
};
