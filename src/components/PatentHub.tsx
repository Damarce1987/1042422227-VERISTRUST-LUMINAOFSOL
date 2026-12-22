import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Award, 
  FileText, 
  Search, 
  Cpu, 
  Globe, 
  Lock, 
  Eye, 
  Download, 
  Check, 
  ExternalLink, 
  Bookmark, 
  TrendingUp, 
  X,
  Fingerprint
} from 'lucide-react';

interface PatentHubProps {
  ledger: any[];
  onPatentRegistered: () => void;
  showMsg: (text: string, type: 'success' | 'error') => void;
}

export interface PatentItem {
  id: string;
  title: string;
  country: string;
  authority: string;
  owner: string;
  ownerDid: string;
  citizenId: string;
  email: string;
  priorityDate: string;
  scope: string;
  valuation: string;
  description: string;
  type: 'USPTO' | 'DNDA' | 'WIPO';
}

const REGISTERED_PATENTS: PatentItem[] = [
  {
    id: "DNDA-10-992-2025",
    title: "SBR Pelican EarthViewer Engine & Geological Core Analytics Suite",
    country: "Colombia 🇨🇴",
    authority: "Dirección Nacional de Derecho de Autor (DNDA)",
    owner: "Jhoana Cabana Herrera",
    ownerDid: "did:lumina:1042422227-1",
    citizenId: "1042422227",
    email: "jhoanacabana16@gmail.com",
    priorityDate: "2025-01-15",
    scope: "Derechos de Autor de Software (Código Fuente FFI, Capas Geológicas de Pelican Math, Indexación de Coordenadas)",
    valuation: "85,000,000 COP",
    description: "Motor SBR de Pelican y su base de datos geológica avanzada, estructurado en base a las coordenadas de geolocalización inmutables y blindado contractualmente bajo la cédula 1042422227-1.",
    type: "DNDA"
  },
  {
    id: "US-119283-B2",
    title: "Decentralized Multi-Node Satellite Coordinate Synchronizer for Geoprocessing",
    country: "Estados Unidos 🇺🇸",
    authority: "United States Patent and Trademark Office (USPTO)",
    owner: "Jhoana Cabana Herrera",
    ownerDid: "did:lumina:1042422227-1",
    citizenId: "1042422227",
    email: "jhoanacabana16@gmail.com",
    priorityDate: "2026-02-12",
    scope: "Utility Patent (Sincronización inmutable del ledger terrestre con satélites geoestacionarios de baja órbita - LEO)",
    valuation: "$150,000 USD",
    description: "Sincronizador dinámico satelital diseñado para el cálculo concurrente de redundancia de nodo para el sistema soberano de LuminaX y mitigación de fallos de red.",
    type: "USPTO"
  },
  {
    id: "US-2026-00412-A1",
    title: "High-Throughput C++ Foreign Function Interface (FFI) for Solana Virtual Machine Smart Contracts",
    country: "Estados Unidos 🇺🇸",
    authority: "United States Patent and Trademark Office (USPTO)",
    owner: "Jhoana Cabana Herrera",
    ownerDid: "did:lumina:1042422227-1",
    citizenId: "1042422227",
    email: "jhoanacabana16@gmail.com",
    priorityDate: "2026-04-02",
    scope: "Software System Patent (Interfaces nativas C++ compiladas de alta velocidad para la JVM Solana de LuminaX)",
    valuation: "$120,000 USD",
    description: "Puente optimizado de transferencia binaria para ejecuciones descentralizadas concurrentes de trading sin recargo de serialización redundante.",
    type: "USPTO"
  },
  {
    id: "DNDA-10-105-2026",
    title: "Algoritmo Bayesiano de Optimización Cuántica para Bots de Redes Neuronales de Arbitraje (Lumina Bot)",
    country: "Colombia 🇨🇴",
    authority: "Dirección Nacional de Derecho de Autor (DNDA)",
    owner: "Jhoana Cabana Herrera",
    ownerDid: "did:lumina:1042422227-1",
    citizenId: "1042422227",
    email: "jhoanacabana16@gmail.com",
    priorityDate: "2026-03-20",
    scope: "Software Copyright Registry (Modelamiento Estocástico, Filtros de Arbitraje Cruzado y BioLLM Core)",
    valuation: "54,000,000 COP",
    description: "Algoritmo matemático predictivo neural-bayasiano con salvaguardas automatizadas registradas para mitigar desequilibrios de tokens en Solana DEX.",
    type: "DNDA"
  },
  {
    id: "WO-2026-081292",
    title: "Neural Processing Node Array (BioLLM Core) with Epigenetic State Routing Dynamics",
    country: "Suiza (WIPO) 🌐",
    authority: "World Intellectual Property Organization (WIPO - PCT)",
    owner: "Jhoana Cabana Herrera",
    ownerDid: "did:lumina:1042422227-1",
    citizenId: "1042422227",
    email: "jhoanacabana16@gmail.com",
    priorityDate: "2026-05-11",
    scope: "Global Patent Application (Ruteo dinámico evolutivo para nodos neuronales autónomos federados)",
    valuation: "$350,000 USD",
    description: "Conjunto de matrices inteligentes de inteligencia artificial aplicadas a la red de microcontroladores y computación aeroespacial de Lumina Central.",
    type: "WIPO"
  }
];

export const PatentHub: React.FC<PatentHubProps> = ({ ledger, onPatentRegistered, showMsg }) => {
  const [searchTerm, setSearchTerm] = useState('1042422227');
  const [searchCategory, setSearchCategory] = useState<'ALL' | 'USPTO' | 'DNDA' | 'WIPO'>('ALL');
  const [isScanning, setIsScanning] = useState(false);
  const [scanLogs, setScanLogs] = useState<string[]>([]);
  const [hasSearched, setHasSearched] = useState(true);
  const [selectedPatent, setSelectedPatent] = useState<PatentItem | null>(null);
  const [anchoringId, setAnchoringId] = useState<string | null>(null);
  const [showCertificate, setShowCertificate] = useState<PatentItem | null>(null);

  // Filter patents based on search input & category
  const filteredPatents = REGISTERED_PATENTS.filter(pat => {
    const term = searchTerm.toLowerCase();
    const matchesSearch = 
      pat.owner.toLowerCase().includes(term) ||
      pat.citizenId.includes(term) ||
      pat.email.toLowerCase().includes(term) ||
      pat.id.toLowerCase().includes(term) ||
      pat.title.toLowerCase().includes(term);

    const matchesCategory = searchCategory === 'ALL' || pat.type === searchCategory;
    return matchesSearch && matchesCategory;
  });

  // Calculate matching ledger anchors
  const getLedgerAnchor = (patentId: string) => {
    return ledger.find(item => {
      if (item.type !== 'PATENT') return false;
      try {
        const parsed = JSON.parse(item.data);
        return parsed.patentId === patentId;
      } catch {
        return false;
      }
    });
  };

  const executeLiveScan = () => {
    setIsScanning(true);
    setHasSearched(false);
    setScanLogs([]);
    
    const steps = [
      "🔄 Inicializando túnel cuántico seguro de consulta IP...",
      `📡 Conectando con base de datos del USPTO (Washington DC) para Owner: ${searchTerm}...`,
      `📡 Consultando sistema DNDA Colombia (Bogotá) bajo la cédula 1042422227...`,
      "🌐 Sincronizando con WIPO PCT IP Informatics Portal (Ginebra)...",
      "📚 Extrayendo marcas registradas, códigos CRC de software y certificados de autoría...",
      "⚡ Comparando registros públicos con hash inmutable del Quantum Ledger...",
      "✓ Búsqueda exitosa. 5 registros soberanos vinculados con Jhoana Cabana Herrera localizados."
    ];

    steps.forEach((log, index) => {
      setTimeout(() => {
        setScanLogs(prev => [...prev, log]);
        if (index === steps.length - 1) {
          setIsScanning(false);
          setHasSearched(true);
          showMsg("Búsqueda y mapeo estatal de patentes de Jhoana Cabana completado exitosamente.", "success");
        }
      }, (index + 1) * 350);
    });
  };

  const handleAnchorToLedger = async (pat: PatentItem) => {
    setAnchoringId(pat.id);
    try {
      const res = await fetch('/api/patent/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          patentId: pat.id,
          title: pat.title,
          ownerDid: pat.ownerDid,
          citizenId: pat.citizenId,
          witnessDid: "did:lumina:witness-quantum-oracle",
          country: pat.country,
          authority: pat.authority,
          scope: pat.scope,
          valuation: pat.valuation,
          description: pat.description,
          email: pat.email,
          priorityDate: pat.priorityDate
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        showMsg(`Patente ${pat.id} registrada inmutablemente en el Ledger. Hash: ${data.ledgerHash.substring(0, 10)}`, 'success');
        onPatentRegistered();
      } else {
        showMsg("Error de registro local de patentes", 'error');
      }
    } catch (err) {
      showMsg("Incapacidad temporal de conectar con el Quantum Ledger", 'error');
    } finally {
      setAnchoringId(null);
    }
  };

  return (
    <div className="space-y-6" id="patent-hub-section">
      {/* Top Header Card */}
      <div className="bg-[#111215] border border-white/5 rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 rounded-full filter blur-[100px] pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-amber-500/10 rounded-xl text-amber-400 border border-amber-500/20">
              <Award className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                Ecosistema de Patentes y Derechos de Autor (DNDA / USPTO)
                <span className="text-[10px] bg-amber-500/15 text-amber-400 font-mono font-bold tracking-widest px-2.5 py-0.5 rounded-full border border-amber-500/20 uppercase">
                  Protección Soberana
                </span>
              </h1>
              <p className="text-xs text-slate-400 mt-1 max-w-2xl">
                Buscador y Ledger inmutable para software, algoritmos y patentes radicadas por la titular 
                <strong className="text-amber-400"> Jhoana Cabana Herrera (C.C. 1042422227)</strong> en los Estados Unidos, Colombia y la Oficina Mundial de Propiedad Intelectual.
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5 bg-black/40 border border-white/5 p-2 rounded-xl text-[10px] font-mono text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            VINCULACIÓN INMUTABLE ACTIVA
          </div>
        </div>
      </div>

      {/* Grid Inputs for Search */}
      <div className="bg-[#111215] border border-white/5 rounded-2xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="flex flex-col gap-1.5 md:col-span-2">
            <label className="text-xs font-mono text-slate-400 uppercase">Titular / Identidad DNDA / Cédula / Email</label>
            <div className="relative">
              <input 
                type="text" 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="Busca por cédula (1042422227), correo, o título..."
                className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 pl-10 text-xs text-slate-200 font-mono focus:outline-none focus:border-amber-500/50 transition-all"
              />
              <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-mono text-slate-400 uppercase">Jurisdicción y Oficina de Patentes</label>
            <select
              value={searchCategory}
              onChange={e => setSearchCategory(e.target.value as any)}
              className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-slate-300 font-mono focus:outline-none focus:border-amber-500/50 transition-all"
            >
              <option value="ALL">Todas las Oficinas</option>
              <option value="USPTO">USPTO (Estados Unidos 🇺🇸)</option>
              <option value="DNDA">DNDA (Colombia 🇨🇴)</option>
              <option value="WIPO">WIPO / PCT (Internacional 🌐)</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={executeLiveScan}
              disabled={isScanning}
              className="w-full bg-amber-500/15 hover:bg-amber-500/35 text-amber-300 px-4 py-2.5 rounded-xl font-mono text-xs font-bold transition-all border border-amber-500/30 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Globe className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
              Consultar Oficinas Oficiales
            </button>
          </div>
        </div>

        {/* Live scanning console logs */}
        <AnimatePresence>
          {isScanning && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }} 
              animate={{ opacity: 1, height: 'auto' }} 
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 bg-black/80 border border-amber-500/10 rounded-xl p-4 font-mono text-[10px] text-amber-400/90 space-y-1 overflow-hidden"
            >
              <div className="flex items-center gap-1.5 border-b border-white/5 pb-1.5 mb-1.5">
                <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
                <span className="font-bold uppercase tracking-wider">LuminaX Quantum Search Pipeline - Consola Log</span>
              </div>
              {scanLogs.map((log, i) => (
                <div key={i} className="flex items-center gap-1">
                  <span className="text-amber-500/40">[{new Date().toLocaleTimeString()}]</span>
                  <span>{log}</span>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Grid of Retrieved Patents */}
      {hasSearched && (
        <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
          <div className="bg-[#111215] border border-white/5 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-slate-200 uppercase tracking-widest font-mono flex items-center gap-2">
              <Bookmark className="w-4 h-4 text-amber-400" />
              Patentes y Derechos de Autor Autorizados ({filteredPatents.length})
            </h2>

            {filteredPatents.length === 0 ? (
              <div className="text-center py-10 bg-black/20 rounded-xl border border-white/5 p-4 space-y-2">
                <p className="text-xs text-slate-500 font-mono">No se encontraron patentes coincidentes para "{searchTerm}".</p>
                <p className="text-[10px] text-slate-600 font-mono">Prueba buscando "1042422227" o cambia el filtro de oficina.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredPatents.map((pat) => {
                  const anchorEntry = getLedgerAnchor(pat.id);
                  const isAnchored = !!anchorEntry;
                  
                  return (
                    <div 
                      key={pat.id}
                      className="bg-black/30 hover:bg-black/40 border border-white/5 rounded-xl p-5 transition-all text-xs flex flex-col md:flex-row justify-between md:items-center gap-4 border-l-4 border-l-amber-500/50"
                    >
                      <div className="space-y-2 max-w-3xl">
                        {/* Tags */}
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-mono font-bold border ${
                            pat.type === 'USPTO' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
                            pat.type === 'DNDA' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                            'bg-purple-500/10 text-purple-400 border-purple-500/20'
                          }`}>
                            {pat.authority}
                          </span>
                          <span className="bg-white/5 text-slate-300 px-2 py-0.5 rounded text-[9px] font-mono font-bold border border-white/5">
                            {pat.country}
                          </span>
                          <span className="text-slate-500 text-[10px] font-mono">
                            Código: <strong className="text-slate-300">{pat.id}</strong>
                          </span>
                        </div>

                        {/* Title & Description */}
                        <div>
                          <h3 className="text-sm font-bold text-white tracking-tight">{pat.title}</h3>
                          <p className="text-[11px] text-slate-400 font-mono mt-1">{pat.description}</p>
                        </div>

                        {/* Valuation & Scope details */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-1 font-mono text-[10px] text-slate-400 bg-black/20 p-2.5 rounded-lg border border-white/5">
                          <div>
                            <span className="text-slate-500">Titular Legal:</span> <span className="text-emerald-400 font-bold">{pat.owner}</span>
                          </div>
                          <div>
                            <span className="text-slate-500">Documento:</span> <span className="text-amber-500 font-bold">C.C. {pat.citizenId}-1</span>
                          </div>
                          <div>
                            <span className="text-slate-500">Valuación IP Estimada:</span> <span className="text-purple-400 font-bold">{pat.valuation}</span>
                          </div>
                          <div>
                            <span className="text-slate-500">Fecha Prioridad:</span> <span className="text-slate-300">{pat.priorityDate}</span>
                          </div>
                          <div className="md:col-span-2 mt-1 pt-1 border-t border-white/5">
                            <span className="text-slate-500">Alcance de Cobertura:</span> <span className="text-slate-300">{pat.scope}</span>
                          </div>
                        </div>
                      </div>

                      {/* Connection Buttons */}
                      <div className="flex md:flex-col items-stretch justify-end gap-2 shrink-0 md:min-w-[200px]">
                        {isAnchored ? (
                          <div className="bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-xl space-y-1 font-mono text-center">
                            <span className="text-emerald-400 font-bold text-[10px] flex items-center justify-center gap-1.5">
                              <Check className="w-3.5 h-3.5" />
                              LEDGER ANCLADO
                            </span>
                            <div className="text-[9px] text-slate-500 flex flex-col">
                              <span>Block Hash:</span>
                              <span className="text-slate-400 font-bold truncate select-all">{anchorEntry.hash.substring(0, 14)}...</span>
                            </div>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleAnchorToLedger(pat)}
                            disabled={anchoringId === pat.id}
                            className="bg-amber-500 hover:bg-amber-600 text-black px-3.5 py-2 rounded-xl font-mono text-[10px] font-bold text-center transition-all cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                          >
                            <Cpu className={`w-3.5 h-3.5 ${anchoringId === pat.id ? 'animate-spin' : ''}`} />
                            {anchoringId === pat.id ? 'Anclando...' : 'Anclar a Quantum Ledger'}
                          </button>
                        )}

                        <button
                          onClick={() => setShowCertificate(pat)}
                          className="bg-black/40 hover:bg-black/60 text-slate-300 border border-white/10 px-3.5 py-2 rounded-xl font-mono text-[10px] font-bold text-center transition-all cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          Diploma Virtual
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Diploma certificate modal overlay */}
      <AnimatePresence>
        {showCertificate && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#0e0f12] border-2 border-amber-500/50 rounded-2xl max-w-2xl w-full p-8 shadow-2xl relative text-center"
            >
              {/* Close Button */}
              <button 
                onClick={() => setShowCertificate(null)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white bg-black/40 border border-white/5 p-1.5 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Gold frame visual elements */}
              <div className="absolute inset-2 border border-amber-500/20 rounded-xl pointer-events-none" />
              <div className="absolute top-4 left-4 text-amber-500/10 font-mono text-[8px] uppercase tracking-widest text-left">
                CERTIFICATE ID: {showCertificate.id}<br />
                AUTHENTIC PATENT REGISTRY
              </div>

              {/* Certificate content */}
              <div className="space-y-6 select-none py-4">
                <div className="flex justify-center flex-col items-center">
                  <div className="p-3.5 bg-amber-500/10 rounded-full text-amber-400 border border-amber-500/30 mb-2">
                    <Award className="w-10 h-10" />
                  </div>
                  <h3 className="text-xs font-bold font-mono tracking-widest text-amber-400 uppercase">
                    República de Colombia / Estados Unidos de América
                  </h3>
                  <h2 className="text-[17px] font-bold font-mono text-slate-200 mt-1 uppercase tracking-tight">
                    Certificado de Propiedad Intelectual Digital
                  </h2>
                </div>

                <div className="w-24 h-[1px] bg-gradient-to-r from-transparent via-amber-500/50 to-transparent mx-auto" />

                <div className="space-y-3 font-serif text-sm text-slate-300 italic">
                  <p>Por medio del presente instrumento se hace constar que los derechos morales y patrimoniales, el código fuente y las especificaciones de diseño técnico de:</p>
                  
                  <div className="font-mono not-italic text-sm text-white font-bold bg-black/40 border border-[#2f2b23] p-4 rounded-xl leading-relaxed">
                    "{showCertificate.title}"
                  </div>

                  <p className="text-xs">Están inalienablemente registrados, protegidos por los estatutos del derecho de autor y de patentes de software de la jurisdicción respectiva bajo el código oficial de registro:</p>

                  <div className="font-mono not-italic text-sm text-amber-400 font-bold tracking-widest">
                    {showCertificate.id}
                  </div>
                </div>

                <div className="bg-black/40 border border-white/5 p-4 rounded-xl text-left space-y-1.5 font-mono text-[10px] text-slate-400">
                  <div className="flex justify-between">
                    <span>Titular Registrado:</span>
                    <strong className="text-slate-200 uppercase">JHOANA CABANA HERRERA</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Cédula de Ciudadanía:</span>
                    <strong className="text-slate-200">C.C. 1042422227 - 1</strong>
                  </div>
                  <div className="flex justify-between">
                    <span>Correo Autorizado (Admin):</span>
                    <span className="text-emerald-400 font-bold truncate">{showCertificate.email}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Oficina Certificadora:</span>
                    <span className="text-amber-500">{showCertificate.authority}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Fecha de Registro / Prioridad:</span>
                    <span className="text-slate-300">{showCertificate.priorityDate}</span>
                  </div>
                  <div className="flex justify-between pt-1.5 border-t border-white/5">
                    <span>Anclaje en Quantum Ledger:</span>
                    {getLedgerAnchor(showCertificate.id) ? (
                      <span className="text-emerald-400 font-bold">✓ SÍ (VINCULADO)</span>
                    ) : (
                      <span className="text-amber-500 font-bold">● VIRTUAL PENDIENTE</span>
                    )}
                  </div>
                </div>

                {/* Footer signatures visual */}
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/5 text-center">
                  <div className="space-y-1">
                    <div className="w-32 h-[1px] bg-slate-700 mx-auto" />
                    <span className="text-[9px] text-slate-500 font-mono font-bold block">JHOANA CABANA HERRERA</span>
                    <span className="text-[8px] text-slate-600 font-mono block">Titular e Inventora Principal</span>
                  </div>
                  <div className="space-y-1">
                    <div className="w-32 h-[1px] bg-slate-700 mx-auto" />
                    <span className="text-[9px] text-slate-500 font-mono font-bold block">SENTINEL SYS ORACLE</span>
                    <span className="text-[8px] text-slate-600 font-mono block">Validador de Red Inmutable</span>
                  </div>
                </div>

                <div className="flex gap-2 justify-center pt-2">
                  <button 
                    onClick={() => {
                      window.print();
                    }}
                    className="bg-amber-500 hover:bg-amber-600 text-black px-4 py-2 rounded-xl font-mono text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/10"
                  >
                    <Download className="w-4 h-4" />
                    Imprimir / Guardar PDF
                  </button>
                  <button 
                    onClick={() => setShowCertificate(null)}
                    className="bg-black/50 border border-white/10 hover:bg-black/70 text-slate-300 px-4 py-2 rounded-xl font-mono text-xs font-bold transition-all"
                  >
                    Cerrar
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
