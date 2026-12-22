import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  Link2,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Wrench,
} from 'lucide-react';

type IntegrationTruthStatus =
  | 'REAL_VERIFICADO'
  | 'REAL_LOCAL_PENDIENTE_EXTERNO'
  | 'SIMULADO_SIN_LLAVES'
  | 'PENDIENTE_CONFIGURAR';

interface AuditItem {
  id: string;
  area: string;
  name: string;
  status: IntegrationTruthStatus;
  statusLabel: string;
  detail: string;
  nextAction: string;
  metrics?: Record<string, string | number | boolean | null>;
}

interface GitBookConfig {
  project_name: string;
  space_url: string;
  space_id: string;
  github_repo_link: string;
  status: string;
  notes: string;
  updated_at: string;
}

interface AuditPayload {
  checkedAt: string;
  counts: {
    real: number;
    localOrPendingExternal: number;
    simulated: number;
    unconfigured: number;
  };
  items: AuditItem[];
  gitbook: GitBookConfig;
  honestSummary: string;
}

const BADGE_STYLE: Record<IntegrationTruthStatus, string> = {
  REAL_VERIFICADO: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
  REAL_LOCAL_PENDIENTE_EXTERNO: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
  SIMULADO_SIN_LLAVES: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
  PENDIENTE_CONFIGURAR: 'bg-slate-500/15 text-slate-300 border-slate-500/30',
};

export const RealIntegrationsAuditPanel: React.FC<{
  onNotify?: (msg: string, type?: 'success' | 'error' | 'info') => void;
}> = ({ onNotify }) => {
  const [data, setData] = useState<AuditPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [projectName, setProjectName] = useState('');
  const [spaceUrl, setSpaceUrl] = useState('');
  const [spaceId, setSpaceId] = useState('');
  const [repoLink, setRepoLink] = useState('');
  const [notes, setNotes] = useState('');

  const notify = (msg: string, type: 'success' | 'error' | 'info' = 'info') => {
    if (onNotify) onNotify(msg, type);
  };

  const syncForm = (gb: GitBookConfig) => {
    setProjectName(gb.project_name || '');
    setSpaceUrl(gb.space_url || '');
    setSpaceId(gb.space_id || '');
    setRepoLink(gb.github_repo_link || '');
    setNotes(gb.notes || '');
  };

  const fetchAudit = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/compliance/reality-audit');
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'No se pudo ejecutar la auditoría en vivo.');
      }
      setData(json);
      syncForm(json.gitbook);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAudit();
  }, []);

  const handleSaveGitBook = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/compliance/gitbook-config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project_name: projectName,
          space_url: spaceUrl,
          space_id: spaceId,
          github_repo_link: repoLink,
          notes,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'No se pudo guardar la configuración de GitBook.');
      }
      setData(json);
      syncForm(json.gitbook);
      notify('Espacio GitBook vinculado y registrado en el libro mayor.', 'success');
    } catch (err: any) {
      setError(err.message);
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="p-8 bg-black/40 border border-white/10 rounded-2xl text-center text-gray-400 text-sm">
        Verificando en vivo Solana, DIAN, ANM, QR/Bridge y GitBook...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-6 bg-rose-950/30 border border-rose-500/30 rounded-2xl text-rose-300 text-sm">
        {error || 'No hay datos de auditoría disponibles.'}
      </div>
    );
  }

  const safeHref =
    data.gitbook.space_url && data.gitbook.space_url.startsWith('https://')
      ? data.gitbook.space_url
      : null;

  return (
    <div className="space-y-6">
      {/* Summary Banner */}
      <div className="bg-gradient-to-br from-[#0e1520] via-[#111827] to-[#0b0f14] border border-emerald-500/30 rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 text-emerald-400 font-mono text-[11px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              Auditoría Real vs Simulado — Lumina · Solana · DIAN · ANM · GitBook
            </div>
            <h3 className="text-xl font-bold text-white">Estado Real de Conexiones</h3>
            <p className="text-xs text-gray-300 leading-relaxed max-w-3xl">{data.honestSummary}</p>
          </div>
          <button
            onClick={fetchAudit}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/10 text-xs font-semibold text-white transition cursor-pointer shrink-0 self-start"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            Re-verificar en vivo
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-1">
          <div className="bg-black/40 border border-emerald-500/20 rounded-xl p-3">
            <div className="text-[11px] text-gray-400 font-mono">Reales / Verificados</div>
            <div className="text-2xl font-bold text-emerald-400 font-mono">{data.counts.real}</div>
          </div>
          <div className="bg-black/40 border border-cyan-500/20 rounded-xl p-3">
            <div className="text-[11px] text-gray-400 font-mono">Real Local · Falta Portal</div>
            <div className="text-2xl font-bold text-cyan-300 font-mono">{data.counts.localOrPendingExternal}</div>
          </div>
          <div className="bg-black/40 border border-amber-500/20 rounded-xl p-3">
            <div className="text-[11px] text-gray-400 font-mono">Simulado Seguro (sin llaves)</div>
            <div className="text-2xl font-bold text-amber-300 font-mono">{data.counts.simulated}</div>
          </div>
          <div className="bg-black/40 border border-white/10 rounded-xl p-3">
            <div className="text-[11px] text-gray-400 font-mono">Pendiente Vincular</div>
            <div className="text-2xl font-bold text-slate-300 font-mono">{data.counts.unconfigured}</div>
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 bg-rose-950/40 border border-rose-500/40 rounded-xl p-3 text-xs text-rose-200">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Audit Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {data.items.map((item) => (
          <div
            key={item.id}
            className="bg-[#0d1117] border border-white/10 rounded-2xl p-4 space-y-2.5 flex flex-col justify-between"
          >
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-gray-400 font-bold">
                  {item.area}
                </span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${BADGE_STYLE[item.status]}`}>
                  {item.statusLabel}
                </span>
              </div>
              <div className="flex items-start gap-2">
                {item.status === 'REAL_VERIFICADO' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : item.status === 'SIMULADO_SIN_LLAVES' ? (
                  <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                ) : (
                  <Wrench className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                )}
                <h4 className="text-sm font-bold text-white leading-snug">{item.name}</h4>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed">{item.detail}</p>
            </div>
            <div className="text-[11px] text-gray-400 border-t border-white/5 pt-2">
              <strong className="text-gray-200">Siguiente paso:</strong> {item.nextAction}
            </div>
          </div>
        ))}
      </div>

      {/* GitBook Connector Form */}
      <form
        onSubmit={handleSaveGitBook}
        className="bg-[#0d1117] border border-cyan-500/30 rounded-2xl p-5 space-y-4"
      >
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-cyan-400" />
            <h4 className="text-sm font-bold text-white uppercase font-mono">
              Conector Real GitBook (Documentación del Proyecto)
            </h4>
          </div>
          {safeHref && (
            <a
              href={safeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-xs text-cyan-300 hover:text-cyan-200 font-semibold"
            >
              Abrir GitBook <ExternalLink className="w-3.5 h-3.5" />
            </a>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <label className="space-y-1 text-xs">
            <span className="text-gray-400 block">Nombre del Proyecto en GitBook</span>
            <input
              type="text"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-xs text-white"
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-gray-400 block">URL Pública GitBook (https://...)</span>
            <input
              type="url"
              value={spaceUrl}
              onChange={(e) => setSpaceUrl(e.target.value)}
              placeholder="https://tu-espacio.gitbook.io/lumina-docs"
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-xs text-white font-mono placeholder-gray-600"
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-gray-400 block">Space ID (opcional)</span>
            <input
              type="text"
              value={spaceId}
              onChange={(e) => setSpaceId(e.target.value)}
              placeholder="Ej. abc123XYZ..."
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-xs text-white font-mono placeholder-gray-600"
            />
          </label>
          <label className="space-y-1 text-xs">
            <span className="text-gray-400 block">Repositorio GitHub Sincronizado</span>
            <input
              type="text"
              value={repoLink}
              onChange={(e) => setRepoLink(e.target.value)}
              className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-xs text-white font-mono"
            />
          </label>
        </div>

        <label className="space-y-1 text-xs block">
          <span className="text-gray-400 block">Notas (arquitectura Solana / DIAN / GitBook)</span>
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full bg-black border border-white/15 rounded-lg px-3 py-2 text-xs text-white"
          />
        </label>

        <button
          type="submit"
          disabled={saving}
          className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-bold transition cursor-pointer"
        >
          <Link2 className="w-3.5 h-3.5" />
          {saving ? 'Guardando...' : 'Guardar Vínculo GitBook'}
        </button>
      </form>
    </div>
  );
};
