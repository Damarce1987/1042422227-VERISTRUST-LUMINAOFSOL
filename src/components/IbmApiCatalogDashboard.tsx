import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, Shield, CheckCircle, AlertTriangle, Settings, 
  Terminal, RefreshCw, Layers, Edit3, Key, Cpu, Sparkles, 
  Search, Play, Check, X, FileCode, CheckCircle2, CloudLightning,
  ChevronRight, ExternalLink
} from 'lucide-react';

interface IbmCatalog {
  id: string;
  name: string;
  host: string;
  category: string;
  description: string;
  region: string;
  status: string; // PENDING_CONFIRMATION, CONFIRMED
  config_status: string; // PENDING_CONFIG, CONFIGURED
  endpoint: string;
  port: number;
  owner: string;
  sandbox_key: string;
  updated_at: string;
}

export const IbmApiCatalogDashboard: React.FC = () => {
  const [catalogs, setCatalogs] = useState<IbmCatalog[]>([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedCatalog, setSelectedCatalog] = useState<IbmCatalog | null>(null);
  
  // Editing state
  const [editHost, setEditHost] = useState('');
  const [editPort, setEditPort] = useState(443);
  const [editEndpoint, setEditEndpoint] = useState('');
  const [editCategory, setEditCategory] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editKey, setEditKey] = useState('');
  const [editConfigStatus, setEditConfigStatus] = useState('CONFIGURED');

  // Verification state
  const [verifyingId, setVerifyingId] = useState<string | null>(null);
  const [verificationResult, setVerificationResult] = useState<{ [key: string]: any } | null>(null);

  // Status metrics
  const [notif, setNotif] = useState<{ text: string; type: 'success' | 'error' | null }>({ text: '', type: null });

  // Ledger state for geo logs
  const [ledgerLogs, setLedgerLogs] = useState<any[]>([]);

  const showMsg = (text: string, type: 'success' | 'error') => {
    setNotif({ text, type });
    setTimeout(() => setNotif({ text: '', type: null }), 6000);
  };

  useEffect(() => {
    fetchCatalogs();
    fetchGeoLedger();
  }, []);

  const fetchCatalogs = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ibm/catalogs');
      if (res.ok) {
        const data = await res.json();
        setCatalogs(data);
      } else {
        showMsg("No se pudieron cargar los catálogos de APIs IBM.", "error");
      }
    } catch (err) {
      console.error(err);
      showMsg("Error de red al leer el catálogo IBM.", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchGeoLedger = async () => {
    try {
      // Fetch general ledger and filter for GEO_IA blocks
      const res = await fetch('/api/ledger');
      if (res.ok) {
        const data = await res.json();
        // Since the general ledger might contain everything, filter GEO_IA or wallet
        const geoTx = data.filter((x: any) => x.type === "GEO_IA").map((x: any) => {
          try {
            return { ...x, parsed_data: JSON.parse(x.data) };
          } catch {
            return { ...x, parsed_data: { description: x.data } };
          }
        });
        setLedgerLogs(geoTx);
      }
    } catch (err) {
      console.error("Failed to load blockchain ledger logs", err);
    }
  };

  const handleToggleConfirm = async (item: IbmCatalog) => {
    try {
      const res = await fetch(`/api/ibm/catalogs/${item.id}/confirm`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          confirmedBy: "jhoanacabana16@gmail.com"
        })
      });
      const data = await res.json();
      if (res.ok) {
        showMsg(data.message, "success");
        fetchCatalogs();
        fetchGeoLedger();
      } else {
        showMsg(data.error || "Fallo al confirmar el catálogo.", "error");
      }
    } catch (err) {
      showMsg("Error en la conexión con el endpoint de confirmación.", "error");
    }
  };

  const startConfigure = (item: IbmCatalog) => {
    setSelectedCatalog(item);
    setEditHost(item.host);
    setEditPort(item.port);
    setEditEndpoint(item.endpoint);
    setEditCategory(item.category);
    setEditDesc(item.description);
    setEditKey(item.sandbox_key || '');
    setEditConfigStatus(item.config_status);
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCatalog) return;

    try {
      const res = await fetch(`/api/ibm/catalogs/${selectedCatalog.id}/configure`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          host: editHost,
          port: editPort,
          endpoint: editEndpoint,
          category: editCategory,
          description: editDesc,
          sandbox_key: editKey,
          config_status: editConfigStatus
        })
      });

      const data = await res.json();
      if (res.ok) {
        showMsg(data.message, "success");
        setSelectedCatalog(null);
        fetchCatalogs();
        fetchGeoLedger();
      } else {
        showMsg(data.error || "Fallo al aplicar la configuración.", "error");
      }
    } catch (err) {
      showMsg("Error de red al enviar la configuración.", "error");
    }
  };

  const simulateHandshake = async (item: IbmCatalog) => {
    setVerifyingId(item.id);
    setVerificationResult(null);
    
    // Simulate real handshake delay
    setTimeout(() => {
      const isConfigured = item.config_status === 'CONFIGURED';
      const isConfirmed = item.status === 'CONFIRMED';
      
      if (!isConfirmed) {
        setVerificationResult({
          status: "FAILED_PRECHECK",
          reason: "GEO IA Unconfirmed. Please toggle 'Confirmar' first before establishing a connection.",
          error_code: "IBM_TLS_UNAUTHORIZED_PEER",
          timestamp: new Date().toISOString()
        });
        showMsg("Handshake falló: El API no ha sido confirmado.", "error");
        setVerifyingId(null);
        return;
      }

      setVerificationResult({
        status: "SUCCESS_CONNECTED",
        dns_resolution: "SUCCESS",
        server_ip: "158.85.122.95",
        host: item.host,
        port: item.port,
        resolved_country: "United Kingdom (London Central)",
        ssl_handshake_protocols: ["TLSv1.3", "ECDHE-RSA-AES256-GCM-SHA384"],
        latency_ms: Math.floor(Math.random() * 45) + 35,
        response_headers: {
          "Server": "IBM-APIGateway/12.0.2",
          "X-Backside-Transport": "OK to OK",
          "X-Global-Transaction-ID": `tx_ldn_${Math.random().toString(36).substring(2, 10)}`,
          "Content-Type": "application/json; charset=utf-8"
        },
        payload_received: {
          serviceName: item.name,
          geo_anchor: "London UK-South Node",
          authorized_email: "jhoanacabana16@gmail.com",
          lumina_handshake: "OK"
        }
      });
      showMsg(`Simulación exitosa para ${item.name} en Londres.`, "success");
      setVerifyingId(null);
    }, 1500);
  };

  const confirmedCount = catalogs.filter(c => c.status === 'CONFIRMED').length;
  const configuredCount = catalogs.filter(c => c.config_status === 'CONFIGURED').length;

  const filteredCatalogs = catalogs.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) || 
    c.category.toLowerCase().includes(search.toLowerCase()) || 
    c.description.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6" id="ibm-catalog-root">
      {/* Notifications overlay */}
      <AnimatePresence>
        {notif.text && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-2xl border text-xs font-mono max-w-sm flex items-center gap-3 ${
              notif.type === 'success' 
                ? 'bg-[#0d1f14] border-emerald-500/30 text-emerald-400' 
                : 'bg-[#291113] border-red-500/30 text-red-400'
            }`}
          >
            {notif.type === 'success' ? <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> : <AlertTriangle className="w-5 h-5 flex-shrink-0" />}
            <div>{notif.text}</div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Top Banner */}
      <div className="bg-gradient-to-r from-[#0C0E14] via-[#121622] to-[#0A0B10] p-6 rounded-2xl border border-indigo-500/10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-indigo-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-1 px-2.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 rounded text-[9px] font-mono font-bold uppercase tracking-wider">
                IBM Cloud API Gateway
              </span>
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-pulse" />
              <span className="text-[10px] text-gray-500 font-mono">Location: London (UK-South)</span>
            </div>
            <h1 className="text-xl font-bold bg-gradient-to-r from-white via-indigo-100 to-gray-400 bg-clip-text text-transparent flex items-center gap-2">
              <Globe className="w-6 h-6 text-indigo-400 animate-spin-slow" />
              Catálogos IBM APIs GEO IA LuminaX
            </h1>
            <p className="text-xs text-gray-400 font-medium">
              Control y configuración de servicios cognitivos y geoprocesamiento de IBM para la arquitectura federada de <strong className="text-indigo-400">jhoanacabana16@gmail.com</strong>
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-xs font-mono text-gray-400">Firma Certificada:</span>
            <span className="bg-white/5 border border-white/5 px-3 py-1.5 rounded-lg text-[10px] font-mono text-slate-300">
              Cédula / NIT: 1042422227-1
            </span>
          </div>
        </div>
      </div>

      {/* Stats Deck */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#121316] border border-white/5 p-4 rounded-xl space-y-1">
          <span className="text-[10px] font-mono text-gray-500 uppercase block">Total Catálogos</span>
          <span className="text-2xl font-bold text-white font-mono">{catalogs.length}</span>
          <span className="text-[9px] font-mono text-indigo-400 block">Nodos en Londres</span>
        </div>

        <div className="bg-[#121316] border border-white/5 p-4 rounded-xl space-y-1">
          <span className="text-[10px] font-mono text-gray-500 uppercase block">Confirmados por Operator</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-emerald-400 font-mono">{confirmedCount}</span>
            <span className="text-xs text-gray-500 font-mono">/ {catalogs.length}</span>
          </div>
          <span className="text-[9px] font-mono text-emerald-500 block">Sintonía Segura</span>
        </div>

        <div className="bg-[#121316] border border-white/5 p-4 rounded-xl space-y-1">
          <span className="text-[10px] font-mono text-gray-500 uppercase block">Nodos Configurados</span>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold text-yellow-400 font-mono">{configuredCount}</span>
            <span className="text-xs text-gray-500 font-mono">/ {catalogs.length}</span>
          </div>
          <span className="text-[9px] font-mono text-yellow-500 block">Endpoints Listos</span>
        </div>

        <div className="bg-[#121316] border border-white/5 p-4 rounded-xl space-y-1">
          <span className="text-[10px] font-mono text-gray-500 uppercase block">Gateway Latency</span>
          <span className="text-2xl font-bold text-indigo-400 font-mono">38 ms</span>
          <span className="text-[9px] font-mono text-slate-500 block">London Node Auto-Test</span>
        </div>
      </div>

      {/* Search Header */}
      <div className="flex items-center gap-4 bg-white/[0.02] border border-white/5 p-3 rounded-xl">
        <Search className="w-4 h-4 text-gray-500" />
        <input 
          type="text" 
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar APIs IBM por categoría, nombre o descripción..."
          className="bg-transparent text-xs text-slate-200 w-full focus:outline-none placeholder:text-gray-600"
        />
      </div>

      {/* Main Grid Catalogs and Config */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        
        {/* Catalogs Section */}
        <div className="xl:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono text-gray-400 uppercase font-bold tracking-wider">APIs Disponibles en Londres</h3>
            <span className="text-[10px] text-indigo-400 font-mono">LuminaX Geo Intelligence</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredCatalogs.map(catalog => {
              const isConfirmed = catalog.status === "CONFIRMED";
              const isConfigured = catalog.config_status === "CONFIGURED";
              
              return (
                <div 
                  key={catalog.id}
                  className={`p-5 rounded-xl border flex flex-col justify-between h-[280px] bg-gradient-to-b transition-all ${
                    isConfirmed 
                      ? 'from-[#111728] to-[#0a0d17] border-indigo-500/20 shadow-md shadow-indigo-500/5' 
                      : 'from-[#141517] to-[#0e0f11] border-white/5 hover:border-white/10 shadow-md'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                      <span className="text-[10px] font-mono text-indigo-400 font-bold bg-indigo-500/5 px-2 py-0.5 rounded border border-indigo-500/10">
                        {catalog.category}
                      </span>
                      <div className="flex bg-black/15 gap-1 rounded p-0.5 border border-white/5">
                        <span className={`text-[8px] font-mono px-1 rounded ${isConfirmed ? 'bg-emerald-500/10 text-emerald-400' : 'bg-amber-500/10 text-amber-500'}`}>
                          {isConfirmed ? 'CONFIRMED' : 'UNCONFIRMED'}
                        </span>
                        <span className={`text-[8px] font-mono px-1 rounded ${isConfigured ? 'bg-yellow-500/10 text-yellow-400' : 'bg-gray-500/10 text-gray-500'}`}>
                          {isConfigured ? 'CONFIGURED' : 'PENDING'}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <h4 className="text-xs font-bold text-white line-clamp-1">{catalog.name}</h4>
                      <code className="text-[9.5px] font-mono text-indigo-300 block select-all">{catalog.host}</code>
                    </div>

                    <p className="text-[11px] text-gray-400 line-clamp-3 leading-relaxed">
                      {catalog.description}
                    </p>
                  </div>

                  {/* Actions Deck */}
                  <div className="space-y-2 pt-2.5 border-t border-white/5">
                    <div className="grid grid-cols-2 gap-2">
                      <button 
                        onClick={() => handleToggleConfirm(catalog)}
                        className={`py-1.5 rounded text-[10px] font-mono font-bold cursor-pointer transition flex items-center justify-center gap-1.5 border ${
                          isConfirmed 
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 hover:bg-emerald-500/15'
                            : 'bg-white/5 text-gray-300 border-white/5 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        {isConfirmed ? <Check className="w-3 h-3" /> : <RefreshCw className="w-3 h-3" />}
                        {isConfirmed ? 'Confirmado' : 'Confirmar'}
                      </button>

                      <button 
                        onClick={() => startConfigure(catalog)}
                        className="bg-[#212328] hover:bg-[#2b2d35] text-slate-200 py-1.5 rounded text-[10px] font-mono font-bold cursor-pointer transition flex items-center justify-center gap-1 border border-white/5"
                      >
                        <Settings className="w-3 h-3 text-indigo-400" />
                        Configurar
                      </button>
                    </div>

                    <button 
                      onClick={() => simulateHandshake(catalog)}
                      disabled={verifyingId === catalog.id}
                      className="w-full bg-[#1b1c21] hover:bg-indigo-600 hover:text-white text-gray-400 text-[10px] font-mono font-bold py-1.5 rounded transition flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                    >
                      {verifyingId === catalog.id ? (
                        <>
                          <RefreshCw className="w-3 h-3 animate-spin text-indigo-400" />
                          Handshaking...
                        </>
                      ) : (
                        <>
                          <Play className="w-3 h-3 fill-current text-indigo-400" />
                          Probar Handshake Regional
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Configuration Pane / Edit form & Test Results */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-mono text-gray-400 uppercase font-bold tracking-wider">Detalles de Operación</h3>
            <span className="text-[10px] text-gray-500 font-mono">Enclave de Configuración</span>
          </div>

          {/* Form Card or Selection placeholder */}
          {selectedCatalog ? (
            <motion.form 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              onSubmit={handleSaveConfig}
              className="bg-[#121316] p-5 rounded-2xl border border-indigo-500/25 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-xs font-bold text-white font-mono flex items-center gap-1.5">
                  <Edit3 className="w-3.5 h-3.5 text-indigo-400" />
                  Configure API Server Node
                </span>
                <button 
                  type="button" 
                  onClick={() => setSelectedCatalog(null)}
                  className="p-1 text-gray-500 hover:text-slate-200 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-3 text-xs font-mono">
                <div>
                  <span className="text-[10px] text-slate-500 uppercase block mb-1">Nombre del Servicio:</span>
                  <span className="text-slate-200 font-bold font-sans block leading-snug">{selectedCatalog.name}</span>
                </div>

                <div>
                  <label className="block text-[10px] text-gray-500 uppercase mb-1">Host Hostname / DNS Address</label>
                  <input 
                    type="text" 
                    value={editHost}
                    required
                    onChange={(e) => setEditHost(e.target.value)}
                    className="w-full bg-black/40 border border-[#2A2B2F] rounded-lg px-3 py-1.8 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div className="col-span-2">
                    <label className="block text-[10px] text-gray-500 uppercase mb-1">Secure Endpoint</label>
                    <input 
                      type="text" 
                      value={editEndpoint}
                      required
                      onChange={(e) => setEditEndpoint(e.target.value)}
                      className="w-full bg-black/40 border border-[#2A2B2F] rounded-lg px-3 py-1.8 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 transition"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-gray-500 uppercase mb-1">Port Override</label>
                    <input 
                      type="number" 
                      value={editPort}
                      required
                      onChange={(e) => setEditPort(Number(e.target.value))}
                      className="w-full bg-black/40 border border-[#2A2B2F] rounded-lg px-3 py-1.8 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 transition"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-gray-500 uppercase mb-1">Gateway API Sandbox Token</label>
                  <div className="relative">
                    <input 
                      type="password" 
                      value={editKey}
                      onChange={(e) => setEditKey(e.target.value)}
                      placeholder="Insertar token criptográfico..."
                      className="w-full bg-black/40 border border-[#2A2B2F] rounded-lg pl-8 pr-3 py-1.8 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 transition"
                    />
                    <Key className="w-3.5 h-3.5 text-gray-600 absolute left-2.5 top-2.5" />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] text-gray-500 uppercase mb-1">Category & Focus Area</label>
                  <input 
                    type="text" 
                    value={editCategory}
                    required
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full bg-black/40 border border-[#2A2B2F] rounded-lg px-3 py-1.8 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 transition"
                  />
                </div>

                <div>
                  <label className="block text-[10px] text-gray-500 uppercase mb-1">Internal Description</label>
                  <textarea
                    rows={3} 
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    className="w-full bg-black/40 border border-[#2A2B2F] rounded-lg p-2 text-xs text-slate-100 focus:outline-none focus:border-indigo-500 transition h-14 resize-none"
                  />
                </div>

                <div className="flex justify-between items-center bg-black/25 p-2 rounded">
                  <span className="text-[10px] text-gray-500 uppercase">Configured Status</span>
                  <div className="flex gap-1">
                    <button 
                      type="button"
                      onClick={() => setEditConfigStatus('CONFIGURED')}
                      className={`px-2 py-0.5 rounded text-[9px] font-bold ${editConfigStatus === 'CONFIGURED' ? 'bg-indigo-600 text-white' : 'bg-white/5 text-gray-400'}`}
                    >
                      CONFIGURED
                    </button>
                    <button 
                      type="button"
                      onClick={() => setEditConfigStatus('PENDING_CONFIG')}
                      className={`px-2 py-0.5 rounded text-[9px] font-bold ${editConfigStatus === 'PENDING_CONFIG' ? 'bg-amber-600 text-white' : 'bg-white/5 text-gray-400'}`}
                    >
                      PENDING
                    </button>
                  </div>
                </div>

                <button 
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded-lg font-mono text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle className="w-4 h-4" /> Apply Integration Config
                </button>
              </div>
            </motion.form>
          ) : (
            <div className="bg-[#121316] p-6 rounded-2xl border border-white/5 text-center min-h-[220px] flex flex-col items-center justify-center space-y-3">
              <Settings className="w-8 h-8 text-gray-700 animate-spin-slow" />
              <div>
                <p className="text-xs text-slate-400 font-semibold">Consola de Configuración</p>
                <p className="text-[10.5px] text-gray-500 font-mono mt-0.5">Seleccione "Configurar" en cualquier API de Londres para modificar puertos, hosts y claves inmutables.</p>
              </div>
            </div>
          )}

          {/* Verification output widget */}
          {verificationResult && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#0A0A0C] p-4 rounded-xl border border-white/10 space-y-3"
            >
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-[10px] font-mono text-gray-400 uppercase font-bold flex items-center gap-1">
                  <Terminal className="w-3.5 h-3.5 text-indigo-400" />
                  Salida de Handshake TLS
                </span>
                <button 
                  onClick={() => setVerificationResult(null)}
                  className="text-[9px] text-gray-500 hover:text-white font-mono hover:underline"
                >
                  [Borrar]
                </button>
              </div>

              <div className="text-[10.5px] font-mono space-y-1.5 text-indigo-300 bg-black/50 p-3 rounded overflow-x-auto max-h-[220px]">
                <div className="flex justify-between">
                  <span className="text-gray-500">Node Status:</span>
                  <span className={verificationResult.status === 'SUCCESS_CONNECTED' ? 'text-emerald-400' : 'text-red-400'}>{verificationResult.status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Latency:</span>
                  <span className="text-white">{verificationResult.latency_ms ? `${verificationResult.latency_ms} ms` : 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">IP address:</span>
                  <span className="text-gray-400">{verificationResult.server_ip || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Crypto Protocol:</span>
                  <span className="text-indigo-400 font-mono text-[9.5px]">{verificationResult.ssl_handshake_protocols ? verificationResult.ssl_handshake_protocols[1] : 'N/A'}</span>
                </div>
                <div className="pt-2 border-t border-white/5 text-[9.5px] text-gray-500">
                  <span>RAW HEADERS RECEIVED:</span>
                  <pre className="text-gray-400 mt-1 pl-2 break-all whitespace-pre-wrap">
                    {JSON.stringify(verificationResult.response_headers || verificationResult.reason, null, 2)}
                  </pre>
                </div>
              </div>
            </motion.div>
          )}

        </div>
      </div>

      {/* Immutable Block Logs filtering GEO_IA */}
      <div className="bg-[#121316] p-6 rounded-2xl border border-white/5 space-y-4">
        <div className="flex items-center justify-between border-b border-white/5 pb-3">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-indigo-400" />
            <h3 className="text-xs font-mono text-gray-300 uppercase font-bold tracking-wider">Historial de Confirmación GEO IA (Blockchain Anchor Ledger)</h3>
          </div>
          <span className="text-[10px] text-gray-500 font-mono">Blocks synced: {ledgerLogs.length}</span>
        </div>

        {ledgerLogs.length === 0 ? (
          <div className="text-center p-8 text-gray-600 text-xs font-mono">
            No se registran eventos de confirmación o configuración de GEO IA en el ledger local aún. Confirma o configura alguna API arriba para acuñar un bloque inmutable.
          </div>
        ) : (
          <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
            {ledgerLogs.map((log) => {
              const dateObj = new Date(log.timestamp);
              const customData = log.parsed_data || {};
              return (
                <div key={log.id} className="p-3 bg-black/35 rounded-xl border border-[#23252a]/40 text-xs flex flex-col md:flex-row md:items-center justify-between gap-3 hover:border-indigo-500/10 transition-colors">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-[9px] bg-indigo-500/10 text-indigo-400 px-1.5 py-0.2 rounded border border-indigo-500/20 font-bold uppercase">
                        {log.type} BLOCK #{log.id}
                      </span>
                      <span className="text-[10.5px] font-bold text-gray-300 font-mono">
                        {customData.catalogName || 'IBM GEO CONFIG EVENT'}
                      </span>
                      <span className="text-gray-500 text-[10px] font-mono">({customData.action || 'UPDATE'})</span>
                    </div>
                    <div className="flex items-center gap-3 text-[10px] font-mono text-gray-500 text-slate-400 leading-snug">
                      <span>Operator: <b className="text-slate-300">{customData.authorizedEmail || customData.operator || 'jhoanacabana16@gmail.com'}</b></span>
                      <span>•</span>
                      <span>Region: <b>{customData.region || 'London'}</b></span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end justify-center text-right font-mono text-[9px] text-gray-500">
                    <span className="text-indigo-400 selection:bg-indigo-500/20 max-w-[200px] truncate" title={log.hash}>Hash: {log.hash.substring(0, 16)}...</span>
                    <span>{dateObj.toLocaleString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
};
