import React, { useState, useEffect, useMemo } from 'react';
import {
  Globe,
  Building2,
  Fingerprint,
  CheckCircle2,
  AlertTriangle,
  FileSearch,
  Search,
  RefreshCw,
  Clock,
  ShieldCheck,
  FileText,
  KeyRound
} from 'lucide-react';

type Modality = 'EN_LINEA' | 'MIXTO_BIOMETRICO' | 'PRESENCIAL_FISICO';

interface TramiteCatalogItem {
  id: string;
  document_name: string;
  bank: string;
  document_category: string;
  entity_scope: string;
  modality: Modality;
  tramite_status: string;
  platform_channel: string;
  legal_basis: string;
  requirements: string[];
  estimated_sla: string;
  notes: string;
}

interface TramiteConsultationResult {
  queryId: string;
  bank: string;
  entityForm: string;
  documentQuery: string;
  hasDigitalToken: boolean;
  modality: Modality;
  tramiteStatus: string;
  platformChannel: string;
  legalBasis: string;
  estimatedSla: string;
  advisoryNote: string;
  checklist: string[];
  timestamp: string;
}

interface RecentTramiteQuery {
  id: string;
  bank: string;
  entity_form: string;
  document_query: string;
  has_digital_token: number;
  resolved_modality: Modality;
  resolved_channel: string;
  legal_basis: string;
  checklist: string[];
  created_at: string;
}

interface TramiteStats {
  totalCatalog: number;
  enLineaCount: number;
  mixtoCount: number;
  presencialCount: number;
}

const MODALITY_META: Record<
  Modality,
  {
    label: string;
    shortLabel: string;
    textColor: string;
    surfaceStyle: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  EN_LINEA: {
    label: 'Tramitable 100% en Línea',
    shortLabel: 'En Línea',
    textColor: 'text-emerald-400',
    surfaceStyle: 'border-emerald-500/35 bg-emerald-950/15',
    icon: Globe
  },
  MIXTO_BIOMETRICO: {
    label: 'Mixto (En Línea + Validación Biométrica)',
    shortLabel: 'Mixto / Biométrico',
    textColor: 'text-amber-400',
    surfaceStyle: 'border-amber-500/35 bg-amber-950/15',
    icon: Fingerprint
  },
  PRESENCIAL_FISICO: {
    label: 'Requiere Presentación Física / Notarial',
    shortLabel: 'Presencial / Físico',
    textColor: 'text-rose-400',
    surfaceStyle: 'border-rose-500/35 bg-rose-950/15',
    icon: Building2
  }
};

export const EstadoTramiteView: React.FC = () => {
  const [catalog, setCatalog] = useState<TramiteCatalogItem[]>([]);
  const [recentQueries, setRecentQueries] = useState<RecentTramiteQuery[]>([]);
  const [stats, setStats] = useState<TramiteStats>({
    totalCatalog: 0,
    enLineaCount: 0,
    mixtoCount: 0,
    presencialCount: 0
  });

  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Consultation Form State
  const [bank, setBank] = useState<string>('Bancolombia');
  const [entityForm, setEntityForm] = useState<string>('Empresa S.A.S.');
  const [selectedCatalogId, setSelectedCatalogId] = useState<string>('');
  const [documentQuery, setDocumentQuery] = useState<string>('');
  const [hasDigitalToken, setHasDigitalToken] = useState<boolean>(true);
  const [consultationResult, setConsultationResult] = useState<TramiteConsultationResult | null>(null);

  // Catalog Filters
  const [modalityFilter, setModalityFilter] = useState<'ALL' | Modality>('ALL');
  const [bankFilter, setBankFilter] = useState<'ALL' | 'Bancolombia' | 'Davivienda' | 'Ambos'>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const fetchTramites = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/banking-audit/tramites');
      const data = await res.json();
      if (data.success) {
        setCatalog(data.items || []);
        setRecentQueries(data.recentQueries || []);
        if (data.stats) setStats(data.stats);
        if (data.items?.length > 0 && !selectedCatalogId && !documentQuery) {
          setSelectedCatalogId(data.items[0].id);
          setDocumentQuery(data.items[0].document_name);
        }
      } else {
        setErrorMsg(data.error || 'No se pudo cargar el catálogo de trámites bancarios.');
      }
    } catch {
      setErrorMsg('Error de red al consultar /api/banking-audit/tramites.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTramites();
  }, []);

  const handleSelectCatalogChange = (id: string) => {
    setSelectedCatalogId(id);
    if (!id) {
      return;
    }
    const found = catalog.find((item) => item.id === id);
    if (found) {
      setDocumentQuery(found.document_name);
      if (found.bank === 'Bancolombia' || found.bank === 'Davivienda') {
        setBank(found.bank);
      } else {
        setBank('Ambos (IMC / BanRep)');
      }
    }
  };

  const runConsultation = async (payload: {
    bank: string;
    entityForm: string;
    catalogId?: string;
    documentQuery: string;
    hasDigitalToken: boolean;
  }) => {
    setSubmitting(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/banking-audit/tramites/consultar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (data.success && data.result) {
        setConsultationResult(data.result);
        await fetchTramites();
      } else {
        setErrorMsg(data.error || 'No se pudo procesar la consulta de trámite.');
      }
    } catch {
      setErrorMsg('No se pudo conectar con el motor normativo cambiario.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!documentQuery.trim() && !selectedCatalogId) {
      setErrorMsg('Selecciona un documento del catálogo o describe el trámite a consultar.');
      return;
    }
    await runConsultation({
      bank,
      entityForm,
      catalogId: selectedCatalogId || undefined,
      documentQuery: documentQuery.trim(),
      hasDigitalToken
    });
  };

  const handleInspectCatalogItem = async (item: TramiteCatalogItem) => {
    setSelectedCatalogId(item.id);
    setDocumentQuery(item.document_name);
    const resolvedBank =
      item.bank === 'Bancolombia' || item.bank === 'Davivienda'
        ? item.bank
        : 'Ambos (IMC / BanRep)';
    setBank(resolvedBank);
    await runConsultation({
      bank: resolvedBank,
      entityForm,
      catalogId: item.id,
      documentQuery: item.document_name,
      hasDigitalToken
    });
  };

  const filteredCatalog = useMemo(() => {
    return catalog.filter((item) => {
      const matchesModality = modalityFilter === 'ALL' || item.modality === modalityFilter;
      const matchesBank =
        bankFilter === 'ALL' || item.bank.toLowerCase().includes(bankFilter.toLowerCase());
      const q = searchTerm.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.document_name.toLowerCase().includes(q) ||
        item.document_category.toLowerCase().includes(q) ||
        item.legal_basis.toLowerCase().includes(q) ||
        item.platform_channel.toLowerCase().includes(q);
      return matchesModality && matchesBank && matchesSearch;
    });
  }, [catalog, modalityFilter, bankFilter, searchTerm]);

  const activeMeta = consultationResult ? MODALITY_META[consultationResult.modality] : null;
  const ActiveModalityIcon = activeMeta?.icon || Globe;

  return (
    <div className="space-y-6 text-slate-100">
      {/* Header & Regulatory Baseline */}
      <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-400">
            <span>Res. Externa 1/2018 BanRep</span>
            <span aria-hidden="true">·</span>
            <span>Circular DCIP-83</span>
            <span aria-hidden="true">·</span>
            <span>Ley 527/1999 Comercio Electrónico</span>
            <span aria-hidden="true">·</span>
            <span>SARLAFT 4.0 &amp; Ley 79/1988</span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <FileSearch className="w-5 h-5 text-cyan-400 shrink-0" />
            <span>Estado de Trámite Bancario (En Línea vs. Presentación Física)</span>
          </h2>
          <p className="text-xs text-gray-400 max-w-3xl leading-relaxed">
            Consulta si tus documentos y declaraciones cambiarias ante Bancolombia, Davivienda o el Banco de la República (SEC) pueden radicarse virtualmente o exigen presentación física y autenticación notarial.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 border-t lg:border-t-0 lg:border-l border-white/10 pt-3 lg:pt-0 lg:pl-6 font-mono tabular-nums text-xs shrink-0">
          <div>
            <span className="text-[11px] text-gray-400 block font-sans">100% En Línea</span>
            <span className="text-lg font-bold text-emerald-400">{stats.enLineaCount}</span>
          </div>
          <div>
            <span className="text-[11px] text-gray-400 block font-sans">Mixto / Biométrico</span>
            <span className="text-lg font-bold text-amber-400">{stats.mixtoCount}</span>
          </div>
          <div>
            <span className="text-[11px] text-gray-400 block font-sans">Presencial / Físico</span>
            <span className="text-lg font-bold text-rose-400">{stats.presencialCount}</span>
          </div>
        </div>
      </div>

      {/* Main 2-Column Interactive Consultation Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Consultation Form (5 cols) */}
        <form
          onSubmit={handleFormSubmit}
          className="lg:col-span-5 bg-[#0E1118] border border-white/10 rounded-2xl p-5 space-y-4"
        >
          <div className="border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-white">Consultar Documento o Gestión</h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Evalúa requisitos según entidad financiera, figura jurídica y vigencia de token digital.
            </p>
          </div>

          {/* Bank Selection */}
          <div className="space-y-1.5 text-xs">
            <label className="text-gray-300 font-semibold block">1. Entidad Financiera / Canal IMC</label>
            <div className="grid grid-cols-3 gap-2">
              {['Bancolombia', 'Davivienda', 'Ambos (IMC / BanRep)'].map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBank(b)}
                  className={`px-3 py-2 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap truncate cursor-pointer ${
                    bank === b
                      ? 'bg-cyan-500/15 border-cyan-500/45 text-cyan-200 font-semibold'
                      : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                  }`}
                  title={b}
                >
                  {b === 'Ambos (IMC / BanRep)' ? 'IMC / BanRep' : b}
                </button>
              ))}
            </div>
          </div>

          {/* Entity Legal Form */}
          <div className="space-y-1.5 text-xs">
            <label className="text-gray-300 font-semibold block">2. Figura Jurídica del Titular</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {[
                { value: 'Empresa S.A.S.', label: 'Empresa S.A.S.' },
                { value: 'Marca Unipersonal', label: 'Unipersonal' },
                { value: 'Cooperativa Industrial RWA', label: 'Cooperativa RWA' }
              ].map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setEntityForm(opt.value)}
                  className={`px-3 py-2 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap truncate cursor-pointer ${
                    entityForm === opt.value
                      ? 'bg-cyan-500/15 border-cyan-500/45 text-cyan-200 font-semibold'
                      : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Catalog Selector */}
          <div className="space-y-1.5 text-xs">
            <label htmlFor="tramite-catalog-select" className="text-gray-300 font-semibold block">
              3. Trámite del Catálogo Cambiario &amp; Bancario
            </label>
            <select
              id="tramite-catalog-select"
              value={selectedCatalogId}
              onChange={(e) => handleSelectCatalogChange(e.target.value)}
              className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2.5 text-slate-100 focus:outline-none focus:border-cyan-500/50"
            >
              <option value="">Consulta personalizada (escribir abajo)</option>
              {catalog.map((item) => (
                <option key={item.id} value={item.id}>
                  [{item.bank === 'Ambos (IMC / BanRep)' ? 'IMC/BanRep' : item.bank}] {item.document_name}
                </option>
              ))}
            </select>
          </div>

          {/* Custom / Editable Document Query */}
          <div className="space-y-1.5 text-xs">
            <label htmlFor="tramite-query-input" className="text-gray-300 font-semibold block">
              4. Descripción del Documento o Gestión
            </label>
            <input
              id="tramite-query-input"
              type="text"
              value={documentQuery}
              onChange={(e) => {
                setDocumentQuery(e.target.value);
                if (selectedCatalogId) {
                  const matched = catalog.find((c) => c.id === selectedCatalogId);
                  if (matched && e.target.value !== matched.document_name) {
                    setSelectedCatalogId('');
                  }
                }
              }}
              placeholder="Ej: Formulario No. 5 servicios tech, Encargo Fiduciario RWA, Acta Consejo..."
              className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-100 placeholder-gray-500 focus:outline-none focus:border-cyan-500/50"
            />
          </div>

          {/* Digital Token Toggle */}
          <label className="flex items-start gap-3 p-3.5 bg-black/45 border border-white/10 rounded-xl cursor-pointer hover:border-white/20 transition-colors">
            <input
              type="checkbox"
              checked={hasDigitalToken}
              onChange={(e) => setHasDigitalToken(e.target.checked)}
              className="mt-0.5 accent-cyan-500 w-4 h-4 shrink-0 cursor-pointer"
            />
            <div className="text-xs space-y-0.5">
              <span className="font-semibold text-white flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-cyan-400" />
                <span>Token Digital SVE / Portal o Firma Digital Certicámara Activa</span>
              </span>
              <span className="text-[11px] text-gray-400 block leading-relaxed">
                Sin token empresarial activo o certificado digital vigente, los trámites cambiarios en línea exigen habilitación biométrica previa en sucursal.
              </span>
            </div>
          </label>

          {errorMsg && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 bg-cyan-600 hover:bg-cyan-500 text-black font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50"
          >
            {submitting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Validando Normativa Cambiaria...</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>Consultar Modalidad de Trámite</span>
              </>
            )}
          </button>
        </form>

        {/* Right: Consultation Verdict Panel (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {consultationResult && activeMeta ? (
            <div className={`border rounded-2xl p-5 space-y-4 ${activeMeta.surfaceStyle}`}>
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-white/10 pb-4">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono text-gray-400 tabular-nums">
                    <span>{consultationResult.bank}</span>
                    <span aria-hidden="true">·</span>
                    <span>{consultationResult.entityForm}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {consultationResult.hasDigitalToken
                        ? 'Con Token / Firma Digital'
                        : 'Sin Token / Firma Digital'}
                    </span>
                  </div>
                  <h3 className={`text-base font-bold flex items-center gap-2 ${activeMeta.textColor}`}>
                    <ActiveModalityIcon className="w-5 h-5 shrink-0" />
                    <span>{activeMeta.label}</span>
                  </h3>
                  <p className="text-xs text-white font-medium pt-0.5">
                    {consultationResult.documentQuery}
                  </p>
                </div>

                <div className="text-left sm:text-right font-mono tabular-nums text-xs shrink-0">
                  <span className="text-[11px] text-gray-400 block font-sans">Tiempo Estimado (SLA)</span>
                  <span className="text-slate-100 font-semibold flex items-center sm:justify-end gap-1 mt-0.5">
                    <Clock className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{consultationResult.estimatedSla}</span>
                  </span>
                </div>
              </div>

              {/* Channel & Legal Basis */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <span className="text-[11px] text-gray-400 font-semibold block">
                    Canal Oficial de Radicación
                  </span>
                  <p className="text-slate-100 leading-relaxed">{consultationResult.platformChannel}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[11px] text-gray-400 font-semibold block">
                    Fundamento Normativo Cambiario / SFC
                  </span>
                  <p className="text-cyan-200 leading-relaxed">{consultationResult.legalBasis}</p>
                </div>
              </div>

              {/* Advisory Note */}
              <div className="p-3.5 bg-black/45 border border-white/10 rounded-xl text-xs text-slate-200 leading-relaxed">
                {consultationResult.advisoryNote}
              </div>

              {/* Required Documents Checklist */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  <span>Lista de Requisitos Exigidos ({consultationResult.checklist.length})</span>
                </h4>
                <ul className="divide-y divide-white/10 bg-black/35 border border-white/10 rounded-xl">
                  {consultationResult.checklist.map((req, idx) => (
                    <li key={idx} className="px-3.5 py-2.5 text-xs text-gray-200 flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{req}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-6 space-y-4">
              <div className="flex items-start gap-3">
                <FileSearch className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-white">
                    Verificación Directa: Canal Virtual vs. Radicación Física
                  </h3>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Selecciona la entidad bancaria, la figura jurídica de LuminaOfSol y el documento en el formulario izquierdo (o haz clic sobre cualquier fila del catálogo inferior) para obtener el dictamen normativo oficial, el canal habilitado y los soportes obligatorios.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-white/10 text-xs">
                <div className="space-y-1">
                  <span className="font-semibold text-emerald-400 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5" />
                    <span>En Línea</span>
                  </span>
                  <p className="text-[11px] text-gray-400 leading-relaxed">
                    Formularios 1, 4, 5, 10 (SEC BanRep) y renovación SARLAFT en cuentas activas con token.
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="font-semibold text-amber-400 flex items-center gap-1.5">
                    <Fingerprint className="w-3.5 h-3.5" />
                    <span>Mixto / Biométrico</span>
                  </span>
                  <p className="text-[11px] text-gray-400 leading-relaxed">
                    Activación inicial SVE, API mTLS o topes corporativos altos sin firma digital previa.
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="font-semibold text-rose-400 flex items-center gap-1.5">
                    <Building2 className="w-3.5 h-3.5" />
                    <span>Presencial / Físico</span>
                  </span>
                  <p className="text-[11px] text-gray-400 leading-relaxed">
                    Constitución de Encargo Fiduciario RWA, vinculación Cooperativa y actas autenticadas.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Recent Consultations Log */}
          {recentQueries.length > 0 && (
            <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <h3 className="text-xs font-bold text-white">Consultas Recientes Guardadas</h3>
                <span className="text-[11px] font-mono tabular-nums text-gray-400">
                  {recentQueries.length} registros
                </span>
              </div>
              <div className="divide-y divide-white/10">
                {recentQueries.slice(0, 5).map((q) => {
                  const meta = MODALITY_META[q.resolved_modality] || MODALITY_META.EN_LINEA;
                  const RowIcon = meta.icon;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setBank(q.bank);
                        setEntityForm(q.entity_form);
                        setDocumentQuery(q.document_query);
                        setHasDigitalToken(q.has_digital_token === 1);
                        setSelectedCatalogId('');
                        setConsultationResult({
                          queryId: q.id,
                          bank: q.bank,
                          entityForm: q.entity_form,
                          documentQuery: q.document_query,
                          hasDigitalToken: q.has_digital_token === 1,
                          modality: q.resolved_modality,
                          tramiteStatus: q.resolved_modality,
                          platformChannel: q.resolved_channel,
                          legalBasis: q.legal_basis,
                          estimatedSla: 'Consultar catálogo',
                          advisoryNote: 'Consulta recuperada del historial de auditoría normativa.',
                          checklist: q.checklist || [],
                          timestamp: q.created_at
                        });
                      }}
                      className="w-full py-2.5 text-left flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-white/[0.03] px-2 rounded-lg transition-colors cursor-pointer"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-slate-100 truncate">
                          {q.document_query}
                        </div>
                        <div className="text-[11px] text-gray-400 font-mono tabular-nums flex flex-wrap items-center gap-1.5 mt-0.5">
                          <span>{q.bank}</span>
                          <span aria-hidden="true">·</span>
                          <span>{q.entity_form}</span>
                          <span aria-hidden="true">·</span>
                          <span>{q.created_at}</span>
                        </div>
                      </div>
                      <span className={`inline-flex items-center gap-1.5 text-xs font-semibold shrink-0 ${meta.textColor}`}>
                        <RowIcon className="w-3.5 h-3.5" />
                        <span>{meta.shortLabel}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Filterable Catalog Table */}
      <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-white/10 pb-4">
          <div>
            <h3 className="text-sm font-bold text-white">
              Catálogo Normativo de Trámites Bancolombia &amp; Davivienda
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Haz clic en cualquier trámite para verificar sus requisitos y canalización según la Circular DCIP-83 y SARLAFT 4.0.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Modality Segmented Filter */}
            <div className="flex items-center gap-1 bg-black/50 p-1 rounded-xl border border-white/10">
              {[
                { id: 'ALL', label: 'Todos' },
                { id: 'EN_LINEA', label: 'En Línea' },
                { id: 'MIXTO_BIOMETRICO', label: 'Mixto' },
                { id: 'PRESENCIAL_FISICO', label: 'Físico' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setModalityFilter(tab.id as any)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    modalityFilter === tab.id
                      ? 'bg-cyan-500/20 text-cyan-200'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Bank Filter */}
            <select
              value={bankFilter}
              onChange={(e) => setBankFilter(e.target.value as any)}
              aria-label="Filtrar por banco"
              className="bg-black/60 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-cyan-500/50"
            >
              <option value="ALL">Todos los Bancos</option>
              <option value="Bancolombia">Bancolombia</option>
              <option value="Davivienda">Davivienda</option>
              <option value="Ambos">Ambos (IMC / BanRep)</option>
            </select>

            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar formulario o norma..."
                className="bg-black/60 border border-white/10 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 w-52"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="space-y-2 py-4">
            {[1, 2, 3, 4].map((row) => (
              <div key={row} className="h-11 bg-white/[0.04] rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filteredCatalog.length === 0 ? (
          <div className="py-8 text-center space-y-2 text-xs text-gray-400">
            <AlertTriangle className="w-5 h-5 text-amber-400 mx-auto" />
            <p>No hay trámites que coincidan con los filtros seleccionados.</p>
            <button
              type="button"
              onClick={() => {
                setModalityFilter('ALL');
                setBankFilter('ALL');
                setSearchTerm('');
              }}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/15 text-white rounded-lg text-xs font-medium cursor-pointer"
            >
              Restablecer Filtros
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[11px] text-gray-400 font-semibold">
                  <th className="py-2.5 pr-4">Documento / Gestión</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Entidad</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Modalidad</th>
                  <th className="py-2.5 px-3">Canal de Radicación</th>
                  <th className="py-2.5 pl-3 text-right whitespace-nowrap">SLA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {filteredCatalog.map((item) => {
                  const meta = MODALITY_META[item.modality] || MODALITY_META.EN_LINEA;
                  const ItemIcon = meta.icon;
                  const isSelected = selectedCatalogId === item.id;
                  return (
                    <tr
                      key={item.id}
                      onClick={() => handleInspectCatalogItem(item)}
                      className={`cursor-pointer transition-colors ${
                        isSelected ? 'bg-cyan-500/10' : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <td className="py-3 pr-4">
                        <div className="font-semibold text-white">{item.document_name}</div>
                        <div className="text-[11px] text-gray-400 mt-0.5">
                          {item.document_category} · {item.entity_scope}
                        </div>
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap text-slate-200">{item.bank}</td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 font-semibold ${meta.textColor}`}>
                          <ItemIcon className="w-3.5 h-3.5 shrink-0" />
                          <span>{meta.shortLabel}</span>
                        </span>
                      </td>
                      <td className="py-3 px-3 text-gray-300 max-w-xs">{item.platform_channel}</td>
                      <td className="py-3 pl-3 text-right whitespace-nowrap font-mono tabular-nums text-gray-300">
                        {item.estimated_sla}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
