import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  RefreshCw, 
  ShieldCheck, 
  ShieldAlert, 
  AlertTriangle, 
  CheckCircle2, 
  Layers, 
  GitBranch, 
  ArrowRight, 
  Terminal, 
  Download, 
  Copy, 
  Check, 
  Sliders, 
  Sparkles, 
  Database,
  Cpu,
  Lock,
  Search,
  Filter,
  Flame,
  FileCheck
} from 'lucide-react';
import { LedgerEntry } from '../types';
import { 
  recursiveLedgerIntegrityScan, 
  generateCanonicalGenesisChain, 
  RecursiveScanAuditReport, 
  RecursiveScanNodeResult,
  computeCanonicalPayload,
  computeSha256
} from '../lib/ledgerRecursiveAudit';

interface LedgerRecursiveAuditViewProps {
  onScanComplete?: (report: RecursiveScanAuditReport) => void;
}

export const LedgerRecursiveAuditView: React.FC<LedgerRecursiveAuditViewProps> = ({
  onScanComplete
}) => {
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanProgress, setScanProgress] = useState<{ current: number; total: number; depth: number } | null>(null);
  const [report, setReport] = useState<RecursiveScanAuditReport | null>(null);
  const [selectedNode, setSelectedNode] = useState<RecursiveScanNodeResult | null>(null);
  const [simulatedAnomaly, setSimulatedAnomaly] = useState<'NONE' | 'ORPHAN' | 'INJECTION' | 'BOTH'>('NONE');
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<'ALL' | 'ANOMALIES' | 'VERIFIED'>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [remediated, setRemediated] = useState<boolean>(false);

  // Fetch or generate current ledger
  const loadWorkingLedger = useCallback(async (): Promise<LedgerEntry[]> => {
    try {
      const res = await fetch('/api/ledger');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) {
          return data;
        }
      }
    } catch (_) {}

    try {
      const local = localStorage.getItem('ledger_data');
      if (local) {
        const parsed = JSON.parse(local);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (_) {}

    const generated = await generateCanonicalGenesisChain(16);
    localStorage.setItem('ledger_data', JSON.stringify(generated));
    return generated;
  }, []);

  // Primary Recursive Scan execution function
  const executeRecursiveScan = useCallback(async (overrideAnomaly?: 'NONE' | 'ORPHAN' | 'INJECTION' | 'BOTH') => {
    setIsScanning(true);
    setRemediated(false);
    setScanProgress({ current: 0, total: 0, depth: 0 });

    try {
      const baseLedger = await loadWorkingLedger();
      const anomalyMode = overrideAnomaly !== undefined ? overrideAnomaly : simulatedAnomaly;
      let workingLedger: LedgerEntry[] = [...baseLedger];

      // Inject simulated anomalies to proactively test detection
      if (anomalyMode === 'ORPHAN' || anomalyMode === 'BOTH') {
        const orphanId = 9801;
        workingLedger.push({
          id: orphanId,
          timestamp: new Date().toISOString(),
          type: 'WALLET_TRANSACTION',
          data: {
            alert: 'Bloque huérfano sin enlace con predecesor canónico',
            tx_amount: 75000,
            simulated: true
          },
          prev_hash: '0x_UNKNOWN_DISCONNECTED_ANCESTOR_894129bbfae',
          hash: '0x77ab120938f01029ba889cdefa110298374189'
        });
      }

      if (anomalyMode === 'INJECTION' || anomalyMode === 'BOTH') {
        const lastBlock = workingLedger[workingLedger.length - 1];
        const injectionId = 9802;
        const injectedPayload = JSON.stringify({
          op: 'FORCE_MEMPOOL_DRAIN',
          anomaly: 'MALICIOUS_INJECTION',
          unauthorizedStateMutation: true
        });
        workingLedger.push({
          id: injectionId,
          timestamp: new Date().toISOString(),
          type: 'MALICIOUS_INJECTION',
          data: injectedPayload,
          prev_hash: lastBlock ? lastBlock.hash : '0',
          // Stored hash deliberately differs from SHA-256 of payload to simulate state corruption
          hash: 'bad_injected_hash_deadbeef_unauthorized_state_mutation_778'
        });
      }

      // Execute recursive traversal algorithm
      const auditResult = await recursiveLedgerIntegrityScan(
        workingLedger,
        (current, total, depth) => {
          setScanProgress({ current, total, depth });
        }
      );

      setReport(auditResult);
      if (onScanComplete) {
        onScanComplete(auditResult);
      }

      // Auto-select anomaly if found, otherwise genesis
      const firstAnomaly = auditResult.nodes.find(
        n => n.status === 'ORPHAN_BLOCK' || n.status === 'INJECTION_ATTEMPT'
      );
      setSelectedNode(firstAnomaly || auditResult.nodes[0] || null);
    } catch (err) {
      console.error('Error during recursive ledger scan:', err);
    } finally {
      setIsScanning(false);
    }
  }, [loadWorkingLedger, simulatedAnomaly, onScanComplete]);

  // Initial scan on mount
  useEffect(() => {
    executeRecursiveScan('NONE');
  }, []);

  // Quick clipboard copy
  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2000);
  };

  // Remediation: Remove anomalies and re-scan canonically
  const handleRemediate = async () => {
    setSimulatedAnomaly('NONE');
    setRemediated(true);
    // Clear any tainted keys from local storage
    try {
      const clean = await generateCanonicalGenesisChain(16);
      localStorage.setItem('ledger_data', JSON.stringify(clean));
    } catch (_) {}
    await executeRecursiveScan('NONE');
  };

  // Filtered nodes
  const filteredNodes = (report?.nodes || []).filter(node => {
    if (filterStatus === 'ANOMALIES') {
      if (node.status === 'VERIFIED' || node.status === 'GENESIS') return false;
    } else if (filterStatus === 'VERIFIED') {
      if (node.status !== 'VERIFIED' && node.status !== 'GENESIS') return false;
    }

    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      return (
        node.blockId.toString().includes(q) ||
        node.type.toLowerCase().includes(q) ||
        node.storedHash.toLowerCase().includes(q) ||
        node.recalculatedHash.toLowerCase().includes(q) ||
        node.reason.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Export JSON Report
  const handleExportReport = () => {
    if (!report) return;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(report, null, 2));
    const a = document.createElement('a');
    a.setAttribute('href', dataStr);
    a.setAttribute('download', `auditoria_recursiva_ledger_${Date.now()}.json`);
    document.body.appendChild(a);
    a.click();
    a.remove();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Control Deck */}
      <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-5 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-semibold flex items-center gap-1.5">
                <RefreshCw className="w-3 h-3 animate-spin-slow text-emerald-400" />
                ESCÁNER RECURSIVO DE INTEGRIDAD
              </span>
              <span className="text-xs text-gray-400 font-mono">
                SHA-256 CANÓNICO • PREDECESOR RECALCULADO
              </span>
            </div>
            <h2 className="text-xl font-bold text-white font-mono flex items-center gap-2">
              <GitBranch className="w-6 h-6 text-emerald-400" />
              Verificación Recursiva de Hashes del Ledger
            </h2>
            <p className="text-xs text-gray-400 mt-1 max-w-2xl leading-relaxed">
              Recorre recursivamente la secuencia de bloques, recalculando el hash SHA-256 de cada bloque a partir de su payload canónico y el hash del predecesor para identificar de forma proactiva bloques huérfanos o intentos de inyección.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => executeRecursiveScan()}
              disabled={isScanning}
              className="px-4 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-mono text-xs font-bold rounded-xl transition-all shadow-lg shadow-emerald-900/30 flex items-center gap-2 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
              <span>{isScanning ? 'Escaneando Recursivamente...' : 'Ejecutar Escaneo Recursivo'}</span>
            </button>

            {report && (
              <button
                onClick={handleExportReport}
                className="px-3 py-2 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white border border-white/10 font-mono text-xs rounded-xl transition-all flex items-center gap-1.5"
                title="Descargar dictamen forense en JSON"
              >
                <Download className="w-4 h-4" />
                <span>Exportar JSON</span>
              </button>
            )}
          </div>
        </div>

        {/* Scan Progress Bar (Visible when scanning) */}
        {isScanning && scanProgress && (
          <div className="mt-4 pt-4 border-t border-white/10">
            <div className="flex justify-between text-xs font-mono text-gray-300 mb-1">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <Cpu className="w-3.5 h-3.5 animate-pulse" />
                Recursión en Profundidad [{scanProgress.depth}]
              </span>
              <span>
                Bloque {scanProgress.current} de {scanProgress.total}
              </span>
            </div>
            <div className="w-full bg-white/5 h-2 rounded-full overflow-hidden border border-white/10">
              <div 
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-150"
                style={{ width: `${(scanProgress.current / Math.max(scanProgress.total, 1)) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Diagnostic Simulator & Remediation Controls */}
        <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-gray-400 flex items-center gap-1">
              <Sliders className="w-3.5 h-3.5 text-rose-400" />
              Inyección de Prueba:
            </span>
            <button
              onClick={() => {
                setSimulatedAnomaly('NONE');
                executeRecursiveScan('NONE');
              }}
              className={`px-2.5 py-1 rounded-lg border transition-all ${
                simulatedAnomaly === 'NONE'
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-semibold'
                  : 'bg-white/5 text-gray-400 border-white/10 hover:text-white'
              }`}
            >
              Limpio (100% Íntegro)
            </button>
            <button
              onClick={() => {
                setSimulatedAnomaly('ORPHAN');
                executeRecursiveScan('ORPHAN');
              }}
              className={`px-2.5 py-1 rounded-lg border transition-all ${
                simulatedAnomaly === 'ORPHAN'
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40 font-semibold'
                  : 'bg-white/5 text-gray-400 border-white/10 hover:text-amber-400'
              }`}
            >
              + Bloque Huérfano
            </button>
            <button
              onClick={() => {
                setSimulatedAnomaly('INJECTION');
                executeRecursiveScan('INJECTION');
              }}
              className={`px-2.5 py-1 rounded-lg border transition-all ${
                simulatedAnomaly === 'INJECTION'
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/40 font-semibold'
                  : 'bg-white/5 text-gray-400 border-white/10 hover:text-rose-400'
              }`}
            >
              + Inyección de Hash
            </button>
            <button
              onClick={() => {
                setSimulatedAnomaly('BOTH');
                executeRecursiveScan('BOTH');
              }}
              className={`px-2.5 py-1 rounded-lg border transition-all ${
                simulatedAnomaly === 'BOTH'
                  ? 'bg-purple-500/20 text-purple-300 border-purple-500/40 font-semibold'
                  : 'bg-white/5 text-gray-400 border-white/10 hover:text-purple-400'
              }`}
            >
              Ataque Combinado
            </button>
          </div>

          {report && !report.isFullyIntegrityIntact && (
            <button
              onClick={handleRemediate}
              className="px-3 py-1.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 rounded-xl transition-all flex items-center gap-1.5 font-bold"
            >
              <Flame className="w-3.5 h-3.5 text-rose-400" />
              <span>Aislar Amenazas y Re-Sellar Cadena</span>
            </button>
          )}

          {remediated && (
            <span className="text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Cadena canónica re-sellada al 100%
            </span>
          )}
        </div>
      </div>

      {/* KPI Cards Grid */}
      {report && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <div className="bg-[#0E1118] border border-white/10 p-3.5 rounded-xl">
            <div className="text-[11px] font-mono text-gray-400">ESTADO GLOBAL</div>
            <div className="mt-1 flex items-center gap-1.5">
              {report.isFullyIntegrityIntact ? (
                <>
                  <ShieldCheck className="w-5 h-5 text-emerald-400" />
                  <span className="text-sm font-bold font-mono text-emerald-400">CADENA ÍNTEGRA</span>
                </>
              ) : (
                <>
                  <ShieldAlert className="w-5 h-5 text-rose-400" />
                  <span className="text-sm font-bold font-mono text-rose-400">AMENAZA ACTIVA</span>
                </>
              )}
            </div>
          </div>

          <div className="bg-[#0E1118] border border-white/10 p-3.5 rounded-xl">
            <div className="text-[11px] font-mono text-gray-400">PROFUNDIDAD MÁXIMA</div>
            <div className="text-lg font-bold font-mono text-white mt-1 flex items-baseline gap-1">
              <span>{report.maxDepthReached}</span>
              <span className="text-xs font-normal text-gray-500">niveles</span>
            </div>
          </div>

          <div className="bg-[#0E1118] border border-white/10 p-3.5 rounded-xl">
            <div className="text-[11px] font-mono text-gray-400">BLOQUES ESCANEADOS</div>
            <div className="text-lg font-bold font-mono text-white mt-1">
              {report.totalBlocks}
            </div>
          </div>

          <div className="bg-[#0E1118] border border-white/10 p-3.5 rounded-xl">
            <div className="text-[11px] font-mono text-gray-400">HUÉRFANOS PROACTIVOS</div>
            <div className="text-lg font-bold font-mono mt-1 flex items-center gap-1">
              <span className={report.orphanCount > 0 ? 'text-amber-400' : 'text-emerald-400'}>
                {report.orphanCount}
              </span>
              {report.orphanCount > 0 && (
                <span className="text-[10px] px-1.5 py-0.2 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded">
                  DESVINCULADO
                </span>
              )}
            </div>
          </div>

          <div className="bg-[#0E1118] border border-white/10 p-3.5 rounded-xl">
            <div className="text-[11px] font-mono text-gray-400">INYECCIONES DETECTADAS</div>
            <div className="text-lg font-bold font-mono mt-1 flex items-center gap-1">
              <span className={report.injectionCount > 0 ? 'text-rose-400' : 'text-emerald-400'}>
                {report.injectionCount}
              </span>
              {report.injectionCount > 0 && (
                <span className="text-[10px] px-1.5 py-0.2 bg-rose-500/20 text-rose-300 border border-rose-500/30 rounded">
                  HASH MISMATCH
                </span>
              )}
            </div>
          </div>

          <div className="bg-[#0E1118] border border-white/10 p-3.5 rounded-xl">
            <div className="text-[11px] font-mono text-gray-400">INTEGRIDAD / TIEMPO</div>
            <div className="text-lg font-bold font-mono text-white mt-1 flex items-baseline justify-between">
              <span className={report.integrityPercentage === 100 ? 'text-emerald-400' : 'text-rose-400'}>
                {report.integrityPercentage}%
              </span>
              <span className="text-[11px] font-normal text-gray-400">
                {report.executionTimeMs}ms
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Main Audit Workspace: Table on left, Forensic Inspector on right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Recursive Scan Nodes Table (2 cols on lg) */}
        <div className="lg:col-span-2 bg-[#0E1118] border border-white/10 rounded-2xl p-5 flex flex-col space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/10">
            <div>
              <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-400" />
                Traza del Stack Recursivo & Comparación de Hashes
              </h3>
              <p className="text-[11px] text-gray-400">
                Comparación directa entre el hash almacenado y el hash recalculado a partir del bloque predecesor.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Buscar bloque, hash..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-[#0A0C10] border border-white/10 text-white rounded-lg pl-8 pr-3 py-1.5 text-xs font-mono focus:outline-none focus:border-emerald-500/50 w-44"
                />
              </div>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value as any)}
                className="bg-[#0A0C10] border border-white/10 text-gray-300 rounded-lg px-2.5 py-1.5 text-xs font-mono focus:outline-none focus:border-emerald-500/50"
              >
                <option value="ALL">Todos ({report?.nodes.length || 0})</option>
                <option value="ANOMALIES">Anomalías ({ (report?.orphanCount || 0) + (report?.injectionCount || 0) })</option>
                <option value="VERIFIED">Verificados ({report?.verifiedCount || 0})</option>
              </select>
            </div>
          </div>

          {/* Table Container */}
          <div className="overflow-x-auto max-h-[500px] scrollbar-thin scrollbar-thumb-white/10">
            <table className="w-full text-left font-mono text-xs">
              <thead className="sticky top-0 bg-[#0A0C10] text-gray-400 border-b border-white/10">
                <tr>
                  <th className="py-2.5 px-3">PROF.</th>
                  <th className="py-2.5 px-3">BLOQUE</th>
                  <th className="py-2.5 px-3">HASH ALMACENADO vs RECALCULADO</th>
                  <th className="py-2.5 px-3">PREDECESOR (prev_hash)</th>
                  <th className="py-2.5 px-3">ESTADO PROACTIVO</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredNodes.map((node) => {
                  const isSelected = selectedNode?.blockId === node.blockId;
                  const isAnomaly = node.status === 'ORPHAN_BLOCK' || node.status === 'INJECTION_ATTEMPT';

                  return (
                    <tr
                      key={`${node.blockId}-${node.depth}`}
                      onClick={() => setSelectedNode(node)}
                      className={`cursor-pointer transition-colors ${
                        isSelected 
                          ? 'bg-emerald-500/10 border-l-2 border-emerald-400' 
                          : isAnomaly 
                          ? 'bg-rose-500/5 hover:bg-rose-500/10' 
                          : 'hover:bg-white/5'
                      }`}
                    >
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span className="text-gray-400 font-bold">
                          d[{node.depth}]
                        </span>
                      </td>

                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <div className="font-bold text-white">#{node.blockId}</div>
                        <div className="text-[10px] text-gray-400">{node.type}</div>
                      </td>

                      <td className="py-2.5 px-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-gray-400 w-9">Alm:</span>
                            <span className="font-mono text-gray-300">
                              {node.storedHash.substring(0, 14)}...
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] text-emerald-400 w-9">Rec:</span>
                            <span className="font-mono text-emerald-400">
                              {node.recalculatedHash.substring(0, 14)}...
                            </span>
                            {node.hashMatch ? (
                              <span className="text-[9px] px-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded">
                                MATCH
                              </span>
                            ) : (
                              <span className="text-[9px] px-1 bg-rose-500/20 text-rose-400 border border-rose-500/30 rounded font-bold">
                                MISMATCH
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      <td className="py-2.5 px-3">
                        <div className="text-[11px] text-gray-300">
                          {node.isGenesis ? (
                            <span className="text-cyan-400">Genesis (0)</span>
                          ) : (
                            <span className="font-mono">
                              {node.prevHash.substring(0, 12)}...
                            </span>
                          )}
                        </div>
                        <div className="text-[10px]">
                          {node.predecessorMatch ? (
                            <span className="text-emerald-400 flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 inline" /> Enlace OK
                            </span>
                          ) : (
                            <span className="text-amber-400 flex items-center gap-1 font-bold">
                              <AlertTriangle className="w-3 h-3 inline" /> Huérfano
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-2.5 px-3 whitespace-nowrap">
                        {node.status === 'VERIFIED' && (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                            ✓ VERIFICADO
                          </span>
                        )}
                        {node.status === 'GENESIS' && (
                          <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30 text-[10px] font-bold">
                            RAÍZ GÉNESIS
                          </span>
                        )}
                        {node.status === 'ORPHAN_BLOCK' && (
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold animate-pulse">
                            ⚠️ HUÉRFANO
                          </span>
                        )}
                        {node.status === 'INJECTION_ATTEMPT' && (
                          <span className="px-2 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-[10px] font-bold animate-pulse">
                            🚨 INYECCIÓN
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Column: Forensic Node Inspection Drawer */}
        <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-5 flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-white/10">
              <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                <Terminal className="w-4 h-4 text-emerald-400" />
                Inspector Forense de Bloque
              </h3>
              {selectedNode && (
                <span className="text-xs font-mono text-emerald-400 font-bold">
                  Bloque #{selectedNode.blockId}
                </span>
              )}
            </div>

            {selectedNode ? (
              <div className="mt-4 space-y-4 text-xs font-mono">
                {/* Status Diagnostic Card */}
                <div className={`p-3 rounded-xl border ${
                  selectedNode.status === 'VERIFIED'
                    ? 'bg-emerald-500/10 border-emerald-500/30'
                    : selectedNode.status === 'GENESIS'
                    ? 'bg-cyan-500/10 border-cyan-500/30'
                    : selectedNode.status === 'ORPHAN_BLOCK'
                    ? 'bg-amber-500/15 border-amber-500/30'
                    : 'bg-rose-500/15 border-rose-500/30'
                }`}>
                  <div className="flex items-center gap-2 font-bold mb-1">
                    {selectedNode.status === 'VERIFIED' && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                    {selectedNode.status === 'GENESIS' && <Lock className="w-4 h-4 text-cyan-400" />}
                    {selectedNode.status === 'ORPHAN_BLOCK' && <AlertTriangle className="w-4 h-4 text-amber-400" />}
                    {selectedNode.status === 'INJECTION_ATTEMPT' && <ShieldAlert className="w-4 h-4 text-rose-400" />}
                    <span className={
                      selectedNode.status === 'VERIFIED' ? 'text-emerald-400' :
                      selectedNode.status === 'GENESIS' ? 'text-cyan-400' :
                      selectedNode.status === 'ORPHAN_BLOCK' ? 'text-amber-400' : 'text-rose-400'
                    }>
                      {selectedNode.status}
                    </span>
                  </div>
                  <p className="text-[11px] text-gray-300 leading-relaxed">
                    {selectedNode.reason}
                  </p>
                </div>

                {/* Hashes Detailed Comparison */}
                <div className="bg-[#0A0C10] p-3 rounded-xl border border-white/10 space-y-3">
                  <div>
                    <div className="flex justify-between text-[11px] text-gray-400 mb-1">
                      <span>Hash Almacenado en Ledger:</span>
                      <button
                        onClick={() => handleCopy(selectedNode.storedHash, 'stored')}
                        className="text-gray-400 hover:text-white flex items-center gap-1"
                      >
                        {copiedText === 'stored' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>Copiar</span>
                      </button>
                    </div>
                    <div className="p-2 bg-black/40 rounded border border-white/5 text-[10px] text-gray-200 break-all select-all">
                      {selectedNode.storedHash}
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] text-gray-400 mb-1">
                      <span>Hash Recalculado (SHA-256 Canónico):</span>
                      <button
                        onClick={() => handleCopy(selectedNode.recalculatedHash, 'recalc')}
                        className="text-gray-400 hover:text-white flex items-center gap-1"
                      >
                        {copiedText === 'recalc' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>Copiar</span>
                      </button>
                    </div>
                    <div className="p-2 bg-black/40 rounded border border-white/5 text-[10px] text-emerald-300 break-all select-all">
                      {selectedNode.recalculatedHash}
                    </div>
                  </div>

                  <div>
                    <div className="text-[11px] text-gray-400 mb-1">Predecesor Registrado (prev_hash):</div>
                    <div className="p-2 bg-black/40 rounded border border-white/5 text-[10px] text-gray-300 break-all select-all">
                      {selectedNode.prevHash}
                    </div>
                  </div>

                  {selectedNode.expectedPrevHash && selectedNode.expectedPrevHash !== '0' && (
                    <div>
                      <div className="text-[11px] text-gray-400 mb-1">Predecesor Esperado en Cadena:</div>
                      <div className="p-2 bg-black/40 rounded border border-white/5 text-[10px] text-teal-300 break-all select-all">
                        {selectedNode.expectedPrevHash}
                      </div>
                    </div>
                  )}
                </div>

                {/* Metadata details */}
                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="bg-white/5 p-2 rounded-lg border border-white/5">
                    <span className="text-gray-400 block">Profundidad Recursiva:</span>
                    <span className="font-bold text-white">Nivel {selectedNode.depth}</span>
                  </div>
                  <div className="bg-white/5 p-2 rounded-lg border border-white/5">
                    <span className="text-gray-400 block">Marca de Tiempo:</span>
                    <span className="font-bold text-white truncate block">{selectedNode.timestamp}</span>
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center text-gray-500 font-mono text-xs">
                Selecciona un bloque en la tabla para inspeccionar su traza criptográfica.
              </div>
            )}
          </div>

          {/* Action footer */}
          <div className="pt-3 border-t border-white/10 flex justify-between items-center text-xs font-mono">
            <span className="text-gray-500">Motor de Validación SHA-256</span>
            {selectedNode && (selectedNode.status === 'ORPHAN_BLOCK' || selectedNode.status === 'INJECTION_ATTEMPT') && (
              <button
                onClick={handleRemediate}
                className="px-3 py-1.5 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 rounded-xl transition-all font-bold flex items-center gap-1.5"
              >
                <Flame className="w-3.5 h-3.5 text-rose-400" />
                <span>Purgar este Bloque</span>
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
