import React, { useState } from 'react';
import {
  Network,
  Building2,
  ShieldCheck,
  Search,
  Download,
  Plus,
  CheckCircle2,
  HelpCircle,
  X,
  Database,
  PieChart,
  PlugZap,
  TrendingUp
} from 'lucide-react';
import { UniversalAsset } from './FinOpsUniversalRegistry';
import { FinancialContract, AuditInvoiceRecord } from './FinOpsEnterpriseErp';
import { downloadAuditEvidencePDF, downloadCSV } from '../lib/documentExportHub';

export interface IdentityRecord {
  id: string;
  identity_code: string;
  name: string;
  entity_type: 'PERSONA' | 'FAMILIA' | 'EMPRESA' | 'HOLDING_SUBSIDIARIA' | 'FUNDACION';
  sector: string;
  tax_id: string;
  jurisdiction: string;
  balance_usd: number;
  patrimony_usd: number;
  monthly_cashflow_usd: number;
  accounts_count: number;
  contracts_count: number;
  status: string;
}

export interface SchemaEntityStat {
  entity: string;
  table: string;
  count: number;
  role: string;
}

export interface Audit6WRow {
  id: string;
  quien: string;
  que: string;
  cuando: string;
  donde: string;
  cuanto: string;
  soporte: string;
  estado: string;
}

interface Props {
  consolidatedPatrimonyUSD: number;
  consolidatedPatrimonyCOP: number;
  personalNetWorthUSD: number;
  familyTotalUSD: number;
  identities: IdentityRecord[];
  holdingSummary: {
    subsidiariesCount: number;
    totalBalanceUSD: number;
    totalPatrimonyUSD: number;
    monthlyCashflowUSD: number;
  };
  schemaEntityStats: SchemaEntityStat[];
  assets: UniversalAsset[];
  contracts: FinancialContract[];
  invoices: AuditInvoiceRecord[];
  totalAuditLog: Audit6WRow[];
  trm: number;
  onRefresh: () => Promise<void>;
  onNotify: (_msg: string, _type?: 'success' | 'error') => void;
}

type InstantQueryKey = 'CONSOLIDATED' | 'COLOMBIA_DIAN' | 'CASHFLOW' | 'EXPIRING_CONTRACTS';

export const FinOpsMasterOsSchema: React.FC<Props> = ({
  consolidatedPatrimonyUSD,
  consolidatedPatrimonyCOP,
  personalNetWorthUSD,
  familyTotalUSD,
  identities,
  holdingSummary,
  schemaEntityStats,
  assets,
  contracts,
  invoices,
  totalAuditLog,
  trm,
  onRefresh,
  onNotify
}) => {
  const [activeQuery, setActiveQuery] = useState<InstantQueryKey>('CONSOLIDATED');
  const [selectedAssetId, setSelectedAssetId] = useState<string>(assets[0]?.id || '');
  const [showAddIdentity, setShowAddIdentity] = useState(false);
  const [submittingId, setSubmittingId] = useState(false);
  const [auditQuery, setAuditQuery] = useState('');

  // Add Identity Form State
  const [newName, setNewName] = useState('');
  const [newType, setNewType] = useState<'HOLDING_SUBSIDIARIA' | 'EMPRESA' | 'FUNDACION' | 'FAMILIA' | 'PERSONA'>('HOLDING_SUBSIDIARIA');
  const [newSector, setNewSector] = useState('');
  const [newTaxId, setNewTaxId] = useState('NIT 901.842.190-7');
  const [newJurisdiction, setNewJurisdiction] = useState('CO');
  const [newPatrimonyUsd, setNewPatrimonyUsd] = useState('50000');
  const [newCashflowUsd, setNewCashflowUsd] = useState('3500');

  const formatUSD = (val: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(val);

  const formatCOP = (val: number) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(val);

  const selectedAsset = assets.find(a => a.id === selectedAssetId) || assets[0] || null;
  const holdingSubsidiaries = identities.filter(i => i.entity_type === 'HOLDING_SUBSIDIARIA');
  const coreLedgers = identities.filter(i => i.entity_type !== 'HOLDING_SUBSIDIARIA');

  const colombiaAssets = assets.filter(a => a.jurisdiction === 'CO');
  const cashflowIdentities = identities.filter(i => i.monthly_cashflow_usd > 0);
  const upcomingContracts = contracts.filter(c => c.billing_cycle === 'MENSUAL' || c.renewal_or_due_date.startsWith('2026-11') || c.renewal_or_due_date.startsWith('2026-12'));

  const ledgerBaseTotal = Math.max(1, personalNetWorthUSD + familyTotalUSD + holdingSummary.totalPatrimonyUSD);
  const personalPct = Math.round((personalNetWorthUSD / ledgerBaseTotal) * 100);
  const familyPct = Math.round((familyTotalUSD / ledgerBaseTotal) * 100);
  const enterprisePct = Math.max(0, 100 - personalPct - familyPct);

  const filteredAuditRows = totalAuditLog.filter(row => {
    const q = auditQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      row.quien.toLowerCase().includes(q) ||
      row.que.toLowerCase().includes(q) ||
      row.cuando.toLowerCase().includes(q) ||
      row.donde.toLowerCase().includes(q) ||
      row.cuanto.toLowerCase().includes(q) ||
      row.soporte.toLowerCase().includes(q) ||
      row.estado.toLowerCase().includes(q)
    );
  });

  const handleCreateIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) {
      onNotify('Ingresa el nombre de la identidad o empresa del Holding.', 'error');
      return;
    }
    setSubmittingId(true);
    try {
      const res = await fetch('/api/finops-erp/identities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName.trim(),
          entityType: newType,
          sector: newSector.trim() || 'Operación Estratégica',
          taxId: newTaxId.trim(),
          jurisdiction: newJurisdiction,
          balanceUsd: Number(newPatrimonyUsd || 0),
          patrimonyUsd: Number(newPatrimonyUsd || 0),
          monthlyCashflowUsd: Number(newCashflowUsd || 0)
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error registrando identidad');
      setNewName('');
      setNewSector('');
      setShowAddIdentity(false);
      await onRefresh();
      onNotify(data.message || 'Identidad registrada en LuminaX Core.');
    } catch (err: any) {
      onNotify(err.message, 'error');
    } finally {
      setSubmittingId(false);
    }
  };

  const handleExportMasterSchemaJSON = () => {
    const schemaDoc = {
      schemaVersion: 'LUMINAX_MASTER_DATA_SCHEMA_V1',
      generatedAt: new Date().toISOString(),
      architecture: 'Sistema Operativo Patrimonial Universal (Connectors decoupled from Core Ledger)',
      coreEntities: schemaEntityStats,
      consolidatedPatrimonyUSD,
      consolidatedPatrimonyCOP,
      identitiesCount: identities.length,
      assetsCount: assets.length,
      contractsCount: contracts.length,
      invoicesCount: invoices.length
    };
    const blob = new Blob([JSON.stringify(schemaDoc, null, 2)], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'LUMINAX_ESQUEMA_MAESTRO_V1.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify('Esquema Maestro de Datos v1 exportado en JSON.');
  };

  const handleExportMasterDossierPDF = () => {
    downloadAuditEvidencePDF({
      title: 'LUMINAX CORE · ESQUEMA MAESTRO DE DATOS V1',
      scope: 'Sistema Operativo Patrimonial Universal (Holding, Identidades y 8 Preguntas)',
      fiscalYearOrPeriod: 'Consolidado 2026',
      issuedBy: 'Jhoana Cabana · LuminaX Core',
      verificationHash: `LMX-OS-SCHEMA-V1-${Date.now().toString(16)}`,
      totalItems: schemaEntityStats.length,
      totalAssetValueUSD: consolidatedPatrimonyUSD,
      records: schemaEntityStats.map((s, idx) => ({
        id: String(idx + 1),
        category: s.entity,
        description: `${s.role} (${s.table})`,
        value: `${s.count} registros`,
        status: 'VERIFICADO',
        timestamp: 'SCHEMA_V1'
      }))
    });
    onNotify('Dossier PDF del Esquema Maestro v1 descargado.');
  };

  const getTaxRuleLabel = (jur: string) => {
    if (jur === 'CO') return 'Colombia · DIAN (IVA 19% / ReteFuente / UBL 2.1)';
    if (jur === 'ES') return 'España · AEAT (IVA 21% / IRPF / Verifactu)';
    if (jur === 'MX') return 'México · SAT (IVA 16% / ISR / CFDI 4.0)';
    if (jur === 'US') return 'EE.UU. · IRS (1099-DA / W-8BEN-E)';
    if (jur === 'BR') return 'Brasil · Receita Federal / BACEN (NF-e / PIX)';
    if (jur === 'CA') return 'Canadá · CRA (GST/HST / NR4)';
    return jur;
  };

  return (
    <div className="space-y-6 font-sans text-slate-200">
      {/* 1. CABECERA SISTEMA OPERATIVO PATRIMONIAL + CONSULTOR INSTANTÁNEO */}
      <div className="p-5 rounded-2xl bg-[#0D0E12] border border-amber-500/25 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
              <Network className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">
                LuminaX Core · Sistema Operativo Patrimonial Universal
              </h2>
              <p className="text-xs text-slate-400">
                Núcleo inmutable de datos: bancos, Binance, Phantom, Solana y regulaciones operan como conectores alrededor del catastro.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleExportMasterSchemaJSON}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              Esquema v1 JSON
            </button>
            <button
              onClick={handleExportMasterDossierPDF}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              Dossier PDF
            </button>
          </div>
        </div>

        {/* 4 Instant Executive Queries */}
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-2">
            Consultas Ejecutivas en Tiempo Real sobre el Catastro
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {[
              { key: 'CONSOLIDATED', label: '¿Cuál es mi patrimonio consolidado?' },
              { key: 'COLOMBIA_DIAN', label: '¿Qué activos están regulados en Colombia?' },
              { key: 'CASHFLOW', label: '¿Qué unidades generan flujo?' },
              { key: 'EXPIRING_CONTRACTS', label: '¿Qué contratos vencen o renuevan pronto?' }
            ].map(q => (
              <button
                key={q.key}
                onClick={() => setActiveQuery(q.key as InstantQueryKey)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeQuery === q.key
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10 border border-transparent'
                }`}
              >
                {q.label}
              </button>
            ))}
          </div>

          {/* Query Answer Panel */}
          <div className="mt-3 p-4 rounded-xl bg-[#0A0B0E] border border-white/10 text-xs">
            {activeQuery === 'CONSOLIDATED' && (
              <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                <div>
                  <div className="text-slate-400">Patrimonio Consolidado Total</div>
                  <div className="text-lg font-bold text-emerald-400 font-mono tabular-nums mt-0.5">
                    {formatUSD(consolidatedPatrimonyUSD)}
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono tabular-nums">
                    ≈ {formatCOP(consolidatedPatrimonyCOP)}
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Holding LuminaX (5 Verticales)</div>
                  <div className="text-base font-bold text-white font-mono tabular-nums mt-0.5">
                    {formatUSD(holdingSummary.totalPatrimonyUSD)}
                  </div>
                  <div className="text-[11px] text-amber-300 font-mono tabular-nums">
                    Flujo: {formatUSD(holdingSummary.monthlyCashflowUSD)}/mes
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Catastro Universal Activos</div>
                  <div className="text-base font-bold text-white font-mono tabular-nums mt-0.5">
                    {assets.length} Activos Verificados
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {assets.filter(a => a.rwa_tokenized === 1).length} RWA · {colombiaAssets.length} en Colombia
                  </div>
                </div>
                <div>
                  <div className="text-slate-400">Separación de Ledgers</div>
                  <div className="text-base font-bold text-emerald-300 mt-0.5">3 Ledgers Aislados</div>
                  <div className="text-[11px] text-slate-400">Personal · Familiar · Corporativo</div>
                </div>
              </div>
            )}

            {activeQuery === 'COLOMBIA_DIAN' && (
              <div className="space-y-2">
                <div className="font-bold text-emerald-300">
                  {colombiaAssets.length} Activos Regulados bajo Jurisdicción Colombia (DIAN)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {colombiaAssets.map(a => (
                    <div key={a.id} className="p-2.5 rounded-lg bg-white/[0.03] border border-white/10 flex justify-between items-center gap-2">
                      <div className="min-w-0">
                        <div className="font-mono font-bold text-white truncate">{a.asset_code} · {a.name}</div>
                        <div className="text-[10px] text-slate-400 truncate">{a.location}</div>
                      </div>
                      <div className="font-mono tabular-nums font-bold text-emerald-400 shrink-0">
                        {formatUSD(a.market_value_usd)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeQuery === 'CASHFLOW' && (
              <div className="space-y-2">
                <div className="font-bold text-amber-300">
                  {cashflowIdentities.length} Entidades Generadoras de Flujo Mensual Recurrente
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                  {cashflowIdentities.map(ent => (
                    <div key={ent.id} className="p-2.5 rounded-lg bg-white/[0.03] border border-white/10">
                      <div className="font-semibold text-white truncate">{ent.name}</div>
                      <div className="text-[11px] text-slate-400 truncate">{ent.sector}</div>
                      <div className="font-mono tabular-nums font-bold text-emerald-400 mt-1">
                        +{formatUSD(ent.monthly_cashflow_usd)} / mes
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeQuery === 'EXPIRING_CONTRACTS' && (
              <div className="space-y-2">
                <div className="font-bold text-amber-300">
                  {upcomingContracts.length} Contratos con Renovación o Vencimiento Próximo (Ciclo Mensual / Q4 2026)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {upcomingContracts.map(c => (
                    <div key={c.id} className="p-2.5 rounded-lg bg-white/[0.03] border border-white/10 flex justify-between items-center gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold text-white truncate">{c.counterparty}</div>
                        <div className="text-[10px] font-mono text-slate-400">Vence/Renueva: {c.renewal_or_due_date}</div>
                      </div>
                      <div className="font-mono tabular-nums font-bold text-amber-300 shrink-0">
                        {c.amount.toLocaleString('en-US')} {c.currency}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 1B. MÓDULO 2: GRÁFICO PATRIMONIAL CONSOLIDADO (3 LEDGERS SEPARADOS) */}
      <div className="p-5 rounded-2xl bg-[#0D0E12] border border-emerald-500/25 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <PieChart className="w-4 h-4 text-emerald-400" />
              Gráfico Patrimonial Consolidado · Separación Estricta de 3 Ledgers
            </h3>
            <p className="text-xs text-slate-400">
              Patrimonio Personal + Patrimonio Familiar + Patrimonio Empresarial / Holding = Patrimonio Consolidado (sin mezclar cuentas).
            </p>
          </div>
          <div className="text-right font-mono tabular-nums">
            <div className="text-[11px] text-slate-400 uppercase">Patrimonio Consolidado</div>
            <div className="text-lg font-bold text-emerald-400">
              {formatUSD(consolidatedPatrimonyUSD)}
            </div>
            <div className="text-[11px] text-slate-400">≈ {formatCOP(consolidatedPatrimonyCOP)}</div>
          </div>
        </div>

        {/* Stacked Proportional Bar */}
        <div className="space-y-2">
          <div className="w-full h-4 rounded-full bg-white/5 overflow-hidden flex border border-white/10">
            <div
              style={{ width: `${personalPct}%` }}
              className="h-full bg-emerald-400 transition-all duration-500"
              title={`Personal: ${personalPct}%`}
            />
            <div
              style={{ width: `${familyPct}%` }}
              className="h-full bg-cyan-400 transition-all duration-500"
              title={`Familiar: ${familyPct}%`}
            />
            <div
              style={{ width: `${enterprisePct}%` }}
              className="h-full bg-amber-400 transition-all duration-500"
              title={`Empresarial / Holding: ${enterprisePct}%`}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono tabular-nums text-slate-300">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-400 inline-block" />
              Personal ({personalPct}%): {formatUSD(personalNetWorthUSD)}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-cyan-400 inline-block" />
              Familiar ({familyPct}%): {formatUSD(familyTotalUSD)}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block" />
              Empresarial & Holding ({enterprisePct}%): {formatUSD(holdingSummary.totalPatrimonyUSD)}
            </span>
          </div>
        </div>

        {/* 3 Isolated Ledger Breakdown Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          {[
            {
              title: 'Ledger 1 · Patrimonio Personal',
              subtitle: 'Jhoana Cabana · Nunca mezclado con LuminaX',
              usd: personalNetWorthUSD,
              pct: personalPct,
              barColor: 'bg-emerald-400',
              textColor: 'text-emerald-400'
            },
            {
              title: 'Ledger 2 · Patrimonio Familiar',
              subtitle: 'Fondo Común, Vivienda, Educación, Herencias',
              usd: familyTotalUSD,
              pct: familyPct,
              barColor: 'bg-cyan-400',
              textColor: 'text-cyan-400'
            },
            {
              title: 'Ledger 3 · Empresarial & Holding',
              subtitle: `${holdingSummary.subsidiariesCount} Verticales (IA · Cloud · Energía · Comercio · Minería)`,
              usd: holdingSummary.totalPatrimonyUSD,
              pct: enterprisePct,
              barColor: 'bg-amber-400',
              textColor: 'text-amber-300'
            }
          ].map(card => (
            <div key={card.title} className="p-3.5 rounded-xl bg-[#0A0B0E] border border-white/10 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-white">{card.title}</span>
                <span className={`font-mono font-bold tabular-nums ${card.textColor}`}>{card.pct}%</span>
              </div>
              <div className="text-[11px] text-slate-400">{card.subtitle}</div>
              <div className="w-full h-1.5 rounded-full bg-white/5 overflow-hidden">
                <div style={{ width: `${card.pct}%` }} className={`h-full ${card.barColor}`} />
              </div>
              <div className="flex items-center justify-between font-mono tabular-nums pt-0.5">
                <span className={`font-bold ${card.textColor}`}>{formatUSD(card.usd)}</span>
                <span className="text-[11px] text-slate-400">{formatCOP(card.usd * trm)}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. NIVEL 3 & NIVEL 4: LUMINA X HOLDING & REGISTRO MAESTRO DE IDENTIDADES */}
      <div className="p-5 rounded-2xl bg-[#0D0E12] border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-amber-400" />
              Nivel 3 & 4 · LuminaX Holding (IA · Cloud · Energía · Comercio · Minería) & Identidades Separadas
            </h3>
            <p className="text-xs text-slate-400">
              Tres ledgers patrimoniales nunca mezclados (Personal, Familiar, Empresa) junto al grupo empresarial completo en un mismo panel.
            </p>
          </div>
          <button
            onClick={() => setShowAddIdentity(v => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Nueva Identidad / Empresa Holding
          </button>
        </div>

        {showAddIdentity && (
          <form onSubmit={handleCreateIdentity} className="p-4 rounded-xl bg-[#0A0B0E] border border-amber-500/35 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-amber-300">Registrar Nueva Entidad en LuminaX Core</h4>
              <button type="button" onClick={() => setShowAddIdentity(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Nombre Entidad / Vertical</label>
                <input
                  type="text"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="Ej. LuminaX Nodos & Minerales S.A.S."
                  className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Tipo de Identidad</label>
                <select
                  value={newType}
                  onChange={e => setNewType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                >
                  <option value="HOLDING_SUBSIDIARIA">Vertical Holding LuminaX</option>
                  <option value="EMPRESA">Empresa Independiente</option>
                  <option value="FUNDACION">Fundación / Sin Ánimo de Lucro</option>
                  <option value="FAMILIA">Núcleo Familiar</option>
                  <option value="PERSONA">Persona Natural</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Sector / Objeto</label>
                <input
                  type="text"
                  value={newSector}
                  onChange={e => setNewSector(e.target.value)}
                  placeholder="Ej. Energía Solar / Logística"
                  className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">NIT / Tax ID</label>
                <input
                  type="text"
                  value={newTaxId}
                  onChange={e => setNewTaxId(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Jurisdicción</label>
                <select
                  value={newJurisdiction}
                  onChange={e => setNewJurisdiction(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                >
                  <option value="CO">Colombia (DIAN)</option>
                  <option value="US">EE.UU. (IRS)</option>
                  <option value="ES">España (AEAT)</option>
                  <option value="MX">México (SAT)</option>
                  <option value="BR">Brasil (Receita)</option>
                  <option value="CA">Canadá (CRA)</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Patrimonio USD</label>
                  <input
                    type="number"
                    value={newPatrimonyUsd}
                    onChange={e => setNewPatrimonyUsd(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Flujo Mensual USD</label>
                  <input
                    type="number"
                    value={newCashflowUsd}
                    onChange={e => setNewCashflowUsd(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white font-mono"
                  />
                </div>
              </div>
            </div>
            <div className="flex justify-end">
              <button type="submit" disabled={submittingId} className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 font-bold cursor-pointer">
                {submittingId ? 'Registrando...' : 'Guardar en Registro Maestro'}
              </button>
            </div>
          </form>
        )}

        {/* Three Separated Ledgers Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {coreLedgers.map(ledger => (
            <div key={ledger.id} className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-1">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-mono font-bold text-emerald-400">{ledger.entity_type} · {ledger.identity_code}</span>
                <span className="font-mono text-slate-400">{ledger.jurisdiction}</span>
              </div>
              <div className="text-sm font-bold text-white">{ledger.name}</div>
              <div className="text-[11px] text-slate-400">{ledger.sector} · {ledger.tax_id}</div>
              <div className="pt-1 flex items-center justify-between font-mono tabular-nums text-xs">
                <span className="text-slate-300">Patrimonio</span>
                <span className="font-bold text-emerald-400">{formatUSD(ledger.patrimony_usd)}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Holding Subsidiaries Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-[11px] text-slate-400 uppercase">
                <th className="py-2 pr-3 font-semibold">Vertical Holding</th>
                <th className="py-2 px-3 font-semibold">Sector & Identificación Fiscal</th>
                <th className="py-2 px-3 font-semibold text-right">Cuentas / Contratos</th>
                <th className="py-2 px-3 font-semibold text-right">Flujo Mensual</th>
                <th className="py-2 pl-3 font-semibold text-right">Patrimonio USD</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs">
              {holdingSubsidiaries.map(sub => (
                <tr key={sub.id} className="hover:bg-white/[0.02]">
                  <td className="py-2.5 pr-3">
                    <div className="font-semibold text-white">{sub.name}</div>
                    <div className="text-[10px] font-mono text-amber-300">{sub.identity_code} · {sub.jurisdiction}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="text-slate-200">{sub.sector}</div>
                    <div className="text-[11px] font-mono text-slate-400">{sub.tax_id}</div>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-300 whitespace-nowrap">
                    {sub.accounts_count} ctas · {sub.contracts_count} ctrs
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-emerald-400 whitespace-nowrap">
                    +{formatUSD(sub.monthly_cashflow_usd)}
                  </td>
                  <td className="py-2.5 pl-3 text-right font-mono tabular-nums font-bold text-white whitespace-nowrap">
                    {formatUSD(sub.patrimony_usd)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. LAS 8 PREGUNTAS UNIVERSALES PARA CUALQUIER ACTIVO + ESQUEMA MAESTRO V1 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: 8 Questions Inspector */}
        <div className="lg:col-span-7 p-5 rounded-2xl bg-[#0D0E12] border border-emerald-500/25 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <HelpCircle className="w-4 h-4 text-emerald-400" />
                Las 8 Preguntas Universales del Catastro
              </h3>
              <p className="text-xs text-slate-400">
                Desde 500 USDT en Binance hasta un inmueble de $300.000 USD o un lote de superconductores y litio responden la misma estructura.
              </p>
            </div>
            <select
              value={selectedAsset?.id || ''}
              onChange={e => setSelectedAssetId(e.target.value)}
              className="px-3 py-1.5 rounded-lg bg-[#0A0B0E] border border-white/15 text-xs text-white max-w-xs"
            >
              {assets.map(a => (
                <option key={a.id} value={a.id}>
                  {a.asset_code} — {a.name}
                </option>
              ))}
            </select>
          </div>

          {selectedAsset && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {[
                { q: '1. ¿Qué tengo?', a: `${selectedAsset.asset_code} · ${selectedAsset.name} (${selectedAsset.quantity_label})` },
                { q: '2. ¿Quién es dueño?', a: `${selectedAsset.owner_entity} (${selectedAsset.owner_verified ? 'Titularidad Verificada' : 'Pendiente'})` },
                { q: '3. ¿Dónde está?', a: `${selectedAsset.location} · Bóveda ${selectedAsset.vault_bucket}` },
                { q: '4. ¿Cuánto vale?', a: `${formatUSD(selectedAsset.market_value_usd)} · ${formatCOP(selectedAsset.market_value_usd * trm)}` },
                { q: '5. ¿Qué contrato / documento lo soporta?', a: selectedAsset.document_ref },
                { q: '6. ¿Qué país lo regula?', a: getTaxRuleLabel(selectedAsset.jurisdiction) },
                { q: '7. ¿Dónde está el dinero asociado?', a: `Tesorería ${selectedAsset.owner_entity} · Equiv. ${selectedAsset.lum_equivalent.toLocaleString('en-US')} LUM` },
                { q: '8. ¿Está auditado?', a: `${selectedAsset.audit_passed ? 'SÍ · Auditado' : 'PENDIENTE'} · Hash ${selectedAsset.hash_sha256.slice(0, 20)}...` }
              ].map(item => (
                <div key={item.q} className="p-3 rounded-xl bg-white/[0.02] border border-white/10 space-y-1">
                  <div className="text-[11px] font-bold text-emerald-300">{item.q}</div>
                  <div className="text-xs text-slate-200 break-words">{item.a}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right: Esquema Maestro de Datos v1 (8 Core Entities) */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-[#0D0E12] border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Database className="w-4 h-4 text-amber-400" />
                Esquema Maestro de Datos v1
              </h3>
              <p className="text-xs text-slate-400">8 Entidades nucleares con conteo real en SQLite.</p>
            </div>
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          </div>

          <div className="space-y-2">
            {schemaEntityStats.map(stat => (
              <div key={stat.entity} className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/[0.02] border border-white/10 text-xs">
                <div className="min-w-0">
                  <div className="font-bold text-white">{stat.entity}</div>
                  <div className="text-[11px] text-slate-400 truncate">{stat.role}</div>
                </div>
                <div className="text-right font-mono tabular-nums shrink-0">
                  <div className="font-bold text-amber-300">{stat.count}</div>
                  <div className="text-[10px] text-slate-500">{stat.table}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 4. AUDITORÍA TOTAL 6W (QUIÉN · QUÉ · CUÁNDO · DÓNDE · CUÁNTO · SOPORTE) */}
      <div className="p-5 rounded-2xl bg-[#0D0E12] border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Motor de Auditoría Total 6W · Quién · Qué · Cuándo · Dónde · Cuánto · Soporte
            </h3>
            <p className="text-xs text-slate-400">
              Regla Fundacional: nada existe en LuminaX si no tiene evidencia y trazabilidad completa sobre el catastro.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={auditQuery}
                onChange={e => setAuditQuery(e.target.value)}
                placeholder="Filtrar 6W (ej. DIAN, Litio, Solana)..."
                className="pl-8 pr-3 py-1.5 rounded-lg bg-[#0A0B0E] border border-white/15 text-xs text-white w-60"
              />
            </div>
            <button
              onClick={() => {
                downloadCSV(
                  filteredAuditRows.map(r => ({
                    Quien: r.quien,
                    Que: r.que,
                    Cuando: r.cuando,
                    Donde: r.donde,
                    Cuanto: r.cuanto,
                    Soporte: r.soporte,
                    Estado: r.estado
                  })),
                  'LUMINAX_AUDITORIA_TOTAL_6W.csv'
                );
                onNotify('Bitácora de Auditoría Total 6W exportada en CSV.');
              }}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              CSV 6W
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-[11px] text-slate-400 uppercase">
                <th className="py-2 pr-3 font-semibold">Quién</th>
                <th className="py-2 px-3 font-semibold">Qué</th>
                <th className="py-2 px-3 font-semibold">Cuándo</th>
                <th className="py-2 px-3 font-semibold">Dónde</th>
                <th className="py-2 px-3 font-semibold text-right">Cuánto</th>
                <th className="py-2 px-3 font-semibold">Soporte & Hash</th>
                <th className="py-2 pl-3 font-semibold text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs">
              {filteredAuditRows.map(row => (
                <tr key={row.id} className="hover:bg-white/[0.02]">
                  <td className="py-2.5 pr-3 font-semibold text-white whitespace-nowrap">{row.quien}</td>
                  <td className="py-2.5 px-3 text-slate-200">{row.que}</td>
                  <td className="py-2.5 px-3 font-mono tabular-nums text-slate-400 whitespace-nowrap">{row.cuando}</td>
                  <td className="py-2.5 px-3 text-slate-300">{row.donde}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-emerald-400 whitespace-nowrap">
                    {row.cuanto}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px] text-slate-400 max-w-xs truncate" title={row.soporte}>
                    {row.soporte}
                  </td>
                  <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-bold">
                      {row.estado}
                    </span>
                  </td>
                </tr>
              ))}
              {filteredAuditRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-6 text-center text-xs text-slate-400">
                    No hay registros 6W que coincidan con la búsqueda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5. ESCALABILIDAD AÑO 1 -> AÑO 10 & CONECTORES INTERCAMBIABLES */}
      <div className="p-5 rounded-2xl bg-[#0D0E12] border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-amber-400" />
              Hoja de Ruta Evolutiva (Año 1 → Año 10) & Conectores Desacoplados
            </h3>
            <p className="text-xs text-slate-400">
              Bancos, Binance, Phantom, Solana y portales fiscales funcionan como conectores reemplazables sin alterar el núcleo de datos.
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] font-mono text-amber-300 shrink-0">
            <PlugZap className="w-3.5 h-3.5" />
            Core Ledger Inmutable
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {[
            {
              year: 'Año 1 · Operación',
              focus: 'Facturación DIAN, Tesorería Personal vs Empresa y Puente LUM → Phantom → Binance → COP.',
              status: 'ACTIVO HOY'
            },
            {
              year: 'Año 3 · Holding Multi-País',
              focus: '5+ verticales corporativas, patrimonio familiar blindado y conciliación en CO, ES, MX, US, BR y CA.',
              status: 'ESCALANDO'
            },
            {
              year: 'Año 5 · Catastro RWA',
              focus: 'Tokenización auditada de yacimientos y materiales (litio, oro, petróleo, superconductores, reciclaje) y nodos bajo 7 evidencias.',
              status: 'LISTO EN CORE'
            },
            {
              year: 'Año 10 · SO Patrimonial',
              focus: 'Capa superior universal sobre exchanges, wallets, bancos y ERPs con portabilidad criptográfica total.',
              status: 'ARQUITECTURA V1'
            }
          ].map(stage => (
            <div key={stage.year} className="p-3.5 rounded-xl bg-[#0A0B0E] border border-white/10 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-amber-300">{stage.year}</span>
                <span className="text-[10px] font-mono text-emerald-400">{stage.status}</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">{stage.focus}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
