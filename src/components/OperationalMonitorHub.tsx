import React, { useState, useEffect, useCallback } from 'react';
import {
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  FolderTree,
  Play,
  RefreshCw,
  FileCheck2,
  Layers,
  Clock,
  ClipboardCheck,
  FileText,
  XCircle
} from 'lucide-react';

interface OperationalMonitorHubProps {
  onNotify: (msg: string, type?: 'success' | 'error') => void;
}

const SAMPLE_TEMPLATES: Record<string, { label: string; payload: any }> = {
  metales: {
    label: 'Válido · Metales (Cobre 1.85 wt%)',
    payload: {
      record_id: `LUM-20261127-MET${Math.floor(100 + Math.random() * 899)}`,
      entorno: 'prod',
      dominio: 'metales',
      origen: 'local',
      fecha_utc: new Date().toISOString(),
      version_regla: 'metales_validacion_v1.0',
      estado_validacion: 'verificado_tecnico',
      alcance: 'dominio_tecnico',
      fuente_generacion: 'medicion_o_ensayo',
      trazabilidad: {
        id_lote_o_muestra: 'MUE-MET-202611-018',
        ubicacion_o_canal: '03_dominios_tecnicos/yacimientos_y_metales/lote_018',
        unidad: '% en peso (wt%)',
        soporte_tecnico: 'Certificado de ensayo analítico LAB-2026-901 y cadena de custodia CUST-018'
      },
      contenido: {
        elemento_o_fraccion: 'cobre',
        valor_medido: 1.85,
        unidad: 'wt%',
        metodo_referencia: 'ensayo_analitico_registrado'
      }
    }
  },
  geofisica: {
    label: 'Válido · Geofísica (142.5 Ohm*m)',
    payload: {
      record_id: `LUM-20261127-GEO${Math.floor(100 + Math.random() * 899)}`,
      entorno: 'prod',
      dominio: 'geofisica',
      origen: 'local',
      fecha_utc: new Date().toISOString(),
      version_regla: 'geofisica_validacion_v1.0',
      estado_validacion: 'verificado_tecnico',
      alcance: 'dominio_tecnico',
      fuente_generacion: 'medicion_o_ensayo',
      trazabilidad: {
        id_lote_o_muestra: 'LINEA-GEO-12-EST02',
        ubicacion_o_canal: '03_dominios_tecnicos/geofisica_y_mediciones/linea_12',
        unidad: 'Ohm-metro (Ohm*m)',
        soporte_tecnico: 'Informe calibración CAL-GEO-2026-22 y control de ruido REG-GEO-12'
      },
      contenido: {
        parametro_medido: 'resistividad_aparente',
        valor_medido: 142.5,
        unidad: 'Ohm*m',
        estacion_o_perfil: 'Perfil 12 / Estación 02'
      }
    }
  },
  reciclaje: {
    label: 'Válido · Reciclaje (Balance 1000 kg)',
    payload: {
      record_id: `LUM-20261127-REC${Math.floor(100 + Math.random() * 899)}`,
      entorno: 'prod',
      dominio: 'reciclaje',
      origen: 'local',
      fecha_utc: new Date().toISOString(),
      version_regla: 'reciclaje_validacion_v1.0',
      estado_validacion: 'verificado_tecnico',
      alcance: 'dominio_tecnico',
      fuente_generacion: 'medicion_o_ensayo',
      trazabilidad: {
        id_lote_o_muestra: 'LOTE-REC-202611-009',
        ubicacion_o_canal: '03_dominios_tecnicos/reciclaje_y_materias/lote_009',
        unidad: 'kilogramos (kg)',
        soporte_tecnico: 'Parte de pesaje calibrado PES-2026-088 y balance de lote BAL-REC-009'
      },
      contenido: {
        fraccion_evaluada: 'fraccion_metalica_recuperada',
        masa_entrada_kg: 1000.0,
        masa_recuperada_kg: 760.0,
        masa_rechazo_o_merma_kg: 240.0,
        recuperacion_porcentual: 76.0,
        unidad: 'kg'
      }
    }
  },
  fallo_sin_soporte: {
    label: 'Prueba Bloqueo · Sin soporte_tecnico',
    payload: {
      record_id: `LUM-20261127-MET${Math.floor(100 + Math.random() * 899)}`,
      entorno: 'prod',
      dominio: 'metales',
      origen: 'local',
      fecha_utc: new Date().toISOString(),
      version_regla: 'metales_validacion_v1.0',
      estado_validacion: 'verificado_tecnico',
      alcance: 'dominio_tecnico',
      trazabilidad: {
        id_lote_o_muestra: 'MUE-MET-INCOMPLETA',
        unidad: '',
        soporte_tecnico: ''
      },
      contenido: { elemento_o_fraccion: 'litio', valor_medido: 2.1 }
    }
  },
  fallo_nlp: {
    label: 'Prueba Bloqueo · NLP intentando pasar como técnico',
    payload: {
      record_id: `LUM-20261127-NLP${Math.floor(100 + Math.random() * 899)}`,
      entorno: 'prod',
      dominio: 'nlp_patrones',
      origen: 'local',
      fecha_utc: new Date().toISOString(),
      version_regla: 'nlp_rules_v1.2',
      estado_validacion: 'verificado_tecnico',
      alcance: 'senal_preliminar',
      trazabilidad: { origen_texto: 'Extracción NLP' },
      contenido: { termino: 'posible_anomalia_litio' }
    }
  },
  fallo_sandbox: {
    label: 'Prueba Bloqueo · Fuga desde Sandbox',
    payload: {
      record_id: `LUM-20261127-SBX${Math.floor(100 + Math.random() * 899)}`,
      entorno: 'sandbox',
      dominio: 'metales',
      origen: 'local',
      fecha_utc: new Date().toISOString(),
      version_regla: 'metales_validacion_v1.0',
      estado_validacion: 'prueba_testigo',
      alcance: 'prueba_aislada',
      promote_to_prod: true,
      trazabilidad: {
        id_lote_o_muestra: 'CANARY-LEAK-TEST',
        unidad: 'wt%',
        soporte_tecnico: 'CANARY-SOLO-PRUEBA'
      },
      contenido: { elemento_o_fraccion: 'oro', valor_medido: 3.4 }
    }
  }
};

export const OperationalMonitorHub: React.FC<OperationalMonitorHubProps> = ({ onNotify }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDomainFilter, setSelectedDomainFilter] = useState('ALL');
  const [jsonInput, setJsonInput] = useState(() => JSON.stringify(SAMPLE_TEMPLATES.metales.payload, null, 2));
  const [validationResult, setValidationResult] = useState<any>(null);
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [syncGateResult, setSyncGateResult] = useState<any>(null);
  const [closureNote, setClosureNote] = useState('Validar lotes técnicos nuevos antes de promover a prod');
  const [lastClosureMd, setLastClosureMd] = useState<string | null>(null);

  const loadState = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/operational-monitor/state?entorno=prod&dominio=${encodeURIComponent(selectedDomainFilter)}&limit=25`);
      const json = await res.json();
      if (json.success) {
        setData(json);
      }
    } catch (err: any) {
      onNotify(err?.message || 'Error consultando el monitor operativo.', 'error');
    } finally {
      setLoading(false);
    }
  }, [selectedDomainFilter, onNotify]);

  useEffect(() => {
    loadState();
  }, [loadState]);

  const handleLoadTemplate = (key: string) => {
    const tpl = SAMPLE_TEMPLATES[key];
    if (!tpl) return;
    const fresh = {
      ...tpl.payload,
      record_id: `${tpl.payload.record_id.split('-').slice(0, 2).join('-')}-${Math.floor(100 + Math.random() * 899)}`,
      fecha_utc: new Date().toISOString()
    };
    setJsonInput(JSON.stringify(fresh, null, 2));
    setValidationResult(null);
  };

  const handleValidate = async () => {
    setBusyAction('validate');
    try {
      const parsed = JSON.parse(jsonInput);
      const res = await fetch('/api/operational-monitor/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payload: parsed })
      });
      const json = await res.json();
      setValidationResult(json);
      if (json.accepted) {
        onNotify(`Registro aprobado y enrutado a ${json.routed_to} (${json.latency_ms} ms).`, 'success');
      } else {
        onNotify(`Registro bloqueado (${json.quarantine?.codigo_rechazo || json.status}) y enviado a cuarentena.`, 'error');
      }
      await loadState();
    } catch (err: any) {
      onNotify(err?.message || 'JSON inválido. Revisa la sintaxis antes de validar.', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleRunCanary = async () => {
    setBusyAction('canary');
    try {
      const res = await fetch('/api/operational-monitor/canary-test', { method: 'POST' });
      const json = await res.json();
      if (json.success) {
        onNotify(`Prueba testigo: ${json.verdict} (${json.leaks} fugas, ${json.latency_ms} ms).`, json.leaks === 0 ? 'success' : 'error');
        await loadState();
      }
    } catch (err: any) {
      onNotify(err?.message || 'Error ejecutando prueba canario.', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleSyncGate = async () => {
    setBusyAction('sync');
    try {
      const res = await fetch('/api/operational-monitor/sync-gate', { method: 'POST' });
      const json = await res.json();
      setSyncGateResult(json);
      onNotify(
        json.approved ? 'Puerta Pre-Producción 6/6 conforme y respaldo generado.' : `Faltan ${6 - json.passedCount} puntos por aprobar.`,
        json.approved ? 'success' : 'error'
      );
      await loadState();
    } catch (err: any) {
      onNotify(err?.message || 'Error ejecutando verificación 6/6.', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const handleToggleChecklist = async (itemNumber: number, currentCompleted: number) => {
    try {
      await fetch(`/api/operational-monitor/checklist/${itemNumber}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: currentCompleted !== 1 })
      });
      await loadState();
    } catch (err: any) {
      onNotify(err?.message || 'No se pudo actualizar el punto.', 'error');
    }
  };

  const handleReprocessClean = (q: any) => {
    const cleanSample = q.codigo_rechazo === 'ERR_NLP_COMO_TECNICO'
      ? {
          record_id: q.record_id,
          entorno: 'staging',
          dominio: 'nlp_patrones',
          origen: 'local',
          fecha_utc: new Date().toISOString(),
          version_regla: 'nlp_rules_v1.2',
          estado_validacion: 'patron_no_validado',
          alcance: 'senal_preliminar',
          trazabilidad: { id_lote_o_muestra: q.record_id, ruta_origen: q.ruta_original },
          contenido: { nota: 'Reprocesado limpio como señal preliminar NLP' }
        }
      : {
          record_id: q.record_id,
          entorno: 'prod',
          dominio: q.dominio_detectado === 'desconocido' ? 'metales' : q.dominio_detectado,
          origen: 'local',
          fecha_utc: new Date().toISOString(),
          version_regla: 'metales_validacion_v1.0',
          estado_validacion: 'verificado_tecnico',
          alcance: 'dominio_tecnico',
          trazabilidad: {
            id_lote_o_muestra: q.record_id,
            unidad: '% en peso (wt%)',
            soporte_tecnico: 'Certificado analítico adjuntado tras corrección'
          },
          contenido: { elemento_o_fraccion: 'litio', valor_medido: 1.9, unidad: 'wt%' }
        };
    setJsonInput(JSON.stringify(cleanSample, null, 2));
    onNotify(`Plantilla corregida cargada para ${q.record_id}. Revisa los campos reales y pulsa "Validar y Enrutar".`, 'success');
  };

  const handleGenerateClosure = async () => {
    setBusyAction('closure');
    try {
      const checklistDone = data?.stats?.checklistCompletados || 0;
      const faseActiva = checklistDone >= 11 ? 'Fase 4' : checklistDone >= 9 ? 'Fase 3' : checklistDone >= 5 ? 'Fase 2' : 'Fase 1';
      const res = await fetch('/api/operational-monitor/closures', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          faseActiva,
          estadoNube: syncGateResult?.approved ? 'Sincronizado (6/6)' : 'Pendiente verificación',
          cacheLimpia: true,
          pendientes: [closureNote]
        })
      });
      const json = await res.json();
      if (json.success) {
        setLastClosureMd(json.markdown);
        onNotify(`Cierre de jornada guardado en ${json.relPath}.`, 'success');
        await loadState();
      }
    } catch (err: any) {
      onNotify(err?.message || 'Error generando cierre de jornada.', 'error');
    } finally {
      setBusyAction(null);
    }
  };

  const stats = data?.stats || {};
  const checklist: any[] = data?.checklist || [];
  const operationalRecords: any[] = data?.operationalRecords || [];
  const quarantine: any[] = data?.quarantine || [];
  const folderCounts: any[] = data?.folderCounts || [];
  const canaryRuns: any[] = data?.canaryRuns || [];

  return (
    <div className="space-y-6">
      {/* Header & KPI Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 bg-[#101216] border border-white/10 rounded-xl p-5">
        <div>
          <p className="text-xs text-emerald-400 font-medium">
            Plan Operativo Lumina · Aislamiento por Entornos · Cero Cuellos de Botella
          </p>
          <h3 className="text-xl font-bold text-white mt-0.5">
            Monitor Auditable, Validador v1 y Cuarentena
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Separa automáticamente pruebas (<span className="font-mono text-slate-300">00_sandbox</span>), señales NLP (<span className="font-mono text-slate-300">patron_no_validado</span>) y datos técnicos verificados (<span className="font-mono text-slate-300">metales, materias_primas, reciclaje, geofisica, yacimientos</span>). Si falta soporte o unidad, nunca rellena a ciegas: bloquea y registra en cuarentena.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleRunCanary}
            disabled={busyAction !== null}
            className="px-3.5 py-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/35 text-xs font-semibold text-amber-300 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Play className="w-3.5 h-3.5" />
            <span>{busyAction === 'canary' ? 'Probando...' : 'Probar Canarios (Cero Fugas)'}</span>
          </button>
          <button
            type="button"
            onClick={handleSyncGate}
            disabled={busyAction !== null}
            className="px-3.5 py-2 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-xs font-semibold text-emerald-300 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>{busyAction === 'sync' ? 'Verificando...' : 'Puerta Local-Nube (6/6)'}</span>
          </button>
          <button
            type="button"
            onClick={loadState}
            disabled={loading}
            className="p-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 cursor-pointer"
            title="Refrescar estado"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* 5 Clean Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="bg-[#101216] border border-white/10 rounded-xl p-4">
          <p className="text-[11px] text-slate-400">Verificados en Prod</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-emerald-400 mt-1">
            {stats.totalOperativosProd ?? 0}
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">04_salidas_operativas/</p>
        </div>

        <div className="bg-[#101216] border border-white/10 rounded-xl p-4">
          <p className="text-[11px] text-slate-400">Cuarentena Pendiente</p>
          <p className={`text-2xl font-bold font-mono tabular-nums mt-1 ${(stats.cuarentenaPendiente || 0) > 0 ? 'text-amber-400' : 'text-slate-200'}`}>
            {stats.cuarentenaPendiente ?? 0} <span className="text-xs font-normal text-slate-500">/ {stats.cuarentenaTotal ?? 0}</span>
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">log_rechazos.jsonl</p>
        </div>

        <div className="bg-[#101216] border border-white/10 rounded-xl p-4">
          <p className="text-[11px] text-slate-400">Borradores NLP / Sandbox</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-cyan-300 mt-1">
            {(stats.totalNlpBorradores ?? 0)} <span className="text-xs font-normal text-slate-500">/ {stats.totalSandbox ?? 0} sbx</span>
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Aislados de prod</p>
        </div>

        <div className="bg-[#101216] border border-white/10 rounded-xl p-4">
          <p className="text-[11px] text-slate-400">Lista de Control</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-white mt-1">
            {stats.checklistCompletados ?? 0} <span className="text-xs font-normal text-slate-500">/ {stats.checklistTotal ?? 11}</span>
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Fases 1 a 4</p>
        </div>

        <div className="bg-[#101216] border border-white/10 rounded-xl p-4">
          <p className="text-[11px] text-slate-400">Latencia de Validación</p>
          <p className="text-2xl font-bold font-mono tabular-nums text-emerald-300 mt-1">
            {stats.avgLatencyMs ?? 0.4} <span className="text-xs font-normal text-slate-400">ms</span>
          </p>
          <p className="text-[11px] text-slate-500 mt-0.5">Índice O(1) + JSONL</p>
        </div>
      </div>

      {/* Sync Gate Result Banner if run */}
      {syncGateResult && (
        <div className={`p-4 rounded-xl border ${syncGateResult.approved ? 'bg-emerald-950/20 border-emerald-500/35' : 'bg-amber-950/20 border-amber-500/35'} space-y-3`}>
          <div className="flex items-center justify-between">
            <span className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className={`w-4 h-4 ${syncGateResult.approved ? 'text-emerald-400' : 'text-amber-400'}`} />
              Revisión Previa a Producción ({syncGateResult.passedCount} / 6 conformes)
            </span>
            <span className="text-xs font-mono text-slate-300">
              {syncGateResult.approved ? 'APROBADO PARA PROMOCIÓN ACOTADA' : 'DETENIDO — CORREGIR PENDIENTES'}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-xs">
            {syncGateResult.checks?.map((c: any) => (
              <div key={c.id} className="flex items-center gap-2 bg-black/30 px-3 py-2 rounded-lg border border-white/5">
                {c.passed ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> : <XCircle className="w-3.5 h-3.5 text-amber-400 shrink-0" />}
                <span className="text-slate-200">{c.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main 2-Column Workspace: Validador JSON v1 + Carpetas y Salidas Verificadas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Validador en Vivo registro-estandar.v1 */}
        <div className="lg:col-span-6 bg-[#101216] border border-white/10 rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <FileCheck2 className="w-4 h-4 text-emerald-400" />
                Validador en Frontera (registro-estandar.v1)
              </h4>
              <p className="text-xs text-slate-400">
                Prueba registros reales o intentos inválidos para comprobar bloqueo sin rellenar a ciegas.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {Object.entries(SAMPLE_TEMPLATES).map(([key, tpl]) => (
              <button
                key={key}
                type="button"
                onClick={() => handleLoadTemplate(key)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium border cursor-pointer transition-colors ${
                  key.startsWith('fallo_')
                    ? 'bg-amber-500/10 hover:bg-amber-500/20 border-amber-500/25 text-amber-300'
                    : 'bg-white/5 hover:bg-white/10 border-white/10 text-slate-200'
                }`}
              >
                {tpl.label}
              </button>
            ))}
          </div>

          <textarea
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            rows={13}
            spellCheck={false}
            className="w-full p-3 rounded-lg bg-[#0A0B0E] border border-white/15 font-mono text-[11px] text-slate-200 focus:outline-none focus:border-emerald-500/50"
          />

          <div className="flex items-center justify-between gap-3">
            <span className="text-[11px] text-slate-400">
              Regla: los originales se conservan intactos en <span className="font-mono text-slate-300">01_raw_ingesta/</span>.
            </span>
            <button
              type="button"
              onClick={handleValidate}
              disabled={busyAction !== null}
              className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-xs font-bold cursor-pointer disabled:opacity-50 whitespace-nowrap"
            >
              {busyAction === 'validate' ? 'Validando...' : 'Validar y Enrutar'}
            </button>
          </div>

          {validationResult && (
            <div className={`p-3 rounded-lg border text-xs space-y-1 ${
              validationResult.accepted
                ? 'bg-emerald-950/25 border-emerald-500/35 text-emerald-200'
                : 'bg-amber-950/25 border-amber-500/35 text-amber-200'
            }`}>
              <div className="font-bold flex items-center justify-between">
                <span>
                  {validationResult.accepted
                    ? `APROBADO · ${validationResult.status}`
                    : `BLOQUEADO · ${validationResult.quarantine?.codigo_rechazo || validationResult.status}`}
                </span>
                <span className="font-mono text-[11px]">{validationResult.latency_ms} ms</span>
              </div>
              <p className="text-[11px] opacity-90">
                {validationResult.accepted
                  ? `Guardado en: ${validationResult.routed_to}`
                  : validationResult.quarantine?.detalle}
              </p>
            </div>
          )}
        </div>

        {/* Right: Arquitectura de Carpetas & Salidas Verificadas Prod */}
        <div className="lg:col-span-6 space-y-5">
          {/* Folder Architecture */}
          <div className="bg-[#101216] border border-white/10 rounded-xl p-5 space-y-3">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <FolderTree className="w-4 h-4 text-cyan-400" />
              Entornos Aislados en Disco
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
              {folderCounts.map((fc: any) => (
                <div key={fc.folder} className="flex items-center justify-between px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/10">
                  <span className="font-mono text-[11px] text-slate-200 truncate">{fc.folder}/</span>
                  <span className="font-mono tabular-nums text-[11px] font-bold text-cyan-300 shrink-0 ml-2">
                    {fc.files} arch.
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Approved Prod Records (Strictly excludes quarantine/drafts/sandbox) */}
          <div className="bg-[#101216] border border-white/10 rounded-xl p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Layers className="w-4 h-4 text-emerald-400" />
                Salidas Operativas Verificadas (<span className="font-mono text-emerald-300">prod</span>)
              </h4>
              <select
                value={selectedDomainFilter}
                onChange={(e) => setSelectedDomainFilter(e.target.value)}
                className="px-2.5 py-1 rounded-lg bg-[#0A0B0E] border border-white/15 text-xs text-slate-200"
              >
                <option value="ALL">Todos los dominios técnicos</option>
                <option value="metales">Metales</option>
                <option value="materias_primas">Materias Primas</option>
                <option value="reciclaje">Reciclaje</option>
                <option value="geofisica">Geofísica</option>
                <option value="yacimientos">Yacimientos</option>
              </select>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] text-slate-400">
                    <th className="py-2 pr-2">Record ID</th>
                    <th className="py-2 px-2">Dominio</th>
                    <th className="py-2 px-2">Unidad</th>
                    <th className="py-2 pl-2">Soporte Técnico</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {operationalRecords.map((rec: any) => (
                    <tr key={rec.record_id} className="hover:bg-white/[0.02]">
                      <td className="py-2 pr-2 font-mono text-emerald-300 whitespace-nowrap">{rec.record_id}</td>
                      <td className="py-2 px-2 text-slate-200 whitespace-nowrap">{rec.dominio}</td>
                      <td className="py-2 px-2 font-mono text-slate-300 whitespace-nowrap">{rec.unidad || '—'}</td>
                      <td className="py-2 pl-2 text-slate-400 max-w-xs truncate" title={rec.soporte_tecnico || ''}>
                        {rec.soporte_tecnico || '—'}
                      </td>
                    </tr>
                  ))}
                  {operationalRecords.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-4 text-center text-slate-500">
                        Sin registros en este filtro de dominio.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Quarantine & Rejection Log Table */}
      <div className="bg-[#101216] border border-white/10 rounded-xl p-5 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-400" />
              Bandeja de Cuarentena y Rechazos (<span className="font-mono text-amber-300">log_rechazos.jsonl</span>)
            </h4>
            <p className="text-xs text-slate-400">
              Nunca se edita dentro de cuarentena: para corregir, carga la plantilla limpia, completa el soporte real y reprocesa.
            </p>
          </div>
          {canaryRuns.length > 0 && (
            <div className="text-[11px] font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 px-3 py-1.5 rounded-lg">
              Último Canario: {canaryRuns[0].verdict} · {canaryRuns[0].leaks_detected} fugas
            </div>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[11px] text-slate-400">
                <th className="py-2 pr-2">ID Cuarentena</th>
                <th className="py-2 px-2">Record ID</th>
                <th className="py-2 px-2">Código Rechazo</th>
                <th className="py-2 px-2">Campos Afectados</th>
                <th className="py-2 px-2">Estado</th>
                <th className="py-2 pl-2 text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {quarantine.map((q: any) => (
                <tr key={q.quarantine_id} className="hover:bg-white/[0.02]">
                  <td className="py-2.5 pr-2 font-mono text-amber-300 whitespace-nowrap">{q.quarantine_id}</td>
                  <td className="py-2.5 px-2 font-mono text-slate-200 whitespace-nowrap">{q.record_id}</td>
                  <td className="py-2.5 px-2 font-mono text-red-300 whitespace-nowrap">{q.codigo_rechazo}</td>
                  <td className="py-2.5 px-2 font-mono text-slate-400">{(q.campos_afectados || []).join(', ')}</td>
                  <td className="py-2.5 px-2 whitespace-nowrap">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                      q.estado_resolucion === 'resuelto_reprocesado'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : 'bg-amber-500/15 text-amber-300'
                    }`}>
                      {q.estado_resolucion}
                    </span>
                  </td>
                  <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleReprocessClean(q)}
                      className="px-2.5 py-1 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-[11px] text-slate-200 cursor-pointer"
                    >
                      Preparar Reproceso
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 11-Point Checklist & End-of-Day Closure */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-[#101216] border border-white/10 rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4 text-emerald-400" />
              Lista Final de Control (11 Puntos · Fases 1 a 4)
            </h4>
            <span className="text-xs font-mono text-emerald-300">
              {stats.checklistCompletados ?? 0} / {stats.checklistTotal ?? 11}
            </span>
          </div>

          <div className="space-y-2 max-h-96 overflow-y-auto pr-1 custom-scrollbar">
            {checklist.map((item: any) => (
              <button
                key={item.item_number}
                type="button"
                onClick={() => handleToggleChecklist(item.item_number, item.completed)}
                className="w-full text-left p-3 rounded-lg bg-[#0A0B0E] hover:bg-white/[0.03] border border-white/10 flex items-start gap-3 cursor-pointer transition-colors"
              >
                <div className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 ${
                  item.completed === 1 ? 'bg-emerald-500 border-emerald-500 text-slate-950' : 'border-slate-500'
                }`}>
                  {item.completed === 1 && <CheckCircle2 className="w-3 h-3" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={`font-semibold ${item.completed === 1 ? 'text-white' : 'text-slate-300'}`}>
                      Ítem {item.item_number} · {item.title}
                    </span>
                    <span className="text-[10px] font-mono text-slate-400 shrink-0">Fase {item.phase}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 mt-0.5">{item.description}</p>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* End-of-Day Closure Generator */}
        <div className="lg:col-span-5 bg-[#101216] border border-white/10 rounded-xl p-5 space-y-3">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            Cierre de Jornada (<span className="font-mono text-cyan-300">cierres_jornada/</span>)
          </h4>
          <p className="text-xs text-slate-400">
            Registra versiones activas, estado de pruebas testigo, cuarentena y pendientes explícitos sin maquillar.
          </p>

          <div>
            <label className="block text-[11px] text-slate-400 mb-1">Pendiente inmediato a registrar</label>
            <input
              type="text"
              value={closureNote}
              onChange={(e) => setClosureNote(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#0A0B0E] border border-white/15 text-xs text-white"
            />
          </div>

          <button
            type="button"
            onClick={handleGenerateClosure}
            disabled={busyAction !== null}
            className="w-full py-2 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-xs font-semibold text-cyan-300 flex items-center justify-center gap-2 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>{busyAction === 'closure' ? 'Guardando...' : 'Generar y Archivar Cierre de Jornada'}</span>
          </button>

          {lastClosureMd && (
            <pre className="p-3 rounded-lg bg-[#0A0B0E] border border-white/10 font-mono text-[10px] text-slate-300 whitespace-pre-wrap max-h-56 overflow-y-auto">
              {lastClosureMd}
            </pre>
          )}
        </div>
      </div>
    </div>
  );
};
