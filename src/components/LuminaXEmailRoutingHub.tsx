import React, { useState, useEffect, useMemo } from 'react';
import {
  Mail,
  Send,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  Building2,
  ExternalLink,
  Terminal,
  BarChart3,
  ShieldCheck,
  KeyRound,
  Activity,
  FileCode2,
  RotateCcw,
  Zap,
  Globe,
  UserCheck,
  XCircle,
  ShieldAlert,
  LayoutDashboard
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';

interface Metric30d {
  date: string;
  shortDate: string;
  total_sent: number;
  delivered_count: number;
  bounced_count: number;
  ndr_count: number;
  delivery_rate: number;
  bounce_rate: number;
  ndr_code_top: string;
}

type HubSection = 'DISPATCH' | 'EXECUTIVE' | 'DNS_AUDIT' | 'CIRCUIT_OAUTH' | 'MIME_ALIGNMENT';

export const LuminaXEmailRoutingHub: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [statusData, setStatusData] = useState<any>(null);
  const [activeSection, setActiveSection] = useState<HubSection>('DISPATCH');
  const [selectedEntityId, setSelectedEntityId] = useState('');
  const [subject, setSubject] = useState('Consulta y Novedad Oficial - NIT 1042422227-1');
  const [messageBody, setMessageBody] = useState(
    'Estimada entidad, por medio de la presente se remite la documentación de soporte contable y trazabilidad 2026 bajo el NIT 1042422227-1.'
  );
  const [isHighVolume, setIsHighVolume] = useState(false);
  const [operatorApproved, setOperatorApproved] = useState(false);
  const [operatorName, setOperatorName] = useState('jhoanacabana16@gmail.com');
  const [dispatchResult, setDispatchResult] = useState<any>(null);
  const [mimePreview, setMimePreview] = useState<any>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [chartView, setChartView] = useState<'ALL' | 'RATES' | 'NDR'>('ALL');

  // Real DNS Audit State
  const [dnsDomainInput, setDnsDomainInput] = useState('luminaofsol.com');
  const [dnsZoneText, setDnsZoneText] = useState(
    `; ===== LUMINAOFSOL (Ejemplo Zona Exchange Online + Vercel) =====\n@                 3600  A        76.76.21.21\nwww               3600  CNAME    cname.vercel-dns.com.\n\n; Exchange Online\n@                 3600  MX       0 luminax.mail.protection.outlook.com.\n@                 3600  TXT      "v=spf1 include:spf.protection.outlook.com -all"\n_dmarc            3600  TXT      "v=DMARC1; p=reject; rua=mailto:dmarc@luminaofsol.com"\nselector1._domainkey 3600 CNAME selector1-lumina._domainkey.tenant.onmicrosoft.com.\nselector2._domainkey 3600 CNAME selector2-lumina._domainkey.tenant.onmicrosoft.com.\nautodiscover      3600  CNAME    autodiscover.outlook.com.\n\n; Seguridad\n_mta-sts          3600  TXT      "v=STSv1; id=20261119"\nsmtp._tls         3600  TXT      "v=TLSRPTv1; rua=mailto:tls@luminaofsol.com"`
  );

  const fetchStatus = async () => {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/email-routing/status');
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        throw new Error(`Servidor no disponible o respuesta inválida (${res.status})`);
      }
      const data = await res.json();
      if (data.success) {
        setStatusData(data);
        if (data.entities && data.entities.length > 0 && !selectedEntityId) {
          setSelectedEntityId(data.entities[0].id);
        }
      } else {
        setErrorMsg(data.error || 'No se pudo consultar el estado de enrutamiento.');
      }
    } catch (err: any) {
      console.error('Failed to fetch email routing status', err);
      setErrorMsg(err?.message || 'Error al consultar el estado de entregabilidad.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const selectedEntity = useMemo(
    () => statusData?.entities?.find((e: any) => e.id === selectedEntityId),
    [statusData, selectedEntityId]
  );

  const isCriticalEntity = useMemo(() => {
    if (!selectedEntity) return false;
    return ['DIAN', 'BANCO', 'CENTRAL_RIESGO', 'LEGAL', 'COMPLIANCE'].includes(selectedEntity.entity_type);
  }, [selectedEntity]);

  const handleDispatch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedEntityId) return;
    setLoading(true);
    setDispatchResult(null);
    setSuccessMsg(null);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/email-routing/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          entityId: selectedEntityId,
          subject,
          messageBody,
          isHighVolume,
          operatorApproved,
          operatorName
        })
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(`Respuesta inválida del servidor (${res.status})`);
      }
      const data = await res.json();
      if (!res.ok && !data.dispatchStatus) {
        setErrorMsg(data.error || 'Envío bloqueado por validación de operador.');
        return;
      }
      setDispatchResult(data);
      if (data.mimeCheck) {
        setMimePreview(data.mimeCheck);
      }
      if (data.success) {
        setSuccessMsg(`Correo entregado con éxito a ${data.entityName} (${data.recipient})`);
      }
      await fetchStatus();
    } catch (err: any) {
      console.error('Failed to dispatch email', err);
      setErrorMsg(err?.message || 'Error al procesar el envío de correo.');
    } finally {
      setLoading(false);
    }
  };

  const handleValidateMime = async () => {
    setActionLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/email-routing/validate-mime', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entityId: selectedEntityId, subject, messageBody })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'No se pudo validar la estructura MIME.');
      }
      setMimePreview(data.validation);
      setStatusData((prev: any) => (prev ? { ...prev, validator: data.validator } : prev));
      setSuccessMsg(
        `Motor MIME RFC 5322 ejecutado: puntuación ${data.validation.mimeScore}% (${data.validation.validationStatus}). Nota: RFC 5322 ≠ garantía de entrega sin SPF/DKIM/DMARC.`
      );
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error en validación MIME.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRunDnsAudit = async (mode: 'LIVE_DNS' | 'ZONE_PASTE') => {
    setActionLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/email-routing/dns-audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode,
          domain: dnsDomainInput,
          zoneText: mode === 'ZONE_PASTE' ? dnsZoneText : undefined
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Error ejecutando auditoría DNS.');
      }
      setStatusData((prev: any) => (prev ? { ...prev, validator: data.validator } : prev));
      setSuccessMsg(
        `Auditoría DNS (${mode === 'LIVE_DNS' ? 'Consulta Real' : 'Zona Analizada'}) completada para ${data.audit.domain}: Trust Score ${data.audit.trustScore}/100 (${data.audit.overallStatus}).`
      );
    } catch (err: any) {
      setErrorMsg(err?.message || 'No se pudo ejecutar la auditoría DNS.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleCircuitAction = async (
    action: 'SIMULATE_421' | 'SIMULATE_450' | 'SIMULATE_5_7_509' | 'RESET_BREAKER' | 'ROTATE_OAUTH'
  ) => {
    setActionLoading(true);
    setErrorMsg(null);
    setSuccessMsg(null);
    try {
      const res = await fetch('/api/email-routing/circuit-breaker/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action })
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'No se pudo actualizar el Circuit Breaker.');
      }
      setStatusData((prev: any) => (prev ? { ...prev, validator: data.validator } : prev));
      setSuccessMsg(data.validator?.circuitBreaker?.last_event || 'Operación ejecutada en Circuit Breaker.');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Error al ejecutar acción de Circuit Breaker.');
    } finally {
      setActionLoading(false);
    }
  };

  const metrics30d: Metric30d[] = useMemo(() => statusData?.metrics30d || [], [statusData]);
  const summary30d = statusData?.summary30d;
  const validator = statusData?.validator;
  const breaker = validator?.circuitBreaker;
  const trustPipeline = validator?.trustPipeline;
  const latestDnsAudit = validator?.latestDnsAudit;
  const executiveSummary = validator?.executiveSummary;
  const riskAssessment = validator?.riskAssessment;
  const entityNodes = validator?.entityNodes || [];

  return (
    <div className="max-w-7xl mx-auto space-y-6 text-slate-100 p-2 sm:p-4">
      {/* Header Banner */}
      <div className="bg-[#121318] border border-cyan-500/25 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-cyan-500/10 border border-cyan-500/30 rounded-xl text-cyan-400">
              <Mail className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-300 mb-1">
                <span>Exchange Online HVE / RFC 5322</span>
                <span aria-hidden="true">·</span>
                <span>NIT 1042422227-1</span>
                <span aria-hidden="true">·</span>
                <span>LuminaX Mail Operations Hub</span>
              </div>
              <h1 className="text-xl font-bold tracking-tight text-slate-100">
                LuminaX Exchange Online HVE & Entity Routing Hub
              </h1>
              <p className="text-xs text-gray-400 mt-1 max-w-3xl">
                Orquestación resiliente de 7 capas (RFC 5322, SPF, DKIM, DMARC, MX, MTA-STS y Exchange HVE) con Motor IA de Alertas y autorización obligatoria de Operador Humano para DIAN, Bancos, Supersociedades y Rama Judicial.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <a
              href="https://learn.microsoft.com/en-us/troubleshoot/exchange/email-delivery/ndr/non-delivery-reports-in-exchange-online#error-codes-for-issues-with-high-volume-email-hve"
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 text-cyan-300 rounded-xl text-xs flex items-center gap-2 transition whitespace-nowrap"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Microsoft HVE Docs</span>
            </a>
            <button
              type="button"
              onClick={fetchStatus}
              disabled={loading}
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-black font-semibold rounded-xl text-xs flex items-center gap-2 transition cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Actualizar Estado</span>
            </button>
          </div>
        </div>

        {/* Sub-navigation bar */}
        <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-black/50 border border-white/10 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveSection('DISPATCH')}
              className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition cursor-pointer ${
                activeSection === 'DISPATCH'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>Telemetría & Envíos</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('EXECUTIVE')}
              className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition cursor-pointer ${
                activeSection === 'EXECUTIVE'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>Panel Ejecutivo & Riesgos IA</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('DNS_AUDIT')}
              className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition cursor-pointer ${
                activeSection === 'DNS_AUDIT'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Auditoría DNS Real</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('CIRCUIT_OAUTH')}
              className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition cursor-pointer ${
                activeSection === 'CIRCUIT_OAUTH'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>Circuit Breaker & OAuth 2.0</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveSection('MIME_ALIGNMENT')}
              className={`px-3 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition cursor-pointer ${
                activeSection === 'MIME_ALIGNMENT'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Motor MIME & Roadmap</span>
            </button>
          </div>

          {breaker && (
            <div className="flex items-center gap-4 text-xs font-mono">
              <div className="flex items-center gap-1.5">
                <span className="text-gray-400">Trust Score:</span>
                <span className="text-cyan-300 font-bold tabular-nums">
                  {trustPipeline?.totalTrustScore !== null && trustPipeline?.totalTrustScore !== undefined
                    ? `${trustPipeline.totalTrustScore}/100`
                    : 'Sin DNS Real'}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-gray-400">Risk IA:</span>
                <span className="text-emerald-400 font-bold tabular-nums">
                  {riskAssessment ? `${riskAssessment.riskScore}/100` : '—'}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-gray-400">Breaker:</span>
                <span
                  className={
                    breaker.state === 'CLOSED'
                      ? 'text-emerald-400 font-bold'
                      : breaker.state === 'HALF_OPEN'
                      ? 'text-amber-400 font-bold'
                      : 'text-rose-400 font-bold'
                  }
                >
                  {breaker.state}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Success / Error Banners */}
      {successMsg && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {dispatchResult && !dispatchResult.success && (
        <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-300 text-xs space-y-1">
          <div className="flex items-center gap-2 font-bold text-red-400">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>
              {dispatchResult.dispatchStatus === 'CIRCUIT_OPEN_DEFERRED'
                ? 'Envío Diferido por Circuit Breaker (Protección SMTP 421/450)'
                : 'Alerta de Entrega / NDR Detectado (Código HVE 5.7.509)'}
            </span>
          </div>
          <p className="text-gray-300 font-mono text-[11px]">{dispatchResult.ndrDetails}</p>
        </div>
      )}

      {/* SECTION 1: TELEMETRY, 7-LAYER TRUST PIPELINE & DISPATCH */}
      {activeSection === 'DISPATCH' && (
        <>
          {trustPipeline && (
            <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-3">
                <div>
                  <h2 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Panel LuminaX Mail Compliance — Pipeline de 7 Capas</span>
                  </h2>
                  <p className="text-xs text-amber-300/90 mt-1">{trustPipeline.ruleBanner}</p>
                </div>
                <div className="flex items-center gap-3 text-xs font-mono">
                  <span className="text-gray-400">Dominio auditado: {trustPipeline.sourceDomain}</span>
                  <button
                    type="button"
                    onClick={() => setActiveSection('DNS_AUDIT')}
                    className="px-3 py-1.5 bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 rounded-lg cursor-pointer"
                  >
                    Auditar DNS Real
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 text-xs">
                {trustPipeline.layers.map((layer: any) => (
                  <div key={layer.layer} className="p-3 bg-black/40 border border-white/10 rounded-xl space-y-1">
                    <div className="text-[10px] font-mono text-gray-400">Capa {layer.layer}</div>
                    <div className="font-semibold text-slate-200 truncate">{layer.name}</div>
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="tabular-nums text-cyan-300">{layer.score !== null ? `${layer.score}%` : '—'}</span>
                      <span
                        className={
                          layer.status === 'PASS'
                            ? 'text-emerald-400 font-bold'
                            : layer.status === 'UNVERIFIED'
                            ? 'text-gray-400'
                            : layer.status === 'WARN' || layer.status === 'THROTTLED'
                            ? 'text-amber-400 font-bold'
                            : 'text-rose-400 font-bold'
                        }
                      >
                        {layer.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 30-Day Recharts Analytics Section */}
          <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h2 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" />
                  <span>Telemetría de Entregabilidad, Rebote y Ocurrencias NDR (Últimos 30 Días)</span>
                </h2>
                <p className="text-xs text-gray-400 mt-1">
                  Seguimiento continuo de tasas de éxito, tasa de rebote y eventos NDR (HVE 5.7.509 / 4.7.26 / 5.1.1) hacia entidades oficiales.
                </p>
              </div>

              <div className="flex items-center gap-1 p-1 bg-black/50 border border-white/10 rounded-xl shrink-0">
                <button
                  type="button"
                  onClick={() => setChartView('ALL')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                    chartView === 'ALL' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Vista Combinada
                </button>
                <button
                  type="button"
                  onClick={() => setChartView('RATES')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                    chartView === 'RATES' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Entrega vs Rebote (%)
                </button>
                <button
                  type="button"
                  onClick={() => setChartView('NDR')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                    chartView === 'NDR' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  Ocurrencias NDR
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div className="p-3.5 bg-black/40 border border-white/5 rounded-xl">
                <span className="text-[11px] text-gray-400 block">Total Mensajes (30d)</span>
                <span className="text-lg font-bold font-mono tabular-nums text-slate-100">
                  {summary30d ? summary30d.totalSent30d.toLocaleString() : '—'}
                </span>
              </div>
              <div className="p-3.5 bg-black/40 border border-white/5 rounded-xl">
                <span className="text-[11px] text-gray-400 block">Tasa Éxito Entrega</span>
                <span className="text-lg font-bold font-mono tabular-nums text-emerald-400">
                  {summary30d ? `${summary30d.avgDeliveryRate}%` : '—'}
                </span>
              </div>
              <div className="p-3.5 bg-black/40 border border-white/5 rounded-xl">
                <span className="text-[11px] text-gray-400 block">Tasa Promedio Rebote</span>
                <span className="text-lg font-bold font-mono tabular-nums text-amber-400">
                  {summary30d ? `${summary30d.avgBounceRate}%` : '—'}
                </span>
              </div>
              <div className="p-3.5 bg-black/40 border border-white/5 rounded-xl">
                <span className="text-[11px] text-gray-400 block">Ocurrencias NDR (30d)</span>
                <span className="text-lg font-bold font-mono tabular-nums text-rose-400">
                  {summary30d ? `${summary30d.totalNdr30d} eventos` : '—'}
                </span>
              </div>
            </div>

            <div className="h-72 w-full bg-black/30 border border-white/5 rounded-xl p-3">
              {metrics30d.length === 0 ? (
                <div className="h-full flex items-center justify-center text-xs text-gray-500">
                  Cargando telemetría de entregabilidad de los últimos 30 días...
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={metrics30d} margin={{ top: 10, right: 16, left: -8, bottom: 0 }}>
                    <defs>
                      <linearGradient id="deliveryGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis
                      dataKey="shortDate"
                      stroke="#64748B"
                      tick={{ fill: '#94A3B8', fontSize: 10 }}
                      tickLine={false}
                    />
                    {(chartView === 'ALL' || chartView === 'RATES') && (
                      <YAxis
                        yAxisId="pct"
                        domain={[88, 100]}
                        stroke="#10B981"
                        tick={{ fill: '#94A3B8', fontSize: 10 }}
                        tickFormatter={(val) => `${val}%`}
                      />
                    )}
                    {(chartView === 'ALL' || chartView === 'NDR') && (
                      <YAxis
                        yAxisId="count"
                        orientation={chartView === 'NDR' ? 'left' : 'right'}
                        domain={[0, 'dataMax + 2']}
                        allowDecimals={false}
                        stroke="#F43F5E"
                        tick={{ fill: '#94A3B8', fontSize: 10 }}
                      />
                    )}
                    {chartView === 'RATES' && (
                      <YAxis
                        yAxisId="bouncePct"
                        orientation="right"
                        domain={[0, 10]}
                        stroke="#F59E0B"
                        tick={{ fill: '#94A3B8', fontSize: 10 }}
                        tickFormatter={(val) => `${val}%`}
                      />
                    )}
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0B0D12',
                        borderColor: 'rgba(255,255,255,0.15)',
                        borderRadius: '12px',
                        fontSize: '11px',
                        color: '#E2E8F0'
                      }}
                      formatter={(value: any, name: string) => {
                        if (name.includes('%') || name.includes('Tasa')) return [`${value}%`, name];
                        return [value, name];
                      }}
                      labelFormatter={(label) => `Fecha: ${label}`}
                    />
                    <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />

                    {(chartView === 'ALL' || chartView === 'RATES') && (
                      <Area
                        yAxisId="pct"
                        type="monotone"
                        dataKey="delivery_rate"
                        name="Tasa de Entrega (%)"
                        stroke="#10B981"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#deliveryGrad)"
                      />
                    )}

                    {chartView === 'RATES' && (
                      <Line
                        yAxisId="bouncePct"
                        type="monotone"
                        dataKey="bounce_rate"
                        name="Tasa de Rebote (%)"
                        stroke="#F59E0B"
                        strokeWidth={2}
                        dot={{ r: 2, fill: '#F59E0B' }}
                      />
                    )}

                    {chartView === 'ALL' && (
                      <Line
                        yAxisId="count"
                        type="monotone"
                        dataKey="bounce_rate"
                        name="Tasa de Rebote (%)"
                        stroke="#F59E0B"
                        strokeWidth={2}
                        dot={false}
                      />
                    )}

                    {(chartView === 'ALL' || chartView === 'NDR') && (
                      <Bar
                        yAxisId="count"
                        dataKey="ndr_count"
                        name="Ocurrencias NDR (conteo)"
                        fill="#F43F5E"
                        radius={[4, 4, 0, 0]}
                        barSize={chartView === 'NDR' ? 16 : 10}
                      />
                    )}
                  </ComposedChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>

          {/* Grid: Dispatch Simulator with Human Operator Gate & Entities Table */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="space-y-6">
              <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-5">
                <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                  <Send className="w-4 h-4" /> Flujo de Envío Controlado (Entidades Críticas)
                </h3>

                <form onSubmit={handleDispatch} className="space-y-4 text-xs">
                  <div className="space-y-1.5">
                    <label className="text-gray-300 font-semibold">Seleccionar Entidad Destino:</label>
                    <select
                      value={selectedEntityId}
                      onChange={(e) => {
                        setSelectedEntityId(e.target.value);
                        setOperatorApproved(false);
                      }}
                      className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2.5 text-slate-100 focus:outline-none focus:border-cyan-500/50"
                      required
                    >
                      {statusData?.entities?.map((ent: any) => (
                        <option key={ent.id} value={ent.id}>
                          {ent.entity_name} ({ent.target_email})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-300 font-semibold">Asunto de la Novedad / Consulta:</label>
                    <input
                      type="text"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2.5 text-slate-100 focus:outline-none focus:border-cyan-500/50"
                      required
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-gray-300 font-semibold">Mensaje / Detalle Técnico:</label>
                    <textarea
                      rows={3}
                      value={messageBody}
                      onChange={(e) => setMessageBody(e.target.value)}
                      className="w-full bg-black/60 border border-white/10 rounded-xl p-3 text-slate-100 focus:outline-none focus:border-cyan-500/50"
                      required
                    />
                  </div>

                  <div className="flex items-center gap-3 p-3 bg-black/40 rounded-xl border border-white/5">
                    <input
                      type="checkbox"
                      id="hveCheck"
                      checked={isHighVolume}
                      onChange={(e) => setIsHighVolume(e.target.checked)}
                      className="w-4 h-4 rounded border-white/20 bg-black text-cyan-500 focus:ring-0 cursor-pointer"
                    />
                    <label htmlFor="hveCheck" className="text-gray-300 cursor-pointer text-[11px]">
                      Simular modo High Volume Email (HVE Pool Exchange Online)
                    </label>
                  </div>

                  <div className="p-3.5 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-2.5">
                    <div className="flex items-center gap-2 font-semibold text-amber-300 text-[11px]">
                      <UserCheck className="w-4 h-4 shrink-0" />
                      <span>Regla de Oro: Autorización de Operador Humano</span>
                    </div>
                    <input
                      type="text"
                      value={operatorName}
                      onChange={(e) => setOperatorName(e.target.value)}
                      placeholder="Identificador del operador autorizante"
                      className="w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5 text-[11px] text-slate-100"
                    />
                    <div className="flex items-start gap-2.5">
                      <input
                        type="checkbox"
                        id="operatorApprovalCheck"
                        checked={operatorApproved}
                        onChange={(e) => setOperatorApproved(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded border-amber-500/40 bg-black text-amber-500 focus:ring-0 cursor-pointer"
                      />
                      <label htmlFor="operatorApprovalCheck" className="text-[11px] text-amber-100 cursor-pointer leading-snug">
                        {isCriticalEntity
                          ? `Autorizo expresamente el envío hacia entidad crítica (${selectedEntity?.entity_type}) tras revisar RFC 5322 y estado DNS.`
                          : 'Confirmo revisión humana previa al despacho oficial.'}
                      </label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleValidateMime}
                      disabled={actionLoading}
                      className="py-3 bg-white/5 hover:bg-white/10 border border-white/10 text-cyan-300 font-semibold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <FileCode2 className="w-4 h-4" />
                      <span>Validar MIME</span>
                    </button>
                    <button
                      type="submit"
                      disabled={loading || (isCriticalEntity && !operatorApproved)}
                      className="py-3 bg-cyan-600 hover:bg-cyan-500 disabled:opacity-40 disabled:cursor-not-allowed text-black font-bold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      <span>Autorizar & Enviar</span>
                    </button>
                  </div>
                </form>

                {dispatchResult?.auditPayload && (
                  <div className="p-3.5 bg-black/60 border border-emerald-500/25 rounded-xl space-y-1.5 text-[11px]">
                    <div className="font-semibold text-emerald-400">Registro de Auditoría JSON Generado</div>
                    <pre className="font-mono text-[10px] text-slate-300 overflow-x-auto">
                      {JSON.stringify(dispatchResult.auditPayload, null, 2)}
                    </pre>
                  </div>
                )}

                {mimePreview && (
                  <div className="p-3.5 bg-black/50 border border-cyan-500/20 rounded-xl space-y-2 text-[11px]">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-cyan-300">Validación Pre-Vuelo MIME RFC 5322</span>
                      <span className="font-mono font-bold text-emerald-400 tabular-nums">
                        {mimePreview.mimeScore}% ({mimePreview.validationStatus})
                      </span>
                    </div>
                    <ul className="space-y-1 text-gray-300">
                      {mimePreview.findings?.map((f: string, idx: number) => (
                        <li key={idx} className="font-mono text-[10px]">
                          · {f}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            <div className="lg:col-span-2 space-y-6">
              <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
                <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                  <Building2 className="w-4 h-4" /> Estado de Entrega a Entidades Específicas (Novedades y Consultas)
                </h3>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-gray-400 text-[11px]">
                        <th className="py-3 px-3">Entidad</th>
                        <th className="py-3 px-3">Tipo</th>
                        <th className="py-3 px-3">Correo Destino</th>
                        <th className="py-3 px-3">Estado HVE / NDR</th>
                        <th className="py-3 px-3 text-right">Último Envío</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {statusData?.entities?.map((ent: any) => (
                        <tr key={ent.id} className="hover:bg-white/[0.02] transition">
                          <td className="py-3 px-3 font-semibold text-slate-200">{ent.entity_name}</td>
                          <td className="py-3 px-3 font-mono text-[11px] text-cyan-300">{ent.entity_type}</td>
                          <td className="py-3 px-3 font-mono text-gray-300">{ent.target_email}</td>
                          <td className="py-3 px-3">
                            <span
                              className={`inline-flex items-center gap-1.5 text-[11px] font-mono ${
                                ent.last_dispatch_status === 'DELIVERED' ? 'text-emerald-400' : 'text-red-400'
                              }`}
                            >
                              {ent.last_dispatch_status === 'DELIVERED' ? (
                                <CheckCircle2 className="w-3.5 h-3.5" />
                              ) : (
                                <AlertTriangle className="w-3.5 h-3.5" />
                              )}
                              {ent.last_dispatch_status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-[11px] text-gray-400 font-mono tabular-nums text-right">
                            {ent.last_dispatch_time ? new Date(ent.last_dispatch_time).toLocaleTimeString() : 'Verificado'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
                <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                  <Terminal className="w-4 h-4" /> Historial de Envío y Diagnóstico HVE
                </h3>

                <div className="overflow-x-auto max-h-60 overflow-y-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-white/10 text-gray-400 text-[11px]">
                        <th className="py-2.5 px-3">Hora</th>
                        <th className="py-2.5 px-3">Destinatario</th>
                        <th className="py-2.5 px-3">Nivel HVE</th>
                        <th className="py-2.5 px-3">Estado / NDR</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {statusData?.logs?.map((log: any) => (
                        <tr key={log.id} className="hover:bg-white/[0.02]">
                          <td className="py-2 px-3 font-mono tabular-nums text-[11px] text-gray-400">
                            {new Date(log.timestamp).toLocaleTimeString()}
                          </td>
                          <td className="py-2 px-3 font-mono text-cyan-300">{log.recipient}</td>
                          <td className="py-2 px-3 font-mono text-[11px] text-gray-300">{log.hve_tier}</td>
                          <td className="py-2 px-3 text-[11px] text-slate-200">{log.ndr_error_details}</td>
                        </tr>
                      ))}
                      {(!statusData?.logs || statusData.logs.length === 0) && (
                        <tr>
                          <td colSpan={4} className="py-6 text-center text-gray-500">
                            Sin envíos recientes en esta sesión. Autoriza y ejecuta un envío para registrar la auditoría JSON.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* SECTION 2: EXECUTIVE OPERATIONS DASHBOARD, ENTITY MAP & AI RISK CENTER */}
      {activeSection === 'EXECUTIVE' && (
        <div className="space-y-6">
          {/* Executive KPI Strip */}
          <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <h2 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard Ejecutivo — LuminaX Mail Operations Hub</span>
                </h2>
                <p className="text-xs text-gray-400 mt-1">
                  La IA detecta, clasifica y recomienda; el Operador Humano autoriza las decisiones críticas y envíos institucionales.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-emerald-400">
                <span>OPERATIVO</span>
                <span>·</span>
                <span>AUDITABLE</span>
                <span>·</span>
                <span>COMPLIANT</span>
                <span>·</span>
                <span>SUPERVISIÓN HUMANA ACTIVA</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
              <div className="p-3.5 bg-black/40 border border-white/5 rounded-xl">
                <span className="text-[11px] text-gray-400 block">Trust Score</span>
                <span className="text-lg font-bold font-mono tabular-nums text-cyan-300">
                  {trustPipeline?.totalTrustScore !== null && trustPipeline?.totalTrustScore !== undefined
                    ? `${trustPipeline.totalTrustScore}/100`
                    : `${executiveSummary?.complianceGlobal ?? 98}/100`}
                </span>
              </div>
              <div className="p-3.5 bg-black/40 border border-white/5 rounded-xl">
                <span className="text-[11px] text-gray-400 block">Compliance Global</span>
                <span className="text-lg font-bold font-mono tabular-nums text-emerald-400">
                  {executiveSummary?.complianceGlobal ?? 98}%
                </span>
              </div>
              <div className="p-3.5 bg-black/40 border border-white/5 rounded-xl">
                <span className="text-[11px] text-gray-400 block">Reputación Dominio</span>
                <span className="text-lg font-bold font-mono tabular-nums text-emerald-300">
                  {executiveSummary?.reputation ?? 95}%
                </span>
              </div>
              <div className="p-3.5 bg-black/40 border border-white/5 rounded-xl">
                <span className="text-[11px] text-gray-400 block">Riesgo Operacional</span>
                <span className="text-lg font-bold font-mono text-amber-300">
                  {executiveSummary?.operationalRisk ?? 'Bajo'}
                </span>
              </div>
              <div className="p-3.5 bg-black/40 border border-white/5 rounded-xl">
                <span className="text-[11px] text-gray-400 block">Disponibilidad</span>
                <span className="text-lg font-bold font-mono tabular-nums text-slate-100">
                  {executiveSummary?.availability ?? '99.99%'}
                </span>
              </div>
              <div className="p-3.5 bg-black/40 border border-white/5 rounded-xl">
                <span className="text-[11px] text-gray-400 block">Risk AI Score</span>
                <span className="text-lg font-bold font-mono tabular-nums text-cyan-400">
                  {riskAssessment ? `${riskAssessment.riskScore}/100` : '—'}
                </span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 1. Institutional EntityMap */}
            <div className="lg:col-span-2 bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                <Building2 className="w-4 h-4" /> Mapa de Entidades Institucionales (DIAN, Bancos, Supersociedades, Rama Judicial)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {entityNodes.map((node: any) => (
                  <div key={node.id} className="p-4 bg-black/40 border border-white/10 rounded-xl space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="font-semibold text-slate-100">{node.name}</h4>
                        <span className="font-mono text-[10px] text-cyan-300">
                          {node.type} · {node.targetEmail}
                        </span>
                      </div>
                      <span
                        className={`font-mono text-[11px] font-bold shrink-0 ${
                          node.status === 'HEALTHY'
                            ? 'text-emerald-400'
                            : node.status === 'WARNING'
                            ? 'text-amber-400'
                            : 'text-rose-400'
                        }`}
                      >
                        {node.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/5 font-mono text-[11px]">
                      <div>
                        <span className="text-gray-400">Entrega: </span>
                        <span className="text-emerald-400 tabular-nums">{node.deliveryRate}%</span>
                      </div>
                      <div className="text-right">
                        <span className="text-gray-400">NDR: </span>
                        <span className="text-rose-300 tabular-nums">{node.ndrRate}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 2. IA Risk Engine & RiskCenter */}
            <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4" /> Centro Inteligente de Riesgos
                </h3>
                <span className="font-mono text-[11px] text-cyan-300">{riskAssessment?.riskStatus || 'LOW_RISK'}</span>
              </div>

              <div className="space-y-3 text-xs">
                {riskAssessment?.alerts?.map((alert: any) => {
                  const isCrit = alert.level === 'CRITICAL' || alert.level === 'HIGH';
                  const isMed = alert.level === 'MEDIUM';
                  return (
                    <div
                      key={alert.id}
                      className={`p-4 rounded-xl border space-y-1.5 ${
                        isCrit
                          ? 'bg-rose-500/10 border-rose-500/30'
                          : isMed
                          ? 'bg-amber-500/10 border-amber-500/30'
                          : 'bg-black/40 border-white/10'
                      }`}
                    >
                      <div className="flex items-center justify-between font-mono text-[11px]">
                        <span className={isCrit ? 'text-rose-400 font-bold' : isMed ? 'text-amber-300 font-bold' : 'text-emerald-400 font-bold'}>
                          {alert.level} · {alert.category}
                        </span>
                        <span className="text-gray-400">{alert.id}</span>
                      </div>
                      <p className="text-slate-200 leading-snug">{alert.description}</p>
                      <div className="text-[11px] text-cyan-300 font-mono">Acción: {alert.action}</div>
                    </div>
                  );
                })}
              </div>

              <div className="p-3.5 bg-black/50 border border-white/5 rounded-xl space-y-1.5 text-[11px] font-mono text-gray-400">
                <div className="text-slate-200 font-semibold">APIs Institucionales Activas</div>
                <div>· GET /api/mail/health</div>
                <div>· GET /api/mail/metrics</div>
                <div>· GET /api/mail/audit</div>
                <div>· GET /api/mail/risk</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 3: REAL DNS AUDIT (LIVE DNS LOOKUPS + RAW ZONE PASTE PARSER) */}
      {activeSection === 'DNS_AUDIT' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                <Globe className="w-4 h-4" /> Opción 1: Auditoría DNS Real por Dominio
              </h3>
              <p className="text-xs text-gray-400">
                Ejecuta consultas reales (`TXT`, `_dmarc`, `selector1/2._domainkey`, `_mta-sts`, `_smtp._tls`, `MX`) contra el DNS público para evaluar entregabilidad y riesgo de NDR sin datos ficticios.
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={dnsDomainInput}
                  onChange={(e) => setDnsDomainInput(e.target.value)}
                  placeholder="ejemplo: luminaofsol.com"
                  className="flex-1 bg-black/60 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-slate-100 font-mono focus:outline-none focus:border-cyan-500/50"
                />
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleRunDnsAudit('LIVE_DNS')}
                  className="px-4 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-black font-bold rounded-xl text-xs whitespace-nowrap cursor-pointer"
                >
                  Consultar DNS
                </button>
              </div>
              <div className="flex flex-wrap gap-2 text-[11px] font-mono">
                {['luminaofsol.com', 'bancolombia.com.co', 'dian.gov.co', 'siigo.com'].map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setDnsDomainInput(preset)}
                    className="px-2.5 py-1 bg-black/40 hover:bg-white/10 border border-white/10 rounded-lg text-cyan-300 cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                  <FileCode2 className="w-4 h-4" /> Opción 2: Pegar / Probar Zona DNS (BIND / Cloudflare / Vercel)
                </h3>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleRunDnsAudit('ZONE_PASTE')}
                  className="px-3.5 py-2 bg-cyan-600 hover:bg-cyan-500 text-black font-bold rounded-xl text-xs cursor-pointer"
                >
                  Auditar Zona
                </button>
              </div>
              <p className="text-xs text-gray-400">
                Pega tu exportación DNS (`TXT @`, `TXT _dmarc`, `CNAME selector1/2`, `MX`, `_mta-sts`, `smtp._tls`) o prueba la zona modelo de Exchange Online + Vercel precargada.
              </p>
              <textarea
                rows={7}
                value={dnsZoneText}
                onChange={(e) => setDnsZoneText(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-xl p-3 font-mono text-[11px] text-slate-200 focus:outline-none focus:border-cyan-500/50"
              />
            </div>
          </div>

          {latestDnsAudit ? (
            <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <h3 className="text-sm font-bold text-cyan-400">
                    Resultado Auditoría DNS: {latestDnsAudit.domain} ({latestDnsAudit.sourceMode})
                  </h3>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Evaluado el {new Date(latestDnsAudit.auditedAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-4 font-mono text-xs">
                  <span className="text-gray-400">
                    Trust Score:{' '}
                    <strong className="text-cyan-300 tabular-nums">{latestDnsAudit.trustScore}/100</strong>
                  </span>
                  <span
                    className={
                      latestDnsAudit.overallStatus === 'CERTIFIED'
                        ? 'text-emerald-400 font-bold'
                        : latestDnsAudit.overallStatus === 'PARTIAL_ALIGNMENT'
                        ? 'text-amber-400 font-bold'
                        : 'text-rose-400 font-bold'
                    }
                  >
                    {latestDnsAudit.overallStatus}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
                <div className="p-4 bg-black/40 border border-white/10 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-cyan-300">SPF (RFC 7208)</span>
                    <span className="font-mono font-bold text-slate-200 tabular-nums">
                      {latestDnsAudit.spf.score}/100 ({latestDnsAudit.spf.status})
                    </span>
                  </div>
                  <div className="p-2.5 bg-black/60 rounded-lg font-mono text-[10px] text-gray-300 break-all">
                    {latestDnsAudit.spf.record}
                  </div>
                  <ul className="space-y-1.5">
                    {latestDnsAudit.spf.checks.map((c: any, idx: number) => (
                      <li key={idx} className="flex items-center gap-2 text-[11px]">
                        {c.passed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        )}
                        <span className={c.passed ? 'text-slate-200' : 'text-gray-400'}>{c.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 bg-black/40 border border-white/10 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-cyan-300">DKIM Selectors</span>
                    <span className="font-mono font-bold text-slate-200 tabular-nums">
                      {latestDnsAudit.dkim.score}/100 ({latestDnsAudit.dkim.status})
                    </span>
                  </div>
                  <div className="p-2.5 bg-black/60 rounded-lg font-mono text-[10px] text-gray-300 break-all space-y-1">
                    <div>S1: {latestDnsAudit.dkim.selector1}</div>
                    <div>S2: {latestDnsAudit.dkim.selector2}</div>
                  </div>
                  <ul className="space-y-1.5">
                    {latestDnsAudit.dkim.checks.map((c: any, idx: number) => (
                      <li key={idx} className="flex items-center gap-2 text-[11px]">
                        {c.passed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        )}
                        <span className={c.passed ? 'text-slate-200' : 'text-gray-400'}>{c.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 bg-black/40 border border-white/10 rounded-xl space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-cyan-300">DMARC, MX & MTA-STS</span>
                    <span className="font-mono font-bold text-slate-200 tabular-nums">
                      {latestDnsAudit.dmarc.score}/100 ({latestDnsAudit.dmarc.status})
                    </span>
                  </div>
                  <div className="p-2.5 bg-black/60 rounded-lg font-mono text-[10px] text-gray-300 break-all">
                    {latestDnsAudit.dmarc.record}
                  </div>
                  <ul className="space-y-1.5">
                    {latestDnsAudit.dmarc.checks.map((c: any, idx: number) => (
                      <li key={idx} className="flex items-center gap-2 text-[11px]">
                        {c.passed ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                        )}
                        <span className={c.passed ? 'text-slate-200' : 'text-gray-400'}>{c.label}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="pt-2 border-t border-white/10 text-[10px] font-mono text-gray-300 space-y-1">
                    <div>
                      MX ({latestDnsAudit.mx.records.length}):{' '}
                      {latestDnsAudit.mx.records.length > 0
                        ? latestDnsAudit.mx.records.map((m: any) => `${m.exchange} (p${m.priority})`).join(', ')
                        : 'Sin registros MX'}
                    </div>
                    <div>_mta-sts: {latestDnsAudit.mtaStsRecord}</div>
                    <div>smtp._tls: {latestDnsAudit.tlsRptRecord}</div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="p-8 bg-[#151619] border border-white/10 rounded-2xl text-center text-xs text-gray-400">
              Aún no se ha ejecutado una auditoría DNS. Ingresa tu dominio arriba o audita la zona BIND de Exchange Online + Vercel para calcular el Trust Score.
            </div>
          )}
        </div>
      )}

      {/* SECTION 4: CIRCUIT BREAKER (SMTP 421/450/5.7.509) & ENTRA ID OAUTH 2.0 */}
      {activeSection === 'CIRCUIT_OAUTH' && breaker && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <h2 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                    <Activity className="w-4 h-4" />
                    <span>Gestión de Throttling SMTP en Tiempo Real & Patrón Circuit Breaker</span>
                  </h2>
                  <p className="text-xs text-gray-400 mt-1">
                    Protección de colas desacopladas contra cascadas de errores temporales SMTP 421 / 450 y límites HVE 5.7.509.
                  </p>
                </div>
                <div className="font-mono text-xs px-3 py-1.5 bg-black/50 border border-white/10 rounded-lg">
                  Estado:{' '}
                  <span
                    className={
                      breaker.state === 'CLOSED'
                        ? 'text-emerald-400 font-bold'
                        : breaker.state === 'HALF_OPEN'
                        ? 'text-amber-400 font-bold'
                        : 'text-rose-400 font-bold'
                    }
                  >
                    {breaker.state}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
                <div className="p-3.5 bg-black/40 border border-white/5 rounded-xl">
                  <span className="text-[11px] text-gray-400 block">SMTP 421 (Conn Limit)</span>
                  <span className="text-lg font-bold font-mono tabular-nums text-amber-400">{breaker.smtp_421_count}</span>
                </div>
                <div className="p-3.5 bg-black/40 border border-white/5 rounded-xl">
                  <span className="text-[11px] text-gray-400 block">SMTP 450 (Busy/Greylist)</span>
                  <span className="text-lg font-bold font-mono tabular-nums text-amber-300">{breaker.smtp_450_count}</span>
                </div>
                <div className="p-3.5 bg-black/40 border border-white/5 rounded-xl">
                  <span className="text-[11px] text-gray-400 block">HVE 5.7.509 Throttles</span>
                  <span className="text-lg font-bold font-mono tabular-nums text-rose-400">{breaker.hve_5_7_509_count}</span>
                </div>
                <div className="p-3.5 bg-black/40 border border-white/5 rounded-xl">
                  <span className="text-[11px] text-gray-400 block">Backoff Exponencial</span>
                  <span className="text-lg font-bold font-mono tabular-nums text-cyan-400">{breaker.current_backoff_ms} ms</span>
                </div>
              </div>

              <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2 text-xs">
                <div className="text-[11px] text-gray-400">Último Evento del Orquestador</div>
                <p className="font-mono text-slate-200 text-[11px]">{breaker.last_event}</p>
                <div className="pt-2 flex flex-wrap items-center gap-2 text-[11px] font-mono text-gray-400">
                  <span>Escala Exponential Backoff:</span>
                  {validator?.backoffScheduleMs?.map((ms: number, idx: number) => (
                    <span
                      key={ms}
                      className={`px-2 py-0.5 rounded border ${
                        breaker.current_backoff_ms === ms
                          ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300'
                          : 'bg-black/40 border-white/10 text-gray-400'
                      }`}
                    >
                      #{idx + 1}: {ms}ms
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap gap-2 text-xs">
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleCircuitAction('SIMULATE_421')}
                  className="px-3.5 py-2 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 rounded-xl font-medium flex items-center gap-2 transition cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Simular SMTP 421</span>
                </button>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleCircuitAction('SIMULATE_450')}
                  className="px-3.5 py-2 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-200 rounded-xl font-medium flex items-center gap-2 transition cursor-pointer"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Simular SMTP 450</span>
                </button>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleCircuitAction('SIMULATE_5_7_509')}
                  className="px-3.5 py-2 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 rounded-xl font-medium flex items-center gap-2 transition cursor-pointer"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Simular HVE 5.7.509</span>
                </button>
                <button
                  type="button"
                  disabled={actionLoading}
                  onClick={() => handleCircuitAction('RESET_BREAKER')}
                  className="px-3.5 py-2 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 rounded-xl font-medium flex items-center gap-2 transition cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Restablecer a CLOSED</span>
                </button>
              </div>
            </div>

            <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                <KeyRound className="w-4 h-4" /> Ciclo de Rotación OAuth 2.0 (Entra ID)
              </h3>
              <p className="text-xs text-gray-400">
                Identidad Administrada (Managed Identity) con renovación preventiva cada 60 minutos para evitar expiración durante envíos masivos a DIAN o Bancos.
              </p>

              <div className="space-y-2.5 text-xs bg-black/40 border border-white/5 rounded-xl p-4 font-mono">
                <div>
                  <span className="text-gray-400 text-[10px] block">ID de Token Activo</span>
                  <span className="text-cyan-300">{breaker.oauth_token_id}</span>
                </div>
                <div>
                  <span className="text-gray-400 text-[10px] block">Rotaciones Ejecutadas</span>
                  <span className="text-emerald-400 tabular-nums">#{breaker.oauth_rotation_count}</span>
                </div>
                <div>
                  <span className="text-gray-400 text-[10px] block">Expira</span>
                  <span className="text-slate-200 tabular-nums">
                    {new Date(breaker.oauth_token_expires_at).toLocaleString()}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={actionLoading}
                onClick={() => handleCircuitAction('ROTATE_OAUTH')}
                className="w-full py-2.5 bg-cyan-600 hover:bg-cyan-500 text-black font-bold rounded-xl text-xs flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${actionLoading ? 'animate-spin' : ''}`} />
                <span>Ejecutar Rotación de Token OAuth 2.0</span>
              </button>
            </div>
          </div>

          <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4" /> Auditoría de Scopes OAuth 2.0 vs Permisos API Exchange Online HVE
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-gray-400 text-[11px]">
                    <th className="py-3 px-3">Scope / Permiso</th>
                    <th className="py-3 px-3">Proveedor</th>
                    <th className="py-3 px-3">Propósito Operativo</th>
                    <th className="py-3 px-3">Mínimo Privilegio</th>
                    <th className="py-3 px-3 text-right">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {validator?.oauthScopeAudit?.map((item: any) => (
                    <tr key={item.scope} className="hover:bg-white/[0.02]">
                      <td className="py-3 px-3 font-mono text-cyan-300 font-semibold">{item.scope}</td>
                      <td className="py-3 px-3 text-gray-300">{item.provider}</td>
                      <td className="py-3 px-3 text-gray-400">{item.purpose}</td>
                      <td className="py-3 px-3 font-mono text-[11px] text-slate-200">{item.leastPrivilege}</td>
                      <td className="py-3 px-3 font-mono text-[11px] text-right">
                        <span className={item.status === 'GRANTED' ? 'text-emerald-400' : 'text-gray-400'}>
                          {item.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SECTION 5: MIME HEADER ENGINE, CONTROLLED FLOW & 5-STAGE ROADMAP */}
      {activeSection === 'MIME_ALIGNMENT' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                  <FileCode2 className="w-4 h-4" /> Motor de Validación y Saneamiento MIME (RFC 5322)
                </h3>
                <button
                  type="button"
                  onClick={handleValidateMime}
                  disabled={actionLoading}
                  className="px-3.5 py-2 bg-cyan-600 hover:bg-cyan-500 text-black font-bold rounded-xl text-xs flex items-center gap-2 transition cursor-pointer"
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  <span>Auditar Payload Actual</span>
                </button>
              </div>
              <p className="text-xs text-gray-400">
                Sanitiza inyecciones CR/LF, verifica límites de 998 octetos por línea e inyecta encabezados de trazabilidad `X-Lumina-NIT` y `Message-ID` antes de entregar al conector HVE.
              </p>

              {mimePreview ? (
                <div className="bg-black/50 border border-white/10 rounded-xl p-4 space-y-3 text-xs">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <span className="font-semibold text-slate-200">Encabezados MIME Sanitizados</span>
                    <span className="font-mono text-emerald-400 font-bold tabular-nums">
                      Score {mimePreview.mimeScore}% · {mimePreview.validationStatus}
                    </span>
                  </div>
                  <div className="space-y-1 font-mono text-[11px] max-h-56 overflow-y-auto">
                    {Object.entries(mimePreview.scrubbedHeaders || {}).map(([k, v]) => (
                      <div key={k} className="grid grid-cols-3 gap-2 py-0.5 border-b border-white/5">
                        <span className="text-cyan-300">{k}</span>
                        <span className="col-span-2 text-gray-300 break-all">{String(v)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-6 bg-black/40 border border-white/5 rounded-xl text-xs text-gray-400 text-center">
                  Haz clic en "Auditar Payload Actual" para inspeccionar los encabezados RFC 5322 generados para el asunto y mensaje configurados.
                </div>
              )}
            </div>

            <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                <UserCheck className="w-4 h-4" /> Flujo de Envío Controlado (10 Pasos — Regla de Oro)
              </h3>
              <p className="text-xs text-gray-400">
                IA analiza, valida y recomienda; el Operador Humano autoriza de forma obligatoria antes de ejecutar envíos a entidades críticas.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                {trustPipeline?.controlledFlowSteps?.map((step: string, idx: number) => (
                  <div
                    key={idx}
                    className={`p-2.5 rounded-lg border font-mono text-[11px] ${
                      idx === 7
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-300 font-bold'
                        : 'bg-black/40 border-white/5 text-slate-200'
                    }`}
                  >
                    {step}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
              <Terminal className="w-4 h-4" /> Hoja de Ruta — Luminax Corporate Transaction Validator (5 Etapas)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
              {validator?.validatorRoadmap?.map((stage: any) => (
                <div key={stage.step} className="p-4 bg-black/40 border border-white/10 rounded-xl flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className="text-cyan-300 font-bold">Etapa 0{stage.step}</span>
                      <span className="text-emerald-400">{stage.status}</span>
                    </div>
                    <h4 className="text-xs font-semibold text-slate-100 leading-snug">{stage.title}</h4>
                  </div>
                  <p className="text-[11px] text-gray-400 leading-relaxed">{stage.detail}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
              <Terminal className="w-4 h-4" /> Bitácora de Auditoría MIME RFC 5322
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-gray-400 text-[11px]">
                    <th className="py-2.5 px-3">Hora</th>
                    <th className="py-2.5 px-3">Destinatario</th>
                    <th className="py-2.5 px-3">Asunto</th>
                    <th className="py-2.5 px-3 text-right">Score MIME</th>
                    <th className="py-2.5 px-3 text-right">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {validator?.mimeValidations?.map((m: any) => (
                    <tr key={m.id} className="hover:bg-white/[0.02]">
                      <td className="py-2 px-3 font-mono tabular-nums text-[11px] text-gray-400">
                        {new Date(m.timestamp).toLocaleTimeString()}
                      </td>
                      <td className="py-2 px-3 font-mono text-cyan-300">{m.recipient}</td>
                      <td className="py-2 px-3 text-slate-200 truncate max-w-xs">{m.subject}</td>
                      <td className="py-2 px-3 font-mono tabular-nums text-right text-emerald-400">{m.mime_score}%</td>
                      <td className="py-2 px-3 font-mono text-[11px] text-right text-slate-300">{m.validation_status}</td>
                    </tr>
                  ))}
                  {(!validator?.mimeValidations || validator.mimeValidations.length === 0) && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-gray-500">
                        Sin validaciones MIME registradas todavía. Ejecuta "Auditar Payload Actual" o envía una notificación.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
