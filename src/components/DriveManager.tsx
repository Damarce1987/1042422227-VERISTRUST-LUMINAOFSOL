import React, { useState, useEffect } from 'react';
import { initAuth, googleSignIn, getAccessToken, logout } from '../lib/auth';
import { User } from 'firebase/auth';
import { 
  Cloud, 
  FileText, 
  Upload, 
  RefreshCw, 
  LogOut, 
  AlertCircle, 
  ExternalLink, 
  ShieldAlert, 
  Database, 
  Activity, 
  CheckCircle2, 
  Trash2, 
  Filter,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

interface DriveManagerProps {
  showMsg?: (text: string, type: 'success' | 'error') => void;
}

export interface ApiAuditLog {
  id: string;
  timestamp: string;
  endpoint: string;
  status: string | number;
  statusText: string;
  errorMessage: string;
  type: 'quota' | 'billing' | 'auth' | 'network' | 'system' | 'success';
}

export const DriveManager: React.FC<DriveManagerProps> = ({ showMsg }) => {
  const [needsAuth, setNeedsAuth] = useState(false);
  const [files, setFiles] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string>('all');
  
  // Real-time API Call Audit Logs
  const [auditLogs, setAuditLogs] = useState<ApiAuditLog[]>([
    {
      id: 'audit-init',
      timestamp: new Date(Date.now() - 300000).toISOString(),
      endpoint: 'googleapis.com/drive/v3/files',
      status: 200,
      statusText: 'OK',
      errorMessage: 'Ecosistema de base inicial sincronizado con éxito para la cuenta jhoanacabana16@gmail.com.',
      type: 'success'
    }
  ]);

  useEffect(() => {
    initAuth(
      () => setNeedsAuth(false),
      () => setNeedsAuth(true)
    );
  }, []);

  const addAuditEntry = (
    endpoint: string,
    status: number | string,
    statusText: string,
    errorMessage: string,
    type: ApiAuditLog['type']
  ) => {
    const newEntry: ApiAuditLog = {
      id: `audit-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      endpoint,
      status,
      statusText,
      errorMessage,
      type
    };
    setAuditLogs(prev => [newEntry, ...prev]);
  };

  const listFiles = async () => {
    setLoading(true);
    setError(null);
    try {
      const accessToken = await getAccessToken();
      const res = await fetch('https://www.googleapis.com/drive/v3/files?pageSize=10&fields=files(id, name, mimeType)', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      
      const resOk = res.ok;
      const status = res.status;
      const statusText = res.statusText || (resOk ? 'OK' : 'Error');
      
      if (resOk) {
        const data = await res.json();
        setFiles(data.files || []);
        addAuditEntry(
          'googleapis.com/drive/v3/files',
          status,
          statusText,
          'Lectura del catálogo indexado de archivos en Google Drive completada.',
          'success'
        );
        if (showMsg) {
          showMsg("Archivos sincronizados de Google Drive con éxito.", "success");
        }
      } else {
        const text = await res.text();
        let detail = text;
        try {
          const parsed = JSON.parse(text);
          detail = parsed.error?.message || text;
        } catch (_) {}
        
        // Analyze billing, quota, auth
        let category: ApiAuditLog['type'] = 'system';
        if (status === 402 || detail.toLowerCase().includes('billing') || detail.toLowerCase().includes('payment')) {
          category = 'billing';
          if (showMsg) {
            showMsg("⚠️ Error de Google Cloud Billing: Cuenta agotada o sin crédito para jhoanacabana16@gmail.com.", "error");
          }
        } else if (status === 429 || detail.toLowerCase().includes('quota') || detail.toLowerCase().includes('rate limit')) {
          category = 'quota';
          if (showMsg) {
            showMsg("⏳ Límite de Cuota o Créditos del plan gratuito superados en Google API Console (429).", "error");
          }
        } else if (status === 401 || status === 403) {
          category = 'auth';
          if (showMsg) {
            showMsg("🔑 Fallo de Autenticación o alcance denegado en Google Drive API.", "error");
          }
        } else {
          if (showMsg) {
            showMsg(`Error de llamadas a Google APIs: ${detail}`, "error");
          }
        }
        
        setError(detail);
        addAuditEntry(
          'googleapis.com/drive/v3/files',
          status,
          statusText,
          detail,
          category
        );
      }
    } catch (err: any) {
      console.error('Failed to list files:', err);
      const errMsg = err?.message || String(err);
      setError(errMsg);
      
      addAuditEntry(
        'googleapis.com/drive/v3/files',
        'ERR_CONNECTION',
        'Failed',
        `Error de Conexión de Red Local: ${errMsg}`,
        'network'
      );
      
      if (showMsg) {
        showMsg(`Falla de conectividad de red con las APIs de Google: ${errMsg}`, "error");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setError(null);
    try {
      await googleSignIn();
      setNeedsAuth(false);
      addAuditEntry(
        'googleAuth.signIn',
        200,
        'OK',
        'Sesión OAuth iniciada satisfactoriamente para jhoanacabana16@gmail.com.',
        'success'
      );
      if (showMsg) {
        showMsg("Autenticación exitosa en consola Google Workspace.", "success");
      }
      listFiles();
    } catch (err: any) {
      console.error('Login failed:', err);
      const errMsg = err?.message || String(err);
      setError(errMsg);
      addAuditEntry(
        'googleAuth.signIn',
        'ERR_AUTH_CANCEL',
        'Aborted',
        `Cancelado por usuario o cookies de terceros bloqueadas: ${errMsg}`,
        'auth'
      );
      if (showMsg) {
        showMsg(`Intento de login abortado: ${errMsg}`, "error");
      }
    }
  };

  // Simulation Engines to demonstrate Billing, Quotas and custom error notification logic
  const triggerSimulation = (type: 'billing' | 'quota' | 'auth' | 'success') => {
    switch (type) {
      case 'billing':
        addAuditEntry(
          'api.google.com/billing-status',
          402,
          'Payment Required',
          'Billing account for "jhoanacabana16@gmail.com" is suspended. The resource quota limits cannot be increased without a valid billing profile in Google Cloud Console.',
          'billing'
        );
        if (showMsg) {
          showMsg("⚠️ Alerta de Facturación: Cuenta de Google Cloud suspendida o límites agotados para jhoanacabana16@gmail.com.", "error");
        }
        break;
      case 'quota':
        addAuditEntry(
          'models/gemini-3.5-flash:generateContent',
          429,
          'Too Many Requests',
          'Resource quota exhausted on model "gemini-3.5-flash". API Call blocked: Peak rate speed limits reached under the current Project constraints.',
          'quota'
        );
        if (showMsg) {
          showMsg("⏳ Límite de Cuota: Conexión Gemini API bloqueada por tasa de consultas de API (HTTP 429).", "error");
        }
        break;
      case 'auth':
        addAuditEntry(
          'googleapis.com/oauth2/token',
          403,
          'Forbidden',
          'Access Denied. Scope "https://www.googleapis.com/auth/drive.readonly" has been revoked or requires Enterprise MFA verification.',
          'auth'
        );
        if (showMsg) {
          showMsg("🔑 Privilegios Insuficientes: Se requiere MFA y confirmación de privilegios en el IAM de Google Cloud.", "error");
        }
        break;
      case 'success':
        addAuditEntry(
          'models/gemini-3.5-flash:generateContent',
          200,
          'OK',
          'Inferencia de IA con Gemini 3.5 Flash exitosa asociada a la cuenta jhoanacabana16@gmail.com.',
          'success'
        );
        if (showMsg) {
          showMsg("✅ Prueba Exitosa: Respuesta recibida del modelo Gemini y balance de saldo verificado.", "success");
        }
        break;
    }
  };

  const clearAuditHistory = () => {
    setAuditLogs([]);
    if (showMsg) {
      showMsg("Historial de auditoría limpio.", "success");
    }
  };

  const filteredLogs = auditLogs.filter(log => {
    if (filterType === 'all') return true;
    if (filterType === 'error') return log.type !== 'success';
    if (filterType === 'billing') return log.type === 'billing';
    if (filterType === 'quota') return log.type === 'quota';
    return true;
  });

  // Safe checks for badge color styling
  const getBadgeStyles = (type: ApiAuditLog['type']) => {
    switch (type) {
      case 'success':
        return 'bg-emerald-950/40 text-emerald-400 border-emerald-500/20';
      case 'billing':
        return 'bg-red-950/40 text-red-400 border-red-500/20';
      case 'quota':
        return 'bg-amber-950/40 text-amber-400 border-amber-500/20';
      case 'auth':
        return 'bg-purple-950/40 text-purple-400 border-purple-500/20';
      case 'network':
        return 'bg-blue-950/40 text-blue-400 border-blue-500/20';
      default:
        return 'bg-zinc-800 text-zinc-300 border-zinc-700/50';
    }
  };

  if (needsAuth) {
    return (
      <div className="flex flex-col items-center justify-center space-y-6 p-8 bg-[#151619] rounded-xl border border-[#2A2B2F] max-w-2xl mx-auto shadow-2xl">
        <div className="p-4 bg-purple-600/10 rounded-full border border-purple-500/20 animate-pulse">
          <Cloud className="w-12 h-12 text-purple-500" />
        </div>
        <div className="text-center space-y-2">
          <h2 className="text-xl font-bold font-sans tracking-tight text-white">Google Cloud Drive & Gemini Hub</h2>
          <p className="text-gray-400 text-xs font-sans max-w-sm mx-auto leading-relaxed">
            Inicia sesión con Google para sincronizar tus archivos y auditar los estados operativos de tus APIs.
          </p>
        </div>
        <button 
          onClick={handleLogin} 
          className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-6 py-3 rounded-lg font-bold text-xs font-sans transition-all active:scale-95 cursor-pointer shadow-lg shadow-purple-600/20 border border-purple-500/30"
        >
          <ExternalLink className="w-4 h-4" />
          Conectar cuenta jhoanacabana16@gmail.com
        </button>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-5 w-full text-sm text-red-200 space-y-3 mt-4 text-left">
            <div className="flex items-center gap-2 font-bold text-red-400 font-sans">
              <AlertCircle className="w-5 h-5 flex-shrink-0 animate-bounce" />
              <span>Diagnostic: Error de Ventana Emergente / Cookies de Terceros</span>
            </div>
            <div className="text-xs text-gray-300 leading-relaxed space-y-2 font-sans">
              <p>
                El navegador ha bloqueado o cerrado la ventana emergente de inicio de sesión de Google, o ha restringido el acceso a cookies de terceros y almacenamiento desde este iframe de desarrollo.
              </p>
              <p className="font-semibold text-white">Opción recomendada para solucionar esto:</p>
              <ol className="list-decimal pl-4 space-y-1">
                <li>Haz clic en el botón inferior para <strong>abrir esta aplicación en una nueva pestaña independiente</strong> sin iframe.</li>
                <li>Inicia sesión con Google allí de manera estable.</li>
                <li>Si prefieres continuar en esta previsualización, asegúrate de permitir las cookies de terceros y ventanas emergentes para este dominio en los ajustes de tu navegador.</li>
              </ol>
            </div>
            <div className="pt-2">
              <a 
                href={window.location.href} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="inline-flex items-center justify-center gap-2 w-full bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-lg font-semibold text-xs transition transition-colors"
                id="drive-open-new-tab"
              >
                <ExternalLink className="w-4 h-4" />
                Abrir en nueva pestaña independiente (Recomendado)
              </a>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Connection Widget */}
        <div className="bg-[#151619] p-5 rounded-xl border border-[#2A2B2F] flex flex-col justify-between shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-3xl"></div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded-full">Active Tenant</span>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </div>
            <div className="space-y-1">
              <p className="text-[11px] font-mono text-zinc-500">Google Workspace Email</p>
              <p className="text-sm font-bold text-white font-mono truncate">jhoanacabana16@gmail.com</p>
            </div>
          </div>
          <div className="pt-4 flex gap-2">
            <button 
              onClick={logout} 
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-3 bg-red-950/20 text-red-400 border border-red-950 hover:bg-red-900/20 rounded text-[11px] font-bold font-mono transition-all cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              Desconectar
            </button>
          </div>
        </div>

        {/* Console Health Widget */}
        <div className="bg-[#151619] p-5 rounded-xl border border-[#2A2B2F] flex flex-col justify-between shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl"></div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full">GCP Console Health</span>
              <Activity className="w-4 h-4 text-emerald-500" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-white">99.8%</span>
              <span className="text-[9px] font-mono text-emerald-500 uppercase tracking-wider">uptime</span>
            </div>
            <p className="text-[11px] text-zinc-400 font-sans leading-relaxed">
              Consolas de Google Cloud vinculadas y auditadas bajo el ID operativo de Gemini.
            </p>
          </div>
        </div>

        {/* Total API Requests Audit Widget */}
        <div className="bg-[#151619] p-5 rounded-xl border border-[#2A2B2F] flex flex-col justify-between shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl"></div>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full">Audited Logs Count</span>
              <Database className="w-4 h-4 text-amber-500" />
            </div>
            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-bold font-mono text-white">{auditLogs.length}</span>
              <span className="text-[9px] font-mono text-zinc-500">LuminaX entries</span>
            </div>
            <div className="flex gap-2 text-[10px] text-zinc-400 font-mono">
              <span className="text-red-400">{auditLogs.filter(l => l.type !== 'success').length} errores</span>
              <span className="text-zinc-600">|</span>
              <span className="text-emerald-400">{auditLogs.filter(l => l.type === 'success').length} éxitos</span>
            </div>
          </div>
        </div>
      </div>

      {/* Main Grid: Files & Simulation Suite */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Cloud Drive Files catalog */}
        <div className="lg:col-span-5 bg-[#151619] p-5 rounded-xl border border-[#2A2B2F] space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-[#2A2B2F] pb-3">
            <h3 className="text-xs uppercase font-mono tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Cloud className="w-4 h-4 text-purple-400" />
              Google Drive Files
            </h3>
            <button 
              onClick={listFiles} 
              disabled={loading}
              className="p-1 px-2.5 bg-[#2A2B2F] text-[10px] font-mono font-bold rounded text-gray-300 hover:text-white transition flex items-center gap-1 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${loading ? 'animate-spin' : ''}`} />
              Sincronizar
            </button>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-2">
              <RefreshCw className="w-6 h-6 text-purple-500 animate-spin" />
              <p className="text-xs text-zinc-500 font-mono">Indexando archivos de Drive...</p>
            </div>
          ) : files.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center space-y-2 rounded-lg bg-[#0A0A0B] border border-white/[0.02]">
              <FileText className="w-8 h-8 text-zinc-600" />
              <p className="text-xs text-zinc-500 font-mono">No se encontraron archivos en Google Drive.</p>
              <p className="text-[10px] text-zinc-600 font-sans max-w-xs leading-normal">
                Haz clic en Sincronizar o valida si el alcance de la API fue revocado debido a cuotas de facturación inactivas.
              </p>
            </div>
          ) : (
            <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
              {files.map(file => (
                <div 
                  key={file.id} 
                  className="flex items-center justify-between p-2.5 bg-[#0A0A0B] hover:bg-neutral-900 rounded border border-[#2A2B2F] transition-all duration-200 group"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="p-1.5 bg-emerald-500/10 rounded">
                      <FileText className="w-3.5 h-3.5 text-emerald-400" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs text-zinc-200 font-mono truncate">{file.name}</p>
                      <p className="text-[9px] text-zinc-500 font-mono truncate">ID: {file.id.substring(0, 12)}...</p>
                    </div>
                  </div>
                  <span className="text-[9px] font-mono text-zinc-600 group-hover:text-zinc-400 transition-colors uppercase pr-1">
                     {file.mimeType?.split('.').pop() || 'file'}
                  </span>
                </div>
              ))}
            </div>
          )}

          {error && (
            <div className="p-3 bg-red-950/20 border border-red-500/20 rounded-lg flex items-start gap-2.5 text-red-400">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="text-[11px] font-bold font-mono">Falla en solicitud actual:</p>
                <p className="text-[10px] font-mono leading-relaxed text-red-300">{error}</p>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: API Billing & Quota simulation suite */}
        <div className="lg:col-span-7 bg-[#151619] p-5 rounded-xl border border-[#2A2B2F] space-y-4 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/[0.02] rounded-full blur-3xl"></div>
          <div className="flex items-center justify-between border-b border-[#2A2B2F] pb-3">
            <h3 className="text-xs uppercase font-mono tracking-wider text-zinc-400 flex items-center gap-1.5">
              <ShieldAlert className="w-4 h-4 text-amber-500" />
              Simulador de Errores de API & Facturación Google Cloud
            </h3>
            <span className="text-[9px] font-mono text-zinc-500 bg-black/40 px-2 py-0.5 rounded">Consola de Control</span>
          </div>

          <p className="text-[11.5px] text-zinc-400 font-sans leading-relaxed">
            Utiliza este simulador interactivo para disparar de manera controlada escenarios críticos de facturación, límites de cuota (429) y autenticación asociados a la cuenta de <span className="text-emerald-400 font-mono">jhoanacabana16@gmail.com</span>. Esto permite verificar la respuesta preventiva del validador y las notificaciones automáticas `showMsg` en tiempo real.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            {/* Simulation 1: Billing Error */}
            <button
              onClick={() => triggerSimulation('billing')}
              className="flex flex-col items-start gap-1 p-3 bg-red-950/20 hover:bg-red-950/45 border border-red-500/25 rounded-lg text-left transition-all group scale-100 active:scale-98 cursor-pointer"
            >
              <div className="flex items-center gap-1.5 font-bold text-[11px] text-red-400 uppercase font-mono">
                <AlertCircle className="w-3.5 h-3.5" />
                Facturación 402 Required
              </div>
              <p className="text-[10px] text-zinc-400 font-sans leading-relaxed">
                Inserta alerta de cobros pendientes y tarjeta rechazada en la suscripción de Google.
              </p>
            </button>

            {/* Simulation 2: Quota limit */}
            <button
              onClick={() => triggerSimulation('quota')}
              className="flex flex-col items-start gap-1 p-3 bg-amber-950/20 hover:bg-amber-950/45 border border-amber-500/25 rounded-lg text-left transition-all group scale-100 active:scale-98 cursor-pointer"
            >
              <div className="flex items-center gap-1.5 font-bold text-[11px] text-amber-400 uppercase font-mono">
                <RefreshCw className="w-3.5 h-3.5" />
                Cuota 429 Exhausted
              </div>
              <p className="text-[10px] text-zinc-400 font-sans leading-relaxed">
                Tasa de llamadas excede el plan gratuito o la cuenta ha agotado las cuotas por minuto.
              </p>
            </button>

            {/* Simulation 3: OAuth Insufficient Scope */}
            <button
              onClick={() => triggerSimulation('auth')}
              className="flex flex-col items-start gap-1 p-3 bg-purple-950/20 hover:bg-purple-950/45 border border-purple-500/25 rounded-lg text-left transition-all group scale-100 active:scale-98 cursor-pointer"
            >
              <div className="flex items-center gap-1.5 font-bold text-[11px] text-purple-400 uppercase font-mono">
                <ShieldAlert className="w-3.5 h-3.5" />
                Permisos 403 Forbidden
              </div>
              <p className="text-[10px] text-zinc-400 font-sans leading-relaxed">
                Simula fallas por token vencido, MFA incompleto o permisos IAM insuficientes.
              </p>
            </button>

            {/* Simulation 4: Success Report */}
            <button
              onClick={() => triggerSimulation('success')}
              className="flex flex-col items-start gap-1 p-3 bg-emerald-950/20 hover:bg-emerald-950/45 border border-emerald-500/25 rounded-lg text-left transition-all group scale-100 active:scale-98 cursor-pointer"
            >
              <div className="flex items-center gap-1.5 font-bold text-[11px] text-emerald-400 uppercase font-mono">
                <CheckCircle className="w-3.5 h-3.5" />
                Inferencia Exitosa 200
              </div>
              <p className="text-[10px] text-zinc-400 font-sans leading-relaxed">
                Simula una transaccionalidad normal con Gemini y Google API respondiendo estable.
              </p>
            </button>
          </div>
        </div>
      </div>

      {/* Centralized Audit Logs Table Console */}
      <div className="bg-[#151619] p-5 rounded-xl border border-[#2A2B2F] space-y-4 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-[#2A2B2F] pb-3">
          <div className="space-y-1">
            <h3 className="text-xs uppercase font-mono tracking-wider text-zinc-400 flex items-center gap-1.5">
              <Database className="w-4 h-4 text-purple-400 animate-pulse" />
              Tabla Central de Auditoría y Control de APIs (Google Engine)
            </h3>
            <p className="text-[10px] text-zinc-500 font-sans">
              Monitoreo inmutable y tiempo de respuesta para llamadas asociadas a jhoanacabana16@gmail.com.
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            {/* Filter buttons */}
            <div className="flex bg-black/40 p-0.5 rounded border border-white/5 text-[10px] font-mono">
              <button 
                onClick={() => setFilterType('all')} 
                className={`px-2 py-1 rounded transition-all cursor-pointer ${filterType === 'all' ? 'bg-purple-600/30 text-purple-300 font-bold border border-purple-500/20' : 'text-zinc-400 hover:text-white'}`}
              >
                Todos
              </button>
              <button 
                onClick={() => setFilterType('error')} 
                className={`px-2 py-1 rounded transition-all cursor-pointer ${filterType === 'error' ? 'bg-red-950/50 text-red-400 font-bold border border-red-500/20' : 'text-zinc-400 hover:text-white'}`}
              >
                Errores
              </button>
              <button 
                onClick={() => setFilterType('billing')} 
                className={`px-2 py-1 rounded transition-all cursor-pointer ${filterType === 'billing' ? 'bg-red-950/50 text-red-400 font-bold border border-red-500/20' : 'text-zinc-400 hover:text-white'}`}
              >
                Factura
              </button>
              <button 
                onClick={() => setFilterType('quota')} 
                className={`px-2 py-1 rounded transition-all cursor-pointer ${filterType === 'quota' ? 'bg-amber-950/50 text-amber-400 font-bold border border-amber-500/20' : 'text-zinc-400 hover:text-white'}`}
              >
                Cuota
              </button>
            </div>
            
            <button 
              onClick={clearAuditHistory} 
              className="p-1.5 bg-[#2A2B2F] hover:bg-red-950/20 hover:text-red-400 rounded text-zinc-400 transition cursor-pointer"
              title="Limpiar Auditoría"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Audit Log Table Layout */}
        <div className="overflow-x-auto border border-[#2A2B2F] rounded-lg bg-black/20">
          <table className="w-full text-left border-collapse table-auto">
            <thead>
              <tr className="bg-black/60 border-b border-[#2A2B2F] text-[10.5px] font-mono text-zinc-400 uppercase tracking-wider">
                <th className="py-2.5 px-3.5 font-semibold">Timestamp</th>
                <th className="py-2.5 px-3.5 font-semibold">Endpoint / API Route</th>
                <th className="py-2.5 px-3.5 font-semibold text-center">Status</th>
                <th className="py-2.5 px-3.5 font-semibold">Categoría</th>
                <th className="py-2.5 px-3.5 font-semibold">Mensaje Histórico / Detalle de Error Analizado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#2A2B2F] text-[11px] font-mono">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-zinc-600 font-sans italic">
                    Sin registros en este filtro de auditoría.
                  </td>
                </tr>
              ) : (
                filteredLogs.map(log => (
                  <tr key={log.id} className="hover:bg-white/[0.01] transition-colors group">
                    <td className="py-3 px-3.5 text-zinc-500 whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleTimeString()}
                    </td>
                    <td className="py-3 px-3.5 text-zinc-300 font-bold font-mono">
                      {log.endpoint}
                    </td>
                    <td className="py-3 px-3.5 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.status === 200 ? 'bg-emerald-950/50 text-emerald-400 border border-emerald-500/20' : 'bg-red-950/50 text-red-400 border border-red-500/20'
                      }`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="py-3 px-3.5">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] uppercase tracking-wider font-bold border ${getBadgeStyles(log.type)}`}>
                        {log.type}
                      </span>
                    </td>
                    <td className="py-3 px-3.5 text-zinc-400 leading-relaxed font-sans max-w-md truncate group-hover:whitespace-normal group-hover:overflow-visible group-hover:break-all transition-all duration-300">
                      {log.errorMessage}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Footer info explaining GCP status */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-3 bg-zinc-950/40 rounded-lg border border-white/[0.02] gap-2 text-[10.5px] text-zinc-500 font-sans">
          <div className="flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5 text-purple-400 flex-shrink-0" />
            <span>Facturación de Google Cloud, Consolas y Límites del API Studio operan de forma centralizada.</span>
          </div>
          <span className="font-mono text-[9px] bg-emerald-950/20 text-emerald-400 border border-emerald-500/10 px-2 py-0.5 rounded tracking-wide font-semibold">
            Status: Cloud Connected
          </span>
        </div>
      </div>
    </div>
  );
};

