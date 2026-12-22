import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  FileText,
  Lock,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  Plus,
} from 'lucide-react';

type AnmAccountStatus =
  | 'ACTIVO_PENDIENTE_VERIFICACION'
  | 'VERIFICADO_ACTIVO'
  | 'EN_SUBSANACION'
  | 'BLOQUEADO';

type AnmRucomStatus = 'PENDIENTE_INSCRIPCION' | 'EN_TRAMITE' | 'ACTIVO' | 'NO_APLICA';

interface AnmProfile {
  id: string;
  event_id: string;
  client_id: string;
  client_name: string;
  sovereign_nit: string;
  sovereign_dv: string;
  sovereign_cc: string;
  matricula_mercantil: string;
  contact_email: string;
  source_email: string;
  support_phone: string;
  postal_code: string;
  registered_at_co: string;
  account_status: AnmAccountStatus;
  account_status_label: string;
  email_activated_confirmed: number;
  password_changed_confirmed: number;
  rut_linked_confirmed: number;
  rucom_status: AnmRucomStatus;
  radicado_numero: string;
  notes: string;
  updated_at: string;
}

interface AnmChecklistItem {
  code: string;
  label: string;
  completed: boolean;
  detail: string;
}

interface AnmEventItem {
  id: string;
  action: string;
  severity: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  message: string;
  actor_email: string;
  created_at: string;
}

interface AnmStatusPayload {
  profile: AnmProfile;
  checklist: AnmChecklistItem[];
  progress: {
    completedSteps: number;
    totalSteps: number;
    completionPct: number;
  };
  nextRecommendedStep: string;
  securityNotice: string;
  events: AnmEventItem[];
  honestScopeNote: string;
}

export const AnmAnnaMineriaPanel: React.FC<{
  onNotify?: (msg: string, type?: 'success' | 'error' | 'info') => void;
}> = ({ onNotify }) => {
  const [data, setData] = useState<AnmStatusPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [accountStatus, setAccountStatus] = useState<AnmAccountStatus>('ACTIVO_PENDIENTE_VERIFICACION');
  const [rucomStatus, setRucomStatus] = useState<AnmRucomStatus>('PENDIENTE_INSCRIPCION');
  const [emailActivated, setEmailActivated] = useState(false);
  const [passwordChanged, setPasswordChanged] = useState(false);
  const [rutLinked, setRutLinked] = useState(false);
  const [radicado, setRadicado] = useState('');
  const [notes, setNotes] = useState('');

  const [newEventMsg, setNewEventMsg] = useState('');
  const [newEventRadicado, setNewEventRadicado] = useState('');
  const [newEventSeverity, setNewEventSeverity] = useState<'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR'>('INFO');

  const notify = (msg: string, type: 'success' | 'error' | 'info' = 'info') => {
    if (onNotify) onNotify(msg, type);
  };

  const syncForm = (profile: AnmProfile) => {
    setAccountStatus(profile.account_status);
    setRucomStatus(profile.rucom_status);
    setEmailActivated(Boolean(profile.email_activated_confirmed));
    setPasswordChanged(Boolean(profile.password_changed_confirmed));
    setRutLinked(Boolean(profile.rut_linked_confirmed));
    setRadicado(profile.radicado_numero || '');
    setNotes(profile.notes || '');
  };

  const fetchStatus = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/compliance/anm/status');
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'No se pudo cargar el estado de AnnA Minería.');
      }
      setData(json);
      syncForm(json.profile);
    } catch (err: any) {
      setError(err.message || 'Error cargando registro ANM.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/compliance/anm/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          account_status: accountStatus,
          rucom_status: rucomStatus,
          email_activated_confirmed: emailActivated,
          password_changed_confirmed: passwordChanged,
          rut_linked_confirmed: rutLinked,
          radicado_numero: radicado,
          notes,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'No se pudo guardar la actualización.');
      }
      setData(json);
      syncForm(json.profile);
      notify('Estado de AnnA Minería guardado y sellado en el libro mayor.', 'success');
    } catch (err: any) {
      setError(err.message);
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventMsg.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/compliance/anm/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: newEventMsg.trim(),
          radicado: newEventRadicado.trim(),
          severity: newEventSeverity,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'No se pudo registrar el hito ANM.');
      }
      setData(json);
      setNewEventMsg('');
      setNewEventRadicado('');
      notify('Novedad ANM registrada en la bitácora.', 'success');
    } catch (err: any) {
      setError(err.message);
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const copyText = (value: string, label: string) => {
    navigator.clipboard?.writeText(value);
    notify(`${label} copiado: ${value}`, 'info');
  };

  if (loading && !data) {
    return (
      <div className="p-8 bg-black/40 border border-white/10 rounded-2xl text-center text-gray-400 text-sm">
        Cargando registro oficial AnnA Minería (ANM)...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-6 bg-rose-950/30 border border-rose-500/30 rounded-2xl text-rose-300 text-sm">
        {error || 'No hay datos disponibles de ANM.'}
      </div>
    );
  }

  const { profile, checklist, progress, nextRecommendedStep, securityNotice, events, honestScopeNote } = data;
  const statusBadgeClass =
    profile.account_status === 'VERIFICADO_ACTIVO'
      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
      : profile.account_status === 'BLOQUEADO'
      ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
      : 'bg-amber-500/15 text-amber-300 border-amber-500/30';

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-br from-[#0e1520] via-[#111827] to-[#0b0f14] border border-amber-500/30 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-amber-300 font-bold">
                Agencia Nacional de Minería · Sistema AnnA Minería
              </span>
              <span className={`px-2.5 py-0.5 text-[11px] font-semibold rounded-full border ${statusBadgeClass}`}>
                {profile.account_status_label}
              </span>
            </div>
            <h3 className="text-xl font-bold text-white">
              Usuario Oficial {profile.client_id} — {profile.client_name}
            </h3>
            <p className="text-xs text-gray-300 leading-relaxed max-w-3xl">
              {nextRecommendedStep}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <div className="text-right">
              <div className="text-[11px] text-gray-400 font-mono">Avance Etapa ANM</div>
              <div className="text-2xl font-bold text-emerald-400 font-mono">{progress.completionPct}%</div>
              <div className="text-[11px] text-gray-500">
                {progress.completedSteps}/{progress.totalSteps} controles
              </div>
            </div>
            <button
              onClick={fetchStatus}
              disabled={loading}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-200 transition cursor-pointer"
              title="Actualizar estado ANM"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Security Notice (Zero Password Storage) */}
        <div className="flex items-start gap-2.5 bg-amber-950/30 border border-amber-500/30 rounded-xl p-3 text-xs text-amber-100">
          <Lock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>{securityNotice}</span>
        </div>

        {error && (
          <div className="flex items-start gap-2 bg-rose-950/40 border border-rose-500/40 rounded-xl p-3 text-xs text-rose-200">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Official Credentials Metadata Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-[#0d1117] border border-white/10 rounded-xl p-4 space-y-1">
          <div className="text-[11px] text-gray-400 font-mono uppercase">Número de Usuario (Client ID)</div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xl font-bold font-mono text-white">{profile.client_id}</span>
            <button
              onClick={() => copyText(profile.client_id, 'Client ID ANM')}
              className="text-gray-400 hover:text-white p-1 rounded cursor-pointer"
              title="Copiar Client ID"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="text-[11px] text-emerald-400">Registrado oficialmente</div>
        </div>

        <div className="bg-[#0d1117] border border-white/10 rounded-xl p-4 space-y-1">
          <div className="text-[11px] text-gray-400 font-mono uppercase">Número de Evento (Event ID)</div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xl font-bold font-mono text-cyan-300">{profile.event_id}</span>
            <button
              onClick={() => copyText(profile.event_id, 'Event ID ANM')}
              className="text-gray-400 hover:text-white p-1 rounded cursor-pointer"
              title="Copiar Event ID"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="text-[11px] text-gray-400 font-mono">{profile.registered_at_co}</div>
        </div>

        <div className="bg-[#0d1117] border border-white/10 rounded-xl p-4 space-y-1">
          <div className="text-[11px] text-gray-400 font-mono uppercase">Titular Vinculada (DIAN / RUT)</div>
          <div className="text-sm font-bold text-white truncate">{profile.client_name}</div>
          <div className="text-[11px] text-gray-300 font-mono">
            NIT {profile.sovereign_nit}-{profile.sovereign_dv} · CC {profile.sovereign_cc}
          </div>
          <div className="text-[11px] text-gray-400">Matrícula {profile.matricula_mercantil}</div>
        </div>

        <div className="bg-[#0d1117] border border-white/10 rounded-xl p-4 space-y-1.5">
          <div className="text-[11px] text-gray-400 font-mono uppercase">Canales Oficiales ANM</div>
          <div className="flex items-center gap-1.5 text-xs text-gray-200 truncate">
            <Mail className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate">{profile.source_email}</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-200">
            <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            <span>{profile.support_phone} · C.P. {profile.postal_code}</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] text-amber-300 font-semibold">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span>Clave temporal no almacenada</span>
          </div>
        </div>
      </div>

      {/* Checklist + Update Form */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <ClipboardCheck className="w-4 h-4 text-emerald-400" />
            <h4 className="text-sm font-bold text-white uppercase tracking-wide font-mono">
              Lista de Activación Paso a Paso
            </h4>
          </div>

          <div className="space-y-3">
            {checklist.map((item) => (
              <div
                key={item.code}
                className={`p-3 rounded-xl border ${
                  item.completed
                    ? 'bg-emerald-950/20 border-emerald-500/30'
                    : 'bg-black/40 border-white/10'
                } flex items-start gap-3`}
              >
                {item.completed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : (
                  <Clock className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                )}
                <div className="space-y-0.5">
                  <div className={`text-xs font-semibold ${item.completed ? 'text-emerald-200' : 'text-white'}`}>
                    {item.label}
                  </div>
                  <div className="text-[11px] text-gray-400 leading-relaxed">{item.detail}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <form
          onSubmit={handleSaveProfile}
          className="bg-[#0d1117] border border-white/10 rounded-2xl p-5 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <h4 className="text-sm font-bold text-white uppercase tracking-wide font-mono">
              Actualizar Estado Verificado (Sin Claves)
            </h4>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="space-y-1 text-xs">
              <span className="text-gray-400 block">Estado en Portal ANM</span>
              <select
                value={accountStatus}
                onChange={(e) => setAccountStatus(e.target.value as AnmAccountStatus)}
                className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-xs text-white"
              >
                <option value="ACTIVO_PENDIENTE_VERIFICACION">Activo / pendiente de verificación</option>
                <option value="VERIFICADO_ACTIVO">Verificado y activo</option>
                <option value="EN_SUBSANACION">En subsanación / revisión</option>
                <option value="BLOQUEADO">Bloqueado / requiere soporte</option>
              </select>
            </label>

            <label className="space-y-1 text-xs">
              <span className="text-gray-400 block">Estado RUCOM</span>
              <select
                value={rucomStatus}
                onChange={(e) => setRucomStatus(e.target.value as AnmRucomStatus)}
                className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-xs text-white"
              >
                <option value="PENDIENTE_INSCRIPCION">Pendiente de inscripción</option>
                <option value="EN_TRAMITE">En trámite</option>
                <option value="ACTIVO">Activo</option>
                <option value="NO_APLICA">No aplica aún</option>
              </select>
            </label>
          </div>

          <label className="space-y-1 text-xs block">
            <span className="text-gray-400 block">Radicado o Número de Expediente ANM (opcional)</span>
            <input
              type="text"
              value={radicado}
              onChange={(e) => setRadicado(e.target.value)}
              placeholder="Ej. 2026-ANM-001234"
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-xs text-white font-mono placeholder-gray-600"
            />
          </label>

          <div className="space-y-2 pt-1">
            <label className="flex items-center gap-2.5 text-xs text-gray-200 cursor-pointer">
              <input
                type="checkbox"
                checked={emailActivated}
                onChange={(e) => setEmailActivated(e.target.checked)}
                className="rounded border-white/20 bg-black text-emerald-500"
              />
              <span>Confirmé el enlace "Activación del registro de usuario" en mi correo ANM.</span>
            </label>
            <label className="flex items-center gap-2.5 text-xs text-gray-200 cursor-pointer">
              <input
                type="checkbox"
                checked={passwordChanged}
                onChange={(e) => setPasswordChanged(e.target.checked)}
                className="rounded border-white/20 bg-black text-emerald-500"
              />
              <span>Ya cambié la contraseña temporal directamente en el portal AnnA Minería.</span>
            </label>
            <label className="flex items-center gap-2.5 text-xs text-gray-200 cursor-pointer">
              <input
                type="checkbox"
                checked={rutLinked}
                onChange={(e) => setRutLinked(e.target.checked)}
                className="rounded border-white/20 bg-black text-emerald-500"
              />
              <span>Verifiqué RUT / NIT 1042422227-1 coincidente en AnnA Minería.</span>
            </label>
          </div>

          <label className="space-y-1 text-xs block">
            <span className="text-gray-400 block">Notas operativas (no escribir contraseñas)</span>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-xs text-white placeholder-gray-600"
            />
          </label>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold transition cursor-pointer"
          >
            {saving ? 'Guardando...' : 'Guardar Avance ANM en Libro Mayor'}
          </button>
        </form>
      </div>

      {/* Event Audit Log + Add Milestone */}
      <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-5 space-y-4">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-amber-400" />
            <h4 className="text-sm font-bold text-white uppercase tracking-wide font-mono">
              Bitácora Auditada AnnA Minería ({events.length})
            </h4>
          </div>
          <span className="text-[11px] text-gray-500 font-mono">Evento {profile.event_id}</span>
        </div>

        <form onSubmit={handleAddEvent} className="grid grid-cols-1 md:grid-cols-12 gap-2.5">
          <input
            type="text"
            value={newEventMsg}
            onChange={(e) => setNewEventMsg(e.target.value)}
            placeholder="Registrar novedad verificada del portal ANM (ej. correo confirmado, radicado recibido)..."
            className="md:col-span-6 bg-black border border-white/15 rounded-lg px-3 py-2 text-xs text-white placeholder-gray-600"
          />
          <input
            type="text"
            value={newEventRadicado}
            onChange={(e) => setNewEventRadicado(e.target.value)}
            placeholder="Radicado (opcional)"
            className="md:col-span-2 bg-black border border-white/15 rounded-lg px-3 py-2 text-xs text-white font-mono placeholder-gray-600"
          />
          <select
            value={newEventSeverity}
            onChange={(e) => setNewEventSeverity(e.target.value as 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR')}
            className="md:col-span-2 bg-black border border-white/15 rounded-lg px-3 py-2 text-xs text-white"
          >
            <option value="INFO">Info</option>
            <option value="SUCCESS">Aprobado</option>
            <option value="WARNING">Atención</option>
            <option value="ERROR">Bloqueo</option>
          </select>
          <button
            type="submit"
            disabled={saving || !newEventMsg.trim()}
            className="md:col-span-2 flex items-center justify-center gap-1.5 bg-white/10 hover:bg-white/20 disabled:opacity-40 text-white rounded-lg px-3 py-2 text-xs font-semibold transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Registrar
          </button>
        </form>

        <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
          {events.map((evt) => (
            <div
              key={evt.id}
              className="p-3 rounded-xl bg-black/40 border border-white/5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono text-[10px] font-bold uppercase ${
                      evt.severity === 'SUCCESS'
                        ? 'text-emerald-400'
                        : evt.severity === 'ERROR'
                        ? 'text-rose-400'
                        : evt.severity === 'WARNING'
                        ? 'text-amber-400'
                        : 'text-cyan-400'
                    }`}
                  >
                    {evt.action}
                  </span>
                </div>
                <div className="text-gray-200">{evt.message}</div>
              </div>
              <div className="text-[10px] text-gray-500 font-mono shrink-0">
                {new Date(evt.created_at).toLocaleString('es-CO')}
              </div>
            </div>
          ))}
        </div>

        <p className="text-[11px] text-gray-500 border-t border-white/5 pt-3">
          {honestScopeNote}
        </p>
      </div>
    </div>
  );
};
