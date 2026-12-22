import React, { useState } from 'react';
import {
  Wallet,
  ShieldCheck,
  TrendingUp,
  Target,
  Plus,
  Download,
  ArrowRight,
  Landmark,
  Coins,
  PiggyBank,
  CreditCard,
  CheckCircle2,
  Edit3,
  Save,
  X
} from 'lucide-react';
import { downloadCSV, downloadAuditEvidencePDF } from '../lib/documentExportHub';

export interface PersonalAccount {
  id: string;
  name: string;
  category: string;
  account_type: 'ASSET' | 'LIABILITY';
  currency: string;
  balance: number;
  balance_usd: number;
  institution: string;
  updated_at?: string;
}

export interface PersonalLedgerEntry {
  id: string;
  date: string;
  flow_stage: 'INGRESO_PERSONAL' | 'CUENTA_PERSONAL' | 'GASTO_PERSONAL' | 'AHORRO_INVERSION';
  category: string;
  description: string;
  amount_cop: number;
  account_id: string;
  goal_horizon: string;
}

export interface PersonalGoal {
  id: string;
  horizon: 'CORTO_PLAZO' | 'MEDIANO_PLAZO' | 'LARGO_PLAZO';
  title: string;
  target_cop: number;
  current_cop: number;
  deadline: string;
  status: string;
}

export interface FinOpsPersonalData {
  accounts: PersonalAccount[];
  ledger: PersonalLedgerEntry[];
  goals: PersonalGoal[];
  assetsCOP: number;
  liabilitiesCOP: number;
  netWorthCOP: number;
  netWorthUSD: number;
}

interface Props {
  personal: FinOpsPersonalData;
  trm: number;
  onRefresh: () => Promise<void>;
  onNotify: (_msg: string, _type?: 'success' | 'error') => void;
}

const FLOW_STAGES = [
  { key: 'INGRESO_PERSONAL', label: 'Ingresos Personales', desc: 'Honorarios, utilidades y servicios' },
  { key: 'CUENTA_PERSONAL', label: 'Cuenta Personal', desc: 'Bancolombia Personal & Nequi' },
  { key: 'GASTO_PERSONAL', label: 'Gastos Personales', desc: 'Vivienda, alimentación, movilidad' },
  { key: 'AHORRO_INVERSION', label: 'Ahorro / Inversión', desc: 'Reserva, Binance, SOL y LUM' }
] as const;

export const FinOpsPersonalErp: React.FC<Props> = ({ personal, trm, onRefresh, onNotify }) => {
  const [ownerName, setOwnerName] = useState('Jhoana Cabana');
  const [periodLabel, setPeriodLabel] = useState('Noviembre 2026');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingAccountId, setEditingAccountId] = useState<string | null>(null);
  const [editingBalance, setEditingBalance] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);

  // New Entry Form State
  const [flowStage, setFlowStage] = useState<'INGRESO_PERSONAL' | 'GASTO_PERSONAL' | 'AHORRO_INVERSION'>('INGRESO_PERSONAL');
  const [category, setCategory] = useState('Servicios');
  const [description, setDescription] = useState('');
  const [amountCop, setAmountCop] = useState('');
  const [accountId, setAccountId] = useState(personal.accounts[0]?.id || 'pa-banco-01');
  const [goalHorizon, setGoalHorizon] = useState('CORTO_PLAZO');

  const categoryOptions: Record<string, string[]> = {
    INGRESO_PERSONAL: ['Servicios', 'Ventas', 'Otros'],
    GASTO_PERSONAL: ['Vivienda', 'Alimentacion', 'Tecnologia', 'Transporte', 'Otros'],
    AHORRO_INVERSION: ['Ahorro', 'Binance', 'LUM', 'SOL']
  };

  const formatCOP = (val: number) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(val);

  const formatUSD = (val: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(val);

  // Compute monthly template breakdown
  const ingresosTotal = personal.ledger
    .filter(l => l.flow_stage === 'INGRESO_PERSONAL')
    .reduce((s, l) => s + Math.abs(l.amount_cop), 0);

  const gastosTotal = personal.ledger
    .filter(l => l.flow_stage === 'GASTO_PERSONAL')
    .reduce((s, l) => s + Math.abs(l.amount_cop), 0);

  const inversionesTotal = personal.ledger
    .filter(l => l.flow_stage === 'AHORRO_INVERSION' && l.category !== 'Ahorro')
    .reduce((s, l) => s + Math.abs(l.amount_cop), 0);

  const ahorroCuentaTotal = personal.accounts
    .filter(a => a.category === 'AHORRO')
    .reduce((s, a) => s + (a.currency === 'COP' ? a.balance : a.balance * trm), 0);

  const sumByCategory = (stage: string, cat: string) =>
    personal.ledger
      .filter(l => l.flow_stage === stage && l.category.toLowerCase() === cat.toLowerCase())
      .reduce((s, l) => s + Math.abs(l.amount_cop), 0);

  const handleFlowStageChange = (stage: 'INGRESO_PERSONAL' | 'GASTO_PERSONAL' | 'AHORRO_INVERSION') => {
    setFlowStage(stage);
    setCategory(categoryOptions[stage][0]);
  };

  const handleSubmitEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(amountCop);
    if (!description.trim() || !numeric || numeric <= 0) {
      onNotify('Ingresa una descripción y un monto válido en COP.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/finops-erp/personal/entry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          flowStage,
          category,
          description: description.trim(),
          amountCop: numeric,
          accountId,
          goalHorizon
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Error registrando movimiento personal');
      }
      setDescription('');
      setAmountCop('');
      setShowAddForm(false);
      await onRefresh();
      onNotify(data.message || 'Movimiento personal guardado correctamente.');
    } catch (err: any) {
      onNotify(err.message || 'Error al guardar el movimiento.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSaveAccountBalance = async (id: string) => {
    const val = Number(editingBalance);
    if (isNaN(val) || val < 0) {
      onNotify('Saldo inválido.', 'error');
      return;
    }
    try {
      const res = await fetch('/api/finops-erp/personal/account-update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, balance: val })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error actualizando saldo');
      setEditingAccountId(null);
      await onRefresh();
      onNotify('Saldo de cuenta personal actualizado y Patrimonio Neto recalculado.');
    } catch (err: any) {
      onNotify(err.message, 'error');
    }
  };

  const handleExportTemplateCSV = () => {
    const rows = [
      ...personal.accounts.map(a => ({
        Tipo_Registro: a.account_type === 'ASSET' ? 'ACTIVO_PERSONAL' : 'PASIVO_PERSONAL',
        Entidad_Categoria: `${a.institution} (${a.category})`,
        Descripcion: a.name,
        Moneda: a.currency,
        Saldo_Nativo: a.balance,
        Equivalente_USD: a.balance_usd
      })),
      ...personal.ledger.map(l => ({
        Tipo_Registro: l.flow_stage,
        Entidad_Categoria: l.category,
        Descripcion: l.description,
        Moneda: 'COP',
        Saldo_Nativo: l.amount_cop,
        Equivalente_USD: Number((l.amount_cop / trm).toFixed(2))
      }))
    ];
    downloadCSV(rows, `LUMINAX_PERSONAL_${periodLabel.replace(/\s+/g, '_')}.csv`);
    onNotify('Plantilla Financiera Personal exportada en CSV.');
  };

  const handleExportPersonalDossierPDF = () => {
    downloadAuditEvidencePDF({
      title: `LUMINAX PERSONAL — ${ownerName}`,
      scope: 'Tesorería Personal Aislada & Patrimonio Neto',
      fiscalYearOrPeriod: periodLabel,
      issuedBy: `${ownerName} (Titular Marca Unipersonal)`,
      verificationHash: `LUMINAX-PERSONAL-ISOLATED-${Date.now().toString(16)}`,
      totalItems: personal.accounts.length + personal.ledger.length,
      totalAssetValueUSD: personal.netWorthUSD,
      records: [
        ...personal.accounts.map(a => ({
          id: a.id,
          category: a.account_type === 'ASSET' ? `ACTIVO · ${a.category}` : `PASIVO · ${a.category}`,
          description: `${a.name} (${a.institution})`,
          value: a.currency === 'COP' ? formatCOP(a.balance) : formatUSD(a.balance),
          status: a.account_type === 'ASSET' ? 'DISPONIBLE' : 'OBLIGACIÓN',
          timestamp: periodLabel
        })),
        ...personal.ledger.slice(0, 12).map(l => ({
          id: l.id,
          category: `${l.flow_stage} · ${l.category}`,
          description: l.description,
          value: formatCOP(l.amount_cop),
          status: 'VERIFICADO',
          timestamp: l.date
        }))
      ]
    });
    onNotify('Dossier PDF de Patrimonio Personal descargado.');
  };

  return (
    <div className="space-y-6 font-sans text-slate-200">
      {/* 1. Strict Separation Notice + Personal Flow Banner */}
      <div className="p-5 rounded-2xl bg-[#0D0E12] border border-emerald-500/25">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white tracking-tight">
                  Tesorería Personal & Patrimonio Neto
                </h2>
                <p className="text-xs text-slate-400">
                  Bóveda separada de la operación corporativa. Nunca mezclar gastos de LuminaX en este libro.
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowAddForm(v => !v)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Registrar Movimiento Personal
            </button>
            <button
              onClick={handleExportTemplateCSV}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              Exportar CSV
            </button>
            <button
              onClick={handleExportPersonalDossierPDF}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              Reporte PDF
            </button>
          </div>
        </div>

        {/* Strict Personal Cashflow Pipeline */}
        <div className="mt-4">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-2.5">
            Flujo Financiero Personal Estricto
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {FLOW_STAGES.map((stage, idx) => (
              <div key={stage.key} className="relative flex items-center gap-3 p-3 rounded-xl bg-white/[0.03] border border-white/10">
                <div className="w-7 h-7 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center font-mono text-xs font-bold shrink-0">
                  {idx + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-white truncate">{stage.label}</div>
                  <div className="text-[11px] text-slate-400 truncate">{stage.desc}</div>
                </div>
                {idx < FLOW_STAGES.length - 1 && (
                  <ArrowRight className="hidden lg:block w-4 h-4 text-slate-500 shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Add Personal Movement Form */}
      {showAddForm && (
        <form onSubmit={handleSubmitEntry} className="p-5 rounded-2xl bg-[#0D0E12] border border-emerald-500/35 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Nuevo Registro en Plantilla Personal</h3>
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="p-1 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Etapa del Flujo</label>
              <select
                value={flowStage}
                onChange={e => handleFlowStageChange(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl bg-[#0A0B0E] border border-white/15 text-xs text-white focus:border-emerald-500 outline-none"
              >
                <option value="INGRESO_PERSONAL">Ingreso Personal (+)</option>
                <option value="GASTO_PERSONAL">Gasto Personal (-)</option>
                <option value="AHORRO_INVERSION">Ahorro / Inversión</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Categoría</label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0A0B0E] border border-white/15 text-xs text-white focus:border-emerald-500 outline-none"
              >
                {categoryOptions[flowStage].map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Cuenta Afectada</label>
              <select
                value={accountId}
                onChange={e => setAccountId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[#0A0B0E] border border-white/15 text-xs text-white focus:border-emerald-500 outline-none"
              >
                {personal.accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>{acc.name} ({acc.currency})</option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Descripción / Concepto</label>
              <input
                type="text"
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Ej. Pago arriendo apartamento, ingreso honorarios, aporte Binance..."
                className="w-full px-3 py-2 rounded-xl bg-[#0A0B0E] border border-white/15 text-xs text-white focus:border-emerald-500 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">Monto (COP)</label>
              <input
                type="number"
                min="1"
                value={amountCop}
                onChange={e => setAmountCop(e.target.value)}
                placeholder="1500000"
                className="w-full px-3 py-2 rounded-xl bg-[#0A0B0E] border border-white/15 text-xs text-white font-mono tabular-nums focus:border-emerald-500 outline-none"
                required
              />
            </div>
          </div>
          <div className="flex items-center justify-between pt-2">
            <div className="flex items-center gap-2">
              <span className="text-[11px] text-slate-400">Objetivo asociado:</span>
              <select
                value={goalHorizon}
                onChange={e => setGoalHorizon(e.target.value)}
                className="px-2.5 py-1 rounded-lg bg-[#0A0B0E] border border-white/15 text-xs text-slate-200"
              >
                <option value="N/A">Sin objetivo específico</option>
                <option value="CORTO_PLAZO">Corto plazo</option>
                <option value="MEDIANO_PLAZO">Mediano plazo</option>
                <option value="LARGO_PLAZO">Largo plazo</option>
              </select>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              {submitting ? 'Guardando...' : 'Guardar en Libro Personal'}
            </button>
          </div>
        </form>
      )}

      {/* 2. PATRIMONIO NETO SUMMARY CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-[#0D0E12] border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Activos Personales</span>
            <Landmark className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-bold text-white font-mono tabular-nums">
            {formatCOP(personal.assetsCOP)}
          </div>
          <div className="text-[11px] text-slate-400 font-mono tabular-nums mt-1">
            ≈ {formatUSD(personal.assetsCOP / trm)}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#0D0E12] border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Pasivos / Deudas</span>
            <CreditCard className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-xl font-bold text-rose-300 font-mono tabular-nums">
            {formatCOP(personal.liabilitiesCOP)}
          </div>
          <div className="text-[11px] text-slate-400 font-mono tabular-nums mt-1">
            Créditos y tarjetas personales
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#0D0E12] border border-emerald-500/35">
          <div className="flex items-center justify-between text-xs text-emerald-300 font-semibold mb-1">
            <span>Patrimonio Neto (Activos − Pasivos)</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-bold text-emerald-400 font-mono tabular-nums">
            {formatCOP(personal.netWorthCOP)}
          </div>
          <div className="text-[11px] text-emerald-300/80 font-mono tabular-nums mt-1">
            {formatUSD(personal.netWorthUSD)} (TRM ${trm.toLocaleString('es-CO')})
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#0D0E12] border border-white/10">
          <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
            <span>Flujo Mensual Neto</span>
            <PiggyBank className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-bold text-white font-mono tabular-nums">
            {formatCOP(ingresosTotal - gastosTotal)}
          </div>
          <div className="text-[11px] text-slate-400 font-mono tabular-nums mt-1">
            Ingresos {formatCOP(ingresosTotal)} · Gastos {formatCOP(gastosTotal)}
          </div>
        </div>
      </div>

      {/* 3. TESORERÍA PERSONAL ACCOUNTS + PLANTILLA FINANCIERA PERSONAL */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Accounts Table (Banco personal, Nequi, Binance, Cripto, Ahorro, Efectivo, Deudas) */}
        <div className="lg:col-span-6 p-5 rounded-2xl bg-[#0D0E12] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold text-white">Cuentas de Tesorería Personal</h3>
              <p className="text-xs text-slate-400">Edita cualquier saldo para recalcular tu Patrimonio Neto en tiempo real.</p>
            </div>
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-[11px] text-slate-400 uppercase">
                  <th className="py-2 pr-2 font-semibold">Categoría / Cuenta</th>
                  <th className="py-2 px-2 font-semibold">Tipo</th>
                  <th className="py-2 px-2 font-semibold text-right">Saldo Nativo</th>
                  <th className="py-2 pl-2 font-semibold text-right">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs">
                {personal.accounts.map(acc => {
                  const isEditing = editingAccountId === acc.id;
                  return (
                    <tr key={acc.id} className="hover:bg-white/[0.02]">
                      <td className="py-2.5 pr-2">
                        <div className="font-semibold text-white">{acc.name}</div>
                        <div className="text-[11px] text-slate-400">{acc.institution} · {acc.category}</div>
                      </td>
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          acc.account_type === 'ASSET'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-rose-500/15 text-rose-300'
                        }`}>
                          {acc.account_type === 'ASSET' ? 'ACTIVO' : 'PASIVO'}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-right font-mono tabular-nums whitespace-nowrap">
                        {isEditing ? (
                          <input
                            type="number"
                            value={editingBalance}
                            onChange={e => setEditingBalance(e.target.value)}
                            className="w-28 px-2 py-1 rounded bg-[#0A0B0E] border border-emerald-500 text-right text-xs text-white outline-none"
                          />
                        ) : (
                          <div>
                            <div className="font-bold text-white">
                              {acc.currency === 'COP' ? formatCOP(acc.balance) : `${acc.balance.toLocaleString('en-US')} ${acc.currency}`}
                            </div>
                            <div className="text-[10px] text-slate-400">{formatUSD(acc.balance_usd)}</div>
                          </div>
                        )}
                      </td>
                      <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                        {isEditing ? (
                          <div className="inline-flex items-center gap-1">
                            <button
                              onClick={() => handleSaveAccountBalance(acc.id)}
                              className="p-1.5 rounded bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 cursor-pointer"
                              title="Guardar saldo"
                            >
                              <Save className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => setEditingAccountId(null)}
                              className="p-1.5 rounded bg-white/5 text-slate-400 hover:text-white cursor-pointer"
                              title="Cancelar"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => {
                              setEditingAccountId(acc.id);
                              setEditingBalance(String(acc.balance));
                            }}
                            className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-slate-300 cursor-pointer"
                            title="Actualizar saldo"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: Plantilla Financiera Personal LUMINAX PERSONAL */}
        <div className="lg:col-span-6 p-5 rounded-2xl bg-[#0D0E12] border border-amber-500/25 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-amber-400 font-bold">
                Plantilla Financiera Personal
              </span>
              <h3 className="text-base font-bold text-white">LUMINAX PERSONAL</h3>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <input
                type="text"
                value={ownerName}
                onChange={e => setOwnerName(e.target.value)}
                aria-label="Nombre titular"
                className="w-32 px-2.5 py-1 rounded-lg bg-[#0A0B0E] border border-white/15 text-white font-semibold text-xs"
              />
              <input
                type="text"
                value={periodLabel}
                onChange={e => setPeriodLabel(e.target.value)}
                aria-label="Periodo financiero"
                className="w-32 px-2.5 py-1 rounded-lg bg-[#0A0B0E] border border-white/15 text-amber-300 font-semibold text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* INGRESOS */}
            <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
              <div className="flex items-center justify-between font-bold text-emerald-400">
                <span>INGRESOS</span>
                <span className="font-mono tabular-nums">{formatCOP(ingresosTotal)}</span>
              </div>
              <div className="space-y-1 text-slate-300">
                <div className="flex justify-between">
                  <span>Servicios</span>
                  <span className="font-mono tabular-nums">{formatCOP(sumByCategory('INGRESO_PERSONAL', 'Servicios'))}</span>
                </div>
                <div className="flex justify-between">
                  <span>Ventas</span>
                  <span className="font-mono tabular-nums">{formatCOP(sumByCategory('INGRESO_PERSONAL', 'Ventas'))}</span>
                </div>
                <div className="flex justify-between">
                  <span>Otros</span>
                  <span className="font-mono tabular-nums">{formatCOP(sumByCategory('INGRESO_PERSONAL', 'Otros'))}</span>
                </div>
              </div>
            </div>

            {/* GASTOS */}
            <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
              <div className="flex items-center justify-between font-bold text-rose-300">
                <span>GASTOS</span>
                <span className="font-mono tabular-nums">{formatCOP(gastosTotal)}</span>
              </div>
              <div className="space-y-1 text-slate-300">
                <div className="flex justify-between">
                  <span>Vivienda</span>
                  <span className="font-mono tabular-nums">{formatCOP(sumByCategory('GASTO_PERSONAL', 'Vivienda'))}</span>
                </div>
                <div className="flex justify-between">
                  <span>Alimentación</span>
                  <span className="font-mono tabular-nums">{formatCOP(sumByCategory('GASTO_PERSONAL', 'Alimentacion'))}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tecnología</span>
                  <span className="font-mono tabular-nums">{formatCOP(sumByCategory('GASTO_PERSONAL', 'Tecnologia'))}</span>
                </div>
                <div className="flex justify-between">
                  <span>Transporte</span>
                  <span className="font-mono tabular-nums">{formatCOP(sumByCategory('GASTO_PERSONAL', 'Transporte'))}</span>
                </div>
              </div>
            </div>

            {/* INVERSIONES */}
            <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
              <div className="flex items-center justify-between font-bold text-amber-300">
                <span>INVERSIONES</span>
                <span className="font-mono tabular-nums">{formatCOP(inversionesTotal)}</span>
              </div>
              <div className="space-y-1 text-slate-300">
                <div className="flex justify-between">
                  <span>Binance</span>
                  <span className="font-mono tabular-nums">{formatCOP(sumByCategory('AHORRO_INVERSION', 'Binance'))}</span>
                </div>
                <div className="flex justify-between">
                  <span>LUM</span>
                  <span className="font-mono tabular-nums">{formatCOP(sumByCategory('AHORRO_INVERSION', 'LUM'))}</span>
                </div>
                <div className="flex justify-between">
                  <span>SOL</span>
                  <span className="font-mono tabular-nums">{formatCOP(sumByCategory('AHORRO_INVERSION', 'SOL'))}</span>
                </div>
              </div>
            </div>

            {/* AHORRO & PATRIMONIO NETO */}
            <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-2">
              <div className="flex items-center justify-between font-bold text-emerald-300">
                <span>AHORRO & PATRIMONIO</span>
                <Coins className="w-3.5 h-3.5" />
              </div>
              <div className="space-y-1.5 text-slate-200">
                <div className="flex justify-between">
                  <span>Reserva Ahorro</span>
                  <span className="font-mono tabular-nums font-semibold">{formatCOP(ahorroCuentaTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Activos Totales</span>
                  <span className="font-mono tabular-nums">{formatCOP(personal.assetsCOP)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Deudas / Pasivos</span>
                  <span className="font-mono tabular-nums text-rose-300">-{formatCOP(personal.liabilitiesCOP)}</span>
                </div>
                <div className="pt-1.5 border-t border-emerald-500/30 flex justify-between font-bold text-emerald-300">
                  <span>PATRIMONIO NETO</span>
                  <span className="font-mono tabular-nums">{formatCOP(personal.netWorthCOP)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. OBJETIVOS (Corto, Mediano, Largo Plazo) & HISTORIAL DE MOVIMIENTOS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 p-5 rounded-2xl bg-[#0D0E12] border border-white/10 space-y-3">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-white">Objetivos Financieros Personales</h3>
          </div>
          <div className="space-y-3">
            {personal.goals.map(goal => {
              const pct = Math.min(100, Math.round((goal.current_cop / goal.target_cop) * 100));
              const horizonLabel =
                goal.horizon === 'CORTO_PLAZO' ? 'Corto Plazo' :
                goal.horizon === 'MEDIANO_PLAZO' ? 'Mediano Plazo' : 'Largo Plazo';
              return (
                <div key={goal.id} className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-amber-300">{horizonLabel}</span>
                    <span className="text-[11px] text-slate-400 font-mono">Meta: {goal.deadline}</span>
                  </div>
                  <div className="text-xs font-semibold text-white">{goal.title}</div>
                  <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full bg-emerald-400 rounded-full transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-[11px] font-mono tabular-nums text-slate-300">
                    <span>{formatCOP(goal.current_cop)} ({pct}%)</span>
                    <span className="text-slate-400">{formatCOP(goal.target_cop)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7 p-5 rounded-2xl bg-[#0D0E12] border border-white/10 space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white">Libro Diario Personal ({personal.ledger.length} movimientos)</h3>
            <span className="text-[11px] text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Aislado de LuminaX Corp
            </span>
          </div>
          <div className="overflow-x-auto max-h-80 overflow-y-auto custom-scrollbar">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-[11px] text-slate-400 uppercase">
                  <th className="py-2 pr-2 font-semibold">Fecha</th>
                  <th className="py-2 px-2 font-semibold">Categoría</th>
                  <th className="py-2 px-2 font-semibold">Descripción</th>
                  <th className="py-2 pl-2 font-semibold text-right">Valor (COP)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs">
                {personal.ledger.map(item => (
                  <tr key={item.id} className="hover:bg-white/[0.02]">
                    <td className="py-2 pr-2 font-mono text-slate-400 whitespace-nowrap">{item.date}</td>
                    <td className="py-2 px-2 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded bg-white/5 text-slate-200 text-[11px] font-medium">
                        {item.category}
                      </span>
                    </td>
                    <td className="py-2 px-2 text-slate-200">{item.description}</td>
                    <td className={`py-2 pl-2 text-right font-mono tabular-nums font-bold whitespace-nowrap ${
                      item.flow_stage === 'GASTO_PERSONAL'
                        ? 'text-rose-300'
                        : item.flow_stage === 'AHORRO_INVERSION'
                        ? 'text-amber-300'
                        : 'text-emerald-400'
                    }`}>
                      {item.flow_stage === 'GASTO_PERSONAL'
                        ? `-${formatCOP(Math.abs(item.amount_cop))}`
                        : `+${formatCOP(Math.abs(item.amount_cop))}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
