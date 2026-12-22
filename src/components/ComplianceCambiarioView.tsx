import React, { useState, useEffect } from 'react';
import {
  Scale,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Brain,
  RefreshCw,
  FileCheck,
  ShieldAlert,
  Globe
} from 'lucide-react';

interface ComplianceCambiarioViewProps {
  initialContractId?: string;
}

export const ComplianceCambiarioView: React.FC<ComplianceCambiarioViewProps> = ({
  initialContractId
}) => {
  const [contracts, setContracts] = useState<any[]>([]);
  const [selectedContractId, setSelectedContractId] = useState<string>(initialContractId || '');
  const [entityForm, setEntityForm] = useState<'COOPERATIVA_RWA' | 'EMPRESA_SAS' | 'MARCA_UNIPERSONAL'>('COOPERATIVA_RWA');
  const [customClauseText, setCustomClauseText] = useState<string>('');
  const [loadingContracts, setLoadingContracts] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [report, setReport] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (initialContractId) {
      setSelectedContractId(initialContractId);
    }
  }, [initialContractId]);

  useEffect(() => {
    const loadContracts = async () => {
      setLoadingContracts(true);
      try {
        const res = await fetch('/api/banking-audit/contracts');
        const data = await res.json();
        if (data.success && data.contracts?.length > 0) {
          setContracts(data.contracts);
          if (!selectedContractId) {
            setSelectedContractId(data.contracts[0].id);
          }
        }
      } catch (err) {
        console.error('Error loading contracts for Compliance Cambiario:', err);
      } finally {
        setLoadingContracts(false);
      }
    };
    loadContracts();
  }, []);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedContractId) return;
    setAnalyzing(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/banking-audit/compliance-cambiario', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractId: selectedContractId,
          entityForm,
          customClauseText: customClauseText.trim() || undefined
        })
      });
      const data = await res.json();
      if (data.success) {
        setReport(data.report);
      } else {
        setErrorMsg(data.error || 'Error ejecutando el análisis cambiario.');
      }
    } catch (err) {
      setErrorMsg('No se pudo conectar con el motor BioLLM Cambiario.');
    } finally {
      setAnalyzing(false);
    }
  };

  const selectedContractObj = contracts.find((c) => c.id === selectedContractId);

  return (
    <div className="space-y-6 text-slate-100">
      {/* Module Header */}
      <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-400 mb-1">
            <span>Res. Externa 1/2018 BanRep</span>
            <span aria-hidden="true">·</span>
            <span>Circular DCIP-83</span>
            <span aria-hidden="true">·</span>
            <span>Ley 9/1991 &amp; Ley 79/1988 Cooperativas</span>
            <span aria-hidden="true">·</span>
            <span>SARLAFT 4.0</span>
          </div>
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Scale className="w-5 h-5 text-cyan-400" />
            <span>Compliance Cambiario Colombia (Empresas &amp; Cooperativas RWA)</span>
          </h2>
          <p className="text-xs text-gray-400 mt-1 max-w-3xl">
            Selecciona un contrato bancario o fiduciario y utiliza BioLLM para detectar automáticamente qué cláusulas cumplen o contradicen la legislación cambiaria colombiana vigente para empresas y cooperativas RWA.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Control Column (4 cols) */}
        <form onSubmit={handleAnalyze} className="lg:col-span-4 bg-[#0E1118] border border-white/10 rounded-2xl p-5 space-y-4 h-fit">
          <div className="border-b border-white/10 pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileCheck className="w-4 h-4 text-amber-400" />
              <span>Configuración de Auditoría Cambiaria</span>
            </h3>
          </div>

          <div className="space-y-1.5 text-xs">
            <label className="text-gray-300 font-semibold block">1. Seleccionar Contrato Bancario:</label>
            <select
              value={selectedContractId}
              onChange={(e) => setSelectedContractId(e.target.value)}
              disabled={loadingContracts}
              className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2.5 text-slate-100 focus:outline-none focus:border-cyan-500/50"
              required
            >
              {contracts.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.bank_name} · {c.contract_code} ({c.rwa_status})
                </option>
              ))}
            </select>
            {selectedContractObj && (
              <p className="text-[11px] text-gray-400 pt-1 leading-relaxed">
                {selectedContractObj.service_name} · Vence {selectedContractObj.expiration_date}
              </p>
            )}
          </div>

          <div className="space-y-1.5 text-xs">
            <label className="text-gray-300 font-semibold block">2. Naturaleza Jurídica LuminaOfSol:</label>
            <div className="grid grid-cols-1 gap-1.5">
              {[
                { id: 'COOPERATIVA_RWA', label: 'Cooperativa Industrial RWA (Ley 79/1988 + Supersolidaria)' },
                { id: 'EMPRESA_SAS', label: 'Empresa S.A.S. / Holding Tecnológica RWA' },
                { id: 'MARCA_UNIPERSONAL', label: 'Marca Unipersonal / Persona Natural Comerciante' }
              ].map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setEntityForm(opt.id as any)}
                  className={`px-3 py-2 rounded-xl border text-left text-xs transition cursor-pointer ${
                    entityForm === opt.id
                      ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-200 font-semibold'
                      : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5 text-xs">
            <label className="text-gray-300 font-semibold block">3. Cláusula Adicional a Evaluar (Opcional):</label>
            <textarea
              rows={4}
              value={customClauseText}
              onChange={(e) => setCustomClauseText(e.target.value)}
              placeholder="Ej: Se autoriza cruce directo en billetera extranjera sin canalización IMC ni Formulario 10..."
              className="w-full bg-black/60 border border-white/10 rounded-xl p-3 text-xs text-slate-200 placeholder-gray-500 focus:outline-none focus:border-cyan-500/50"
            />
          </div>

          {errorMsg && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300">
              {errorMsg}
            </div>
          )}

          <button
            type="submit"
            disabled={analyzing || !selectedContractId}
            className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-black font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
          >
            {analyzing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Brain className="w-4 h-4" />}
            <span>Auditar Leyes Cambiarias con BioLLM</span>
          </button>
        </form>

        {/* Right Results Column (8 cols) */}
        <div className="lg:col-span-8 space-y-5">
          {report ? (
            <>
              {/* Verdict & Counters */}
              <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
                  <div>
                    <div className="text-[11px] font-mono text-gray-400">
                      {report.bankName} · {report.contractCode} · {report.entityForm} · {report.modelUsed}
                    </div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2 mt-1">
                      {report.overallStatus === 'CUMPLE_TOTAL' ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      ) : report.overallStatus === 'RIESGO_CAMBIARIO_ALTO' ? (
                        <ShieldAlert className="w-5 h-5 text-rose-400" />
                      ) : (
                        <AlertTriangle className="w-5 h-5 text-amber-400" />
                      )}
                      <span>Dictamen: {report.overallStatus.replace(/_/g, ' ')}</span>
                    </h3>
                  </div>

                  <div className="flex items-center gap-4 font-mono tabular-nums text-xs">
                    <div>
                      <span className="text-gray-400 block text-[10px]">Cumplen</span>
                      <span className="text-emerald-400 font-bold text-sm">{report.counts.complyCount}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Ajuste</span>
                      <span className="text-amber-400 font-bold text-sm">{report.counts.adjustCount}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px]">Contradicen</span>
                      <span className="text-rose-400 font-bold text-sm">{report.counts.contradictCount}</span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-black/50 border border-white/5 rounded-xl text-xs text-slate-200 leading-relaxed">
                  {report.bioLlmSynthesis}
                </div>

                <div className="p-3.5 bg-black/40 border border-white/10 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="flex items-start gap-2">
                    <Globe className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold text-white block">Canal de Radicación de Trámite ({report.channelModality.replace(/_/g, ' ')})</span>
                      <span className="text-gray-400 text-[11px]">{report.onlineVsPresencialDetail}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Clause-by-Clause Highlighted Results */}
              <div className="space-y-3">
                {report.analyzedClauses.map((clause: any) => {
                  const isComply = clause.status === 'CUMPLE';
                  const isContradict = clause.status === 'CONTRADICE';
                  const borderColor = isComply
                    ? 'border-emerald-500/35 bg-emerald-950/10'
                    : isContradict
                    ? 'border-rose-500/45 bg-rose-950/15'
                    : 'border-amber-500/35 bg-amber-950/10';

                  return (
                    <div key={clause.clauseId} className={`rounded-2xl border p-5 space-y-3 ${borderColor}`}>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <div className="text-[11px] font-mono text-gray-400">
                            {clause.clauseId} · {clause.applicableNorm}
                          </div>
                          <h4 className="text-sm font-bold text-white mt-0.5">{clause.title}</h4>
                        </div>

                        <div className="flex items-center gap-3 shrink-0">
                          <span className={`inline-flex items-center gap-1.5 text-xs font-mono font-bold ${
                            isComply ? 'text-emerald-400' : isContradict ? 'text-rose-400' : 'text-amber-400'
                          }`}>
                            {isComply ? <CheckCircle2 className="w-4 h-4" /> :
                             isContradict ? <XCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                            <span>{clause.status.replace(/_/g, ' ')}</span>
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-200 bg-black/40 border border-white/5 rounded-xl p-3 leading-relaxed">
                        “{clause.text}”
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                        <div className="space-y-1">
                          <span className="text-[11px] font-semibold text-gray-400 block">Evaluación Jurídica BioLLM:</span>
                          <p className="text-gray-200 leading-relaxed">{clause.legalJustification}</p>
                        </div>
                        <div className="space-y-1">
                          <span className="text-[11px] font-semibold text-gray-400 block">
                            Remediación &amp; Trámite ({clause.filingModality}):
                          </span>
                          <p className="text-cyan-200 leading-relaxed">{clause.remediation}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-8 space-y-3 text-xs text-gray-300">
              <div className="flex items-center gap-2 text-white text-sm font-bold">
                <Scale className="w-5 h-5 text-cyan-400" />
                <span>Motor de Compliance Cambiario Listo</span>
              </div>
              <p className="leading-relaxed text-gray-400">
                Selecciona uno de los contratos centralizados de Bancolombia o Davivienda en el panel izquierdo y presiona <strong className="text-white">Auditar Leyes Cambiarias con BioLLM</strong> para resaltar cláusula por cláusula qué estipulaciones cumplen o contradicen la normativa del Banco de la República (Res. Externa 1/2018, DCIP-83), DIAN, SARLAFT y régimen cooperativo (Ley 79/1988).
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
