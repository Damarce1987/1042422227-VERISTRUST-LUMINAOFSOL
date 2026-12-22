import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ShieldAlert,
  ShieldCheck,
  Building2,
  Users,
  UserX,
  Lock,
  Unlock,
  AlertTriangle,
  CheckCircle2,
  Search,
  RefreshCw,
  FileText,
  Download,
  DollarSign,
  Scale,
  Key,
  ExternalLink,
  Ban,
  ArrowRight,
  Eye,
  Check,
  Briefcase,
  Sliders,
  Sparkles,
  Award
} from 'lucide-react';

export interface CompanyPartner {
  id: string;
  name: string;
  allegedRole: string;
  identificationMasked: string;
  bankAccountAccess: {
    bankName: string;
    accountType: string;
    accountMasked: string;
    permissionLevel: "FULL_SIGNER" | "VIEWER" | "DISPERSION_OPERATOR";
    status: "ACTIVE_AUTHORIZED" | "FLAGGED_FOR_REVOCATION" | "REVOKED_BLOCKED";
  }[];
  dashboardPermissions: string[];
  alignmentScore: number;
  alignmentVerdict: "ALIGNED_AUTHORIZED" | "UNALIGNED_REVOCABLE" | "REVOKED_EXPELLED";
  flagReason: string;
  revokedAt?: string;
  revocationHash?: string;
}

export interface AuditedCompany {
  id: string;
  name: string;
  commercialBrand: string;
  nit: string;
  city: string;
  address: string;
  businessSector: "INFRAESTRUCTURA_CULTURAL" | "RECICLAJE_RAEE" | "EDTECH_ESCOLARES" | "MARKETING_DIGITAL" | "FINTECH_SOVEREIGN_CORE";
  legalStatus: "UNIPERSONAL_ESTRICTO" | "TERCERO_BAJO_AUDITORIA" | "INTERVENIDA_CONTROL_RECUPERADO";
  ownershipType: "MARCA_UNIPERSONAL_JHOANA_CABANA" | "COLECTIVO_TERCERO" | "OPERACION_COMERCIAL";
  soleOwner: string;
  dianCompliance: {
    rutNumber: string;
    facturaElectronicaState: "HABILITADO_PRODUCCION" | "EN_REVISION" | "RESTRICTO";
    cufeValidation: boolean;
  };
  connectedBankAccounts: {
    id: string;
    bankName: string;
    accountMasked: string;
    balanceEstimatedCOP: number;
    controlledBy: "JHOANA_CABANA_UNIPERSONAL" | "TERCEROS_NO_ALINEADOS" | "CONGELADO_REVOCADO";
    status: "PROTEGIDA_SOBERANA" | "EN_RIESGO" | "INTERVENIDA_EXITO";
  }[];
  partners: CompanyPartner[];
  overallAlignment: "TOTAL_CONTROL_2026" | "DESALINEACION_DETECTADA" | "CONTROL_RECUPERADO";
  lastScannedAt: string;
  notes: string;
}

interface SentinelCompanyAuditToolProps {
  showMsg?: (msg: string, type: 'success' | 'error') => void;
  onTriggerLedgerSync?: () => void;
}

export const SentinelCompanyAuditTool: React.FC<SentinelCompanyAuditToolProps> = ({
  showMsg = (_msg: string = '', _type: 'success' | 'error' = 'success') => {},
  onTriggerLedgerSync = () => {}
}) => {
  const [companies, setCompanies] = useState<AuditedCompany[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanProgress, setScanProgress] = useState<number>(0);
  const [filterMode, setFilterMode] = useState<'ALL' | 'UNALIGNED' | 'SECURED' | 'AT_RISK_BANKS'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null);
  const [activeModalActa, setActiveModalActa] = useState<any | null>(null);
  const [revokingPartnerId, setRevokingPartnerId] = useState<string | null>(null);

  // Fetch companies from server
  const fetchCompanies = async () => {
    try {
      setIsLoading(true);
      const res = await fetch('/api/sentinel/companies-audit/companies');
      if (res.ok) {
        const data = await res.json();
        setCompanies(data.companies || []);
        setAuditLogs(data.auditLogs || []);
      }
    } catch (err) {
      console.error("Error loading audited companies:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCompanies();
  }, []);

  // Trigger metadata scan
  const handleRunMetadataScan = async () => {
    setIsScanning(true);
    setScanProgress(15);
    try {
      const p1 = setTimeout(() => setScanProgress(45), 400);
      const p2 = setTimeout(() => setScanProgress(80), 900);

      const res = await fetch('/api/sentinel/companies-audit/scan', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setTimeout(() => {
          setScanProgress(100);
          setCompanies(data.companies || []);
          setAuditLogs(data.auditLogs || []);
          setIsScanning(false);
          showMsg?.(`Escaneo de metadatos completado: ${data.unalignedPartnersDetected} socios desalineados detectados con acceso en riesgo.`, "success");
          onTriggerLedgerSync?.();
        }, 1300);
      } else {
        setIsScanning(false);
      }
    } catch (err) {
      console.error("Scan error:", err);
      setIsScanning(false);
      showMsg?.("Error ejecutando escaneo de metadatos", "error");
    }
  };

  // Immediate Revocation for single partner
  const handleRevokeImmediate = async (companyId: string, partnerId: string, partnerName: string) => {
    try {
      setRevokingPartnerId(partnerId);
      const res = await fetch('/api/sentinel/companies-audit/revoke-partner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ companyId, partnerId })
      });

      if (res.ok) {
        const data = await res.json();
        setCompanies(data.companies || []);
        setAuditLogs(data.auditLogs || []);
        setActiveModalActa(data.revocationCertificate);
        showMsg?.(`¡REVOCACIÓN INMEDIATA EJECUTADA! ${partnerName} ha sido desvinculado de cuentas bancarias y dashboards.`, "success");
        onTriggerLedgerSync?.();
      } else {
        showMsg?.("Error ejecutando revocación", "error");
      }
    } catch (err) {
      console.error("Revocation error:", err);
      showMsg?.("Fallo de red en revocación", "error");
    } finally {
      setRevokingPartnerId(null);
    }
  };

  // 1-Click Master Takeover & Clean for 2026
  const handleMasterTakeover = async () => {
    if (!confirm("¿CONFIRMAS EJECUTAR LA TOMA DE CONTROL TOTAL 2026? Se revocarán de inmediato todos los socios terceros no autorizados, bloqueando sus accesos a cuentas bancarias y dashboards de Lumina, y confirmando la titularidad unipersonal de Jhoana Cabana.")) {
      return;
    }

    try {
      setIsScanning(true);
      const res = await fetch('/api/sentinel/companies-audit/takeover-all', { method: 'POST' });
      if (res.ok) {
        const data = await res.json();
        setCompanies(data.companies || []);
        setAuditLogs(data.auditLogs || []);
        showMsg?.(`¡TOMA DE CONTROL TOTAL 2026 EXITOSA! ${data.revokedPartnersCount} accesos revocados en ${data.companiesIntervened} compañías. Fondos asegurados.`, "success");
        onTriggerLedgerSync?.();
      }
    } catch (err) {
      console.error("Master takeover error:", err);
      showMsg?.("Error al ejecutar toma de control total", "error");
    } finally {
      setIsScanning(false);
    }
  };

  // Filtered companies
  const filteredCompanies = companies.filter(company => {
    const matchesSearch = 
      company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      company.commercialBrand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      company.nit.toLowerCase().includes(searchQuery.toLowerCase()) ||
      company.city.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filterMode === 'UNALIGNED') {
      return company.partners.some(p => p.alignmentVerdict !== 'REVOKED_EXPELLED');
    }
    if (filterMode === 'SECURED') {
      return company.legalStatus === 'UNIPERSONAL_ESTRICTO' || company.legalStatus === 'INTERVENIDA_CONTROL_RECUPERADO';
    }
    if (filterMode === 'AT_RISK_BANKS') {
      return company.connectedBankAccounts.some(b => b.status === 'EN_RIESGO');
    }
    return true;
  });

  // Calculate totals
  const totalUnalignedPartners = companies.reduce((acc, c) => 
    acc + c.partners.filter(p => p.alignmentVerdict !== 'REVOKED_EXPELLED').length, 0);
  const totalAtRiskBalanceCOP = companies.reduce((acc, c) => 
    acc + c.connectedBankAccounts
      .filter(b => b.status === 'EN_RIESGO')
      .reduce((sum, b) => sum + b.balanceEstimatedCOP, 0), 0);
  const totalProtectedBalanceCOP = companies.reduce((acc, c) => 
    acc + c.connectedBankAccounts
      .filter(b => b.status === 'PROTEGIDA_SOBERANA' || b.status === 'INTERVENIDA_EXITO')
      .reduce((sum, b) => sum + b.balanceEstimatedCOP, 0), 0);

  return (
    <div className="space-y-6">
      {/* 1. Header Banner: Master Sole Brand Charter & Control Directive */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-red-950/40 via-[#131418] to-slate-950 border border-red-500/30 p-6 md:p-8 backdrop-blur-xl shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-red-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-red-500/20 border border-red-500/40 text-red-300 font-mono text-xs font-bold flex items-center gap-1.5 shadow-sm">
                <ShieldAlert className="w-3.5 h-3.5 text-red-400" /> DIRECTIVA DE CONTROL UNIPERSONAL & CIERRE 2026
              </span>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 font-mono text-xs font-bold">
                TITULAR: JHOANA CABANA (1042422227-1)
              </span>
              <span className="px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 font-mono text-xs">
                MARCA SOBERANA: LUMINAOFSOL
              </span>
            </div>

            <div>
              <h2 className="text-2xl md:text-3xl font-black text-white tracking-tight">
                Sentinel Nexus: <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-amber-300 to-emerald-400">Escáner de Metadatos & Revocación Inmediata</span>
              </h2>
              <p className="text-xs md:text-sm text-gray-300 max-w-3xl mt-1 leading-relaxed">
                Herramienta de auditoría forense para auditar las compañías bajo el concepto <span className="text-white font-semibold">Lúmina en Colombia</span> (2024–2026). Detecta gerentes comerciales delegados, socios no autorizados y terceros sin aval expreso, permitiendo la <span className="text-red-400 font-bold">Revocación Inmediata</span> de acceso a cuentas bancarias y dashboards corporativos.
              </p>
            </div>

            {/* Quick Badges Info */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1 font-mono text-[11px]">
              <div className="p-2 rounded-xl bg-black/50 border border-white/5">
                <span className="text-gray-500 block text-[9px] uppercase">Régimen Jurídico</span>
                <span className="text-white font-bold">Marca Unipersonal (0 Socios)</span>
              </div>
              <div className="p-2 rounded-xl bg-black/50 border border-white/5">
                <span className="text-gray-500 block text-[9px] uppercase">Facultad de Revocación</span>
                <span className="text-red-400 font-bold">Inmediata & Sin Juicio Previo</span>
              </div>
              <div className="p-2 rounded-xl bg-black/50 border border-white/5">
                <span className="text-gray-500 block text-[9px] uppercase">Aval DIAN & Factura</span>
                <span className="text-emerald-400 font-bold">RUT 1042422227-1 Habilitado</span>
              </div>
              <div className="p-2 rounded-xl bg-black/50 border border-white/5">
                <span className="text-gray-500 block text-[9px] uppercase">Mandato Delegado</span>
                <span className="text-amber-400 font-bold">IA Sentinel con Autorización</span>
              </div>
            </div>
          </div>

          {/* Action Control Buttons */}
          <div className="flex flex-col sm:flex-row lg:flex-col gap-3 shrink-0">
            <button
              onClick={handleRunMetadataScan}
              disabled={isScanning}
              className="px-5 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold font-mono text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-amber-500/20 active:scale-95 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
              {isScanning ? `Escaneando Metadatos (${scanProgress}%)...` : '⚡ Escanear Metadatos de Compañías'}
            </button>

            <button
              onClick={handleMasterTakeover}
              disabled={isScanning}
              className="px-5 py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-700 hover:from-red-500 hover:to-rose-600 text-white font-bold font-mono text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-red-600/30 active:scale-95 disabled:opacity-50 cursor-pointer border border-red-400/40"
            >
              <Ban className="w-4 h-4 text-white" />
              Toma de Control Total & Saneamiento 2026
            </button>
          </div>
        </div>

        {/* Live scanning progress bar */}
        {isScanning && (
          <div className="mt-4 pt-3 border-t border-white/10">
            <div className="flex justify-between text-[10px] font-mono text-gray-400 mb-1">
              <span>Rastreando metadatos mercantiles, firmantes bancarios y hashes DNDA...</span>
              <span className="text-amber-400 font-bold">{scanProgress}%</span>
            </div>
            <div className="w-full bg-black/60 h-2 rounded-full overflow-hidden border border-white/10">
              <div 
                className="bg-gradient-to-r from-red-500 via-amber-400 to-emerald-400 h-full transition-all duration-300"
                style={{ width: `${scanProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* 2. KPI Metrics Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Total Companies */}
        <div className="p-4 bg-slate-900/60 border border-slate-800 rounded-2xl backdrop-blur-md relative overflow-hidden">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>Compañías Auditadas</span>
            <Building2 className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono mt-1">{companies.length} Entidades</div>
          <div className="text-[10px] text-gray-400 mt-0.5">Bogotá, Atlántico & Red Nacional</div>
        </div>

        {/* Unaligned Partners Detected */}
        <div className="p-4 bg-slate-900/60 border border-red-500/30 rounded-2xl backdrop-blur-md relative overflow-hidden">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>Socios No Alineados Detectados</span>
            <UserX className="w-4 h-4 text-red-400" />
          </div>
          <div className="text-2xl font-black text-red-400 font-mono mt-1">
            {totalUnalignedPartners} {totalUnalignedPartners === 1 ? 'Tercero' : 'Terceros'}
          </div>
          <div className="text-[10px] text-red-300/80 mt-0.5 flex items-center gap-1 font-mono">
            {totalUnalignedPartners > 0 ? '⚠️ Sujetos a Revocación Inmediata' : '✓ 100% Saneado'}
          </div>
        </div>

        {/* Balance at risk */}
        <div className="p-4 bg-slate-900/60 border border-amber-500/30 rounded-2xl backdrop-blur-md relative overflow-hidden">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>Saldos Bancarios en Riesgo</span>
            <DollarSign className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 font-mono mt-1">
            ${(totalAtRiskBalanceCOP / 1000000).toFixed(1)}M <span className="text-xs text-slate-500">COP</span>
          </div>
          <div className="text-[10px] text-amber-300/80 mt-0.5 font-mono">
            Cuentas pendientes de bloqueo
          </div>
        </div>

        {/* Protected / Reconcentrated Balance */}
        <div className="p-4 bg-slate-900/60 border border-emerald-500/30 rounded-2xl backdrop-blur-md relative overflow-hidden">
          <div className="flex items-center justify-between text-gray-400 text-xs">
            <span>Saldos Bajo Control Jhoana</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono mt-1">
            ${(totalProtectedBalanceCOP / 1000000).toFixed(1)}M <span className="text-xs text-slate-500">COP</span>
          </div>
          <div className="text-[10px] text-emerald-300/80 mt-0.5 font-mono">
            DaviPlata & Bancolombia Titular
          </div>
        </div>
      </div>

      {/* 3. Filter Bar & Search */}
      <div className="p-4 bg-slate-900/60 border border-white/10 rounded-2xl backdrop-blur-md flex flex-col md:flex-row md:items-center justify-between gap-4 font-mono text-xs">
        {/* Filters */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0">
          <span className="text-gray-500 text-[10px] uppercase font-bold shrink-0">Filtrar por:</span>
          {[
            { id: 'ALL', label: `Todos (${companies.length})` },
            { id: 'UNALIGNED', label: `⚠️ No Alineados (${totalUnalignedPartners})` },
            { id: 'AT_RISK_BANKS', label: `Bancos en Riesgo` },
            { id: 'SECURED', label: `✓ Control Seguro` }
          ].map(f => (
            <button
              key={f.id}
              onClick={() => setFilterMode(f.id as any)}
              className={`px-3 py-1.5 rounded-xl border transition-all shrink-0 cursor-pointer ${
                filterMode === f.id
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-bold'
                  : 'bg-black/40 text-gray-400 border-white/5 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por compañía, NIT, ciudad o marca..."
            className="w-full bg-black/60 border border-white/10 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500/50"
          />
        </div>
      </div>

      {/* 4. Companies Grid with Immediate Revocation Cards */}
      <div className="space-y-4">
        {filteredCompanies.map((company) => {
          const hasUnaligned = company.partners.some(p => p.alignmentVerdict !== 'REVOKED_EXPELLED');
          const isControlled = company.legalStatus === 'UNIPERSONAL_ESTRICTO' || company.legalStatus === 'INTERVENIDA_CONTROL_RECUPERADO';

          return (
            <div
              key={company.id}
              className={`rounded-3xl border transition-all p-6 backdrop-blur-md relative overflow-hidden ${
                hasUnaligned
                  ? 'bg-slate-900/80 border-red-500/30 hover:border-red-500/50 shadow-lg shadow-red-950/20'
                  : 'bg-slate-900/50 border-emerald-500/30 hover:border-emerald-500/50 shadow-lg shadow-emerald-950/10'
              }`}
            >
              {/* Top Banner Row */}
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-white/5 pb-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-lg text-white font-mono tracking-tight">
                      {company.name}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      hasUnaligned
                        ? 'bg-red-500/20 text-red-300 border border-red-500/30 animate-pulse'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}>
                      {hasUnaligned ? '⚠️ SOCIOS NO ALINEADOS DETECTADOS' : '✓ CONTROL SOBERANO ASUMIDO'}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-white/5 text-gray-300 border border-white/5">
                      NIT: {company.nit}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-400 font-mono">
                    <span>📍 {company.city} — {company.address}</span>
                    <span>🏢 Sector: {company.businessSector}</span>
                    <span className="text-cyan-400">RUT DIAN: {company.dianCompliance.rutNumber}</span>
                  </div>
                </div>

                {/* Sole Owner Badge */}
                <div className="p-2.5 rounded-2xl bg-black/60 border border-white/5 text-right font-mono shrink-0">
                  <span className="text-[9px] text-gray-500 block uppercase">Titular / Dueña Legítima</span>
                  <span className="text-xs font-bold text-amber-300 block">{company.soleOwner}</span>
                </div>
              </div>

              {/* Middle Section: Bank Accounts & Detected Partners */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-4">
                {/* Column A: Cuentas Bancarias & Saldos (5 cols) */}
                <div className="lg:col-span-5 space-y-3 font-mono">
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span className="font-bold flex items-center gap-1.5">
                      <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                      Cuentas Bancarias & Pasarelas
                    </span>
                    <span className="text-[10px] text-gray-500">Mapeo Financiero</span>
                  </div>

                  <div className="space-y-2">
                    {company.connectedBankAccounts.map((account) => (
                      <div
                        key={account.id}
                        className={`p-3 rounded-xl border space-y-1 text-xs ${
                          account.status === 'EN_RIESGO'
                            ? 'bg-red-950/20 border-red-500/30 text-red-200'
                            : 'bg-black/50 border-emerald-500/30 text-emerald-200'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-white">{account.bankName}</span>
                          <span className="text-[10px] font-mono text-gray-400">{account.accountMasked}</span>
                        </div>
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-gray-400">Saldo Estimado:</span>
                          <span className="font-bold text-amber-400">
                            ${account.balanceEstimatedCOP.toLocaleString()} COP
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-[10px] pt-1 border-t border-white/5">
                          <span className="text-gray-400">Control de Poder:</span>
                          <span className={account.status === 'EN_RIESGO' ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>
                            {account.controlledBy === 'JHOANA_CABANA_UNIPERSONAL' ? '✓ Jhoana Cabana Exclusivo' : '⚠️ Terceros No Alineados'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="p-2.5 rounded-xl bg-black/40 border border-white/5 text-[10px] text-gray-400 space-y-0.5">
                    <div className="text-gray-300 font-semibold">Notas de Gestión:</div>
                    <p>{company.notes}</p>
                  </div>
                </div>

                {/* Column B: Socios No Alineados & Botón de Revocación Inmediata (7 cols) */}
                <div className="lg:col-span-7 space-y-3 font-mono">
                  <div className="flex items-center justify-between text-xs text-gray-400">
                    <span className="font-bold flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-red-400" />
                      Socios / Encargados Comerciales Detectados ({company.partners.length})
                    </span>
                    <span className="text-[10px] text-gray-500">Evaluación Objetivos 2026</span>
                  </div>

                  {company.partners.length === 0 ? (
                    <div className="p-6 rounded-2xl bg-black/40 border border-emerald-500/20 text-center space-y-1">
                      <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                      <div className="text-xs font-bold text-emerald-300">ESTRUCTURA 100% UNIPERSONAL SOBERANA</div>
                      <p className="text-[11px] text-gray-400 font-sans">
                        No existen socios ni encargados intermedios. Toda decisión ejecutiva y financiera está centralizada exclusivamente en Jhoana Cabana.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {company.partners.map((partner) => {
                        const isRevoked = partner.alignmentVerdict === 'REVOKED_EXPELLED';
                        const isRevoking = revokingPartnerId === partner.id;

                        return (
                          <div
                            key={partner.id}
                            className={`p-4 rounded-2xl border transition-all space-y-3 ${
                              isRevoked
                                ? 'bg-black/60 border-emerald-500/30 opacity-90'
                                : 'bg-black/80 border-red-500/40 hover:border-red-500/70'
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="font-bold text-white text-xs">{partner.name}</span>
                                  <span className="text-[10px] text-gray-400">({partner.identificationMasked})</span>
                                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                    isRevoked
                                      ? 'bg-emerald-500/20 text-emerald-300'
                                      : 'bg-red-500/20 text-red-300'
                                  }`}>
                                    {isRevoked ? 'EXPULSADO / REVOCADO' : 'NO ALINEADO CON METAS 2026'}
                                  </span>
                                </div>
                                <div className="text-[11px] text-amber-300 mt-0.5">
                                  Cargo / Rol Arrogado: <span className="font-semibold text-white">{partner.allegedRole}</span>
                                </div>
                              </div>

                              {/* Alignment Score Gauge */}
                              <div className="text-right shrink-0">
                                <span className="text-[9px] text-gray-500 block uppercase">Alineación 2026</span>
                                <span className={`text-xs font-bold ${isRevoked ? 'text-gray-500' : 'text-red-400'}`}>
                                  {partner.alignmentScore}% (Desaprobado)
                                </span>
                              </div>
                            </div>

                            {/* Motivo de desalineación */}
                            <div className="p-2.5 rounded-xl bg-red-950/30 border border-red-500/20 text-[10px] text-red-200 leading-relaxed font-sans">
                              <span className="font-bold text-red-400 font-mono block">Causa de Revocación Inmediata:</span>
                              {partner.flagReason}
                            </div>

                            {/* Cuentas bancarias que tenía o tiene intervenidas */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px]">
                              <div className="p-2 rounded-lg bg-black/40 border border-white/5 space-y-0.5">
                                <span className="text-gray-500 uppercase block font-bold">Poder Bancario Detectado:</span>
                                {partner.bankAccountAccess.map((b, bIdx) => (
                                  <div key={bIdx} className="text-gray-300 flex items-center justify-between">
                                    <span>{b.bankName} ({b.accountMasked})</span>
                                    <span className={b.status === 'REVOKED_BLOCKED' ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                                      {b.status === 'REVOKED_BLOCKED' ? 'BLOQUEADO' : 'ACTIVO (PELIGRO)'}
                                    </span>
                                  </div>
                                ))}
                              </div>

                              <div className="p-2 rounded-lg bg-black/40 border border-white/5 space-y-0.5">
                                <span className="text-gray-500 uppercase block font-bold">Dashboards Accesibles:</span>
                                <div className="text-gray-300 truncate">
                                  {isRevoked ? (
                                    <span className="text-emerald-400 font-bold">0 accesos permitidos (purgados)</span>
                                  ) : (
                                    partner.dashboardPermissions.join(', ')
                                  )}
                                </div>
                              </div>
                            </div>

                            {/* Immediate Revocation Button */}
                            <div className="pt-2 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3">
                              {isRevoked ? (
                                <div className="flex items-center gap-2 text-xs text-emerald-400 font-bold">
                                  <Check className="w-4 h-4 text-emerald-400" />
                                  <span>ACCESO REVOCADO Y NOTIFICADO | HASH: {partner.revocationHash?.slice(0, 16)}...</span>
                                </div>
                              ) : (
                                <button
                                  onClick={() => handleRevokeImmediate(company.id, partner.id, partner.name)}
                                  disabled={isRevoking}
                                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 via-rose-600 to-red-700 hover:from-red-500 hover:to-rose-500 text-white font-bold font-mono text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-red-600/30 active:scale-95 cursor-pointer disabled:opacity-50"
                                >
                                  <Ban className="w-4 h-4 text-white" />
                                  {isRevoking ? 'Revocando Inmediatamente...' : '⚡ REVOCACIÓN INMEDIATA (Cuentas & Dashboards)'}
                                </button>
                              )}

                              {isRevoked && (
                                <button
                                  onClick={() => {
                                    const dummyActa = {
                                      actaNumero: `ACTA-REVOCACION-2026-${partner.id.toUpperCase()}`,
                                      titularExclusiva: "Jhoana Cabana (C.C. 1042422227 / NIT 1042422227-1)",
                                      sujetoRevocado: partner.name,
                                      cargoRevocado: partner.allegedRole,
                                      compania: company.name,
                                      medidasInmediatas: [
                                        "Bloqueo inmediato de credenciales bancarias y revocación de poder de firma",
                                        "Purga de accesos a Dashboards, Consolas y Bases de Datos de Lumina",
                                        "Reconcentración de saldos hacia cuentas titulares de Jhoana Cabana",
                                        "Notificación legal a DIAN y Bancos sobre representación unipersonal exclusiva"
                                      ],
                                      hashInmutable: partner.revocationHash || "0x98A7F4B2C...REVOKE_CONFIRMED",
                                      fechaHoraUTC: partner.revokedAt || new Date().toISOString(),
                                      baseJuridica: "Art. 198 y 200 Código de Comercio Colombiano; Ley 23 de 1982 sobre Derechos de Autor."
                                    };
                                    setActiveModalActa(dummyActa);
                                  }}
                                  className="text-xs text-cyan-400 hover:text-cyan-300 font-mono underline cursor-pointer"
                                >
                                  Ver Acta Oficial de Revocación ↗
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 5. Live Cryptographic Audit Log Console */}
      <div className="p-6 rounded-3xl bg-slate-900/60 border border-white/10 space-y-4 backdrop-blur-md font-mono">
        <div className="flex items-center justify-between border-b border-white/10 pb-3">
          <div className="flex items-center gap-2">
            <Scale className="w-4 h-4 text-emerald-400" />
            <h4 className="text-sm font-bold text-white uppercase tracking-wider">
              Consola de Trazabilidad & Fe Legal Inmutable (Registro de Revocaciones 2026)
            </h4>
          </div>
          <span className="text-[10px] text-gray-500">Hash SHA-256 Chained</span>
        </div>

        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
          {auditLogs.map((log) => (
            <div
              key={log.id}
              className="p-3 rounded-xl bg-black/50 border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs hover:border-emerald-500/20 transition-all"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="px-1.5 py-0.5 rounded text-[9px] bg-red-500/20 text-red-300 font-bold">
                    {log.action}
                  </span>
                  <span className="text-gray-400 text-[10px]">{log.timestamp}</span>
                </div>
                <div className="text-white font-medium text-xs">{log.target}</div>
                <div className="text-[10px] text-gray-500 font-sans">
                  Actor: <span className="text-emerald-400 font-mono">{log.actor}</span> | Ref: {log.legalReference}
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-[9px] text-gray-500 block uppercase">Hash Inmutable</span>
                <span className="text-amber-400 font-bold text-[10px] select-all truncate max-w-[200px] block">
                  {log.hash}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6. Modal de Acta Oficial de Revocación y Notificación Bancaria */}
      <AnimatePresence>
        {activeModalActa && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#101216] border border-red-500/30 rounded-3xl p-6 md:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl relative"
            >
              <div className="flex items-start justify-between border-b border-white/10 pb-4">
                <div>
                  <span className="px-2.5 py-1 rounded-full bg-red-500/20 text-red-300 text-[10px] font-mono font-bold">
                    ACTA OFICIAL DE REVOCACIÓN INMEDIATA & PROTECCIÓN DE MARCA
                  </span>
                  <h3 className="text-xl font-bold text-white mt-1">
                    {activeModalActa.actaNumero}
                  </h3>
                  <span className="text-xs text-gray-400 font-mono">
                    Emitida conforme a la Ley Mercantil y de Propiedad Intelectual Colombiana
                  </span>
                </div>
                <button
                  onClick={() => setActiveModalActa(null)}
                  className="text-gray-400 hover:text-white p-2 rounded-xl bg-white/5 text-xs font-mono"
                >
                  ✕ Cerrar
                </button>
              </div>

              <div className="space-y-4 font-mono text-xs">
                <div className="grid grid-cols-2 gap-3 bg-black/40 p-4 rounded-2xl border border-white/5">
                  <div>
                    <span className="text-gray-500 text-[9px] uppercase block">Titular Exclusiva</span>
                    <span className="text-emerald-400 font-bold">{activeModalActa.titularExclusiva}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 text-[9px] uppercase block">Sujeto / Cargo Revocado</span>
                    <span className="text-red-400 font-bold">{activeModalActa.sujetoRevocado} ({activeModalActa.cargoRevocado})</span>
                  </div>
                  <div>
                    <span className="text-gray-500 text-[9px] uppercase block">Entidad Intervenida</span>
                    <span className="text-white font-bold">{activeModalActa.compania}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 text-[9px] uppercase block">Fecha / Hora Sellado UTC</span>
                    <span className="text-amber-300">{activeModalActa.fechaHoraUTC}</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-gray-400 font-bold uppercase text-[10px] block">Medidas de Ejecución Inmediata Notificadas:</span>
                  <div className="space-y-1.5">
                    {activeModalActa.medidasInmediatas.map((med: string, mIdx: number) => (
                      <div key={mIdx} className="p-2.5 rounded-xl bg-white/5 border border-white/5 text-gray-200 flex items-center gap-2">
                        <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>{med}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="p-3 bg-black/60 rounded-xl border border-white/5 space-y-1">
                  <span className="text-gray-500 text-[9px] uppercase block">Hash Inmutable de Certificación</span>
                  <span className="text-amber-400 font-bold select-all break-all">{activeModalActa.hashInmutable}</span>
                </div>

                <div className="p-3 bg-slate-900/60 rounded-xl text-[10px] text-gray-400 font-sans leading-relaxed">
                  <strong>Fundamento Jurídico:</strong> {activeModalActa.baseJuridica} Cualquier intento de tercero no autorizado por Jhoana Cabana para realizar giros, transferencias, contratos o reclamaciones de dividendos carece de validez legal y queda bloqueado en la pasarela.
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-white/10">
                <button
                  onClick={() => {
                    const blob = new Blob([JSON.stringify(activeModalActa, null, 2)], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${activeModalActa.actaNumero}.json`;
                    a.click();
                    showMsg?.("Acta oficial descargada para presentación ante entidades bancarias y DIAN.", "success");
                  }}
                  className="flex-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold font-mono text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Descargar Copia Legal Oficial (JSON/Certificado)
                </button>
                <button
                  onClick={() => setActiveModalActa(null)}
                  className="py-3 px-6 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold font-mono text-xs cursor-pointer"
                >
                  Aceptar y Cerrar
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
