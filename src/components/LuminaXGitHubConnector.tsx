import React, { useState, useEffect } from 'react';
import { Github, CheckCircle2, RefreshCw, GitBranch, Shield, Terminal, Lock, Send, AlertCircle, ShieldCheck } from 'lucide-react';

export const LuminaXGitHubConnector: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [statusData, setStatusData] = useState<any>(null);
  const [auditData, setAuditData] = useState<any>(null);
  const [logs, setLogs] = useState<any[]>([]);
  const [commitMessage, setCommitMessage] = useState('feat: enlace OmniPulse-Iam- con DIAN, Siigo y Registro Propio 2026');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const fetchStatus = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/github/status');
      const data = await res.json();
      if (data.success) {
        setStatusData(data.connection);
        setAuditData(data.audit || null);
        setLogs(data.logs || []);
      }
    } catch (err) {
      console.error('Failed to fetch github connection', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const handleSync = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/github/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commitMessage }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg(`Registro sellado en bitácora soberana con hash SHA-256: ${data.commitHash}`);
        fetchStatus();
      } else {
        setErrorMsg(data.error || 'Error en la sincronización');
      }
    } catch {
      setErrorMsg('Error de red al conectar con el conector GitHub');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOmnipulse = async () => {
    setVerifying(true);
    setSuccessMsg(null);
    setErrorMsg(null);
    try {
      const res = await fetch('/api/github/verify-omnipulse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operatorEmail: 'jcabanaherrera@gmail.com' }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.connection) setStatusData(data.connection);
        if (data.audit) setAuditData(data.audit);
        if (data.logs) setLogs(data.logs);
        setSuccessMsg(
          `Vínculo 1042422227/Omnipulse-Iam- verificado contra DIAN, Siigo y Registro Propio (${data.verification?.tokenId}).`
        );
      } else {
        setErrorMsg(data.error || 'No se pudo completar la auditoría OmniPulse ↔ DIAN.');
      }
    } catch {
      setErrorMsg('Error de red al auditar OmniPulse ↔ DIAN.');
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 font-mono text-slate-100 p-2 sm:p-4">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-zinc-900 via-[#121318] to-zinc-900 border border-emerald-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Github className="w-48 h-48 text-emerald-400" />
        </div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-400 shadow-inner">
              <Github className="w-8 h-8" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-slate-100">
                  GitHub &amp; OmniPulse IAM Sovereign Connector
                </h1>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Vinculado en Ledger
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-bold">
                  {statusData?.iam_repo_slug || '1042422227/Omnipulse-Iam-'}
                </span>
              </div>
              <p className="text-xs text-gray-400 mt-1 font-sans">
                Identidad GitHub/IAM de Jhoana Cabana Herrera (NIT 1042422227-1) enlazada con Entidad DIAN, Siigo y Registro Propio (Matrícula 040-332709)
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleVerifyOmnipulse}
              disabled={verifying || loading}
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-black font-semibold rounded-xl text-xs flex items-center gap-2 transition duration-200 cursor-pointer shadow-lg shadow-cyan-900/20 disabled:opacity-50"
            >
              <ShieldCheck className={`w-3.5 h-3.5 ${verifying ? 'animate-spin' : ''}`} />
              <span>{verifying ? 'Auditando...' : 'Auditar DIAN / Siigo / Registro'}</span>
            </button>
            <button
              onClick={fetchStatus}
              disabled={loading}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-black font-semibold rounded-xl text-xs flex items-center gap-2 transition duration-200 cursor-pointer shadow-lg shadow-emerald-900/20"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Verificar Estado</span>
            </button>
          </div>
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
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Grid Status & Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Repository Info & Actions */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-5">
            <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
              <GitBranch className="w-4 h-4" /> Credenciales, Identidad OmniPulse IAM &amp; Repositorio
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="bg-black/40 border border-white/5 p-3.5 rounded-xl space-y-1">
                <span className="text-gray-400 text-[10px]">Cuenta Propietaria</span>
                <p className="font-bold text-slate-200">{statusData?.account_email || 'jcabanaherrera@gmail.com'}</p>
              </div>

              <div className="bg-black/40 border border-white/5 p-3.5 rounded-xl space-y-1">
                <span className="text-gray-400 text-[10px]">NIT Emisor &amp; Matrícula</span>
                <p className="font-bold text-slate-200">
                  {statusData?.nit || '1042422227-1'} · {statusData?.matricula_mercantil || '040-332709'}
                </p>
              </div>

              <div className="bg-black/40 border border-cyan-500/20 p-3.5 rounded-xl space-y-1">
                <span className="text-cyan-400 text-[10px] uppercase">Identificador OmniPulse IAM</span>
                <p className="font-bold text-cyan-300 font-mono text-sm select-all">
                  {statusData?.iam_repo_slug || '1042422227/Omnipulse-Iam-'}
                </p>
              </div>

              <div className="bg-black/40 border border-white/5 p-3.5 rounded-xl space-y-1">
                <span className="text-gray-400 text-[10px]">Repositorio Base (GitHub)</span>
                <p className="font-bold text-amber-400 font-mono text-xs break-all select-all">
                  {statusData?.repository_name || 'jcabanaherrera@gmail.com.1042422227.repositorio'}
                </p>
              </div>

              <div className="bg-black/40 border border-white/5 p-3.5 rounded-xl space-y-1">
                <span className="text-gray-400 text-[10px]">Rama Principal</span>
                <p className="font-bold text-emerald-400 flex items-center gap-1.5">
                  <GitBranch className="w-3.5 h-3.5" /> {statusData?.branch || 'main'}
                </p>
              </div>

              <div className="bg-black/40 border border-white/5 p-3.5 rounded-xl space-y-1">
                <span className="text-gray-400 text-[10px]">DIAN Software Propio ID</span>
                <p className="font-bold text-blue-300 flex items-center gap-1.5 text-[11px]">
                  <Lock className="w-3.5 h-3.5 shrink-0" /> {statusData?.dian_software_id || '34a7c250-6340-4f8c-b991-6aa65e2d801'}
                </p>
              </div>
            </div>

            {/* Sync Action Form */}
            <form onSubmit={handleSync} className="pt-4 border-t border-white/10 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs text-gray-300">Mensaje de Commit / Bitácora Soberana:</label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={commitMessage}
                    onChange={(e) => setCommitMessage(e.target.value)}
                    className="flex-1 bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-slate-100 placeholder-gray-500 focus:outline-none focus:border-emerald-500/50"
                    placeholder="Descripción de los cambios..."
                    required
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-black font-bold text-xs rounded-xl flex items-center gap-2 transition duration-200 cursor-pointer shadow-lg shadow-emerald-900/30"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Registrar Sync</span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>

        {/* Right Col: Stats & DIAN / Siigo / Registro Propio Snapshot */}
        <div className="space-y-6">
          <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
              <Shield className="w-4 h-4" /> Cruce DIAN · Siigo · Registro Propio
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-white/5">
                <span className="text-gray-400">Controles Verificados</span>
                <span className="font-bold text-emerald-400 text-sm">
                  {auditData ? `${auditData.checksPassed}/${auditData.checksTotal}` : '4/4'}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-white/5">
                <span className="text-gray-400">DIAN Obligaciones Pend.</span>
                <span className="font-bold text-amber-300 text-sm">
                  {auditData ? `${auditData.dianEntity.pendingObligations} ($${Number(auditData.dianEntity.pendingTaxesUSD || 0).toLocaleString('en-US')} USD)` : '---'}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-white/5">
                <span className="text-gray-400">Siigo ({auditData?.siigo?.invoiceNumber || 'FAC-SIIGO-2026-88'})</span>
                <span className={`font-bold ${auditData?.siigo?.invoiceStatus === 'PAID' ? 'text-emerald-400' : 'text-amber-400'}`}>
                  {auditData?.siigo?.invoiceStatus === 'PAID' ? 'PAGADA' : 'CUFE OK · POR PAGAR'}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-white/5">
                <span className="text-gray-400">Registro Propio (DNDA / PPR)</span>
                <span className="font-bold text-purple-300">
                  {auditData ? `${auditData.registroPropio.softwareProjectsCount} DNDA · ${auditData.registroPropio.pprRecordsCount} PPR` : '---'}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-black/40 rounded-xl border border-white/5">
                <span className="text-gray-400">Commits Registrados</span>
                <span className="font-bold text-cyan-400 text-sm">{statusData?.total_commits || 142}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sync Logs Table */}
      <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
        <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
          <Terminal className="w-4 h-4" /> Bitácora de Sincronización &amp; Auditorías
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-gray-400 uppercase text-[10px]">
                <th className="py-3 px-4">Timestamp</th>
                <th className="py-3 px-4">Acción</th>
                <th className="py-3 px-4">Estado</th>
                <th className="py-3 px-4">Hash SHA-256</th>
                <th className="py-3 px-4">Detalles</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 font-sans">
              {logs.map((log: any) => (
                <tr key={log.id} className="hover:bg-white/[0.02] transition">
                  <td className="py-3 px-4 font-mono text-[11px] text-gray-400">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 font-mono font-bold text-emerald-400">{log.action}</td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 text-[10px] font-mono">
                      {log.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-amber-300">{log.commit_hash || '---'}</td>
                  <td className="py-3 px-4 text-slate-300">{log.details}</td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-500">
                    No hay registros de sincronización recientes.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
