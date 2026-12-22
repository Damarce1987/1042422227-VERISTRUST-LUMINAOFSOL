import React, { useState, useEffect, useMemo } from 'react';
import {
  Building2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  RefreshCw,
  FileText,
  Upload,
  Brain,
  Clock,
  Globe,
  ShieldCheck,
  ArrowRight
} from 'lucide-react';

interface BankingContract {
  id: string;
  bank_name: string;
  contract_code: string;
  service_name: string;
  entity_profile: string;
  centralized_fit_score: number;
  centralized_fit_reason: string;
  start_date: string;
  expiration_date: string;
  renewal_type: string;
  renewal_notice_days: number;
  rwa_status: string;
  channel_modality: string;
  online_vs_presencial_detail: string;
  clauses: Array<{
    clauseId: string;
    title: string;
    text: string;
    applicableNorm: string;
    fxComplianceHint: string;
  }>;
  validation: {
    daysToExpiration: number;
    expirationStatus: 'VIGENTE' | 'PROXIMO_A_VENCER' | 'VENCIDO';
    renewalWindowUrgent: boolean;
    rwaValidated: boolean;
    needsLegalAttention: boolean;
  };
}

interface BankingContractsAuditViewProps {
  onOpenComplianceCambiario?: (contractId: string) => void;
}

export const BankingContractsAuditView: React.FC<BankingContractsAuditViewProps> = ({
  onOpenComplianceCambiario
}) => {
  const [loading, setLoading] = useState(false);
  const [contracts, setContracts] = useState<BankingContract[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [recommendation, setRecommendation] = useState<any>(null);
  const [filterMode, setFilterMode] = useState<'ALL' | 'Bancolombia' | 'Davivienda' | 'COOP'>('ALL');
  const [selectedContractId, setSelectedContractId] = useState<string>('');
  const [batchMessage, setBatchMessage] = useState<string | null>(null);

  // BioLLM Scanned Document Comparator State
  const [scannedFileName, setScannedFileName] = useState<string>('Escaneo_Contrato_Bancolombia_OCR.txt');
  const [scannedText, setScannedText] = useState<string>(
    'CONTRATO CONEXION SVE BANCOLOMBIA S.A.\nFecha de vencimiento: 2027-01-15.\nCláusula de renovación automática con preaviso de 45 días calendario.\nEstado de custodia RWA: Se prohíbe RWA sin respaldo fiduciario previo en Colombia.'
  );
  const [comparing, setComparing] = useState(false);
  const [comparisonResult, setComparisonResult] = useState<any>(null);

  const fetchContracts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/banking-audit/contracts');
      const data = await res.json();
      if (data.success) {
        setContracts(data.contracts || []);
        setSummary(data.summary);
        setRecommendation(data.centralizedRecommendation);
        if (data.contracts?.length > 0 && !selectedContractId) {
          setSelectedContractId(data.contracts[0].id);
        }
      }
    } catch (err) {
      console.error('Error loading banking contracts audit:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContracts();
  }, []);

  const filteredContracts = useMemo(() => {
    return contracts.filter((c) => {
      if (filterMode === 'Bancolombia') return c.bank_name === 'Bancolombia';
      if (filterMode === 'Davivienda') return c.bank_name === 'Davivienda';
      if (filterMode === 'COOP') return c.entity_profile.includes('Cooperativa') || c.entity_profile.includes('Ambas');
      return true;
    });
  }, [contracts, filterMode]);

  const selectedContract = useMemo(
    () => contracts.find((c) => c.id === selectedContractId) || contracts[0] || null,
    [contracts, selectedContractId]
  );

  const handleValidateAll = async () => {
    setLoading(true);
    setBatchMessage(null);
    try {
      const res = await fetch('/api/banking-audit/validate-all', { method: 'POST' });
      const data = await res.json();
      if (data.success) {
        setBatchMessage(
          `Auditoría automática completada sobre ${data.validatedCount} contratos. ${data.alerts.length} contrato(s) requieren atención cambiaria, de vencimiento o custodia RWA.`
        );
        await fetchContracts();
      }
    } catch (err) {
      console.error('Error validating banking contracts:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScannedFileName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setScannedText(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const loadPresetSample = (mode: 'MATCH' | 'DISCREPANCY') => {
    if (!selectedContract) return;
    if (mode === 'MATCH') {
      setScannedFileName(`${selectedContract.contract_code}_FIRMADO_OK.txt`);
      setScannedText(
        `CONTRATO ORIGINAL ${selectedContract.bank_name.toUpperCase()} - ${selectedContract.service_name}\n` +
        `Código: ${selectedContract.contract_code}\n` +
        `Fecha de vencimiento pactada: ${selectedContract.expiration_date}.\n` +
        `Cláusula de renovación: ${selectedContract.renewal_type} con preaviso escrito de ${selectedContract.renewal_notice_days} días.\n` +
        `Respaldo y custodia RWA bajo normatividad IMC / fiduciaria centralizada.`
      );
    } else {
      setScannedFileName(`${selectedContract.contract_code}_OCR_ALTERADO.txt`);
      setScannedText(
        `ANEXO ESCANEADO ${selectedContract.bank_name.toUpperCase()}\n` +
        `Fecha de vencimiento modificada: 2027-04-20.\n` +
        `Cláusula de renovación unilateral con preaviso de 90 días.\n` +
        `Restricción: Operación sin respaldo RWA y criptoactivos sin autorización fiduciaria.`
      );
    }
  };

  const handleCompareBioLlm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContract) return;
    setComparing(true);
    setComparisonResult(null);
    try {
      const res = await fetch('/api/banking-audit/compare-biollm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractId: selectedContract.id,
          scannedText,
          scannedFileName
        })
      });
      const data = await res.json();
      if (data.success) {
        setComparisonResult(data.comparison);
      }
    } catch (err) {
      console.error('Error comparing scanned contract with BioLLM:', err);
    } finally {
      setComparing(false);
    }
  };

  return (
    <div className="space-y-6 text-slate-100">
      {/* Header & Automated Batch Trigger */}
      <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-amber-400 mb-1">
            <span>Bancolombia & Davivienda</span>
            <span aria-hidden="true">·</span>
            <span>Empresas & Cooperativa Industrial RWA</span>
            <span aria-hidden="true">·</span>
            <span>Validación BioLLM</span>
          </div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Building2 className="w-5 h-5 text-amber-400" />
            <span>Auditoría Interna de Contratos Bancarios Centralizados</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1 max-w-3xl">
            Validación automática de fechas de vencimiento, cláusulas de renovación y estado RWA, más comparación BioLLM contra documentos escaneados y matriz de trámites en línea vs. presenciales en Colombia.
          </p>
        </div>

        <button
          type="button"
          onClick={handleValidateAll}
          disabled={loading}
          className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs rounded-xl flex items-center gap-2 transition cursor-pointer whitespace-nowrap shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Validar Vencimientos, Renovaciones & RWA</span>
        </button>
      </div>

      {batchMessage && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{batchMessage}</span>
        </div>
      )}

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
        <div className="bg-[#0E1118] border border-white/10 rounded-xl p-3.5">
          <span className="text-gray-400 block text-[11px]">Contratos Auditados</span>
          <span className="text-lg font-bold font-mono tabular-nums text-white">{summary?.totalContracts ?? '—'}</span>
        </div>
        <div className="bg-[#0E1118] border border-white/10 rounded-xl p-3.5">
          <span className="text-gray-400 block text-[11px]">Vigentes</span>
          <span className="text-lg font-bold font-mono tabular-nums text-emerald-400">{summary?.validContracts ?? '—'}</span>
        </div>
        <div className="bg-[#0E1118] border border-white/10 rounded-xl p-3.5">
          <span className="text-gray-400 block text-[11px]">Próx. a Vencer</span>
          <span className="text-lg font-bold font-mono tabular-nums text-amber-400">{summary?.expiringSoon ?? '—'}</span>
        </div>
        <div className="bg-[#0E1118] border border-white/10 rounded-xl p-3.5">
          <span className="text-gray-400 block text-[11px]">Vencidos / Alerta</span>
          <span className="text-lg font-bold font-mono tabular-nums text-rose-400">{summary?.expired ?? '—'}</span>
        </div>
        <div className="bg-[#0E1118] border border-white/10 rounded-xl p-3.5">
          <span className="text-gray-400 block text-[11px]">RWA Respaldado</span>
          <span className="text-lg font-bold font-mono tabular-nums text-cyan-400">{summary?.rwaBacked ?? '—'}</span>
        </div>
      </div>

      {/* Centralized Service Fit Matrix: Empresa vs Cooperativa RWA */}
      {recommendation && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-5 space-y-2.5">
            <span className="text-[11px] font-mono text-amber-400 block">Perfil: Empresa S.A.S. / Marca Unipersonal</span>
            <h3 className="text-sm font-bold text-white">{recommendation.empresaRecomendacion.bancoPrincipal}</h3>
            <p className="text-xs text-gray-300 leading-relaxed">{recommendation.empresaRecomendacion.razon}</p>
            <div className="text-[11px] text-gray-400 pt-1 border-t border-white/5">
              Respaldo operativo: <span className="text-slate-200 font-medium">{recommendation.empresaRecomendacion.bancoRespaldo}</span>
            </div>
          </div>

          <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-5 space-y-2.5">
            <span className="text-[11px] font-mono text-emerald-400 block">Perfil: Cooperativa Industrial LuminaOfSol RWA</span>
            <h3 className="text-sm font-bold text-white">{recommendation.cooperativaRecomendacion.bancoPrincipal}</h3>
            <p className="text-xs text-gray-300 leading-relaxed">{recommendation.cooperativaRecomendacion.razon}</p>
            <div className="text-[11px] text-gray-400 pt-1 border-t border-white/5">
              Complemento custodia: <span className="text-slate-200 font-medium">{recommendation.cooperativaRecomendacion.bancoComplemento}</span>
            </div>
          </div>
        </div>
      )}

      {/* Contracts Registry Table */}
      <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
          <h3 className="text-sm font-bold text-white">Inventario Contractual Centralizado (Bancolombia & Davivienda)</h3>
          <div className="flex items-center gap-1 p-1 bg-black/50 border border-white/10 rounded-xl">
            {(['ALL', 'Bancolombia', 'Davivienda', 'COOP'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setFilterMode(mode)}
                className={`px-3 py-1 rounded-lg text-xs transition cursor-pointer whitespace-nowrap ${
                  filterMode === mode ? 'bg-amber-500/20 text-amber-300 font-semibold' : 'text-gray-400 hover:text-white'
                }`}
              >
                {mode === 'ALL' ? 'Todos' : mode === 'COOP' ? 'Apto Cooperativa RWA' : mode}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 text-[11px]">
                <th className="py-2.5 px-3">Banco & Código</th>
                <th className="py-2.5 px-3">Servicio Centralizado</th>
                <th className="py-2.5 px-3">Vencimiento</th>
                <th className="py-2.5 px-3">Renovación</th>
                <th className="py-2.5 px-3">Estado RWA</th>
                <th className="py-2.5 px-3">Trámite</th>
                <th className="py-2.5 px-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredContracts.map((c) => {
                const isSelected = selectedContract?.id === c.id;
                return (
                  <tr
                    key={c.id}
                    onClick={() => setSelectedContractId(c.id)}
                    className={`cursor-pointer transition ${isSelected ? 'bg-amber-500/10' : 'hover:bg-white/[0.02]'}`}
                  >
                    <td className="py-3 px-3">
                      <div className="font-bold text-white">{c.bank_name}</div>
                      <div className="text-[11px] font-mono text-gray-400">{c.contract_code}</div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-medium text-slate-200 max-w-xs">{c.service_name}</div>
                      <div className="text-[11px] text-gray-400">{c.entity_profile} · Fit {c.centralized_fit_score}%</div>
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums">
                      <div className="text-slate-200">{c.expiration_date}</div>
                      <div className={`text-[11px] flex items-center gap-1 ${
                        c.validation.expirationStatus === 'VENCIDO' ? 'text-rose-400' :
                        c.validation.expirationStatus === 'PROXIMO_A_VENCER' ? 'text-amber-400' : 'text-emerald-400'
                      }`}>
                        <Clock className="w-3 h-3" />
                        <span>
                          {c.validation.expirationStatus} ({c.validation.daysToExpiration}d)
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-gray-300">
                      <div>{c.renewal_type}</div>
                      <div className="text-gray-400">Preaviso: {c.renewal_notice_days} días</div>
                    </td>
                    <td className="py-3 px-3 text-[11px] font-mono">
                      <span className={`inline-flex items-center gap-1 ${
                        c.rwa_status === 'ACTIVO_RESPALDADO' ? 'text-emerald-400' :
                        c.rwa_status === 'VENCIDO_REVISAR' || c.rwa_status === 'OBSERVACION_CAMBIARIA' ? 'text-rose-400' : 'text-amber-400'
                      }`}>
                        {c.rwa_status === 'ACTIVO_RESPALDADO' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                        <span>{c.rwa_status}</span>
                      </span>
                    </td>
                    <td className="py-3 px-3 text-[11px] font-mono text-cyan-300">
                      {c.channel_modality.replace(/_/g, ' ')}
                    </td>
                    <td className="py-3 px-3 text-right">
                      {onOpenComplianceCambiario && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenComplianceCambiario(c.id);
                          }}
                          className="px-2.5 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[11px] text-amber-300 inline-flex items-center gap-1 whitespace-nowrap cursor-pointer"
                        >
                          <span>Audit Cambiario</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* BioLLM Document Comparator (Scanned vs Original) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleCompareBioLlm} className="lg:col-span-5 bg-[#0E1118] border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Brain className="w-4 h-4 text-rose-400" />
              <span>Comparador BioLLM: Documento Escaneado vs. Original</span>
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              Compara textos OCR escaneados frente a las cláusulas originales del contrato seleccionado.
            </p>
          </div>

          <div className="space-y-1.5 text-xs">
            <label className="text-gray-300 font-semibold block">Contrato Original de Referencia:</label>
            <select
              value={selectedContract?.id || ''}
              onChange={(e) => setSelectedContractId(e.target.value)}
              className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-amber-500/50"
            >
              {contracts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.bank_name} · {c.contract_code} ({c.expiration_date})
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <label className="px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-gray-200 cursor-pointer inline-flex items-center gap-1.5">
              <Upload className="w-3.5 h-3.5 text-cyan-400" />
              <span>Cargar OCR (.txt/.csv)</span>
              <input type="file" accept=".txt,.md,.csv,.json" onChange={handleFileUpload} className="hidden" />
            </label>
            <button
              type="button"
              onClick={() => loadPresetSample('MATCH')}
              className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 rounded-lg text-emerald-300 cursor-pointer"
            >
              Simular Escaneo Fiel
            </button>
            <button
              type="button"
              onClick={() => loadPresetSample('DISCREPANCY')}
              className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 rounded-lg text-rose-300 cursor-pointer"
            >
              Simular Alteración
            </button>
          </div>

          <div className="space-y-1.5 text-xs">
            <div className="flex justify-between text-gray-400">
              <label>Texto del Documento Escaneado:</label>
              <span className="font-mono text-[11px] truncate max-w-[180px]">{scannedFileName}</span>
            </div>
            <textarea
              rows={6}
              value={scannedText}
              onChange={(e) => setScannedText(e.target.value)}
              className="w-full bg-black/60 border border-white/10 rounded-xl p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-amber-500/50"
              required
            />
          </div>

          <button
            type="submit"
            disabled={comparing || !selectedContract}
            className="w-full py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
          >
            {comparing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Brain className="w-4 h-4" />}
            <span>Comparar Escaneo con BioLLM</span>
          </button>
        </form>

        {/* Right 7 Cols: Comparison Result + Online vs Presencial Matrix */}
        <div className="lg:col-span-7 space-y-5">
          {comparisonResult ? (
            <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
                <div>
                  <span className="text-[11px] font-mono text-gray-400 block">
                    {comparisonResult.bankName} · {comparisonResult.contractCode} · Modelo: {comparisonResult.modelUsed}
                  </span>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2 mt-0.5">
                    {comparisonResult.verdict === 'COINCIDENCIA_VERIFICADA' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-rose-400" />
                    )}
                    <span>Resultado BioLLM: {comparisonResult.verdict.replace(/_/g, ' ')}</span>
                  </h3>
                </div>
                <div className="text-right font-mono tabular-nums">
                  <span className="text-[11px] text-gray-400 block">Coincidencia</span>
                  <span className={`text-lg font-bold ${comparisonResult.matchScore >= 85 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {comparisonResult.matchScore}%
                  </span>
                </div>
              </div>

              <div className="p-3.5 bg-black/50 border border-white/5 rounded-xl text-xs text-slate-200 leading-relaxed">
                {comparisonResult.bioLlmNarrative}
              </div>

              <div className="space-y-2.5">
                {comparisonResult.discrepancies.map((d: any, idx: number) => (
                  <div key={idx} className="p-3 bg-black/40 border border-white/10 rounded-xl text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">{d.field}</span>
                      <span className={`inline-flex items-center gap-1 font-mono text-[11px] ${
                        d.severity === 'COINCIDE' ? 'text-emerald-400' :
                        d.severity === 'CRITICA' ? 'text-rose-400' : 'text-amber-400'
                      }`}>
                        {d.severity === 'COINCIDE' ? <CheckCircle2 className="w-3.5 h-3.5" /> :
                         d.severity === 'CRITICA' ? <XCircle className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />}
                        {d.severity}
                      </span>
                    </div>
                    <div className="text-gray-400">Original: <span className="text-slate-200">{d.originalValue}</span></div>
                    <div className="text-gray-300">{d.scannedObservation}</div>
                    <div className="text-[11px] text-cyan-300">Acción sugerida: {d.recommendation}</div>
                  </div>
                ))}
              </div>

              <div className="text-[11px] font-mono text-gray-500 pt-2 border-t border-white/5 flex justify-between">
                <span>Modalidad del trámite: {comparisonResult.channelModality}</span>
                <span className="truncate max-w-xs">SHA-256: {comparisonResult.auditHash}</span>
              </div>
            </div>
          ) : (
            <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-6 text-xs text-gray-400 space-y-2">
              <div className="flex items-center gap-2 text-white font-semibold">
                <FileText className="w-4 h-4 text-amber-400" />
                <span>Comparación de Documentos Lista para Ejecutar</span>
              </div>
              <p>
                Selecciona un contrato de Bancolombia o Davivienda, carga o pega el texto OCR escaneado y ejecuta BioLLM para validar fechas de vencimiento, prórrogas y estado RWA.
              </p>
            </div>
          )}

          {/* Online vs Presencial Matrix */}
          {recommendation?.tramitesOnlineVsPresencial && (
            <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Globe className="w-4 h-4 text-cyan-400" />
                  <span>Gestión de Trámites en Colombia: ¿En Línea o Presencial?</span>
                </h3>
                <span className="text-[11px] text-gray-400">Bancolombia · Davivienda · BanRep</span>
              </div>
              <div className="divide-y divide-white/5 text-xs">
                {recommendation.tramitesOnlineVsPresencial.map((item: any, idx: number) => (
                  <div key={idx} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <div className="font-medium text-slate-200">{item.tramite}</div>
                      <div className="text-[11px] text-gray-400">{item.plataforma}</div>
                    </div>
                    <span className={`font-mono text-[11px] shrink-0 flex items-center gap-1 ${
                      item.requierePresencial ? 'text-amber-400' : 'text-emerald-400'
                    }`}>
                      {item.requierePresencial ? <AlertTriangle className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                      {item.modalidad}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
