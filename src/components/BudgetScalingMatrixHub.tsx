import React, { useState, useEffect, useCallback } from 'react';
import {
  Calculator,
  ShieldCheck,
  AlertTriangle,
  Plus,
  Trash2,
  Save,
  RefreshCw,
  CheckCircle2,
  Cpu,
  Sliders
} from 'lucide-react';

interface BudgetScalingMatrixHubProps {
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

export const BudgetScalingMatrixHub: React.FC<BudgetScalingMatrixHubProps> = ({ onNotify }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  // Settings form state
  const [trmCop, setTrmCop] = useState('4185');
  const [revenueUsd, setRevenueUsd] = useState('0');
  const [ceilingUsd, setCeilingUsd] = useState('120');
  const [activeStage, setActiveStage] = useState('NIVEL_1_ACTUAL');
  const [quantumPqc, setQuantumPqc] = useState(true);

  // Add item form
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCategory, setNewCategory] = useState('OPERACION');
  const [newStage, setNewStage] = useState('1');
  const [newCurrentUsd, setNewCurrentUsd] = useState('0');
  const [newCapUsd, setNewCapUsd] = useState('25');
  const [newNote, setNewNote] = useState('');

  // Inline edits map
  const [rowEdits, setRowEdits] = useState<Record<string, { current: string; cap: string }>>({});

  const loadBudget = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/operational-monitor/budget');
      const json = await res.json();
      if (json.success) {
        setData(json);
        if (json.settings) {
          setTrmCop(String(json.settings.trm_cop ?? 4185));
          setRevenueUsd(String(json.settings.monthly_revenue_real_usd ?? 0));
          setCeilingUsd(String(json.settings.monthly_ceiling_usd ?? 120));
          setActiveStage(json.settings.active_stage || 'NIVEL_1_ACTUAL');
          setQuantumPqc(json.settings.quantum_pqc_enabled === 1);
        }
        const edits: Record<string, { current: string; cap: string }> = {};
        for (const item of json.items || []) {
          edits[item.id] = {
            current: String(item.current_monthly_usd),
            cap: String(item.cap_usd)
          };
        }
        setRowEdits(edits);
      }
    } catch (err: any) {
      onNotify(err?.message || 'Error cargando matriz de presupuesto.', 'error');
    } finally {
      setLoading(false);
    }
  }, [onNotify]);

  useEffect(() => {
    loadBudget();
  }, [loadBudget]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/operational-monitor/budget/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          trm_cop: Number(trmCop),
          monthly_revenue_real_usd: Number(revenueUsd),
          monthly_ceiling_usd: Number(ceilingUsd),
          active_stage: activeStage,
          quantum_pqc_enabled: quantumPqc
        })
      });
      const json = await res.json();
      if (json.success) {
        onNotify('Parámetros reales de presupuesto actualizados.', 'success');
        await loadBudget();
      }
    } catch (err: any) {
      onNotify(err?.message || 'Error guardando parámetros.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveRow = async (id: string) => {
    const edit = rowEdits[id];
    if (!edit) return;
    try {
      const res = await fetch(`/api/operational-monitor/budget/items/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          current_monthly_usd: Number(edit.current),
          cap_usd: Number(edit.cap)
        })
      });
      if (res.ok) {
        onNotify('Partida actualizada en SQLite.', 'success');
        await loadBudget();
      }
    } catch (err: any) {
      onNotify(err?.message || 'No se pudo guardar la partida.', 'error');
    }
  };

  const handleToggleItem = async (id: string, currentlyEnabled: number) => {
    try {
      const res = await fetch(`/api/operational-monitor/budget/items/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enabled: currentlyEnabled !== 1 })
      });
      if (res.ok) {
        onNotify(currentlyEnabled === 1 ? 'Partida aplazada para proteger flujo de caja.' : 'Partida activada en el presupuesto.', 'success');
        await loadBudget();
      }
    } catch (err: any) {
      onNotify(err?.message || 'Error cambiando estado de partida.', 'error');
    }
  };

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/operational-monitor/budget/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newName,
          category: newCategory,
          stage_required: Number(newStage),
          current_monthly_usd: Number(newCurrentUsd),
          cap_usd: Number(newCapUsd),
          rule_note: newNote
        })
      });
      const json = await res.json();
      if (json.success) {
        setNewName('');
        setNewNote('');
        setShowAddForm(false);
        onNotify('Nueva partida agregada a la matriz.', 'success');
        await loadBudget();
      } else {
        onNotify(json.error || 'No se pudo agregar la partida.', 'error');
      }
    } catch (err: any) {
      onNotify(err?.message || 'Error agregando partida.', 'error');
    }
  };

  const handleDeleteItem = async (id: string) => {
    try {
      const res = await fetch(`/api/operational-monitor/budget/items/${id}`, { method: 'DELETE' });
      if (res.ok) {
        onNotify('Partida eliminada.', 'success');
        await loadBudget();
      }
    } catch (err: any) {
      onNotify(err?.message || 'Error eliminando partida.', 'error');
    }
  };

  const summary = data?.summary || {};
  const items: any[] = data?.items || [];
  const trm = Number(trmCop || 4185);

  const fmtUsd = (n: number) =>
    `$${Number(n || 0).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} USD`;
  const fmtCop = (n: number) =>
    `$${Math.round(Number(n || 0)).toLocaleString('es-CO')} COP`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#101216] border border-white/10 rounded-xl p-5">
        <div>
          <p className="text-xs text-emerald-400 font-medium">
            Regla de Presupuesto Escalonado · Cero Gastos Enterprise sin Contrato Previo
          </p>
          <h3 className="text-xl font-bold text-white mt-0.5">
            Matriz de Presupuesto Real y Escala Tecnológica
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Ajusta tus cifras reales en USD/COP para nodos blockchain, IA/NLP y servidores. Compara el costo de tu arquitectura ligera actual contra el stack pesado (<span className="font-mono text-slate-300">AWS K8s + Pinecone + Auth0</span>) para escalar solo cuando los ingresos cubran 3x el gasto.
          </p>
        </div>
        <button
          type="button"
          onClick={loadBudget}
          disabled={loading}
          className="self-start lg:self-auto px-3.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Actualizar Matriz</span>
        </button>
      </div>

      {/* 4 Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-[#101216] border border-white/10 rounded-xl p-4">
          <p className="text-[11px] text-slate-400">Gasto Mensual Activo</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-white mt-1">
            {fmtUsd(summary.totalCurrentUsd)}
          </p>
          <p className="text-[11px] font-mono tabular-nums text-slate-400 mt-0.5">
            {fmtCop(summary.totalCurrentCop)} · {summary.ceilingUtilizationPct ?? 0}% del techo
          </p>
        </div>

        <div className="bg-[#101216] border border-white/10 rounded-xl p-4">
          <p className="text-[11px] text-slate-400">Ahorro vs. Stack Pesado (K8s)</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-emerald-400 mt-1">
            {fmtUsd(summary.monthlySavingsUsd)}
          </p>
          <p className="text-[11px] font-mono tabular-nums text-slate-400 mt-0.5">
            Evita pagar {fmtUsd(summary.totalHeavySentinelUsd)}/mes sin clientes
          </p>
        </div>

        <div className="bg-[#101216] border border-white/10 rounded-xl p-4">
          <p className="text-[11px] text-slate-400">Regla 3x (Ingreso Mínimo Sugerido)</p>
          <p className={`text-2xl font-bold font-mono tabular-nums mt-1 ${summary.rule3xMet ? 'text-emerald-400' : 'text-amber-300'}`}>
            {fmtUsd(summary.rule3xRequiredRevenue)}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {summary.rule3xMet ? 'Ingreso real cubre 3x el gasto' : 'Ingresa tu facturación real abajo'}
          </p>
        </div>

        <div className="bg-[#101216] border border-white/10 rounded-xl p-4">
          <p className="text-[11px] text-slate-400">Criptografía Post-Cuántica (PQC)</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-cyan-300 mt-1">
            {quantumPqc ? 'Software PQC' : 'Estándar'}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            $0 en hardware cuántico · Híbrido ML-KEM/DSA
          </p>
        </div>
      </div>

      {/* Alerts Banner */}
      {Array.isArray(summary.alerts) && summary.alerts.length > 0 && (
        <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/35 space-y-1.5">
          <div className="text-xs font-bold text-amber-300 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            Alertas de Disciplina Presupuestaria
          </div>
          <ul className="space-y-1 text-xs text-amber-100/90 list-disc pl-5">
            {summary.alerts.map((al: string, idx: number) => (
              <li key={idx}>{al}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Editable Real Parameters Form */}
      <form onSubmit={handleSaveSettings} className="bg-[#101216] border border-white/10 rounded-xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-400" />
            Tus Parámetros Reales de Operación (Cero Suposiciones)
          </h4>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Guardando...' : 'Guardar Parámetros'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Ingreso Mensual Real (USD)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={revenueUsd}
              onChange={(e) => setRevenueUsd(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 font-mono text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Techo Máximo Gasto (USD/mes)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={ceilingUsd}
              onChange={(e) => setCeilingUsd(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 font-mono text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">TRM Referencia (COP/USD)</label>
            <input
              type="number"
              min="1"
              step="1"
              value={trmCop}
              onChange={(e) => setTrmCop(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 font-mono text-white"
            />
          </div>
          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Etapa Actual</label>
            <select
              value={activeStage}
              onChange={(e) => setActiveStage(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 text-white"
            >
              <option value="NIVEL_1_ACTUAL">Nivel 1 · Ligero ($30–$120/mes)</option>
              <option value="NIVEL_2_EXPANSION">Nivel 2 · 3–5 Clientes B2B</option>
              <option value="NIVEL_3_ENTERPRISE">Nivel 3 · Multi-Región SLA</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              type="button"
              onClick={() => setQuantumPqc((v) => !v)}
              className={`w-full py-2 px-3 rounded-lg border text-xs font-medium cursor-pointer flex items-center justify-center gap-2 ${
                quantumPqc
                  ? 'bg-cyan-500/15 border-cyan-500/35 text-cyan-300'
                  : 'bg-white/5 border-white/10 text-slate-300'
              }`}
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>{quantumPqc ? 'PQC Software: Activo' : 'PQC Software: Inactivo'}</span>
            </button>
          </div>
        </div>
      </form>

      {/* Budget Items Table */}
      <div className="bg-[#101216] border border-white/10 rounded-xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Calculator className="w-4 h-4 text-emerald-400" />
              Partidas de Infraestructura, 4 Nodos, IA y Escalamiento
            </h4>
            <p className="text-xs text-slate-400">
              Edita tu gasto real y tu tope máximo por línea. Las herramientas pesadas permanecen aplazadas hasta tener demanda real.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddForm((prev) => !prev)}
            className="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-white flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-emerald-400" />
            <span>Nueva Partida</span>
          </button>
        </div>

        {showAddForm && (
          <form onSubmit={handleAddItem} className="p-4 rounded-xl bg-[#0A0B0E] border border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 text-xs">
            <div className="lg:col-span-2">
              <label className="block text-[11px] text-slate-400 mb-1">Concepto / Herramienta</label>
              <input
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ej. RPC Helius / Nodo Solana dedicado"
                className="w-full px-3 py-1.5 rounded-lg bg-[#101216] border border-white/15 text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Nivel</label>
              <select
                value={newStage}
                onChange={(e) => setNewStage(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-[#101216] border border-white/15 text-white"
              >
                <option value="1">Nivel 1 (Actual)</option>
                <option value="2">Nivel 2 (3+ Clientes)</option>
                <option value="3">Nivel 3 (Enterprise)</option>
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Gasto Real (USD)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={newCurrentUsd}
                onChange={(e) => setNewCurrentUsd(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-[#101216] border border-white/15 font-mono text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-400 mb-1">Tope Máx (USD)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={newCapUsd}
                onChange={(e) => setNewCapUsd(e.target.value)}
                className="w-full px-3 py-1.5 rounded-lg bg-[#101216] border border-white/15 font-mono text-white"
              />
            </div>
            <div className="flex items-end gap-2">
              <button type="submit" className="w-full py-1.5 px-3 rounded-lg bg-emerald-500 text-slate-950 font-bold cursor-pointer">
                Agregar
              </button>
            </div>
            <div className="sm:col-span-2 lg:col-span-6">
              <input
                type="text"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Regla o justificación (ej. Solo activar si supera 100k consultas/día)"
                className="w-full px-3 py-1.5 rounded-lg bg-[#101216] border border-white/15 text-white"
              />
            </div>
          </form>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[11px] text-slate-400">
                <th className="py-2 pr-3">Partida y Regla</th>
                <th className="py-2 px-2">Nivel</th>
                <th className="py-2 px-2">Estado</th>
                <th className="py-2 px-2">Gasto Real USD</th>
                <th className="py-2 px-2">Tope Máx USD</th>
                <th className="py-2 px-2 text-right">Equiv. COP</th>
                <th className="py-2 px-2 text-right">Sentinel Pesado</th>
                <th className="py-2 pl-2 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {items.map((item) => {
                const edit = rowEdits[item.id] || { current: String(item.current_monthly_usd), cap: String(item.cap_usd) };
                const active = item.enabled === 1;
                const copEq = Math.round(Number(edit.current || 0) * trm);
                const isCustom = !['bdg-srv', 'bdg-nod', 'bdg-ia', 'bdg-pqc', 'bdg-sbx', 'bdg-vec', 'bdg-auth', 'bdg-k8s'].includes(item.id);
                return (
                  <tr key={item.id} className={`hover:bg-white/[0.02] ${!active ? 'opacity-65' : ''}`}>
                    <td className="py-2.5 pr-3">
                      <div className="font-semibold text-white">{item.name}</div>
                      <div className="text-[11px] text-slate-400">{item.rule_note}</div>
                    </td>
                    <td className="py-2.5 px-2 font-mono text-slate-300 whitespace-nowrap">
                      Nivel {item.stage_required}
                    </td>
                    <td className="py-2.5 px-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleToggleItem(item.id, item.enabled)}
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold cursor-pointer ${
                          active
                            ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                            : 'bg-white/5 text-slate-400 border border-white/10'
                        }`}
                      >
                        {active ? 'Activo' : 'Aplazado'}
                      </button>
                    </td>
                    <td className="py-2.5 px-2">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={edit.current}
                        onChange={(e) =>
                          setRowEdits((prev) => ({
                            ...prev,
                            [item.id]: { ...edit, current: e.target.value }
                          }))
                        }
                        className="w-24 px-2 py-1 rounded bg-[#0A0B0E] border border-white/15 font-mono tabular-nums text-white"
                      />
                    </td>
                    <td className="py-2.5 px-2">
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={edit.cap}
                        onChange={(e) =>
                          setRowEdits((prev) => ({
                            ...prev,
                            [item.id]: { ...edit, cap: e.target.value }
                          }))
                        }
                        className="w-24 px-2 py-1 rounded bg-[#0A0B0E] border border-white/15 font-mono tabular-nums text-slate-200"
                      />
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-300 whitespace-nowrap">
                      {fmtCop(copEq)}
                    </td>
                    <td className="py-2.5 px-2 text-right font-mono tabular-nums text-slate-500 whitespace-nowrap">
                      {item.sentinel_heavy_est_usd > 0 ? fmtUsd(item.sentinel_heavy_est_usd) : '—'}
                    </td>
                    <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleSaveRow(item.id)}
                          className="px-2.5 py-1 rounded bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-[11px] font-semibold text-emerald-300 cursor-pointer"
                        >
                          Guardar
                        </button>
                        {isCustom && (
                          <button
                            type="button"
                            onClick={() => handleDeleteItem(item.id)}
                            className="p-1 rounded bg-red-500/10 hover:bg-red-500/20 border border-red-500/25 text-red-300 cursor-pointer"
                            title="Eliminar partida"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Concise Decision Guide: Quantum + Business Priorities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-[#101216] border border-white/10 rounded-xl p-5 space-y-2.5">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <Cpu className="w-4 h-4 text-cyan-400" />
            Filtro Cuántico (Qué SÍ usar vs. Qué NO pagar)
          </h4>
          <ul className="space-y-1.5 text-xs text-slate-300">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span><strong>SÍ hoy ($0 hardware):</strong> Criptografía post-cuántica por software (ML-KEM / ML-DSA) y rotación periódica de llaves públicas en Solana, ETH y Bitcoin.</span>
            </li>
            <li className="flex items-start gap-2">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
              <span><strong>NO pagar hoy:</strong> Hardware cuántico ni nube enterprise pesada para contabilidad DIAN, 4 nodos o validación de reciclaje/minerales.</span>
            </li>
          </ul>
        </div>

        <div className="bg-[#101216] border border-white/10 rounded-xl p-5 space-y-2.5">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            Regla de Prioridad Comercial (Marca Unipersonal)
          </h4>
          <ul className="space-y-1.5 text-xs text-slate-300">
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span><strong>Prioridad 1:</strong> Software SaaS de auditoría, cuarentena y cumplimiento DIAN para empresas de reciclaje, minería o tecnología (margen alto, cero riesgo físico).</span>
            </li>
            <li className="flex items-start gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span><strong>Prioridad 2:</strong> Operación digital de tus 4 nodos/oráculos y certificación técnica previa a RWA con tope duro de pérdida en <span className="font-mono text-slate-200">00_sandbox</span>.</span>
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};
