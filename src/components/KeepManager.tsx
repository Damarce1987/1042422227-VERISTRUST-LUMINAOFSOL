import React, { useState, useEffect } from 'react';
import { db } from '../lib/firestore';
import { auth, getAccessToken } from '../lib/auth';
import { 
  collection, 
  addDoc, 
  getDocs, 
  deleteDoc, 
  doc, 
  updateDoc, 
  query, 
  where 
} from 'firebase/firestore';
import { 
  Pin, 
  Trash2, 
  Palette, 
  CheckSquare, 
  Calendar, 
  Table, 
  Tag, 
  Plus, 
  Search, 
  Zap, 
  AlertCircle,
  Clock,
  Sparkles
} from 'lucide-react';

interface KeepManagerProps {
  showMsg?: (text: string, type: 'success' | 'error') => void;
}

interface Note {
  id: string;
  title: string;
  content: string;
  color: string;
  pinned: boolean;
  tags: string[];
  createdAt: string;
  userId: string;
}

export const KeepManager: React.FC<KeepManagerProps> = ({ showMsg }) => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [color, setColor] = useState('#1d1f27');
  const [pinned, setPinned] = useState(false);
  const [tagsInput, setTagsInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const colors = [
    { code: '#1d1f27', name: 'Default' },
    { code: '#7a2214', name: 'Red' },
    { code: '#854d0e', name: 'Amber' },
    { code: '#065f46', name: 'Green' },
    { code: '#1e3a8a', name: 'Blue' },
    { code: '#581c87', name: 'Purple' }
  ];

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    setLoading(true);
    try {
      const currentUser = auth.currentUser;
      const userId = currentUser ? currentUser.uid : 'anonymous';

      const q = query(
        collection(db, 'notes'),
        where('userId', '==', userId)
      );

      const querySnapshot = await getDocs(q);
      const list: Note[] = [];
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        list.push({
          id: doc.id,
          title: data.title || '',
          content: data.content || '',
          color: data.color || '#1d1f27',
          pinned: data.pinned || false,
          tags: data.tags || [],
          createdAt: data.createdAt || new Date().toISOString(),
          userId: data.userId || 'anonymous'
        });
      });

      // Sort by pinned first, then by createdAt desc
      list.sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      });

      setNotes(list);
    } catch (err: any) {
      console.error('Failed to fetch notes:', err);
      // Fallback local storage state if firestore fails
      const fallback = localStorage.getItem('lumina_notes_fallback');
      if (fallback) {
        setNotes(JSON.parse(fallback));
      }
    } finally {
      setLoading(false);
    }
  };

  const addNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title && !content) return;

    setLoading(true);
    try {
      const currentUser = auth.currentUser;
      const userId = currentUser ? currentUser.uid : 'anonymous';
      const cleanTags = tagsInput ? tagsInput.split(',').map(t => t.trim()).filter(Boolean) : [];

      const newNoteData = {
        title,
        content,
        color,
        pinned,
        tags: cleanTags,
        createdAt: new Date().toISOString(),
        userId
      };

      await addDoc(collection(db, 'notes'), newNoteData);

      setTitle('');
      setContent('');
      setColor('#1d1f27');
      setPinned(false);
      setTagsInput('');

      if (showMsg) {
        showMsg('Nota guardada con éxito en LuminaX Keep.', 'success');
      }

      fetchNotes();
    } catch (err: any) {
      console.error('Failed to add note to firestore:', err);
      // Save locally
      const localNotes = [...notes, {
        id: `local-${Date.now()}`,
        title,
        content,
        color,
        pinned,
        tags: tagsInput ? tagsInput.split(',') : [],
        createdAt: new Date().toISOString(),
        userId: 'anonymous'
      }];
      localStorage.setItem('lumina_notes_fallback', JSON.stringify(localNotes));
      setNotes(localNotes);
      if (showMsg) showMsg('Nota guardada localmente (Modo sin conexión).', 'success');
    } finally {
      setLoading(false);
    }
  };

  const deleteNote = async (id: string) => {
    const confirmed = window.confirm('¿Está seguro de que desea eliminar esta nota? Esta acción no se puede deshacer.');
    if (!confirmed) return;

    try {
      if (id.startsWith('local-')) {
        const filtered = notes.filter(n => n.id !== id);
        setNotes(filtered);
        localStorage.setItem('lumina_notes_fallback', JSON.stringify(filtered));
        return;
      }
      await deleteDoc(doc(db, 'notes', id));
      if (showMsg) showMsg('Nota eliminada de LuminaX Keep.', 'success');
      fetchNotes();
    } catch (err: any) {
      console.error('Failed to delete note:', err);
    }
  };

  const togglePin = async (note: Note) => {
    try {
      const nextPinned = !note.pinned;
      if (note.id.startsWith('local-')) {
        const updated = notes.map(n => n.id === note.id ? { ...n, pinned: nextPinned } : n);
        setNotes(updated);
        localStorage.setItem('lumina_notes_fallback', JSON.stringify(updated));
        return;
      }
      await updateDoc(doc(db, 'notes', note.id), { pinned: nextPinned });
      fetchNotes();
    } catch (err: any) {
      console.error(err);
    }
  };

  // CROSS-INTEGRATION: Export note to Google Sheets
  const exportToSheets = async (note: Note) => {
    try {
      const accessToken = await getAccessToken();
      if (!accessToken) {
        if (showMsg) showMsg('Por favor conéctese a Google Workspace en la pestaña de Sheets primero.', 'error');
        return;
      }

      // 1. Search for a spreadsheet named 'LuminaX Operaciones'
      const q = encodeURIComponent("name='LuminaX Operaciones' and mimeType='application/vnd.google-apps.spreadsheet'");
      const searchRes = await fetch(`https://www.googleapis.com/drive/v3/files?q=${q}&fields=files(id, name)`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });

      let spreadsheetId = '';
      if (searchRes.ok) {
        const searchData = await searchRes.json();
        if (searchData.files && searchData.files.length > 0) {
          spreadsheetId = searchData.files[0].id;
        }
      }

      if (!spreadsheetId) {
        if (showMsg) showMsg('No se encontró la hoja de cálculo "LuminaX Operaciones". Créela en la sección de Sheets primero.', 'error');
        return;
      }

      // 2. Append note details to Sheet1
      const appendRes = await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/Sheet1!A:E:append?valueInputOption=USER_ENTERED`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          range: 'Sheet1!A:E',
          majorDimension: 'ROWS',
          values: [
            [
              new Date().toISOString().split('T')[0],
              `LuminaX Note: ${note.title || 'Untitled'}`,
              '0', // nominal 0
              'Pendiente',
              note.content || ''
            ]
          ]
        })
      });

      if (appendRes.ok) {
        if (showMsg) showMsg('Nota exportada con éxito como fila en LuminaX Operaciones.', 'success');
      } else {
        if (showMsg) showMsg('Error al exportar nota a Google Sheets.', 'error');
      }
    } catch (err: any) {
      if (showMsg) showMsg(`Error: ${err.message}`, 'error');
    }
  };

  // CROSS-INTEGRATION: Schedule note as Google Calendar Event
  const scheduleAsCalendarEvent = async (note: Note) => {
    try {
      const accessToken = await getAccessToken();
      if (!accessToken) {
        if (showMsg) showMsg('Por favor conéctese a Google Workspace en la pestaña de Calendario primero.', 'error');
        return;
      }

      // Schedule event 1 hour from now
      const start = new Date(Date.now() + 3600000);
      const end = new Date(Date.now() + 7200000);

      const res = await fetch('https://www.googleapis.com/calendar/v3/calendars/primary/events', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          summary: `Incidencia Keep: ${note.title || 'Nueva Alerta'}`,
          description: note.content,
          location: 'Vía Satélite - Reynax Keep',
          start: {
            dateTime: start.toISOString(),
            timeZone: 'America/Bogota'
          },
          end: {
            dateTime: end.toISOString(),
            timeZone: 'America/Bogota'
          }
        })
      });

      if (res.ok) {
        if (showMsg) showMsg(`Nota programada como evento para hoy a las ${start.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}`, 'success');
      } else {
        if (showMsg) showMsg('Error al programar evento en Google Calendar.', 'error');
      }
    } catch (err: any) {
      if (showMsg) showMsg(`Error de red: ${err.message}`, 'error');
    }
  };

  const filteredNotes = notes.filter(note => {
    const queryLower = searchQuery.toLowerCase();
    return (
      note.title.toLowerCase().includes(queryLower) ||
      note.content.toLowerCase().includes(queryLower) ||
      note.tags.some(tag => tag.toLowerCase().includes(queryLower))
    );
  });

  return (
    <div className="space-y-6" id="keep-manager-container">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-b-white/10">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 bg-amber-500/15 text-amber-400 rounded-xl">
              <Sparkles className="w-6 h-6 animate-pulse" />
            </span>
            <h2 className="text-xl font-bold text-white tracking-tight font-mono">
              LuminaX Keep — Ecos de Intenciones & Aislamiento de Ruido
            </h2>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Registro de incidencias, alertas de minas y recordatorios estratégicos bajo absoluta privacidad ética.
          </p>
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar notas o etiquetas..."
            className="w-full bg-[#15171e] border border-white/10 rounded-xl pl-9 pr-4 py-2 text-xs text-white outline-none focus:border-amber-500 font-sans"
          />
        </div>
      </div>

      {/* Note Creator Form */}
      <form onSubmit={addNote} className="bg-[#15171e] border border-white/5 rounded-2xl p-5 max-w-xl mx-auto text-left space-y-4">
        <div className="flex justify-between items-center">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Título de la nota..."
            className="bg-transparent text-sm font-bold text-white outline-none placeholder:text-gray-500 w-full font-mono"
          />
          <button
            type="button"
            onClick={() => setPinned(!pinned)}
            className={`p-1.5 rounded-lg transition-all ${pinned ? 'text-amber-400 bg-amber-500/10' : 'text-slate-400 hover:text-white'}`}
            title="Fijar nota"
          >
            <Pin className="w-4 h-4" />
          </button>
        </div>

        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Escriba una nota rápida o incidencia..."
          rows={3}
          className="bg-transparent text-xs text-slate-300 outline-none placeholder:text-gray-500 w-full resize-none font-sans"
        />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-white/5">
          {/* Colors Selection & Tags */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5">
              <Palette className="w-4 h-4 text-slate-400" />
              <div className="flex gap-1">
                {colors.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => setColor(c.code)}
                    className={`w-4 h-4 rounded-full border border-white/15 transition-all ${color === c.code ? 'scale-125 ring-2 ring-amber-500/50' : ''}`}
                    style={{ backgroundColor: c.code }}
                    title={c.name}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <Tag className="w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Tags (ej. Litio, Alerta)"
                className="bg-transparent text-[10px] text-slate-300 outline-none w-28 placeholder:text-gray-600 font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-black font-bold font-mono text-xs rounded-xl transition-all flex items-center gap-1 cursor-pointer self-end"
            disabled={loading}
          >
            <Plus className="w-3.5 h-3.5" />
            Crear Nota Keep
          </button>
        </div>
      </form>

      {/* Grid of Notes */}
      {filteredNotes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
          {filteredNotes.map((note) => (
            <div
              key={note.id}
              className="border border-white/10 rounded-2xl p-5 space-y-4 relative flex flex-col justify-between transition-all group"
              style={{ backgroundColor: note.color }}
            >
              <div className="space-y-2">
                <div className="flex justify-between items-start">
                  <h3 className="text-sm font-bold text-white font-mono leading-tight">{note.title || 'Incidencia'}</h3>
                  <button
                    onClick={() => togglePin(note)}
                    className={`p-1 rounded transition-all ${note.pinned ? 'text-amber-400' : 'text-slate-500 opacity-40 group-hover:opacity-100'}`}
                  >
                    <Pin className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-xs text-slate-200 font-sans leading-relaxed whitespace-pre-wrap">{note.content}</p>

                {note.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {note.tags.map((tag, idx) => (
                      <span key={idx} className="text-[9px] bg-black/40 text-slate-300 px-2 py-0.5 rounded font-mono">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/5 mt-auto">
                <span className="text-[9px] text-slate-400 font-mono flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {new Date(note.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric' })}
                </span>

                <div className="flex items-center gap-1.5 opacity-60 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => scheduleAsCalendarEvent(note)}
                    className="p-1.5 bg-black/30 hover:bg-indigo-500/20 text-indigo-400 hover:text-indigo-300 rounded transition-all"
                    title="Programar en Google Calendar"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => exportToSheets(note)}
                    className="p-1.5 bg-black/30 hover:bg-emerald-500/20 text-emerald-400 hover:text-emerald-300 rounded transition-all"
                    title="Exportar a Google Sheets"
                  >
                    <Table className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => deleteNote(note.id)}
                    className="p-1.5 bg-black/30 hover:bg-red-500/20 text-red-400 hover:text-red-300 rounded transition-all"
                    title="Eliminar nota"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-16 text-center space-y-3 bg-[#15171e]/40 border border-white/5 rounded-2xl max-w-xl mx-auto">
          <AlertCircle className="w-8 h-8 text-slate-500 mx-auto" />
          <p className="text-xs text-slate-400 font-mono">No hay notas de Keep registradas.</p>
        </div>
      )}
    </div>
  );
};
