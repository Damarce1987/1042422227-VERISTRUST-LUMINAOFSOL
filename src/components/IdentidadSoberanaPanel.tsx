import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  ShieldAlert, 
  Search, 
  FileText, 
  UserCheck, 
  Trash2, 
  AlertTriangle, 
  CheckCircle2, 
  Lock, 
  Unlock, 
  Eye, 
  EyeOff, 
  Send, 
  Download, 
  RefreshCw, 
  Fingerprint, 
  Globe, 
  Server, 
  Scale, 
  Sliders, 
  Activity, 
  Zap, 
  FileSpreadsheet, 
  Info, 
  Clock, 
  Database, 
  Sparkles,
  ExternalLink,
  ChevronRight,
  Upload,
  Layers,
  Key
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  PieChart, 
  Pie, 
  Cell, 
  BarChart, 
  Bar 
} from 'recharts';

// --- Interfaces ---
interface BreachItem {
  id: string;
  source: string;
  category: 'Data Broker' | 'Social Media' | 'Financial' | 'E-Commerce' | 'Public Records';
  breachDate: string;
  compromisedData: string[];
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  arcoStatus: 'NO_INICIADO' | 'SOLICITADO' | 'EN_PROCESO' | 'ELIMINADO';
}

interface ArcoRequest {
  id: string;
  entityName: string;
  type: 'Acceso' | 'Rectificación' | 'Cancelación' | 'Oposición';
  dateSubmitted: string;
  legalBasis: string;
  status: 'PENDIENTE' | 'EN_TRAMITE' | 'RESUELTO_EXITOSO' | 'RECHAZADO';
  radicadoId: string;
}

interface ExifMetadata {
  fileName: string;
  fileSize: string;
  cameraModel?: string;
  gpsCoords?: string;
  authorName?: string;
  creationDate?: string;
  sanitized: boolean;
}

export const IdentidadSoberanaPanel: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'scan' | 'arco' | 'legal' | 'reputation' | 'cleaning'>('scan');
  
  // Search Scan state
  const [searchQuery, setSearchQuery] = useState('jhoanacabana16@gmail.com');
  const [documentId, setDocumentId] = useState('1042422227');
  const [isScanning, setIsScanning] = useState(false);
  const [scanCompleted, setScanCompleted] = useState(true);
  
  // Simulated Breaches list
  const [breaches, setBreaches] = useState<BreachItem[]>([
    {
      id: 'BRC-101',
      source: 'Global Broker Aggregator Corp',
      category: 'Data Broker',
      breachDate: '2025-11-14',
      compromisedData: ['Email', 'Teléfono', 'Dirección Residencial', 'Historial de Compras'],
      severity: 'CRITICAL',
      arcoStatus: 'NO_INICIADO',
    },
    {
      id: 'BRC-102',
      source: 'Central Credit Bureau Mirror',
      category: 'Financial',
      breachDate: '2025-08-02',
      compromisedData: ['Cédula (1042422227)', 'Scoring de Crédito', 'Contactos'],
      severity: 'HIGH',
      arcoStatus: 'SOLICITADO',
    },
    {
      id: 'BRC-103',
      source: 'Retail Market Network',
      category: 'E-Commerce',
      breachDate: '2024-03-20',
      compromisedData: ['Email', 'Hash Contraseña'],
      severity: 'MEDIUM',
      arcoStatus: 'ELIMINADO',
    },
    {
      id: 'BRC-104',
      source: 'Public Telecom Registry',
      category: 'Public Records',
      breachDate: '2023-12-05',
      compromisedData: ['Número Celular', 'Ubicación GPS Aproximada'],
      severity: 'LOW',
      arcoStatus: 'EN_PROCESO',
    }
  ]);

  // ARCO requests list
  const [arcoRequests, setArcoRequests] = useState<ArcoRequest[]>([
    {
      id: 'ARCO-2026-881',
      entityName: 'Global Broker Aggregator Corp',
      type: 'Cancelación',
      dateSubmitted: '2026-07-28',
      legalBasis: 'Ley 1581 de 2012 Art. 15 / RGPD Art. 17',
      status: 'EN_TRAMITE',
      radicadoId: 'RAD-SIC-2026-004921'
    },
    {
      id: 'ARCO-2026-742',
      entityName: 'Retail Market Network',
      type: 'Cancelación',
      dateSubmitted: '2026-06-12',
      legalBasis: 'Ley 1581 de 2012 Art. 8',
      status: 'RESUELTO_EXITOSO',
      radicadoId: 'RAD-SIC-2026-001289'
    }
  ]);

  // ARCO Form Generator State
  const [arcoTarget, setArcoTarget] = useState('Global Broker Aggregator Corp');
  const [arcoType, setArcoType] = useState<'Acceso' | 'Rectificación' | 'Cancelación' | 'Oposición'>('Cancelación');
  const [applicantName, setApplicantName] = useState('Jhoana Cabana Herrera');
  const [applicantDoc, setApplicantDoc] = useState('1.042.422.227');
  const [applicantEmail, setApplicantEmail] = useState('jhoanacabana16@gmail.com');
  const [generatedLetter, setGeneratedLetter] = useState('');

  // Legal Complaint State (SIC / AEPD)
  const [complaintAuthority, setComplaintAuthority] = useState<'SIC' | 'AEPD'>('SIC');
  const [violatingEntity, setViolatingEntity] = useState('Global Broker Aggregator Corp');
  const [infringementDetails, setInfringementDetails] = useState('Omisión en respuesta a solicitud de cancelación de datos personales dentro del término legal de 15 días hábiles.');
  const [complaintNotice, setComplaintNotice] = useState('');

  // Metadata cleaning simulator
  const [uploadedFile, setUploadedFile] = useState<ExifMetadata | null>({
    fileName: 'documento_identidad_escaneado.pdf',
    fileSize: '3.4 MB',
    cameraModel: 'iPhone 15 Pro Max',
    gpsCoords: '10.9685° N, 74.7813° W (Barranquilla, Colombia)',
    authorName: 'Jhoana Cabana',
    creationDate: '2026-05-10 14:22:01',
    sanitized: false
  });
  const [isCleaning, setIsCleaning] = useState(false);

  // Auto-generate ARCO Letter Preview
  useEffect(() => {
    const letter = `A: ${arcoTarget.toUpperCase()}
DE: ${applicantName.toUpperCase()} (C.C. ${applicantDoc})
CORREO DE NOTIFICACIÓN: ${applicantEmail}
FECHA: ${new Date().toLocaleDateString('es-CO')}

ASUNTO: EJERCICIO DEL DERECHO DE ${arcoType.toUpperCase()} DE DATOS PERSONALES (LEY 1581 DE 2012 / RGPD ART. 17)

Respetados Señores,

Por medio de la presente, actuando en nombre propio y en pleno ejercicio de mis derechos constitucionales a la Protección de Datos Personales (Habeas Data), regulados bajo la Ley 1581 de 2012, Decreto 1377 de 2013 en Colombia y el RGPD:

SOLICITO DE MANERA EXPRESA E INCONDICIONAL:
La ${arcoType.toLowerCase()} inmediata de todos los registros, perfiles, hábitos de consumo, datos de localización e identificadores asociados a mi persona con correo ${applicantEmail} y documento N° ${applicantDoc} contenidos en sus bases de datos y compartidos con terceros brokers.

Exijo que en el término de diez (10) días hábiles contados a partir de la recepción de esta comunicación, me sea confirmada la supresión total y certificación de no difusión de mi información.

En caso de silencio o respuesta insatisfactoria, procederé a formular la correspondiente queja formal ante la Superintendencia de Industria y Comercio (SIC - Delegatura para la Protección de Datos Personales) con aplicación de sanciones administrativas.

Atentamente,

${applicantName}
C.C. ${applicantDoc}`;
    setGeneratedLetter(letter);
  }, [arcoTarget, arcoType, applicantName, applicantDoc, applicantEmail]);

  // Auto-generate Legal Complaint Notice
  useEffect(() => {
    const notice = `SEÑORES:
${complaintAuthority === 'SIC' ? 'SUPERINTENDENCIA DE INDUSTRIA Y COMERCIO (SIC)\nDELEGATURA PARA LA PROTECCIÓN DE DATOS PERSONALES - COLOMBIA' : 'AGENCIA ESPAÑOLA DE PROTECCIÓN DE DATOS (AEPD) - ESPAÑA/UE'}

RECLAMANTE: ${applicantName} (C.C. ${applicantDoc})
ENTIDAD DENUNCIADA: ${violatingEntity}
MOTIVO: Incumplimiento reiterado de la normativa de Habeas Data y Derecho al Olvido Digital.

HECHOS SUCINTOS:
1. El ciudadano denunciante presentó solicitud formal de derechos ARCO ante la entidad ${violatingEntity}.
2. ${infringementDetails}
3. Dicha conducta vulnera flagrantemente el Artículo 15 de la Constitución Política y el Artículo 15 de la Ley 1581 de 2012.

PETICIONES:
1. Iniciar procedimiento sancionatorio administrativo contra ${violatingEntity}.
2. Ordenar el bloqueo preventivo y eliminación definitiva de las bases de datos no autorizadas.
3. Imponer las multas coercitivas previstas en la Ley.

ANEXOS: Copia de la solicitud ARCO no atendida y log inmutable de verificación.`;
    setComplaintNotice(notice);
  }, [complaintAuthority, violatingEntity, infringementDetails, applicantName, applicantDoc]);

  // Handle Scan Start
  const triggerScan = () => {
    setIsScanning(true);
    setScanCompleted(false);
    setTimeout(() => {
      setIsScanning(false);
      setScanCompleted(true);
    }, 1800);
  };

  // Submit ARCO Request
  const handleRegisterArco = () => {
    const newReq: ArcoRequest = {
      id: `ARCO-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      entityName: arcoTarget,
      type: arcoType,
      dateSubmitted: new Date().toISOString().split('T')[0],
      legalBasis: 'Ley 1581 de 2012 / RGPD',
      status: 'EN_TRAMITE',
      radicadoId: `RAD-SIC-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`
    };
    setArcoRequests([newReq, ...arcoRequests]);
    // update status in breach list
    setBreaches(breaches.map(b => b.source.toLowerCase().includes(arcoTarget.toLowerCase()) ? { ...b, arcoStatus: 'EN_PROCESO' } : b));
  };

  // Sanitize Metadata File
  const handleSanitizeMetadata = () => {
    if (!uploadedFile) return;
    setIsCleaning(true);
    setTimeout(() => {
      setUploadedFile({
        ...uploadedFile,
        cameraModel: undefined,
        gpsCoords: undefined,
        authorName: undefined,
        creationDate: new Date().toISOString(),
        sanitized: true
      });
      setIsCleaning(false);
    }, 1200);
  };

  // Stats calculation
  const totalBreaches = breaches.length;
  const resolvedBreaches = breaches.filter(b => b.arcoStatus === 'ELIMINADO').length;
  const inProgressBreaches = breaches.filter(b => b.arcoStatus === 'EN_PROCESO' || b.arcoStatus === 'SOLICITADO').length;
  const exposureScore = Math.max(10, 100 - (totalBreaches * 20 - resolvedBreaches * 15));

  // Chart data
  const exposureChartData = [
    { month: 'Ene', exposure: 85, removed: 10 },
    { month: 'Feb', exposure: 78, removed: 22 },
    { month: 'Mar', exposure: 62, removed: 40 },
    { month: 'Abr', exposure: 50, removed: 55 },
    { month: 'May', exposure: 35, removed: 72 },
    { month: 'Jun', exposure: exposureScore, removed: 88 },
  ];

  const categoryDistribution = [
    { name: 'Data Brokers', value: 45, color: '#f43f5e' },
    { name: 'Financial', value: 25, color: '#f59e0b' },
    { name: 'E-Commerce', value: 15, color: '#3b82f6' },
    { name: 'Public Records', value: 15, color: '#10b981' },
  ];

  return (
    <div className="space-y-8 text-left max-w-7xl mx-auto px-4 py-6 bg-[#07080A] text-gray-200 font-sans min-h-screen">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-white/10">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl shadow-[0_0_15px_rgba(16,185,129,0.15)]">
              <ShieldCheck className="w-7 h-7 text-emerald-400" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-white tracking-tight">Proyecto Identidad Soberana (PIS)</h1>
              <p className="text-gray-400 text-xs font-mono">Plataforma Legal & Tecnológica de Recuperación de Datos y Ejercicio de Derechos ARCO</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="bg-[#0D0E12] border border-white/10 px-4 py-2.5 rounded-xl flex items-center gap-3">
            <Fingerprint className="w-5 h-5 text-emerald-400" />
            <div>
              <div className="text-[10px] text-gray-400 uppercase font-mono font-bold">Nivel de Protección</div>
              <div className="text-sm font-bold text-emerald-400 font-mono">
                {exposureScore < 40 ? 'Soberanía Alta' : exposureScore < 70 ? 'Moderado' : 'Exposición Crítica'} ({exposureScore}/100)
              </div>
            </div>
          </div>

          <div className="bg-emerald-500/10 border border-emerald-500/20 px-4 py-2.5 rounded-xl flex items-center gap-2">
            <Scale className="w-5 h-5 text-emerald-400" />
            <span className="text-xs font-bold text-emerald-300 font-mono">Ley 1581 / RGPD Verified</span>
          </div>
        </div>
      </div>

      {/* Main Tab Navigation */}
      <div className="bg-[#0D0E12] border border-white/10 rounded-2xl p-1.5 flex flex-wrap gap-2 shadow-xl">
        {[
          { id: 'scan', label: '1. Escáner de Brechas', icon: Search },
          { id: 'arco', label: '2. Automatización ARCO', icon: FileText },
          { id: 'legal', label: '3. Quejas SIC / AEPD', icon: Scale },
          { id: 'reputation', label: '4. Dashboard de Reputación', icon: Activity },
          { id: 'cleaning', label: '5. Limpieza de Metadatos', icon: Trash2 },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
              activeTab === tab.id
                ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: SCANNER DE HUELLA DIGITAL & HAVE I BEEN PWNED */}
      {activeTab === 'scan' && (
        <div className="space-y-6">
          <div className="bg-[#0D0E12] border border-white/10 rounded-2xl p-6 shadow-2xl space-y-6">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-4">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Search className="w-5 h-5 text-emerald-400" />
                  Escáner de Exposición Digital & Data Brokers
                </h2>
                <p className="text-gray-400 text-xs mt-1">
                  Analiza la presencia no autorizada de tu correo, documento de identidad o número telefónico en repositorios de fuga y agregadores de datos.
                </p>
              </div>
              <button
                onClick={triggerScan}
                disabled={isScanning}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 disabled:bg-gray-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 transition-all shadow-lg shadow-emerald-600/20"
              >
                <RefreshCw className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
                {isScanning ? 'Rastreando Red...' : 'Iniciar Escáner Profundo'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-mono text-gray-400 uppercase mb-1 font-bold">
                  Correo Electrónico a Auditar
                </label>
                <div className="relative">
                  <input
                    type="email"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-sm font-mono text-white focus:border-emerald-500 focus:outline-none"
                    placeholder="ejemplo@correo.com"
                  />
                  <Globe className="w-4 h-4 text-gray-500 absolute right-3 top-3" />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-gray-400 uppercase mb-1 font-bold">
                  Cédula / NIT del Titular
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={documentId}
                    onChange={(e) => setDocumentId(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-sm font-mono text-white focus:border-emerald-500 focus:outline-none"
                    placeholder="1042422227"
                  />
                  <Key className="w-4 h-4 text-gray-500 absolute right-3 top-3" />
                </div>
              </div>
            </div>

            {/* Scanning Progress indicator */}
            {isScanning && (
              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl space-y-2">
                <div className="flex justify-between text-xs font-mono text-emerald-300">
                  <span>Consultando nodos de fuga y HaveIBeenPwned API...</span>
                  <span className="animate-pulse">PROCESANDO</span>
                </div>
                <div className="w-full h-2 bg-black rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 animate-pulse w-3/4" />
                </div>
              </div>
            )}

            {/* Results Grid */}
            {scanCompleted && (
              <div className="space-y-4 pt-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                    Registros Detectados en Brechas & Data Brokers ({breaches.length})
                  </h3>
                  <span className="text-xs text-rose-400 font-mono font-bold bg-rose-500/10 px-2.5 py-1 rounded-md border border-rose-500/20">
                    4 Fugas Confirmadas
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {breaches.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 bg-black/40 border border-white/10 rounded-xl hover:border-emerald-500/40 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-white">{item.source}</span>
                          <span className="px-2 py-0.5 text-[10px] font-mono rounded bg-white/10 text-gray-300">
                            {item.category}
                          </span>
                          <span
                            className={`px-2 py-0.5 text-[10px] font-mono rounded font-bold ${
                              item.severity === 'CRITICAL'
                                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                                : item.severity === 'HIGH'
                                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                                : 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                            }`}
                          >
                            {item.severity}
                          </span>
                        </div>
                        <div className="text-xs text-gray-400">
                          Fecha de Exposición: <span className="font-mono text-gray-300">{item.breachDate}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5 pt-1">
                          {item.compromisedData.map((d, idx) => (
                            <span key={idx} className="px-2 py-0.5 text-[10px] font-mono bg-red-950/40 text-red-300 border border-red-800/30 rounded">
                              ⚠️ {d}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center gap-3 self-end md:self-center">
                        <span className={`text-xs font-mono px-2.5 py-1 rounded-lg border font-bold ${
                          item.arcoStatus === 'ELIMINADO'
                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                            : item.arcoStatus === 'EN_PROCESO' || item.arcoStatus === 'SOLICITADO'
                            ? 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                            : 'bg-rose-500/10 border-rose-500/30 text-rose-400'
                        }`}>
                          {item.arcoStatus}
                        </span>
                        
                        {item.arcoStatus !== 'ELIMINADO' && (
                          <button
                            onClick={() => {
                              setArcoTarget(item.source);
                              setActiveTab('arco');
                            }}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-lg flex items-center gap-1.5 transition-all"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            Generar ARCO
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: AUTOMATIZACIÓN DE DERECHOS ARCO */}
      {activeTab === 'arco' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Generator Form */}
          <div className="lg:col-span-5 bg-[#0D0E12] border border-white/10 rounded-2xl p-6 shadow-2xl space-y-4">
            <h2 className="text-lg font-bold text-white flex items-center gap-2 border-b border-white/5 pb-3">
              <FileText className="w-5 h-5 text-emerald-400" />
              Generador de Petición ARCO
            </h2>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono text-gray-400 uppercase mb-1 font-bold">
                  Entidad / Data Broker Destinatario
                </label>
                <input
                  type="text"
                  value={arcoTarget}
                  onChange={(e) => setArcoTarget(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-gray-400 uppercase mb-1 font-bold">
                  Tipo de Derecho a Ejercer
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {(['Acceso', 'Rectificación', 'Cancelación', 'Oposición'] as const).map((t) => (
                    <button
                      key={t}
                      onClick={() => setArcoType(t)}
                      className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
                        arcoType === t
                          ? 'bg-emerald-600 border-emerald-500 text-white shadow-md'
                          : 'bg-black/40 border-white/10 text-gray-400 hover:text-white'
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono text-gray-400 uppercase mb-1 font-bold">
                  Nombre Completo del Titular
                </label>
                <input
                  type="text"
                  value={applicantName}
                  onChange={(e) => setApplicantName(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-gray-400 uppercase mb-1 font-bold">
                  Documento de Identidad (CC/NIT)
                </label>
                <input
                  type="text"
                  value={applicantDoc}
                  onChange={(e) => setApplicantDoc(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-gray-400 uppercase mb-1 font-bold">
                  Correo Electrónico de Notificación
                </label>
                <input
                  type="email"
                  value={applicantEmail}
                  onChange={(e) => setApplicantEmail(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex gap-2">
                <button
                  onClick={handleRegisterArco}
                  className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-600/20"
                >
                  <Send className="w-4 h-4" />
                  Radicar Petición ARCO
                </button>
              </div>
            </div>
          </div>

          {/* Letter Preview */}
          <div className="lg:col-span-7 bg-[#0D0E12] border border-white/10 rounded-2xl p-6 shadow-2xl space-y-4 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <h3 className="text-sm font-bold text-white uppercase font-mono flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  Vista Previa de la Carta Jurídica
                </h3>
                <button
                  onClick={() => navigator.clipboard.writeText(generatedLetter)}
                  className="px-3 py-1 bg-white/10 hover:bg-white/20 text-xs text-white rounded-lg font-mono transition-all"
                >
                  Copiar Texto
                </button>
              </div>

              <textarea
                value={generatedLetter}
                readOnly
                className="w-full h-80 bg-black/80 border border-white/10 rounded-xl p-4 text-xs font-mono text-emerald-300 leading-relaxed resize-none focus:outline-none"
              />
            </div>

            {/* Active Submissions */}
            <div className="border-t border-white/10 pt-4 space-y-3">
              <h4 className="text-xs font-bold text-white uppercase font-mono">
                Peticiones Radicadas Activas ({arcoRequests.length})
              </h4>
              <div className="space-y-2">
                {arcoRequests.map((req) => (
                  <div key={req.id} className="p-3 bg-black/50 border border-white/5 rounded-xl flex justify-between items-center text-xs font-mono">
                    <div>
                      <div className="text-white font-bold">{req.entityName} ({req.type})</div>
                      <div className="text-gray-400 text-[10px]">Radicado: <span className="text-emerald-400">{req.radicadoId}</span> • {req.dateSubmitted}</div>
                    </div>
                    <span className={`px-2 py-0.5 text-[10px] rounded font-bold ${
                      req.status === 'RESUELTO_EXITOSO' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
                    }`}>
                      {req.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: NOTIFICACIONES LEGALES & QUEJAS (SIC / AEPD) */}
      {activeTab === 'legal' && (
        <div className="bg-[#0D0E12] border border-white/10 rounded-2xl p-6 shadow-2xl space-y-6">
          <div className="border-b border-white/5 pb-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Scale className="w-5 h-5 text-emerald-400" />
                Generador de Quejas ante Entidades de Control (SIC / AEPD)
              </h2>
              <p className="text-gray-400 text-xs mt-1">
                Generación automatizada de memoriales de denuncia administrativa por falta de atención a solicitudes ARCO bajo la Ley 1581 (Colombia) o RGPD (Unión Europea).
              </p>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setComplaintAuthority('SIC')}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                  complaintAuthority === 'SIC'
                    ? 'bg-emerald-600 border-emerald-500 text-white'
                    : 'bg-black/40 border-white/10 text-gray-400'
                }`}
              >
                SIC (Colombia - Ley 1581)
              </button>
              <button
                onClick={() => setComplaintAuthority('AEPD')}
                className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
                  complaintAuthority === 'AEPD'
                    ? 'bg-blue-600 border-blue-500 text-white'
                    : 'bg-black/40 border-white/10 text-gray-400'
                }`}
              >
                AEPD (Europa - RGPD)
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-[11px] font-mono text-gray-400 uppercase mb-1 font-bold">
                  Entidad Infractora
                </label>
                <input
                  type="text"
                  value={violatingEntity}
                  onChange={(e) => setViolatingEntity(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-gray-400 uppercase mb-1 font-bold">
                  Detalle del Incumplimiento
                </label>
                <textarea
                  value={infringementDetails}
                  onChange={(e) => setInfringementDetails(e.target.value)}
                  className="w-full h-28 bg-black/60 border border-white/10 rounded-xl p-3 text-xs font-mono text-white focus:border-emerald-500 focus:outline-none resize-none"
                />
              </div>

              <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-300">
                  <AlertTriangle className="w-4 h-4" />
                  Sanciones Aplicables a la Entidad
                </div>
                <p className="text-[11px] text-gray-300 font-mono leading-relaxed">
                  Bajo el Art. 23 de la Ley 1581, la SIC puede imponer multas de hasta 2.000 SMMLV e iniciar el cierre definitivo de bases de datos que trafiquen con información no autorizada.
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-[11px] font-mono text-gray-400 uppercase font-bold">
                Memorial Formal de Queja Generado
              </label>
              <textarea
                value={complaintNotice}
                readOnly
                className="w-full h-72 bg-black/80 border border-white/10 rounded-xl p-4 text-xs font-mono text-amber-200 leading-relaxed resize-none focus:outline-none"
              />
              <div className="flex justify-end gap-2 pt-2">
                <button
                  onClick={() => alert(`Sello de radicación inmutable generado exitosamente. Hash legal anclado.`)}
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-2 transition-all shadow-lg"
                >
                  <Send className="w-4 h-4" />
                  Simular Radicación ante {complaintAuthority}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: DASHBOARD DE REPUTACIÓN Y MONITOREO */}
      {activeTab === 'reputation' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-[#0D0E12] border border-white/10 rounded-2xl space-y-2">
              <span className="text-[11px] font-mono text-gray-400 uppercase font-bold">Índice de Exposición Global</span>
              <div className="text-3xl font-extrabold text-emerald-400 font-mono">{exposureScore} / 100</div>
              <p className="text-xs text-gray-400">Riesgo reducido en 35% en los últimos 30 días</p>
            </div>

            <div className="p-6 bg-[#0D0E12] border border-white/10 rounded-2xl space-y-2">
              <span className="text-[11px] font-mono text-gray-400 uppercase font-bold">Registros Eliminados</span>
              <div className="text-3xl font-extrabold text-blue-400 font-mono">14 Brokers</div>
              <p className="text-xs text-gray-400">Derecho al Olvido ejercido exitosamente</p>
            </div>

            <div className="p-6 bg-[#0D0E12] border border-white/10 rounded-2xl space-y-2">
              <span className="text-[11px] font-mono text-gray-400 uppercase font-bold">Monitoreo Antisuplantación</span>
              <div className="text-3xl font-extrabold text-white font-mono flex items-center gap-2">
                <CheckCircle2 className="w-7 h-7 text-emerald-400" />
                PROTEGIDO
              </div>
              <p className="text-xs text-gray-400">Sin alertas de usurpación activas</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8 bg-[#0D0E12] border border-white/10 rounded-2xl p-6 shadow-2xl space-y-4">
              <h3 className="text-sm font-bold text-white uppercase font-mono">
                Evolución Temporal de Limpieza de Rastros
              </h3>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={exposureChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
                    <XAxis dataKey="month" stroke="#6b7280" fontSize={11} />
                    <YAxis stroke="#6b7280" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#0D0E12', border: '1px solid #ffffff20', borderRadius: '12px', fontSize: '11px' }} />
                    <Area type="monotone" dataKey="exposure" name="Exposición %" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.2} />
                    <Area type="monotone" dataKey="removed" name="Datos Eliminados %" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-4 bg-[#0D0E12] border border-white/10 rounded-2xl p-6 shadow-2xl space-y-4">
              <h3 className="text-sm font-bold text-white uppercase font-mono">
                Distribución por Categoría de Broker
              </h3>
              <div className="h-64 w-full flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryDistribution}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {categoryDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#0D0E12', border: '1px solid #ffffff20', borderRadius: '12px', fontSize: '11px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: LIMPIEZA DE METADATOS & EXIF */}
      {activeTab === 'cleaning' && (
        <div className="bg-[#0D0E12] border border-white/10 rounded-2xl p-6 shadow-2xl space-y-6">
          <div className="border-b border-white/5 pb-4">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Trash2 className="w-5 h-5 text-emerald-400" />
              Depurador de Metadatos EXIF / GPS & Alias de Privacidad
            </h2>
            <p className="text-gray-400 text-xs mt-1">
              Remueve ubicaciones geográficas, modelo de cámara y firmas de autor en tus archivos PDF o imágenes antes de compartirlos públicamente.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-black/50 border border-white/10 rounded-2xl space-y-4 text-center">
              <Upload className="w-10 h-10 text-emerald-400 mx-auto" />
              <div>
                <h4 className="text-sm font-bold text-white">Archivo Listo para Sanitización</h4>
                <p className="text-xs text-gray-400">{uploadedFile?.fileName} ({uploadedFile?.fileSize})</p>
              </div>

              <div className="text-left bg-black p-4 rounded-xl border border-white/5 space-y-2 font-mono text-xs">
                <div className="text-gray-400">Metadatos Detectados:</div>
                <div className="text-rose-300">📍 Coordenadas GPS: {uploadedFile?.gpsCoords || 'Ninguna'}</div>
                <div className="text-amber-300">📷 Dispositivo: {uploadedFile?.cameraModel || 'No registrado'}</div>
                <div className="text-blue-300">👤 Autor: {uploadedFile?.authorName || 'Anónimo'}</div>
              </div>

              <button
                onClick={handleSanitizeMetadata}
                disabled={isCleaning || uploadedFile?.sanitized}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-950 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg"
              >
                <RefreshCw className={`w-4 h-4 ${isCleaning ? 'animate-spin' : ''}`} />
                {uploadedFile?.sanitized ? 'Metadatos Sanitizados Exitosamente ✓' : 'Eliminar Metadatos Ocultos'}
              </button>
            </div>

            <div className="p-6 bg-black/50 border border-white/10 rounded-2xl space-y-4">
              <div className="flex items-center gap-2 text-sm font-bold text-white">
                <Lock className="w-4 h-4 text-emerald-400" />
                Generador de Alias de Correo Desechables
              </div>
              <p className="text-xs text-gray-400 leading-relaxed">
                Utiliza máscaras de correo dinámicas para registrarte en nuevos servicios sin exponer tu dirección real jhoanacabana16@gmail.com.
              </p>

              <div className="space-y-3 font-mono">
                <div className="p-3 bg-white/5 border border-white/10 rounded-xl flex justify-between items-center text-xs">
                  <span className="text-emerald-300">alias.pis.7812@soberana.id</span>
                  <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-[10px] rounded">ACTIVO</span>
                </div>
                <div className="p-3 bg-white/5 border border-white/10 rounded-xl flex justify-between items-center text-xs">
                  <span className="text-emerald-300">alias.pis.9904@soberana.id</span>
                  <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-300 text-[10px] rounded">ACTIVO</span>
                </div>
              </div>

              <button
                onClick={() => alert('Nuevo alias creado: alias.pis.' + Math.floor(1000 + Math.random() * 9000) + '@soberana.id')}
                className="w-full py-2.5 bg-white/10 hover:bg-white/20 text-white font-bold text-xs rounded-xl transition-all"
              >
                + Generar Nuevo Alias de Privacidad
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer Branding */}
      <div className="pt-8 border-t border-white/10 text-center space-y-2">
        <div className="text-xs text-gray-400 font-mono">
          PROYECTO IDENTIDAD SOBERANA (PIS) • CUMPLIMIENTO LEY 1581 DE 2012 Y DECRETO 1377 / RGPD
        </div>
        <p className="text-[10px] text-gray-600 font-mono">
          NODO COLOMBIA (BARRANQUILLA, ATLÁNTICO) - BARRERA DE PRIVACIDAD SOBERANA Y REPUTACIÓN DIGITAL © 2026
        </p>
      </div>

    </div>
  );
};

export default IdentidadSoberanaPanel;
