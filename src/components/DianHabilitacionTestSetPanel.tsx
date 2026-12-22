import React, { useEffect, useState } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  PauseCircle,
  PlayCircle,
  Download,
  FileCheck2,
  Plus,
  RefreshCw,
  Save,
  Clock,
  Lock,
  Copy,
  Check,
} from 'lucide-react';

interface ConfigCheck {
  code: string;
  label: string;
  passed: boolean;
  detail: string;
}

interface PreflightCheck {
  code: string;
  label: string;
  passed: boolean;
  blocking: boolean;
  detail: string;
}

interface TestDoc {
  id: string;
  seq_number: number;
  doc_type: 'FV' | 'NC' | 'ND';
  document_number: string;
  issue_date: string;
  issue_time_co: string;
  buyer_nit: string;
  buyer_name: string;
  description: string;
  line_extension_amount: number;
  iva_rate: number;
  iva_amount: number;
  payable_amount: number;
  ref_document_number: string | null;
  cufe_or_cude: string | null;
  software_security_code: string | null;
  xml_sha256: string | null;
  status: string;
  preflight_passed: number;
  blocking_errors_count: number;
  preflightChecks: PreflightCheck[];
  dian_zip_key: string | null;
  dian_status_code: string | null;
  dian_response_message: string | null;
  last_checked_at: string | null;
}

interface TestEvent {
  id: string;
  document_number: string | null;
  action: string;
  severity: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  message: string;
  created_at: string;
}

interface TestSetState {
  config: any;
  configChecks: ConfigCheck[];
  readyToTransmit: boolean;
  recommendedNextStep: string;
  progress: {
    totalMeta: number;
    totalPrepared: number;
    totalPrevalidated: number;
    totalAccepted: number;
    fv: { meta: number; prepared: number; prevalidated: number; sent: number; accepted: number; rejected: number };
    nc: { meta: number; prepared: number; prevalidated: number; sent: number; accepted: number; rejected: number };
    nd: { meta: number; prepared: number; prevalidated: number; sent: number; accepted: number; rejected: number };
  };
  documents: TestDoc[];
  events: TestEvent[];
  honestScopeNote: string;
}

interface Props {
  onNotifySuccess?: (msg: string) => void;
  onNotifyError?: (msg: string) => void;
}

export const DianHabilitacionTestSetPanel: React.FC<Props> = ({ onNotifySuccess, onNotifyError }) => {
  const [state, setState] = useState<TestSetState | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyDocId, setBusyDocId] = useState<string | null>(null);
  const [stagingType, setStagingType] = useState<string | null>(null);
  const [expandedDocId, setExpandedDocId] = useState<string | null>(null);
  const [portalFormDocId, setPortalFormDocId] = useState<string | null>(null);
  const [portalForm, setPortalForm] = useState({
    outcome: 'ACEPTADO_DIAN' as 'ENVIADO_PORTAL_DIAN' | 'ACEPTADO_DIAN' | 'RECHAZADO_DIAN',
    dianZipKey: '',
    dianStatusCode: '00',
    dianResponseMessage: '',
  });
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const [form, setForm] = useState({
    razon_social: 'CABANA HERRERA JHOANA PAOLA',
    nit: '1042422227',
    dv: '1',
    software_id: '',
    software_pin: '',
    test_set_id: '',
    clave_tecnica: '',
    resolucion_numero: '18760000001',
    prefijo: 'SETP',
    rango_desde: 990000000,
    rango_hasta: 995000000,
    meta_fv: 8,
    meta_nc: 1,
    meta_nd: 1,
    cert_ready: false,
    cert_issuer: '',
    cert_expires_at: '',
  });

  const hydrate = (data: TestSetState) => {
    setState(data);
    if (data.config) {
      setForm({
        razon_social: data.config.razon_social || 'CABANA HERRERA JHOANA PAOLA',
        nit: data.config.nit || '1042422227',
        dv: data.config.dv || '1',
        software_id: data.config.software_id || '',
        software_pin: data.config.software_pin || '',
        test_set_id: data.config.test_set_id || '',
        clave_tecnica: data.config.clave_tecnica || '',
        resolucion_numero: data.config.resolucion_numero || '18760000001',
        prefijo: data.config.prefijo || 'SETP',
        rango_desde: Number(data.config.rango_desde || 990000000),
        rango_hasta: Number(data.config.rango_hasta || 995000000),
        meta_fv: Number(data.config.meta_fv || 8),
        meta_nc: Number(data.config.meta_nc ?? 1),
        meta_nd: Number(data.config.meta_nd ?? 1),
        cert_ready: Boolean(data.config.cert_ready),
        cert_issuer: data.config.cert_issuer || '',
        cert_expires_at: data.config.cert_expires_at || '',
      });
    }
    if (data.documents?.length && !expandedDocId) {
      setExpandedDocId(data.documents[data.documents.length - 1].id);
    }
  };

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/compliance/dian-habilitacion/status');
      const data = await res.json();
      if (data.success) hydrate(data);
    } catch {
      onNotifyError?.('No se pudo cargar el monitor de Habilitación DIAN.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/compliance/dian-habilitacion/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        hydrate(data);
        onNotifySuccess?.('Configuración de Habilitación DIAN guardada correctamente.');
      } else {
        onNotifyError?.(data.error || 'No se pudo guardar la configuración.');
      }
    } catch {
      onNotifyError?.('Error de red al guardar configuración DIAN.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleCircuitBreaker = async () => {
    if (!state) return;
    const paused = Boolean(state.config.circuit_breaker_paused);
    try {
      const res = await fetch('/api/compliance/dian-habilitacion/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          circuit_breaker_paused: !paused,
          circuit_breaker_reason: !paused ? 'Pausa preventiva manual del operador' : null,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        hydrate(data);
        onNotifySuccess?.(!paused ? 'Freno de seguridad activado: cola pausada.' : 'Monitor reanudado paso a paso.');
      }
    } catch {
      onNotifyError?.('No se pudo cambiar el freno de seguridad.');
    }
  };

  const handlePreflight = async (docId: string) => {
    setBusyDocId(docId);
    try {
      const res = await fetch(`/api/compliance/dian-habilitacion/documents/${docId}/preflight`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operatorEmail: 'jhoanacabana16@gmail.com' }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        hydrate(data);
        setExpandedDocId(docId);
        if (data.result?.passedAllBlocking) {
          onNotifySuccess?.(`${data.result.document.document_number}: pre-validación aprobada. XML UBL 2.1 listo.`);
        } else {
          onNotifyError?.(
            `${data.result.document.document_number}: detenido con ${data.result.blockingErrors?.length || 1} bloqueo(s). Revísalos antes de enviar.`
          );
        }
      } else {
        onNotifyError?.(data.error || 'Error en la pre-validación.');
      }
    } catch {
      onNotifyError?.('Error de red al pre-validar el documento.');
    } finally {
      setBusyDocId(null);
    }
  };

  const handleStageNext = async (docType: 'FV' | 'NC' | 'ND') => {
    setStagingType(docType);
    try {
      const res = await fetch('/api/compliance/dian-habilitacion/stage-next', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ docType, operatorEmail: 'jhoanacabana16@gmail.com' }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        hydrate(data);
        if (data.result?.document?.id) {
          setExpandedDocId(data.result.document.id);
        }
        onNotifySuccess?.(`Preparado ${data.result?.document?.document_number || docType} en modo controlado (1 a la vez).`);
      } else {
        onNotifyError?.(data.error || 'Bloqueado por freno de seguridad.');
      }
    } catch {
      onNotifyError?.('Error de red al preparar el siguiente documento.');
    } finally {
      setStagingType(null);
    }
  };

  const handleSavePortalResult = async (docId: string) => {
    setBusyDocId(docId);
    try {
      const res = await fetch(`/api/compliance/dian-habilitacion/documents/${docId}/portal-result`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...portalForm, operatorEmail: 'jhoanacabana16@gmail.com' }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        hydrate(data);
        setPortalFormDocId(null);
        setPortalForm({ outcome: 'ACEPTADO_DIAN', dianZipKey: '', dianStatusCode: '00', dianResponseMessage: '' });
        if (portalForm.outcome === 'RECHAZADO_DIAN') {
          onNotifyError?.('Rechazo registrado: freno de seguridad activado automáticamente.');
        } else {
          onNotifySuccess?.('Resultado del portal DIAN registrado y sellado en el Ledger.');
        }
      } else {
        onNotifyError?.(data.error || 'No se pudo guardar el resultado DIAN.');
      }
    } catch {
      onNotifyError?.('Error de red al registrar resultado del portal DIAN.');
    } finally {
      setBusyDocId(null);
    }
  };

  const handleCopy = (value: string, key: string) => {
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const statusBadge = (status: string) => {
    switch (status) {
      case 'ACEPTADO_DIAN':
        return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35';
      case 'XML_LISTO_PARA_FIRMA':
        return 'bg-cyan-500/15 text-cyan-300 border-cyan-500/35';
      case 'PREVALIDADO_OK':
        return 'bg-blue-500/15 text-blue-300 border-blue-500/35';
      case 'ENVIADO_PORTAL_DIAN':
        return 'bg-indigo-500/15 text-indigo-300 border-indigo-500/35';
      case 'PREFLIGHT_ERROR':
      case 'RECHAZADO_DIAN':
        return 'bg-rose-500/15 text-rose-300 border-rose-500/35';
      default:
        return 'bg-amber-500/15 text-amber-300 border-amber-500/35';
    }
  };

  if (loading || !state) {
    return (
      <div className="p-8 rounded-2xl bg-[#101319] border border-white/10 text-center font-mono text-xs text-slate-400">
        <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-cyan-400" />
        Cargando monitor de Habilitación DIAN (Software Propio)...
      </div>
    );
  }

  const paused = Boolean(state.config.circuit_breaker_paused);

  return (
    <div className="space-y-5 text-slate-200">
      {/* Header / Control Gate */}
      <div
        className={`rounded-2xl p-5 border shadow-xl ${
          paused
            ? 'bg-rose-950/25 border-rose-500/40'
            : 'bg-gradient-to-r from-[#0e1522] via-[#101319] to-[#0f1722] border-cyan-500/30'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] font-bold">
              <span className="px-2.5 py-1 rounded bg-cyan-500/15 border border-cyan-500/35 text-cyan-300 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> MODO SOFTWARE PROPIO · AMBIENTE 2 (HABILITACIÓN)
              </span>
              <span
                className={`px-2.5 py-1 rounded border ${
                  paused
                    ? 'bg-rose-500/20 border-rose-500/40 text-rose-300'
                    : 'bg-emerald-500/15 border-emerald-500/30 text-emerald-300'
                }`}
              >
                {paused ? 'FRENO ACTIVO · COLA PAUSADA' : 'MONITOREO PASO A PASO ACTIVO'}
              </span>
            </div>
            <h3 className="text-base font-black text-white font-mono">
              Set de Pruebas DIAN — {state.config.razon_social} (NIT {state.config.nit}-{state.config.dv})
            </h3>
            <p className="text-xs text-slate-300 leading-relaxed">
              <strong className="text-amber-300">Siguiente paso recomendado:</strong> {state.recommendedNextStep}
            </p>
          </div>

          <button
            type="button"
            onClick={handleToggleCircuitBreaker}
            className={`px-4 py-2.5 rounded-xl font-mono text-xs font-bold flex items-center gap-2 shrink-0 border transition cursor-pointer ${
              paused
                ? 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border-emerald-500/40'
                : 'bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border-rose-500/35'
            }`}
          >
            {paused ? <PlayCircle className="w-4 h-4" /> : <PauseCircle className="w-4 h-4" />}
            {paused ? 'Reanudar Monitor' : 'Pausar (Freno Manual)'}
          </button>
        </div>

        <p className="mt-3 pt-3 border-t border-white/10 text-[11px] text-slate-400 font-sans flex items-start gap-2">
          <Lock className="w-3.5 h-3.5 text-cyan-400 shrink-0 mt-0.5" />
          <span>{state.honestScopeNote}</span>
        </p>
      </div>

      {/* Progress Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 font-mono">
        <div className="p-4 rounded-xl bg-[#101319] border border-white/10 space-y-1">
          <span className="text-[10px] text-slate-400 uppercase block">Total Pruebas</span>
          <div className="text-xl font-black text-white">
            {state.progress.totalAccepted} <span className="text-xs text-slate-400">/ {state.progress.totalMeta}</span>
          </div>
          <span className="text-[10px] text-cyan-300">{state.progress.totalPrevalidated} pre-validada(s)</span>
        </div>
        <div className="p-4 rounded-xl bg-[#101319] border border-blue-500/20 space-y-1">
          <span className="text-[10px] text-blue-300 uppercase block">Facturas (FV · {form.prefijo})</span>
          <div className="text-xl font-black text-blue-300">
            {state.progress.fv.accepted} <span className="text-xs text-slate-400">/ {state.progress.fv.meta}</span>
          </div>
          <span className="text-[10px] text-slate-400">{state.progress.fv.prepared} preparada(s)</span>
        </div>
        <div className="p-4 rounded-xl bg-[#101319] border border-purple-500/20 space-y-1">
          <span className="text-[10px] text-purple-300 uppercase block">Notas Crédito (NC)</span>
          <div className="text-xl font-black text-purple-300">
            {state.progress.nc.accepted} <span className="text-xs text-slate-400">/ {state.progress.nc.meta}</span>
          </div>
          <span className="text-[10px] text-slate-400">{state.progress.nc.prepared} preparada(s)</span>
        </div>
        <div className="p-4 rounded-xl bg-[#101319] border border-amber-500/20 space-y-1">
          <span className="text-[10px] text-amber-300 uppercase block">Notas Débito (ND)</span>
          <div className="text-xl font-black text-amber-300">
            {state.progress.nd.accepted} <span className="text-xs text-slate-400">/ {state.progress.nd.meta}</span>
          </div>
          <span className="text-[10px] text-slate-400">{state.progress.nd.prepared} preparada(s)</span>
        </div>
      </div>

      {/* Step 1: Configuration & UUID / Cert Readiness Checklist */}
      <form
        onSubmit={handleSaveConfig}
        className="rounded-2xl bg-[#101319] border border-white/10 p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
          <div>
            <h4 className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider">
              Paso 1 · Datos Exactos del Portal DIAN Habilitación
            </h4>
            <p className="text-[11px] text-slate-400">
              Pega el Software ID (36 caracteres), TestSetId y PIN tal como aparecen en tu perfil DIAN para evitar rechazos.
            </p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-mono font-bold text-xs flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Guardando...' : 'Guardar Configuración'}
          </button>
        </div>

        {/* Config checks strip */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] font-mono">
          {state.configChecks.map((chk) => (
            <div
              key={chk.code}
              className={`p-2.5 rounded-xl border flex items-start gap-2 ${
                chk.passed
                  ? 'bg-emerald-950/25 border-emerald-500/25 text-emerald-200'
                  : 'bg-amber-950/25 border-amber-500/35 text-amber-200'
              }`}
            >
              {chk.passed ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <div className="font-bold">{chk.label}</div>
                <div className="text-[10px] opacity-85 break-all">{chk.detail}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs font-mono">
          <div>
            <label className="text-[10px] text-slate-400 uppercase block mb-1">
              Software ID (UUID 36 chars)
            </label>
            <input
              type="text"
              value={form.software_id}
              onChange={(e) => setForm({ ...form, software_id: e.target.value })}
              placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
              className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-cyan-300 focus:outline-none focus:border-cyan-500/50"
            />
          </div>

          <div>
            <label className="text-[10px] text-slate-400 uppercase block mb-1">
              TestSetId (Portal DIAN)
            </label>
            <input
              type="text"
              value={form.test_set_id}
              onChange={(e) => setForm({ ...form, test_set_id: e.target.value })}
              placeholder="Pega el TestSetId de 36 chars"
              className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-emerald-300 focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          <div>
            <label className="text-[10px] text-slate-400 uppercase block mb-1">
              PIN del Software (solo dígitos)
            </label>
            <input
              type="text"
              value={form.software_pin}
              onChange={(e) => setForm({ ...form, software_pin: e.target.value })}
              placeholder="Ej. 16061"
              className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-purple-300 focus:outline-none focus:border-purple-500/50"
            />
          </div>

          <div className="lg:col-span-2">
            <label className="text-[10px] text-slate-400 uppercase block mb-1">
              Clave Técnica de Pruebas (Anexo Técnico DIAN)
            </label>
            <input
              type="text"
              value={form.clave_tecnica}
              onChange={(e) => setForm({ ...form, clave_tecnica: e.target.value })}
              className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-amber-300 focus:outline-none focus:border-amber-500/50"
            />
          </div>

          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="text-[10px] text-slate-400 uppercase block mb-1">Meta FV</label>
              <input
                type="number"
                min={1}
                max={100}
                value={form.meta_fv}
                onChange={(e) => setForm({ ...form, meta_fv: Number(e.target.value) })}
                className="w-full px-2.5 py-2 rounded-xl bg-black/50 border border-white/10 text-white"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 uppercase block mb-1">Meta NC</label>
              <input
                type="number"
                min={0}
                max={50}
                value={form.meta_nc}
                onChange={(e) => setForm({ ...form, meta_nc: Number(e.target.value) })}
                className="w-full px-2.5 py-2 rounded-xl bg-black/50 border border-white/10 text-white"
              />
            </div>
            <div>
              <label className="text-[10px] text-slate-400 uppercase block mb-1">Meta ND</label>
              <input
                type="number"
                min={0}
                max={50}
                value={form.meta_nd}
                onChange={(e) => setForm({ ...form, meta_nd: Number(e.target.value) })}
                className="w-full px-2.5 py-2 rounded-xl bg-black/50 border border-white/10 text-white"
              />
            </div>
          </div>

          <div className="lg:col-span-3 flex flex-wrap items-center gap-4 pt-2 border-t border-white/5">
            <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
              <input
                type="checkbox"
                checked={form.cert_ready}
                onChange={(e) => setForm({ ...form, cert_ready: e.target.checked })}
                className="rounded border-white/20"
              />
              Confirmo que cuento con Certificado Digital (.p12 / .pfx) para firmar los XML (nunca se sube la llave privada aquí).
            </label>
            <input
              type="text"
              value={form.cert_issuer}
              onChange={(e) => setForm({ ...form, cert_issuer: e.target.value })}
              placeholder="Emisor (ej. GSE / Andes SCD / Certicámara)"
              className="px-3 py-1.5 rounded-lg bg-black/50 border border-white/10 text-[11px] text-slate-200 min-w-[240px]"
            />
          </div>
        </div>
      </form>

      {/* Step 2: Controlled One-by-One Test Queue */}
      <div className="rounded-2xl bg-[#101319] border border-white/10 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <h4 className="text-xs font-mono font-bold text-emerald-300 uppercase tracking-wider">
              Paso 2 · Cola Controlada (Un documento a la vez)
            </h4>
            <p className="text-[11px] text-slate-400">
              No se permite preparar el siguiente documento si el anterior tiene errores de pre-validación o rechazo DIAN.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {(['FV', 'NC', 'ND'] as const).map((t) => (
              <button
                key={t}
                type="button"
                disabled={Boolean(stagingType) || paused}
                onClick={() => handleStageNext(t)}
                className="px-3 py-2 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 font-mono text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
              >
                <Plus className="w-3.5 h-3.5" />
                {stagingType === t ? 'Preparando...' : `+1 ${t}`}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {state.documents.map((doc) => {
            const expanded = expandedDocId === doc.id;
            return (
              <div
                key={doc.id}
                className="rounded-xl bg-black/40 border border-white/10 p-4 space-y-3 font-mono text-xs"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-white font-black text-sm">
                        #{doc.seq_number} · {doc.document_number}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] text-slate-300">
                        {doc.doc_type}
                      </span>
                      <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${statusBadge(doc.status)}`}>
                        {doc.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-sans">
                      {doc.description} · {doc.issue_date} {doc.issue_time_co} · Subtotal ${doc.line_extension_amount.toLocaleString('es-CO')} + IVA ${doc.iva_amount.toLocaleString('es-CO')} = <strong className="text-white">${doc.payable_amount.toLocaleString('es-CO')} COP</strong>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={busyDocId === doc.id}
                      onClick={() => handlePreflight(doc.id)}
                      className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-[11px] font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      <FileCheck2 className="w-3.5 h-3.5" />
                      {busyDocId === doc.id ? 'Validando...' : 'Pre-Validar Local'}
                    </button>

                    {doc.cufe_or_cude && (
                      <a
                        href={`/api/compliance/dian-habilitacion/documents/${doc.id}/xml`}
                        className="px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-300 text-[11px] font-bold flex items-center gap-1.5"
                      >
                        <Download className="w-3.5 h-3.5" /> XML UBL 2.1
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        setPortalFormDocId(portalFormDocId === doc.id ? null : doc.id);
                        setPortalForm({
                          outcome: 'ACEPTADO_DIAN',
                          dianZipKey: doc.dian_zip_key || '',
                          dianStatusCode: doc.dian_status_code || '00',
                          dianResponseMessage: doc.dian_response_message || '',
                        });
                      }}
                      className="px-3 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-amber-300 text-[11px] font-bold cursor-pointer"
                    >
                      Resultado Portal DIAN
                    </button>

                    <button
                      type="button"
                      onClick={() => setExpandedDocId(expanded ? null : doc.id)}
                      className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-slate-300 text-[11px] cursor-pointer"
                    >
                      {expanded ? 'Ocultar' : 'Detalle'}
                    </button>
                  </div>
                </div>

                {doc.cufe_or_cude && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[10px]">
                    <div className="p-2 rounded-lg bg-black/50 border border-white/5 flex items-center justify-between gap-2">
                      <span className="text-slate-400 truncate">
                        <strong className="text-emerald-400">{doc.doc_type === 'FV' ? 'CUFE' : 'CUDE'} SHA-384:</strong>{' '}
                        {doc.cufe_or_cude}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(doc.cufe_or_cude!, `cufe_${doc.id}`)}
                        className="text-slate-400 hover:text-white shrink-0"
                      >
                        {copiedKey === `cufe_${doc.id}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                    <div className="p-2 rounded-lg bg-black/50 border border-white/5 flex items-center justify-between gap-2">
                      <span className="text-slate-400 truncate">
                        <strong className="text-cyan-400">SoftwareSecurityCode:</strong> {doc.software_security_code}
                      </span>
                      {doc.software_security_code && (
                        <button
                          type="button"
                          onClick={() => handleCopy(doc.software_security_code!, `ssc_${doc.id}`)}
                          className="text-slate-400 hover:text-white shrink-0"
                        >
                          {copiedKey === `ssc_${doc.id}` ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      )}
                    </div>
                  </div>
                )}

                {portalFormDocId === doc.id && (
                  <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/30 space-y-3">
                    <div className="text-[11px] font-bold text-amber-300">
                      Registrar respuesta real obtenida del portal DIAN (vpfe-hab.dian.gov.co):
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-2 text-[11px]">
                      <select
                        value={portalForm.outcome}
                        onChange={(e) => setPortalForm({ ...portalForm, outcome: e.target.value as any })}
                        className="px-2.5 py-2 rounded-lg bg-black/60 border border-white/10 text-white"
                      >
                        <option value="ENVIADO_PORTAL_DIAN">ENVIADO (esperando DIAN)</option>
                        <option value="ACEPTADO_DIAN">ACEPTADO_DIAN (00)</option>
                        <option value="RECHAZADO_DIAN">RECHAZADO_DIAN (Activa freno)</option>
                      </select>
                      <input
                        type="text"
                        value={portalForm.dianZipKey}
                        onChange={(e) => setPortalForm({ ...portalForm, dianZipKey: e.target.value })}
                        placeholder="ZipKey / TrackId"
                        className="px-2.5 py-2 rounded-lg bg-black/60 border border-white/10 text-white"
                      />
                      <input
                        type="text"
                        value={portalForm.dianStatusCode}
                        onChange={(e) => setPortalForm({ ...portalForm, dianStatusCode: e.target.value })}
                        placeholder="StatusCode (ej. 00 / 99)"
                        className="px-2.5 py-2 rounded-lg bg-black/60 border border-white/10 text-white"
                      />
                      <input
                        type="text"
                        value={portalForm.dianResponseMessage}
                        onChange={(e) => setPortalForm({ ...portalForm, dianResponseMessage: e.target.value })}
                        placeholder="Mensaje o código regla DIAN"
                        className="px-2.5 py-2 rounded-lg bg-black/60 border border-white/10 text-white"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setPortalFormDocId(null)}
                        className="px-3 py-1.5 rounded-lg bg-white/5 text-slate-300 text-[11px] cursor-pointer"
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        disabled={busyDocId === doc.id}
                        onClick={() => handleSavePortalResult(doc.id)}
                        className="px-3.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-[11px] cursor-pointer"
                      >
                        Guardar Resultado en Ledger
                      </button>
                    </div>
                  </div>
                )}

                {expanded && doc.preflightChecks?.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 pt-2 border-t border-white/10">
                    {doc.preflightChecks.map((c) => (
                      <div
                        key={c.code}
                        className={`p-2 rounded-lg border flex items-start gap-2 text-[10.5px] ${
                          c.passed
                            ? 'bg-emerald-950/20 border-emerald-500/20 text-emerald-200'
                            : c.blocking
                            ? 'bg-rose-950/25 border-rose-500/35 text-rose-200'
                            : 'bg-amber-950/20 border-amber-500/25 text-amber-200'
                        }`}
                      >
                        {c.passed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        ) : c.blocking ? (
                          <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        )}
                        <div className="min-w-0">
                          <div className="font-bold">{c.label}</div>
                          <div className="text-[10px] opacity-85 break-words">{c.detail}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Step 3: Event Audit Log */}
      <div className="rounded-2xl bg-[#101319] border border-white/10 p-5 space-y-3">
        <h4 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
          <Clock className="w-4 h-4 text-cyan-400" /> Bitácora Paso a Paso de Habilitación DIAN
        </h4>
        <div className="space-y-1.5 max-h-60 overflow-y-auto pr-1 text-[11px] font-mono">
          {state.events.map((ev) => (
            <div
              key={ev.id}
              className="p-2.5 rounded-lg bg-black/40 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="space-y-0.5 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`font-bold ${
                      ev.severity === 'ERROR'
                        ? 'text-rose-400'
                        : ev.severity === 'SUCCESS'
                        ? 'text-emerald-400'
                        : ev.severity === 'WARNING'
                        ? 'text-amber-400'
                        : 'text-cyan-400'
                    }`}
                  >
                    {ev.action}
                  </span>
                  {ev.document_number && (
                    <span className="text-slate-400">· {ev.document_number}</span>
                  )}
                </div>
                <p className="text-slate-300 font-sans text-[11px]">{ev.message}</p>
              </div>
              <span className="text-[10px] text-slate-500 shrink-0">
                {new Date(ev.created_at).toLocaleString('es-CO')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
