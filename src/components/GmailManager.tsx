import React, { useState, useEffect } from 'react';
import { initAuth, googleSignIn, getAccessToken, logout } from '../lib/auth';
import { Mail, RefreshCw, LogOut, Inbox, AlertCircle, ExternalLink } from 'lucide-react';

export const GmailManager: React.FC = () => {
  const [needsAuth, setNeedsAuth] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    initAuth(
      () => setNeedsAuth(false),
      () => setNeedsAuth(true)
    );
  }, []);

  const listMessages = async () => {
    setLoading(true);
    try {
      const accessToken = await getAccessToken();
      // Gmail API: list messages
      const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=10', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      const data = await res.json();
      
      if (data.messages) {
          const detailedMessages = await Promise.all(data.messages.map(async (msg: any) => {
              const detailRes = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${msg.id}?format=metadata&metadataHeaders=Subject&metadataHeaders=From`, {
                  headers: { Authorization: `Bearer ${accessToken}` },
              });
              return detailRes.json();
          }));
          setMessages(detailedMessages);
      } else {
          setMessages([]);
      }
    } catch (err) {
      console.error('Failed to list messages:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async () => {
    setError(null);
    try {
      await googleSignIn();
      setNeedsAuth(false);
      listMessages();
    } catch (err: any) {
      console.error('Login failed:', err);
      setError(err?.message || String(err));
    }
  };

  if (needsAuth) {
    return (
      <div className="flex flex-col items-center justify-center space-y-4 p-8 bg-[#151619] rounded-xl border border-[#2A2B2F] max-w-2xl mx-auto">
        <Mail className="w-16 h-16 text-rose-500" />
        <h2 className="text-xl font-bold text-white">Gmail Integration</h2>
        <p className="text-gray-400 text-center">Sign in to view your recent inbox messages.</p>
        <button onClick={handleLogin} className="flex items-center gap-2 bg-white text-black px-6 py-3 rounded-lg font-bold hover:bg-gray-200 transition cursor-pointer">
          Sign in with Google
        </button>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-5 w-full text-sm text-red-200 space-y-3 mt-4 text-left">
            <div className="flex items-center gap-2 font-bold text-red-400">
              <AlertCircle className="w-5 h-5 flex-shrink-0" />
              <span>Diagnostic: Error de Ventana Emergente / Cookies de Terceros</span>
            </div>
            <div className="text-xs text-gray-300 leading-relaxed space-y-2">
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
                className="inline-flex items-center justify-center gap-2 w-full bg-blue-600 hover:bg-blue-500 text-white px-4 py-2.5 rounded-lg font-bold text-xs transition transition-colors"
                id="gmail-open-new-tab"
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
    <div className="space-y-6 bg-[#151619] p-6 rounded-xl border border-[#2A2B2F]">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Mail className="w-6 h-6 text-rose-500" />
            Recent Inbox
        </h2>
        <div className="flex gap-2">
            <button onClick={listMessages} className="p-2 bg-[#2A2B2F] rounded text-gray-300 hover:text-white">
                <RefreshCw className="w-4 h-4" />
            </button>
            <button onClick={logout} className="p-2 bg-[#2A2B2F] rounded text-red-400 hover:text-red-300">
                <LogOut className="w-4 h-4" />
            </button>
        </div>
      </div>

      {loading ? (
        <p className="text-gray-400">Loading messages...</p>
      ) : (
        <ul className="space-y-2">
          {messages.map((msg: any) => {
            const subject = msg.payload.headers.find((h: any) => h.name === 'Subject')?.value || 'No Subject';
            const from = msg.payload.headers.find((h: any) => h.name === 'From')?.value || 'Unknown sender';
            return (
                <li key={msg.id} className="p-3 bg-[#0A0A0B] rounded border border-[#2A2B2F]">
                    <div className="text-white text-sm font-bold">{subject}</div>
                    <div className="text-gray-400 text-xs truncate">{from}</div>
                </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
