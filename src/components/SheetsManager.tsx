import React, { useState, useEffect } from 'react';
import { initAuth, googleSignIn, getAccessToken, logout } from '../lib/auth';
import { User } from 'firebase/auth';
import { 
  Plus, 
  RefreshCw, 
  LogOut, 
  FileText, 
  Table, 
  Database,
  Activity,
  CheckCircle2,
  Trash2,
  ShieldCheck,
  Zap,
  HelpCircle
} from 'lucide-react';
import { ApiAuditLog } from './DriveManager';

interface SheetsManagerProps {
  showMsg?: (text: string, type: 'success' | 'error') => void;
}

export const SheetsManager: React.FC<SheetsManagerProps> = ({ showMsg }) => {
  const [needsAuth, setNeedsAuth] = useState(false);
  const [loading, setLoading] = useState(false);
  const [spreadsheets, setSpreadsheets] = useState<any[]>([]);
  const [selectedSheetId, setSelectedSheetId] = useState<string>('');
  const [sheetData, setSheetData] = useState<any[][]>([]);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [assetType, setAssetType] = useState('Litio');
  const [valueUsd, setValueUsd] = useState('245000');
  const [status, setStatus] = useState('Pendiente');
  const [responsible, setResponsible] = useState('jhoanacabana16@gmail.com');

  const [auditLogs, setAuditLogs] = useState<ApiAuditLog[]>([
    {
      id: 'sheets-init',
      timestamp: new Date().toISOString(),
      endpoint: 'sheets.googleapis.com/v4/spreadsheets',
      status: 200,
      statusText: 'OK',
      errorMessage: 'Sincronizador de Google Sheets para LuminaX Operaciones listo.',
      type: 'success'
    }
  ]);

  useEffect(() => {
    initAuth(
      () => {
        setNeedsAuth(false);
        loadSpreadsheets();
      },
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
      id: `sheets-audit-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      endpoint,
      status,
      statusText,
      errorMessage,
      type
    };
    setAuditLogs(prev => [newEntry, ...prev]);
  };

  const loadSpreadsheets = async () => {
    setLoading(true);
    setError(null);
    try {
      const accessToken = await getAccessToken();
      if (!accessToken) {
        setNeedsAuth(true);
        setLoading(false);
        return;
      }

      // Query Drive API for Spreadsheets
      const q = encodeURIComponent("mimeType='application/vnd.google-apps.spreadsheet'");
      const res = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&pageSize=15&fields=files(id, name)`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      if (res.ok) {
        const data = await res.json();
        setSpreadsheets(data.files || []);
        addAuditEntry('drive/v3/files?q=spreadsheets', res.status, res.statusText, 'Lista de hojas de cálculo obtenida exitosamente.', 'success');
        
        // Auto-select the first sheet if available
        if (data.files && data.files.length > 0) {
          const firstSheetId = data.files[0].id;
          setSelectedSheetId(firstSheetId);
          loadSheetValues(firstSheetId);
        }
      } else {
        const text = await res.text();
        setError(text);
        addAuditEntry('drive/v3/files?q=spreadsheets', res.status, res.statusText, text, 'system');
      }
    } catch (err: any) {
      setError(err.message || String(err));
      addAuditEntry('drive/v3/files?q=spreadsheets', 'ERR', 'Failed', err.message || String(err), 'network');
    } finally {
      setLoading(false);
    }
  };

  const loadSheetValues = async (sheetId: string) => {
    if (!sheetId) return;
    setLoading(true);
    try {
      const accessToken = await getAccessToken();
      // Get values from Sheet1
      const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/Sheet1!A1:E50`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      if (res.ok) {
        const data = await res.json();
        setSheetData(data.values || []);
        addAuditEntry(`sheets/v4/${sheetId}/values/Sheet1`, res.status, res.statusText, 'Valores de la hoja leídos correctamente.', 'success');
      } else {
        // If Sheet1 values fail, try reading first sheet's grid values or default ranges
        const metaRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${sheetId}`, {
          headers: { Authorization: `Bearer ${accessToken}` }
        });
        if (metaRes.ok) {
          const meta = await metaRes.json();
          const firstSheetTitle = meta.sheets?.[0]?.properties?.title || 'Sheet1';
          const subRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${encodeURIComponent(firstSheetTitle)}!A1:E50`, {
            headers: { Authorization: `Bearer ${accessToken}` }
          });
          if (subRes.ok) {
            const subData = await subRes.json();
            setSheetData(subData.values || []);
            addAuditEntry(`sheets/v4/${sheetId}/values/${firstSheetTitle}`, subRes.status, subRes.statusText, 'Valores leídos del primer bloque alternativo.', 'success');
            return;
          }
        }
        const text = await res.text();
        addAuditEntry(`sheets/v4/${sheetId}/values/Sheet1`, res.status, res.statusText, text, 'system');
      }
    } catch (err: any) {
      addAuditEntry(`sheets/v4/${sheetId}/values/Sheet1`, 'ERR', 'Failed', err.message || String(err), 'network');
    } finally {
      setLoading(false);
    }
  };

  const createLuminaSheet = async () => {
    setLoading(true);
    setError(null);
    try {
      const accessToken = await getAccessToken();
      const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          properties: {
            title: 'LuminaX Operaciones'
          }
        })
      });

      if (createRes.ok) {
        const sheetMeta = await createRes.json();
        const sheetId = sheetMeta.spreadsheetId;
        addAuditEntry('sheets/v4/spreadsheets (Create)', createRes.status, createRes.statusText, `Nueva hoja "LuminaX Operaciones" creada con ID: ${sheetId}`, 'success');

        // Setup headers
        const headersRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/Sheet1!A1:E1?valueInputOption=USER_ENTERED`, {
          method: 'PUT',
          headers: {
            Authorization: `Bearer ${accessToken}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            range: 'Sheet1!A1:E1',
            majorDimension: 'ROWS',
            values: [
              ['Fecha', 'Tipo de Activo', 'Valor USD', 'Estado (Pendiente/Pagado)', 'Responsable']
            ]
          })
        });

        if (headersRes.ok) {
          addAuditEntry(`sheets/v4/${sheetId}/values/Sheet1!A1:E1 (Headers)`, headersRes.status, headersRes.statusText, 'Encabezados configurados exitosamente.', 'success');
          
          // Append first sample row
          await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/Sheet1!A:E:append?valueInputOption=USER_ENTERED`, {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${accessToken}`,
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({
              range: 'Sheet1!A:E',
              majorDimension: 'ROWS',
              values: [
                [new Date().toISOString().split('T')[0], 'Yacimiento Sabanalarga (Litio)', '245000', 'Pendiente', 'jhoanacabana16@gmail.com']
              ]
            })
          });
        }

        if (showMsg) {
          showMsg('Hoja "LuminaX Operaciones" creada correctamente en Google Drive.', 'success');
        }

        // Refresh spreadsheet list and select the new sheet
        await loadSpreadsheets();
        setSelectedSheetId(sheetId);
        loadSheetValues(sheetId);
      } else {
        const text = await createRes.text();
        setError(text);
        addAuditEntry('sheets/v4/spreadsheets (Create)', createRes.status, createRes.statusText, text, 'system');
      }
    } catch (err: any) {
      setError(err.message || String(err));
      addAuditEntry('sheets/v4/spreadsheets (Create)', 'ERR', 'Failed', err.message || String(err), 'network');
    } finally {
      setLoading(false);
    }
  };

  const addRow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSheetId) {
      if (showMsg) showMsg('Por favor seleccione o cree una hoja de cálculo primero.', 'error');
      return;
    }

    setLoading(true);
    try {
      const accessToken = await getAccessToken();
      const currentDate = new Date().toISOString().split('T')[0];
      const newRow = [currentDate, assetType, valueUsd, status, responsible];

      const res = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${selectedSheetId}/values/Sheet1!A:E:append?valueInputOption=USER_ENTERED`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          range: 'Sheet1!A:E',
          majorDimension: 'ROWS',
          values: [newRow]
        })
      });

      if (res.ok) {
        addAuditEntry(`sheets/v4/${selectedSheetId}/values/Sheet1:append`, res.status, res.statusText, 'Fila adicionada correctamente a Google Sheets.', 'success');
        if (showMsg) {
          showMsg('Registro agregado con éxito a Google Sheets.', 'success');
        }
        // Refresh values
        loadSheetValues(selectedSheetId);
      } else {
        const text = await res.text();
        setError(text);
        addAuditEntry(`sheets/v4/${selectedSheetId}/values/Sheet1:append`, res.status, res.statusText, text, 'system');
      }
    } catch (err: any) {
      setError(err.message || String(err));
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setError(null);
    try {
      await googleSignIn();
      setNeedsAuth(false);
      addAuditEntry('googleAuth.signIn', 200, 'OK', 'Sesión OAuth Workspace iniciada.', 'success');
      if (showMsg) {
        showMsg("Autenticado con éxito en Google Workspace.", "success");
      }
      loadSpreadsheets();
    } catch (err: any) {
      setError(err.message || String(err));
    }
  };

  return (
    <div className="space-y-6" id="sheets-manager-container">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-emerald-500/15 text-emerald-400 rounded-xl">
              <Table className="w-6 h-6 animate-pulse" />
            </span>
            <h2 className="text-xl font-bold text-white tracking-tight font-mono">
              Sincronización Sheets — Matriz de Procesamiento LuminaX
            </h2>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Orquestación unificada y normalización en tiempo real para la soberanía de activos del ecosistema LuminaOfSol.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {needsAuth ? (
            <button
              onClick={handleLogin}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold font-mono text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-500/10 flex items-center gap-2"
            >
              <Zap className="w-4 h-4" />
              Conectar Google Workspace
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={loadSpreadsheets}
                className="p-2 bg-[#1d1f27] hover:bg-white/5 border border-white/10 rounded-xl text-slate-300 transition-all cursor-pointer"
                title="Actualizar Planillas"
                disabled={loading}
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </button>
              <button
                onClick={createLuminaSheet}
                className="px-3 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold font-mono text-xs rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                title="Crear LuminaX Operaciones"
                disabled={loading}
              >
                <Plus className="w-4 h-4" />
                Crear "LuminaX Operaciones"
              </button>
              <button
                onClick={logout}
                className="p-2 bg-red-950/20 hover:bg-red-900/30 border border-red-500/20 rounded-xl text-red-400 transition-all cursor-pointer"
                title="Desconectar"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {needsAuth ? (
        <div className="bg-[#12141c]/60 border border-white/5 rounded-2xl p-12 text-center max-w-lg mx-auto space-y-6">
          <div className="w-16 h-16 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto text-emerald-400">
            <Table className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h3 className="text-base font-bold text-white font-mono">Conectar con Google Sheets</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              LuminaX requiere permisos de Google Workspace para leer y registrar activos mineros, royalties y flujos de caja en hojas de cálculo. Haga clic en el botón de arriba para autorizar.
            </p>
          </div>
          <button
            onClick={handleLogin}
            className="w-full py-3 bg-gradient-to-r from-emerald-500 to-indigo-600 hover:from-emerald-400 hover:to-indigo-500 text-black hover:text-white font-bold font-mono rounded-xl transition-all cursor-pointer"
          >
            Iniciar Sesión con Google
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Form & Controls (4 Cols) */}
          <div className="xl:col-span-4 space-y-6">
            <div className="bg-[#15171e] border border-white/5 rounded-2xl p-5 space-y-4 text-left">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <span className="font-bold text-white uppercase font-mono text-xs flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-emerald-400" />
                  Registrar en Planilla
                </span>
                <span className="text-[10px] text-emerald-400 font-mono">Active Sheet</span>
              </div>

              {spreadsheets.length > 0 ? (
                <div className="space-y-3">
                  <div>
                    <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Seleccionar Planilla Google</label>
                    <select
                      value={selectedSheetId}
                      onChange={(e) => {
                        setSelectedSheetId(e.target.value);
                        loadSheetValues(e.target.value);
                      }}
                      className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-3 py-2 text-xs text-white font-mono focus:border-emerald-500 outline-none"
                    >
                      {spreadsheets.map((sheet) => (
                        <option key={sheet.id} value={sheet.id}>{sheet.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 bg-indigo-950/20 border border-indigo-500/20 rounded-xl space-y-2">
                  <p className="text-[11px] text-slate-300 leading-normal">
                    No se detectan hojas de cálculo con formato compatible en su Drive. Presione el botón <strong>"Crear LuminaX Operaciones"</strong> para configurar una con estructura Reynax nativa de inmediato.
                  </p>
                  <button
                    onClick={createLuminaSheet}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold font-mono rounded-lg transition-all text-xs"
                  >
                    Auto-Configurar Planilla
                  </button>
                </div>
              )}

              <form onSubmit={addRow} className="space-y-4 pt-2">
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Tipo de Activo / Concepto</label>
                  <input
                    type="text"
                    value={assetType}
                    onChange={(e) => setAssetType(e.target.value)}
                    required
                    className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-500 outline-none font-sans"
                    placeholder="Ej. Yacimiento Sabanalarga (Litio)"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Valor Nominal (USD)</label>
                  <input
                    type="number"
                    value={valueUsd}
                    onChange={(e) => setValueUsd(e.target.value)}
                    required
                    className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-500 outline-none font-mono"
                    placeholder="Monto en USD"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Estado</label>
                    <select
                      value={status}
                      onChange={(e) => setStatus(e.target.value)}
                      className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white font-mono focus:border-emerald-500 outline-none"
                    >
                      <option value="Pendiente">Pendiente</option>
                      <option value="Pagado">Pagado</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Equivalente COP</label>
                    <div className="w-full bg-[#0e0f14] border border-white/5 rounded-xl px-3 py-1.5 text-xs text-indigo-400 font-mono text-right font-bold">
                      COP ${(Number(valueUsd || 0) * 4000).toLocaleString()}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Responsable</label>
                  <input
                    type="text"
                    value={responsible}
                    onChange={(e) => setResponsible(e.target.value)}
                    required
                    className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-emerald-500 outline-none font-sans"
                    placeholder="Email del responsable"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-emerald-500 hover:bg-emerald-400 text-black font-bold font-mono text-xs rounded-xl transition-all cursor-pointer mt-2"
                  disabled={loading || !selectedSheetId}
                >
                  {loading ? 'Transmitiendo...' : 'Agregar Registro a Sheets'}
                </button>
              </form>
            </div>

            {/* Audit Logs */}
            <div className="bg-[#15171e] border border-white/5 rounded-2xl p-5 text-left">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <span className="font-bold text-white uppercase font-mono text-xs flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
                  Auditoría Google APIs
                </span>
                <span className="text-[10px] text-gray-500 font-mono">Real-time</span>
              </div>
              <div className="mt-3 space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {auditLogs.map((log) => (
                  <div key={log.id} className="p-2.5 bg-[#0c0d10] border border-white/5 rounded-xl text-[10px] font-mono space-y-1">
                    <div className="flex justify-between text-gray-500">
                      <span>{log.endpoint}</span>
                      <span>{log.timestamp.split('T')[1].substring(0, 8)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-white truncate max-w-[200px]">{log.errorMessage}</span>
                      <span className={`px-1.5 py-0.5 rounded text-[8.5px] font-bold ${
                        log.status === 200 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                      }`}>{log.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Table Preview (8 Cols) */}
          <div className="xl:col-span-8 space-y-6">
            <div className="bg-[#15171e] border border-white/5 rounded-2xl p-5 space-y-4 text-left">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Table className="w-4 h-4 text-indigo-400" />
                  <span className="font-bold text-white uppercase font-mono text-xs">Previsualización de Datos en Tiempo Real</span>
                </div>
                <span className="text-[9.5px] bg-[#1d1f27] border border-white/10 px-2.5 py-1 rounded-xl text-slate-300 font-mono flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  Cloud Synced
                </span>
              </div>

              {loading ? (
                <div className="py-20 text-center space-y-3">
                  <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin mx-auto" />
                  <p className="text-xs text-slate-400 font-mono">Cargando celdas de Google Sheets...</p>
                </div>
              ) : sheetData.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead>
                      <tr className="border-b border-white/10 text-slate-400 font-mono uppercase text-[9.5px]">
                        {sheetData[0].map((header, idx) => (
                          <th key={idx} className="py-2.5 px-3">{header}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 font-mono text-slate-200">
                      {sheetData.slice(1).map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-white/5 transition-colors">
                          {row.map((cell, cIdx) => (
                            <td key={cIdx} className="py-2 px-3 font-mono">
                              {cIdx === 2 ? (
                                <span className="font-bold text-indigo-400">USD ${Number(cell || 0).toLocaleString()}</span>
                              ) : cIdx === 3 ? (
                                <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                                  cell === 'Pagado' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                }`}>{cell}</span>
                              ) : cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="py-20 text-center space-y-3 bg-[#0c0d10] border border-white/5 rounded-xl">
                  <HelpCircle className="w-8 h-8 text-slate-500 mx-auto" />
                  <p className="text-xs text-slate-400 font-mono">La hoja de cálculo seleccionada está vacía o no tiene formato.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
