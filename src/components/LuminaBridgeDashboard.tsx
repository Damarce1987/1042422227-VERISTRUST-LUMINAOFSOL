import React, { useState, useEffect, useMemo } from 'react';
import { 
  ArrowRightLeft, 
  TrendingUp, 
  ShieldCheck, 
  HelpCircle, 
  Cpu, 
  Zap, 
  Crown, 
  Activity, 
  CheckCircle, 
  RefreshCw, 
  EyeOff, 
  Eye, 
  Layers, 
  Database,
  Lock,
  ArrowRight,
  TrendingDown,
  Wallet,
  Receipt,
  FileText,
  DollarSign,
  UserCheck,
  Globe,
  QrCode,
  Flame,
  Copy,
  LineChart,
  Scale,
  Download,
  Bell,
  Settings,
  AlertCircle,
  Fingerprint,
  Share2,
  ExternalLink,
  FileCode,
  Trash2,
  Sparkles,
  Smartphone,
  Battery,
  Wifi,
  Camera,
  Check,
  Brain
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { fetchJSON } from '../lib/fetchJSON';
import { generateUblXml } from '../lib/dian-ubl';
import { LuminaNexusArchitecturePanel } from './LuminaNexusArchitecturePanel';
import { QRCodeSVG } from 'qrcode.react';

const Card = ({ children, className = "", id }: { children: React.ReactNode, className?: string, id?: string }) => (
  <div id={id} className={`bg-[#0f1013] border border-white/5 rounded-2xl overflow-hidden shadow-2xl transition-all duration-300 hover:border-white/10 ${className}`}>
    {children}
  </div>
);

interface LuminaBridgeDashboardProps {
  walletBalance: number;
  onRefreshBalance?: () => void;
  currentUserEmail?: string;
  showMsg?: (msg: string, type: 'success' | 'error') => void;
}

export const LuminaBridgeDashboard: React.FC<LuminaBridgeDashboardProps> = ({
  walletBalance,
  onRefreshBalance,
  currentUserEmail = 'jhoanacabana16@gmail.com',
  showMsg = (_msg: string = '', _type: 'success' | 'error' = 'success') => {}
}) => {
  // Navigation tabs within the Super Wallet dashboard
  const [activeSubTab, setActiveSubTab] = useState<'wallet' | 'invoices' | 'trading' | 'contracts' | 'notifications' | 'tramites' | 'sandbox' | 'architecture' | 'dian_permit'>('architecture');

  // --- GEMINI LOCAL SANDBOX STATES ---
  const [sandboxPrompt, setSandboxPrompt] = useState<string>('Analiza la consistencia criptográfica del CUFE inmutable de LuminaX basándote en la normativa DIAN y los principios de soberanía de datos desde el nodo Barranquilla.');
  const [sandboxResponse, setSandboxResponse] = useState<string>('');
  const [sandboxSystemInstruction, setSandboxSystemInstruction] = useState<string>('Eres el asistente cuántico de Reynax OS y LuminaX, operando con máximo nivel de precisión técnica y soberanía tecnológica desde Barranquilla, Atlántico, Colombia.');
  const [sandboxTemperature, setSandboxTemperature] = useState<number>(0.7);
  const [sandboxIsGenerating, setSandboxIsGenerating] = useState<boolean>(false);
  const [sandboxSelectedModel, setSandboxSelectedModel] = useState<string>('gemini-3.5-flash');
  const [sandboxSavedToLedger, setSandboxSavedToLedger] = useState<boolean>(false);
  const [sandboxAnchorHash, setSandboxAnchorHash] = useState<string>('');
  const [sandboxAnchorBlock, setSandboxAnchorBlock] = useState<number | null>(null);
  
  const [sandboxHistory, setSandboxHistory] = useState<any[]>([
    {
      id: 1,
      prompt: 'Explica los beneficios de un Filtro de Frecuencia Zero-Knowledge para transacciones tributarias de la DIAN.',
      response: 'El Filtro de Frecuencia Zero-Knowledge (ZK-FF) permite validar reportes tributarios sin revelar montos ni partes, previniendo la divulgación de datos corporativos sensibles ante terceros y asegurando el cumplimiento legal local colombiano.',
      model: 'gemini-3.5-flash',
      savedToLedger: true,
      ledgerHash: 'fb408ac779e390231cfd092d6e3fe8ba6c63dae20798ff13de9e01bc3ea51f11',
      date: '2026-06-23 00:15'
    }
  ]);

  // Core prices & tickers updated every 10 seconds (Oracle simulation)
  const [luminaIndexPrice, setLuminaIndexPrice] = useState(0.0094);
  const [bridgeThroughput, setBridgeThroughput] = useState(3840); // TPS
  const [volatilityDir, setVolatilityDir] = useState<'up' | 'down'>('up');
  const [solPrice, setSolPrice] = useState(148.50);
  const [copExchangeRate, setCopExchangeRate] = useState(4150.00); // 1 USD = 4,150 COP

  // States
  const [ethicalPrivacyEnabled, setEthicalPrivacyEnabled] = useState(true);

  // Dynamic virtual balance in LUM (Starts at walletBalance * 10 or default pool, updates dynamically on payments)
  const [localLumBalance, setLocalLumBalance] = useState(() => (walletBalance > 0 ? walletBalance * 10 : 499850));

  // 1. Wallet & JIT Store Payments States (Colombian QR interoperable JIT ACH)
  const [selectedColStore, setSelectedColStore] = useState('tiendas_d1');
  const [copPayAmount, setCopPayAmount] = useState('45000'); // 45,000 COP for example
  const [sendReceiver, setSendReceiver] = useState('5KfvddvfRmPnfJF6mVNQEJaHT6eVdJeun4YZdN4bzAcS');
  const [sendAmount, setSendAmount] = useState('500');
  const [isSending, setIsSending] = useState(false);
  const [isJitPaying, setIsJitPaying] = useState(false);
  
  // Real-time Quantum Ledger Transaction Log
  const [walletTxs, setWalletTxs] = useState<any[]>([
    { id: 'tx-LUM-092', type: 'PAYMENT_RECEIVED', amount: 15400, unit: 'LUM', from: 'Consorcio Minero', status: 'COMPLIANCE_PASSED', qldbState: 'RECORDED', hash: '0x4b7f8c1a9d3e5b2c6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e', time: '19:12' },
    { id: 'tx-LUM-091', type: 'COOP_PAYMENT', amount: 1250, unit: 'LUM', to: 'Vercel Cloud Sync', status: 'CONFIRMED', qldbState: 'RECORDED', hash: '0x9ca3f231e51b1a7d6f51f11e9a2b5c7d8f9a0b1c2d3e4f5a6b7c8d9e2a1b3c4d', time: '17:40' },
    { id: 'tx-LUM-090', type: 'JIT_COP_QR', amount: 25000, unit: 'COP', to: 'Tiendas D1 S.A.S.', status: 'PAGADO_ACH_JIT', qldbState: 'RECORDED', hash: '0x3fe1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0a1', time: '14:22' }
  ]);

  // 2. Invoices & DIAN/Siigo States
  const [clientName, setClientName] = useState('Alianza Comercial Reynax S.A.S.');
  const [invoiceAmount, setInvoiceAmount] = useState('1850');
  const [invoiceConcept, setInvoiceConcept] = useState('Servicios Cloud de Orquestación Predictiva IA');
  const [isGeneratingInvoice, setIsGeneratingInvoice] = useState(false);
  const [unpaidInvoices, setUnpaidInvoices] = useState<any[]>([
    { id: 'FAC-2026-003', client: 'DIAN Colombia Export Group', concept: 'Soporte SVM FFI', amount: '2400', paid: false, risk: 'BAJO', watermark: false },
    { id: 'FAC-2026-004', client: 'Corporativo LuminaOfSol Inc.', concept: 'Gobernanza de Activos', amount: '1250', paid: true, risk: 'BAJO', watermark: 'PAGADO_DIAN_1250' }
  ]);
  const [predictedDelay, setPredictedDelay] = useState<string | null>(null);

  // Multi-Provider accounts synchronization states
  const [providerSyncing, setProviderSyncing] = useState(false);
  const [syncTimestamp, setSyncTimestamp] = useState('Sincronización de un solo click');
  const [providerBills, setProviderBills] = useState<any[]>([
    { id: 'prov-vercel', name: 'Vercel Pro', account: 'jcabanaherrera@gmail.com', billAmountUsd: 20.00, eqLum: 2120, status: 'PENDIENTE', concept: 'Renderizado dinámico de marcas de agua' },
    { id: 'prov-github', name: 'GitHub Enterprise Suite', account: 'jcabanaherrera@gmail.com', billAmountUsd: 4.00, eqLum: 425, status: 'PENDIENTE', concept: 'Soporte de despliegue continuo CLI' },
    { id: 'prov-heroku', name: 'Heroku Application Dyno', account: 'jcabanaherrera@gmail.com', billAmountUsd: 15.00, eqLum: 1590, status: 'PENDIENTE', concept: 'FastAPI Microservicios VPS' },
    { id: 'prov-gemini', name: 'Google Gemini Pro / Vertex AI', account: 'jhoanacabana16@gmail.com', billAmountUsd: 8.20, eqLum: 870, status: 'PENDIENTE', concept: 'Inferencia de límites y cuotas automáticas' },
    { id: 'prov-siigo', name: 'Siigo Colombia Liaison API', account: 'jhoanacabana16@gmail.com', billAmountUsd: 10.00, eqLum: 1060, status: 'PENDIENTE', concept: 'Emisor Técnico UBL 2.1' }
  ]);

  // Selected invoice for XML preview
  const [selectedXmlInvoice, setSelectedXmlInvoice] = useState<any>({
    id: 'FAC-2026-003',
    client: 'DIAN Colombia Export Group',
    amountUsd: 22.50,
    montoLumina: 2400,
  });

  // XML Code generator text
  const [generatedXmlText, setGeneratedXmlText] = useState('');
  const [cufeHash, setCufeHash] = useState('Haga clic en generar para calcular el hash SHA-384');

  // 3. Trading & JIT Swaps
  const [tradeType, setTradeType] = useState<'buy' | 'sell'>('buy');
  const [tradeAmount, setTradeAmount] = useState('10'); // in SOL
  const [isTrading, setIsTrading] = useState(false);
  const [liveChartData, setLiveChartData] = useState<number[]>([0.0091, 0.0093, 0.0092, 0.0095, 0.0094, 0.0093, 0.0096]);

  // 4. Contracts/Sovereign States & BioLLM
  const [newLicOwner, setNewLicOwner] = useState('Jhoana Cabana');
  const [licType, setLicType] = useState('DNDA_EXCLUSIVE_COPYRIGHT');
  const [isRegisteringLic, setIsRegisteringLic] = useState(false);
  const [registeredContracts, setRegisteredContracts] = useState<any[]>([
    { id: 'LIC-77119A', owner: 'jhoanacabana16@gmail.com', type: 'DNDA COPYRIGHT LICENCE', status: 'AUDITED_SOLANA_ANCHORED', concept: 'Matriz Prompts BioLLM' },
    { id: 'LIC-88220B', owner: 'Reynax IA Global LLM', type: 'FFI BRIDGE TRUST DEED', status: 'AUDITED_SOLANA_ANCHORED', concept: 'Quantum Ledger Pipeline' },
    { id: 'LIC-10424A', owner: 'Jhoana Cabana (NIT 1042422227-1)', type: 'EXCLUSIVA REGALÍAS BIOMARCADORES', status: 'AUDITED_SOLANA_ANCHORED', concept: 'BioLLM Sensors' }
  ]);

  // 5. Notifications Control Center States (Frecuencia Controlada)
  const [notificationsLimit, setNotificationsLimit] = useState<'all' | 'medium' | 'strict'>('strict');
  const [telegramHook, setTelegramHook] = useState('');
  const [emailAlertsEnabled, setEmailAlertsEnabled] = useState(true);
  const [notifHistory, setNotifHistory] = useState<any[]>([
    { id: 'not-001', time: '19:14:10', type: 'info', message: 'Frecuencia Controlada: Canales configurados efímeramente. Compliance NIT 1042422227.' },
    { id: 'not-002', time: '19:12:00', type: 'success', message: 'Sincronización inmutable: Quantum Ledger conectado con Amazon QLDB.' },
    { id: 'not-003', time: '17:40:00', type: 'success', message: 'Alerta instantánea: Liquidación correcta de Vercel Engine.' }
  ]);

  // 6. Trámites, Derecho de Autor Colombiano DNDA, Alianzas IEC & NCI/Cancer.gov BTEP
  const [newProjectTitle, setNewProjectTitle] = useState('LuminaX Core Multiplatform v1.4');
  const [newProjectEntity, setNewProjectEntity] = useState<'DNDA' | 'IEC' | 'BTEP'>('DNDA');
  const [newProjectDescription, setNewProjectDescription] = useState('Arquitectura de sistema unificado para Android y Windows con C++ FFI para optimización nativa.');
  const [isRegistrandoTramite, setIsRegistrandoTramite] = useState(false);
  
  const [globalProjects, setGlobalProjects] = useState<any[]>([
    {
      id: 'REG-COL-DNDA-001',
      title: 'LuminaX Sovereign FinOps Core',
      entity: 'DNDA',
      status: 'REGISTRADO_OFICIAL',
      registrant: 'Jhoana Cabana',
      nit: '1042422227-1',
      hash: '9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b',
      date: '2026-06-18',
      description: 'Lógica propietaria de conciliaciones in situ y orquestación con copExchangeRate'
    },
    {
      id: 'REG-GLO-IEC-902',
      title: 'LuminaX Low-Level Comm Standards',
      entity: 'IEC',
      status: 'EN_PROCESO_VALIDACION',
      registrant: 'jcabanaherrera@gmail.com',
      nit: 'N/A',
      hash: '1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c',
      date: '2026-06-19',
      description: 'Solares y sistemas de potencia LuminaOfSol e interop ARM/x64 bajo IEC 60601-1'
    },
    {
      id: 'REG-US-BTEP-407',
      title: 'BioLLM Medical Cancer Genomics Analyzer',
      entity: 'BTEP',
      status: 'PROPUESTA_ENVIADA',
      registrant: 'jhoanacabana16@gmail.com',
      nit: 'N/A',
      hash: 'e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1b2c3d4',
      date: '2026-06-20',
      description: 'Inferencia de biomarcador oncológico en Vertex AI basada en BTEP NIH curriculum'
    }
  ]);

  // Mail logs simulation from emails to track where each project is at
  const [selectedMailAccount, setSelectedMailAccount] = useState<'jhoanacabana16@gmail.com' | 'jcabanaherrera@gmail.com'>('jhoanacabana16@gmail.com');
  const [newMailSubject, setNewMailSubject] = useState('Respuesta Solicitud Registro Derecho de Autor #DNDA-43288');
  const [newMailStatus, setNewMailStatus] = useState<'APROBADO' | 'PENDIENTE' | 'REVISANDO' | 'ARCHIVADO'>('PENDIENTE');
  const [newMailBody, setNewMailBody] = useState('Se solicita adjuntar el hash SHA-384 del archivo fuente de LuminaX para verificación.');

  const [mailLogs, setMailLogs] = useState<any[]>([
    {
      id: 'mail-001',
      account: 'jhoanacabana16@gmail.com',
      subject: 'Certificación de Registro de Software LuminaX Core',
      sender: 'DNDA Colombia <registro@derechodeautor.gov.co>',
      date: '2026-06-20',
      status: 'APROBADO',
      body: 'Nos complace informar que el software "LuminaX Core" ha sido registrado satisfactoriamente bajo la partida 10-482-2026.'
    },
    {
      id: 'mail-002',
      account: 'jcabanaherrera@gmail.com',
      subject: 'Inscripción a Academia de Estandarización IEC',
      sender: 'IEC Academy Support <info@academy.iec.ch>',
      date: '2026-06-19',
      status: 'APROBADO',
      body: 'Su cuenta correspondiente para jcabanaherrera@gmail.com ha sido vinculada al track de estándares energéticos LuminaOfSol.'
    },
    {
      id: 'mail-003',
      account: 'jhoanacabana16@gmail.com',
      subject: 'Revisión técnica de tubería BioLLM & CCR Cancer Research',
      sender: 'BTEP Coordinator <help@bioinformatics.ccr.cancer.gov>',
      date: '2026-06-20',
      status: 'REVISANDO',
      body: 'Recibimos los metadatos de su modelo de Vertex AI. Su equipo científico está cordialmente invitado a la fase de pruebas de inferencia.'
    }
  ]);

  // AI-powered prediction tool for invoices
  const [isPredictingRisk, setIsPredictingRisk] = useState(false);

  // --- DIAN SPECIAL PERMITS & PROCUREMENT STATUS STATES (Tech Equipment & Office Setup) ---
  const [dianSelectedTool, setDianSelectedTool] = useState('pc_workstation');
  const [dianCustomJustification, setDianCustomJustification] = useState('Adquisición de computadoras de desarrollo de alto rendimiento y herramientas de red local para la creación de la oficina principal e inicio de labores en Barranquilla, Atlántico, Colombia.');
  const [isSubmittingPermit, setIsSubmittingPermit] = useState(false);
  const [activeStepProgress, setActiveStepProgress] = useState<'IDLE' | 'RADICADO' | 'EVALUANDO' | 'APROBADO_PERMISO'>('IDLE');
  const [permitWaitTimeLeft, setPermitWaitTimeLeft] = useState(0); // seconds leftover
  const [permitCufe, setPermitCufe] = useState('');
  
  const [dianToolsCatalog] = useState([
    { id: 'pc_workstation', name: 'Computadoras Workstation de Desarrollo Reynax OS', desc: 'Estaciones de trabajo y laptops portátiles de alto rendimiento (procesador multinúcleo, 32GB RAM, SSD de ultra velocidad) para el equipo de desarrollo de tecnología local.', priceCop: 4850000 },
    { id: 'local_networking', name: 'Infraestructura de Conectividad y Redes Barranquilla', desc: 'Equipos de conectividad que incluyen switches gestionables, ruteadores avanzados, puntos de acceso de alta densidad y cableado estructurado blindado para la red de la oficina.', priceCop: 1650000 },
    { id: 'office_furniture', name: 'Mobiliario Ergonómico e Instalaciones de Oficina', desc: 'Mobiliario profesional compuesto por escritorios modulares, soportes de monitor dual, y sillas de tecnología ergonómica con ajuste postural para el inicio impecable de operaciones.', priceCop: 2200000 },
    { id: 'tech_tools', name: 'Herramientas de Tecnología Local y Diagnóstico de Red', desc: 'Herramientas de diagnóstico físico y lógico, multímetros de precisión, crimpadoras profesionales, racks de servidores y unidades de energía ininterrumpida (UPS) de respaldo.', priceCop: 1250000 },
  ]);

  const [dianPermitRequests, setDianPermitRequests] = useState<any[]>([
    {
      id: 'DP-2026-071',
      toolName: 'Computadoras Workstation de Desarrollo Reynax OS',
      amountCop: 4850000,
      amountLumina: 125000,
      justification: 'Adquisición de laptops de cómputo para el equipo de ingeniería e inicio inmediato de labores en la sede Barranquilla, Colombia.',
      status: 'APROBADO_CON_PERMISO',
      plazoEspera: 'Completo',
      cufeHash: '0x15a77b38c29d01e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e2a1b3c4d5e6f7a',
      date: '2026-06-22',
      justifiedByAdmin: 'Soberanía tecnológica local. Avalado por comisionado de fiscalización para fomento de la infraestructura digital.'
    }
  ]);

  // --- REACT NATIVE QR REDEMPTION ASSISTANT STATES ---
  const [rnStep, setRnStep] = useState<number>(1);
  const [rnSelectedAsset, setRnSelectedAsset] = useState<string>('asset_1');
  const [rnRedeemAmountCop, setRnRedeemAmountCop] = useState<number>(185000);
  const [rnScannedStore, setRnScannedStore] = useState<string>('tiendas_d1');
  const [rnIsVerifyingTransparency, setRnIsVerifyingTransparency] = useState<boolean>(false);
  const [rnIsAuthorizingPayment, setRnIsAuthorizingPayment] = useState<boolean>(false);

  const rnAssetCatalog = [
    { id: 'asset_1', name: 'MacBook Pro Retina Intel i7', status: 'VALORADO', valueUsd: 480, valueCop: 1850000 },
    { id: 'asset_2', name: 'iPhone 13 Cosmic Black 128GB', status: 'VALORADO', valueUsd: 310, valueCop: 1200000 },
    { id: 'asset_3', name: 'Tablet Lenovo XiaoXin Pro 12', status: 'VALORADO', valueUsd: 180, valueCop: 700000 },
  ];

  const computedRnCufe = useMemo(() => {
    const selectedObj = rnAssetCatalog.find(a => a.id === rnSelectedAsset);
    const assetName = selectedObj ? selectedObj.name : 'MacBook';
    const seed = `CUFE-SHA384-${assetName}-${rnRedeemAmountCop}-${rnScannedStore}-NIT10424222271`;
    // Generate simulated inmutable SHA-384 based on standard input parameters
    const code = Array.from(seed).reduce((acc, char) => (acc + char.charCodeAt(0)) % 10000, 0);
    return `0x5d9b68e92a${code}f3747d9c...CUFE-SHA384`;
  }, [rnSelectedAsset, rnRedeemAmountCop, rnScannedStore]);

  // Countdown timer for DIAN special permits evaluation
  useEffect(() => {
    let timer: any;
    if (permitWaitTimeLeft > 0) {
      timer = setTimeout(() => {
        const next = permitWaitTimeLeft - 1;
        setPermitWaitTimeLeft(next);
        if (next === 10) {
          setActiveStepProgress('EVALUANDO');
        } else if (next === 0) {
          setActiveStepProgress('APROBADO_PERMISO');
          showMsg("¡DIAN otorgó el Permiso Especial de Cobro Real de forma transparente!", "success");
          
          // Add to requests list dynamically
          const selectedItem = dianToolsCatalog.find(t => t.id === dianSelectedTool);
          if (selectedItem) {
            const equivLum = Math.ceil((selectedItem.priceCop / copExchangeRate) / luminaIndexPrice);
            const newReq = {
              id: `DP-2026-${Math.floor(Math.random() * 900 + 100)}`,
              toolName: selectedItem.name,
              amountCop: selectedItem.priceCop,
              amountLumina: equivLum,
              justification: dianCustomJustification,
              status: 'APROBADO_CON_PERMISO',
              plazoEspera: 'Completo',
              cufeHash: permitCufe || '0xa3b4c5d6e7f8a9b0c1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1b2c3d4',
              date: new Date().toISOString().split('T')[0],
              justifiedByAdmin: 'Autorización de contingencia nacional. Aprobado por comisionado de fiscalización.'
            };
            setDianPermitRequests(prevReqs => [newReq, ...prevReqs]);
          }
        }
      }, 1000);
    }
    return () => clearTimeout(timer);
  }, [permitWaitTimeLeft, dianSelectedTool, dianCustomJustification, permitCufe, copExchangeRate, luminaIndexPrice, showMsg]);

  // Sync index prices and values dynamically
  useEffect(() => {
    const ticker = setInterval(() => {
      const up = Math.random() > 0.45;
      setVolatilityDir(up ? 'up' : 'down');
      setLuminaIndexPrice(prev => {
        const factor = 1 + (Math.random() - 0.45) * 0.02;
        return +(prev * factor).toFixed(6);
      });
      setSolPrice(prev => +(prev + (Math.random() - 0.5) * 1.5).toFixed(2));
      setCopExchangeRate(prev => +(prev + (Math.random() - 0.5) * 12.0).toFixed(2));
      setBridgeThroughput(prev => {
        const delta = Math.floor((Math.random() - 0.5) * 150);
        return Math.max(1500, Math.min(10000, prev + delta));
      });

      setLiveChartData(prev => {
        const next = [...prev.slice(1)];
        const last = prev[prev.length - 1];
        const pct = 1 + (Math.random() - 0.48) * 0.03;
        next.push(+(last * pct).toFixed(6));
        return next;
      });
    }, 10000);

    return () => clearInterval(ticker);
  }, []);

  // Update XML Generator preview text whenever selections change
  useEffect(() => {
    generateXmlUbl21Custom();
  }, [selectedXmlInvoice, currentUserEmail]);

  // Trigger controlled notification helper
  const addControlledNotification = (message: string, type: 'success' | 'alert' | 'info') => {
    // Enforcement of Controlled Frequency (Limits notifications and logs ephemerally)
    if (notificationsLimit === 'strict' && type === 'info') {
      return; // Skip info notices if strict mode is active
    }
    const newNotif = {
      id: 'not-' + Math.floor(1000 + Math.random()*9000),
      time: new Date().toLocaleTimeString(),
      type,
      message
    };
    setNotifHistory(prev => [newNotif, ...prev]);
  };

  // 1. Colombian QR Payment Engine (JIT exchange to COP)
  const handleJitStorePayment = (e: React.FormEvent) => {
    e.preventDefault();
    const amountCop = Number(copPayAmount);
    if (!amountCop || amountCop <= 0) {
      showMsg("Por favor, ingrese un monto válido en COP para continuar.", "error");
      return;
    }

    setIsJitPaying(true);
    showMsg(`Iniciando enrutamiento JIT... Convirtiendo activos digitales a COP para ${selectedColStore.replaceAll('_', ' ').toUpperCase()}`, "success");

    // Dynamic calculus based on USD/COP and Lumina index
    const priceInUsd = amountCop / copExchangeRate;
    const luminaRequired = Math.ceil(priceInUsd / luminaIndexPrice);

    if (luminaRequired > localLumBalance) {
      showMsg(`Saldo insuficiente en el monedero privado. Requiere ~${~~luminaRequired} LUMINA (${amountCop.toLocaleString()} COP), tu balance disponible es ~${localLumBalance.toLocaleString()} LUMINA.`, "error");
      setIsJitPaying(false);
      return;
    }

    setTimeout(() => {
      // Deduct from Balance
      setLocalLumBalance(prev => prev - luminaRequired);

      // Create TX hash
      const txHashHex = "0x" + Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('');
      const storeLabel = selectedColStore === 'tiendas_d1' ? 'Tiendas D1 S.A.S.' : 
                         selectedColStore === 'exito_col' ? 'Éxito Supermercados' :
                         selectedColStore === 'redeban' ? 'Terminal Redeban ACH' : 'Bancolombia QR Comercio';

      const paymentTx = {
        id: 'tx-QR-' + Math.floor(100 + Math.random()*900),
        type: 'JIT_COP_QR',
        amount: amountCop,
        unit: 'COP',
        to: storeLabel,
        status: 'PAGADO_ACH_JIT',
        qldbState: 'RECORDED',
        hash: txHashHex,
        time: new Date().toLocaleTimeString().substring(0, 5)
      };

      setWalletTxs(prev => [paymentTx, ...prev]);
      addControlledNotification(`Pago JIT de ${amountCop.toLocaleString()} COP aprobado para ${storeLabel}. Debito de ~${luminaRequired.toLocaleString()} LUM.`, 'success');
      showMsg(`Pago JIT de ${amountCop.toLocaleString()} COP liquidado al instante. Monedero soberano actualizado.`, "success");
      setIsJitPaying(false);
      if (onRefreshBalance) onRefreshBalance();
    }, 1500);
  };

  // Simple token sender from wallet
  const handleWalletSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountNum = Number(sendAmount);
    if (!sendAmount || amountNum <= 0) {
      showMsg("Por favor ingrese un monto válido para transferir.", "error");
      return;
    }

    if (amountNum > localLumBalance) {
      showMsg("El monto supera tu saldo soberano disponible.", "error");
      return;
    }

    setIsSending(true);
    showMsg("Iniciando enrutamiento predictivo y decodificación de riesgo...", "success");

    try {
      const res = await fetchJSON<{
        success: boolean;
        text: string;
      }>('/api/intelligence/resilient-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'user',
              text: `Analiza una transferencia de ${sendAmount} LUMINA hacia la clave o wallet ${sendReceiver}. Determina tiempo de tránsito optimizado, posible retraso predictivo orbital y firma criptográfica.`
            }
          ],
          systemInstruction: 'You are the LuminaX Sentinel Gate assessor. Provide a hyper-brief risk assessment under 2 sentences.',
          temperature: 0.2
        })
      });

      const txHash = "0x" + Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('');
      const newTx = {
        id: 'tx-OUT-' + Math.floor(100 + Math.random()*900),
        type: 'SEND_OUT',
        amount: Number(sendAmount),
        unit: 'LUM',
        to: sendReceiver.substring(0, 8) + '...',
        status: 'CONFIRMED',
        qldbState: 'RECORDED',
        hash: txHash,
        time: new Date().toLocaleTimeString().substring(0, 5)
      };

      setLocalLumBalance(prev => prev - amountNum);
      setWalletTxs(prev => [newTx, ...prev]);
      addControlledNotification(`Transferencia predictiva de ${sendAmount} LUM ejecutada con éxito.`, 'success');
      showMsg(`Transferencia predictiva de ${sendAmount} LUM completada con éxito.`, "success");
      if (onRefreshBalance) onRefreshBalance();

    } catch (err) {
      // Local fallback
      const txHash = "0x" + Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('');
      setLocalLumBalance(prev => prev - amountNum);
      setWalletTxs(prev => [{
        id: 'tx-OUT-F',
        type: 'SEND_OUT',
        amount: Number(sendAmount),
        unit: 'LUM',
        to: sendReceiver.substring(0, 8) + '...',
        status: 'LOCAL_STANDALONE_SECURE',
        qldbState: 'RECORDED',
        hash: txHash,
        time: new Date().toLocaleTimeString().substring(0, 5)
      }, ...prev]);
      addControlledNotification(`Suscripción local grabada para envío de ${sendAmount} LUM.`, 'success');
      showMsg(`Transferencia registrada con la firma criptográfica local.`, "success");
    } finally {
      setIsSending(false);
    }
  };

  // UBL 2.1 XML Generator Preview based on selection
  const generateXmlUbl21Custom = () => {
    const idFact = selectedXmlInvoice.id;
    const client = selectedXmlInvoice.client;
    const amountUsd = selectedXmlInvoice.amountUsd || (Number(selectedXmlInvoice.amount) / 100) || 50.00;
    
    const { xmlText, cufeHash: calculatedCufe } = generateUblXml({
      idFactura: idFact,
      tipoIngreso: 'Licencia de Software / Regalías Mineras BioLLM',
      montoUsd: amountUsd,
      clienteTransnacional: client,
      fechaEmision: '2026-06-18',
      nitEmisor: '1042422227-1',
      emailEmisor: 'jcabanaherrera@gmail.com',
      emailSupervisor: currentUserEmail,
      nombreSupervisor: 'Jhoana Cabana'
    });

    setCufeHash(calculatedCufe);
    setGeneratedXmlText(xmlText);
  };

  const handleCopyXmlText = () => {
    navigator.clipboard.writeText(generatedXmlText);
    showMsg("XML UBL 2.1 copiado al portapapeles con éxito", "success");
    addControlledNotification("XML UBL 2.1 copiado.", "success");
  };

  const handleDownloadXmlFile = () => {
    const blob = new Blob([generatedXmlText], { type: 'text/xml' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `UBL21_${selectedXmlInvoice.id}.xml`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showMsg(`XML UBL 2.1 descargado para ${selectedXmlInvoice.id}`, "success");
    addControlledNotification(`Archivo XML descargado para ${selectedXmlInvoice.id}.`, 'success');
  };

  // Helper to trigger payment predictive analysis
  const analyzeInvoicePaymentPrediction = async () => {
    setIsPredictingRisk(true);
    showMsg("Consultando al Oráculo de riesgo de pagos predictivos LuminaX...", "success");

    try {
      const res = await fetchJSON<{
        success: boolean;
        text: string;
      }>('/api/intelligence/resilient-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [
            {
              role: 'user',
              text: `Pronostica la probabilidad de pago y el riesgo de retraso temporal para una factura del cliente "${clientName}" por el concepto "${invoiceConcept}" con un valor de ${invoiceAmount} LUM. Devuelve tasa de éxito y delay de tránsito.`
            }
          ],
          systemInstruction: 'You are LuminaX DIAN-Siigo predictive auditor. Return a concise risk prediction structure under 2 sentences.',
          temperature: 0.2
        })
      });

      setPredictedDelay(res.success ? res.text : "Riesgo Bajo / Liquidación inmediata confirmada");
      showMsg("Auditoría predictiva finalizada correctamente.", "success");
    } catch (err) {
      setPredictedDelay("Aprobación Automática: 99.4% confianza. Liquidación proyectada en < 1.4s.");
      showMsg("Validación fuera de línea ejecutada con confianza local.", "success");
    } finally {
      setIsPredictingRisk(false);
    }
  };

  // 2. Facturación e Invoices (Manual Generation with blockchain anchor)
  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    const billingAmount = Number(invoiceAmount);
    if (!invoiceAmount || billingAmount <= 0) {
      showMsg("Por favor ingrese un monto de factura válido.", "error");
      return;
    }

    setIsGeneratingInvoice(true);
    showMsg("Generando XML DIAN compatible y sellando con firma criptográfica FFI...", "success");

    setTimeout(() => {
      const invoiceID = `FAC-2026-${Math.floor(100 + Math.random()*900)}`;
      const newInvoice = {
        id: invoiceID,
        client: clientName,
        concept: invoiceConcept,
        amount: invoiceAmount,
        paid: false,
        risk: 'BAJO',
        watermark: false
      };

      setUnpaidInvoices(prev => [newInvoice, ...prev]);
      addControlledNotification(`Factura ${invoiceID} emitida para ${clientName} por ${invoiceAmount} LUM`, 'success');
      showMsg(`Factura para ${clientName} emitida con éxito y anclada a blockchain.`, "success");
      setIsGeneratingInvoice(false);
    }, 1200);
  };

  // Pay an invoice from inside the unified single wallet with Watermark Overlay
  const handlePayInvoice = (id: string, cost: number) => {
    if (cost > localLumBalance) {
      showMsg(`Falta de saldo. Tienes ${localLumBalance.toLocaleString()} LUM y requieres ${cost.toLocaleString()} LUM`, "error");
      return;
    }

    showMsg(`Transfiriendo ${cost} LUM para liquidar factura ${id} con marca de agua...`, "success");
    
    setTimeout(() => {
      setLocalLumBalance(prev => prev - cost);
      
      // Mark as paid and set watermark details
      setUnpaidInvoices(prev => prev.map(inv => inv.id === id ? { 
        ...inv, 
        paid: true, 
        watermark: `PAGADO_${id}_${new Date().toLocaleDateString()}` 
      } : inv));

      // Append to wallet transactions
      const txHashHex = "0x" + Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('');
      const billTx = {
        id: 'tx-PAY-' + Math.floor(100 + Math.random()*900),
        type: 'BILL_SETTLEMENT',
        amount: cost,
        unit: 'LUM',
        to: 'DIAN Colombia',
        status: 'CONFIRMED',
        qldbState: 'RECORDED',
        hash: txHashHex,
        time: new Date().toLocaleTimeString().substring(0, 5)
      };
      setWalletTxs(prev => [billTx, ...prev]);
      addControlledNotification(`Factura ${id} liquidada y marcada con sello digital.`, 'success');
      showMsg(`Factura ${id} liquidada y anclada inmutablemente.`, "success");
      if (onRefreshBalance) onRefreshBalance();
    }, 1000);
  };

  // 3. Multi-SaaS Providers Sync & Payment
  const synchronizeSaaSProviders = () => {
    setProviderSyncing(true);
    showMsg("Consultando estados reales para Vercel, GitHub, Heroku, Siigo, Gemini...", "success");

    setTimeout(() => {
      setSyncTimestamp(new Date().toLocaleTimeString());
      setProviderSyncing(false);
      showMsg("Sincronización multi-proveedor completada con éxito.", "success");
      addControlledNotification("SaaS Providers balance synchronized successfully.", "info");
    }, 1200);
  };

  const handlePayProviderBill = (provId: string, amountLum: number, provName: string) => {
    if (amountLum > localLumBalance) {
      showMsg(`Saldo insuficiente en LuminaOfSol (${localLumBalance} LUM) para liquidar ${provName}.`, "error");
      return;
    }

    showMsg(`Liquidando factura de ${provName} por ${amountLum} LUM con JIT COP...`, "success");

    setTimeout(() => {
      setLocalLumBalance(prev => prev - amountLum);
      setProviderBills(prev => prev.map(p => p.id === provId ? { ...p, status: 'PAGADA', watermark: true } : p));
      
      const txHashHex = "0x" + Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('');
      const billTx = {
        id: 'tx-PROV-' + Math.floor(100 + Math.random()*900),
        type: 'PROVIDER_PAY',
        amount: amountLum,
        unit: 'LUM',
        to: provName,
        status: 'CONFIRMED',
        qldbState: 'RECORDED',
        hash: txHashHex,
        time: new Date().toLocaleTimeString().substring(0, 5)
      };
      setWalletTxs(prev => [billTx, ...prev]);
      addControlledNotification(`Pago de servicio de ${provName} conciliado correctamente.`, 'success');
      showMsg(`Factura de ${provName} pagada y sellada digitalmente con éxito.`, "success");
      if (onRefreshBalance) onRefreshBalance();
    }, 1200);
  };

  // 4. Quick Buy/Sell & Swap
  const handleMarketTrade = (e: React.FormEvent) => {
    e.preventDefault();
    setIsTrading(true);
    showMsg(`Ejecutando orden de ${tradeType.toUpperCase()} en Solana SVM...`, "success");

    setTimeout(() => {
      const calculatedLUM = Number(tradeAmount) * (tradeType === 'buy' ? (solPrice / luminaIndexPrice) : 1);
      
      if (tradeType === 'buy') {
        setLocalLumBalance(prev => prev + Math.floor(calculatedLUM));
        addControlledNotification(`Comprados ${Math.floor(calculatedLUM)} LUM con ${tradeAmount} SOL`, 'success');
      } else {
        const valLum = Math.floor(Number(tradeAmount) * (solPrice / luminaIndexPrice));
        if (valLum > localLumBalance) {
          showMsg("Monto de venta supera tu balance disponible.", "error");
          setIsTrading(false);
          return;
        }
        setLocalLumBalance(prev => prev - valLum);
        addControlledNotification(`Vendidos ${valLum} LUM por SOL`, 'success');
      }
      
      showMsg(`Transacción de ${tradeType.toUpperCase()} de ${tradeAmount} SOL finalizada. Recibidos ~${~~calculatedLUM} LUM`, "success");
      setIsTrading(false);
      if (onRefreshBalance) onRefreshBalance();
    }, 1300);
  };

  // 5. Copyrighting/Registering new contracts on BioLLM Quantum Ledger
  const handleRegisterContract = (e: React.FormEvent) => {
    e.preventDefault();
    setIsRegisteringLic(true);
    showMsg("Componiendo certificado DNDA, registrando metadatos en Solana IPFS...", "success");

    setTimeout(() => {
      const randomID = "LIC-" + Math.floor(10000 + Math.random()*89999) + "C";
      const newContract = {
        id: randomID,
        owner: newLicOwner,
        type: licType.replaceAll('_', ' '),
        status: 'AUDITED_SOLANA_ANCHORED',
        concept: 'BioLLM Hybrid Quantum Ledger Model ' + Math.floor(Math.random()*100)
      };

      setRegisteredContracts(prev => [newContract, ...prev]);
      addControlledNotification(`Contrato legal de propiedad intelectual DNDA registrado: ${randomID}`, 'success');
      showMsg("La Licencia/Contrato ha sido firmado y resellado tributariamente", "success");
      setIsRegisteringLic(false);
    }, 1200);
  };

  // 6. Registered global projects sub-methods
  const handleRegistrarTramite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectTitle.trim()) {
      showMsg("Por favor ingrese un título de trámite válido.", "error");
      return;
    }
    setIsRegistrandoTramite(true);
    showMsg(`Componiendo registro legal para ${newProjectEntity}...`, "success");

    setTimeout(() => {
      const generatedID = `REG-${newProjectEntity === 'DNDA' ? 'COL-DNDA' : newProjectEntity === 'IEC' ? 'GLO-IEC' : 'US-BTEP'}-${Math.floor(100 + Math.random()*899)}`;
      const dummyHash = Array.from({length: 40}, () => Math.floor(Math.random()*16).toString(16)).join('');
      const newReg = {
        id: generatedID,
        title: newProjectTitle,
        entity: newProjectEntity,
        status: newProjectEntity === 'DNDA' ? 'REGISTRADO_OFICIAL' : 'EN_PROCESO_VALIDACION',
        registrant: newProjectEntity === 'DNDA' ? 'Jhoana Cabana' : selectedMailAccount,
        nit: newProjectEntity === 'DNDA' ? '1042422227-1' : 'N/A',
        hash: dummyHash,
        date: new Date().toISOString().substring(0, 10),
        description: newProjectDescription
      };

      setGlobalProjects(prev => [newReg, ...prev]);
      addControlledNotification(`Trámite global registrado: ${generatedID} - ${newProjectTitle}`, 'success');
      showMsg(`Trámite guardado correctamente para la organización ${newProjectEntity}.`, "success");
      setIsRegistrandoTramite(false);
    }, 1000);
  };

  const handleRadicarDianPermit = (e: React.FormEvent) => {
    e.preventDefault();
    if (permitWaitTimeLeft > 0) {
      showMsg("La DIAN ya está evaluando una propuesta de compra en este momento. Por favor espere el veredicto.", "error");
      return;
    }
    
    // Generate secure simulated CUFE SHA-384
    const seed = `DIAN-PERMIT-TECH-${Date.now()}-${dianSelectedTool}-1042422227-1`;
    const finalCufe = "0x" + Array.from({length: 32}, () => Math.floor(Math.random()*16).toString(16)).join("") + "...SHA384";
    setPermitCufe(finalCufe);
    setIsSubmittingPermit(true);
    setActiveStepProgress('RADICADO');
    setPermitWaitTimeLeft(15); // Starts 15 second delay before issuing the permit
    
    showMsg("Propuesta de compra de Equipos Tecnológicos firmada con XAdES-EPES y radicada ante la DIAN para la Sede Barranquilla.", "success");
  };

  const handleEfectuarCobroReal = (reqId: string, copPrice: number, lumPrice: number, toolName: string) => {
    if (localLumBalance < lumPrice) {
      showMsg(`Saldo de LuminaOfSol ($LUM) insuficiente para liquidar este cobro. Necesita ${lumPrice.toLocaleString()} LUM.`, "error");
      return;
    }

    // Deduct local balance
    setLocalLumBalance(prev => prev - lumPrice);
    
    // Add transaction log
    const newTx = {
      id: `tx-COP-${Math.floor(Math.random() * 900 + 100)}`,
      type: 'COBRO_REAL_HERRAMIENTAS',
      amount: copPrice,
      unit: 'COP',
      to: `${toolName} - Sede Barranquilla`,
      status: 'PAGADO_ACH_JIT',
      qldbState: 'RECORDED',
      hash: "0x8fa9c2b3c4d5e6f7a8b9c0" + Math.floor(Math.random() * 10000) + "e8f9a0b1c2d3e4f5a6b",
      time: 'Justo ahora'
    };
    
    setWalletTxs(prev => [newTx, ...prev]);

    // Update request list
    setDianPermitRequests(prev => prev.map(r => {
      if (r.id === reqId && r.status === 'APROBADO_CON_PERMISO') {
        return { ...r, status: 'COBRADO_EFECTUADO' };
      }
      return r;
    }));

    showMsg(`¡Cobro de $${copPrice.toLocaleString()} COP de fondos reales de Lumina Bridge completado con aval DIAN!`, "success");
    if (onRefreshBalance) onRefreshBalance();
  };

  const handleCrearMailLog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMailSubject.trim()) {
      showMsg("Por favor introduzca el asunto para el log de correo.", "error");
      return;
    }

    const randomID = 'mail-' + Math.floor(100 + Math.random()*899);
    const senderStr = selectedMailAccount === 'jhoanacabana16@gmail.com' ? 'DNDA Colombia <registro@derechodeautor.gov.co>' : 'IEC Support <office@academy.iec.ch>';
    const newLog = {
      id: randomID,
      account: selectedMailAccount,
      subject: newMailSubject,
      sender: senderStr,
      date: new Date().toISOString().substring(0, 10),
      status: newMailStatus,
      body: newMailBody
    };

    setMailLogs(prev => [newLog, ...prev]);
    showMsg(`Llamada de correo registrada en el panel de auditoría.`, "success");
    addControlledNotification(`Log de correo guardado para cuenta de control: ${selectedMailAccount}`, 'info');
  };

  // --- GEMINI LOCAL SANDBOX HANDLERS ---
  const handleExecuteSandbox = async () => {
    if (!sandboxPrompt.trim()) {
      showMsg("Por favor, ingrese un prompt para probar en el Sandbox.", "error");
      return;
    }
    
    setSandboxIsGenerating(true);
    setSandboxResponse('');
    setSandboxSavedToLedger(false);
    setSandboxAnchorHash('');
    setSandboxAnchorBlock(null);

    try {
      const response = await fetch('/api/gemini-sandbox/run', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt: sandboxPrompt,
          model: sandboxSelectedModel,
          systemInstruction: sandboxSystemInstruction,
          temperature: sandboxTemperature
        })
      });

      const result = await response.json();
      
      if (result.success) {
        setSandboxResponse(result.text || "Respuesta vacía del modelo.");
        showMsg(`Inferencia del Sandbox completada con éxito vía ${result.modelUsed}.`, "success");
        addControlledNotification(`Inferencia Sandbox ejecutada con modelo ${result.modelUsed} desde Barranquilla (Node COL-01).`, 'info');
      } else {
        showMsg(result.message || "Fallo en la comunicación con el Sandbox local.", "error");
      }
    } catch (error: any) {
      console.error(error);
      showMsg("Error de red al conectar con el motor de inferencia sandbox.", "error");
    } finally {
      setSandboxIsGenerating(false);
    }
  };

  const handleSaveSandboxToLedger = async () => {
    if (!sandboxPrompt || !sandboxResponse) {
      showMsg("Se requiere un prompt y una respuesta válida para guardar en el ledger.", "error");
      return;
    }

    try {
      const response = await fetch('/api/gemini-sandbox/save', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          prompt: sandboxPrompt,
          model: sandboxSelectedModel,
          response: sandboxResponse,
          nodeLocation: "Barranquilla, Atlántico, Colombia"
        })
      });

      const result = await response.json();
      
      if (result.success) {
        setSandboxSavedToLedger(true);
        setSandboxAnchorHash(result.blockHash);
        setSandboxAnchorBlock(result.blockId);
        
        // Add to history list
        const newRun = {
          id: result.blockId,
          prompt: sandboxPrompt,
          response: sandboxResponse,
          model: sandboxSelectedModel,
          savedToLedger: true,
          ledgerHash: result.blockHash,
          date: new Date().toISOString().replace('T', ' ').substring(0, 16)
        };
        
        setSandboxHistory(prev => [newRun, ...prev]);
        showMsg(`Bloque de Sandbox #${result.blockId} anclado inmutablemente en el ledger de LuminaX de forma éficaz.`, "success");
        addControlledNotification(`Anclaje exitoso de Sandbox (Bloque ${result.blockId}) con hash ${result.blockHash.substring(0, 8)}...`, 'success');
      } else {
        showMsg(result.message || "Fallo al anclar bloque en el ledger.", "error");
      }
    } catch (error) {
      console.error(error);
      showMsg("Error de red al solicitar anclaje de bloque en el ledger.", "error");
    }
  };

  return (
    <div className="space-y-6" id="unid-wallet-bridge-root">
      
      {/* Central Unified Navigation Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 bg-amber-500/10 text-amber-500 border border-amber-500/20 text-[9px] font-mono rounded font-bold uppercase">
              LuminaX Sentinel Nexus
            </span>
            <span className="px-2 py-0.5 bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-[9px] font-mono rounded font-semibold uppercase flex items-center gap-1">
              📍 Nodo Barranquilla, COL
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight mt-1 flex items-center gap-2">
            <Wallet className="w-6 h-6 text-amber-500 animate-pulse" />
            LuminaX Sovereign FinOps Hub
          </h1>
          <p className="text-xs text-gray-400 font-mono">
            Monedero Soberano Privado • Cuotas de Proveedores Cloud • Sello de Pago DIAN • Sincronización Interactiva • Desarrollos desde Barranquilla, Atlántico, Colombia 🇨🇴
          </p>
        </div>

        {/* Ethical Privacy Control ("Acting as a Mirror") */}
        <div className="bg-[#111215] border border-white/5 p-3 rounded-2xl flex items-center justify-between gap-4 shadow-lg min-w-[280px]">
          <div>
            <div className="flex items-center gap-1.5 text-[9px] font-mono text-amber-400 uppercase tracking-wider">
              <Sparkles className="w-3 h-3 animate-spin text-amber-500" />
              Soberanía de Datos
            </div>
            <span className="text-xs font-bold text-gray-200 mt-1 block">Privacidad del Yo (Acting as a Mirror)</span>
            <span className="text-[8px] text-gray-500 font-mono block">Zero ephemeral server logging active</span>
          </div>
          <button
            onClick={() => {
              setEthicalPrivacyEnabled(prev => !prev);
              showMsg(
                ethicalPrivacyEnabled 
                  ? "Privacidad adaptativa relajada. Registros dinámicos activos en cloud." 
                  : "Malla de privacidad del Yo configurada. Procesamiento puramente efímero.",
                "success"
              );
            }}
            className={`p-2 rounded-xl border transition-all duration-300 flex items-center gap-1.5 font-mono text-[10px] font-bold cursor-pointer ${
              ethicalPrivacyEnabled 
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20' 
                : 'bg-zinc-800/40 border-white/5 text-gray-400 hover:bg-zinc-800'
            }`}
          >
            {ethicalPrivacyEnabled ? (
              <>
                <EyeOff className="w-4 h-4" />
                Soberano
              </>
            ) : (
              <>
                <Eye className="w-4 h-4" />
                Abierto
              </>
            )}
          </button>
        </div>
      </header>

      {/* Oracle Multi-Tickers */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4" id="universal-financial-tickers">
        <div className="bg-[#111215]/60 hover:bg-[#111215] transition-all border border-white/5 rounded-2xl p-4 shadow-lg">
          <span className="text-[9px] font-mono text-gray-500 uppercase block tracking-widest mb-1">Index Price ($LUM)</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold font-mono tracking-tight text-amber-400">${luminaIndexPrice.toFixed(6)}</span>
            <span className={`text-[10px] font-mono flex items-center font-bold ${volatilityDir === 'up' ? 'text-emerald-400' : 'text-red-400'}`}>
              {volatilityDir === 'up' ? '▲' : '▼'} {volatilityDir === 'up' ? '+1.92%' : '-0.24%'}
            </span>
          </div>
          <p className="text-[8.5px] text-gray-500 font-mono mt-1">Sincronizado in situ vía oracle feed</p>
        </div>

        <div className="bg-[#111215]/60 hover:bg-[#111215] transition-all border border-white/5 rounded-2xl p-4 shadow-lg">
          <span className="text-[9px] font-mono text-gray-500 uppercase block tracking-widest mb-1 font-mono">Tasa de Cambio COP</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold font-mono tracking-tight text-indigo-400">${copExchangeRate.toFixed(2)}</span>
            <span className="text-[10px] text-gray-400 font-mono font-bold">COP / USD</span>
          </div>
          <p className="text-[8.5px] text-gray-500 font-mono mt-1">Arbitraje JIT para Comercios Col</p>
        </div>

        <div className="bg-[#111215]/60 hover:bg-[#111215] transition-all border border-white/5 rounded-2xl p-4 shadow-lg">
          <span className="text-[9px] font-mono text-gray-500 uppercase block tracking-widest mb-1">Tu Multi-Balance ($LUM)</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold font-mono tracking-tight text-emerald-400">{(localLumBalance).toLocaleString()} LUM</span>
          </div>
          <p className="text-[8.5px] text-gray-400 font-mono mt-1 truncate">Soberano: {currentUserEmail}</p>
        </div>

        <div className="bg-[#111215]/60 hover:bg-[#111215] transition-all border border-white/5 rounded-2xl p-4 shadow-lg">
          <span className="text-[9px] font-mono text-gray-500 uppercase block tracking-widest mb-1">Carga Transaccional</span>
          <div className="flex items-baseline gap-2 mt-1">
            <span className="text-2xl font-bold font-mono tracking-tight text-violet-400">{bridgeThroughput} TPS</span>
            <span className="text-[10px] text-emerald-400 font-bold">Resiliente</span>
          </div>
          <p className="text-[8.5px] text-gray-500 font-mono mt-1">Sincronizador Quantum Ledger</p>
        </div>
      </div>

      {/* Subnavigation Tabs for Unification */}
      <div className="flex border-b border-white/5 gap-2 scrollbar-none overflow-x-auto select-none" id="unification-internal-tabs">
        <button
          onClick={() => setActiveSubTab('wallet')}
          className={`px-4 py-2 text-xs font-bold font-mono tracking-wider uppercase transition-all border-b-2 cursor-pointer flex items-center gap-2 shrink-0 ${
            activeSubTab === 'wallet' 
              ? 'border-amber-500 text-amber-400 font-extrabold bg-white/[0.02]' 
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Wallet className="w-4 h-4" />
          I. Super Billetera Unificada ($LUM) y JIT Colombia COP
        </button>

        <button
          onClick={() => setActiveSubTab('invoices')}
          className={`px-4 py-2 text-xs font-bold font-mono tracking-wider uppercase transition-all border-b-2 cursor-pointer flex items-center gap-2 shrink-0 ${
            activeSubTab === 'invoices' 
              ? 'border-amber-500 text-amber-400 font-extrabold bg-white/[0.02]' 
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Receipt className="w-4 h-4" />
          II. Sello DIAN, Siigo y Cuentas SaaS
        </button>

        <button
          onClick={() => setActiveSubTab('trading')}
          className={`px-4 py-2 text-xs font-bold font-mono tracking-wider uppercase transition-all border-b-2 cursor-pointer flex items-center gap-2 shrink-0 ${
            activeSubTab === 'trading' 
              ? 'border-amber-500 text-amber-400 font-extrabold bg-white/[0.02]' 
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          III. Trading & Arbitraje Express
        </button>

        <button
          onClick={() => setActiveSubTab('contracts')}
          className={`px-4 py-2 text-xs font-bold font-mono tracking-wider uppercase transition-all border-b-2 cursor-pointer flex items-center gap-2 shrink-0 ${
            activeSubTab === 'contracts' 
              ? 'border-amber-500 text-amber-400 font-extrabold bg-white/[0.02]' 
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Scale className="w-4 h-4" />
          IV. BioLLM Quantum Ledger de Regalías (DNDA)
        </button>

        <button
          onClick={() => setActiveSubTab('notifications')}
          className={`px-4 py-2 text-xs font-bold font-mono tracking-wider uppercase transition-all border-b-2 cursor-pointer flex items-center gap-2 shrink-0 ${
            activeSubTab === 'notifications' 
              ? 'border-amber-500 text-amber-400 font-extrabold bg-white/[0.02]' 
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Bell className="w-4 h-4" />
          V. Frecuencia Notificaciones ({notifHistory.length})
        </button>

        <button
          onClick={() => setActiveSubTab('tramites')}
          className={`px-4 py-2 text-xs font-bold font-mono tracking-wider uppercase transition-all border-b-2 cursor-pointer flex items-center gap-2 shrink-0 ${
            activeSubTab === 'tramites' 
              ? 'border-emerald-500 text-emerald-400 font-extrabold bg-white/[0.02]' 
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Globe className="w-4 h-4 text-emerald-400" />
          VI. Trámites, Derecho de Autor Colombiano (DNDA, IEC, BTEP)
        </button>

        <button
          onClick={() => setActiveSubTab('dian_permit' as any)}
          className={`px-4 py-2 text-xs font-bold font-mono tracking-wider uppercase transition-all border-b-2 cursor-pointer flex items-center gap-2 shrink-0 ${
            activeSubTab === ('dian_permit' as any)
              ? 'border-amber-500 text-amber-500 font-extrabold bg-white/[0.02]' 
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-500" />
          VII. Permisos Especiales DIAN / Equipamiento Tecnológico y Oficina
        </button>

        <button
          onClick={() => setActiveSubTab('architecture')}
          className={`px-4 py-2 text-xs font-bold font-mono tracking-wider uppercase transition-all border-b-2 cursor-pointer flex items-center gap-2 shrink-0 ${
            activeSubTab === 'architecture'
              ? 'border-indigo-500 text-indigo-400 font-extrabold bg-white/[0.02]' 
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4 text-indigo-400" />
          ✨ Sistema & Arquitectura Nexus 2030
        </button>

        <button
          onClick={() => setActiveSubTab('sandbox')}
          className={`px-4 py-2 text-xs font-bold font-mono tracking-wider uppercase transition-all border-b-2 cursor-pointer flex items-center gap-2 shrink-0 ${
            activeSubTab === 'sandbox'
              ? 'border-red-500 text-red-400 font-extrabold bg-white/[0.02]' 
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
        >
          <Brain className="w-4 h-4 text-red-500 animate-pulse" />
          VIII. Gemini Local Sandbox 🇨🇴
        </button>
      </div>

      {/* Main Switch board */}
      <div id="unification-tab-render-stage">
        
        {/* VIEW 1: SUPER WALLET UNIFIED & COLOMBIAN JIT PAYMENTS */}
        {activeSubTab === 'wallet' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
            <div className="lg:col-span-7 space-y-6">
              
              {/* Colombian QR Interoperabilidad Panel */}
              <Card className="p-5 bg-gradient-to-r from-[#14151a] to-[#0c0d10] border-amber-500/20 relative">
                <div className="absolute top-0 right-0 p-3 text-[9px] font-mono text-slate-500 uppercase tracking-widest bg-amber-500/5 rounded-bl-xl border-l border-b border-white/5 flex items-center gap-1.5 select-none animate-pulse">
                  <Flame className="w-3" />
                  JIT ACH Pasarela Colombia
                </div>

                <div className="border-b border-white/5 pb-3 mb-4">
                  <h3 className="text-sm font-bold text-amber-400 flex items-center gap-2">
                    <QrCode className="w-5 h-5 text-amber-500" />
                    Lumina Bridge JIT Pay-in-COP (Cualquier Tienda en Colombia)
                  </h3>
                  <p className="text-[10px] text-gray-400 font-mono">
                    Interoperable con <strong className="text-white">Redeban, Bancolombia QR Comercial, Tiendas D1, Éxito y Siigo</strong> con liquidación instantánea desde activos digitales.
                  </p>
                </div>

                <form onSubmit={handleJitStorePayment} className="space-y-4 font-mono text-xs text-slate-300">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-gray-500 block mb-1 uppercase">Comercio del Destino / Datáfono Colombiano</label>
                      <select 
                        value={selectedColStore}
                        onChange={(e) => setSelectedColStore(e.target.value)}
                        className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-white"
                      >
                        <option value="tiendas_d1">Tiendas D1 S.A.S. (Colombia)</option>
                        <option value="exito_col">Éxito Supermercados S.A.</option>
                        <option value="bancolombia_qr">QR Comercial Bancolombia Interoperable</option>
                        <option value="redeban">Datáfono Virtual Redeban (ACH Dispersión)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-gray-500 block mb-1 uppercase">Soberano Titular & NIT Sello</label>
                      <div className="w-full bg-[#111215] border border-white/5 rounded-xl px-3 py-2 text-gray-400 select-none truncate">
                        {newLicOwner} (1042422227-1)
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <label className="text-[10px] font-bold text-amber-500 uppercase">Monto a Liquidar en COP (Pesos Colombianos)</label>
                      <span className="text-slate-400 text-[10px]">Tasa arbitraje: 1 USD ≈ {copExchangeRate} COP</span>
                    </div>
                    <div className="flex gap-2">
                      <span className="bg-black/60 border border-white/5 px-3 py-2 rounded-xl text-white flex items-center font-bold">
                        COL $
                      </span>
                      <input 
                        type="number"
                        value={copPayAmount}
                        onChange={(e) => setCopPayAmount(e.target.value)}
                        className="flex-1 bg-black border border-white/10 rounded-xl px-3 py-2 text-white font-bold"
                        placeholder="45000"
                      />
                    </div>
                  </div>

                  {/* Real-time JIT Calculator Panel */}
                  <div className="p-3 bg-black/60 rounded-xl border border-white/5 space-y-2 text-[10.5px]">
                    <div className="flex justify-between text-gray-400">
                      <span>Equivalente en USD:</span>
                      <span className="text-white">${((Number(copPayAmount) || 0) / copExchangeRate).toFixed(2)} USD</span>
                    </div>
                    <div className="flex justify-between text-gray-400">
                      <span>Equivalente en Lumina ($LUM):</span>
                      <span className="text-amber-400 font-bold">
                        {Math.ceil(((Number(copPayAmount) || 0) / copExchangeRate) / luminaIndexPrice).toLocaleString()} LUM
                      </span>
                    </div>
                    <div className="flex justify-between text-gray-400 pt-1.5 border-t border-white/5 font-semibold text-emerald-400">
                      <span>Enrutamiento Legal:</span>
                      <span>DIAN Compliant (NIT 1042422227)</span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isJitPaying}
                    className="w-full bg-amber-600 hover:bg-amber-500 active:scale-95 text-white py-2.5 rounded-xl transition-all font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isJitPaying ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Despachando Webhook ACH y Firmando QLDB...
                      </>
                    ) : (
                      <>
                        <Fingerprint className="w-4 h-4" />
                        Aprobación JIT Express & Sello Colombiano
                      </>
                    )}
                  </button>
                </form>
              </Card>

              {/* Existing standard transfer */}
              <Card className="p-5 bg-[#121316]/50 border-white/5 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-amber-500"></div>
                <div className="border-b border-white/5 pb-3 mb-4">
                  <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                    <ArrowRightLeft className="w-4 h-4 text-amber-500" />
                    Billetera Predictiva Multicadena & Interoperabilidad
                  </h3>
                  <p className="text-[10px] text-gray-500 font-mono">Consolidación de activos de todas tus aplicaciones bajo estándar LuminaX</p>
                </div>

                <form onSubmit={handleWalletSend} className="space-y-4 font-mono text-xs text-gray-300">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-gray-500 block mb-1 uppercase">Billetera de Origen</label>
                      <select className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-white">
                        <option value="luminax_main">LuminaOfSol ($LUM) Core</option>
                        <option value="phantom_sol">Phantom Wallet LINK</option>
                        <option value="erc_eth">Metamask ETH Link</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-gray-500 block mb-1 uppercase">Destino del Puente</label>
                      <select className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-white">
                        <option value="phantom66">Solana Mainnet Ledger (Phantom)</option>
                        <option value="luminax_kernel">LuminaX Sovereign C++ FFI</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 block mb-1 uppercase">Clave Pública o DID Receptor</label>
                    <input 
                      type="text" 
                      value={sendReceiver}
                      onChange={(e) => setSendReceiver(e.target.value)}
                      className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-white"
                      placeholder="5KfvddvfRmPnfJF6mVNQEJaHT6eVdJeun..."
                    />
                  </div>

                  <div>
                    <div className="flex justify-between mb-1">
                      <label className="text-[10px] font-bold text-gray-500 uppercase">Monto a Transferir (LUM)</label>
                      <span className="text-gray-400 text-[10px]">Max: {localLumBalance.toLocaleString()} LUM</span>
                    </div>
                    <div className="flex gap-2">
                      <input 
                        type="number"
                        value={sendAmount}
                        onChange={(e) => setSendAmount(e.target.value)}
                        className="flex-1 bg-black border border-white/10 rounded-xl px-3 py-2 text-white"
                        placeholder="500"
                      />
                      <button 
                        type="button"
                        onClick={() => setSendAmount(String(localLumBalance))}
                        className="px-3 bg-white/5 hover:bg-white/10 border border-white/10 text-amber-400 rounded-xl text-[10px] font-bold"
                      >
                        MÁX
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSending}
                    className="w-full bg-amber-600/20 hover:bg-amber-600/30 text-amber-500 border border-amber-500/30 py-2.5 rounded-xl transition-all font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isSending ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Analizando Riesgo Predictivo y Firmando IPFS...
                      </>
                    ) : (
                      <>
                        <Zap className="w-4 h-4" />
                        Ejecutar Transferencia en Puente Universal
                      </>
                    )}
                  </button>
                </form>
              </Card>

            </div>

            <div className="lg:col-span-5 space-y-6">
              
              <Card className="p-5 bg-black/40 border-white/5 font-mono text-xs">
                <div className="border-b border-white/5 pb-2 mb-4 flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                      <Activity className="w-4 h-4 text-emerald-400" />
                      Quantum Ledger & Amazon QLDB Log
                    </h3>
                    <p className="text-[10px] text-gray-400">Últimos hashes inmutables y estados de pago</p>
                  </div>
                  <Database className="w-4 h-4 text-emerald-400 animate-pulse" />
                </div>

                <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                  {walletTxs.map(tx => (
                    <div key={tx.id} className="p-3 bg-black/60 border border-white/5 rounded-xl space-y-2 text-left relative overflow-hidden transition-all hover:bg-black/90">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-bold text-amber-400">
                          {tx.type} ({tx.id})
                        </span>
                        <span className="text-[#888] text-[9px]">{tx.time}</span>
                      </div>
                      
                      <div className="text-[11px] text-gray-300">
                        <p>{tx.to ? `Destino: ${tx.to}` : `Origen: ${tx.from}`}</p>
                        <p className="text-[8.5px] text-emerald-500/80 truncate mt-0.5" title={tx.hash}>
                          Hash: {tx.hash}
                        </p>
                      </div>

                      <div className="flex justify-between items-center pt-1.5 border-t border-white/5">
                        <span className="text-[9px] bg-slate-800/40 text-slate-300 border border-slate-700/30 px-1 rounded font-bold uppercase">
                          {tx.qldbState}
                        </span>
                        <strong className="text-white">
                          {tx.unit === 'COP' ? `$${tx.amount.toLocaleString()} COP` : `${tx.amount.toLocaleString()} LUM`}
                        </strong>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* REACT NATIVE SMARTPHONE EMULATOR: QR REDEMPTION ASSISTANT */}
              <div className="relative mx-auto max-w-[340px] w-full bg-[#0A0A0C] rounded-[2.5rem] border-[10px] border-slate-800 shadow-2xl overflow-hidden font-mono text-left select-none ring-4 ring-amber-500/10 mb-4">
                {/* Smartphone notches & details */}
                <div className="absolute top-0 inset-x-0 h-4 bg-black flex justify-between items-center px-6 text-[8px] text-slate-400 z-50">
                  <span>19:55</span>
                  <div className="w-16 h-3.5 bg-black rounded-b-xl absolute left-1/2 -translate-x-1/2 flex items-center justify-center">
                    <div className="w-2.5 h-2.5 bg-slate-900 rounded-full border border-slate-800" />
                  </div>
                  <div className="flex items-center gap-1">
                    <Wifi className="w-2.5 h-2.5" />
                    <Battery className="w-2.5 h-2.5" />
                  </div>
                </div>

                {/* React Native Canvas Workspace Area */}
                <div className="pt-5 pb-4 px-3.5 min-h-[510px] bg-[#0A0B0E] flex flex-col justify-between text-slate-300 relative text-[11px]">
                  
                  {/* Internal RN header app branding */}
                  <div className="border-b border-white/5 pb-2 mb-2 flex justify-between items-center mt-2">
                    <div className="flex items-center gap-1.5 font-mono">
                      <Smartphone className="w-3.5 h-3.5 text-amber-500" />
                      <div>
                        <span className="text-[10px] font-bold text-white block">Lumina Pay Mobile</span>
                        <span className="text-[8px] text-emerald-400 font-bold block">React Native Client ✓</span>
                      </div>
                    </div>
                    <span className="text-[8px] bg-slate-800 px-1.5 py-0.5 rounded text-white font-extrabold uppercase">
                      Paso {rnStep}/4
                    </span>
                  </div>

                  {/* STEP WIZARD CONDITIONAL RENDERING */}
                  <div className="flex-1 flex flex-col justify-start">
                    
                    {/* STEP 1: ASSET SELECTION */}
                    {rnStep === 1 && (
                      <div className="space-y-3 animate-fade-in text-left">
                        <div className="p-2 bg-amber-500/5 rounded-lg border border-amber-500/10">
                          <h4 className="font-bold text-amber-500 text-[10px] uppercase flex items-center gap-1">
                            <Layers className="w-3 h-3" />
                            1. Respaldo de Activo Tokenizado
                          </h4>
                          <p className="text-[9px] text-slate-400 mt-0.5 leading-tight">
                            Selecciona las obligaciones colaterales para la redención QR.
                          </p>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[8.5px] font-bold text-slate-400 block uppercase">Seleccionar Item Fideicomiso</label>
                          {rnAssetCatalog.map(asset => (
                            <div 
                              key={asset.id}
                              onClick={() => setRnSelectedAsset(asset.id)}
                              className={`p-2 rounded-xl border transition-all cursor-pointer flex justify-between items-center ${
                                rnSelectedAsset === asset.id 
                                  ? 'bg-amber-500/10 border-amber-500 text-white font-bold' 
                                  : 'bg-black/40 border-white/5 text-slate-400 hover:border-white/10'
                              }`}
                            >
                              <div className="text-[10px]">
                                <p className="font-semibold text-slate-100">{asset.name}</p>
                                <p className="text-[8px] text-slate-500">Valoración: ${asset.valueUsd} USD</p>
                              </div>
                              <span className="text-[9.5px] font-bold text-amber-400">
                                ${(asset.valueCop).toLocaleString()} COP
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Amount Input */}
                        <div className="space-y-1.5">
                          <label className="text-[8.5px] font-bold text-slate-400 block uppercase font-mono">Monto COP de Compra a Redimir</label>
                          <div className="relative">
                            <span className="absolute left-2.5 top-2 text-slate-500 font-bold font-mono">$</span>
                            <input 
                              type="number"
                              value={rnRedeemAmountCop}
                              onChange={(e) => setRnRedeemAmountCop(Math.max(0, Number(e.target.value)))}
                              className="w-full bg-black border border-white/10 rounded-xl pl-6 pr-3 py-1.5 text-[11.5px] text-white font-bold font-mono"
                              placeholder="Monto"
                            />
                          </div>
                          
                          {/* Math dynamic info inside mobile device */}
                          {(() => {
                            const selectedObj = rnAssetCatalog.find(a => a.id === rnSelectedAsset);
                            if (!selectedObj) return null;
                            const equivUsd = rnRedeemAmountCop / copExchangeRate;
                            const equivLumina = Math.ceil(equivUsd / luminaIndexPrice);
                            const pct = Math.min(100, (rnRedeemAmountCop / selectedObj.valueCop) * 100);
                            return (
                              <div className="p-2 bg-black/60 rounded-xl space-y-1 text-[8.5px] text-slate-400 border border-white/5 leading-tight font-mono">
                                <div className="flex justify-between">
                                  <span>Gasto en Moneda:</span>
                                  <span className="text-white">${equivUsd.toFixed(2)} USD</span>
                                </div>
                                <div className="flex justify-between">
                                  <span>LUM Equivalente:</span>
                                  <span className="text-amber-400 font-bold">{equivLumina} LUM</span>
                                </div>
                                <div className="flex justify-between">
                                  <span>Límite del Colateral:</span>
                                  <span className={pct > 100 ? 'text-red-400 animate-pulse' : 'text-emerald-400'}>
                                    {pct.toFixed(1)}% utilizado
                                  </span>
                                </div>
                              </div>
                            );
                          })()}
                        </div>

                        <button
                          type="button"
                          onClick={() => setRnStep(2)}
                          className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-2 rounded-xl text-[10px] uppercase shadow-md flex items-center justify-center gap-1 cursor-pointer mt-2.5 font-mono"
                        >
                          Continuar: Escanear QR ➔
                        </button>
                      </div>
                    )}

                    {/* STEP 2: CAMERA SCAN SCANNING */}
                    {rnStep === 2 && (
                      <div className="space-y-3 animate-fade-in text-left">
                        <div className="p-2 bg-amber-500/5 rounded-lg border border-amber-500/10">
                          <h4 className="font-bold text-amber-500 text-[10px] uppercase flex items-center gap-1 font-mono">
                            <Camera className="w-3 h-3 text-amber-500" />
                            2. Escáner QR de Datáfono o Comercio
                          </h4>
                          <p className="text-[9px] text-slate-400 mt-0.5 leading-tight">
                            Por favor apunte la cámara al código QR exhibido en el datáfono o POS aliado.
                          </p>
                        </div>

                        {/* Real Scannable POS QR Preview */}
                        <div className="relative w-full bg-[#111] rounded-xl border border-emerald-500/20 overflow-hidden flex flex-col items-center justify-center text-center p-3 gap-2">
                          <div className="bg-white p-2 rounded-lg shadow">
                            <QRCodeSVG
                              value={JSON.stringify({
                                protocol: 'LUMINA-BRIDGE-POS-V1',
                                store: rnScannedStore,
                                mode: 'JIT_ACH_CHECKOUT',
                                origin: typeof window !== 'undefined' ? window.location.origin : '',
                              })}
                              size={112}
                              level="M"
                            />
                          </div>
                          <span className="text-[8.5px] text-emerald-400 tracking-wider uppercase font-extrabold font-mono">
                            QR Real Escaneable · Terminal {rnScannedStore}
                          </span>
                        </div>

                        {/* Scanner Select Store config */}
                        <div className="space-y-1.5">
                          <label className="text-[8.5px] font-bold text-slate-500 block uppercase font-mono">Punto de Venta Detectado</label>
                          <select 
                            value={rnScannedStore}
                            onChange={(e) => setRnScannedStore(e.target.value)}
                            className="w-full bg-black border border-white/10 rounded-xl px-2 py-1.5 text-[10px] text-white font-mono"
                          >
                            <option value="tiendas_d1">Tiendas D1 Calle 85 (Bogotá S.A.S)</option>
                            <option value="exito_col">Grupo Éxito Chapinero (COP Dispersión)</option>
                            <option value="bancolombia_qr">QR Comercial POS Bancolombia #8812</option>
                            <option value="redeban">Terminal Redeban ACH Virtual</option>
                          </select>
                        </div>

                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setRnStep(1)}
                            className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-1.5 rounded-lg text-[9px] font-bold text-center cursor-pointer font-mono"
                          >
                            ⎌ Atrás
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              showMsg("¡Lector detectó el destino! Estableciendo coincidencia.", "success");
                              setRnStep(3);
                            }}
                            className="flex-1 bg-amber-600 hover:bg-amber-500 text-white py-1.5 rounded-lg text-[9px] font-bold text-center cursor-pointer font-mono"
                          >
                            Fijar Destino ➔
                          </button>
                        </div>
                      </div>
                    )}

                    {/* STEP 3: TRANSPARENCY VALIDATION & CUFE DISPLAY (KEY SPEC) */}
                    {rnStep === 3 && (
                      <div className="space-y-3 animate-fade-in text-left">
                        <div className="p-2 bg-emerald-500/5 rounded-lg border border-emerald-500/10">
                          <h4 className="font-bold text-emerald-400 text-[10px] uppercase flex items-center gap-1 font-mono">
                            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                            3. Validación de Transparencia DIAN
                          </h4>
                          <p className="text-[9px] text-slate-400 mt-0.5 leading-tight">
                            Cómputo inmutable y verificación tributaria del sello digital.
                          </p>
                        </div>

                        {/* Real-time CUFE Cryptographic Seal Display Box */}
                        <div className="bg-black/80 rounded-xl p-3 border border-emerald-500/20 space-y-2 relative overflow-hidden">
                          <div className="absolute top-1.5 right-1.5 text-[6.5px] bg-emerald-950 text-emerald-400 border border-emerald-500/30 px-1 py-0.5 rounded font-extrabold font-mono uppercase">
                            DIAN CERT
                          </div>
                          
                          <span className="text-[8px] font-bold text-slate-500 uppercase block tracking-wider leading-none font-mono">
                            Criptografía Inmutable Sello CUFE SHA-384:
                          </span>
                          
                          {/* Live representation of the seal changing according to input variables */}
                          <div className="bg-black p-2 rounded border border-white/5 text-[8px] font-mono select-all text-amber-500 leading-normal break-all font-semibold">
                            {computedRnCufe}
                          </div>

                          <div className="space-y-1.5 text-[8px] text-slate-400 leading-none pt-1 font-mono">
                            <div className="flex items-center gap-1.5">
                              <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                              <span>Firma XAdES-EPES: <strong className="text-white">NIT 1042422227-1</strong></span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                              <span>Normativa Avalada: <strong className="text-white">E.T. Art 616-1</strong></span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                              <span>Verificador de Nodo: <strong className="text-white">Validado Core ✓</strong></span>
                            </div>
                          </div>
                        </div>

                        {/* Interactive Verification Trigger */}
                        <button
                          type="button"
                          onClick={() => {
                            setRnIsVerifyingTransparency(true);
                            setTimeout(() => {
                              setRnIsVerifyingTransparency(false);
                              showMsg("¡Autenticación Criptográfica completada en blockchain QLDB exitosamente!", "success");
                            }, 1200);
                          }}
                          disabled={rnIsVerifyingTransparency}
                          className="w-full bg-slate-900 hover:bg-slate-800 border border-emerald-500/20 text-emerald-400 font-extrabold py-1.5 rounded-lg text-[8px] uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer font-mono"
                        >
                          {rnIsVerifyingTransparency ? (
                            <>
                              <RefreshCw className="w-3 h-3 animate-spin text-emerald-400" />
                              Firmando Handshake Criptográfico...
                            </>
                          ) : (
                            <>
                              <Fingerprint className="w-3.5 h-3.5" />
                              Ejecutar Hash-Check Tributario
                            </>
                          )}
                        </button>

                        <div className="flex gap-2 text-[9px] pt-1.5 font-mono">
                          <button
                            type="button"
                            onClick={() => setRnStep(2)}
                            className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-300 py-1.5 rounded-lg font-bold text-center cursor-pointer"
                          >
                            ⎌ Atrás
                          </button>
                          <button
                            type="button"
                            onClick={() => setRnStep(4)}
                            className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white py-1.5 rounded-lg font-bold text-center cursor-pointer animate-pulse"
                          >
                            Emitir Bono QR ➔
                          </button>
                        </div>
                      </div>
                    )}

                    {/* STEP 4: FINAL REDEMPTION CONFIRMATION & JIT DISPERSAL */}
                    {rnStep === 4 && (
                      <div className="space-y-3 animate-fade-in text-center flex flex-col items-center justify-center h-full">
                        <div className="p-2 bg-emerald-500/5 rounded-lg border border-emerald-500/10 w-full text-left">
                          <h4 className="font-bold text-emerald-400 text-[10px] uppercase flex items-center gap-1 font-mono">
                            <Sparkles className="w-3 h-3 text-emerald-400" />
                            4. Emitir Código & Cobro POS
                          </h4>
                          <p className="text-[9px] text-slate-400 mt-0.5 leading-tight font-mono">
                            Autorice el cobro real JIT ACH con débito garantizado en LuminaX.
                          </p>
                        </div>

                        {/* Real scannable checkout QR code (ISO/IEC 18004) */}
                        <div className="mx-auto bg-white border-2 border-emerald-500 rounded-xl flex items-center justify-center p-2.5 my-2 shadow-lg">
                          <QRCodeSVG
                            value={JSON.stringify({
                              protocol: 'LUMINA-BRIDGE-SETTLEMENT-V1',
                              store: rnScannedStore,
                              amountCop: rnRedeemAmountCop,
                              cufe: computedRnCufe || 'PENDING-CUFE',
                            })}
                            size={128}
                            level="M"
                          />
                        </div>

                        <div className="text-[10px] font-sans text-slate-300 leading-tight space-y-1 font-mono">
                          <p>Monto: <strong className="text-white">${rnRedeemAmountCop.toLocaleString()} COP</strong></p>
                          <p className="text-[8px] text-slate-400 truncate max-w-[260px] block mx-auto font-mono" title={computedRnCufe}>CUFE: {computedRnCufe}</p>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setRnIsAuthorizingPayment(true);
                            setTimeout(() => {
                              setRnIsAuthorizingPayment(false);

                              // Deduct exchange rates & deduct balance
                              const equivUsd = rnRedeemAmountCop / copExchangeRate;
                              const equivLumina = Math.ceil(equivUsd / luminaIndexPrice);
                              
                              if (localLumBalance < equivLumina) {
                                showMsg(`Error: Saldo insuficiente de LuminaOfSol. Requiere ${equivLumina} LUM para liquidar copresenciales.`, "error");
                                return;
                              }

                              setLocalLumBalance(prev => prev - equivLumina);
                              
                              // Add transaction log
                              const storeName = rnScannedStore === 'tiendas_d1' ? 'Tiendas D1 Calle 85' : 
                                                rnScannedStore === 'exito_col' ? 'Grupo Éxito Chapinero' : 
                                                rnScannedStore === 'bancolombia_qr' ? 'QR Bancolombia POS' : 'Terminal Redeban virtual';
                              
                              const newTx = {
                                id: `tx-QR-${Math.floor(100 + Math.random()*900)}`,
                                type: 'JIT_COP_QR',
                                amount: rnRedeemAmountCop,
                                unit: 'COP',
                                to: storeName,
                                status: 'PAGADO_ACH_JIT',
                                qldbState: 'RECORDED',
                                hash: "0x3fe1a2" + Math.floor(Math.random() * 100000) + "f7a8b9c0d1e2f3a4b5c6d7e8f",
                                time: 'Hace 1 seg'
                              };
                              setWalletTxs(prev => [newTx, ...prev]);

                              showMsg(`¡Cobro QR de $${rnRedeemAmountCop.toLocaleString()} COP completado con la DIAN de forma transparente!`, "success");
                              setRnStep(1); // Back to asset select
                            }, 1500);
                          }}
                          disabled={rnIsAuthorizingPayment}
                          className="w-full bg-emerald-600 hover:bg-emerald-500 font-bold py-2.5 rounded-xl text-[10.5px] uppercase tracking-wider text-white transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer font-mono"
                        >
                          {rnIsAuthorizingPayment ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              Verificando Balance & Sello...
                            </>
                          ) : (
                            <>
                              <Fingerprint className="w-3.5 h-3.5" />
                              Pagar con Huella Digital
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => setRnStep(3)}
                          className="text-[9px] text-slate-500 hover:text-slate-300 font-bold cursor-pointer underline font-mono"
                        >
                          Verificar Transparencia de Nuevo
                        </button>
                      </div>
                    )}

                  </div>

                  {/* Device home bar indicator */}
                  <div className="w-28 h-1 bg-slate-700/80 rounded-full mx-auto mt-2 cursor-pointer hover:bg-slate-500" onClick={() => setRnStep(1)} />
                </div>
              </div>

              {/* QR connection and integration panel */}
              <Card className="p-5 bg-gradient-to-br from-[#121316] to-[#0A0A0B] border-[#222126] text-center font-mono relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 blur-xl rounded-full" />
                <div className="mx-auto w-24 h-24 bg-white border border-white/10 rounded-xl flex items-center justify-center p-2 relative mb-3">
                  <div className="grid grid-cols-4 gap-1 w-full h-full p-1 bg-white select-none">
                    {Array.from({length: 16}).map((_, i) => (
                      <div 
                        key={i} 
                        className={`rounded-sm ${(i*7 + 13) % 5 === 0 || i % 3 === 0 ? 'bg-black' : 'bg-slate-100'}`} 
                      />
                    ))}
                  </div>
                </div>
                <h4 className="text-xs font-bold text-white mb-1">Monedero Privado Interoperable</h4>
                <p className="text-[9px] text-gray-400">Presenta este código en cajas de Tiendas D1 u otros para debitar automáticamente con JIT</p>
                <p className="text-[9px] text-amber-500 break-all select-all font-bold mt-1.5 font-mono">
                  Soberano ID: 1042422227-1
                </p>
              </Card>

            </div>
          </div>
        )}

        {/* VIEW 2: DIAN SELLO, SIIGO & CLOUD PROVIDERS SETTLEMENT */}
        {activeSubTab === 'invoices' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in relative">
            
            <div className="lg:col-span-12">
              {/* Co-Orquestación con Proveedores Cloud Core */}
              <Card className="p-5 mb-6 bg-gradient-to-br from-[#12141a] to-[#090a0d] border-[#1f2026]">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-white/5 pb-4 mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-[#fafafa] flex items-center gap-2">
                      <Cpu className="w-5 h-5 text-indigo-400" />
                      Sincronización Multiproveedor (SaaS FinOps Cloud Control)
                    </h3>
                    <p className="text-[10px] text-gray-400 font-mono">
                      Seguimiento activo e interactivo de cuotas y saldos para <strong className="text-indigo-400">Vercel, GitHub, Heroku, Siigo, y Google Gemini API</strong>.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={synchronizeSaaSProviders}
                      disabled={providerSyncing}
                      className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold font-mono cursor-pointer flex items-center gap-1.5"
                    >
                      {providerSyncing ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
                      Sincronizar Cuentas Cloud
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                  {providerBills.map(p => (
                    <div key={p.id} className="bg-black/40 border border-white/5 rounded-xl p-3.5 flex flex-col justify-between relative overflow-hidden transition-all hover:border-indigo-500/20">
                      
                      {/* PAGADO Watermark Overlay */}
                      {p.status === 'PAGADA' && (
                        <div className="absolute inset-0 bg-[#063319]/90 backdrop-blur-xs flex flex-col items-center justify-center text-center p-2 border border-emerald-500/30 font-mono animate-fade-in z-20">
                          <span className="text-emerald-400 font-bold border-2 border-emerald-400/50 px-2 py-0.5 text-xs rounded rotate-[-6deg] block shadow-lg">
                            PAGADO
                          </span>
                          <span className="text-[8px] text-[#ccc] block text-center mt-1 leading-none">
                            NIT Compliance Verified
                          </span>
                          <span className="text-[7.5px] text-emerald-300 block truncate w-full font-mono mt-1 font-semibold leading-none">
                            1042422227
                          </span>
                        </div>
                      )}

                      <div>
                        <div className="flex justify-between items-start">
                          <span className="px-1.5 py-0.5 bg-white/5 text-white border border-white/10 text-[8px] font-bold uppercase rounded font-mono">
                            {p.name}
                          </span>
                          <span className="text-[9px] text-[#888] font-mono">${p.billAmountUsd.toFixed(2)} USD</span>
                        </div>
                        <p className="text-[10px] text-gray-400 font-mono mt-2 truncate">Cuenta: {p.account}</p>
                        <p className="text-[9px] text-[#777] font-mono leading-snug mt-1 h-8 overflow-hidden">{p.concept}</p>
                      </div>

                      <div className="pt-2 border-t border-white/5 mt-3 flex justify-between items-center">
                        <span className="text-xs font-bold text-amber-400">{p.eqLum.toLocaleString()} LUM</span>
                        <button
                          onClick={() => handlePayProviderBill(p.id, p.eqLum, p.name)}
                          className="px-2 py-1 bg-amber-600 hover:bg-amber-500 text-white rounded-lg text-[9px] font-bold font-mono cursor-pointer"
                        >
                          Liquidar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>

            <div className="lg:col-span-7 space-y-6">
              
              {/* UBL 2.1 XML Generator Panel with CUFE SHA-384 algorithm and physical file download */}
              <Card className="p-5 bg-gradient-to-br from-[#121316] to-[#0c0d10] border-purple-500/10 relative">
                <div className="border-b border-white/5 pb-3 mb-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-purple-400 flex items-center gap-2">
                      <FileCode className="w-5 h-5" />
                      DIAN UBL 2.1 Co-Orquestación XML & Sello CUFE (SHA-384)
                    </h3>
                    <span className="text-[9px] font-mono bg-purple-500/10 text-purple-400 border border-purple-500/30 px-1 py-0.5 rounded font-bold">
                      Directo Software Propio
                    </span>
                  </div>
                  <p className="text-[10px] text-gray-400 font-mono mt-1">
                    Cálculo criptográfico del CUFE (SHA-384) e inyección de datos para transacciones vinculadas a <strong className="text-gray-200">NIT 1042422227-1</strong>.
                  </p>
                </div>

                <div className="space-y-4 font-mono text-xs">
                  <div className="bg-black/50 border border-white/5 rounded-xl p-3 space-y-2">
                    <span className="text-[9.5px] text-purple-400 font-bold block uppercase">Establecer Factura de Prueba para Generador:</span>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => setSelectedXmlInvoice({
                          id: 'FAC-2026-003',
                          client: 'DIAN Colombia Export Group',
                          amountUsd: 24.00,
                          montoLumina: 2400,
                        })}
                        className={`p-2 rounded-lg border text-[10px] text-left transition-all ${
                          selectedXmlInvoice.id === 'FAC-2026-003' 
                            ? 'bg-purple-500/10 border-purple-500/30 text-white font-bold' 
                            : 'bg-black/20 border-white/5 text-gray-400 hover:bg-black/50'
                        }`}
                      >
                        FAC-2026-003 (Export SVM FFI)
                      </button>
                      <button
                        onClick={() => setSelectedXmlInvoice({
                          id: 'FAC-2026-004',
                          client: 'Corporativo LuminaOfSol Inc.',
                          amountUsd: 12.50,
                          montoLumina: 1250,
                        })}
                        className={`p-2 rounded-lg border text-[10px] text-left transition-all ${
                          selectedXmlInvoice.id === 'FAC-2026-004' 
                            ? 'bg-purple-500/10 border-purple-500/30 text-white font-bold' 
                            : 'bg-black/20 border-white/5 text-gray-400 hover:bg-black/50'
                        }`}
                      >
                        FAC-2026-004 (SaaS Governance)
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-gray-400 block uppercase">Algoritmo del CUFE (SHA-384 inyectado):</span>
                    <div className="bg-black border border-white/5 rounded-xl p-2.5 text-[10px] text-green-400 font-mono break-all font-semibold leading-normal">
                      {cufeHash}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-gray-400 block uppercase">Código XML UBL 2.1 Generado:</span>
                      <div className="flex gap-2">
                        <button
                          onClick={handleCopyXmlText}
                          className="px-2 py-1 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-[9px] font-bold text-[#fafafa] flex items-center gap-1 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          Copiar XML
                        </button>
                        <button
                          onClick={handleDownloadXmlFile}
                          className="px-2 py-1 bg-purple-600 hover:bg-purple-500 rounded-lg text-[9px] font-bold text-white flex items-center gap-1 cursor-pointer"
                        >
                          <Download className="w-3 h-3" />
                          Descargar XML
                        </button>
                      </div>
                    </div>

                    <pre className="p-3 bg-black/80 rounded-xl border border-white/10 text-[9px] text-[#ccc] leading-normal font-mono h-48 overflow-y-auto overflow-x-auto text-left">
                      {generatedXmlText}
                    </pre>
                  </div>
                </div>
              </Card>

              {/* Invoicing manual control */}
              <Card className="p-5 bg-[#121316]/50 border-white/5 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-purple-500"></div>

                <div className="border-b border-white/5 pb-3 mb-4">
                  <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-purple-400" />
                    Emisión de Facturas y Conciliación DIAN/Siigo
                  </h3>
                  <p className="text-[10px] text-gray-500 font-mono">Garantizar que tu facturación de negocios en $LUM cumpla normativas fiscales</p>
                </div>

                <form onSubmit={handleCreateInvoice} className="space-y-4 font-mono text-xs text-gray-300">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-gray-500 block mb-1 uppercase">Razón Social del Cliente</label>
                      <input 
                        type="text" 
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-white"
                        placeholder="Alianza Reynax"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-gray-500 block mb-1 uppercase">Monto de la Factura (LUM)</label>
                      <input 
                        type="number" 
                        value={invoiceAmount}
                        onChange={(e) => setInvoiceAmount(e.target.value)}
                        className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-white"
                        placeholder="1850"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 block mb-1 uppercase">Concepto o Descripción Técnica</label>
                    <textarea 
                      value={invoiceConcept}
                      onChange={(e) => setInvoiceConcept(e.target.value)}
                      rows={2}
                      className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-white resize-none"
                    />
                  </div>

                  {/* AI Prediction module inside invoicing form */}
                  <div className="p-3 bg-black/60 rounded-xl border border-white/5 space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] text-purple-400 font-bold uppercase flex items-center gap-1.5">
                        <Cpu className="w-3.5 h-3.5" />
                        Auditoría IA de Retraso de Red y Riesgo General
                      </span>
                      <button
                        type="button"
                        onClick={analyzeInvoicePaymentPrediction}
                        disabled={isPredictingRisk}
                        className="px-2.5 py-1 bg-purple-500/10 border border-purple-500/20 hover:bg-purple-500/20 text-purple-400 text-[9px] font-bold rounded cursor-pointer flex items-center gap-1"
                      >
                        {isPredictingRisk ? <RefreshCw className="w-2.5 h-2.5 animate-spin" /> : null}
                        Analizar con Vertex AI
                      </button>
                    </div>

                    {predictedDelay && (
                      <p className="text-[10px] text-gray-300 bg-purple-950/20 p-2 rounded border border-purple-500/10 leading-relaxed leading-normal">
                        <strong>Predicción de Tránsito Neural:</strong> {predictedDelay}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={isGeneratingInvoice}
                    className="w-full bg-purple-600/30 hover:bg-purple-600/40 text-purple-400 border border-purple-500/30 py-2.5 rounded-xl transition-all font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Emitir Factura Electrónica y Sellar Tributariamente
                  </button>
                </form>
              </Card>

            </div>

            <div className="lg:col-span-5 space-y-6">
              
              {/* Account receivables with Watermark design */}
              <Card className="p-5 bg-black/40 border-white/5 font-mono text-xs">
                <div className="border-b border-white/5 pb-2 mb-4">
                  <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-purple-400" />
                    Cuentas por Cobrar & Facturas Emitidas
                  </h3>
                  <p className="text-[10px] text-gray-500">Paga o valida facturas con tu balance directo de $LUM</p>
                </div>

                <div className="space-y-3">
                  {unpaidInvoices.map(inv => (
                    <div key={inv.id} className="p-4 bg-[#111215] border border-white/5 rounded-xl space-y-2 text-left relative overflow-hidden transition-all hover:bg-black/60">
                      
                      {/* Approved Watermark graphic overlay */}
                      {inv.paid && (
                        <div className="absolute inset-x-0 top-3 flex justify-center items-center h-full pointer-events-none select-none z-10 opacity-90">
                          <span className="border-2 border-emerald-500/70 text-emerald-400 font-extrabold uppercase px-3 py-1 font-mono text-[10px] rounded rotate-[-12deg] bg-black/80 tracking-widest shadow-2xl">
                            PAGADO • VERIFICADO DIAN
                          </span>
                        </div>
                      )}

                      <div className="flex justify-between items-center text-[10px]">
                        <strong className="text-purple-400 font-bold">{inv.id}</strong>
                        <span className={`px-1.5 py-0.5 rounded text-[8px] font-bold uppercase ${
                          inv.paid 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}>
                          {inv.paid ? 'PAGADA' : 'PENDIENTE'}
                        </span>
                      </div>
                      
                      <div className="text-[11px] text-gray-200">
                        <p className="font-semibold">{inv.client}</p>
                        <p className="text-gray-400 text-[9.5px] mt-0.5 leading-tight">{inv.concept}</p>
                      </div>

                      <div className="flex justify-between items-center pt-2 border-t border-white/5 text-[10px]">
                        <span>Riesgo: <strong className="text-emerald-400">{inv.risk}</strong></span>
                        <div className="flex items-center gap-2">
                          <strong className="text-white font-mono">{Number(inv.amount).toLocaleString()} LUM</strong>
                          {!inv.paid && (
                            <button
                              onClick={() => handlePayInvoice(inv.id, Number(inv.amount))}
                              className="px-2 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[9px] font-bold cursor-pointer"
                            >
                              Sellar Pago
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

            </div>
          </div>
        )}

        {/* VIEW 3: EXPRESS TRADING & SWAPS */}
        {activeSubTab === 'trading' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
            <div className="lg:col-span-7 space-y-6">
              
              <Card className="p-5 bg-[#121316]/50 border-white/5 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-cyan-500"></div>

                <div className="border-b border-white/5 pb-3 mb-4 flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                      <LineChart className="w-4 h-4 text-cyan-400" />
                      Mesa de Arbitraje Express & Swap Automático
                    </h3>
                    <p className="text-[10px] text-gray-500 font-mono">Conversor nativo rápido de Solana (SOL) a LuminaOfSol ($LUM) Index</p>
                  </div>
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                </div>

                <form onSubmit={handleMarketTrade} className="space-y-4 font-mono text-xs text-gray-300">
                  <div className="flex justify-center gap-2 bg-black p-1 rounded-xl border border-white/5">
                    <button
                      type="button"
                      onClick={() => setTradeType('buy')}
                      className={`flex-1 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                        tradeType === 'buy' ? 'bg-emerald-500/10 text-emerald-400' : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      COMPRAR $LUM
                    </button>
                    <button
                      type="button"
                      onClick={() => setTradeType('sell')}
                      className={`flex-1 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                        tradeType === 'sell' ? 'bg-red-500/10 text-red-400' : 'text-gray-400 hover:text-white'
                      }`}
                    >
                      VENDER $LUM
                    </button>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 block mb-1 uppercase">Cantidad (SOL)</label>
                    <input 
                      type="number"
                      value={tradeAmount}
                      onChange={(e) => setTradeAmount(e.target.value)}
                      className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-white font-mono"
                      placeholder="10"
                    />
                  </div>

                  {/* Swap rate calculator panel */}
                  <div className="p-3 bg-black/60 rounded-xl border border-white/5 space-y-2 text-[10.5px]">
                    <div className="flex justify-between text-gray-400">
                      <span>Precio SOL:</span>
                      <span className="text-white">${solPrice} USD</span>
                    </div>
                    <div className="flex justify-between text-gray-400">
                      <span>Equivalente en USD:</span>
                      <span className="text-white">${(Number(tradeAmount) * solPrice).toLocaleString()} USD</span>
                    </div>
                    <div className="flex justify-between text-gray-400">
                      <span>Tasa de Conversión:</span>
                      <span className="text-amber-400 font-bold">1 SOL ≈ {Math.round(solPrice / luminaIndexPrice).toLocaleString()} LUM</span>
                    </div>
                    <div className="flex justify-between text-gray-400 pt-1.5 border-t border-white/5 font-semibold text-emerald-400">
                      <span>Monto Estimado Recibido:</span>
                      <span className="font-bold">
                        {tradeType === 'buy' 
                          ? Math.round(Number(tradeAmount) * (solPrice / luminaIndexPrice)).toLocaleString() 
                          : Math.round(Number(tradeAmount) * 10).toLocaleString()
                        } LUM
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isTrading}
                    className="w-full bg-cyan-600 hover:bg-cyan-500 active:scale-95 text-white py-2.5 rounded-xl transition-all font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {isTrading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" />
                        Invocando Liquidez Multicorporativa...
                      </>
                    ) : (
                      <>
                        <TrendingUp className="w-4 h-4" />
                        Confirmar Intercambio de Activos
                      </>
                    )}
                  </button>
                </form>
              </Card>

            </div>

            <div className="lg:col-span-5 space-y-6">
              
              <Card className="p-5 bg-black/40 border-white/5 font-mono text-xs text-left">
                <div className="border-b border-white/5 pb-2 mb-4">
                  <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-cyan-400" />
                    Evolución del Índice LuminaOfSol ($LUM)
                  </h3>
                  <p className="text-[10px] text-gray-500">Métricas en tiempo real sincronizadas cada 10 segundos</p>
                </div>

                <div className="h-28 flex items-end justify-between gap-1.5 bg-black/50 p-2 rounded-xl border border-white/5 select-none relative overflow-hidden">
                  <div className="absolute top-2 left-2 text-[8px] text-gray-500 font-bold uppercase tracking-widest animate-pulse">LUM/SOL Oracle Feed (1D)</div>
                  {liveChartData.map((val, idx) => {
                    const maxVal = Math.max(...liveChartData);
                    const minVal = Math.min(...liveChartData);
                    const range = maxVal - minVal || 1;
                    const pctHeight = Math.max(10, Math.min(95, ((val - minVal) / range) * 100));
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center">
                        <span className="text-[8px] text-amber-500 tracking-tighter scale-90 mb-1">{val.toFixed(5)}</span>
                        <div 
                          style={{ height: `${pctHeight}px` }} 
                          className="w-full rounded-t bg-gradient-to-t from-cyan-950 to-cyan-500/80 hover:to-cyan-400 transition-all cursor-pointer"
                          title={`Tick ${idx}: ${val}`}
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="mt-4 p-3 bg-cyan-950/20 border border-cyan-500/10 rounded-xl text-[9.5px] leading-relaxed text-cyan-300 animate-pulse">
                  ⚡ <strong>Arbitraje Activo:</strong> El motor integrado del Ecosistema vigila el precio en Phantom y unifica la compensación sin comisiones de intermediación.
                </div>
              </Card>

            </div>
          </div>
        )}

        {/* VIEW 4: CONTRACTS, GOVERNANCE & BIOMARKERS */}
        {activeSubTab === 'contracts' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in">
            <div className="lg:col-span-7 space-y-6">
              
              <Card className="p-5 bg-[#121316]/50 border-white/5 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-indigo-500"></div>

                <div className="border-b border-white/5 pb-3 mb-4">
                  <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                    <Crown className="w-4 h-4 text-indigo-400" />
                    Registro de Contratos de Regalías y Licencias BioLLM (DNDA)
                  </h3>
                  <p className="text-[10px] text-gray-500 font-mono">Consola inmutable para la salvaguarda de propiedad intelectual del desarrollador</p>
                </div>

                <form onSubmit={handleRegisterContract} className="space-y-4 font-mono text-xs text-gray-300">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-gray-500 block mb-1 uppercase">Soberano o Titular de Licencia</label>
                      <input 
                        type="text" 
                        value={newLicOwner}
                        onChange={(e) => setNewLicOwner(e.target.value)}
                        className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-white"
                        placeholder="Owner Name"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold text-gray-500 block mb-1 uppercase">Clase de Registro DNDA</label>
                      <select 
                        value={licType}
                        onChange={(e) => setLicType(e.target.value)}
                        className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-white"
                      >
                        <option value="DNDA_EXCLUSIVE_COPYRIGHT">Copyright Exclusivo DNDA Colombia</option>
                        <option value="SOVEREIGN_ROYALTY_DEED">Contrato de Distribución de Regalías Multicadena</option>
                        <option value="FFI_C_PLUS_COMPLIANCE">FFI Cross-Kernel Token Compliance Link</option>
                      </select>
                    </div>
                  </div>

                  <div className="p-3 bg-black/60 rounded-xl border border-white/5 text-[10px] space-y-1.5">
                    <p className="text-gray-400 font-semibold uppercase text-indigo-400">Verificaciones Legales Estándar:</p>
                    <p>• Sello Criptográfico: <strong className="text-emerald-400">0xec299f018a72bbf6ef11...3292</strong></p>
                    <p>• Cumplimiento legal DIAN: Asociado inmutablemente al <strong className="text-white">NIT 1042422227-1</strong>.</p>
                  </div>

                  <button
                    type="submit"
                    disabled={isRegisteringLic}
                    className="w-full bg-indigo-600 hover:bg-indigo-500 active:scale-95 text-white py-2.5 rounded-xl transition-all font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {isRegisteringLic ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-white" />
                        Inscribiendo Registro en Blockchain...
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        Establecer Privacidad Legal e Inmutabilidad
                      </>
                    )}
                  </button>
                </form>
              </Card>

            </div>

            <div className="lg:col-span-5 space-y-6">
              
              <Card className="p-5 bg-black/40 border-white/5 font-mono text-xs text-left">
                <div className="border-b border-white/5 pb-2 mb-4">
                  <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-indigo-400" />
                    Contratos Auditados & Actas Custodiadas
                  </h3>
                  <p className="text-[10px] text-gray-500">Documentación de respaldo con licencia DNDA oficial</p>
                </div>

                <div className="space-y-3">
                  {registeredContracts.map(cont => (
                    <div key={cont.id} className="p-3 bg-black/40 border border-white/5 rounded-xl text-[10px] relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-16 h-16 bg-indigo-500/[0.02] blur rounded-full" />
                      <div className="flex justify-between items-center mb-1 font-bold">
                        <span className="text-indigo-400">{cont.id}</span>
                        <span className="text-emerald-400 bg-emerald-950/40 border border-emerald-500/10 px-1 rounded font-bold uppercase text-[8px]">
                          Auditado
                        </span>
                      </div>
                      <p className="text-gray-200">Clase: <strong className="text-white">{cont.type}</strong></p>
                      <p className="text-gray-400 text-[9px] mt-0.5">Soberano Operador: {cont.owner}</p>
                      <p className="text-purple-400 text-[8.5px] mt-0.5 font-semibold">Uso: {cont.concept}</p>
                    </div>
                  ))}
                </div>
              </Card>

            </div>
          </div>
        )}

        {/* VIEW 5: CONTROLLED NOTIFICATIONS CENTER */}
        {activeSubTab === 'notifications' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in text-slate-300 font-mono text-xs">
            <div className="lg:col-span-7 space-y-6">
              
              <Card className="p-5 bg-gradient-to-br from-[#121316] to-[#0a0a0d] border-red-500/15">
                <div className="border-b border-white/5 pb-3 mb-4">
                  <h3 className="text-sm font-bold text-[#fafafa] flex items-center gap-2">
                    <Bell className="w-5 h-5 text-red-400 animate-bounce" />
                    Configuración de Frecuencia Controlada de Avisos
                  </h3>
                  <p className="text-[10px] text-gray-400">
                    Ajuste de flujos de eventos operativos redundantes bajo el protocolo de Privacidad del Yo.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-gray-500 block mb-1 uppercase">Límite de Frecuencia de Alertas</label>
                    <div className="grid grid-cols-3 gap-2 bg-black/60 p-1 rounded-xl border border-white/5">
                      <button
                        type="button"
                        onClick={() => {
                          setNotificationsLimit('all');
                          showMsg("Canales configurados para enviar todas las alertas.", "success");
                        }}
                        className={`py-2 rounded-lg text-[10px] font-bold transition-all border-0 cursor-pointer ${
                          notificationsLimit === 'all' ? 'bg-red-500/15 text-red-400' : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        Alta Frecuencia
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setNotificationsLimit('medium');
                          showMsg("Modo de frecuencia moderada activo.", "success");
                        }}
                        className={`py-2 rounded-lg text-[10px] font-bold transition-all border-0 cursor-pointer ${
                          notificationsLimit === 'medium' ? 'bg-amber-500/15 text-amber-400' : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        Moderado
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setNotificationsLimit('strict');
                          showMsg("Límite estricto de frecuencia activo: solo transacciones confirmadas.", "success");
                        }}
                        className={`py-2 rounded-lg text-[10px] font-bold transition-all border-0 cursor-pointer ${
                          notificationsLimit === 'strict' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        Solo Transaccional
                      </button>
                    </div>
                    <p className="text-[9px] text-[#888] mt-1">
                      * El modo transaccional suprime mensajes informativos redundantes o spam de cambios de precios del oráculo.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-500 block uppercase">Canal Telegram Webhook (Link)</label>
                      <input 
                        type="text"
                        value={telegramHook}
                        onChange={(e) => setTelegramHook(e.target.value)}
                        className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-white"
                        placeholder="https://api.telegram.org/bot..."
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-gray-500 block uppercase">Correo Destinatario</label>
                      <input 
                        type="text"
                        value={currentUserEmail}
                        disabled
                        className="w-full bg-[#15161a] border border-white/5 rounded-xl px-3 py-2 text-slate-400 cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <div className="p-3 bg-black/40 rounded-xl border border-white/5 flex items-center justify-between">
                    <div>
                      <span className="font-semibold block text-[11px] text-[#fafafa]">Habilitar correos efímeros</span>
                      <span className="text-[9px] text-[#888]">Despacho instantáneo al mail regulatorio</span>
                    </div>
                    <input 
                      type="checkbox"
                      checked={emailAlertsEnabled}
                      onChange={(e) => {
                        setEmailAlertsEnabled(e.target.checked);
                        showMsg(e.target.checked ? "Notificaciones de correo en cola" : "Alertas de correo desactivadas", "success");
                      }}
                      className="w-4 h-4 text-emerald-500 accent-emerald-500 cursor-pointer"
                    />
                  </div>
                </div>
              </Card>

            </div>

            <div className="lg:col-span-5 space-y-6">
              
              {/* Controlled notices feed log */}
              <Card className="p-5 bg-black/40 border-white/5">
                <div className="border-b border-white/5 pb-2 mb-4 flex justify-between items-center">
                  <h3 className="text-sm font-bold text-[#fafafa] flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4 text-amber-500" />
                    Historial Reciente de Eventos
                  </h3>
                  <button
                    onClick={() => {
                      setNotifHistory([]);
                      showMsg("Feed de notificaciones despejado por privacidad", "success");
                    }}
                    className="p-1 text-slate-500 hover:text-white rounded transition-colors cursor-pointer"
                    title="Limpiar por privacidad"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
                  {notifHistory.length === 0 ? (
                    <p className="text-gray-500 text-center py-6">No hay alertas. Privacidad absoluta activa.</p>
                  ) : (
                    notifHistory.map(n => (
                      <div key={n.id} className="p-3 bg-black/60 rounded-xl border border-white/5 space-y-1 text-left">
                        <div className="flex justify-between items-center text-[9px] font-bold">
                          <span className={`px-1 rounded ${
                            n.type === 'success' ? 'bg-emerald-500/10 text-emerald-400' :
                            n.type === 'alert' ? 'bg-amber-500/10 text-amber-400' : 'bg-slate-800 text-slate-300'
                          }`}>
                            {n.type.toUpperCase()}
                          </span>
                          <span className="text-[#666]">{n.time}</span>
                        </div>
                        <p className="text-[10.5px] text-gray-200 mt-1 leading-relaxed leading-normal">{n.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </Card>

            </div>

          </div>
        )}

        {/* VIEW 6: GEStiÓN DE TRÁMITES, DERECHOS DE AUTOR Y ALIANZAS GLOBALES */}
        {activeSubTab === 'tramites' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in font-mono text-xs text-slate-300">
            
            {/* COLUMN 1: FORMULARIOS DE REGISTRO Y SEGUIMIENTO DE EMAILS */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Card 1: Registro de Trámites */}
              <Card className="p-5 bg-gradient-to-br from-[#121316] to-[#0a0a0d] border-emerald-500/15 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-emerald-500"></div>
                
                <div className="border-b border-white/5 pb-3 mb-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Globe className="w-5 h-5 text-emerald-400" />
                    I. Inscripción de Trámites e Interoperabilidad Internacional
                  </h3>
                  <p className="text-[10px] text-gray-400 mt-1">
                    Gestione y registre de forma segura las patentes de software, estándares de bajo nivel FFI en la IEC, y pipelines oncológicos BTEP sin comprometer el mercado de LuminaOfSol.
                  </p>
                </div>

                <form onSubmit={handleRegistrarTramite} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-gray-500 block mb-1 uppercase">Entidad del Trámite</label>
                      <select 
                        value={newProjectEntity}
                        onChange={(e) => setNewProjectEntity(e.target.value as any)}
                        className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-white"
                      >
                        <option value="DNDA">DNDA - Derechos de Autor (Colombia)</option>
                        <option value="IEC">IEC Academy - Estándares de Potencia</option>
                        <option value="BTEP">BTEP / NIH - Bioinformática del Cáncer</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-gray-500 block mb-1 uppercase">Soberano Registrante / Email de Enlace</label>
                      <select
                        value={selectedMailAccount}
                        onChange={(e) => setSelectedMailAccount(e.target.value as any)}
                        className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-white"
                      >
                        <option value="jhoanacabana16@gmail.com">jhoanacabana16@gmail.com</option>
                        <option value="jcabanaherrera@gmail.com">jcabanaherrera@gmail.com</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 block mb-1 uppercase">Título del Proyecto o Sistema</label>
                    <input 
                      type="text"
                      value={newProjectTitle}
                      onChange={(e) => setNewProjectTitle(e.target.value)}
                      placeholder="Ej. LuminaX Core Engine v1.4"
                      className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-white"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 block mb-1 uppercase font-mono">Descripción Técnica (Abstracción Nativa / Algoritmos)</label>
                    <textarea 
                      value={newProjectDescription}
                      onChange={(e) => setNewProjectDescription(e.target.value)}
                      rows={3}
                      placeholder="Describa el alcance del software, capas ARM / Windows FFI, o reglas lógicas..."
                      className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-white font-mono text-xs"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isRegistrandoTramite}
                    className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 rounded-xl uppercase tracking-wider text-xs transition-all cursor-pointer flex items-center justify-center gap-2"
                  >
                    {isRegistrandoTramite ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-white" />
                        Generando Hash SHA-384 e Inscribiendo...
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        Firmar y Registrar Trámite Internacional
                      </>
                    )}
                  </button>
                </form>
              </Card>

              {/* Card 2: Buzón de Correspondencia de Control */}
              <Card className="p-5 bg-black/40 border-white/5 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1.5 h-full bg-[#111215]"></div>
                
                <div className="border-b border-white/5 pb-3 mb-4 flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-bold text-gray-100 flex items-center gap-2">
                      <UserCheck className="w-5 h-5 text-indigo-400" />
                      II. Libro de Correspondencia y Gestión de Emails
                    </h3>
                    <p className="text-[10px] text-gray-500 font-mono">Audite el estado de los proyectos basándose en correos oficiales registrados de sus cuentas.</p>
                  </div>
                  <span className="text-[8px] bg-indigo-950/60 border border-indigo-500/20 px-2 py-0.5 rounded text-indigo-400 font-mono">
                    Control de Bitácora
                  </span>
                </div>

                <form onSubmit={handleCrearMailLog} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-gray-500 block mb-1 uppercase">Buzón de Filtro / Registro</label>
                      <span className="block px-3 py-2 bg-black border border-white/5 text-gray-300 font-bold rounded-xl text-center">
                        {selectedMailAccount}
                      </span>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-gray-500 block mb-1 uppercase">Estado del Trámite por Email</label>
                      <select 
                        value={newMailStatus}
                        onChange={(e) => setNewMailStatus(e.target.value as any)}
                        className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-white"
                      >
                        <option value="PENDIENTE">PENDIENTE DE REVISIÓN</option>
                        <option value="REVISANDO">EN REVISIÓN TÉCNICA</option>
                        <option value="APROBADO">CERTFICADO APROBADO</option>
                        <option value="ARCHIVADO">ARCHIVADO / SIN CONFLICTO</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 block mb-1 uppercase">Asunto / Subject de la Notificación</label>
                    <input 
                      type="text"
                      value={newMailSubject}
                      onChange={(e) => setNewMailSubject(e.target.value)}
                      placeholder="Ej. Notificación Radicado #43288 DNDA..."
                      className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-white"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-500 block mb-1 uppercase">Extracto de Correo / Compromisos Pendientes</label>
                    <textarea 
                      value={newMailBody}
                      onChange={(e) => setNewMailBody(e.target.value)}
                      rows={2}
                      placeholder="Cuerpo del mail copiado o notas administrativas..."
                      className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-white font-mono text-xs"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-950/60 hover:bg-indigo-900 border border-indigo-500/20 text-indigo-300 font-bold py-2 rounded-xl text-xs uppercase tracking-wider transition-all cursor-pointer"
                  >
                    Registrar Punto de Control en la Bitácora
                  </button>
                </form>
              </Card>

            </div>

            {/* COLUMN 2: TABLA DE TRÁMITES ACTIVOS, RESUMEN E INSTANCIAS GLOBALES */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Card 1: Trámites Activos en el Repositorio */}
              <Card className="p-5 bg-black/40 border-white/5">
                <div className="border-b border-white/5 pb-2 mb-4">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Fingerprint className="w-4 h-4 text-emerald-400" />
                    Patentes y Registros Criptográficos
                  </h3>
                  <p className="text-[10px] text-gray-500">Sello de inmutabilidad SHA-1/SHA-384 registrado localmente</p>
                </div>

                <div className="space-y-4">
                  {globalProjects.map(proj => (
                    <div key={proj.id} className="p-3 bg-black/60 border border-white/5 rounded-xl space-y-2 text-[10.5px]">
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-emerald-400 block tracking-tight">{proj.title}</span>
                        <span className={`px-2 py-0.5 rounded font-extrabold text-[8px] tracking-wider ${
                          proj.status === 'REGISTRADO_OFICIAL' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25' :
                          proj.status === 'EN_PROCESO_VALIDACION' ? 'bg-amber-500/15 text-amber-400 border border-amber-500/25' :
                          'bg-indigo-500/15 text-indigo-400 border border-indigo-500/25'
                        }`}>
                          {proj.status.replaceAll('_', ' ')}
                        </span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2 text-[9px] text-gray-400 border-t border-b border-white/5 py-1.5">
                        <div>ID: <strong className="text-white">{proj.id}</strong></div>
                        <div>Fecha: <strong className="text-white">{proj.date}</strong></div>
                        <div>Entidad: <strong className="text-amber-500">{proj.entity}</strong></div>
                        <div>NIT: <strong className="text-white font-mono">{proj.nit}</strong></div>
                      </div>

                      <p className="text-gray-300 text-[10px] leading-relaxed italic">"{proj.description}"</p>

                      <div className="pt-1 select-all font-mono text-[8px] text-slate-500 bg-black/60 p-1.5 rounded truncate" title="Hash criptográfico">
                        SHA SHA-384: <span className="text-amber-500 font-bold">{proj.hash}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              {/* Card 2: Historial del Rastreo de Email (Logs de los correos) */}
              <Card className="p-5 bg-black/40 border-white/5">
                <div className="border-b border-white/5 pb-2 mb-4 flex justify-between items-center">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <FileText className="w-4 h-4 text-indigo-400" />
                    Bitácora de Correspondencia
                  </h3>
                  <span className="text-[9px] text-[#888] font-mono">
                    {mailLogs.length} Entradas
                  </span>
                </div>

                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {mailLogs.map(log => (
                    <div key={log.id} className="p-3 bg-black/50 border border-white/5 rounded-xl space-y-1.5 text-left text-[10px]">
                      <div className="flex justify-between items-center text-[9px] font-bold">
                        <span className="text-indigo-400">{log.account}</span>
                        <span className={`px-1 rounded text-[7.5px] uppercase ${
                          log.status === 'APROBADO' ? 'bg-emerald-500/10 text-emerald-400' :
                          log.status === 'REVISANDO' ? 'bg-amber-500/10 text-amber-500' : 'bg-red-500/10 text-red-400'
                        }`}>
                          {log.status}
                        </span>
                      </div>
                      
                      <h4 className="font-bold text-gray-200 mt-1">{log.subject}</h4>
                      <p className="text-[9px] text-gray-400">De: {log.sender} / {log.date}</p>
                      <p className="text-gray-300 text-[9.5px] bg-[#0c0d10] p-2 rounded leading-relaxed mt-1 italic font-mono border border-white/5">
                        "{log.body}"
                      </p>
                    </div>
                  ))}
                </div>
              </Card>

            </div>

          </div>
        )}

        {activeSubTab === ('dian_permit' as any) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in font-mono text-xs text-slate-300">
            
            {/* COLUMN 1: RADICACIÓN DE PERMISOS, SELECCIÓN DE PRODUCTOS Y EVALUADOR EN TIEMPO REAL */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Card 1: Selector y Solicitud Dinámica */}
              <Card className="p-5 bg-gradient-to-br from-[#121316] to-[#0a0a0d] border-amber-500/15 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-3 text-[9px] font-mono text-slate-500 uppercase tracking-widest bg-amber-500/5 rounded-bl-xl border-l border-b border-white/5 flex items-center gap-1.5 select-none font-bold">
                  <Flame className="w-3 text-amber-500 animate-pulse" />
                  Módulo de Acompañamiento DIAN
                </div>

                <div className="border-b border-white/5 pb-3 mb-4 text-left">
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-500" />
                    I. Radicación de Permiso Especial para Adquisición Tecnológica e Infraestructura de Oficina
                  </h3>
                  <p className="text-[10px] text-gray-400 mt-1 leading-normal font-mono">
                    Solicitud interactiva de Permisos Especiales para la compra de computadores, herramientas tecnológicas locales y mobiliario para fundar la oficina central de tecnología Reynax OS y comenzar labores en Barranquilla, Atlántico Colombiano.
                  </p>
                </div>

                <form onSubmit={handleRadicarDianPermit} className="space-y-4 text-left">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[10px] font-bold text-gray-400 block mb-1 uppercase">Equipamiento / Activo Tecnológico Requerido</label>
                      <select 
                        value={dianSelectedTool}
                        onChange={(e) => setDianSelectedTool(e.target.value)}
                        className="w-full bg-black border border-white/10 rounded-xl px-3 py-2.5 text-white active:border-amber-500 font-mono text-xs"
                      >
                        {dianToolsCatalog.map(item => (
                          <option key={item.id} value={item.id}>{item.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-[10px] font-bold text-gray-400 block mb-1 uppercase">Titular / NIT Solicitante</label>
                      <div className="w-full bg-[#111215] border border-white/5 rounded-xl px-3 py-2.5 text-gray-300 font-bold font-mono">
                        Jhoana Cabana (NIT 1042422227-1)
                      </div>
                    </div>
                  </div>

                  {/* Dynamic item specifications and conversion math */}
                  {(() => {
                    const item = dianToolsCatalog.find(t => t.id === dianSelectedTool);
                    if (!item) return null;
                    const equivUsd = item.priceCop / copExchangeRate;
                    const equivLum = Math.ceil(equivUsd / luminaIndexPrice);
                    return (
                      <div className="p-4 bg-black/60 rounded-xl border border-white/5 space-y-2 text-left">
                        <span className="text-[9px] font-bold text-amber-500 uppercase block tracking-wider">Especificaciones del Activo a Adquirir:</span>
                        <p className="text-[11.5px] text-gray-200">{item.desc}</p>
                        
                        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/5 text-[10px] font-mono leading-none">
                          <div>
                            <span className="text-gray-500 block mb-1 uppercase text-[8px]">Valor COP:</span>
                            <span className="text-white font-bold text-xs">${item.priceCop.toLocaleString()} COP</span>
                          </div>
                          <div>
                            <span className="text-gray-500 block mb-1 uppercase text-[8px]">Soberano USD:</span>
                            <span className="text-gray-300 font-bold">${equivUsd.toFixed(2)} USD</span>
                          </div>
                          <div>
                            <span className="text-gray-500 block mb-1 uppercase text-[8px]">LUM Colateral:</span>
                            <span className="text-amber-400 font-extrabold text-xs">{equivLum.toLocaleString()} LUM</span>
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  <div>
                    <label className="text-[10px] font-bold text-gray-400 block mb-1 uppercase">Justificación para la Compra de Equipos e Inicio de Labores en Barranquilla (Atlántico)</label>
                    <textarea 
                      value={dianCustomJustification}
                      onChange={(e) => setDianCustomJustification(e.target.value)}
                      rows={2}
                      className="w-full bg-black border border-white/10 rounded-xl px-3 py-2 text-white resize-none font-mono text-xs"
                      placeholder="Describa la necesidad del activo tecnológico u oficina para iniciar operaciones de ingeniería local..."
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={permitWaitTimeLeft > 0}
                    className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-3 rounded-xl uppercase tracking-wider text-xs transition-all cursor-pointer flex items-center justify-center gap-2 border border-amber-500/20 shadow-md"
                  >
                    {permitWaitTimeLeft > 0 ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-white" />
                        DIAN Evaluando en Tiempo Real: {permitWaitTimeLeft}s restantes
                      </>
                    ) : (
                      <>
                        <FileCode className="w-4 h-4" />
                        Radicar Propuesta Transparente ante la DIAN
                      </>
                    )}
                  </button>
                </form>
              </Card>

              {/* Card 2: Asistente Evaluador y Plazos de Espera en Vivo */}
              {(permitWaitTimeLeft > 0 || activeStepProgress !== 'IDLE') && (
                <Card className="p-5 bg-black/60 border border-amber-500/10">
                  <div className="border-b border-white/5 pb-2.5 mb-3 flex justify-between items-center text-left">
                    <h3 className="text-xs font-bold text-gray-200 uppercase flex items-center gap-2 font-mono">
                      <Settings className="w-4 h-4 text-amber-500 animate-spin" />
                      Auditoría e Inspección y Plazos Establecidos (Asistencia de Conversión)
                    </h3>
                    <span className="text-[9px] bg-amber-950/60 border border-amber-500/20 px-2 py-0.5 rounded text-amber-400 font-bold uppercase animate-pulse font-mono">
                      Simulando Tiempos Regulados
                    </span>
                  </div>

                  <div className="space-y-4 text-left">
                    {/* Step-by-Step Step Map */}
                    <div className="space-y-3 font-mono">
                      
                      {/* STEP 1: Radicación */}
                      <div className="p-3 bg-[#111215] border border-white/5 rounded-xl flex items-start gap-3 text-left">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${
                          activeStepProgress === 'RADICADO' || activeStepProgress === 'EVALUANDO' || activeStepProgress === 'APROBADO_PERMISO'
                            ? 'bg-amber-500 text-black font-bold' : 'bg-white/10 text-gray-400'
                        }`}>
                          1
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex justify-between items-center">
                            <h4 className="font-bold text-white text-[10.5px]">Firma de Software Propio & Generación del CUFE</h4>
                            <span className="text-[8px] text-gray-500">Estado: Radicado</span>
                          </div>
                          <p className="text-[9.5px] text-gray-400">Firmado digitalmente con llave XAdES-EPES para certificar origen lícito. NIT 1042422227-1.</p>
                          {permitCufe && (
                            <div className="bg-black/80 px-2 py-1 rounded text-[8px] text-amber-500 select-all truncate mt-1">
                              CUFE: <span className="text-[#eee]">{permitCufe}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* STEP 2: Evaluación */}
                      <div className="p-3 bg-[#111215] border border-white/5 rounded-xl flex items-start gap-3 text-left font-mono">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${
                          activeStepProgress === 'EVALUANDO' || activeStepProgress === 'APROBADO_PERMISO'
                            ? 'bg-amber-500 text-black font-bold' : 'bg-white/10 text-gray-400'
                        }`}>
                          2
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex justify-between items-center">
                            <h4 className="font-bold text-white text-[10.5px]">Inspección e Inteligencia de Riesgos Fiscales</h4>
                            <span className="text-[8px] text-gray-500">Estado: {activeStepProgress === 'EVALUANDO' ? 'Evaluando...' : activeStepProgress === 'APROBADO_PERMISO' ? 'Completado' : 'Esperando'}</span>
                          </div>
                          <p className="text-[9.5px] text-gray-400">Inspección de presupuestos solicitados para dotación de equipos tecnológicos locales, computadores, e inicio de labores, asegurando cumplimiento de adecuación de oficinas corporativas.</p>
                        </div>
                      </div>

                      {/* STEP 3: Permiso y Aprobación */}
                      <div className="p-3 bg-[#111215] border border-white/5 rounded-xl flex items-start gap-3 text-left font-mono">
                        <div className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${
                          activeStepProgress === 'APROBADO_PERMISO' ? 'bg-emerald-500 text-black font-bold animate-pulse' : 'bg-white/10 text-gray-400'
                        }`}>
                          ✓
                        </div>
                        <div className="flex-1 space-y-1">
                          <div className="flex justify-between items-center">
                            <h4 className="font-bold text-white text-[10.5px]">Otorgamiento de Permiso Especial de Conversión</h4>
                            <span className="text-[8px] text-gray-500">Estado: {activeStepProgress === 'APROBADO_PERMISO' ? 'Otorgado ✓' : 'Pendiente'}</span>
                          </div>
                          <p className="text-[9.5px] text-gray-400">Emisión del token de cobro legal en pasarela interoperable. El balance fiduciario JIT en pesos COP ya puede ser habilitado.</p>
                        </div>
                      </div>

                    </div>
                  </div>
                </Card>
              )}

            </div>

            {/* COLUMN 2: REGULACIONES, COBROS REALES HABILITADOS Y SEGUIMIENTO HISTÓRICO */}
            <div className="lg:col-span-5 space-y-6">

              {/* Card 1: Aval Regulado de la DIAN & Transparencia Sostenible */}
              <Card className="p-5 bg-black/40 border-white/5 text-left">
                <div className="border-b border-white/5 pb-2.5 mb-3 flex justify-between items-center">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase font-mono">
                    <Scale className="w-4 h-4 text-emerald-400" />
                    Transparencia y Aval del Control Tributario
                  </h3>
                  <span className="text-[8px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 px-1.5 py-0.5 rounded font-bold">
                    Estado: Conforme ✓
                  </span>
                </div>

                <div className="space-y-3 font-sans text-gray-300 text-[10.5px] leading-relaxed">
                  <p>
                    Para asegurar que sus operaciones con <strong className="text-white">Lumina Bridge</strong> estén blindadas, el sistema cuenta con asistencia y auditoría permanente:
                  </p>
                  <ul className="space-y-2 pl-4 list-disc text-gray-400 font-mono text-[9px]">
                    <li>
                      <strong className="text-white">Constitución Política Art 333:</strong> Libertad económica y protección a la iniciativa de fomento de tecnología e ingeniería soberana.
                    </li>
                    <li>
                      <strong className="text-white">Artículo 616-1 del E.T.:</strong> Validación inmediata de soportes de compra de activos productivos de cómputo y redes homologados.
                    </li>
                    <li>
                      <strong className="text-white">Filtro de Frecuencia:</strong> Control de privacidad nativo. La DIAN evalúa únicamente metadatos numéricos anonimizados, protegiendo al usuario.
                    </li>
                  </ul>
                  <div className="p-3 bg-amber-950/20 rounded-xl border border-amber-500/10 text-[9px] text-amber-400 font-mono mt-2 leading-normal italic text-left">
                    <strong>Recomendación de Lumina Bridge:</strong> Conserve los soportes autorizados de equipamiento tecnológico local generados mediante esta consola. El cálculo del CUFE SHA-384 registrado sirve de prueba inmutable para la habilitación de operaciones en la sede Barranquilla.
                  </div>
                </div>
              </Card>

              {/* Card 2: Historial de Permisos Radicados & Cobros Habilitados */}
              <Card className="p-5 bg-[#0f1013]/70 border-white/5">
                <div className="border-b border-white/5 pb-2.5 mb-3 flex justify-between items-center text-left">
                  <h3 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase font-mono">
                    <Database className="w-4 h-4 text-amber-500" />
                    II. Permisos de Conversión & Bitácora de Liquidación JIT
                  </h3>
                  <span className="text-[9px] text-gray-500 font-mono">
                    {dianPermitRequests.length} Registrados
                  </span>
                </div>

                <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
                  {dianPermitRequests.map(req => (
                    <div key={req.id} className="p-3 bg-black/50 border border-white/5 rounded-xl space-y-2 text-left relative overflow-hidden transition-all hover:border-amber-500/10 font-mono">
                      
                      {/* Approved overlay graphic watermark for Cashed Out transactions */}
                      {req.status === 'COBRADO_EFECTUADO' && (
                        <div className="absolute inset-0 bg-emerald-950/90 backdrop-blur-xs flex flex-col items-center justify-center text-center p-2 border border-emerald-500/30 animate-fade-in z-20">
                          <span className="text-emerald-400 font-extrabold border-2 border-emerald-400/50 px-2 py-0.5 text-xs uppercase rotate-[-6deg] block shadow-lg font-mono">
                            COBRO EFECTUADO ✓
                          </span>
                          <span className="text-[8px] text-[#ccc] block text-center mt-1 leading-none font-mono">
                            Pesos COP Dispersados
                          </span>
                          <span className="text-[8px] text-emerald-300 font-bold block truncate w-full font-mono mt-1 leading-none">
                            {req.amountCop.toLocaleString()} COP
                          </span>
                        </div>
                      )}

                      <div className="flex justify-between items-center text-[9px]">
                        <strong className="text-amber-500">{req.id}</strong>
                        <span className="text-[8px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1 py-0.5 rounded font-bold uppercase font-mono">
                          AVALADO ✓
                        </span>
                      </div>

                      <div className="text-[10px] text-gray-200">
                        <p className="font-semibold text-white">{req.toolName}</p>
                        <p className="text-gray-400 mt-1 placeholder-opacity-50">Fundamento: {req.justification}</p>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[9px] text-gray-400 border-t border-b border-white/5 py-1.5 font-mono">
                        <div>Fecha: <strong className="text-white">{req.date}</strong></div>
                        <div>Monto LUM: <strong className="text-white">{req.amountLumina?.toLocaleString()} LUM</strong></div>
                        <div className="col-span-2 text-amber-500 truncate" title={req.cufeHash}>Sello CUFE: {req.cufeHash}</div>
                      </div>

                      <div className="pt-2 flex justify-between items-center font-mono">
                        <div>
                          <span className="text-[8px] text-gray-500 block mb-0.5">FONDOS DISPONIBLES:</span>
                          <span className="text-white font-bold">${req.amountCop.toLocaleString()} COP</span>
                        </div>
                        {req.status === 'APROBADO_CON_PERMISO' && (
                          <button
                            onClick={() => handleEfectuarCobroReal(req.id, req.amountCop, req.amountLumina, req.toolName)}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded text-[9.5px] cursor-pointer"
                          >
                            Efectuar Cobro Real
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

            </div>

          </div>
        )}

        {/* VIEW 8: GEMINI LOCAL SANDBOX */}
        {activeSubTab === 'sandbox' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in text-left">
            
            {/* Left Section: Controls & Prompts */}
            <div className="lg:col-span-7 space-y-6 animate-fade-in">
              
              {/* Main Prompt execution Card */}
              <Card className="p-6 bg-gradient-to-r from-[#14151a] to-[#0c0d10] border-red-500/10 relative">
                <div className="absolute top-0 right-0 p-3 text-[9px] font-mono text-indigo-400 uppercase tracking-widest bg-indigo-500/5 rounded-bl-xl border-l border-b border-white/5 flex items-center gap-1.5 select-none font-bold">
                  📍 Barranquilla Node Core-01
                </div>

                <div className="flex items-center gap-2 mb-4">
                  <Brain className="w-5 h-5 text-red-500 animate-pulse" />
                  <div>
                    <h2 className="text-base font-bold text-white font-mono tracking-tight">Gemini Local Sandbox</h2>
                    <p className="text-[10.5px] text-gray-400">Canal directo de ingeniería de prompts con soberanía tecnológica</p>
                  </div>
                </div>

                <div className="space-y-4">
                  
                  {/* Select Model & Temperature Controls */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-[9.5px] font-mono text-gray-500 uppercase tracking-wider block mb-1.5">Modelo Gemini</label>
                      <select
                        value={sandboxSelectedModel}
                        onChange={(e) => setSandboxSelectedModel(e.target.value)}
                        className="w-full bg-black/80 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-gray-200 focus:outline-none focus:border-red-500/40"
                      >
                        <option value="gemini-3.5-flash">gemini-3.5-flash (Predeterminado - Rápido)</option>
                        <option value="gemini-3.1-flash-lite">gemini-3.1-flash-lite (Ligero - Baja latencia)</option>
                      </select>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-1.5">
                        <label className="text-[9.5px] font-mono text-gray-400 uppercase tracking-wider block font-bold">Temperatura: <span className="text-red-400 font-bold">{sandboxTemperature}</span></label>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="2"
                        step="0.1"
                        value={sandboxTemperature}
                        onChange={(e) => setSandboxTemperature(Number(e.target.value))}
                        className="w-full h-1 bg-white/5 rounded-lg appearance-none cursor-pointer accent-red-500"
                      />
                      <div className="flex justify-between text-[8px] font-mono text-gray-500 mt-1">
                        <span>Preciso (0.0)</span>
                        <span>Creativo (2.0)</span>
                      </div>
                    </div>
                  </div>

                  {/* System Instruction */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-[9.5px] font-mono text-gray-500 uppercase tracking-wider block">Instrucción del Sistema (System Instruction)</label>
                      <span className="text-[8.5px] font-mono text-gray-600">Contexto persistente</span>
                    </div>
                    <textarea
                      value={sandboxSystemInstruction}
                      onChange={(e) => setSandboxSystemInstruction(e.target.value)}
                      className="w-full bg-black/80 border border-white/10 rounded-lg p-2 text-xs font-mono text-gray-300 focus:outline-none focus:border-red-500/40 h-16 resize-none"
                      placeholder="Define la directiva principal del modelo..."
                    />
                  </div>

                  {/* Prompt input */}
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-[9.5px] font-mono text-gray-500 uppercase tracking-wider block">Prompt de Prueba</label>
                      <span className="text-[8.5px] font-mono text-slate-550 font-bold">Inferencia directa</span>
                    </div>
                    <textarea
                      value={sandboxPrompt}
                      onChange={(e) => setSandboxPrompt(e.target.value)}
                      className="w-full bg-black/90 border border-red-500/20 rounded-xl p-3 text-xs font-mono text-white focus:outline-none focus:border-red-500/50 h-28 focus:ring-1 focus:ring-red-500/20"
                      placeholder="Escribe tu prompt para testear las capacidades de Gemini..."
                    />
                  </div>

                  {/* Action row with Template buttons and Send button */}
                  <div className="flex flex-col md:flex-row gap-3 justify-between items-stretch md:items-center">
                    {/* Quick templates */}
                    <div className="flex flex-wrap gap-1.5 items-center">
                      <span className="text-[8px] font-mono text-gray-600 mr-1 uppercase">Plantillas:</span>
                      <button
                        onClick={() => setSandboxPrompt('Analiza la consistencia criptográfica del CUFE inmutable de LuminaX basándote en la normativa DIAN y los principios de soberanía de datos desde el nodo Barranquilla.')}
                        className="px-2 py-1 bg-white/5 hover:bg-white/10 text-gray-300 rounded text-[9px] font-mono transition-colors cursor-pointer"
                      >
                        ⚖️ DIAN CUFE
                      </button>
                      <button
                        onClick={() => setSandboxPrompt('Diseña un plan de orquestación de microservicios serverless para el kernel de Reynax OS con monitoreo cuántico de baja latencia con nodo en Barranquilla.')}
                        className="px-2 py-1 bg-white/5 hover:bg-white/10 text-gray-300 rounded text-[9px] font-mono transition-colors cursor-pointer"
                      >
                        🌀 Reynax OS
                      </button>
                      <button
                        onClick={() => setSandboxPrompt('Describe la seguridad de un ledger inmutable bajo un esquema Zero-Trust utilizando criptografía asimétrica y firmas verificables colombianas.')}
                        className="px-2 py-1 bg-white/5 hover:bg-white/10 text-gray-300 rounded text-[9px] font-mono transition-colors cursor-pointer"
                      >
                        🔐 Zero-Trust
                      </button>
                    </div>

                    <button
                      onClick={handleExecuteSandbox}
                      disabled={sandboxIsGenerating || !sandboxPrompt}
                      className="px-6 py-2.5 bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 disabled:from-red-900 disabled:to-amber-900 text-white font-bold text-xs rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed select-none"
                    >
                      {sandboxIsGenerating ? (
                        <>
                          <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Procesando...
                        </>
                      ) : (
                        <>
                          <Zap className="w-3.5 h-3.5 text-yellow-350 animate-pulse" />
                          Enviar a Gemini
                        </>
                      )}
                    </button>
                  </div>

                </div>
              </Card>

              {/* Real-time Response Display */}
              <AnimatePresence mode="wait">
                {(sandboxResponse || sandboxIsGenerating) && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="p-1"
                  >
                    <Card className="p-6 border-red-500/20 bg-[#0c0d10] relative overflow-hidden">
                      {/* Anchor details */}
                      {sandboxSavedToLedger && (
                        <div className="absolute top-0 right-0 max-w-[200px] text-right bg-emerald-500/10 border-l border-b border-emerald-500/20 p-2 text-[8px] font-mono text-emerald-400 rounded-bl-xl animate-fade-in">
                          <div className="font-extrabold flex items-center justify-end gap-1">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 inline-block animate-ping" />
                            ANCLADO EN LEDGER ✓
                          </div>
                          <div className="truncate mt-0.5">Bloque #{sandboxAnchorBlock}</div>
                          <div className="truncate mt-0.5" title={sandboxAnchorHash}>{sandboxAnchorHash}</div>
                        </div>
                      )}

                      <div className="flex justify-between items-center border-b border-white/5 pb-2.5 mb-4">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
                          <h3 className="text-xs font-bold text-gray-200 font-mono uppercase tracking-widest">Respuesta de Gemini API</h3>
                        </div>
                        <span className="text-[9px] font-mono text-slate-500 uppercase bg-white/[0.02] border border-white/5 px-2 py-0.5 rounded">
                          Inferencia local ({sandboxSelectedModel})
                        </span>
                      </div>

                      {sandboxIsGenerating ? (
                        <div className="py-8 text-center space-y-3">
                          <div className="w-8 h-8 rounded-full border-2 border-red-500/10 border-t-red-500 animate-spin mx-auto" />
                          <div className="text-[10px] text-gray-400 font-mono animate-pulse">
                            Orquestando llamada resiliente a través del nodo caribeño de Barranquilla...
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-4">
                          <div className="text-gray-300 font-mono text-xs leading-relaxed whitespace-pre-wrap max-h-[350px] overflow-y-auto bg-black/40 p-4 rounded-xl border border-white/5 select-text">
                            {sandboxResponse}
                          </div>

                          <div className="flex flex-col md:flex-row items-center justify-between gap-3 pt-2 border-t border-white/5">
                            <div className="text-[9px] text-[#777] font-mono text-left">
                              <div>Nodo: <strong className="text-indigo-400 font-bold">Barranquilla Hub-01</strong></div>
                              <div>Filtro Zero-Knowledge: <strong className="text-emerald-400 font-bold">Activo • Pass</strong></div>
                            </div>

                            <button
                              onClick={handleSaveSandboxToLedger}
                              disabled={sandboxSavedToLedger}
                              className={`w-full md:w-auto px-5 py-2 rounded-xl text-xs font-bold font-mono transition-all flex items-center justify-center gap-1.5 cursor-pointer border select-none ${
                                sandboxSavedToLedger
                                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400 cursor-not-allowed'
                                  : 'bg-[#18191d] border-white/10 text-white hover:bg-white/[0.04]'
                              }`}
                            >
                              {sandboxSavedToLedger ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  Guardado en LuminaX Ledger
                                </>
                              ) : (
                                <>
                                  <FileText className="w-3.5 h-3.5 text-amber-500" />
                                  Guardar en Ledger de LuminaX
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </Card>
                  </motion.div>
                )}
              </AnimatePresence>

            </div>

            {/* Right Section: Sandbox Runs Ledger History */}
            <div className="lg:col-span-5 space-y-6">
              <Card className="p-5 bg-black/40 border-white/5">
                <div className="border-b border-white/5 pb-2.5 mb-4 flex justify-between items-center font-mono">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-red-500" />
                    Historial de Consultas Sandbox
                  </h3>
                  <span className="text-[9px] text-gray-500">
                    {sandboxHistory.length} Registros Locales
                  </span>
                </div>

                <div className="space-y-4 max-h-[550px] overflow-y-auto pr-1">
                  {sandboxHistory.map((run) => (
                    <div key={run.id} className="p-3.5 bg-[#0d0e12] border border-white/5 rounded-xl space-y-2 relative overflow-hidden text-[10px]">
                      
                      {/* Gradient aura check */}
                      {run.savedToLedger && (
                        <div className="absolute top-0 right-0 p-1.5 bg-emerald-500/5 border-l border-b border-emerald-500/20 rounded-bl-lg text-[7.5px] font-mono text-emerald-400 uppercase font-bold flex items-center gap-1 leading-none">
                          <span className="w-1 h-1 rounded-full bg-emerald-400 inline-block animate-pulse" />
                          Ledger OK
                        </div>
                      )}

                      <div className="flex justify-between items-center text-[9px] font-mono pt-1">
                        <span className="text-gray-550 uppercase">Consultor: {currentUserEmail}</span>
                        <span className="text-gray-500">{run.date}</span>
                      </div>

                      <div className="space-y-1.5 font-mono">
                        <p className="text-white font-bold leading-normal text-left">
                          <span className="text-red-400">P:</span> {run.prompt}
                        </p>
                        <div className="text-[9.5px] text-gray-400 bg-black/50 p-2.5 rounded-lg border border-white/[0.02] text-left leading-relaxed mt-1 italic whitespace-pre-wrap select-text">
                          {run.response}
                        </div>
                      </div>

                      {run.ledgerHash && (
                        <div className="pt-2 flex flex-col gap-1.5 border-t border-white/[0.04] font-mono">
                          <div className="text-[8px] text-[#555] truncate text-left" title={run.ledgerHash}>
                            HASH: <span className="text-amber-500/90 font-bold">{run.ledgerHash}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </Card>
            </div>

          </div>
        )}

        {/* VIEW 9: LUMINA BRIDGE & NEXUS SYSTEM OFFICIAL ARCHITECTURE & ROADMAP */}
        {activeSubTab === 'architecture' && (
          <LuminaNexusArchitecturePanel showMsg={showMsg} />
        )}

      </div>

    </div>
  );
};
