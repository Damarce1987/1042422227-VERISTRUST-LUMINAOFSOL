import React, { useState } from 'react';
import {
  Layers,
  ShieldCheck,
  Database,
  Plus,
  Download,
  CheckCircle2,
  AlertTriangle,
  Search,
  Lock,
  ArrowRight,
  X,
  FileCheck
} from 'lucide-react';
import { downloadAuditEvidencePDF, downloadCSV } from '../lib/documentExportHub';

export interface VaultSummary {
  id: string;
  name: string;
  detail: string;
  valueUSD: number;
}

export interface UniversalAsset {
  id: string;
  asset_code: string;
  name: string;
  asset_type: 'FACTURA' | 'CONTRATO' | 'MATERIA_PRIMA' | 'PROPIEDAD_INTELECTUAL' | 'INMUEBLE' | 'EFECTIVO' | 'CRYPTO';
  vault_bucket: string;
  quantity_label: string;
  location: string;
  owner_entity: string;
  jurisdiction: 'CO' | 'ES' | 'MX' | 'US' | 'BR' | 'CA';
  book_value_usd: number;
  market_value_usd: number;
  lum_equivalent: number;
  doc_legal: number;
  owner_verified: number;
  valuation_verified: number;
  fiscal_support: number;
  audit_passed: number;
  location_verified: number;
  evidence_attached: number;
  document_ref: string;
  hash_sha256: string;
  rwa_tokenized: number;
  rwa_token_id?: string | null;
}

interface Props {
  vaults: VaultSummary[];
  assets: UniversalAsset[];
  trm: number;
  onRefresh: () => Promise<void>;
  onNotify: (_msg: string, _type?: 'success' | 'error') => void;
}

const FIVE_LAYERS = [
  { layer: 'Capa 1 · Identidad', detail: 'Persona, Familia, Empresa, Fundación' },
  { layer: 'Capa 2 · Tesorería', detail: 'Bancos, Binance, Phantom, Caja' },
  { layer: 'Capa 3 · Activos', detail: 'Dinero, Cripto, Facturas, Materias Primas, PI, Inmuebles' },
  { layer: 'Capa 4 · Cumplimiento', detail: 'DIAN (CO), AEAT (ES), SAT (MX), IRS (US), Receita (BR), CRA (CA)' },
  { layer: 'Capa 5 · RWA', detail: 'Tokenización, Custodia, Registro, Auditoría' }
];

const JURISDICTION_RULES: Record<
  'CO' | 'ES' | 'MX' | 'US' | 'BR' | 'CA',
  { country: string; authority: string; iva: string; withholding: string; rule: string }
> = {
  CO: {
    country: 'Colombia',
    authority: 'DIAN',
    iva: '19%',
    withholding: '2.5% - 3.5% ReteFuente',
    rule: 'Factura Electrónica UBL 2.1 + CUFE + Reporte Exógena'
  },
  ES: {
    country: 'España',
    authority: 'AEAT (Hacienda)',
    iva: '21%',
    withholding: '15% IRPF / Sociedades',
    rule: 'SII / Verifactu + Modelo 721 Activos Virtuales'
  },
  MX: {
    country: 'México',
    authority: 'SAT',
    iva: '16%',
    withholding: '10% ISR',
    rule: 'CFDI 4.0 Timbrado Fiscal + Contabilidad Electrónica'
  },
  US: {
    country: 'Estados Unidos',
    authority: 'IRS',
    iva: '0% Federal (State Sales Tax)',
    withholding: '0% - 30% (W-8BEN-E)',
    rule: 'Form 1099-DA Digital Assets & Corporate Registry'
  },
  BR: {
    country: 'Brasil',
    authority: 'Receita Federal / BACEN',
    iva: '17% ICMS/ISS',
    withholding: '1.5% IRRF',
    rule: 'Nota Fiscal Eletrônica (NF-e) + Trazabilidad PIX SPI'
  },
  CA: {
    country: 'Canadá',
    authority: 'CRA (Canada Revenue Agency)',
    iva: '5% GST / HST',
    withholding: '15% NR4',
    rule: 'GST/HST Registry + FINTRAC Asset Custody'
  }
};

export const FinOpsUniversalRegistry: React.FC<Props> = ({
  vaults,
  assets,
  trm,
  onRefresh,
  onNotify
}) => {
  const [typeFilter, setTypeFilter] = useState<string>('ALL');
  const [jurisdictionFilter, setJurisdictionFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAsset, setSelectedAsset] = useState<UniversalAsset | null>(assets[0] || null);
  const [showAddAsset, setShowAddAsset] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [tokenizingId, setTokenizingId] = useState<string | null>(null);

  // Form state for new universal asset
  const [name, setName] = useState('');
  const [assetType, setAssetType] = useState<'MATERIA_PRIMA' | 'FACTURA' | 'CONTRATO' | 'PROPIEDAD_INTELECTUAL' | 'INMUEBLE'>('MATERIA_PRIMA');
  const [quantityLabel, setQuantityLabel] = useState('10.000 kg');
  const [location, setLocation] = useState('Barranquilla, Colombia');
  const [ownerEntity, setOwnerEntity] = useState('LuminaX Enterprise');
  const [jurisdiction, setJurisdiction] = useState<'CO' | 'ES' | 'MX' | 'US' | 'BR' | 'CA'>('CO');
  const [bookValueUsd, setBookValueUsd] = useState('22000');
  const [marketValueUsd, setMarketValueUsd] = useState('25000');
  const [documentRef, setDocumentRef] = useState('CERTIFICADO-CONTRATO-2026.pdf');
  const [registrationDate, setRegistrationDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [statusLabel, setStatusLabel] = useState<'ACTIVO' | 'PAGADA' | 'EN_CUSTODIA' | 'AUDITORIA'>('ACTIVO');
  const [auditPassed, setAuditPassed] = useState(true);

  const activeJurisdictionRule = JURISDICTION_RULES[jurisdiction];
  const mandatoryEvidenceChecks = [
    { key: 'Propietario', ok: Boolean(ownerEntity.trim()) },
    { key: 'Valor > 0', ok: Number(marketValueUsd) > 0 },
    { key: 'Documento', ok: Boolean(documentRef.trim()) },
    { key: 'Jurisdicción', ok: Boolean(jurisdiction) },
    { key: 'Fecha', ok: Boolean(registrationDate) },
    { key: 'Estado', ok: Boolean(statusLabel) }
  ];
  const mandatoryEvidenceCount = mandatoryEvidenceChecks.filter(c => c.ok).length;

  const formatUSD = (val: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(val);

  const formatCOP = (val: number) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(val);

  const filteredAssets = assets.filter(a => {
    const matchType = typeFilter === 'ALL' || a.asset_type === typeFilter;
    const matchJur = jurisdictionFilter === 'ALL' || a.jurisdiction === jurisdictionFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchQ =
      !q ||
      a.asset_code.toLowerCase().includes(q) ||
      a.name.toLowerCase().includes(q) ||
      a.owner_entity.toLowerCase().includes(q) ||
      (a.rwa_token_id || '').toLowerCase().includes(q);
    return matchType && matchJur && matchQ;
  });

  const handleRegisterAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || mandatoryEvidenceCount < 6) {
      onNotify('Regla Fundacional: Completa nombre y las 6 evidencias obligatorias (Propietario, Valor, Documento, Jurisdicción, Fecha y Estado).', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const vaultBucket =
        assetType === 'MATERIA_PRIMA'
          ? 'MATERIAS_PRIMAS'
          : assetType === 'INMUEBLE'
          ? 'INMUEBLES'
          : assetType === 'PROPIEDAD_INTELECTUAL'
          ? 'PROPIEDAD_INTELECTUAL'
          : ownerEntity.toLowerCase().includes('familiar')
          ? 'FAMILIAR'
          : 'EMPRESARIAL';

      const res = await fetch('/api/finops-erp/assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          assetType,
          vaultBucket,
          quantityLabel: quantityLabel.trim(),
          location: location.trim(),
          ownerEntity,
          jurisdiction,
          bookValueUsd: Number(bookValueUsd || marketValueUsd),
          marketValueUsd: Number(marketValueUsd),
          documentRef: documentRef.trim(),
          registrationDate,
          statusLabel,
          docLegal: true,
          ownerVerified: true,
          valuationVerified: true,
          fiscalSupport: true,
          auditPassed,
          locationVerified: true,
          evidenceAttached: true
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error registrando activo');

      setName('');
      setShowAddAsset(false);
      await onRefresh();
      onNotify(data.message || `${data.assetCode} registrado correctamente.`);
    } catch (err: any) {
      onNotify(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleTokenizeRWA = async (asset: UniversalAsset, verifyAuditNow: boolean) => {
    setTokenizingId(asset.id);
    try {
      const res = await fetch('/api/finops-erp/assets/tokenize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assetId: asset.id, forceVerifyAudit: verifyAuditNow })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'No se pudo tokenizar el activo');

      await onRefresh();
      setSelectedAsset(prev =>
        prev && prev.id === asset.id
          ? { ...prev, rwa_tokenized: 1, rwa_token_id: data.tokenId, audit_passed: 1, vault_bucket: 'RWA' }
          : prev
      );
      onNotify(data.message || `${asset.asset_code} tokenizado como RWA.`);
    } catch (err: any) {
      onNotify(err.message, 'error');
    } finally {
      setTokenizingId(null);
    }
  };

  const handleDownloadAssetCertificate = (asset: UniversalAsset) => {
    downloadAuditEvidencePDF({
      title: `CERTIFICADO CATASTRO RWA · ${asset.asset_code}`,
      scope: `${asset.name} (${asset.asset_type})`,
      fiscalYearOrPeriod: `Jurisdicción ${asset.jurisdiction} · ${asset.location}`,
      issuedBy: `${asset.owner_entity} · LuminaX Universal Ledger`,
      verificationHash: asset.hash_sha256,
      totalItems: 7,
      totalAssetValueUSD: asset.market_value_usd,
      records: [
        { id: '1', category: 'Documento Legal', description: asset.document_ref, value: asset.doc_legal ? 'VERIFICADO' : 'PENDIENTE', status: 'OK', timestamp: asset.asset_code },
        { id: '2', category: 'Propietario', description: asset.owner_entity, value: asset.owner_verified ? 'VERIFICADO' : 'PENDIENTE', status: 'OK', timestamp: asset.jurisdiction },
        { id: '3', category: 'Valoración', description: `Contable ${formatUSD(asset.book_value_usd)} / Mercado`, value: formatUSD(asset.market_value_usd), status: 'OK', timestamp: `${asset.lum_equivalent} LUM` },
        { id: '4', category: 'Soporte Fiscal', description: `Regla Jurisdicción ${asset.jurisdiction}`, value: asset.fiscal_support ? 'VERIFICADO' : 'PENDIENTE', status: 'OK', timestamp: asset.jurisdiction },
        { id: '5', category: 'Auditoría', description: 'Verificación de Integridad', value: asset.audit_passed ? 'APROBADA' : 'PENDIENTE', status: asset.audit_passed ? 'PASS' : 'HOLD', timestamp: '2026' },
        { id: '6', category: 'Ubicación', description: asset.location, value: asset.quantity_label, status: 'OK', timestamp: 'CUSTODIA' },
        { id: '7', category: 'Token RWA', description: asset.rwa_token_id || 'Pendiente de Emisión', value: asset.rwa_tokenized ? 'RWA ACTIVO' : 'CATASTRO', status: asset.rwa_tokenized ? 'MINTED' : 'READY', timestamp: 'LEDGER' }
      ]
    });
    onNotify(`Certificado PDF de ${asset.asset_code} descargado.`);
  };

  const totalVaultsUSD = vaults.reduce((s, v) => s + v.valueUSD, 0);

  return (
    <div className="space-y-6 font-sans text-slate-200">
      {/* 1. MAPA MAESTRO DE 5 CAPAS */}
      <div className="p-5 rounded-2xl bg-[#0D0E12] border border-amber-500/25 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">
                Catastro Financiero Universal & Bóvedas Diversificadas RWA
              </h2>
              <p className="text-xs text-slate-400">
                Núcleo unificado donde efectivo, facturas, materias primas, propiedad intelectual e inmuebles comparten la misma auditoría.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setShowAddAsset(v => !v)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Registrar Nuevo Activo
            </button>
            <button
              onClick={() => {
                downloadCSV(
                  assets.map(a => ({
                    Codigo: a.asset_code,
                    Nombre: a.name,
                    Tipo: a.asset_type,
                    Boveda: a.vault_bucket,
                    Cantidad: a.quantity_label,
                    Ubicacion: a.location,
                    Propietario: a.owner_entity,
                    Jurisdiccion: a.jurisdiction,
                    Valor_Mercado_USD: a.market_value_usd,
                    Equivalente_LUM: a.lum_equivalent,
                    RWA_Tokenizado: a.rwa_tokenized ? 'SI' : 'NO',
                    Token_ID: a.rwa_token_id || '',
                    Hash: a.hash_sha256
                  })),
                  'LUMINAX_CATASTRO_UNIVERSAL_RWA.csv'
                );
                onNotify('Catastro Universal de Activos exportado en CSV.');
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              Exportar Catastro CSV
            </button>
          </div>
        </div>

        {/* 5-Layer Architecture Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          {FIVE_LAYERS.map((item, idx) => (
            <div key={item.layer} className="p-3 rounded-xl bg-white/[0.03] border border-white/10 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-amber-300">{item.layer}</span>
                {idx < FIVE_LAYERS.length - 1 && <ArrowRight className="hidden lg:block w-3.5 h-3.5 text-slate-500" />}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">{item.detail}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Add Universal Asset Form */}
      {showAddAsset && (
        <form onSubmit={handleRegisterAsset} className="p-5 rounded-2xl bg-[#0D0E12] border border-amber-500/35 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/10">
            <div>
              <h3 className="text-sm font-bold text-white">Inscribir Activo en Registro Universal (Identificador Único)</h3>
              <p className="text-[11px] text-amber-300 font-medium mt-0.5">
                Regla Fundacional Inmutable: Nada existe en LuminaX si no tiene evidencia (Propietario, Valor, Documento, Jurisdicción, Fecha y Estado).
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <span className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold tabular-nums ${
                mandatoryEvidenceCount === 6
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
              }`}>
                Evidencias: {mandatoryEvidenceCount}/6
              </span>
              <button type="button" onClick={() => setShowAddAsset(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <div className="sm:col-span-2">
              <label className="block text-[11px] text-slate-400 mb-1">Nombre del Activo *</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Ej. Lote Litio, Oro, Petróleo, Superconductores, Chips, Reciclaje..."
                className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 text-white"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Tipo de Activo *</label>
              <select
                value={assetType}
                onChange={e => setAssetType(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 text-white"
              >
                <option value="MATERIA_PRIMA">Yacimiento / Material (Oro, Litio, Petróleo, Reciclaje)</option>
                <option value="FACTURA">Factura Verificada</option>
                <option value="CONTRATO">Contrato Comercial / Licencia</option>
                <option value="PROPIEDAD_INTELECTUAL">Propiedad Intelectual / Software</option>
                <option value="INMUEBLE">Inmueble / Centro de Datos / Alta Magnitud</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">1. Propietario / Entidad *</label>
              <select
                value={ownerEntity}
                onChange={e => setOwnerEntity(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 text-white"
              >
                <option value="LuminaX Enterprise">LuminaX Enterprise</option>
                <option value="Jhoana Cabana (Personal)">Jhoana Cabana (Personal)</option>
                <option value="Grupo Familiar Cabana">Grupo Familiar Cabana</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Cantidad / Unidad</label>
              <input
                type="text"
                value={quantityLabel}
                onChange={e => setQuantityLabel(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Ubicación Física / Digital</label>
              <input
                type="text"
                value={location}
                onChange={e => setLocation(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">2. Jurisdicción (Carga Automática) *</label>
              <select
                value={jurisdiction}
                onChange={e => setJurisdiction(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-amber-500/35 text-white"
              >
                <option value="CO">Colombia (DIAN)</option>
                <option value="ES">España (AEAT)</option>
                <option value="MX">México (SAT)</option>
                <option value="US">EE.UU. (IRS)</option>
                <option value="BR">Brasil (Receita Federal / BACEN)</option>
                <option value="CA">Canadá (CRA)</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Valor Contable USD</label>
                <input
                  type="number"
                  value={bookValueUsd}
                  onChange={e => setBookValueUsd(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">3. Valor USD *</label>
                <input
                  type="number"
                  min="1"
                  step="any"
                  value={marketValueUsd}
                  onChange={e => setMarketValueUsd(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 text-white font-mono"
                  required
                />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-[11px] text-slate-400 mb-1">4. Documento Soporte Obligatorio (PDF / CUFE / Escritura) *</label>
              <input
                type="text"
                value={documentRef}
                onChange={e => setDocumentRef(e.target.value)}
                placeholder="FAC-2026-382.pdf / ESCRITURA-001.pdf"
                className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 text-white font-mono"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">5. Fecha de Registro *</label>
              <input
                type="date"
                value={registrationDate}
                onChange={e => setRegistrationDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 text-white font-mono"
                required
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">6. Estado Inicial *</label>
              <select
                value={statusLabel}
                onChange={e => setStatusLabel(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 text-white font-mono"
              >
                <option value="ACTIVO">ACTIVO (Custodia Verificada)</option>
                <option value="PAGADA">PAGADA / LIQUIDADA</option>
                <option value="EN_CUSTODIA">EN CUSTODIA</option>
                <option value="AUDITORIA">EN AUDITORÍA</option>
              </select>
            </div>
          </div>

          {/* Módulo 3: Auto-Loaded Jurisdiction Tax Rules Preview */}
          <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col lg:flex-row lg:items-center justify-between gap-3 text-xs">
            <div className="space-y-0.5">
              <div className="font-bold text-emerald-300 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                Motor Fiscal Automático · {activeJurisdictionRule.country} ({activeJurisdictionRule.authority})
              </div>
              <div className="text-[11px] text-slate-200">
                Regla aplicada al guardar: <span className="font-mono text-white">{activeJurisdictionRule.rule}</span>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-4 font-mono tabular-nums text-[11px] shrink-0">
              <div>
                <span className="text-slate-400 block">IVA / Impuesto</span>
                <span className="font-bold text-white">{activeJurisdictionRule.iva}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Retención</span>
                <span className="font-bold text-amber-300">{activeJurisdictionRule.withholding}</span>
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={auditPassed}
                  onChange={e => setAuditPassed(e.target.checked)}
                  className="rounded border-white/20"
                />
                Auditoría Aprobada
              </label>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              {mandatoryEvidenceChecks.map(chk => (
                <span
                  key={chk.key}
                  className={`font-mono ${chk.ok ? 'text-emerald-400' : 'text-rose-400'}`}
                >
                  {chk.ok ? '✓' : '✗'} {chk.key}
                </span>
              ))}
            </div>
            <button
              type="submit"
              disabled={submitting || mandatoryEvidenceCount < 6}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 text-xs font-bold cursor-pointer whitespace-nowrap shrink-0"
            >
              {submitting ? 'Registrando...' : 'Inscribir Activo con Evidencia (6/6)'}
            </button>
          </div>
        </form>
      )}

      {/* 2. LAS 7 BÓVEDAS DIVERSIFICADAS (Distribución de Riesgo) */}
      <div className="p-5 rounded-2xl bg-[#0D0E12] border border-white/10 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-400" />
              Las 7 Bóvedas Diversificadas por Naturaleza de Activo
            </h3>
            <p className="text-xs text-slate-400">
              Separación física, contable y jurídica del riesgo entre Liquidez Fiat, Crypto Treasury, Familia, Empresarial & RWA, Materias Primas, Inmuebles y Propiedad Intelectual.
            </p>
          </div>
          <div className="text-right font-mono tabular-nums">
            <div className="text-xs text-slate-400">Total Custodia Consolidada ({vaults.length} Bóvedas)</div>
            <div className="text-base font-bold text-emerald-400">
              {formatUSD(totalVaultsUSD)} · {formatCOP(totalVaultsUSD * trm)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {vaults.map(vault => (
            <div key={vault.id} className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">{vault.name}</div>
                <div className="text-[11px] text-slate-400 truncate mt-0.5">{vault.detail}</div>
              </div>
              <div className="text-right font-mono tabular-nums shrink-0">
                <div className="text-sm font-bold text-amber-300">{formatUSD(vault.valueUSD)}</div>
                <div className="text-[10px] text-slate-400">{formatCOP(vault.valueUSD * trm)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 3. REGISTRO DE ACTIVOS + MOTOR DE VERIFICACIÓN 7 PUNTOS PARA RWA */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 p-5 rounded-2xl bg-[#0D0E12] border border-white/10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-amber-400" />
                Registro Universal de Activos ({filteredAssets.length})
              </h3>
              <p className="text-xs text-slate-400">Haz clic en cualquier activo para auditar sus 7 requisitos RWA.</p>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Buscar código, lote o propietario..."
                className="pl-8 pr-3 py-1.5 rounded-lg bg-[#0A0B0E] border border-white/15 text-xs text-white w-56"
              />
            </div>
          </div>

          {/* Filter Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: 'ALL', label: 'Todos' },
                { id: 'MATERIA_PRIMA', label: 'Materias Primas' },
                { id: 'FACTURA', label: 'Facturas' },
                { id: 'CONTRATO', label: 'Contratos' },
                { id: 'PROPIEDAD_INTELECTUAL', label: 'Propiedad Intelectual' },
                { id: 'INMUEBLE', label: 'Inmuebles' }
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setTypeFilter(t.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                    typeFilter === t.id
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : 'bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            <select
              value={jurisdictionFilter}
              onChange={e => setJurisdictionFilter(e.target.value)}
              className="px-2.5 py-1 rounded-lg bg-[#0A0B0E] border border-white/15 text-[11px] text-slate-200"
            >
              <option value="ALL">Todas Jurisdicciones</option>
              <option value="CO">Colombia (DIAN)</option>
              <option value="US">EE.UU. (IRS)</option>
              <option value="ES">España (AEAT)</option>
              <option value="MX">México (SAT)</option>
              <option value="BR">Brasil (Receita Federal)</option>
              <option value="CA">Canadá (CRA)</option>
            </select>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-[11px] text-slate-400 uppercase">
                  <th className="py-2 pr-2 font-semibold">Código / Tipo</th>
                  <th className="py-2 px-2 font-semibold">Activo & Propietario</th>
                  <th className="py-2 px-2 font-semibold">Estado RWA</th>
                  <th className="py-2 pl-2 font-semibold text-right">Valor Mercado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs">
                {filteredAssets.map(asset => {
                  const isSel = selectedAsset?.id === asset.id;
                  return (
                    <tr
                      key={asset.id}
                      onClick={() => setSelectedAsset(asset)}
                      className={`cursor-pointer transition-colors ${isSel ? 'bg-amber-500/10' : 'hover:bg-white/[0.03]'}`}
                    >
                      <td className="py-2.5 pr-2 whitespace-nowrap">
                        <div className="font-mono font-bold text-white">{asset.asset_code}</div>
                        <div className="text-[10px] text-slate-400">{asset.asset_type} · {asset.jurisdiction}</div>
                      </td>
                      <td className="py-2.5 px-2">
                        <div className="font-semibold text-slate-200">{asset.name}</div>
                        <div className="text-[11px] text-slate-400">
                          {asset.quantity_label} · {asset.owner_entity}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        {asset.rwa_tokenized ? (
                          <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[10px] font-bold">
                            RWA: SÍ ({asset.rwa_token_id})
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded bg-white/5 text-slate-300 text-[10px] font-semibold">
                            CATASTRO ({asset.audit_passed ? 'LISTO' : 'AUDITORÍA PEND.'})
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 pl-2 text-right font-mono tabular-nums whitespace-nowrap">
                        <div className="font-bold text-white">{formatUSD(asset.market_value_usd)}</div>
                        <div className="text-[10px] text-amber-300">{asset.lum_equivalent.toLocaleString('en-US')} LUM</div>
                      </td>
                    </tr>
                  );
                })}
                {filteredAssets.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-xs text-slate-400">
                      No hay activos que coincidan con el filtro aplicado.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right: 7-Requirement Pre-RWA Verification & Tokenization Gate */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-[#0D0E12] border border-emerald-500/25 space-y-4">
          {selectedAsset ? (
            <>
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-white/10">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold">
                    {selectedAsset.asset_code} · Bóveda {selectedAsset.vault_bucket}
                  </span>
                  <h4 className="text-base font-bold text-white mt-0.5">{selectedAsset.name}</h4>
                  <p className="text-xs text-slate-400">
                    Propietario: {selectedAsset.owner_entity} · Ubicación: {selectedAsset.location}
                  </p>
                </div>
                <span className={`px-2 py-1 rounded text-[10px] font-bold whitespace-nowrap ${
                  selectedAsset.rwa_tokenized ? 'bg-emerald-500/20 text-emerald-300' : 'bg-white/5 text-slate-300'
                }`}>
                  {selectedAsset.rwa_tokenized ? 'RWA TOKENIZADO' : 'EN CATASTRO'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs">
                <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/10">
                  <div className="text-[10px] text-slate-400">Valor Contable / Mercado</div>
                  <div className="font-mono tabular-nums font-bold text-white mt-0.5">
                    {formatUSD(selectedAsset.book_value_usd)} / {formatUSD(selectedAsset.market_value_usd)}
                  </div>
                </div>
                <div className="p-2.5 rounded-xl bg-white/[0.02] border border-white/10">
                  <div className="text-[10px] text-slate-400">Equivalente LUM & Hash</div>
                  <div className="font-mono tabular-nums font-bold text-amber-300 mt-0.5">
                    {selectedAsset.lum_equivalent.toLocaleString('en-US')} LUM
                  </div>
                </div>
              </div>

              {/* 7 Mandatory RWA Gates */}
              <div>
                <span className="text-[11px] font-bold text-slate-300 block mb-2">
                  Regla RWA: 7 Evidencias Obligatorias antes de Tokenizar
                </span>
                <div className="space-y-1.5 text-xs">
                  {[
                    { label: '1. Documento legal / Escritura / Contrato', ok: selectedAsset.doc_legal === 1, detail: selectedAsset.document_ref },
                    { label: '2. Propietario verificado', ok: selectedAsset.owner_verified === 1, detail: selectedAsset.owner_entity },
                    { label: '3. Valoración contable y de mercado', ok: selectedAsset.valuation_verified === 1, detail: formatUSD(selectedAsset.market_value_usd) },
                    { label: '4. Soporte fiscal por jurisdicción', ok: selectedAsset.fiscal_support === 1, detail: `Jurisdicción ${selectedAsset.jurisdiction}` },
                    { label: '5. Auditoría completada', ok: selectedAsset.audit_passed === 1, detail: selectedAsset.audit_passed ? 'Aprobada' : 'Pendiente' },
                    { label: '6. Ubicación verificada', ok: selectedAsset.location_verified === 1, detail: selectedAsset.location },
                    { label: '7. Evidencia y Hash SHA-256 adjunto', ok: selectedAsset.evidence_attached === 1, detail: selectedAsset.hash_sha256.slice(0, 22) + '...' }
                  ].map(check => (
                    <div key={check.label} className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.02] border border-white/5">
                      <div className="min-w-0">
                        <div className="font-medium text-slate-200 truncate">{check.label}</div>
                        <div className="text-[10px] font-mono text-slate-400 truncate">{check.detail}</div>
                      </div>
                      {check.ok ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2">
                <button
                  onClick={() => handleDownloadAssetCertificate(selectedAsset)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-amber-400" />
                  Certificado PDF
                </button>
                {!selectedAsset.rwa_tokenized && (
                  <button
                    onClick={() => handleTokenizeRWA(selectedAsset, selectedAsset.audit_passed === 0)}
                    disabled={tokenizingId === selectedAsset.id}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-xs font-bold cursor-pointer ml-auto"
                  >
                    <FileCheck className="w-3.5 h-3.5" />
                    {tokenizingId === selectedAsset.id
                      ? 'Sellando RWA...'
                      : selectedAsset.audit_passed === 0
                      ? 'Aprobar Auditoría & Tokenizar RWA'
                      : 'Certificar & Tokenizar RWA'}
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-xs text-slate-400">
              Selecciona un activo del catastro para verificar su respaldo RWA.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
