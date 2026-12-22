import React, { useState, useEffect } from 'react';
import { initAuth, googleSignIn, getAccessToken, logout } from '../lib/auth';
import { User } from 'firebase/auth';
import { 
  Calendar as CalendarIcon, 
  Plus, 
  RefreshCw, 
  LogOut, 
  Clock, 
  MapPin, 
  Activity, 
  CheckCircle2, 
  Bell, 
  AlertCircle,
  Video,
  ExternalLink,
  Zap
} from 'lucide-react';
import { ApiAuditLog } from './DriveManager';

interface CalendarManagerProps {
  showMsg?: (text: string, type: 'success' | 'error') => void;
}

export const CalendarManager: React.FC<CalendarManagerProps> = ({ showMsg }) => {
  const [needsAuth, setNeedsAuth] = useState(false);
  const [loading, setLoading] = useState(false);
  const [events, setEvents] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);

  // Form states
  const [summary, setSummary] = useState('Cobro de Royalties LuminaX');
  const [description, setDescription] = useState('Firma y desembolso de regalías de artistas mediante VeriTrust y radicación fiscal.');
  const [eventDate, setEventDate] = useState('2026-07-10');
  const [startTime, setStartTime] = useState('10:00');
  const [endTime, setEndTime] = useState('11:00');
  const [location, setLocation] = useState('Oficina Reynax & Oráculos');

  const [auditLogs, setAuditLogs] = useState<ApiAuditLog[]>([
    {
      id: 'calendar-init',
      timestamp: new Date().toISOString(),
      endpoint: 'calendar.googleapis.com/v3/calendars',
      status: 200,
      statusText: 'OK',
      errorMessage: 'Agenda y Orquestador de Calendarios de Google listo.',
      type: 'success'
    }
  ]);

  useEffect(() => {
    initAuth(
      () => {
        setNeedsAuth(false);
        listEvents();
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
      id: `calendar-audit-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      endpoint,
      status,
      statusText,
      errorMessage,
      type
    };
    setAuditLogs(prev => [newEntry, ...prev]);
  };

  const listEvents = async () => {
    setLoading(true);
    setError(null);
    try {
      const accessToken = await getAccessToken();
      if (!accessToken) {
        setNeedsAuth(true);
        setLoading(false);
        return;
      }

      const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events?maxResults=10&orderBy=startTime&singleEvents=true', {
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      if (res.ok) {
        const data = await res.json();
        setEvents(data.items || []);
        addAuditEntry('calendar/v3/calendars/primary/events', res.status, res.statusText, 'Eventos de calendario leídos correctamente.', 'success');
      } else {
        const text = await res.text();
        setError(text);
        addAuditEntry('calendar/v3/calendars/primary/events', res.status, res.statusText, text, 'system');
      }
    } catch (err: any) {
      setError(err.message || String(err));
      addAuditEntry('calendar/v3/calendars/primary/events', 'ERR', 'Failed', err.message || String(err), 'network');
    } finally {
      setLoading(false);
    }
  };

  const createEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const accessToken = await getAccessToken();
      const startDateTime = `${eventDate}T${startTime}:00-05:00`;
      const endDateTime = `${eventDate}T${endTime}:00-05:00`;

      const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          summary,
          description,
          location,
          start: {
            dateTime: startDateTime,
            timeZone: 'America/Bogota'
          },
          end: {
            dateTime: endDateTime,
            timeZone: 'America/Bogota'
          }
        })
      });

      if (res.ok) {
        addAuditEntry('calendar/v3/calendars/primary/events (POST)', res.status, res.statusText, 'Nuevo evento agendado exitosamente.', 'success');
        if (showMsg) {
          showMsg(`Evento "${summary}" programado con éxito en Google Calendar.`, 'success');
        }
        // Reset states
        listEvents();
      } else {
        const text = await res.text();
        setError(text);
        addAuditEntry('calendar/v3/calendars/primary/events (POST)', res.status, res.statusText, text, 'system');
      }
    } catch (err: any) {
      setError(err.message || String(err));
      addAuditEntry('calendar/v3/calendars/primary/events (POST)', 'ERR', 'Failed', err.message || String(err), 'network');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setError(null);
    try {
      await googleSignIn();
      setNeedsAuth(false);
      addAuditEntry('googleAuth.signIn', 200, 'OK', 'Sesión OAuth de Calendarios iniciada.', 'success');
      if (showMsg) {
        showMsg("Autenticación exitosa para Google Calendar.", "success");
      }
      listEvents();
    } catch (err: any) {
      setError(err.message || String(err));
    }
  };

  return (
    <div className="space-y-6" id="calendar-manager-container">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-b-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-indigo-500/15 text-indigo-400 rounded-xl">
              <CalendarIcon className="w-6 h-6 animate-pulse" />
            </span>
            <h2 className="text-xl font-bold text-white tracking-tight font-mono">
              Agenda Sincronizada — LuminaOfSol Nexus Platform
            </h2>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Programación estratégica de pagos de royalties, auditorías y alertas de tesorería bajo sincronización Reynax OS.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {needsAuth ? (
            <button
              onClick={handleLogin}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold font-mono text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-indigo-500/10 flex items-center gap-2"
            >
              <Zap className="w-4 h-4 text-amber-400 animate-pulse" />
              Conectar Calendario
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <button
                onClick={listEvents}
                className="p-2 bg-[#1d1f27] hover:bg-white/5 border border-white/10 rounded-xl text-slate-300 transition-all cursor-pointer animate-pulse"
                title="Sincronizar Eventos"
                disabled={loading}
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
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
          <div className="w-16 h-16 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto text-indigo-400">
            <CalendarIcon className="w-8 h-8" />
          </div>
          <div className="space-y-2">
            <h3 className="text-base font-bold text-white font-mono">Conectar con Google Calendar</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-sans">
              Planifique de forma inteligente los flujos fiscales de LuminaX. La vinculación de calendario le permitirá recibir alertas recurrentes de pagos y auditorías.
            </p>
          </div>
          <button
            onClick={handleLogin}
            className="w-full py-3 bg-gradient-to-r from-indigo-500 to-emerald-600 hover:from-indigo-400 hover:to-emerald-500 text-white font-bold font-mono rounded-xl transition-all cursor-pointer"
          >
            Iniciar Sesión con Google
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* Create Event Form (5 Cols) */}
          <div className="xl:col-span-5 space-y-6">
            <div className="bg-[#15171e] border border-white/5 rounded-2xl p-5 space-y-4 text-left">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <span className="font-bold text-white uppercase font-mono text-xs flex items-center gap-1.5">
                  <Plus className="w-4 h-4 text-indigo-400" />
                  Programar Evento / Alerta
                </span>
                <span className="text-[10px] text-indigo-400 font-mono">LuminaX Treasury</span>
              </div>

              <form onSubmit={createEvent} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Título del Evento</label>
                  <input
                    type="text"
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    required
                    className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-indigo-500 outline-none font-sans"
                    placeholder="Ej. Cobro de Royalties"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Descripción</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-indigo-500 outline-none font-sans"
                    placeholder="Detalles sobre el proceso"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Ubicación / Canal</label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-indigo-500 outline-none font-sans"
                    placeholder="Ej. Oficina Reynax Atacama"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Fecha</label>
                    <input
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      required
                      className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-2 py-1.5 text-xs text-white focus:border-indigo-500 outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Hora Inicio</label>
                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      required
                      className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-2 py-1.5 text-xs text-white focus:border-indigo-500 outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Hora Fin</label>
                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      required
                      className="w-full bg-[#0c0d10] border border-white/10 rounded-xl px-2 py-1.5 text-xs text-white focus:border-indigo-500 outline-none font-mono"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-bold font-mono text-xs rounded-xl transition-all cursor-pointer mt-2"
                  disabled={loading}
                >
                  {loading ? 'Sincronizando...' : 'Agendar Evento en Google Calendar'}
                </button>
              </form>
            </div>

            {/* Audit */}
            <div className="bg-[#15171e] border border-white/5 rounded-2xl p-5 text-left">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <span className="font-bold text-white uppercase font-mono text-xs flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-indigo-400 animate-pulse" />
                  Auditoría de API Calendar
                </span>
                <span className="text-[10px] text-gray-500 font-mono">Status</span>
              </div>
              <div className="mt-3 space-y-2 max-h-[160px] overflow-y-auto">
                {auditLogs.map((log) => (
                  <div key={log.id} className="p-2 bg-[#0c0d10] border border-white/5 rounded-xl text-[10px] font-mono space-y-1">
                    <div className="flex justify-between text-gray-500">
                      <span>{log.endpoint}</span>
                      <span>{log.timestamp.split('T')[1].substring(0, 8)}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300 truncate max-w-[240px]">{log.errorMessage}</span>
                      <span className="bg-emerald-500/10 text-emerald-400 px-1 py-0.5 rounded text-[8.5px] font-bold">{log.status}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Agenda view (7 Cols) */}
          <div className="xl:col-span-7 space-y-6">
            <div className="bg-[#15171e] border border-white/5 rounded-2xl p-5 space-y-4 text-left">
              <div className="flex items-center justify-between pb-2 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Bell className="w-4 h-4 text-emerald-400 animate-bounce" />
                  <span className="font-bold text-white uppercase font-mono text-xs">Próximos Eventos & Fechas de Pago</span>
                </div>
                <span className="text-[9.5px] bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded text-emerald-400 font-mono font-bold animate-pulse">
                  CALENDAR ACTIVE
                </span>
              </div>

              {loading ? (
                <div className="py-20 text-center space-y-3">
                  <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin mx-auto" />
                  <p className="text-xs text-slate-400 font-mono">Leyendo Google Calendar...</p>
                </div>
              ) : events.length > 0 ? (
                <div className="space-y-3">
                  {events.map((event) => {
                    const startStr = event.start?.dateTime || event.start?.date || '';
                    const endStr = event.end?.dateTime || event.end?.date || '';
                    const dateObj = new Date(startStr);
                    const formattedDate = isNaN(dateObj.getTime()) ? startStr : dateObj.toLocaleDateString('es-CO', {
                      weekday: 'long',
                      day: 'numeric',
                      month: 'long'
                    });
                    const formattedTime = isNaN(dateObj.getTime()) ? '' : dateObj.toLocaleTimeString('es-CO', {
                      hour: '2-digit',
                      minute: '2-digit'
                    });

                    return (
                      <div key={event.id} className="p-4 bg-[#0c0d10] border border-white/5 hover:border-indigo-500/30 rounded-xl transition-all flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <h4 className="text-sm font-bold text-white font-mono">{event.summary || 'Sin Título'}</h4>
                          <p className="text-xs text-slate-400 max-w-md leading-relaxed">{event.description || 'Sin descripción adicional.'}</p>
                          <div className="flex flex-wrap gap-3 pt-1">
                            <span className="text-[10px] text-indigo-400 font-mono flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5" />
                              {formattedDate} {formattedTime && `• ${formattedTime}`}
                            </span>
                            {event.location && (
                              <span className="text-[10px] text-gray-500 font-mono flex items-center gap-1 truncate max-w-[200px]">
                                <MapPin className="w-3.5 h-3.5" />
                                {event.location}
                              </span>
                            )}
                          </div>
                        </div>

                        {event.htmlLink && (
                          <a
                            href={event.htmlLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 bg-[#1d1f27] hover:bg-indigo-500/10 border border-white/10 rounded-lg text-indigo-400 hover:text-indigo-300 transition-all text-center flex items-center justify-center gap-1 self-start md:self-center"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-20 text-center space-y-3 bg-[#0c0d10] border border-white/5 rounded-xl">
                  <AlertCircle className="w-8 h-8 text-slate-500 mx-auto" />
                  <p className="text-xs text-slate-400 font-mono">No hay próximos eventos programados.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
