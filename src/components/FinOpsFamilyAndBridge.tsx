import React, { useState } from 'react';
import {
  Users,
  ArrowRight,
  Globe,
  ShieldCheck,
  Plus,
  Coins,
  CheckCircle2,
  X,
  Landmark,
  Zap
} from 'lucide-react';

export interface FamilyFundItem {
  id: string;
  category: string;
  title: string;
  beneficiaries: string;
  balance_cop: number;
  monthly_allocation_cop: number;
  custody_account: string;
  status: string;
}

export interface BridgeOperation {
  id: string;
  op_code: string;
  user_name: string;
  lum_amount: number;
  target_crypto: 'SOL' | 'USDT';
  crypto_amount: number;
  phantom_wallet: string;
  binance_deposit_addr: string;
  fiat_bank: string;
  estimated_cop: number;
  internal_hash: string;
  solana_tx_hash: string;
  dian_support_code: string;
  status: string;
  created_at?: string;
}

export interface JurisdictionRule {
  country: string;
  code: 'CO' | 'ES' | 'MX' | 'US';
  authority: string;
  ivaRate: number;
  withholdingRate: number;
  electronicInvoicing: string;
  assetsCount: number;
  status: string;
}

interface Props {
  family: {
    items: FamilyFundItem[];
    totalCOP: number;
    totalUSD: number;
    monthlyAllocationCOP: number;
  };
  bridgeOperations: BridgeOperation[];
  jurisdictions: JurisdictionRule[];
  oracleRates: {
    lumPriceUsd: number;
    solPriceUsd: number;
    usdtPriceUsd: number;
  };
  trm: number;
  onRefresh: () => Promise<void>;
  onNotify: (_msg: string, _type?: 'success' | 'error') => void;
}

export const FinOpsFamilyAndBridge: React.FC<Props> = ({
  family,
  bridgeOperations,
  jurisdictions,
  oracleRates,
  trm,
  onRefresh,
  onNotify
}) => {
  // Family Fund Form
  const [showFamilyForm, setShowFamilyForm] = useState(false);
  const [famCategory, setFamCategory] = useState('EDUCACION');
  const [famTitle, setFamTitle] = useState('');
  const [famBeneficiaries, setFamBeneficiaries] = useState('Núcleo Familiar Cabana');
  const [famBalanceCop, setFamBalanceCop] = useState('');
  const [famMonthlyCop, setFamMonthlyCop] = useState('');
  const [famCustody, setFamCustody] = useState('Fiduciaria Familiar Aislada');
  const [submittingFam, setSubmittingFam] = useState(false);

  // Bridge Execution State (LuminaX -> Phantom -> Solana -> Binance -> COP)
  const [lumAmount, setLumAmount] = useState('6414.5');
  const [targetCrypto, setTargetCrypto] = useState<'SOL' | 'USDT'>('SOL');
  const [fiatBank, setFiatBank] = useState<'Bancolombia' | 'Nequi' | 'Davivienda'>('Bancolombia');
  const [phantomWallet, setPhantomWallet] = useState('7xK9pLmQ...9qL3 (Phantom SPL)');
  const [executingBridge, setExecutingBridge] = useState(false);

  // Multi-Jurisdiction Calculator State
  const [selectedCountry, setSelectedCountry] = useState<'CO' | 'ES' | 'MX' | 'US'>('CO');
  const [simBaseUsd, setSimBaseUsd] = useState('10000');

  const formatCOP = (val: number) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(val);

  const formatUSD = (val: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(val);

  const numericLum = Math.max(0, Number(lumAmount) || 0);
  const previewUsd = numericLum * oracleRates.lumPriceUsd;
  const previewCrypto =
    targetCrypto === 'SOL' ? previewUsd / oracleRates.solPriceUsd : previewUsd / oracleRates.usdtPriceUsd;
  const previewCop = Math.round(previewUsd * trm);

  const activeJurisdiction = jurisdictions.find(j => j.code === selectedCountry) || jurisdictions[0];
  const baseUsdNum = Math.max(0, Number(simBaseUsd) || 0);
  const ivaAmountUsd = (baseUsdNum * (activeJurisdiction?.ivaRate || 0)) / 100;
  const withholdingUsd = (baseUsdNum * (activeJurisdiction?.withholdingRate || 0)) / 100;
  const netAfterTaxUsd = baseUsdNum + ivaAmountUsd - withholdingUsd;

  const handleAddFamilyItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!famTitle.trim() || !Number(famBalanceCop)) {
      onNotify('Ingresa título y saldo inicial en COP para el fondo familiar.', 'error');
      return;
    }
    setSubmittingFam(true);
    try {
      const res = await fetch('/api/finops-erp/family/entry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: famCategory,
          title: famTitle.trim(),
          beneficiaries: famBeneficiaries.trim(),
          balanceCop: Number(famBalanceCop),
          monthlyAllocationCop: Number(famMonthlyCop || 0),
          custodyAccount: famCustody.trim()
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error guardando fondo familiar');

      setFamTitle('');
      setFamBalanceCop('');
      setFamMonthlyCop('');
      setShowFamilyForm(false);
      await onRefresh();
      onNotify(data.message || 'Fondo familiar registrado en bóveda separada.');
    } catch (err: any) {
      onNotify(err.message, 'error');
    } finally {
      setSubmittingFam(false);
    }
  };

  const handleExecuteBridge = async () => {
    if (!numericLum || numericLum <= 0) {
      onNotify('Ingresa una cantidad LUM válida para convertir.', 'error');
      return;
    }
    setExecutingBridge(true);
    try {
      const res = await fetch('/api/finops-erp/bridge/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userName: 'Jhoana Cabana',
          lumAmount: numericLum,
          targetCrypto,
          phantomWallet,
          fiatBank
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error ejecutando puente de liquidez');
      await onRefresh();
      onNotify(data.message || 'Operación de puente registrada con trazabilidad completa.');
    } catch (err: any) {
      onNotify(err.message, 'error');
    } finally {
      setExecutingBridge(false);
    }
  };

  return (
    <div className="space-y-6 font-sans text-slate-200">
      {/* 1. MÓDULO FAMILIAR SEPARADO (Grupo Familiar) */}
      <div className="p-5 rounded-2xl bg-[#0D0E12] border border-emerald-500/25 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">
                Módulo Familiar · Patrimonio Grupo Familiar (Separado)
              </h2>
              <p className="text-xs text-slate-400">
                Fondo común, educación, salud, vivienda, herencias y proyectos familiares completamente aislados de LuminaX Enterprise.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right font-mono tabular-nums">
              <div className="text-[11px] text-slate-400">Patrimonio Familiar Total</div>
              <div className="text-base font-bold text-emerald-400">
                {formatCOP(family.totalCOP)} · {formatUSD(family.totalUSD)}
              </div>
            </div>
            <button
              onClick={() => setShowFamilyForm(v => !v)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Añadir Fondo Familiar
            </button>
          </div>
        </div>

        {showFamilyForm && (
          <form onSubmit={handleAddFamilyItem} className="p-4 rounded-xl bg-[#0A0B0E] border border-emerald-500/35 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-emerald-300">Nuevo Fondo en Bóveda Familiar</h4>
              <button type="button" onClick={() => setShowFamilyForm(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Categoría Familiar</label>
                <select
                  value={famCategory}
                  onChange={e => setFamCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                >
                  <option value="FONDO_COMUN">Fondo Común</option>
                  <option value="EDUCACION">Educación</option>
                  <option value="SALUD">Salud</option>
                  <option value="VIVIENDA">Vivienda</option>
                  <option value="HERENCIAS">Herencias</option>
                  <option value="AHORRO_FAMILIAR">Ahorro Familiar</option>
                  <option value="PROYECTOS">Proyectos Familiares</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Nombre del Fondo</label>
                <input
                  type="text"
                  value={famTitle}
                  onChange={e => setFamTitle(e.target.value)}
                  placeholder="Ej. Fondo Universitario o Reserva Salud"
                  className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Beneficiarios</label>
                <input
                  type="text"
                  value={famBeneficiaries}
                  onChange={e => setFamBeneficiaries(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Saldo Actual (COP)</label>
                <input
                  type="number"
                  value={famBalanceCop}
                  onChange={e => setFamBalanceCop(e.target.value)}
                  placeholder="10000000"
                  className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Aporte Mensual (COP)</label>
                <input
                  type="number"
                  value={famMonthlyCop}
                  onChange={e => setFamMonthlyCop(e.target.value)}
                  placeholder="500000"
                  className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Cuenta de Custodia</label>
                <input
                  type="text"
                  value={famCustody}
                  onChange={e => setFamCustody(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <button type="submit" disabled={submittingFam} className="px-4 py-2 rounded-lg bg-emerald-500 text-slate-950 font-bold cursor-pointer">
                {submittingFam ? 'Guardando...' : 'Guardar Fondo Familiar'}
              </button>
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-[11px] text-slate-400 uppercase">
                <th className="py-2 pr-3 font-semibold">Rubro Familiar</th>
                <th className="py-2 px-3 font-semibold">Beneficiarios & Custodia</th>
                <th className="py-2 px-3 font-semibold text-right">Aporte Mensual</th>
                <th className="py-2 pl-3 font-semibold text-right">Saldo Protegido (COP)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs">
              {family.items.map(item => (
                <tr key={item.id} className="hover:bg-white/[0.02]">
                  <td className="py-2.5 pr-3">
                    <div className="font-semibold text-white">{item.title}</div>
                    <div className="text-[10px] text-emerald-300 font-mono">{item.category} · {item.status}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="text-slate-200">{item.beneficiaries}</div>
                    <div className="text-[11px] text-slate-400">{item.custody_account}</div>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums text-slate-300 whitespace-nowrap">
                    {formatCOP(item.monthly_allocation_cop)}
                  </td>
                  <td className="py-2.5 pl-3 text-right font-mono tabular-nums font-bold text-emerald-400 whitespace-nowrap">
                    {formatCOP(item.balance_cop)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. PUENTE PRÁCTICO DE LIQUIDEZ: LuminaX -> LUM -> SOL/USDT -> Phantom -> Binance -> COP / DIAN */}
      <div className="p-5 rounded-2xl bg-[#0D0E12] border border-amber-500/25 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-3 border-b border-white/10">
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              Puente Práctico de Liquidez: LuminaX → Phantom → Solana → Binance → COP / DIAN
            </h3>
            <p className="text-xs text-slate-400">
              Regla de conversión respaldada por tesorería y oráculos Pyth / Switchboard (1 LUM = ${oracleRates.lumPriceUsd} USD · 1 SOL = ${oracleRates.solPriceUsd} USD).
            </p>
          </div>
          <span className="text-xs font-mono text-amber-300 font-semibold whitespace-nowrap">
            TRM Base: {formatCOP(trm)}
          </span>
        </div>

        {/* 4-Step Pipeline Visual + Simulator */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-1.5">
            <div className="text-[11px] font-bold text-amber-300">Paso 1 · LuminaX → Phantom</div>
            <div className="text-white font-semibold font-mono tabular-nums">{numericLum.toLocaleString('en-US')} LUM</div>
            <div className="text-[11px] text-slate-400">Registra ID de operación, fecha, usuario y hash interno.</div>
          </div>
          <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-1.5">
            <div className="text-[11px] font-bold text-amber-300">Paso 2 · LUM → {targetCrypto}</div>
            <div className="text-white font-semibold font-mono tabular-nums">
              {previewCrypto.toFixed(targetCrypto === 'SOL' ? 4 : 2)} {targetCrypto}
            </div>
            <div className="text-[11px] text-slate-400">Regla de conversión respaldada por tesorería ({formatUSD(previewUsd)}).</div>
          </div>
          <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-1.5">
            <div className="text-[11px] font-bold text-amber-300">Paso 3 · Phantom → Binance</div>
            <div className="text-white font-semibold">Red Solana (SPL)</div>
            <div className="text-[11px] text-slate-400">Depósito a Binance con confirmación blockchain irreversible.</div>
          </div>
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-1.5">
            <div className="text-[11px] font-bold text-emerald-300">Paso 4 · Binance P2P → {fiatBank}</div>
            <div className="text-emerald-300 font-bold font-mono tabular-nums">{formatCOP(previewCop)}</div>
            <div className="text-[11px] text-slate-300">Acreditación fiat + soporte tributario DIAN.</div>
          </div>
        </div>

        {/* Execution Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 items-end p-4 rounded-xl bg-[#0A0B0E] border border-white/10 text-xs">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Saldo LUM a Convertir</label>
            <input
              type="number"
              step="0.1"
              value={lumAmount}
              onChange={e => setLumAmount(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white font-mono tabular-nums"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Activo Puente Solana</label>
            <select
              value={targetCrypto}
              onChange={e => setTargetCrypto(e.target.value as 'SOL' | 'USDT')}
              className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
            >
              <option value="SOL">SOL (Solana Nativo)</option>
              <option value="USDT">USDT (Solana SPL)</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Wallet Phantom Destino</label>
            <input
              type="text"
              value={phantomWallet}
              onChange={e => setPhantomWallet(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white font-mono"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Banco P2P Colombia</label>
            <select
              value={fiatBank}
              onChange={e => setFiatBank(e.target.value as any)}
              className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
            >
              <option value="Bancolombia">Bancolombia</option>
              <option value="Nequi">Nequi</option>
              <option value="Davivienda">Davivienda</option>
            </select>
          </div>
          <button
            onClick={handleExecuteBridge}
            disabled={executingBridge}
            className="w-full px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold cursor-pointer whitespace-nowrap"
          >
            {executingBridge ? 'Registrando Flujo...' : 'Ejecutar & Registrar Flujo'}
          </button>
        </div>

        {/* Persisted Bridge Operations Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-[11px] text-slate-400 uppercase">
                <th className="py-2 pr-3 font-semibold">Operación / Usuario</th>
                <th className="py-2 px-3 font-semibold">Ruta Solana & Binance</th>
                <th className="py-2 px-3 font-semibold">Soporte Hash & DIAN</th>
                <th className="py-2 px-3 font-semibold text-right">LUM → Cripto</th>
                <th className="py-2 pl-3 font-semibold text-right">Liquidación COP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs">
              {bridgeOperations.map(op => (
                <tr key={op.id} className="hover:bg-white/[0.02]">
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    <div className="font-mono font-bold text-white">{op.op_code}</div>
                    <div className="text-[11px] text-slate-400">{op.user_name} · {op.status}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="text-slate-200">{op.phantom_wallet} → {op.binance_deposit_addr}</div>
                    <div className="text-[11px] text-amber-300">P2P Banco: {op.fiat_bank}</div>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-[11px]">
                    <div className="text-slate-300">{op.solana_tx_hash}</div>
                    <div className="text-emerald-400">{op.dian_support_code}</div>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                    <div className="text-white font-semibold">{op.lum_amount.toLocaleString('en-US')} LUM</div>
                    <div className="text-[11px] text-cyan-300">{op.crypto_amount} {op.target_crypto}</div>
                  </td>
                  <td className="py-2.5 pl-3 text-right font-mono tabular-nums font-bold text-emerald-400 whitespace-nowrap">
                    {formatCOP(op.estimated_cop)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. MOTOR REGULATORIO MULTI-PAÍS (CO DIAN / ES AEAT / MX SAT / US IRS) */}
      <div className="p-5 rounded-2xl bg-[#0D0E12] border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-emerald-400" />
              Motor Regulatorio Automático por Jurisdicción
            </h3>
            <p className="text-xs text-slate-400">
              Aplicación automática de reglas fiscales y facturación electrónica según el país del activo o contrato.
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            {jurisdictions.map(j => (
              <button
                key={j.code}
                onClick={() => setSelectedCountry(j.code)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer ${
                  selectedCountry === j.code
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                    : 'bg-white/5 text-slate-400 hover:text-white'
                }`}
              >
                {j.country} ({j.authority.split(' ')[0]})
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-[11px] text-slate-400 uppercase">
                  <th className="py-2 pr-2 font-semibold">País / Entidad</th>
                  <th className="py-2 px-2 font-semibold">Esquema Electrónico</th>
                  <th className="py-2 px-2 font-semibold text-right">IVA / Tax</th>
                  <th className="py-2 px-2 font-semibold text-right">Retención</th>
                  <th className="py-2 pl-2 font-semibold text-right">Activos</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs">
                {jurisdictions.map(j => (
                  <tr
                    key={j.code}
                    onClick={() => setSelectedCountry(j.code)}
                    className={`cursor-pointer ${selectedCountry === j.code ? 'bg-emerald-500/10' : 'hover:bg-white/[0.02]'}`}
                  >
                    <td className="py-2.5 pr-2">
                      <div className="font-bold text-white">{j.country}</div>
                      <div className="text-[11px] text-emerald-300">{j.authority}</div>
                    </td>
                    <td className="py-2.5 px-2">
                      <div className="text-slate-200">{j.electronicInvoicing}</div>
                      <div className="text-[10px] text-slate-400">{j.status}</div>
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-white">{j.ivaRate}%</td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-amber-300">{j.withholdingRate}%</td>
                    <td className="py-2.5 pl-2 text-right font-mono tabular-nums font-bold text-emerald-400">{j.assetsCount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Live Tax Simulation Box */}
          {activeJurisdiction && (
            <div className="lg:col-span-5 p-4 rounded-xl bg-[#0A0B0E] border border-emerald-500/25 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-emerald-300">
                  Simulador Fiscal · {activeJurisdiction.country} ({activeJurisdiction.authority})
                </span>
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Valor Base Operación / Activo (USD)</label>
                <input
                  type="number"
                  value={simBaseUsd}
                  onChange={e => setSimBaseUsd(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white font-mono tabular-nums"
                />
              </div>
              <div className="space-y-1.5 pt-1 font-mono tabular-nums">
                <div className="flex justify-between text-slate-300">
                  <span>Base Imponible</span>
                  <span>{formatUSD(baseUsdNum)}</span>
                </div>
                <div className="flex justify-between text-slate-300">
                  <span>IVA / Sales Tax ({activeJurisdiction.ivaRate}%)</span>
                  <span>+{formatUSD(ivaAmountUsd)}</span>
                </div>
                <div className="flex justify-between text-rose-300">
                  <span>Retención ({activeJurisdiction.withholdingRate}%)</span>
                  <span>-{formatUSD(withholdingUsd)}</span>
                </div>
                <div className="pt-2 border-t border-white/10 flex justify-between font-bold text-emerald-400 text-sm">
                  <span>Total Neto Liquidación</span>
                  <span>{formatUSD(netAfterTaxUsd)}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
