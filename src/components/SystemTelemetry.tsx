import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Server, 
  Smartphone, 
  Zap, 
  ShieldAlert, 
  Layers, 
  RotateCw, 
  Terminal, 
  Search, 
  FileText, 
  TrendingUp, 
  ArrowRight,
  Database,
  RefreshCw,
  Cpu,
  BadgeAlert
} from 'lucide-react';
import { fetchJSON } from '../lib/fetchJSON';

interface Message {
  role: 'user' | 'model';
  text: string;
}

export const SystemTelemetry: React.FC = () => {
  // Telemetry metric states
  const [cpuUsage, setCpuUsage] = useState(24.5);
  const [memoryUsage, setMemoryUsage] = useState(1.42); // GBs
  const [activeThreads, setActiveThreads] = useState(8);
  const [inferenceLatency, setInferenceLatency] = useState(12.4); // ms
  const [apiSuccessRate, setApiSuccessRate] = useState(99.98);

  // Fiscal audit states
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAuditLog, setSelectedAuditLog] = useState<any>(null);

  // Chat/Stateless inference playground states
  const [prompt, setPrompt] = useState('');
  const [chatHistory, setChatHistory] = useState<Message[]>([
    { role: 'model', text: 'LuminaX Bio-Quantum Neural Gateway inicializado con éxito. Ruta stateless lista para ráfagas de inferencia de ultra-baja latencia (flash-lite fallback).' }
  ]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [lastModelUsed, setLastModelUsed] = useState('gemini-3.5-flash');
  const [lastAttempts, setLastAttempts] = useState(1);
  const [lastLatency, setLastLatency] = useState(0);

  // Simulated live telemetry fluctuation
  useEffect(() => {
    const interval = setInterval(() => {
      setCpuUsage(prev => Math.max(12, Math.min(85, +(prev + (Math.random() - 0.5) * 4).toFixed(1))));
      setMemoryUsage(prev => Math.max(1.1, Math.min(2.8, +(prev + (Math.random() - 0.5) * 0.05).toFixed(2))));
      setInferenceLatency(prev => Math.max(8, Math.min(45, +(prev + (Math.random() - 0.5) * 1.5).toFixed(1))));
    }, 3000);
    return () => clearInterval(interval);
  }, []);

  const simulatedAuditLogs = [
    {
      id: "TX-9928A",
      timestamp: "2026-06-12 14:15:22",
      type: "IMPORTACION_HARDWARE",
      concept: "Chips Sentinel de Alta Velocidad (Capas FFI C++)",
      declaredValue: 65000.00,
      tax: 12350.00,
      dianStatus: "APROBADO_DECLARADO",
      sealSignature: "0xec299f018a72bbf6ef11a...3292"
    },
    {
      id: "TX-9955F",
      timestamp: "2026-06-12 11:02:45",
      type: "EXPORTACION_SOFTWARE",
      concept: "LuminaX Core Oracle Binary (Windows x64)",
      declaredValue: 150000.00,
      tax: 0.00,
      dianStatus: "PENDIENTE_VERIFICACION",
      sealSignature: "0xaa9d00f81d113cda22ef...4419"
    },
    {
      id: "TX-9981K",
      timestamp: "2026-06-12 05:40:11",
      type: "TRANS_ROYALTY",
      concept: "Sovereign Royalty Trust Liquidador (Solana Multi-Signature)",
      declaredValue: 45000.00,
      tax: 8550.00,
      dianStatus: "APROBADO_DECLARADO",
      sealSignature: "0x41f2fffcda91209b0a11...4922"
    },
    {
      id: "TX-1004M",
      timestamp: "2026-06-11 20:30:19",
      type: "CLOUD_OP",
      concept: "Microservicios en Go & Contenedores Cloud Run (Consumo)",
      declaredValue: 850.00,
      tax: 161.50,
      dianStatus: "VERIFICADO_AUTOMATICO",
      sealSignature: "0x39c0fa82bc0eef9d291b...9980"
    }
  ];

  const filteredLogs = simulatedAuditLogs.filter(log => 
    log.concept.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.type.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleInferenceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isGenerating) return;

    const userMsg: Message = { role: 'user', text: prompt };
    setChatHistory(prev => [...prev, userMsg]);
    setPrompt('');
    setIsGenerating(true);

    const startTime = performance.now();
    try {
      // Reconstruct simple history into messages payload
      const messagesPayload = [...chatHistory, userMsg].map(m => ({
        role: m.role,
        text: m.text
      }));

      const res = await fetchJSON<{
        success: boolean;
        text: string;
        modelUsed?: string;
        attempts?: number;
      }>('/api/intelligence/resilient-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: messagesPayload,
          systemInstruction: 'You are the LuminaX Bio-Quantum Core Orchestrator running live inside an Express-Fastify hybrid telemetry context. Provide a technically concise, elite response to the engineer regarding their query.',
          temperature: 0.7
        })
      });

      const latency = +(performance.now() - startTime).toFixed(1);
      setLastLatency(latency);

      if (res.success) {
        setChatHistory(prev => [...prev, { role: 'model', text: res.text }]);
        if (res.modelUsed) setLastModelUsed(res.modelUsed);
        if (res.attempts !== undefined) setLastAttempts(res.attempts);
      } else {
        setChatHistory(prev => [...prev, { role: 'model', text: 'Error in Neural Gateway response parsing.' }]);
      }
    } catch (err: any) {
      const latency = +(performance.now() - startTime).toFixed(1);
      setLastLatency(latency);
      setChatHistory(prev => [
        ...prev, 
        { role: 'model', text: `Gate error: ${err.message || 'Error de conexión o Content-Type invalido'}` }
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Upper Status Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4" id="telemetry-overview">
        <div className="bg-[#111215] border border-white/5 rounded-xl p-4 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/10 rounded-lg">
              <Smartphone className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <h4 className="text-[11px] font-bold text-gray-400 font-mono tracking-wider uppercase">LuminaX Sync</h4>
              <p className="text-lg font-bold text-emerald-400 font-mono leading-tight">ACTIVE</p>
              <p className="text-[9px] text-gray-500 font-mono">C++ FFI Cross-Sovereign Bridge</p>
            </div>
          </div>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
        </div>

        <div className="bg-[#111215] border border-white/5 rounded-xl p-4 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-cyan-500/10 rounded-lg">
              <Cpu className="w-5 h-5 text-cyan-400" />
            </div>
            <div>
              <h4 className="text-[11px] font-bold text-gray-400 font-mono tracking-wider uppercase font-mono">Inference CPU</h4>
              <p className="text-lg font-bold text-gray-100 font-mono leading-tight">{cpuUsage}%</p>
              <p className="text-[9px] text-gray-500 font-mono">Core Thread affinity: {activeThreads} threads</p>
            </div>
          </div>
          <Layers className="w-4 h-4 text-cyan-400/50" />
        </div>

        <div className="bg-[#111215] border border-white/5 rounded-xl p-4 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-amber-500/10 rounded-lg">
              <Activity className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <h4 className="text-[11px] font-bold text-gray-400 font-mono tracking-wider uppercase">Latency Matrix</h4>
              <p className="text-lg font-bold text-amber-400 font-mono leading-tight">{inferenceLatency}ms</p>
              <p className="text-[9px] text-gray-500 font-mono">Neural stream intercept latency</p>
            </div>
          </div>
          <Zap className="w-4 h-4 text-amber-400 animate-pulse" />
        </div>

        <div className="bg-[#111215] border border-white/5 rounded-xl p-4 flex items-center justify-between shadow-lg">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-purple-500/10 rounded-lg">
              <Terminal className="w-5 h-5 text-purple-400" />
            </div>
            <div>
              <h4 className="text-[11px] font-bold text-gray-400 font-mono tracking-wider uppercase">API Compliance</h4>
              <p className="text-lg font-bold text-purple-400 font-mono leading-tight">{apiSuccessRate}%</p>
              <p className="text-[9px] text-gray-500 font-mono">Zero packet duplicate validation</p>
            </div>
          </div>
          <ShieldAlert className="w-4 h-4 text-purple-400/50" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Stateless Stream Interference Console Playground */}
        <div className="lg:col-span-7 bg-[#111215] border border-white/5 rounded-xl p-5 shadow-2xl relative overflow-hidden flex flex-col h-[520px]">
          <div className="absolute top-0 left-0 w-1 h-full bg-cyan-500"></div>
          
          <div className="flex justify-between items-center mb-3">
            <div>
              <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                <Layers className="w-4 h-4 text-cyan-400" />
                Canal de Inferencia Directo Stateless
              </h3>
              <p className="text-[10px] text-gray-500 font-mono">Motor de optimización conversacional sin estado</p>
            </div>

            <div className="flex flex-col items-end gap-1 font-mono text-[9px] text-gray-400 bg-white/5 px-2 py-1 rounded">
              <span>Model pool: <strong className="text-cyan-400">{lastModelUsed}</strong></span>
              <span>Intento Gateway: <strong className="text-purple-400">#{lastAttempts}</strong></span>
              {lastLatency > 0 && <span>Latency API: <strong className="text-amber-400">{lastLatency}ms</strong></span>}
            </div>
          </div>

          {/* Interactive Chat Board */}
          <div className="flex-1 bg-black/40 rounded-lg p-3 overflow-y-auto mb-4 font-mono text-xs text-gray-300 space-y-3 scrollbar-thin scrollbar-thumb-white/10">
            {chatHistory.map((m, idx) => (
              <div key={idx} className={`p-2.5 rounded-lg border leading-relaxed ${
                m.role === 'user' 
                  ? 'bg-blue-950/20 border-blue-500/10 text-blue-200' 
                  : 'bg-emerald-950/10 border-emerald-500/10 text-emerald-300/90'
              }`}>
                <div className="flex items-center gap-1.5 font-bold mb-1 uppercase text-[9px] tracking-wider text-gray-400">
                  <span>{m.role === 'user' ? '► [ENTRADA INFERENCIA]' : '◄ [BIO-QUANTUM MATRIX]'}</span>
                </div>
                <div className="whitespace-pre-line leading-relaxed text-[11px]">{m.text}</div>
              </div>
            ))}
            {isGenerating && (
              <div className="flex items-center gap-2 p-2.5 bg-zinc-900 border border-zinc-800 rounded-lg text-[10px] text-gray-400 italic">
                <RotateCw className="w-3.5 h-3.5 animate-spin" />
                Procesando eco de pensamiento convolucional en Vertex AI...
              </div>
            )}
          </div>

          <form onSubmit={handleInferenceSubmit} className="flex gap-2">
            <input 
              type="text"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Pregúntale al portal LuminaX sobre el estado bio-quantum o rendimiento FFI..."
              className="flex-1 bg-black border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:ring-1 focus:ring-cyan-500 font-mono placeholder-gray-600"
              disabled={isGenerating}
            />
            <button 
              type="submit"
              className="bg-cyan-600 hover:bg-cyan-500 hover:scale-105 active:scale-95 text-white text-xs font-bold px-4 py-2 rounded-lg transition-all flex items-center gap-1.5 focus:outline-none focus:ring-1 focus:ring-cyan-500 disabled:opacity-50"
              disabled={isGenerating}
            >
              Consultar
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

        {/* Right Column: Visor de Auditoría Fiscal */}
        <div className="lg:col-span-5 bg-[#111215] border border-white/5 rounded-xl p-5 shadow-2xl relative overflow-hidden flex flex-col h-[520px]">
          <div className="absolute top-0 left-0 w-1 h-full bg-purple-500"></div>

          <div className="mb-4">
            <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2">
              <FileText className="w-4 h-4 text-purple-400" />
              Visor de Auditoría Fiscal
            </h3>
            <p className="text-[10px] text-gray-500 font-mono">Control inmutable tributario DIAN e ISO 27001</p>
          </div>

          {/* Search scanner */}
          <div className="relative mb-3">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-gray-500" />
            <input
              type="text"
              placeholder="Buscar por ID, Concepto o Categoría..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-black/60 border border-white/10 text-xs rounded-lg pl-8 pr-3 py-2 text-gray-300 focus:outline-none focus:ring-1 focus:ring-purple-500 font-mono"
            />
          </div>

          {/* Transaction Grid */}
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1 scrollbar-thin scrollbar-thumb-white/10">
            {filteredLogs.map((log) => (
              <div 
                key={log.id} 
                onClick={() => setSelectedAuditLog(log)}
                className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                  selectedAuditLog?.id === log.id 
                    ? 'bg-purple-950/10 border-purple-500/40 shadow-inner' 
                    : 'bg-black/20 border-white/5 hover:border-purple-500/20'
                }`}
              >
                <div className="flex justify-between items-start mb-1 font-mono text-[10px]">
                  <span className="font-bold text-purple-400">{log.id}</span>
                  <span className="text-gray-500">{log.timestamp}</span>
                </div>
                <div className="text-xs font-medium text-gray-300 line-clamp-1">{log.concept}</div>
                <div className="flex justify-between items-center mt-1.5 font-mono text-[9px]">
                  <span className="text-gray-500">{log.type}</span>
                  <span className="text-gray-200">${log.declaredValue.toLocaleString()} USD</span>
                </div>
              </div>
            ))}
          </div>

          {/* Collapsible Log Detail Modal-like display at the bottom */}
          {selectedAuditLog ? (
            <div className="mt-4 p-3 bg-black/60 border border-purple-500/20 rounded-lg text-left text-[10px] font-mono select-all relative animate-fade-in-up">
              <h4 className="font-bold text-purple-400 border-b border-white/10 pb-1 flex justify-between uppercase">
                <span>Certificado Fiscal DIAN {selectedAuditLog.id}</span>
                <span className="text-gray-500 text-[8px] cursor-pointer hover:text-white" onClick={() => setSelectedAuditLog(null)}>Cerrar ✖</span>
              </h4>
              <div className="mt-2 space-y-1 text-gray-300">
                <p>Concepto: <strong className="text-gray-100">{selectedAuditLog.concept}</strong></p>
                <p>Valor Declarado: <strong className="text-gray-100">${selectedAuditLog.declaredValue.toLocaleString()} USD</strong></p>
                <p>Impuesto Validado: <strong className="text-gray-100">${selectedAuditLog.tax.toLocaleString()} USD</strong></p>
                <p>DIAN Estado: <span className="text-emerald-400 bg-emerald-950/30 px-1 rounded font-bold">{selectedAuditLog.dianStatus}</span></p>
                <p className="text-[8px] text-gray-500 break-all select-all">Sello Criptográfico: <br />{selectedAuditLog.sealSignature}</p>
              </div>
            </div>
          ) : (
            <div className="mt-4 p-3 bg-black/20 border border-white/5 rounded-lg flex items-center gap-2 justify-center text-[10px] text-gray-500 italic font-mono">
              <FileText className="w-3.5 h-3.5 text-gray-600" />
              Selecciona un certificado fiscal para examinar el sello criptográfico.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
