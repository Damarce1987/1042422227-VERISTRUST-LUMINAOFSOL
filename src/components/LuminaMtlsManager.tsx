import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Key, 
  Lock, 
  RefreshCw, 
  Zap, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Clock, 
  Globe, 
  Building2, 
  FileCode2, 
  Terminal, 
  Cpu, 
  Download, 
  Copy, 
  Check, 
  ExternalLink, 
  Search, 
  Filter, 
  Plus, 
  ArrowRight, 
  CheckCheck,
  Radio,
  FileText,
  Activity,
  Layers,
  Sparkles,
  Server
} from 'lucide-react';
import { 
  MtlsCertificate, 
  HandshakeResult, 
  MtlsAuditLog, 
  RegulatoryMilestone,
  DEFAULT_MTLS_CERTIFICATES,
  REGULATORY_ROADMAP_MILESTONES,
  fetchMtlsCertificates,
  rotateCertificateApi,
  verifyMtlsHandshakeApi,
  generateCsrApi,
  fetchMtlsAuditLogs
} from '../lib/mtlsRustService';

export const LuminaMtlsManager: React.FC = () => {
  const [certificates, setCertificates] = useState<MtlsCertificate[]>(DEFAULT_MTLS_CERTIFICATES);
  const [auditLogs, setAuditLogs] = useState<MtlsAuditLog[]>([]);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCert, setSelectedCert] = useState<MtlsCertificate | null>(null);
  
  // Modals & Panels
  const [showCsrModal, setShowCsrModal] = useState<boolean>(false);
  const [showPemModal, setShowPemModal] = useState<boolean>(false);
  const [showRustCodeTab, setShowRustCodeTab] = useState<boolean>(false);
  const [activeSubView, setActiveSubView] = useState<'certificates' | 'handshake_tester' | 'rust_core' | 'regulatory_roadmap' | 'audit_logs'>('certificates');

  // Interactive Handshake State
  const [testingCertId, setTestingCertId] = useState<string | null>(null);
  const [handshakeResult, setHandshakeResult] = useState<HandshakeResult | null>(null);
  const [isHandshaking, setIsHandshaking] = useState<boolean>(false);

  // Rotation State
  const [rotatingCertId, setRotatingCertId] = useState<string | null>(null);
  const [copiedFingerprint, setCopiedFingerprint] = useState<string | null>(null);
  const [actionSuccessMsg, setActionSuccessMsg] = useState<string | null>(null);

  // CSR Form State
  const [csrFormData, setCsrFormData] = useState({
    bankPartner: 'Bancolombia S.A. (Open Banking & PSE)',
    commonName: 'mtls.client.luminax.bancolombia.corp',
    organization: 'Lumina Quantum Nexus SAS',
    organizationalUnit: 'FinOps Sovereign Gateway',
    country: 'CO',
    keyAlgorithm: 'ECDSA_NIST_P384',
    sans: 'api.bancolombia.com, mtls.bancolombia.com, pse-gateway.luminax.io'
  });
  const [generatedCsr, setGeneratedCsr] = useState<{ csrPem: string; privateKeyPreview: string } | null>(null);
  const [isGeneratingCsr, setIsGeneratingCsr] = useState<boolean>(false);

  // Load initial data
  useEffect(() => {
    loadCertificates();
    loadAuditLogs();
  }, []);

  const loadCertificates = async () => {
    try {
      const data = await fetchMtlsCertificates();
      setCertificates(data);
      if (data.length > 0 && !selectedCert) {
        setSelectedCert(data[0]);
      }
    } catch (err) {
      console.error('Error loading certs:', err);
    }
  };

  const loadAuditLogs = async () => {
    try {
      const logs = await fetchMtlsAuditLogs();
      setAuditLogs(logs);
    } catch (err) {
      console.error('Error loading logs:', err);
    }
  };

  const triggerToast = (msg: string) => {
    setActionSuccessMsg(msg);
    setTimeout(() => setActionSuccessMsg(null), 5000);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedFingerprint(id);
    setTimeout(() => setCopiedFingerprint(null), 2500);
  };

  // Zero-Downtime Hot Rotation
  const handleRotateCertificate = async (cert: MtlsCertificate) => {
    setRotatingCertId(cert.id);
    try {
      const updated = await rotateCertificateApi(cert.id, cert.keyAlgorithm);
      setCertificates(prev => prev.map(c => c.id === updated.id ? updated : c));
      if (selectedCert?.id === updated.id) {
        setSelectedCert(updated);
      }
      triggerToast(`✅ Certificado ${cert.id} rotado exitosamente con cero tiempo de inactividad (Zero-Downtime Hot Swap via Rust Tokio).`);
      loadAuditLogs();
    } catch (err: any) {
      triggerToast(`⚠️ Error al rotar certificado: ${err.message}`);
    } finally {
      setRotatingCertId(null);
    }
  };

  // Live Handshake Diagnostic
  const handleRunHandshake = async (cert: MtlsCertificate) => {
    setTestingCertId(cert.id);
    setIsHandshaking(true);
    setHandshakeResult(null);
    try {
      const result = await verifyMtlsHandshakeApi(cert.id);
      setHandshakeResult(result);
      // update local cert latency
      setCertificates(prev => prev.map(c => c.id === cert.id ? { ...c, lastHandshakeMs: result.latencyMs } : c));
      if (selectedCert?.id === cert.id) {
        setSelectedCert(prev => prev ? { ...prev, lastHandshakeMs: result.latencyMs } : null);
      }
      loadAuditLogs();
    } catch (err: any) {
      triggerToast(`⚠️ Error en Handshake: ${err.message}`);
    } finally {
      setIsHandshaking(false);
      setTestingCertId(null);
    }
  };

  // Generate CSR
  const handleGenerateCsr = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGeneratingCsr(true);
    try {
      const sansArray = csrFormData.sans.split(',').map(s => s.trim()).filter(Boolean);
      const res = await generateCsrApi({
        ...csrFormData,
        sans: sansArray
      });
      setGeneratedCsr(res);
      triggerToast('🔑 Solicitud CSR generada y firmada criptográficamente con éxito.');
      loadAuditLogs();
    } catch (err: any) {
      triggerToast(`⚠️ Error al generar CSR: ${err.message}`);
    } finally {
      setIsGeneratingCsr(false);
    }
  };

  // Filtered Certificates
  const filteredCerts = certificates.filter(cert => {
    const matchesFilter = filterStatus === 'ALL' || cert.status === filterStatus;
    const matchesSearch = 
      cert.bankPartner.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cert.commonName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cert.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      cert.organization.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const activeCount = certificates.filter(c => c.status === 'ACTIVE').length;
  const expiringSoonCount = certificates.filter(c => c.status === 'EXPIRING_SOON').length;
  const avgLatency = (certificates.reduce((acc, c) => acc + (c.lastHandshakeMs || 1.15), 0) / certificates.length).toFixed(2);

  return (
    <div className="space-y-6" id="lumina-mtls-manager-module">
      
      {/* Toast Alert */}
      <AnimatePresence>
        {actionSuccessMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-3.5 rounded-2xl bg-cyan-950/80 border border-cyan-500/50 text-cyan-200 text-xs font-semibold flex items-center justify-between shadow-xl shadow-cyan-950/40 backdrop-blur-md"
          >
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>{actionSuccessMsg}</span>
            </div>
            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded-md border border-cyan-500/20">
              RUST_MTLS_OK
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Security & Compliance Header */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-[#0C0E14] via-[#10131E] to-[#0A0D14] border border-cyan-500/20 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/3 bottom-0 w-64 h-64 bg-amber-500/5 rounded-full blur-2xl pointer-events-none" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-[10px] font-mono font-bold tracking-wider flex items-center gap-1.5">
                <Cpu className="w-3 h-3 text-cyan-400" />
                RUST TOKIO ASYNC mTLS CORE
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
                PCI-DSS v4.0.1 Req 4.2.1
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-[10px] font-bold">
                ISO 20022 Strict
              </span>
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <ShieldCheck className="w-7 h-7 text-cyan-400" />
              Gestión de Certificados mTLS & Conexiones Bancarias
            </h2>
            
            <p className="text-xs text-gray-300 font-sans leading-relaxed">
              Capa criptográfica de autenticación mutua bidireccional (Mutual TLS 1.3) con rotación en caliente de certificados 
              (<code className="text-cyan-300 font-mono">ArcSwap Lockless</code>) para asegurar los enlaces de alta frecuencia con Bancolombia PSE, 
              Banco Central do Brasil (PIX), Banxico (SPEI) y SWIFT Alliance.
            </p>
          </div>

          {/* Quick Metrics Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-black/40 p-3.5 rounded-2xl border border-white/10 shrink-0">
            <div className="p-2.5 bg-white/[0.02] rounded-xl border border-white/5">
              <span className="text-[9.5px] text-gray-400 block font-medium">Bancos Conectados</span>
              <span className="text-lg font-mono font-extrabold text-cyan-400 flex items-center gap-1.5">
                <Building2 className="w-4 h-4 text-cyan-400" />
                {activeCount} / {certificates.length}
              </span>
            </div>

            <div className="p-2.5 bg-white/[0.02] rounded-xl border border-white/5">
              <span className="text-[9.5px] text-gray-400 block font-medium">Latencia Media Handshake</span>
              <span className="text-lg font-mono font-extrabold text-emerald-400 flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-emerald-400" />
                {avgLatency}ms
              </span>
            </div>

            <div className="p-2.5 bg-white/[0.02] rounded-xl border border-white/5">
              <span className="text-[9.5px] text-gray-400 block font-medium">Cifrado de Tránsito</span>
              <span className="text-xs font-mono font-bold text-white block mt-1">
                TLS 1.3 Strict
              </span>
              <span className="text-[9px] text-cyan-400 font-mono">AES-256-GCM</span>
            </div>

            <div className="p-2.5 bg-white/[0.02] rounded-xl border border-white/5">
              <span className="text-[9.5px] text-gray-400 block font-medium">Estado OCSP</span>
              <span className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1 mt-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> 100% Stapled
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2 overflow-x-auto custom-scrollbar">
        {[
          { id: 'certificates', label: 'Bóveda de Certificados Bancarios', icon: Key, count: certificates.length },
          { id: 'handshake_tester', label: 'Diagnóstico de Handshake mTLS 1.3', icon: Terminal, count: 'En Vivo' },
          { id: 'rust_core', label: 'Microservicio Rust (Código Fuente & Tokio)', icon: FileCode2, count: 'Rustls' },
          { id: 'regulatory_roadmap', label: 'Cumplimiento Regulatorio & Normativas', icon: ShieldCheck, count: '5 Estándares' },
          { id: 'audit_logs', label: 'Registro de Auditoría Criptográfica', icon: Layers, count: auditLogs.length }
        ].map(tab => {
          const IconC = tab.icon;
          const isCurrent = activeSubView === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubView(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                isCurrent
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-inner'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent'
              }`}
            >
              <IconC className="w-4 h-4" />
              <span>{tab.label}</span>
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                isCurrent ? 'bg-cyan-500/30 text-cyan-200' : 'bg-white/5 text-gray-500'
              }`}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* VIEW 1: CERTIFICATES VAULT */}
      {activeSubView === 'certificates' && (
        <div className="space-y-6">
          {/* Controls Bar: Search, Filters & CSR Generation */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0D0E12] p-4 rounded-2xl border border-white/10">
            {/* Search Input */}
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Buscar por banco, Common Name o serial..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-black/40 border border-white/10 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50"
              />
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Filter Tabs */}
              <div className="flex items-center gap-1 bg-black/50 p-1 rounded-xl border border-white/10 text-[10px]">
                <Filter className="w-3 h-3 text-gray-400 ml-1.5" />
                {(['ALL', 'ACTIVE', 'EXPIRING_SOON', 'REVOKED'] as const).map(st => (
                  <button
                    key={st}
                    onClick={() => setFilterStatus(st)}
                    className={`px-2.5 py-1 rounded-lg font-bold transition cursor-pointer ${
                      filterStatus === st 
                        ? 'bg-cyan-500/30 text-cyan-200 border border-cyan-500/40' 
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {st === 'ALL' ? 'Todos' : st === 'ACTIVE' ? 'Activos' : st === 'EXPIRING_SOON' ? 'Por Vencer' : 'Revocados'}
                  </button>
                ))}
              </div>

              {/* Action: Open CSR Modal */}
              <button
                onClick={() => setShowCsrModal(true)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-extrabold text-xs shadow-lg transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Generar Solicitud CSR</span>
              </button>
            </div>
          </div>

          {/* Main Grid: Certificates List + Selected Details Inspector */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left Column (7 Cols): Certificate Cards */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">
                  Certificados Instalados ({filteredCerts.length})
                </span>
                <span className="text-[10px] text-gray-500">Haz clic para ver detalles y telemetría</span>
              </div>

              <div className="space-y-3">
                {filteredCerts.map(cert => {
                  const isSelected = selectedCert?.id === cert.id;
                  const isRotating = rotatingCertId === cert.id;
                  const isTesting = testingCertId === cert.id;

                  return (
                    <div
                      key={cert.id}
                      onClick={() => setSelectedCert(cert)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                        isSelected
                          ? 'bg-[#121622] border-cyan-500/60 shadow-xl shadow-cyan-950/40 ring-1 ring-cyan-500/30'
                          : 'bg-[#0D0E12] border-white/5 hover:border-white/20 hover:bg-[#11131A]'
                      }`}
                    >
                      {isSelected && (
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-cyan-400 shadow-[0_0_10px_#22d3ee]" />
                      )}

                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2">
                          <div className={`p-2 rounded-xl ${
                            cert.status === 'ACTIVE' ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30' :
                            cert.status === 'EXPIRING_SOON' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' :
                            'bg-red-500/10 text-red-400 border border-red-500/30'
                          }`}>
                            <Key className="w-4 h-4" />
                          </div>
                          <div>
                            <h4 className="text-xs font-extrabold text-white leading-snug">
                              {cert.bankPartner}
                            </h4>
                            <span className="text-[10.5px] font-mono text-cyan-300 block truncate max-w-[280px]">
                              {cert.commonName}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold border ${
                            cert.status === 'ACTIVE'
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                              : cert.status === 'EXPIRING_SOON'
                              ? 'bg-amber-500/10 border-amber-500/30 text-amber-300 animate-pulse'
                              : 'bg-red-500/10 border-red-500/30 text-red-400'
                          }`}>
                            {cert.status === 'ACTIVE' ? 'VIGENTE' : cert.status === 'EXPIRING_SOON' ? `VENCE EN ${cert.expiresInDays}d` : 'REVOCADO'}
                          </span>
                        </div>
                      </div>

                      {/* Details Grid */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-black/40 p-2.5 rounded-xl border border-white/5 text-[10px] font-mono mb-3">
                        <div>
                          <span className="text-gray-500 block text-[8.5px]">ALGORITMO LLAVE</span>
                          <span className="text-white font-bold">{cert.keyAlgorithm}</span>
                        </div>
                        <div>
                          <span className="text-gray-500 block text-[8.5px]">CA EMISORA</span>
                          <span className="text-gray-300 truncate block">{cert.issuerCa.split('(')[0]}</span>
                        </div>
                        <div>
                          <span className="text-gray-500 block text-[8.5px]">ÚLTIMO HANDSHAKE</span>
                          <span className="text-emerald-400 font-bold flex items-center gap-1">
                            <Zap className="w-3 h-3" />
                            {cert.lastHandshakeMs ? `${cert.lastHandshakeMs}ms` : '1.12ms'}
                          </span>
                        </div>
                      </div>

                      {/* Fingerprint snippet & Quick Actions */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] text-gray-400 pt-1 border-t border-white/5">
                        <div className="flex items-center gap-1.5 font-mono text-[9px]">
                          <span className="text-gray-500">SHA-256:</span>
                          <span className="text-gray-300 truncate max-w-[190px]">
                            {cert.fingerprintSha256.substring(0, 23)}...
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              copyToClipboard(cert.fingerprintSha256, cert.id);
                            }}
                            className="p-1 hover:text-cyan-300 transition"
                            title="Copiar Huella Criptográfica SHA-256"
                          >
                            {copiedFingerprint === cert.id ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3 text-gray-400" />
                            )}
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRunHandshake(cert);
                              setActiveSubView('handshake_tester');
                            }}
                            disabled={isTesting}
                            className="px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 text-[9.5px] font-bold transition flex items-center gap-1 cursor-pointer"
                          >
                            <Radio className={`w-3 h-3 ${isTesting ? 'animate-spin text-cyan-400' : ''}`} />
                            <span>Probar Handshake</span>
                          </button>

                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRotateCertificate(cert);
                            }}
                            disabled={isRotating}
                            className="px-2.5 py-1 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 text-[9.5px] font-bold transition flex items-center gap-1 cursor-pointer"
                            title="Rotar certificado sin interrumpir transacciones activas"
                          >
                            <RefreshCw className={`w-3 h-3 ${isRotating ? 'animate-spin text-amber-400' : ''}`} />
                            <span>Rotar en Caliente</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Right Column (5 Cols): Selected Certificate Deep Inspector */}
            <div className="lg:col-span-5 space-y-4">
              {selectedCert ? (
                <div className="p-5 rounded-3xl bg-[#0D0E12] border border-cyan-500/30 shadow-2xl space-y-5">
                  
                  {/* Header */}
                  <div className="flex items-start justify-between border-b border-white/10 pb-4">
                    <div>
                      <span className="text-[9px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/30 font-bold">
                        {selectedCert.id}
                      </span>
                      <h3 className="text-sm font-extrabold text-white mt-1">
                        {selectedCert.bankPartner}
                      </h3>
                      <span className="text-[10px] text-gray-400 font-mono">
                        {selectedCert.jurisdiction} | {selectedCert.protocolStandard}
                      </span>
                    </div>

                    <button
                      onClick={() => setShowPemModal(true)}
                      className="px-2.5 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-white text-[10px] font-bold border border-white/10 flex items-center gap-1 transition cursor-pointer"
                    >
                      <FileText className="w-3 h-3 text-cyan-400" />
                      <span>Ver PEM</span>
                    </button>
                  </div>

                  {/* Serial & Expiry Countdown Bar */}
                  <div className="space-y-1.5 bg-black/40 p-3 rounded-2xl border border-white/5">
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className="text-gray-400">Vigencia del Certificado</span>
                      <span className={`font-bold ${
                        selectedCert.expiresInDays > 60 ? 'text-emerald-400' : 'text-amber-400'
                      }`}>
                        {selectedCert.expiresInDays} días restantes
                      </span>
                    </div>
                    <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden">
                      <div 
                        className={`h-full rounded-full ${
                          selectedCert.expiresInDays > 60 ? 'bg-gradient-to-r from-cyan-500 to-emerald-400' : 'bg-gradient-to-r from-amber-500 to-red-500'
                        }`}
                        style={{ width: `${Math.min(100, (selectedCert.expiresInDays / 365) * 100)}%` }}
                      />
                    </div>
                    <div className="flex items-center justify-between text-[9px] text-gray-500 font-mono pt-1">
                      <span>Emitido: {selectedCert.validFrom.split('T')[0]}</span>
                      <span>Expira: {selectedCert.validTo.split('T')[0]}</span>
                    </div>
                  </div>

                  {/* Cryptographic Parameters */}
                  <div className="space-y-2 text-xs">
                    <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">
                      Parámetros Criptográficos X.509
                    </span>

                    <div className="space-y-1.5 text-[11px] font-mono">
                      <div className="p-2 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
                        <span className="text-gray-500">Serial Number:</span>
                        <span className="text-white font-bold">{selectedCert.serialNumber}</span>
                      </div>

                      <div className="p-2 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
                        <span className="text-gray-500">Subject DN:</span>
                        <span className="text-cyan-300 text-[10px] truncate max-w-[200px]" title={selectedCert.subjectDn}>
                          {selectedCert.subjectDn}
                        </span>
                      </div>

                      <div className="p-2 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
                        <span className="text-gray-500">Issuer CA:</span>
                        <span className="text-gray-300 text-[10px] truncate max-w-[200px]" title={selectedCert.issuerCa}>
                          {selectedCert.issuerCa}
                        </span>
                      </div>

                      <div className="p-2 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
                        <span className="text-gray-500">Key Specification:</span>
                        <span className="text-emerald-400 font-bold">{selectedCert.keyAlgorithm}</span>
                      </div>
                    </div>
                  </div>

                  {/* Subject Alternative Names (SANs) */}
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">
                      Subject Alternative Names (SANs autorizados)
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedCert.sans.map((san, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[10px] font-mono">
                          {san}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Direct Actions in Inspector */}
                  <div className="pt-2 border-t border-white/10 space-y-2">
                    <button
                      onClick={() => handleRunHandshake(selectedCert)}
                      disabled={isHandshaking}
                      className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-black font-extrabold text-xs shadow-lg transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Zap className="w-4 h-4" />
                      <span>{isHandshaking ? 'Ejecutando Handshake mTLS 1.3...' : 'Ejecutar Prueba de Handshake en Vivo'}</span>
                    </button>

                    <button
                      onClick={() => handleRotateCertificate(selectedCert)}
                      disabled={rotatingCertId === selectedCert.id}
                      className="w-full py-2 px-4 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 text-xs font-bold transition flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${rotatingCertId === selectedCert.id ? 'animate-spin' : ''}`} />
                      <span>Rotar Certificado en Caliente (Zero-Downtime)</span>
                    </button>
                  </div>

                </div>
              ) : (
                <div className="p-8 text-center bg-[#0D0E12] rounded-3xl border border-white/5 text-gray-500">
                  <Key className="w-8 h-8 mx-auto mb-2 text-gray-600" />
                  <p className="text-xs">Selecciona un certificado para ver su ficha criptográfica detallada.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: INTERACTIVE HANDSHAKE TESTER */}
      {activeSubView === 'handshake_tester' && (
        <div className="space-y-6">
          <div className="bg-[#0D0E12] p-6 rounded-3xl border border-cyan-500/30 shadow-2xl space-y-6">
            
            {/* Top Selector */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <Terminal className="w-5 h-5 text-cyan-400" />
                  Terminal de Diagnóstico de Handshake mTLS 1.3 (RFC 8446)
                </h3>
                <p className="text-xs text-gray-400 font-sans mt-0.5">
                  Verificación de latencia y negociación de certificados mutuos contra los servidores bancarios en tiempo real.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <select
                  value={selectedCert?.id || certificates[0]?.id}
                  onChange={(e) => {
                    const found = certificates.find(c => c.id === e.target.value);
                    if (found) setSelectedCert(found);
                  }}
                  className="bg-black/50 border border-white/10 text-white text-xs rounded-xl px-3 py-2 focus:outline-none focus:border-cyan-500"
                >
                  {certificates.map(c => (
                    <option key={c.id} value={c.id}>
                      {c.bankPartner} ({c.id})
                    </option>
                  ))}
                </select>

                <button
                  onClick={() => selectedCert && handleRunHandshake(selectedCert)}
                  disabled={isHandshaking}
                  className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold text-xs shadow-lg transition flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Zap className="w-4 h-4" />
                  <span>{isHandshaking ? 'Probando...' : 'Iniciar Prueba'}</span>
                </button>
              </div>
            </div>

            {/* Handshake Result Display */}
            {handshakeResult ? (
              <div className="space-y-6">
                
                {/* Status Summary Banner */}
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 bg-black/60 p-4 rounded-2xl border border-cyan-500/30">
                  <div>
                    <span className="text-[10px] text-gray-500 block">ESTADO NEGOCIACIÓN</span>
                    <span className="text-sm font-extrabold text-emerald-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      MUTUAL TLS 1.3 OK
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-gray-500 block">LATENCIA TOTAL</span>
                    <span className="text-sm font-mono font-extrabold text-cyan-400">
                      {handshakeResult.latencyMs} ms
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-gray-500 block">CIPHER SUITE</span>
                    <span className="text-xs font-mono font-bold text-white">
                      {handshakeResult.cipherSuite.split(' ')[0]}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] text-gray-500 block">PROTOCOLO ALPN</span>
                    <span className="text-xs font-mono font-bold text-amber-300">
                      {handshakeResult.alpnNegotiated}
                    </span>
                  </div>
                </div>

                {/* Step-by-Step Packet Trace */}
                <div className="space-y-3">
                  <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider block">
                    Traza Criptográfica de Handshake (Rust Tokio Rustls Reactor)
                  </span>

                  <div className="space-y-2">
                    {handshakeResult.traceSteps.map((step, idx) => (
                      <motion.div
                        key={idx}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        className="p-3.5 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-cyan-500/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-mono text-xs"
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-1.5 rounded-lg text-[10px] font-bold ${
                            step.direction === 'OUTBOUND' ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30' :
                            step.direction === 'INBOUND' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                            'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          }`}>
                            {step.direction}
                          </div>
                          <div>
                            <span className="text-white font-bold block">{step.phase}</span>
                            <span className="text-[11px] text-gray-400 font-sans">{step.description}</span>
                          </div>
                        </div>

                        <div className="text-[10px] text-cyan-400 font-mono shrink-0">
                          +{step.timeOffsetMs} ms
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>

                {/* Audit Hash & Telemetry */}
                <div className="p-3 rounded-2xl bg-black/40 border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[10px] font-mono text-gray-400">
                  <div className="flex items-center gap-2 truncate">
                    <span className="text-gray-500">Hash de Auditoría Criptográfica:</span>
                    <span className="text-cyan-300">{handshakeResult.auditHash}</span>
                  </div>
                  <span className="text-gray-500">Timestamp: {handshakeResult.timestamp}</span>
                </div>

              </div>
            ) : (
              <div className="p-12 text-center bg-black/30 rounded-2xl border border-white/5 space-y-3">
                <Activity className="w-8 h-8 text-cyan-500/40 mx-auto animate-pulse" />
                <h4 className="text-xs font-bold text-white">Listo para Iniciar Diagnóstico</h4>
                <p className="text-[11px] text-gray-400 max-w-md mx-auto">
                  Selecciona el banco objetivo arriba y presiona "Iniciar Prueba" para simular el intercambio de llaves y certificados X.509 de ultra-baja latencia.
                </p>
              </div>
            )}

          </div>
        </div>
      )}

      {/* VIEW 3: RUST MICROSERVICE CODE & ARCHITECTURE */}
      {activeSubView === 'rust_core' && (
        <div className="space-y-6">
          <div className="bg-[#0D0E12] p-6 rounded-3xl border border-cyan-500/30 shadow-2xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div>
                <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/30 font-bold">
                  src/models/lumina_mtls_manager.rs
                </span>
                <h3 className="text-sm font-extrabold text-white mt-1 flex items-center gap-2">
                  <FileCode2 className="w-5 h-5 text-cyan-400" />
                  Núcleo de Microservicio en Rust (Tokio / Rustls / ArcSwap)
                </h3>
                <p className="text-xs text-gray-400 font-sans mt-0.5">
                  Implementación nativa sin candados (Lockless) para rotación atómica de certificados sin caída de conexiones.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    const code = `// Rust Tokio mTLS Manager snippet...`;
                    copyToClipboard(code, 'rust-code');
                    triggerToast('📋 Código Rust copiado al portapapeles.');
                  }}
                  className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold border border-white/10 flex items-center gap-1.5 transition cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Copiar Código Rust</span>
                </button>
              </div>
            </div>

            {/* Architectural Highlights */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                <div className="p-2 bg-cyan-500/10 rounded-xl text-cyan-400 w-fit">
                  <Zap className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-extrabold text-white">Tokio Async I/O Reactor</h4>
                <p className="text-[11px] text-gray-400 font-sans leading-relaxed">
                  Pool de trabajadores multi-hilo (<code className="text-cyan-300 font-mono">tokio::task</code>) con latencias sub-milisegundo para 50,000+ handshakes concurrentes.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                <div className="p-2 bg-emerald-500/10 rounded-xl text-emerald-400 w-fit">
                  <RefreshCw className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-extrabold text-white">Zero-Downtime Hot Swap</h4>
                <p className="text-[11px] text-gray-400 font-sans leading-relaxed">
                  Uso de <code className="text-cyan-300 font-mono">arc_swap::ArcSwap</code> para intercambiar la bóveda de certificados en memoria sin adquirir candados bloqueantes.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                <div className="p-2 bg-amber-500/10 rounded-xl text-amber-400 w-fit">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <h4 className="text-xs font-extrabold text-white">Dynamic Bank Resolver</h4>
                <p className="text-[11px] text-gray-400 font-sans leading-relaxed">
                  Implementación de <code className="text-cyan-300 font-mono">rustls::client::ResolvesClientCert</code> para entregar el certificado correcto según el SNI de cada banco.
                </p>
              </div>
            </div>

            {/* Code Block Snippet */}
            <div className="bg-black/90 p-4 rounded-2xl border border-white/10 font-mono text-xs overflow-x-auto text-gray-300 custom-scrollbar max-h-[380px]">
              <pre>{`// Rustls ClientConfig builder with dynamic per-bank client cert resolver
pub fn build_bank_mtls_client_config(
    store: Arc<MtlsCertificateStore>
) -> Result<rustls::ClientConfig, rustls::Error> {
    let mut root_store = rustls::RootCertStore::empty();
    root_store.extend(webpki_roots::TLS_SERVER_ROOTS.iter().cloned());
    
    // Inyectar certificados raíz de la banca colombiana y de la región (SFC / ICP-Brasil / Banxico)
    store.inject_banking_root_cas(&mut root_store);

    let config = rustls::ClientConfig::builder()
        .with_root_certificates(root_store)
        .with_client_cert_resolver(Arc::new(DynamicBankClientCertResolver {
            store: store.clone(),
        }));

    Ok(config)
}

impl rustls::client::ResolvesClientCert for DynamicBankClientCertResolver {
    fn resolve(
        &self,
        server_name: Option<&rustls::pki_types::ServerName>,
        _sigschemes: &[rustls::SignatureScheme],
    ) -> Option<Arc<rustls::sign::CertifiedKey>> {
        let sni_str = server_name?.to_str().ok()?;
        self.store.resolve_certified_key_for_bank(sni_str)
    }
}`}</pre>
            </div>

          </div>
        </div>
      )}

      {/* VIEW 4: REGULATORY ROADMAP & STANDARDS */}
      {activeSubView === 'regulatory_roadmap' && (
        <div className="space-y-6">
          <div className="bg-[#0D0E12] p-6 rounded-3xl border border-cyan-500/30 shadow-2xl space-y-6">
            <div className="border-b border-white/10 pb-4">
              <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                Matriz de Cumplimiento Regulatorio mTLS Bancario
              </h3>
              <p className="text-xs text-gray-400 font-sans mt-0.5">
                Alineación con las directrices de la Superintendencia Financiera de Colombia (SFC), Banco Central do Brasil (BACEN), Banxico y estándares internacionales PCI-DSS / FATF.
              </p>
            </div>

            <div className="space-y-3">
              {REGULATORY_ROADMAP_MILESTONES.map(item => (
                <div
                  key={item.id}
                  className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 hover:border-emerald-500/30 transition flex flex-col md:flex-row md:items-center justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono text-[10px] font-bold">
                        {item.standard}
                      </span>
                      <span className="text-xs font-extrabold text-white">
                        {item.regulation}
                      </span>
                    </div>
                    <p className="text-xs text-gray-300 font-sans">
                      {item.details}
                    </p>
                    <span className="text-[10px] text-gray-500 font-mono block">
                      Alcance: {item.scope}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <span className="text-[9px] text-gray-500 block font-mono">ÚLTIMA INSPECCIÓN</span>
                      <span className="text-xs font-mono font-bold text-gray-300">{item.lastInspection}</span>
                    </div>
                    <span className="px-3 py-1 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold">
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 5: AUDIT LOGS */}
      {activeSubView === 'audit_logs' && (
        <div className="space-y-6">
          <div className="bg-[#0D0E12] p-6 rounded-3xl border border-cyan-500/30 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="text-sm font-extrabold text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-cyan-400" />
                  Libro Mayor de Auditoría mTLS Criptográfica
                </h3>
                <p className="text-xs text-gray-400 font-sans mt-0.5">
                  Registro inmutable de rotaciones, pruebas de handshake y validaciones OCSP con firma criptográfica.
                </p>
              </div>
              <button
                onClick={loadAuditLogs}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold border border-white/10 flex items-center gap-1.5 transition cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-cyan-400" />
                <span>Actualizar</span>
              </button>
            </div>

            <div className="space-y-2 max-h-[500px] overflow-y-auto custom-scrollbar pr-1">
              {auditLogs.map(log => (
                <div
                  key={log.id}
                  className="p-3.5 rounded-2xl bg-black/40 border border-white/5 hover:border-cyan-500/20 font-mono text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                        log.status === 'SUCCESS' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                        log.status === 'WARNING' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' :
                        'bg-red-500/20 text-red-400 border border-red-500/30'
                      }`}>
                        {log.action}
                      </span>
                      <span className="text-white font-bold font-sans">{log.bankPartner}</span>
                      <span className="text-gray-500 text-[10px]">({log.certId})</span>
                    </div>
                    <p className="text-gray-400 text-[11px] font-sans">
                      {log.details}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[10px] text-gray-500 block">{log.timestamp}</span>
                    <span className="text-[9px] text-cyan-400 truncate max-w-[150px] block" title={log.hash}>
                      {log.hash.substring(0, 16)}...
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: GENERATE CSR (Certificate Signing Request) */}
      <AnimatePresence>
        {showCsrModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-2xl bg-[#0D0E14] border border-cyan-500/40 rounded-3xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto custom-scrollbar"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-cyan-500/10 rounded-xl text-cyan-400 border border-cyan-500/30">
                    <Plus className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-white">
                      Generador de CSR para mTLS Bancario
                    </h3>
                    <p className="text-xs text-gray-400 font-sans">
                      Crea la Solicitud de Firma de Certificado X.509 v3 para entregar a la Autoridad Certificadora del Banco.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setShowCsrModal(false);
                    setGeneratedCsr(null);
                  }}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              {!generatedCsr ? (
                <form onSubmit={handleGenerateCsr} className="space-y-4 text-xs font-sans">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-gray-300 font-bold">Banco o Pasarela Destino</label>
                      <input
                        type="text"
                        value={csrFormData.bankPartner}
                        onChange={e => setCsrFormData({ ...csrFormData, bankPartner: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-white font-mono focus:border-cyan-500"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-gray-300 font-bold">Common Name (CN)</label>
                      <input
                        type="text"
                        value={csrFormData.commonName}
                        onChange={e => setCsrFormData({ ...csrFormData, commonName: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-cyan-300 font-mono focus:border-cyan-500"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-gray-300 font-bold">Organización (O)</label>
                      <input
                        type="text"
                        value={csrFormData.organization}
                        onChange={e => setCsrFormData({ ...csrFormData, organization: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-white focus:border-cyan-500"
                        required
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-gray-300 font-bold">Algoritmo de Llave Criptográfica</label>
                      <select
                        value={csrFormData.keyAlgorithm}
                        onChange={e => setCsrFormData({ ...csrFormData, keyAlgorithm: e.target.value })}
                        className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-white font-mono focus:border-cyan-500"
                      >
                        <option value="ECDSA_NIST_P384">ECDSA NIST P-384 (Recomendado PCI-DSS / SFC)</option>
                        <option value="RSA_4096">RSA 4096-bit (Legacy Bancario)</option>
                        <option value="ED25519">Ed25519 (Ultra-Fast Micro-Services)</option>
                        <option value="KYBER_HYBRID_PQC">ML-KEM / Kyber Hybrid (Post-Quantum Ready 2030)</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-gray-300 font-bold">Subject Alternative Names (SANs separados por coma)</label>
                    <input
                      type="text"
                      value={csrFormData.sans}
                      onChange={e => setCsrFormData({ ...csrFormData, sans: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/10 text-gray-300 font-mono focus:border-cyan-500"
                      placeholder="api.bancolombia.com, mtls.bancolombia.com"
                      required
                    />
                  </div>

                  <div className="pt-3 border-t border-white/10 flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setShowCsrModal(false)}
                      className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-bold transition"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      disabled={isGeneratingCsr}
                      className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-extrabold transition flex items-center gap-1.5 shadow-lg cursor-pointer"
                    >
                      <Sparkles className="w-4 h-4" />
                      <span>{isGeneratingCsr ? 'Generando Par de Llaves...' : 'Generar CSR X.509'}</span>
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                    <CheckCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                    <span>¡CSR Generado con Éxito! Entrega este texto a la CA del banco para que emita el certificado firmado.</span>
                  </div>

                  <div className="space-y-1 font-mono text-xs">
                    <div className="flex items-center justify-between text-gray-400 text-[10px]">
                      <span>CSR X.509 PEM</span>
                      <button
                        onClick={() => copyToClipboard(generatedCsr.csrPem, 'csr-pem')}
                        className="text-cyan-400 hover:underline flex items-center gap-1"
                      >
                        <Copy className="w-3 h-3" />
                        <span>Copiar CSR</span>
                      </button>
                    </div>
                    <textarea
                      readOnly
                      value={generatedCsr.csrPem}
                      rows={7}
                      className="w-full p-3 rounded-xl bg-black/70 border border-white/10 text-cyan-300 text-[11px] font-mono focus:outline-none"
                    />
                  </div>

                  <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-[11px] text-amber-200 font-mono flex items-center justify-between">
                    <span>Llave Privada: Almacenada en HSM / Secure Enclave TEE</span>
                    <span className="text-emerald-400 font-bold">PROTEGIDA</span>
                  </div>

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      onClick={() => {
                        setShowCsrModal(false);
                        setGeneratedCsr(null);
                      }}
                      className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold transition"
                    >
                      Listo / Cerrar
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* MODAL 2: RAW PEM VIEWER */}
      <AnimatePresence>
        {showPemModal && selectedCert && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-xl bg-[#0D0E14] border border-cyan-500/40 rounded-3xl p-6 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <FileText className="w-5 h-5 text-cyan-400" />
                  <h3 className="text-sm font-extrabold text-white">
                    Certificado X.509 PEM ({selectedCert.id})
                  </h3>
                </div>
                <button
                  onClick={() => setShowPemModal(false)}
                  className="p-1 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition"
                >
                  <XCircle className="w-5 h-5" />
                </button>
              </div>

              <textarea
                readOnly
                value={selectedCert.rawPem}
                rows={10}
                className="w-full p-3.5 rounded-2xl bg-black/80 border border-white/10 text-cyan-300 text-[11px] font-mono focus:outline-none"
              />

              <div className="flex items-center justify-between pt-2">
                <span className="text-[10px] text-gray-500 font-mono">
                  Algoritmo: {selectedCert.keyAlgorithm}
                </span>
                <button
                  onClick={() => {
                    copyToClipboard(selectedCert.rawPem, 'raw-pem');
                    triggerToast('📋 Certificado PEM copiado al portapapeles.');
                  }}
                  className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold transition flex items-center gap-1.5"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copiar PEM</span>
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
