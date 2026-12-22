import React, { useState, useEffect } from 'react';
import {
  RefreshCw,
  Eye,
  EyeOff,
  Search,
  Plus,
  Download,
  FileText,
  X
} from 'lucide-react';
import { downloadAuditEvidencePDF, downloadCSV } from '../lib/documentExportHub';

interface KycProfile {
  id: string;
  citizen_alias: string;
  document_hash_sha256: string;
  masked_cc: string;
  biometric_liveness_score: number;
  mfa_enabled: number;
  oauth_provider: string;
  privacy_mirror_mode: number;
  aes_key_fingerprint: string;
  monthly_income_cop: number;
  verified_at: string;
  status: string;
}

interface BankAggregate {
  id: string;
  institution: string;
  account_type: string;
  masked_account: string;
  balance_cop: number;
  debt_cop: number;
  credit_limit_cop: number;
  interest_rate_ea: number;
  monthly_payment_cop: number;
  days_past_due: number;
  sync_channel: string;
  embargo_status: string;
  last_synced: string;
}

interface BureauPublicRecord {
  id: string;
  source: 'DATACREDITO' | 'TRANSUNION' | 'SIMIT' | 'RUNT' | 'RAMA_JUDICIAL';
  record_code: string;
  entity_name: string;
  category: string;
  amount_cop: number;
  days_past_due: number;
  record_date: string;
  status: 'AL_DIA' | 'MORA_ACTIVA' | 'EMBARGO_ACTIVO' | 'PRESCRIBIBLE' | 'EN_SANEAMIENTO' | 'RESUELTO';
  risk_weight: number;
  predictive_action: string;
  legal_basis: string;
  estimated_resolution_days: number;
}

interface SanitationPlanItem {
  id: string;
  priority_order: number;
  title: string;
  source_ref: string;
  strategy_type: string;
  target_amount_cop: number;
  projected_savings_cop: number;
  score_impact_pts: number;
  recommended_step: string;
  legal_template: string;
  status: 'PENDIENTE' | 'EN_GESTION' | 'RESUELTO';
  updated_at: string;
}

interface ProactiveAlert {
  id: string;
  severity: 'CRITICA' | 'ALTA' | 'MEDIA' | 'INFORMATIVA';
  source: string;
  title: string;
  detail: string;
  recommended_action: string;
  acknowledged: number;
  created_at: string;
}

interface KafkaTraceEvent {
  id: string;
  topic: string;
  partition_id: number;
  payload_hash: string;
  encryption_mode: string;
  latency_ms: number;
  status: string;
  created_at: string;
}

interface RoadmapStep {
  step: number;
  title: string;
  detail: string;
  status: string;
}

interface LfmSummary {
  kyc: KycProfile;
  metrics: {
    totalLiquidCOP: number;
    totalBankDebtCOP: number;
    netLiquidPositionCOP: number;
    totalCreditLimitCOP: number;
    creditUtilizationPct: number;
    monthlyIncomeCOP: number;
    totalMonthlyPaymentsCOP: number;
    debtToIncomePct: number;
    totalPublicContingencyCOP: number;
    creditScoreWeighted: number;
    projectedScoreAfterPlan: number;
    healthIndex: number;
    activeEmbargosCount: number;
    activeNegativeRecordsCount: number;
    totalPotentialSavingsCOP: number;
    unacknowledgedAlerts: number;
  };
  banks: BankAggregate[];
  records: BureauPublicRecord[];
  plan: SanitationPlanItem[];
  alerts: ProactiveAlert[];
  kafkaEvents: KafkaTraceEvent[];
  roadmap: RoadmapStep[];
}

interface Props {
  onNotify?: (_msg: string, _type?: 'success' | 'error') => void;
}

type LfmSection = 'overview' | 'sources' | 'sanitation' | 'monitoring' | 'privacy';

const SOURCE_LABELS: Record<string, string> = {
  ALL: 'Todas las Fuentes',
  DATACREDITO: 'Datacrédito',
  TRANSUNION: 'TransUnion (CIFIN)',
  SIMIT: 'SIMIT Tránsito',
  RUNT: 'RUNT Vehicular',
  RAMA_JUDICIAL: 'Rama Judicial'
};

export const LuminaxFinancialMirror: React.FC<Props> = ({ onNotify }) => {
  const [summary, setSummary] = useState<LfmSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<LfmSection>('overview');
  const [syncing, setSyncing] = useState(false);

  // Filters
  const [sourceFilter, setSourceFilter] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  // Forms visibility
  const [showAddBank, setShowAddBank] = useState(false);
  const [showAddQuery, setShowAddQuery] = useState(false);
  const [selectedPlanDoc, setSelectedPlanDoc] = useState<SanitationPlanItem | null>(null);

  // Add Bank form state
  const [bankInstitution, setBankInstitution] = useState('BBVA Colombia');
  const [bankType, setBankType] = useState('CUENTA_AHORROS');
  const [bankDigits, setBankDigits] = useState('5519');
  const [bankBalance, setBankBalance] = useState('3200000');
  const [bankDebt, setBankDebt] = useState('0');
  const [bankLimit, setBankLimit] = useState('0');
  const [bankPayment, setBankPayment] = useState('0');
  const [bankDaysPastDue, setBankDaysPastDue] = useState('0');

  // Public Query form state
  const [querySource, setQuerySource] = useState<'DATACREDITO' | 'TRANSUNION' | 'SIMIT' | 'RUNT' | 'RAMA_JUDICIAL'>('SIMIT');
  const [queryEntity, setQueryEntity] = useState('');
  const [queryCategory, setQueryCategory] = useState('');
  const [queryAmount, setQueryAmount] = useState('580000');
  const [queryDaysPastDue, setQueryDaysPastDue] = useState('1120');

  // KYC form state
  const [kycAlias, setKycAlias] = useState('');
  const [kycCc, setKycCc] = useState('1042422227');
  const [kycIncome, setKycIncome] = useState('8500000');

  const notify = (msg: string, type: 'success' | 'error' = 'success') => {
    if (onNotify) onNotify(msg, type);
  };

  const formatCOP = (val: number) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(val);

  const maskValue = (raw: string, privacyOn: boolean) => {
    if (!privacyOn) return raw;
    if (raw.includes('••••')) return raw;
    return raw.length > 6 ? `${raw.slice(0, 3)}••••${raw.slice(-2)}` : '••••••';
  };

  const fetchSummary = async () => {
    try {
      setError(null);
      const res = await fetch('/api/financial-mirror/summary');
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error cargando Luminax Financial Mirror');
      setSummary(data);
      if (data.kyc && !kycAlias) {
        setKycAlias(data.kyc.citizen_alias);
        setKycIncome(String(data.kyc.monthly_income_cop || 8500000));
      }
    } catch (err: any) {
      setError(err.message || 'No se pudo conectar con /api/financial-mirror/summary');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const handleSyncSources = async () => {
    setSyncing(true);
    try {
      const res = await fetch('/api/financial-mirror/sync-sources', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'async_kafka' })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error sincronizando fuentes');
      setSummary(data.summary);
      notify(data.message);
    } catch (err: any) {
      notify(err.message, 'error');
    } finally {
      setSyncing(false);
    }
  };

  const handleTogglePrivacy = async () => {
    try {
      const res = await fetch('/api/financial-mirror/privacy/toggle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error cambiando modo de privacidad');
      setSummary(data.summary);
      notify(data.message);
    } catch (err: any) {
      notify(err.message, 'error');
    }
  };

  const handleAddBank = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/financial-mirror/bank-accounts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          institution: bankInstitution,
          accountType: bankType,
          lastFour: bankDigits,
          balanceCop: Number(bankBalance || 0),
          debtCop: Number(bankDebt || 0),
          creditLimitCop: Number(bankLimit || 0),
          monthlyPaymentCop: Number(bankPayment || 0),
          daysPastDue: Number(bankDaysPastDue || 0)
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error vinculando producto');
      setSummary(data.summary);
      setShowAddBank(false);
      notify(data.message);
    } catch (err: any) {
      notify(err.message, 'error');
    }
  };

  const handleAddPublicQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryEntity.trim()) {
      notify('Ingresa la entidad o despacho a consultar.', 'error');
      return;
    }
    try {
      const res = await fetch('/api/financial-mirror/public-records/query', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: querySource,
          entityName: queryEntity.trim(),
          category: queryCategory.trim() || `Consulta ${querySource}`,
          amountCop: Number(queryAmount || 0),
          daysPastDue: Number(queryDaysPastDue || 0)
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error consultando fuente');
      setSummary(data.summary);
      setQueryEntity('');
      setQueryCategory('');
      setShowAddQuery(false);
      notify(data.message);
    } catch (err: any) {
      notify(err.message, 'error');
    }
  };

  const handleUpdateSanitationStatus = async (planId: string, nextStatus: 'PENDIENTE' | 'EN_GESTION' | 'RESUELTO') => {
    try {
      const res = await fetch('/api/financial-mirror/sanitation/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId, nextStatus })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error actualizando plan');
      setSummary(data.summary);
      notify(data.message);
    } catch (err: any) {
      notify(err.message, 'error');
    }
  };

  const handleAckAlert = async (alertId: string) => {
    try {
      const res = await fetch(`/api/financial-mirror/alerts/${alertId}/ack`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({})
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error cerrando alerta');
      setSummary(data.summary);
      notify(data.message);
    } catch (err: any) {
      notify(err.message, 'error');
    }
  };

  const handleVerifyKyc = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/financial-mirror/kyc/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          citizenAlias: kycAlias.trim(),
          ccNumber: kycCc,
          monthlyIncomeCop: Number(kycIncome || 8500000),
          mfaEnabled: true
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error validando KYC');
      setSummary(data.summary);
      notify(data.message);
    } catch (err: any) {
      notify(err.message, 'error');
    }
  };

  const handleExportDossierPDF = () => {
    if (!summary) return;
    downloadAuditEvidencePDF({
      title: 'LUMINAX FINANCIAL MIRROR · REPORTE SOBERANO DE SALUD CREDITICIA',
      scope: 'Consolidado Bancario, Datacrédito, TransUnion, SIMIT, RUNT & Rama Judicial',
      fiscalYearOrPeriod: 'Colombia · Privacidad del Yo (AES-256)',
      issuedBy: `${summary.kyc.citizen_alias} (${summary.kyc.masked_cc})`,
      verificationHash: `LFM-${summary.kyc.aes_key_fingerprint}`,
      totalItems: summary.records.length,
      totalAssetValueUSD: Math.round(summary.metrics.totalLiquidCOP / 4048.5),
      records: summary.records.map((r, i) => ({
        id: String(i + 1),
        category: r.source,
        description: `${r.entity_name} — ${r.category}`,
        value: formatCOP(r.amount_cop),
        status: r.status,
        timestamp: r.record_date
      }))
    });
    notify('Reporte PDF de Luminax Financial Mirror descargado.');
  };

  if (loading) {
    return (
      <div className="p-8 rounded-xl bg-[#0D0E12] border border-white/10 space-y-4">
        <div className="h-6 w-64 bg-white/5 rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="h-24 bg-white/5 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !summary) {
    return (
      <div className="p-8 rounded-xl bg-[#0D0E12] border border-rose-500/30 text-center space-y-3">
        <p className="text-sm text-rose-300">{error || 'No se pudieron cargar los datos de Luminax Financial Mirror.'}</p>
        <button
          onClick={fetchSummary}
          className="px-4 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
        >
          Reintentar
        </button>
      </div>
    );
  }

  const privacyOn = summary.kyc.privacy_mirror_mode === 1;
  const filteredRecords = summary.records.filter(r => {
    const matchSource = sourceFilter === 'ALL' || r.source === sourceFilter;
    const q = searchTerm.trim().toLowerCase();
    const matchQuery =
      !q ||
      r.entity_name.toLowerCase().includes(q) ||
      r.record_code.toLowerCase().includes(q) ||
      r.category.toLowerCase().includes(q) ||
      r.legal_basis.toLowerCase().includes(q);
    return matchSource && matchQuery;
  });

  const statusBadgeText = (status: string) => {
    if (status === 'EMBARGO_ACTIVO' || status === 'CRITICA') return 'text-rose-400';
    if (status === 'MORA_ACTIVA' || status === 'PRESCRIBIBLE' || status === 'ALTA' || status === 'PENDIENTE') return 'text-amber-300';
    if (status === 'EN_GESTION' || status === 'EN_SANEAMIENTO' || status === 'MEDIA') return 'text-sky-300';
    return 'text-emerald-400';
  };

  return (
    <div className="space-y-6 font-sans text-slate-200">
      {/* Top Bar / Workspace Header (3-zone contract) */}
      <div className="p-6 rounded-xl bg-[#0D0E12] border border-white/10 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/10">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span>{summary.kyc.masked_cc}</span>
              <span aria-hidden="true">·</span>
              <span>{privacyOn ? 'Privacidad del Yo Activa (AES-256)' : 'Modo Auditoría Directa'}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono tabular-nums">Liveness {summary.kyc.biometric_liveness_score}%</span>
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              Luminax Financial Mirror
            </h2>
            <p className="text-sm text-slate-400 max-w-3xl">
              Consolidación y análisis de ecos financieros en tiempo real para el ciudadano colombiano: banca abierta, Datacrédito, TransUnion, SIMIT, RUNT y Rama Judicial.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              onClick={handleTogglePrivacy}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              {privacyOn ? <EyeOff className="w-4 h-4 text-emerald-400" /> : <Eye className="w-4 h-4 text-amber-300" />}
              {privacyOn ? 'Desactivar Enmascaramiento' : 'Activar Privacidad del Yo'}
            </button>
            <button
              onClick={handleExportDossierPDF}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4 text-amber-300" />
              Descargar Reporte PDF
            </button>
            <button
              onClick={handleSyncSources}
              disabled={syncing}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Sincronizando...' : 'Sincronizar Fuentes'}
            </button>
          </div>
        </div>

        {/* 4 Core Financial Health Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-xl bg-[#0A0B0E] border border-white/10 space-y-1">
            <div className="text-xs text-slate-400">Índice de Salud Financiera</div>
            <div className="flex items-baseline justify-between gap-2">
              <span className="text-2xl font-bold font-mono tabular-nums text-emerald-400">
                {summary.metrics.healthIndex}/100
              </span>
              <span className="text-xs font-mono tabular-nums text-slate-300">
                Score {summary.metrics.creditScoreWeighted} → {summary.metrics.projectedScoreAfterPlan}
              </span>
            </div>
            <div className="text-xs text-slate-400">
              DTI mensual: <span className="font-mono tabular-nums text-white">{summary.metrics.debtToIncomePct}%</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#0A0B0E] border border-white/10 space-y-1">
            <div className="text-xs text-slate-400">Liquidez Bancaria Consolidada</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-white">
              {formatCOP(summary.metrics.totalLiquidCOP)}
            </div>
            <div className="text-xs text-slate-400">
              {summary.banks.length} cuentas/productos vía API Aggregator
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#0A0B0E] border border-white/10 space-y-1">
            <div className="text-xs text-slate-400">Pasivos Bancarios & Uso de Cupo</div>
            <div className="text-2xl font-bold font-mono tabular-nums text-amber-300">
              {formatCOP(summary.metrics.totalBankDebtCOP)}
            </div>
            <div className="text-xs text-slate-400">
              Utilización rotativa: <span className="font-mono tabular-nums text-white">{summary.metrics.creditUtilizationPct}%</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#0A0B0E] border border-white/10 space-y-1">
            <div className="text-xs text-slate-400">Embargos & Contingencias Públicas</div>
            <div className={`text-2xl font-bold font-mono tabular-nums ${summary.metrics.activeEmbargosCount > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
              {summary.metrics.activeEmbargosCount > 0
                ? `${summary.metrics.activeEmbargosCount} Embargo Activo`
                : 'Sin Embargos'}
            </div>
            <div className="text-xs text-slate-400">
              Ahorro estimado plan: <span className="font-mono tabular-nums text-emerald-400">{formatCOP(summary.metrics.totalPotentialSavingsCOP)}</span>
            </div>
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0A0B0E] border border-white/10 overflow-x-auto">
          {[
            { id: 'overview', label: 'Salud Financiera & Banca' },
            { id: 'sources', label: `Centrales & Registros (${summary.records.length})` },
            { id: 'sanitation', label: `Plan de Saneamiento (${summary.plan.filter(p => p.status !== 'RESUELTO').length})` },
            { id: 'monitoring', label: `Monitoreo & Kafka (${summary.metrics.unacknowledgedAlerts})` },
            { id: 'privacy', label: 'KYC Biométrico & Privacidad' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveSection(tab.id as LfmSection)}
              className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeSection === tab.id
                  ? 'bg-emerald-500 text-slate-950'
                  : 'text-slate-300 hover:text-white hover:bg-white/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* SECTION 1: SALUD FINANCIERA, BANCA ABIERTA & ROADMAP 6 PASOS */}
      {activeSection === 'overview' && (
        <div className="space-y-6">
          <div className="p-6 rounded-xl bg-[#0D0E12] border border-white/10 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-white">Cuentas Bancarias y Líneas de Crédito Consolidadas</h3>
                <p className="text-xs text-slate-400">
                  Extracción cifrada mediante API aggregators en Colombia con detección de retenciones y morosidad.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => {
                    downloadCSV(
                      summary.banks.map(b => ({
                        Institucion: b.institution,
                        Tipo: b.account_type,
                        Producto: b.masked_account,
                        Saldo_COP: b.balance_cop,
                        Deuda_COP: b.debt_cop,
                        Cuota_Mensual_COP: b.monthly_payment_cop,
                        Dias_Mora: b.days_past_due,
                        Embargo: b.embargo_status
                      })),
                      'LFM_CONSOLIDADO_BANCARIO.csv'
                    );
                    notify('Consolidado bancario exportado en CSV.');
                  }}
                  className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Exportar CSV
                </button>
                <button
                  onClick={() => setShowAddBank(v => !v)}
                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Vincular Entidad
                </button>
              </div>
            </div>

            {showAddBank && (
              <form onSubmit={handleAddBank} className="p-4 rounded-xl bg-[#0A0B0E] border border-emerald-500/30 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">Conectar Cuenta u Obligación vía API Aggregator</span>
                  <button type="button" onClick={() => setShowAddBank(false)} className="text-slate-400 hover:text-white cursor-pointer">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-slate-400 mb-1">Entidad Financiera</label>
                    <input
                      type="text"
                      value={bankInstitution}
                      onChange={e => setBankInstitution(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Tipo de Producto</label>
                    <select
                      value={bankType}
                      onChange={e => setBankType(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                    >
                      <option value="CUENTA_AHORROS">Cuenta de Ahorros</option>
                      <option value="CUENTA_CORRIENTE">Cuenta Corriente</option>
                      <option value="BILLETERA_DIGITAL">Billetera Digital</option>
                      <option value="TARJETA_CREDITO">Tarjeta de Crédito</option>
                      <option value="CREDITO_LIBRE">Crédito Libre Inversión</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Últimos 4 Dígitos</label>
                    <input
                      type="text"
                      maxLength={4}
                      value={bankDigits}
                      onChange={e => setBankDigits(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Saldo a Favor (COP)</label>
                    <input
                      type="number"
                      value={bankBalance}
                      onChange={e => setBankBalance(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Deuda Actual (COP)</label>
                    <input
                      type="number"
                      value={bankDebt}
                      onChange={e => setBankDebt(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Cupo Total (COP)</label>
                    <input
                      type="number"
                      value={bankLimit}
                      onChange={e => setBankLimit(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Cuota Mensual (COP)</label>
                    <input
                      type="number"
                      value={bankPayment}
                      onChange={e => setBankPayment(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Días de Mora</label>
                    <input
                      type="number"
                      value={bankDaysPastDue}
                      onChange={e => setBankDaysPastDue(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white font-mono"
                    />
                  </div>
                </div>
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowAddBank(false)}
                    className="px-4 py-2 rounded-lg bg-white/5 text-slate-300 hover:text-white cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold cursor-pointer"
                  >
                    Guardar Producto
                  </button>
                </div>
              </form>
            )}

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 text-xs text-slate-400">
                    <th className="py-2.5 pr-3 font-medium">Entidad & Canal</th>
                    <th className="py-2.5 px-3 font-medium">Producto</th>
                    <th className="py-2.5 px-3 font-medium text-right">Saldo Disponible</th>
                    <th className="py-2.5 px-3 font-medium text-right">Deuda / Cupo</th>
                    <th className="py-2.5 px-3 font-medium text-right">Cuota Mes</th>
                    <th className="py-2.5 px-3 font-medium text-right">Mora</th>
                    <th className="py-2.5 pl-3 font-medium text-right">Estado Jurídico</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs">
                  {summary.banks.map(bank => (
                    <tr key={bank.id} className="hover:bg-white/[0.02]">
                      <td className="py-3 pr-3">
                        <div className="font-semibold text-white">{bank.institution}</div>
                        <div className="text-[11px] text-slate-400">{bank.sync_channel}</div>
                      </td>
                      <td className="py-3 px-3">
                        <div className="text-slate-200">{bank.account_type.replace(/_/g, ' ')}</div>
                        <div className="font-mono text-[11px] text-slate-400">{maskValue(bank.masked_account, privacyOn)}</div>
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-emerald-400 whitespace-nowrap">
                        {formatCOP(bank.balance_cop)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                        <div className={bank.debt_cop > 0 ? 'text-amber-300 font-semibold' : 'text-slate-400'}>
                          {formatCOP(bank.debt_cop)}
                        </div>
                        {bank.credit_limit_cop > 0 && (
                          <div className="text-[11px] text-slate-500">Cupo {formatCOP(bank.credit_limit_cop)}</div>
                        )}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums text-slate-300 whitespace-nowrap">
                        {formatCOP(bank.monthly_payment_cop)}
                      </td>
                      <td className={`py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap ${bank.days_past_due > 0 ? 'text-rose-400 font-semibold' : 'text-slate-400'}`}>
                        {bank.days_past_due} días
                      </td>
                      <td className="py-3 pl-3 text-right whitespace-nowrap font-mono text-[11px]">
                        <span className={bank.embargo_status === 'LIBRE' ? 'text-emerald-400' : 'text-amber-300 font-semibold'}>
                          {bank.embargo_status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 6-Stage LFM Architecture & Roadmap Progress */}
          <div className="p-6 rounded-xl bg-[#0D0E12] border border-white/10 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-white">Arquitectura Event-Driven & Flujo de Consolidación (6 Fases)</h3>
              <p className="text-xs text-slate-400">
                Pipeline Kafka asíncrono desde KYC biométrico hasta monitoreo crediticio continuo bajo el modelo Privacidad del Yo.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
              {summary.roadmap.map(item => (
                <div key={item.step} className="p-4 rounded-xl bg-[#0A0B0E] border border-white/10 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-white">0{item.step}. {item.title}</span>
                    <span className={`font-mono text-[11px] font-semibold ${item.status === 'COMPLETADO' ? 'text-emerald-400' : 'text-amber-300'}`}>
                      {item.status}
                    </span>
                  </div>
                  <p className="text-slate-400 leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 2: CENTRALES DE RIESGO Y REGISTROS PÚBLICOS */}
      {activeSection === 'sources' && (
        <div className="p-6 rounded-xl bg-[#0D0E12] border border-white/10 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold text-white">
                Integración Oficial: Datacrédito, TransUnion, SIMIT, RUNT y Rama Judicial
              </h3>
              <p className="text-xs text-slate-400">
                Cada registro incluye análisis predictivo de resolución legal y cálculo de prescripción o caducidad.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  placeholder="Buscar radicado, entidad o ley..."
                  className="pl-8 pr-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 text-xs text-white w-60"
                />
              </div>
              <button
                onClick={() => setShowAddQuery(v => !v)}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Nueva Consulta Oficial
              </button>
            </div>
          </div>

          {/* Segmented Source Filters */}
          <div className="flex flex-wrap items-center gap-1.5">
            {Object.entries(SOURCE_LABELS).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setSourceFilter(key)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  sourceFilter === key
                    ? 'bg-emerald-500 text-slate-950'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {showAddQuery && (
            <form onSubmit={handleAddPublicQuery} className="p-4 rounded-xl bg-[#0A0B0E] border border-emerald-500/30 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-white">Ejecutar Consulta Estructurada en Fuente Oficial</span>
                <button type="button" onClick={() => setShowAddQuery(false)} className="text-slate-400 hover:text-white cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                <div>
                  <label className="block text-slate-400 mb-1">Fuente Oficial</label>
                  <select
                    value={querySource}
                    onChange={e => setQuerySource(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                  >
                    <option value="DATACREDITO">Datacrédito</option>
                    <option value="TRANSUNION">TransUnion (CIFIN)</option>
                    <option value="SIMIT">SIMIT Tránsito</option>
                    <option value="RUNT">RUNT Vehicular</option>
                    <option value="RAMA_JUDICIAL">Rama Judicial</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Entidad / Juzgado / Tránsito</label>
                  <input
                    type="text"
                    value={queryEntity}
                    onChange={e => setQueryEntity(e.target.value)}
                    placeholder="Ej. Secretaría Movilidad Bogotá"
                    className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Concepto / Categoría</label>
                  <input
                    type="text"
                    value={queryCategory}
                    onChange={e => setQueryCategory(e.target.value)}
                    placeholder="Ej. Comparendo / Proceso Ejecutivo"
                    className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Valor Reportado (COP)</label>
                  <input
                    type="number"
                    value={queryAmount}
                    onChange={e => setQueryAmount(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1">Antigüedad / Días Mora</label>
                  <input
                    type="number"
                    value={queryDaysPastDue}
                    onChange={e => setQueryDaysPastDue(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white font-mono"
                  />
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddQuery(false)}
                  className="px-4 py-2 rounded-lg bg-white/5 text-slate-300 hover:text-white cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold cursor-pointer"
                >
                  Consultar y Normalizar
                </button>
              </div>
            </form>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-xs text-slate-400">
                  <th className="py-2.5 pr-3 font-medium">Fuente & Radicado</th>
                  <th className="py-2.5 px-3 font-medium">Entidad & Hallazgo</th>
                  <th className="py-2.5 px-3 font-medium">Ruta Predictiva & Base Legal</th>
                  <th className="py-2.5 px-3 font-medium text-right">Cuantía</th>
                  <th className="py-2.5 pl-3 font-medium text-right">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs">
                {filteredRecords.map(rec => (
                  <tr key={rec.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 pr-3 whitespace-nowrap">
                      <div className="font-semibold text-white">{SOURCE_LABELS[rec.source] || rec.source}</div>
                      <div className="font-mono text-[11px] text-slate-400">
                        {maskValue(rec.record_code, privacyOn)} · {rec.record_date}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-medium text-slate-200">{rec.entity_name}</div>
                      <div className="text-[11px] text-slate-400">{rec.category}</div>
                    </td>
                    <td className="py-3 px-3 max-w-md">
                      <div className="text-slate-200">{rec.predictive_action}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{rec.legal_basis}</div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                      <div className="font-semibold text-white">{formatCOP(rec.amount_cop)}</div>
                      <div className="text-[11px] text-slate-400">{rec.days_past_due} días</div>
                    </td>
                    <td className={`py-3 pl-3 text-right font-mono text-[11px] font-semibold whitespace-nowrap ${statusBadgeText(rec.status)}`}>
                      {rec.status.replace(/_/g, ' ')}
                    </td>
                  </tr>
                ))}
                {filteredRecords.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-400">
                      No se encontraron registros para el filtro aplicado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SECTION 3: RESOLUCIÓN DE EMBARGOS & PLAN DE SANEAMIENTO */}
      {activeSection === 'sanitation' && (
        <div className="space-y-4">
          <div className="p-6 rounded-xl bg-[#0D0E12] border border-white/10 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-white">
                  Plan Estratégico de Saneamiento Financiero & Desembargo
                </h3>
                <p className="text-xs text-slate-400">
                  Priorización algorítmica por impacto en puntaje crediticio, protección de mínimo vital y ahorro jurídico.
                </p>
              </div>
              <div className="text-right font-mono tabular-nums">
                <div className="text-xs text-slate-400">Score Proyectado al Completar</div>
                <div className="text-lg font-bold text-emerald-400">
                  {summary.metrics.creditScoreWeighted} → {summary.metrics.projectedScoreAfterPlan} pts
                </div>
              </div>
            </div>

            <div className="divide-y divide-white/10">
              {summary.plan.map(item => (
                <div key={item.id} className="py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1 max-w-2xl">
                    <div className="flex items-center gap-2 text-xs text-slate-400">
                      <span className="font-mono font-semibold text-white">Prioridad #{item.priority_order}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.source_ref}</span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-mono font-semibold ${statusBadgeText(item.status)}`}>{item.status}</span>
                    </div>
                    <h4 className="text-sm font-semibold text-white">{item.title}</h4>
                    <p className="text-xs text-slate-300 leading-relaxed">{item.recommended_step}</p>
                    <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-mono tabular-nums text-slate-400">
                      <span>Monto objetivo: <strong className="text-white">{formatCOP(item.target_amount_cop)}</strong></span>
                      <span>Ahorro estimado: <strong className="text-emerald-400">{formatCOP(item.projected_savings_cop)}</strong></span>
                      <span>Impacto: <strong className="text-amber-300">+{item.score_impact_pts} pts</strong></span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      onClick={() => setSelectedPlanDoc(item)}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5 text-amber-300" />
                      Ver Minuta Legal
                    </button>
                    {item.status !== 'EN_GESTION' && item.status !== 'RESUELTO' && (
                      <button
                        onClick={() => handleUpdateSanitationStatus(item.id, 'EN_GESTION')}
                        className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-sky-300 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Iniciar Gestión
                      </button>
                    )}
                    {item.status !== 'RESUELTO' && (
                      <button
                        onClick={() => handleUpdateSanitationStatus(item.id, 'RESUELTO')}
                        className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Marcar Resuelto
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {selectedPlanDoc && (
            <div className="p-6 rounded-xl bg-[#0D0E12] border border-amber-500/30 space-y-3">
              <div className="flex items-center justify-between">
                <div className="font-semibold text-white text-sm">{selectedPlanDoc.legal_template}</div>
                <button onClick={() => setSelectedPlanDoc(null)} className="text-slate-400 hover:text-white cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <pre className="p-4 rounded-lg bg-[#0A0B0E] border border-white/10 text-xs text-slate-200 whitespace-pre-wrap font-sans leading-relaxed">
{`Señores: ${selectedPlanDoc.source_ref}
Referencia: ${selectedPlanDoc.legal_template}

Por medio de la presente, en ejercicio del derecho fundamental de petición (Art. 23 Constitución Política) y las disposiciones de la Ley 1266 de 2008 / Código General del Proceso, solicito proceder con la acción:
- ${selectedPlanDoc.title}
- Fundamento operativo: ${selectedPlanDoc.recommended_step}
- Titular validado por KYC biométrico: ${summary.kyc.masked_cc} (Hash SHA-256: ${summary.kyc.document_hash_sha256.slice(0, 20)}...)

Atentamente,
Ciudadano Titular · Verificado vía Luminax Financial Mirror`}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* SECTION 4: MONITOREO PROACTIVO & BUS KAFKA EVENT-DRIVEN */}
      {activeSection === 'monitoring' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 p-6 rounded-xl bg-[#0D0E12] border border-white/10 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-white">Alertas Proactivas de Riesgo & Oportunidad</h3>
                <p className="text-xs text-slate-400">Detección temprana de medidas cautelares, cortes de mora y prescripciones.</p>
              </div>
              <span className="font-mono text-xs text-amber-300 tabular-nums">
                {summary.metrics.unacknowledgedAlerts} pendientes
              </span>
            </div>

            <div className="divide-y divide-white/10">
              {summary.alerts.map(alert => (
                <div key={alert.id} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className={`font-mono font-semibold ${statusBadgeText(alert.severity)}`}>{alert.severity}</span>
                      <span aria-hidden="true" className="text-slate-500">·</span>
                      <span className="text-slate-400">{alert.source}</span>
                      <span aria-hidden="true" className="text-slate-500">·</span>
                      <span className="font-mono text-slate-500 tabular-nums">{alert.created_at}</span>
                    </div>
                    <div className="text-sm font-semibold text-white">{alert.title}</div>
                    <p className="text-xs text-slate-300">{alert.detail}</p>
                    <p className="text-xs text-emerald-400">Acción: {alert.recommended_action}</p>
                  </div>
                  <div className="shrink-0">
                    {alert.acknowledged ? (
                      <span className="text-xs font-mono text-emerald-400">ATENDIDA</span>
                    ) : (
                      <button
                        onClick={() => handleAckAlert(alert.id)}
                        className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white whitespace-nowrap cursor-pointer"
                      >
                        Marcar Atendida
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 p-6 rounded-xl bg-[#0D0E12] border border-white/10 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-white">Bus de Eventos Asíncronos (Kafka Zero-PII)</h3>
              <p className="text-xs text-slate-400">Trazas cifradas en AES-256-GCM sin exponer datos personales en el bus.</p>
            </div>

            <div className="space-y-2.5 text-xs">
              {summary.kafkaEvents.map(ev => (
                <div key={ev.id} className="p-3 rounded-lg bg-[#0A0B0E] border border-white/10 space-y-1">
                  <div className="flex items-center justify-between gap-2 font-mono">
                    <span className="text-emerald-400 font-semibold truncate">{ev.topic}</span>
                    <span className="text-slate-400 tabular-nums shrink-0">{ev.latency_ms} ms</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                    <span className="truncate">Hash {ev.payload_hash}</span>
                    <span className="text-slate-300 shrink-0">P{ev.partition_id} · {ev.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SECTION 5: KYC BIOMÉTRICO, OAUTH 2.0/MFA & PRIVACIDAD DEL YO */}
      {activeSection === 'privacy' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <form onSubmit={handleVerifyKyc} className="lg:col-span-7 p-6 rounded-xl bg-[#0D0E12] border border-white/10 space-y-4 text-xs">
            <div>
              <h3 className="text-base font-semibold text-white">Validación de Identidad Soberana (KYC Biométrico + MFA)</h3>
              <p className="text-slate-400 mt-0.5">
                Autenticación OAuth 2.0 con verificación biométrica y actualización de ingresos base para cálculo de capacidad de pago.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">Alias Soberano del Titular</label>
                <input
                  type="text"
                  value={kycAlias}
                  onChange={e => setKycAlias(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Cédula de Ciudadanía (Se almacena en Hash SHA-256)</label>
                <input
                  type="text"
                  value={kycCc}
                  onChange={e => setKycCc(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 text-white font-mono"
                  required
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">Ingreso Mensual Neto (COP)</label>
                <input
                  type="number"
                  value={kycIncome}
                  onChange={e => setKycIncome(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 text-white font-mono"
                  required
                />
              </div>
              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold cursor-pointer"
                >
                  Ejecutar Re-Validación Biométrica & MFA
                </button>
              </div>
            </div>
          </form>

          <div className="lg:col-span-5 p-6 rounded-xl bg-[#0D0E12] border border-white/10 space-y-3 text-xs">
            <h3 className="text-base font-semibold text-white">Capa de Privacidad del Yo & Cifrado AES-256</h3>
            <div className="space-y-2.5">
              <div className="p-3 rounded-lg bg-[#0A0B0E] border border-white/10">
                <div className="text-slate-400">Huella de Cifrado en Reposo</div>
                <div className="font-mono font-semibold text-emerald-400 mt-0.5">{summary.kyc.aes_key_fingerprint}</div>
              </div>
              <div className="p-3 rounded-lg bg-[#0A0B0E] border border-white/10">
                <div className="text-slate-400">Hash Identidad Ciudadana (SHA-256)</div>
                <div className="font-mono text-slate-200 break-all mt-0.5">{summary.kyc.document_hash_sha256}</div>
              </div>
              <div className="p-3 rounded-lg bg-[#0A0B0E] border border-white/10 flex items-center justify-between">
                <div>
                  <div className="text-slate-400">Enmascaramiento Ético en Interfaz</div>
                  <div className="font-semibold text-white mt-0.5">
                    {privacyOn ? 'Activo (Cédula, cuentas y radicados ocultos)' : 'Inactivo (Vista completa para auditoría)'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleTogglePrivacy}
                  className="px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold cursor-pointer"
                >
                  {privacyOn ? 'Revelar' : 'Enmascarar'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
