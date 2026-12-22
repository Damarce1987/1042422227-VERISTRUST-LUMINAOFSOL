import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  FileCode2,
  FileJson,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';

interface CurrencyTotals {
  invoicesTotal: number;
  ivaTotal: number;
  retefuenteTotal: number;
  reteicaTotal: number;
  taxesTotal: number;
  accountingIncome: number;
  accountingExpense: number;
}

interface PreviewPayload {
  schemaVersion: string;
  standard: string;
  exportedAt: string;
  exporter: {
    razonSocial: string;
    nit: string;
    dv: string;
    softwareId: string;
    ambiente: string;
  };
  filters: {
    scope: 'verified' | 'all';
    from: string | null;
    to: string | null;
  };
  summary: {
    totalEntries: number;
    invoicesCount: number;
    taxObligationsCount: number;
    accountingEntriesCount: number;
    testSetDocumentsCount: number;
    totalsByCurrency: Record<string, CurrencyTotals>;
  };
  integrity: {
    algorithm: string;
    payloadSha256: string;
    ledgerChainLatestHash: string | null;
    signatureStatus: string;
  };
  invoices: Array<{
    invoiceNumber: string;
    provider: string;
    currency: string;
    amount: number;
    ivaAmount: number;
    status: string;
    cufe: string | null;
  }>;
  taxObligations: Array<{
    taxCode: string;
    name: string;
    currency: string;
    amountDue: number;
    status: string;
  }>;
  accountingEntries: Array<{
    id: number;
    type: string;
    concept: string;
    currency: string;
    amount: number;
    status: string;
  }>;
}

interface DianLedgerExportPanelProps {
  onInspectXml?: (xml: string) => void;
}

export const DianLedgerExportPanel: React.FC<DianLedgerExportPanelProps> = ({ onInspectXml }) => {
  const [scope, setScope] = useState<'verified' | 'all'>('verified');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [preview, setPreview] = useState<PreviewPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState<'xml' | 'json' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [rawPreview, setRawPreview] = useState<{ format: 'xml' | 'json'; text: string } | null>(null);

  const buildQuery = (extra?: Record<string, string>) => {
    const params = new URLSearchParams({ scope });
    if (fromDate) params.set('from', fromDate);
    if (toDate) params.set('to', toDate);
    if (extra) {
      for (const [k, v] of Object.entries(extra)) params.set(k, v);
    }
    return params.toString();
  };

  const fetchPreview = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/ledger/export/dian/preview?${buildQuery()}`);
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Could not load DIAN ledger export preview.');
      }
      setPreview(json);
    } catch (err: any) {
      setError(err.message || 'Error loading export preview.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPreview();
    setRawPreview(null);
  }, [scope, fromDate, toDate]);

  const handleDownload = async (format: 'xml' | 'json') => {
    setDownloading(format);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch(`/api/ledger/export/dian?${buildQuery({ format })}`);
      if (!res.ok) {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `Export failed (HTTP ${res.status}).`);
      }
      const text = await res.text();
      const disposition = res.headers.get('Content-Disposition') || '';
      const match = disposition.match(/filename="([^"]+)"/);
      const filename = match?.[1] || `DIAN_Ledger_${scope}.${format}`;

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

      const sha = res.headers.get('X-DIAN-Payload-SHA256');
      setFeedback(
        `Exportado ${filename}${sha ? ` · SHA-256: ${sha.slice(0, 16)}…` : ''} (sellado en el libro mayor).`
      );
    } catch (err: any) {
      setError(err.message || 'Export error.');
    } finally {
      setDownloading(null);
    }
  };

  const handleToggleRawPreview = async (format: 'xml' | 'json') => {
    if (rawPreview?.format === format) {
      setRawPreview(null);
      return;
    }
    setError(null);
    try {
      const res = await fetch(`/api/ledger/export/dian?${buildQuery({ format })}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      setRawPreview({ format, text });
    } catch (err: any) {
      setError(err.message || 'Failed to generate preview.');
    }
  };

  const handleInspectInValidator = async () => {
    setError(null);
    try {
      const res = await fetch(`/api/ledger/export/dian?${buildQuery({ format: 'xml' })}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      if (onInspectXml) {
        onInspectXml(text);
      } else {
        setRawPreview({ format: 'xml', text });
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load XML for validation.');
    }
  };

  const handleCopySha = () => {
    if (!preview?.integrity.payloadSha256) return;
    navigator.clipboard?.writeText(preview.integrity.payloadSha256);
    setFeedback('Hash SHA-256 copiado al portapapeles.');
  };

  return (
    <div className="space-y-5">
      {/* Header & Action Controls */}
      <div className="bg-[#0f131a] border border-cyan-500/25 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-cyan-300 font-mono text-[11px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              DIAN UBL 2.1 · Anexo Técnico 1.9
            </div>
            <h3 className="text-lg font-bold text-white">
              Exportar Libro Mayor en XML y JSON Oficial DIAN
            </h3>
            <p className="text-xs text-slate-400 max-w-2xl">
              Genera paquetes descargables con facturas validadas (CUFE/IVA/ReteFuente/ReteICA), obligaciones tributarias, asientos contables aprobados y documentos del Set de Pruebas sellados con SHA-256.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => handleDownload('xml')}
              disabled={downloading !== null || loading}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-bold transition cursor-pointer"
            >
              <FileCode2 className="w-4 h-4" />
              {downloading === 'xml' ? 'Exportando…' : 'Exportar XML DIAN'}
            </button>

            <button
              type="button"
              onClick={() => handleDownload('json')}
              disabled={downloading !== null || loading}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-bold transition cursor-pointer"
            >
              <FileJson className="w-4 h-4" />
              {downloading === 'json' ? 'Exportando…' : 'Exportar JSON DIAN'}
            </button>

            <button
              type="button"
              onClick={fetchPreview}
              disabled={loading}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 transition cursor-pointer"
              title="Actualizar conteos"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-white/10">
          <div className="space-y-1">
            <label className="text-[11px] text-slate-400 font-mono uppercase">Alcance</label>
            <div className="flex gap-1.5 bg-black/50 p-1 rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => setScope('verified')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  scope === 'verified'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Solo Verificados
              </button>
              <button
                type="button"
                onClick={() => setScope('all')}
                className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                  scope === 'all'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/35'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                Todos los Registros
              </button>
            </div>
          </div>

          <label className="space-y-1 text-xs">
            <span className="text-[11px] text-slate-400 font-mono uppercase block">Desde (opcional)</span>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => setFromDate(e.target.value)}
              className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white font-mono"
            />
          </label>

          <label className="space-y-1 text-xs">
            <span className="text-[11px] text-slate-400 font-mono uppercase block">Hasta (opcional)</span>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              className="w-full bg-black/60 border border-white/15 rounded-xl px-3 py-2 text-xs text-white font-mono"
            />
          </label>
        </div>

        {feedback && (
          <div className="flex items-center gap-2 bg-emerald-950/35 border border-emerald-500/35 rounded-xl p-3 text-xs text-emerald-200">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{feedback}</span>
          </div>
        )}

        {error && (
          <div className="flex items-center gap-2 bg-rose-950/35 border border-rose-500/35 rounded-xl p-3 text-xs text-rose-200">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Live Summary KPIs */}
      {preview && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
            <div className="bg-[#0d1117] border border-white/10 rounded-xl p-3.5">
              <div className="text-[10px] text-slate-400 font-mono uppercase">Total Registros</div>
              <div className="text-2xl font-bold text-white font-mono mt-0.5">{preview.summary.totalEntries}</div>
            </div>
            <div className="bg-[#0d1117] border border-white/10 rounded-xl p-3.5">
              <div className="text-[10px] text-slate-400 font-mono uppercase">Facturas DIAN</div>
              <div className="text-2xl font-bold text-cyan-300 font-mono mt-0.5">{preview.summary.invoicesCount}</div>
            </div>
            <div className="bg-[#0d1117] border border-white/10 rounded-xl p-3.5">
              <div className="text-[10px] text-slate-400 font-mono uppercase">Obligaciones Trib.</div>
              <div className="text-2xl font-bold text-amber-300 font-mono mt-0.5">{preview.summary.taxObligationsCount}</div>
            </div>
            <div className="bg-[#0d1117] border border-white/10 rounded-xl p-3.5">
              <div className="text-[10px] text-slate-400 font-mono uppercase">Asientos Contables</div>
              <div className="text-2xl font-bold text-emerald-300 font-mono mt-0.5">{preview.summary.accountingEntriesCount}</div>
            </div>
            <div className="bg-[#0d1117] border border-white/10 rounded-xl p-3.5">
              <div className="text-[10px] text-slate-400 font-mono uppercase">Set Pruebas DIAN</div>
              <div className="text-2xl font-bold text-slate-200 font-mono mt-0.5">{preview.summary.testSetDocumentsCount}</div>
            </div>
          </div>

          {/* Totals + Integrity Bar */}
          <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex flex-wrap gap-4 text-xs font-mono">
              {(Object.entries(preview.summary.totalsByCurrency) as Array<[string, CurrencyTotals]>).map(([curr, t]) => (
                <div key={curr} className="bg-black/40 border border-white/10 rounded-xl px-3 py-2 space-y-0.5">
                  <div className="text-[10px] text-slate-400 uppercase font-bold">{curr}</div>
                  <div className="text-white">
                    Facturas: <span className="text-cyan-300">{t.invoicesTotal.toLocaleString()}</span> · IVA:{' '}
                    <span className="text-amber-300">{t.ivaTotal.toLocaleString()}</span>
                  </div>
                  <div className="text-slate-300 text-[11px]">
                    Impuestos: {t.taxesTotal.toLocaleString()} · Ing: {t.accountingIncome.toLocaleString()} · Egr:{' '}
                    {t.accountingExpense.toLocaleString()}
                  </div>
                </div>
              ))}
              {Object.keys(preview.summary.totalsByCurrency).length === 0 && (
                <span className="text-slate-400 text-xs">
                  No hay registros en este rango/filtro. Prueba cambiar a "Todos los Registros".
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-[11px] font-mono shrink-0">
              <span className="text-slate-400">SHA-256:</span>
              <span className="text-emerald-300">{preview.integrity.payloadSha256.slice(0, 18)}…</span>
              <button
                type="button"
                onClick={handleCopySha}
                className="text-slate-400 hover:text-white p-1 cursor-pointer"
                title="Copiar SHA-256"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Preview Actions & Raw Code Viewer */}
          <div className="bg-[#0d1117] border border-white/10 rounded-2xl p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-white">
                Emisor: {preview.exporter.razonSocial} · NIT {preview.exporter.nit}-{preview.exporter.dv}
              </span>
              <div className="flex flex-wrap items-center gap-2">
                {onInspectXml && (
                  <button
                    type="button"
                    onClick={handleInspectInValidator}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-xs font-semibold text-cyan-200 cursor-pointer"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Inspeccionar Firma en Validador XML
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleToggleRawPreview('xml')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-cyan-300 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  {rawPreview?.format === 'xml' ? 'Ocultar XML' : 'Vista Previa XML'}
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleRawPreview('json')}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs text-emerald-300 cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5" />
                  {rawPreview?.format === 'json' ? 'Ocultar JSON' : 'Vista Previa JSON'}
                </button>
              </div>
            </div>

            {rawPreview && (
              <pre className="bg-black/70 border border-white/10 rounded-xl p-4 text-[11px] font-mono text-slate-200 max-h-96 overflow-auto whitespace-pre">
                {rawPreview.text}
              </pre>
            )}

            <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
              <Download className="w-3 h-3 shrink-0" />
              Los archivos exportados incluyen el hash SHA-256 de integridad y quedan marcados como pendientes de firma digital externa XAdES-EPES (.p12/.pfx) para radicación ante la DIAN.
            </p>
          </div>
        </>
      )}
    </div>
  );
};
