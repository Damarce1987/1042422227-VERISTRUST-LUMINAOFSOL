import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  FileCode2,
  FileUp,
  Lock,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  XCircle,
} from 'lucide-react';
import {
  computeBrowserSha256Hex,
  validateDianXml,
  type DianXmlCheckResult,
  type DianXmlReadiness,
} from '../lib/dianXmlValidator';

interface DianXmlValidatorPanelProps {
  initialXml?: string;
}

const READINESS_STYLES: Record<DianXmlReadiness, string> = {
  LISTO_PARA_ENVIO: 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300',
  BORRADOR_SIN_FIRMA: 'bg-amber-500/15 border-amber-500/35 text-amber-300',
  ERROR_ESTRUCTURAL: 'bg-rose-500/15 border-rose-500/35 text-rose-300',
  BLOQUEO_SEGURIDAD: 'bg-red-600/20 border-red-500/50 text-red-200',
};

const CATEGORY_LABELS: Record<DianXmlCheckResult['category'], string> = {
  SECURITY: 'Seguridad',
  STRUCTURE: 'Estructura XML',
  DIAN_UBL: 'DIAN UBL 2.1',
  SIGNATURE_XADES: 'Firma XAdES-EPES',
};

export const DianXmlValidatorPanel: React.FC<DianXmlValidatorPanelProps> = ({ initialXml = '' }) => {
  const [xmlInput, setXmlInput] = useState(initialXml);
  const [xmlSha256, setXmlSha256] = useState<string | null>(null);
  const [sourceLabel, setSourceLabel] = useState<string>(initialXml ? 'XML cargado' : 'Vacío');
  const [filterMode, setFilterMode] = useState<'ALL' | 'BLOCKING' | 'PASS'>('ALL');
  const [loadingSource, setLoadingSource] = useState<'verified' | 'all' | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (initialXml && initialXml !== xmlInput) {
      setXmlInput(initialXml);
      setSourceLabel('Exportación DIAN actual');
    }
  }, [initialXml]);

  // Real-time synchronous validation report on every keystroke/paste/upload
  const report = useMemo(() => validateDianXml(xmlInput, { xmlSha256 }), [xmlInput, xmlSha256]);

  // Async SHA-256 computation in browser SubtleCrypto (never leaves device)
  useEffect(() => {
    let active = true;
    if (!xmlInput.trim()) {
      setXmlSha256(null);
      return;
    }
    const timer = setTimeout(() => {
      computeBrowserSha256Hex(xmlInput)
        .then((hash) => {
          if (active) setXmlSha256(hash);
        })
        .catch(() => {
          if (active) setXmlSha256(null);
        });
    }, 120);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [xmlInput]);

  const handleLoadFromLedger = async (scope: 'verified' | 'all') => {
    setLoadingSource(scope);
    setError(null);
    setFeedback(null);
    try {
      const res = await fetch(`/api/ledger/export/dian?format=xml&scope=${scope}`);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || `HTTP ${res.status}`);
      }
      const text = await res.text();
      setXmlInput(text);
      setSourceLabel(scope === 'verified' ? 'Libro Mayor (Solo Verificados)' : 'Libro Mayor (Todos los Registros)');
      setFeedback(`XML cargado desde Libro Mayor (${scope === 'verified' ? 'Verificados' : 'Todos'}) — inspección en tiempo real actualizada.`);
    } catch (err: any) {
      setError(err.message || 'No se pudo cargar el XML del Libro Mayor.');
    } finally {
      setLoadingSource(null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    setFeedback(null);
    if (file.size > 2 * 1024 * 1024) {
      setError('El archivo XML supera el límite seguro de 2 MB.');
      e.target.value = '';
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      setXmlInput(content);
      setSourceLabel(`Archivo local: ${file.name}`);
      setFeedback(`Archivo "${file.name}" inspeccionado localmente (sin subirse a ningún servidor).`);
    };
    reader.onerror = () => setError('No se pudo leer el archivo XML seleccionado.');
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  const handleDownloadReportJson = () => {
    const jsonText = JSON.stringify(
      {
        checkedAt: new Date().toISOString(),
        sourceLabel,
        ...report,
      },
      null,
      2
    );
    const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `DIAN_XML_Validation_Report_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setFeedback('Reporte de validación descargado en JSON.');
  };

  const handleCopySha = () => {
    if (!xmlSha256) return;
    navigator.clipboard?.writeText(xmlSha256);
    setFeedback('SHA-256 del XML copiado.');
  };

  const filteredChecks = report.checks.filter((c) => {
    if (filterMode === 'BLOCKING') return c.status === 'FAIL' || c.status === 'WARN';
    if (filterMode === 'PASS') return c.status === 'PASS';
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Header & Source Controls */}
      <div className="bg-[#0f131a] border border-cyan-500/25 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-cyan-300 font-mono text-[11px] font-bold uppercase tracking-wider">
              <ShieldCheck className="w-4 h-4" />
              Validador DIAN XML en Tiempo Real · Firma XAdES-EPES
            </div>
            <h3 className="text-lg font-bold text-white">
              Inspección de Cumplimiento y Firma Digital antes de Envío
            </h3>
            <p className="text-xs text-slate-400 max-w-2xl">
              Pega, edita o carga un archivo XML (<code className="text-slate-200">AttachedDocument</code>, <code className="text-slate-200">Invoice</code>, <code className="text-slate-200">CreditNote</code>, <code className="text-slate-200">DebitNote</code>) para verificar al instante sintaxis UBL 2.1, UUID Software ID, CUFE SHA-384 y presencia de firma XAdES-EPES.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleLoadFromLedger('verified')}
              disabled={loadingSource !== null}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white text-xs font-bold transition cursor-pointer"
            >
              <FileCode2 className="w-3.5 h-3.5" />
              {loadingSource === 'verified' ? 'Cargando…' : 'Cargar XML Verificado'}
            </button>
            <button
              type="button"
              onClick={() => handleLoadFromLedger('all')}
              disabled={loadingSource !== null}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 disabled:opacity-50 text-slate-100 text-xs font-semibold transition cursor-pointer"
            >
              {loadingSource === 'all' ? 'Cargando…' : 'Cargar Todos'}
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/35 text-emerald-300 text-xs font-semibold transition cursor-pointer"
            >
              <FileUp className="w-3.5 h-3.5" />
              Subir .XML
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".xml,text/xml,application/xml"
              onChange={handleFileUpload}
              className="hidden"
            />
          </div>
        </div>

        {/* Security Notice */}
        <div className="flex items-start gap-2 bg-black/40 border border-white/10 rounded-xl p-3 text-[11px] text-slate-300">
          <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
          <span>
            La inspección se ejecuta 100% en tu navegador. Nunca subas ni pegues certificados privados (`.p12`/`.pfx`) ni llaves privadas (`.key`). Solo se revisa el certificado público X.509 embebido en el XML.
          </span>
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

      {/* Live Readiness Status & Metrics */}
      {xmlInput.trim() && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className={`lg:col-span-5 rounded-2xl border p-4 flex items-center justify-between gap-4 ${READINESS_STYLES[report.readiness]}`}>
            <div className="space-y-1">
              <div className="text-[10px] font-mono uppercase tracking-wider opacity-85">
                Diagnóstico de Firma y Estructura
              </div>
              <div className="text-sm font-bold leading-snug">{report.readinessLabel}</div>
              <div className="text-[11px] opacity-85 font-mono">
                {report.summary.passed} OK · {report.summary.warnings} avisos · {report.summary.blockingFailures} bloqueos
              </div>
            </div>
            <div className="text-right shrink-0">
              <div className="text-3xl font-bold font-mono">{report.complianceScore}%</div>
              <div className="text-[10px] font-mono uppercase opacity-80">Cumplimiento</div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#0d1117] border border-white/10 rounded-2xl p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div>
              <div className="text-[10px] text-slate-500 uppercase">Tipo / Ambiente</div>
              <div className="text-white font-semibold truncate">{report.metadata.rootTag || 'N/A'}</div>
              <div className="text-[10px] text-cyan-300">
                {report.metadata.profileExecutionId === '2'
                  ? 'Hab. (2)'
                  : report.metadata.profileExecutionId === '1'
                  ? 'Prod. (1)'
                  : 'Sin definir'}
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500 uppercase">Software ID</div>
              <div className={report.metadata.softwareIdLength === 36 ? 'text-emerald-300 font-semibold' : 'text-rose-300 font-semibold'}>
                {report.metadata.softwareIdLength} chars
              </div>
              <div className="text-[10px] text-slate-400">Exige 36 UUID</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500 uppercase">CUFE / CUDE</div>
              <div className={report.metadata.cufeValidCount === report.metadata.cufeTotalCount && report.metadata.cufeTotalCount > 0 ? 'text-emerald-300 font-semibold' : 'text-amber-300 font-semibold'}>
                {report.metadata.cufeValidCount}/{report.metadata.cufeTotalCount} válidos
              </div>
              <div className="text-[10px] text-slate-400">SHA-384 (96 hex)</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-500 uppercase">Firma XAdES</div>
              <div className={report.metadata.hasDsSignature && report.metadata.hasX509Certificate ? 'text-emerald-300 font-semibold' : 'text-amber-300 font-semibold'}>
                {report.metadata.hasDsSignature ? 'Presente' : 'Sin firmar'}
              </div>
              <div className="text-[10px] text-slate-400">
                {report.metadata.hasX509Certificate ? `X.509 OK` : 'Falta X.509'}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Split Editor + Live Checks */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* XML Input Previewer */}
        <div className="xl:col-span-6 bg-[#0d1117] border border-white/10 rounded-2xl p-4 space-y-3 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
            <div className="space-y-0.5">
              <div className="text-xs font-bold text-white font-mono uppercase">Editor / Vista Previa XML</div>
              <div className="text-[10px] text-slate-400">Origen: {sourceLabel}</div>
            </div>
            <div className="flex items-center gap-1.5">
              {xmlSha256 && (
                <button
                  type="button"
                  onClick={handleCopySha}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/50 border border-white/10 text-[10px] font-mono text-emerald-300 hover:text-white cursor-pointer"
                  title="Copiar SHA-256"
                >
                  <Copy className="w-3 h-3" />
                  {xmlSha256.slice(0, 10)}…
                </button>
              )}
              {xmlInput && (
                <button
                  type="button"
                  onClick={() => {
                    setXmlInput('');
                    setSourceLabel('Vacío');
                    setXmlSha256(null);
                  }}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-400 hover:text-rose-300 transition cursor-pointer"
                  title="Limpiar XML"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <textarea
            value={xmlInput}
            onChange={(e) => {
              setXmlInput(e.target.value);
              setSourceLabel('Edición manual');
            }}
            spellCheck={false}
            placeholder='Haz clic en "Cargar XML Verificado", sube un archivo .xml o pega aquí el XML UBL 2.1 para validarlo en tiempo real...'
            className="w-full min-h-[380px] flex-1 bg-black/70 border border-white/10 rounded-xl p-3.5 text-[11px] font-mono text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-500/50 resize-y"
          />

          <div className="flex items-center justify-between text-[10px] text-slate-500 font-mono">
            <span>
              {report.metadata.lineCount} líneas · {(report.metadata.byteLength / 1024).toFixed(1)} KB
            </span>
            {report.metadata.signingTime && (
              <span className="text-emerald-400">SigningTime: {report.metadata.signingTime}</span>
            )}
          </div>
        </div>

        {/* Real-time Compliance Checklist */}
        <div className="xl:col-span-6 bg-[#0d1117] border border-white/10 rounded-2xl p-4 space-y-3 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2.5">
            <div className="text-xs font-bold text-white font-mono uppercase">
              Controles de Cumplimiento ({report.checks.length})
            </div>
            <div className="flex items-center gap-1.5">
              {(['ALL', 'BLOCKING', 'PASS'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setFilterMode(mode)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-semibold cursor-pointer transition ${
                    filterMode === mode
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/35'
                      : 'bg-white/5 text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  {mode === 'ALL' ? 'Todos' : mode === 'BLOCKING' ? 'Alertas / Bloqueos' : 'Aprobados'}
                </button>
              ))}
              {xmlInput.trim() && (
                <button
                  type="button"
                  onClick={handleDownloadReportJson}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 cursor-pointer"
                  title="Descargar reporte JSON"
                >
                  <Download className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1 flex-1">
            {filteredChecks.map((check) => (
              <div
                key={check.code}
                className={`p-3 rounded-xl border text-xs flex items-start gap-2.5 ${
                  check.status === 'PASS'
                    ? 'bg-emerald-950/15 border-emerald-500/25'
                    : check.status === 'WARN'
                    ? 'bg-amber-950/15 border-amber-500/25'
                    : check.category === 'SECURITY'
                    ? 'bg-red-950/30 border-red-500/45'
                    : 'bg-rose-950/20 border-rose-500/30'
                }`}
              >
                {check.status === 'PASS' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : check.status === 'WARN' ? (
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                ) : check.category === 'SECURITY' ? (
                  <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                )}

                <div className="space-y-0.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold text-white">{check.label}</span>
                    <span className="text-[9px] font-mono uppercase text-slate-400">
                      {CATEGORY_LABELS[check.category]}
                    </span>
                    {check.blocking && check.status === 'FAIL' && (
                      <span className="text-[9px] font-mono uppercase font-bold text-rose-300">
                        Bloqueante
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-slate-300 leading-relaxed break-words">
                    {check.detail}
                  </div>
                  {check.fixHint && (
                    <div className="text-[10.5px] text-amber-300/90 pt-0.5">
                      Acción: {check.fixHint}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {filteredChecks.length === 0 && (
              <div className="p-6 text-center text-xs text-slate-400">
                No hay elementos para este filtro.
              </div>
            )}
          </div>

          <p className="text-[10.5px] text-slate-500 border-t border-white/5 pt-2.5 leading-relaxed">
            {report.disclaimer}
          </p>
        </div>
      </div>
    </div>
  );
};
