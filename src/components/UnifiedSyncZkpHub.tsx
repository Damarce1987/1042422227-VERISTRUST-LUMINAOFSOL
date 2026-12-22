import React, { useState, useEffect, useCallback } from 'react';
import {
  Bot,
  Cpu,
  Lock,
  Link2,
  Play,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Scale,
  UserCheck
} from 'lucide-react';

interface UnifiedSyncZkpHubProps {
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

export const UnifiedSyncZkpHub: React.FC<UnifiedSyncZkpHubProps> = ({ onNotify }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [executing, setExecuting] = useState(false);

  // Proposal / Process input state
  const [proposalTitle, setProposalTitle] = useState('Certificación Lote Superconductores & Telemetría 4 Nodos');
  const [domain, setDomain] = useState('metales');
  const [sourceEnvironment, setSourceEnvironment] = useState<'prod' | 'staging' | 'sandbox'>('prod');
  const [estimatedUsd, setEstimatedUsd] = useState('45');
  const [technicalSupport, setTechnicalSupport] = useState('LAB-SC-2026-01 + CUFE-DIAN-VERIFICADO');

  const loadState = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/operational-monitor/orchestration/state');
      const json = await res.json();
      if (json.success) {
        setData(json);
      }
    } catch (err: any) {
      onNotify(err?.message || 'Error cargando sincronización de motores y bots.', 'error');
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    loadState();
  }, [loadState]);

  const handleExecuteSync = async (e: React.FormEvent) => {
    e.preventDefault();
    setExecuting(true);
    try {
      const res = await fetch('/api/operational-monitor/orchestration/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          proposalTitle,
          domain,
          sourceEnvironment,
          estimatedUsd: Number(estimatedUsd || 0),
          technicalSupport
        })
      });
      const json = await res.json();
      if (json.success) {
        onNotify(
          json.allPassed
            ? `Sincronizado y anclado en Bloque #${json.ledgerBlockId} con ZKP (${json.latencyMs} ms). Esperando firma del operador.`
            : `Bloqueado por reglas regulatorias y registrado con ZKP en Bloque #${json.ledgerBlockId}.`,
          json.allPassed ? 'success' : 'error'
        );
        await loadState();
      } else {
        onNotify(json.error || 'Error ejecutando sincronización.', 'error');
      }
    } catch (err: any) {
      onNotify(err?.message || 'Error ejecutando orquestación.', 'error');
    } finally {
      setExecuting(false);
    }
  };

  const handleToggleBot = async (botId: string, currentStatus: string) => {
    const nextStatus = currentStatus === 'ACTIVE' ? 'PAUSED' : 'ACTIVE';
    try {
      const res = await fetch(`/api/operational-monitor/orchestration/bots/${botId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        onNotify(`Bot actualizado a ${nextStatus}.`, 'success');
        await loadState();
      }
    } catch (err: any) {
      onNotify(err?.message || 'No se pudo actualizar el bot.', 'error');
    }
  };

  const handleOperatorDecision = async (processId: string, decision: 'APROBAR' | 'RECHAZAR') => {
    try {
      const res = await fetch(`/api/operational-monitor/orchestration/approve/${processId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ decision })
      });
      const json = await res.json();
      if (json.success) {
        onNotify(
          `Decisión del operador (${decision}) sellada con ZKP en Bloque #${json.blockId}.`,
          decision === 'APROBAR' ? 'success' : 'error'
        );
        await loadState();
      }
    } catch (err: any) {
      onNotify(err?.message || 'Error sellando decisión del operador.', 'error');
    }
  };

  const engines: any[] = data?.engines || [];
  const bots: any[] = data?.bots || [];
  const regulatoryFramework: any[] = data?.regulatoryFramework || [];
  const blockchain = data?.blockchain || { totalBlocks: 0, chainIntact: true, recentBlocks: [] };
  const processes: any[] = data?.processes || [];
  const sharedTruth = data?.sharedTruth || {};

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#101216] border border-white/10 rounded-xl p-5">
        <div>
          <p className="text-xs text-emerald-400 font-medium">
            Fuente Única de Verdad · Local + Nube · Supervisión Humana Obligatoria
          </p>
          <h3 className="text-xl font-bold text-white mt-0.5">
            Orquestación: 3 Motores, 8 Bots, Marco Regulatorio y ZKP Blockchain
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-3xl">
            Sincroniza en tiempo real <span className="text-slate-200">LuminaX Oráculos</span>, <span className="text-slate-200">Monitor Operativo/DIAN</span> y <span className="text-slate-200">Anclaje ZKP</span> con TRM única (<span className="font-mono text-emerald-300">${Number(sharedTruth.trmCop || 4185).toLocaleString('es-CO')} COP</span>) y techo mensual (<span className="font-mono text-emerald-300">${sharedTruth.ceilingUsd || 120} USD</span>). Ningún dato personal sale a la blockchain.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className={`px-3 py-1.5 rounded-lg border text-xs font-mono flex items-center gap-1.5 ${
            blockchain.chainIntact
              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
              : 'bg-red-500/10 border-red-500/30 text-red-300'
          }`}>
            <Link2 className="w-3.5 h-3.5" />
            <span>{blockchain.totalBlocks} Bloques · {blockchain.chainIntact ? 'Cadena Íntegra' : 'Revisar Cadena'}</span>
          </div>
          <button
            type="button"
            onClick={loadState}
            disabled={loading}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 cursor-pointer"
            title="Sincronizar vista"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* 3 Engines Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {engines.map((eng) => (
          <div key={eng.id} className="bg-[#101216] border border-white/10 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Cpu className="w-4 h-4 text-cyan-400 shrink-0" />
                {eng.name}
              </span>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 shrink-0">
                {eng.status}
              </span>
            </div>
            <p className="text-xs font-mono text-amber-300">{eng.metricLabel}</p>
            <p className="text-[11px] text-slate-400 leading-relaxed">{eng.detail}</p>
            <p className="text-[11px] text-slate-300 pt-1">
              Bots asignados: <span className="font-medium text-white">{(eng.botsAssigned || []).join(', ')}</span>
            </p>
          </div>
        ))}
      </div>

      {/* 8 Institutional Bots Grid + Regulatory Framework */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 8 Institutional Bots */}
        <div className="lg:col-span-8 bg-[#101216] border border-white/10 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Bot className="w-4 h-4 text-emerald-400" />
                Mesa de los 8 Bots Institucionales (Bajo Supervisión del Operador)
              </h4>
              <p className="text-xs text-slate-400">
                Cada bot valida su criterio y firma su hash; ninguno puede autorizar pagos ni saltar cuarentena por su cuenta.
              </p>
            </div>
            <span className="text-xs font-mono text-slate-300">
              {bots.filter((b) => b.status === 'ACTIVE').length} / {bots.length} activos
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {bots.map((bot) => {
              const active = bot.status === 'ACTIVE';
              return (
                <div key={bot.id} className="p-3 rounded-lg bg-[#0A0B0E] border border-white/10 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-xs font-bold text-white">{bot.bot_name}</span>
                      <span className="text-[10px] text-slate-400 block">{bot.codename}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleBot(bot.id, bot.status)}
                      className={`px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${
                        active
                          ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                          : 'bg-white/5 text-slate-400 border border-white/10'
                      }`}
                    >
                      {active ? 'ACTIVO' : 'PAUSADO'}
                    </button>
                  </div>
                  <p className="text-[11px] text-cyan-300/90">{bot.assigned_engine}</p>
                  <p className="text-[11px] text-slate-400">{bot.regulatory_mandate}</p>
                  <div className="flex items-center justify-between pt-1 text-[10px] font-mono text-slate-500">
                    <span>Último: <strong className={bot.last_verdict === 'BLOQUEADO' ? 'text-amber-300' : 'text-emerald-300'}>{bot.last_verdict}</strong></span>
                    <span>{bot.last_hash}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Regulatory Framework & Recent Blockchain Ledger */}
        <div className="lg:col-span-4 space-y-5">
          <div className="bg-[#101216] border border-white/10 rounded-xl p-5 space-y-3">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Scale className="w-4 h-4 text-amber-400" />
              Marco Regulatorio Sincronizado
            </h4>
            <div className="space-y-2">
              {regulatoryFramework.map((reg) => (
                <div key={reg.code} className="p-2.5 rounded-lg bg-[#0A0B0E] border border-white/10 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-amber-300 text-[11px]">{reg.code}</span>
                    <span className="text-[10px] font-mono text-emerald-300">{reg.ownerBot} · {reg.status}</span>
                  </div>
                  <p className="text-[11px] text-slate-300 mt-0.5">{reg.title}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#101216] border border-white/10 rounded-xl p-5 space-y-2.5">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Lock className="w-4 h-4 text-cyan-400" />
              Últimos Bloques ZKP en Cadena
            </h4>
            <div className="space-y-1.5">
              {(blockchain.recentBlocks || []).slice(0, 4).map((blk: any) => (
                <div key={blk.id} className="px-2.5 py-2 rounded-lg bg-[#0A0B0E] border border-white/10 text-[10px] font-mono">
                  <div className="flex items-center justify-between text-slate-200">
                    <span>Bloque #{blk.id} · {blk.type}</span>
                    <span className="text-emerald-400">OK</span>
                  </div>
                  <div className="text-slate-500 truncate">hash: {blk.hash}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Real-time Execution Form + Live Process Ledger */}
      <div className="bg-[#101216] border border-white/10 rounded-xl p-5 space-y-4">
        <div>
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <Play className="w-4 h-4 text-emerald-400" />
            Ejecutar Sincronización en Tiempo Real (Oráculos → Reglas → 8 Bots → ZKP)
          </h4>
          <p className="text-xs text-slate-400">
            Evalúa una propuesta o registro técnico contra los 3 motores y ancla su prueba Zero-Knowledge en la cadena de bloques.
          </p>
        </div>

        <form onSubmit={handleExecuteSync} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
          <div className="lg:col-span-2">
            <label className="block text-[11px] text-slate-400 mb-1">Propuesta / Proceso a Sincronizar</label>
            <input
              type="text"
              required
              value={proposalTitle}
              onChange={(e) => setProposalTitle(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Dominio</label>
            <select
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 text-white"
            >
              <option value="metales">Metales (Litio / Oro)</option>
              <option value="yacimientos">Yacimientos / Petróleo</option>
              <option value="materias_primas">Superconductores & Chips</option>
              <option value="reciclaje">Materiales de Reciclaje</option>
              <option value="geofisica">Geofísica & Oráculos</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Entorno Origen</label>
            <select
              value={sourceEnvironment}
              onChange={(e) => setSourceEnvironment(e.target.value as any)}
              className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 text-white"
            >
              <option value="prod">prod (Operación Real)</option>
              <option value="staging">staging (Revisión)</option>
              <option value="sandbox">sandbox (Prueba Aislada)</option>
            </select>
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Impacto USD</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={estimatedUsd}
              onChange={(e) => setEstimatedUsd(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 font-mono text-white"
            />
          </div>
          <div className="flex items-end">
            <button
              type="submit"
              disabled={executing}
              className="w-full py-2 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold cursor-pointer disabled:opacity-50"
            >
              {executing ? 'Orquestando...' : 'Sincronizar & Anclar ZKP'}
            </button>
          </div>
          <div className="sm:col-span-2 lg:col-span-6">
            <label className="block text-[11px] text-slate-400 mb-1">Soporte Técnico / Documental (ocultado con ZKP al anclar)</label>
            <input
              type="text"
              value={technicalSupport}
              onChange={(e) => setTechnicalSupport(e.target.value)}
              placeholder="Ej. Certificado ensayo LAB-2026 + CUFE DIAN"
              className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 text-white"
            />
          </div>
        </form>

        {/* Real-time Process Registry */}
        <div className="space-y-3 pt-2">
          <h5 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            Registro Auditable de Procesos en Tiempo Real ({processes.length})
          </h5>

          {processes.length === 0 && (
            <p className="text-xs text-slate-500 py-4 text-center border border-dashed border-white/10 rounded-lg">
              Aún no hay procesos orquestados. Pulsa "Sincronizar & Anclar ZKP" para correr el consenso de los 3 motores y 8 bots.
            </p>
          )}

          {processes.map((proc) => (
            <div key={proc.id} className="p-4 rounded-xl bg-[#0A0B0E] border border-white/10 space-y-3 text-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-cyan-300 font-bold">{proc.id}</span>
                    <span className="text-white font-semibold">{proc.proposal_title}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Dominio: <span className="text-slate-200">{proc.domain}</span> · Origen: <span className="font-mono">{proc.source_environment}</span> · Bloque Ledger: <span className="font-mono text-emerald-300">#{proc.ledger_block_id}</span> · {proc.latency_ms} ms
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <span className={`px-2.5 py-1 rounded text-[11px] font-semibold ${
                    proc.operator_status === 'APROBADO_OPERADOR_ZKP'
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : proc.operator_status === 'BLOQUEADO_REGLAS' || proc.operator_status === 'RECHAZADO_OPERADOR'
                      ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                      : 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
                  }`}>
                    {proc.operator_status}
                  </span>
                  {proc.operator_status === 'PENDIENTE_OPERADOR' && (
                    <>
                      <button
                        type="button"
                        onClick={() => handleOperatorDecision(proc.id, 'APROBAR')}
                        className="px-2.5 py-1 rounded bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                      >
                        <UserCheck className="w-3 h-3" />
                        <span>Aprobar (Operador)</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOperatorDecision(proc.id, 'RECHAZAR')}
                        className="px-2.5 py-1 rounded bg-white/5 hover:bg-red-500/20 border border-white/10 text-red-300 text-[11px] cursor-pointer"
                      >
                        Rechazar
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* ZKP Proof Strip */}
              <div className="p-2.5 rounded-lg bg-[#101216] border border-white/5 font-mono text-[10px] text-slate-300 space-y-1">
                <div className="truncate"><span className="text-emerald-400">ZKP Proof:</span> {proc.zkp_proof}</div>
                <div className="truncate"><span className="text-cyan-400">Commitment (0 bytes PII):</span> {proc.zkp_commitment}</div>
                <div className="truncate"><span className="text-amber-300">Ledger Hash:</span> {proc.ledger_hash}</div>
              </div>

              {/* Regulatory Checks & Bot Consensus */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-slate-400">Reglas Regulatorias</div>
                  {(proc.regulatory_checks || []).map((c: any, idx: number) => (
                    <div key={idx} className="flex items-start gap-1.5 text-[11px]">
                      {c.passed ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      )}
                      <span className={c.passed ? 'text-slate-300' : 'text-amber-200'}>
                        <strong>{c.rule}:</strong> {c.note}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-slate-400">Consenso de los 8 Bots</div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(proc.bot_votes || []).map((v: any) => (
                      <div key={v.botId} className="px-2 py-1 rounded bg-white/[0.02] border border-white/5 flex items-center justify-between text-[10px]">
                        <span className="text-white font-medium">{v.botName}</span>
                        <span className={
                          v.vote === 'APROBADO'
                            ? 'text-emerald-300 font-mono'
                            : v.vote === 'BLOQUEADO'
                            ? 'text-amber-300 font-mono'
                            : 'text-slate-400 font-mono'
                        }>
                          {v.vote}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
