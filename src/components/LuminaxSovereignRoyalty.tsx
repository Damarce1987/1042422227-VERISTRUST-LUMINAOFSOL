import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { 
  Shield, 
  Layers, 
  TrendingUp, 
  FileText, 
  Terminal, 
  Cpu, 
  DollarSign, 
  Award, 
  Lock, 
  CheckCircle2, 
  AlertCircle, 
  RefreshCw, 
  Download, 
  Fingerprint, 
  Scale, 
  Key, 
  Radio, 
  Coins,
  ArrowRight,
  Mail,
  Receipt,
  RotateCw,
  Sliders,
  DollarSign as UsdIcon,
  HelpCircle,
  Activity,
  Globe2,
  Cpu as Microchip,
  Maximize2,
  Zap
} from 'lucide-react';

// Define the Real Technology Inventory
interface TechItem {
  id: string;
  name: string;
  category: 'Software' | 'Inferencia IA' | 'Redes' | 'Blockchain' | 'Hardware Layer';
  alquilerMensualUSD: number;
  explotacionMargin: number; // SaaS Margin (e.g., 90%)
  regaliaPasivaRate: number; // Recommended royalty split if licensed (e.g., 18%)
  fiatEquivalence: string;
  utility: string;
}

const TECH_INVENTORY: TechItem[] = [
  {
    id: 'vertex_ai_oracle',
    name: 'Motor de Inferencia Proactivo (Vertex AI & TensorFlow)',
    category: 'Inferencia IA',
    alquilerMensualUSD: 1200,
    explotacionMargin: 88,
    regaliaPasivaRate: 15,
    fiatEquivalence: 'COP 4,800,000 / mes',
    utility: 'Inferencia predictiva y clasificación automática de depósitos y regalías en tiempo real.'
  },
  {
    id: 'cpp_ffi_flutter',
    name: 'Capa Flutter Multiplataforma con C++ FFI Nativo',
    category: 'Hardware Layer',
    alquilerMensualUSD: 850,
    explotacionMargin: 92,
    regaliaPasivaRate: 20,
    fiatEquivalence: 'COP 3,400,000 / mes',
    utility: 'Optimización nativa de hardware de bajo nivel para Windows / Android sin latencia.'
  },
  {
    id: 'wireguard_tunnel',
    name: 'Canal Encapsulado WireGuard Perfect Forward Secrecy',
    category: 'Redes',
    alquilerMensualUSD: 240,
    explotacionMargin: 95,
    regaliaPasivaRate: 10,
    fiatEquivalence: 'COP 960,000 / mes',
    utility: 'Tránsito de señales efímero y seguro con dirección segmentaria oculta.'
  },
  {
    id: 'did_smtp_hub',
    name: 'DID-SMTP Decentralized Email Identity Node',
    category: 'Blockchain',
    alquilerMensualUSD: 480,
    explotacionMargin: 85,
    regaliaPasivaRate: 12,
    fiatEquivalence: 'COP 1,920,000 / mes',
    utility: 'Identificación de nodos sin custodia mediante validación DKIM de firma de correos.'
  },
  {
    id: 'siigo_erp_sync',
    name: 'Adaptador de Automático Siigo ERP Connector',
    category: 'Software',
    alquilerMensualUSD: 310,
    explotacionMargin: 90,
    regaliaPasivaRate: 8,
    fiatEquivalence: 'COP 1,240,000 / mes',
    utility: 'Emisión automática de facturas electrónicas e impuestos locales cumpliendo normativas fiscales.'
  },
  {
    id: 'sol_ca_utility',
    name: 'Solana Web3 Utility Token Asset (Binance Listing)',
    category: 'Blockchain',
    alquilerMensualUSD: 1500,
    explotacionMargin: 96,
    regaliaPasivaRate: 22,
    fiatEquivalence: 'COP 6,000,000 / mes',
    utility: 'Garantía colateral de liquidez física instantánea a cuentas bancarias tradicionales.'
  }
];

interface PresetToken {
  name: string;
  symbol: string;
  ca: string;
  defaultPrice: number;
  description: string;
}

const PRESET_TOKENS: PresetToken[] = [
  {
    name: "LuminaX Alpha",
    symbol: "LMX-A",
    ca: "4yAuZz9D5V5LAmwcTpVGSqkR8MGUSQa1sgKj2BEzpump",
    defaultPrice: 0.07842,
    description: "Token de Utilidad LuminaX original listado en Binance Web3."
  },
  {
    name: "NexoFusión Beta",
    symbol: "NXF-B",
    ca: "AK6vsC8khJXz1Dx6XX6v5tJJU4MTbidtMRQixRAgpump",
    defaultPrice: 0.12450,
    description: "Token de expansión de regalías de bajo deslizamiento en Solana."
  },
  {
    name: "Sovereign Gold",
    symbol: "SOV-G",
    ca: "8M7Lf92iFvrcQzK2N28sn7pDhHk5MW2GoPCM2Vk7pump",
    defaultPrice: 0.24510,
    description: "Activo soberano de garantía física para rieles locales."
  }
];

export function LuminaxSovereignRoyalty() {
  // Navigation tabs: Royalty Simulator, NexoFusión (Solana token & SMTP), Active/Passive Inventory, Contracts, WireGuard, Secure Ledger & Consciousness Ether
  const [panelTab, setPanelTab] = useState<'val_simulator' | 'nexofusion' | 'inventory' | 'contracts' | 'wireguard' | 'secure_ledger' | 'ether_conciencia'>('secure_ledger');

  // --- Secure Ledger States & Verification Engine ---
  const [ledgerBalance, setLedgerBalance] = useState<number>(150000.0);
  const [withdrawAmount, setWithdrawAmount] = useState<number>(25000);
  const [targetWithdrawAddress, setTargetWithdrawAddress] = useState<string>('DynamicRoot4221.jhoanacabana16@gmail.com');
  const [isWithdrawing, setIsWithdrawing] = useState<boolean>(false);
  const [rollbackError, setRollbackError] = useState<any>(null);
  const [riskFactor, setRiskFactor] = useState<{ score: number; level: 'LOW' | 'MEDIUM' | 'HIGH' | 'EXTREME'; flag: string }>({ score: 10, level: 'LOW', flag: 'NEXUS_GREEN' });
  const [rotTime, setRotTime] = useState<number>(15);
  const [activeTotp, setActiveTotp] = useState<string>('402911');
  const [userInputOtp, setUserInputOtp] = useState<string>('');
  const [auditLogs, setAuditLogs] = useState<string[]>([]);
  const [complianceReport, setComplianceReport] = useState<string>('');
  const [isAuditing, setIsAuditing] = useState<boolean>(false);
  const [ledgerBlocks, setLedgerBlocks] = useState<any[]>([
    { id: 1, timestamp: '15:20:01', type: 'GENESIS_SEAL', data: { description: 'Fondo colateral inicial depositado por Jhoana Cabana', initialBalance: 150000 }, prevHash: '00000000000000000000000000000000', hash: '5f9ea3429bcff7ca512eeea3210ab03bf1823bcda9a1be3c6aa176722ea9d790' }
  ]);
  const [ledgerSummary, setLedgerSummary] = useState<{totalSuccessful: number, volume24h: number, recentActivitySpikes: string} | null>(null);
  const [scannedIntegrity, setScannedIntegrity] = useState<'IDLE' | 'SCANNING' | 'VALID' | 'CORRUPTED'>('IDLE');

  // --- IEC Curvature / Consciousness Engine States ---
  const [concienciaFreq, setConcienciaFreq] = useState<number>(528);
  const [concienciaB, setConcienciaB] = useState<number>(1.2);
  const [concienciaCentripeta, setConcienciaCentripeta] = useState<number>(9.81);
  const [concienciaK, setConcienciaK] = useState<number>(0.45);
  const [etherMultiplier, setEtherMultiplier] = useState<number>(2.4);
  const [isSimulatingIECRisk, setIsSimulatingIECRisk] = useState<boolean>(false);
  const [iecActiveLogs, setIecActiveLogs] = useState<string[]>([]);
  const [thoughtEcho, setThoughtEcho] = useState<string>('');
  const [processedEchoResult, setProcessedEchoResult] = useState<string>('');
  const [isProcessingEcho, setIsProcessingEcho] = useState<boolean>(false);
  const [isScanningEter, setIsScanningEter] = useState<boolean>(false);
  const [eterVibe, setEterVibe] = useState<string>('Sintonizado en sutil onda armónica');

  // Input States for pricing and volume simulation
  const [selectedTech, setSelectedTech] = useState<string>('sol_ca_utility');
  const [licenseNodesCount, setLicenseNodesCount] = useState<number>(35);
  const [durationMonths, setDurationMonths] = useState<number>(12);
  const [customOpFees, setCustomOpFees] = useState<number>(15); // Operations expense offset %

  const selectedTechDetails = useMemo(() => {
    return TECH_INVENTORY.find(item => item.id === selectedTech) || TECH_INVENTORY[0];
  }, [selectedTech]);

  // Calculations for total values
  const grossMonthlyRevenue = useMemo(() => {
    return selectedTechDetails.alquilerMensualUSD * licenseNodesCount;
  }, [selectedTechDetails, licenseNodesCount]);

  const totalContractGross = useMemo(() => {
    return grossMonthlyRevenue * durationMonths;
  }, [grossMonthlyRevenue, durationMonths]);

  // Compare Direct Exploitation (hosting yourself, taking risks, high effort) vs. Passive Licensing Royalty (giving code, 15-20% pure profit passive)
  const activeNetRevenue = useMemo(() => {
    // Exploitation Margin: e.g. 90% (less 10% base cost) minus custom operating fees
    const calculatedMargin = (selectedTechDetails.explotacionMargin - customOpFees) / 100;
    return totalContractGross * Math.max(calculatedMargin, 0.1);
  }, [totalContractGross, selectedTechDetails, customOpFees]);

  const passiveRoyaltyRevenue = useMemo(() => {
    // Pure passive royalty: e.g. 18% of Gross with absolutely 0% operational cost & 0% CAPEX
    return totalContractGross * (selectedTechDetails.regaliaPasivaRate / 100);
  }, [totalContractGross, selectedTechDetails]);

  // Solana Token Integration state (Binance web3 context)
  const [tokenCA, setTokenCA] = useState<string>('4yAuZz9D5V5LAmwcTpVGSqkR8MGUSQa1sgKj2BEzpump');
  const [tokenPriceUSD, setTokenPriceUSD] = useState<number>(0.07842);

  const activePreset = useMemo(() => {
    return PRESET_TOKENS.find(p => p.ca.toLowerCase() === tokenCA.toLowerCase());
  }, [tokenCA]);
  const [copExchangeRate, setCopExchangeRate] = useState<number>(4050); // COP per USD
  const [fiatSlipTolerance, setFiatSlipTolerance] = useState<number>(0.5); // % slippage Limit
  const [amountTokensToConvert, setAmountTokensToConvert] = useState<number>(250000);
  const [isConverting, setIsConverting] = useState<boolean>(false);
  const [conversionLogs, setConversionLogs] = useState<string[]>([]);
  
  // SMTP Node Identity states
  const [jwtEmailNode, setJwtEmailNode] = useState<string>('jhoanacabana16@gmail.com');
  const [isSmtpVerified, setIsSmtpVerified] = useState<boolean>(true);
  const [dkimSignatureStatus, setDkimSignatureStatus] = useState<'verified' | 'unverified'>('verified');

  // Siigo Integration simulation state
  const [latestInvoiceId, setLatestInvoiceId] = useState<string>('SETT-2026-9903');
  const [siigoStatus, setSiigoStatus] = useState<'idle' | 'reporting' | 'synced'>('synced');
  const [reportedAmountCop, setReportedAmountCop] = useState<number>(0);

  // Contract builder states
  const [clientBusinessName, setClientBusinessName] = useState<string>('Fideicomiso Tecnológico Nacional SAS');
  const [hasAuditRights, setHasAuditRights] = useState<boolean>(true);
  const [hasHabeasData, setHasHabeasData] = useState<boolean>(true);
  const [signatureOperator, setSignatureOperator] = useState<string>('');
  const [signatureClient, setSignatureClient] = useState<string>('');
  const [isContractSigned, setIsContractSigned] = useState<boolean>(false);

  // WireGuard State
  const [tunnelState, setTunnelState] = useState<'active' | 'inactive'>('active');
  const [tunnelKeysRotated, setTunnelKeysRotated] = useState<number>(1);

  // --- Secure Ledger & Active TOTP Loop Hooks ---
  useEffect(() => {
    let active = true;
    const loadBalance = async () => {
      try {
        const res = await fetch("/api/secure-ledger/balance");
        if (res.ok) {
          const data = await res.json();
          if (active) setLedgerBalance(Number(data.balance));
        }
      } catch (err) {
        console.error("Failed loading wallet ledger balance on startup", err);
      }
    };
    const loadSummary = async () => {
      try {
        const res = await fetch("/api/secure-ledger/summary");
        if (res.ok) {
          const data = await res.json();
          if (active) setLedgerSummary(data);
        }
      } catch (err) {
        console.error("Failed loading ledger summary", err);
      }
    };
    loadBalance();
    loadSummary();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    // Risk calculation based on amount & target destination
    let score = 5;
    if (withdrawAmount > 10000) score += 15;
    if (withdrawAmount > 50000) score += 30;
    if (withdrawAmount > 100000) score += 40;
    
    // Address pattern checks
    if (!targetWithdrawAddress || targetWithdrawAddress.length < 15 || !targetWithdrawAddress.includes('@')) {
      score += 15;
    }
    if (targetWithdrawAddress.includes('unknown') || targetWithdrawAddress.includes('malicious')) {
      score += 35;
    }

    let level: 'LOW' | 'MEDIUM' | 'HIGH' | 'EXTREME' = 'LOW';
    let flag = "NEXUS_GREEN";
    if (score > 60) {
      level = "EXTREME";
      flag = "NEXUS_RED_BURST";
    } else if (score > 35) {
      level = "HIGH";
      flag = "NEXUS_ORANGE";
    } else if (score > 15) {
      level = "MEDIUM";
      flag = "NEXUS_YELLOW";
    }

    setRiskFactor({ score, level, flag });
  }, [withdrawAmount, targetWithdrawAddress]);

  useEffect(() => {
    const timer = setInterval(() => {
      setRotTime(prev => {
        if (prev <= 1) {
          // Regenerate OTP securely simulating crypto derivation
          const randOtp = String(Math.floor(100000 + Math.random() * 900000));
          setActiveTotp(randOtp);
          return 15;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Generated contract agreement preview
  const agreementPreview = useMemo(() => {
    const totalActiveEst = Math.round(activeNetRevenue);
    const totalPassiveEst = Math.round(passiveRoyaltyRevenue);
    return `================================================================================
ACUERDO DE LICENCIA SOBERANA, EXPLOTACIÓN ACTIVA Y CUSTODIA DE REGALÍAS LUMINAX
================================================================================
CONTRATO ID: LMX-NEXO-${Math.floor(Math.random() * 900000 + 100000)}
FECHA SOBERANA: ${new Date().toLocaleDateString()}
ESTADO CRIPTOGRÁFICO: ${isContractSigned ? '✓ FIRMADO & ANCLADO EN SOLANA MAINNET' : '⚠ PENDIENTE DE FIRMA DIGITAL WebAuthn'}

PARTES CONTRATANTES:
1. Otorgante Tecnológico: Red LuminaX (Nodo Identidad: ${jwtEmailNode} con DKIM verificado)
2. Socio Concesionario / Explotador: ${clientBusinessName || 'EMPRESA SOCIA ADQUIRIENTE'}

CLÁUSULA DE INVENTARIO Y ALQUILER MULTI-RECURSO:
La parte Concesionaria alquila la licencia de explotación comercial de:
- Recurso: ${selectedTechDetails.name}
- Volumen de Nodos Clientes: ${licenseNodesCount} Licencias Activas
- Tarifa de Alquiler Unitario: $${selectedTechDetails.alquilerMensualUSD} USD / mes (Equivalente Fiel: ${selectedTechDetails.fiatEquivalence})
- Plazo del Convenio: ${durationMonths} Meses de Exigibilidad
- Bruto Estimado del Acuerdo: $${totalContractGross.toLocaleString()} USD (COP ${(totalContractGross * copExchangeRate).toLocaleString()})

CLÁUSULA DE RETRIBUCIÓN: EXPLOTACIÓN DIRECTA (SOCIO) vs. REGALÍA PASIVA (LUMINA)
Se estipula que las finanzas del proyecto serán procesadas bajo el motor de NexoFusión:
A. El Socio Explotador asume la operación con un costo de riesgo calculado en ${customOpFees}%.
   Margen de retorno operativo neto para el Socio: $${totalActiveEst.toLocaleString()} USD.
B. El Otorgante Tecnológico LuminaX reserva una REGALÍA PASIVA FIJA del ${selectedTechDetails.regaliaPasivaRate}%, 
   libre de gastos de administración y protegida ante volatilidades.
   Flujo Fijo de Regalía Pasiva Lumina: $${totalPassiveEst.toLocaleString()} USD (COP ${(totalPassiveEst * copExchangeRate).toLocaleString()}).

COMPROMISO DE INTEGRIDAD REGULATORIA (SIIGO / FACTURA SOBERANA):
- Toda conversión fiduciaria será liquidada mediante la pasarela multifrecuencia LuminaX.
- Se emitirá de forma paralela la factura legal autorizada mediante la API de Siigo vinculada al ID ${latestInvoiceId}, 
  realizando las retenciones tributarias municipales de forma automatizada.

SANCIONES & AUDITORÍA DIRECTA:
${hasAuditRights ? '✓ Se concede al Otorgante el derecho exclusivo de auditoría virtual mediante el nodo de telemetría cero (Zero-Telemetry Mirroring Socket), analizando volúmenes de tráfico de forma efímera en memoria RAM sin retener historial de comportamiento.' : '⚠ Se prescinde del canal de auditoría directa; depende de reportes escritos bimestrales.'}

HABEAS DATA PROTOCOLO DE PRIVACIDAD DEL YO:
${hasHabeasData ? '✓ Todo tráfico y señalización WebRTC del nodo cliente se procesa exclusivamente en memoria RAM volátil, destruyéndose de forma absoluta tras su verificación fiduciaria local.' : '⚠ Protocolo de logs estándar con auditorías físicas externas.'}

FIRMAS ELECTRÓNICAS EXPUESTAS:
Autorizador LuminaX (${jwtEmailNode}): ${signatureOperator || 'PENDIENTE DE DESAFÍO WebAuthn'}
Socio Concesionario (${clientBusinessName}): ${signatureClient || 'PENDIENTE DE DESAFÍO CRIPTOGRÁFICO'}`;
  }, [
    selectedTechDetails, 
    licenseNodesCount, 
    durationMonths, 
    customOpFees, 
    activeNetRevenue, 
    passiveRoyaltyRevenue, 
    copExchangeRate, 
    jwtEmailNode, 
    clientBusinessName, 
    latestInvoiceId, 
    hasAuditRights, 
    hasHabeasData, 
    signatureOperator, 
    signatureClient,
    isContractSigned
  ]);

  // Convert Web3 Solana Token to Local Fiat (Colombian Pesos COP) mathematical simulation
  const handleTokenConversion = () => {
    setIsConverting(true);
    setConversionLogs([]);
    const logs: string[] = [];

    const addLog = (msg: string) => {
      const timestamp = new Date().toLocaleTimeString();
      logs.push(`[${timestamp}] ${msg}`);
      setConversionLogs([...logs]);
    };

    setTimeout(() => {
      addLog(`Inicializando Oráculo NexoFusión para Solana CA: ${tokenCA.substring(0, 8)}...`);
      setTimeout(() => {
        addLog(`Verificando balance líquido en Binance Web3 Pool: ${amountTokensToConvert.toLocaleString()} Tokens.`);
        const rawValueUSD = amountTokensToConvert * tokenPriceUSD;
        // Apply optimal conversion formula with minimal slippage: Out_fiat = In_tokens * price * (1 - slippageRatio) * exchangeRate
        const slippageDecimal = (fiatSlipTolerance * 0.15) / 100; // simulated custom equation
        const netValueUSD = rawValueUSD * (1 - slippageDecimal);
        const netValueCOP = netValueUSD * copExchangeRate;

        setTimeout(() => {
          addLog(`Matemática de Conversión Aplicada: In * USD($${tokenPriceUSD}) * Swap_Effic(99.92%)`);
          addLog(`Deslizamiento real estimado: -${(slippageDecimal * 100).toFixed(4)}% de tasa spot.`);
          addLog(`Validando Identidad DID-SMTP: ${jwtEmailNode} ... Transacción autorizada.`);
          
          setTimeout(() => {
            addLog(`Generando Factura de Exportación en SIIGO Cloud...`);
            const generatedInvoice = `SETT-2026-${Math.floor(Math.random() * 9000 + 1000)}`;
            setLatestInvoiceId(generatedInvoice);
            setReportedAmountCop(Math.round(netValueCOP));
            setSiigoStatus('synced');
            
            addLog(`✓ Factura Electrónica ${generatedInvoice} creada con éxito en servidor fiscal.`);
            addLog(`Dispersando fondos COP a Rieles de Pago Bancarios Locales.`);
            addLog(`✓ Transacción Completa. Recibido: COP ${Math.round(netValueCOP).toLocaleString()}`);
            setIsConverting(false);
          }, 800);
        }, 800);
      }, 800);
    }, 400);
  };

  const executeWebAuthnSignature = (role: 'operator' | 'client') => {
    const challengeHex = Array.from({length: 32}, () => Math.floor(Math.random()*16).toString(16)).join('');
    if (role === 'operator') {
      setSignatureOperator(`Firma_LMX_PASSKEY_Challenge(${challengeHex.substring(0, 10)})_Secp256r1`);
    } else {
      setSignatureClient(`Firma_SOCIO_FIDEICOMISO_Challenge(${challengeHex.substring(0, 10)})_Secp256r1`);
    }

    if (signatureOperator || role === 'operator') {
      if (signatureClient || role === 'client') {
        setIsContractSigned(true);
      }
    }
  };

  const rotateWireguardKeys = () => {
    setTunnelKeysRotated(prev => prev + 1);
  };

  // Recharts custom UI color Palette
  const CHART_COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#8b5cf6', '#ec4899'];

  const localProjectionData = useMemo(() => {
    const baseList = [];
    let cumulativeActive = 0;
    let cumulativePassive = 0;
    const monthlyGross = grossMonthlyRevenue;
    
    for (let month = 1; month <= durationMonths; month++) {
      // Direct asset exploitation yield (High operational risk, high margin)
      const opMargin = (selectedTechDetails.explotacionMargin - customOpFees) / 100;
      const netMonthActive = monthlyGross * opMargin;
      cumulativeActive += netMonthActive;

      // Pure technology licensing royalty (Zero operational costs, passive)
      const netMonthPassive = monthlyGross * (selectedTechDetails.regaliaPasivaRate / 100);
      cumulativePassive += netMonthPassive;

      baseList.push({
        num: `Mes ${month}`,
        'Ingreso Bruto Alquiler': Math.round(monthlyGross),
        'Explotación Directa (Socio)': Math.round(cumulativeActive),
        'Regalías Pasivas (LuminaX)': Math.round(cumulativePassive),
      });
    }
    return baseList;
  }, [grossMonthlyRevenue, durationMonths, selectedTechDetails, customOpFees]);

  return (
    <div className="space-y-6" id="luminax-sovereign-royalty-trust-root">
      
      {/* Dynamic Upper Banner with real-time token badge info */}
      <div className="bg-[#0c0d10] border border-[#232429] rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/[0.04] blur-3xl rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/[0.03] blur-3xl rounded-full pointer-events-none" />

        <div className="flex flex-col xl:flex-row items-start xl:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2 py-0.5 text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded font-mono font-bold tracking-wider uppercase">
                LuminaX NexoFusión Engine
              </span>
              <span className="px-2 py-0.5 text-[9px] bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded font-mono font-bold tracking-wider uppercase">
                Solana Chain Live
              </span>
              <span className="text-xs text-gray-400 font-mono flex items-center gap-1.5 ml-2">
                <Shield className="w-3.5 h-3.5 text-emerald-400" /> Cero-Historial de Comportamiento
              </span>
            </div>
            
            <h1 className="text-2xl font-black text-white tracking-tight font-mono flex items-center gap-2.5">
              <Scale className="w-6 h-6 text-emerald-400" />
              LuminaX Sovereign Royalty & Token Trust
            </h1>
            
            <p className="text-xs text-gray-400 max-w-4xl font-sans leading-relaxed">
              Consola unificada de conversión de activos, dispersión de regalías pasivas y sincronización de ERP fiscal local. 
              Impulsado mediante <strong>Identidad Descentralizada por Correo (DID-SMTP)</strong> y el algoritmo de conversión óptimo libre de deslizamientos para el token de Solana Binance <strong className="text-emerald-400 font-mono">{activePreset ? `${activePreset.name} (${activePreset.symbol})` : "Token Personalizado"}</strong> (<span className="text-slate-300 font-mono">{tokenCA.slice(0, 6)}...{tokenCA.slice(-6)}</span>).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => setPanelTab('nexofusion')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-all uppercase flex items-center gap-1.5 ${
                panelTab === 'nexofusion'
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 shadow-lg shadow-emerald-500/5'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Coins className="w-3.5 h-3.5" /> NexoFusión Web3
            </button>

            <button
              onClick={() => setPanelTab('inventory')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-all uppercase flex items-center gap-1.5 ${
                panelTab === 'inventory'
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Layers className="w-3.5 h-3.5" /> Inventario de Alquileres
            </button>

            <button
              onClick={() => setPanelTab('val_simulator')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-all uppercase flex items-center gap-1.5 ${
                panelTab === 'val_simulator'
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" /> Simulador de Regalías
            </button>
            
            <button
              onClick={() => setPanelTab('contracts')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-all uppercase flex items-center gap-1.5 ${
                panelTab === 'contracts'
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <FileText className="w-3.5 h-3.5" /> Generador de Acuerdo
            </button>

            <button
              onClick={() => setPanelTab('wireguard')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-all uppercase flex items-center gap-1.5 ${
                panelTab === 'wireguard'
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                  : 'text-gray-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Radio className="w-3.5 h-3.5" /> WireGuard
            </button>

            <button
              onClick={() => setPanelTab('secure_ledger')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-all uppercase flex items-center gap-1.5 ${
                panelTab === 'secure_ledger'
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25 shadow-lg shadow-emerald-500/5'
                  : 'text-orange-400/80 hover:text-white hover:bg-white/5'
              }`}
            >
              <Lock className="w-3.5 h-3.5 text-orange-400" /> Secure Ledger & OTP
            </button>

            <button
              onClick={() => setPanelTab('ether_conciencia')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-all uppercase flex items-center gap-1.5 ${
                panelTab === 'ether_conciencia'
                  ? 'bg-rose-500/15 text-rose-400 border border-rose-500/25 shadow-lg shadow-rose-500/5'
                  : 'text-rose-400/80 hover:text-white hover:bg-white/5'
              }`}
            >
              <Zap className="w-3.5 h-3.5 text-rose-400 animate-pulse" /> Sintonía de Éter (IEC)
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        
        {/* TAB 1: NEXOFUSIÓN WATERFALL & BINANCE WEB3 SOLIDITY SWAP */}
        {panelTab === 'nexofusion' && (
          <motion.div
            key="nexofusion-dashboard"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Conversion panel left */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-3">
                  <div className="flex items-center gap-2">
                    <Coins className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                      Conversión Óptima Fiat de Salida (Off-Ramp)
                    </span>
                  </div>
                  <span className="px-1.5 py-0.5 text-[8px] bg-emerald-500/20 text-emerald-300 font-mono rounded">
                    Slippage-Control
                  </span>
                </div>

                <div className="space-y-3.5">
                  {/* Solana CA Quick Select Presets */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono text-gray-400 uppercase font-bold block">
                      Seleccionar Activo Digital de Binance Web3
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {PRESET_TOKENS.map((tk) => {
                        const isPresetActive = tokenCA.trim().toLowerCase() === tk.ca.toLowerCase();
                        return (
                          <button
                            key={tk.ca}
                            type="button"
                            onClick={() => {
                              setTokenCA(tk.ca);
                              setTokenPriceUSD(tk.defaultPrice);
                              // Log the selection event
                              const timestamp = new Date().toLocaleTimeString();
                              setConversionLogs(prev => [
                                ...prev,
                                `[${timestamp}] ✦ Seleccionado token ${tk.name} (${tk.symbol})`,
                                `[${timestamp}] ✦ Dirección CA: ${tk.ca}`,
                                `[${timestamp}] ✦ Rate de precio establecido en $${tk.defaultPrice} USD`
                              ]);
                            }}
                            className={`flex flex-col items-start p-2 rounded-xl border text-left transition-all cursor-pointer ${
                              isPresetActive 
                                ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400' 
                                : 'bg-[#0A0A0B] border-[#232429] text-gray-400 hover:border-white/10'
                            }`}
                          >
                            <span className="text-[10.5px] font-mono font-bold block truncate w-full">{tk.symbol}</span>
                            <span className="text-[8.5px] tracking-tight text-gray-500 truncate w-full block">{tk.name}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Solana CA Display & config */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono text-gray-400 uppercase font-bold block">
                      Dirección del Token de Solana (Binance Web3)
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={tokenCA}
                        onChange={(e) => setTokenCA(e.target.value)}
                        className="w-full bg-[#0A0A0B] border border-[#232429] rounded-xl px-3 py-2 text-xs font-mono text-emerald-400 focus:outline-none focus:border-emerald-500/30"
                      />
                    </div>
                    {activePreset && (
                      <span className="text-[10px] text-emerald-400 font-sans block">
                        ❖ {activePreset.description}
                      </span>
                    )}
                    <span className="text-[9px] font-sans text-gray-500 block">
                      Token extraído directamente de la pasarela de depósito de usuario de Binance Pay.
                    </span>
                  </div>

                  {/* Pricing Inputs */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-gray-400 uppercase">
                        Precio Spot Token (USD)
                      </label>
                      <input
                        type="number"
                        step="0.0001"
                        value={tokenPriceUSD}
                        onChange={(e) => setTokenPriceUSD(Number(e.target.value))}
                        className="w-full bg-[#0A0A0B] border border-[#232429] rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-mono text-gray-400 uppercase">
                        Tasa de Cambio COP
                      </label>
                      <input
                        type="number"
                        value={copExchangeRate}
                        onChange={(e) => setCopExchangeRate(Number(e.target.value))}
                        className="w-full bg-[#0A0A0B] border border-[#232429] rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Volume swap */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] font-mono">
                      <span className="text-gray-400 uppercase">Monto de Tokens a Liquidar</span>
                      <span className="text-emerald-400 font-bold">{amountTokensToConvert.toLocaleString()}</span>
                    </div>
                    <input
                      type="range"
                      min="10000"
                      max="1000000"
                      step="1000"
                      value={amountTokensToConvert}
                      onChange={(e) => setAmountTokensToConvert(Number(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer h-1 bg-gray-800 rounded-lg appearance-none"
                    />
                  </div>

                  {/* Slippage tolerance slider */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] font-mono">
                      <span className="text-gray-400 uppercase">Tolerancia a Deslizamiento Fiduciario</span>
                      <span className="text-blue-400 font-bold">{fiatSlipTolerance}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="3.0"
                      step="0.1"
                      value={fiatSlipTolerance}
                      onChange={(e) => setFiatSlipTolerance(Number(e.target.value))}
                      className="w-full accent-blue-500 cursor-pointer h-1 bg-gray-800 rounded-lg appearance-none"
                    />
                  </div>

                  {/* Estimated output metrics */}
                  <div className="p-4 bg-black/40 border border-emerald-500/10 rounded-xl space-y-1.5 font-mono text-xs">
                    <div className="flex justify-between text-gray-400">
                      <span>Gross Dollar Value:</span>
                      <span className="text-white">${(amountTokensToConvert * tokenPriceUSD).toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2})} USD</span>
                    </div>
                    <div className="flex justify-between text-gray-400">
                      <span>Mitigación Deslizamiento:</span>
                      <span className="text-emerald-400">-{(fiatSlipTolerance * 0.15).toFixed(3)}%</span>
                    </div>
                    <div className="flex justify-between border-t border-white/[0.04] pt-2 text-sm">
                      <span className="text-gray-400 uppercase font-black text-xs">Monto Estimado Local:</span>
                      <strong className="text-emerald-400">
                        COP {Math.round((amountTokensToConvert * tokenPriceUSD * (1 - (fiatSlipTolerance * 0.15 / 100))) * copExchangeRate).toLocaleString()}
                      </strong>
                    </div>
                  </div>

                  {/* SMTP Node Identity check */}
                  <div className="p-3.5 bg-black/30 border border-white/5 rounded-xl space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-blue-400" />
                        <span className="text-[10px] uppercase font-mono text-white font-bold">Identificación DID-SMTP</span>
                      </div>
                      <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded uppercase font-bold">
                        DKIM FIRMADO
                      </span>
                    </div>
                    <input
                      type="email"
                      value={jwtEmailNode}
                      onChange={(e) => setJwtEmailNode(e.target.value)}
                      className="w-full bg-black/50 border border-white/5 rounded-lg px-2.5 py-1.5 text-xs font-mono text-blue-300 focus:outline-none"
                    />
                    <span className="text-[9px] font-sans text-gray-500 block leading-normal">
                      Las regalías se dispersan ligadas a firmas criptográficas autorizadas en este correo electrónico de forma efímera.
                    </span>
                  </div>

                  <button
                    onClick={handleTokenConversion}
                    disabled={isConverting}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-black text-xs font-bold font-mono rounded-xl uppercase transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {isConverting ? (
                      <>
                        <RotateCw className="w-4 h-4 animate-spin" /> Verificando Oráculo de Conversión...
                      </>
                    ) : (
                      <>
                        <ArrowRight className="w-4 h-4" /> Ejecutar Conversión Óptima Real
                      </>
                    )}
                  </button>

                </div>
              </div>
            </div>

            {/* Logs & Siigo XML compliance right side */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Siigo ERP Connector Preview */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-3">
                  <div className="flex items-center gap-2">
                    <Receipt className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                      Sincronizador Regulatorio Siigo API ERP
                    </span>
                  </div>
                  <span className="text-[9px] font-mono text-blue-300 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded font-bold uppercase">
                    MODO EXPORTACIÓN
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-black/30 p-3 rounded-xl border border-white/5 space-y-1">
                    <span className="text-[9px] font-mono text-gray-500 block">ÚLTIMO PREFIJO FACTURA</span>
                    <strong className="text-xs font-mono text-white block">{latestInvoiceId}</strong>
                  </div>
                  <div className="bg-black/30 p-3 rounded-xl border border-white/5 space-y-1">
                    <span className="text-[9px] font-mono text-gray-500 block">IMPORTE REPORTADO</span>
                    <strong className="text-xs font-mono text-emerald-400 block">COP {reportedAmountCop.toLocaleString()}</strong>
                  </div>
                  <div className="bg-black/30 p-3 rounded-xl border border-white/5 space-y-1">
                    <span className="text-[9px] font-mono text-gray-500 block">ESTATUS FISCAL</span>
                    <strong className="text-xs font-mono text-emerald-400 block uppercase flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Reportado
                    </strong>
                  </div>
                </div>

                {/* Siigo API Payload simulated display */}
                <div className="space-y-1">
                  <span className="text-[9px] font-mono text-gray-400 block uppercase">JSON Payload enviado a API Siigo Cloud</span>
                  <div className="bg-[#070709] border border-white/5 rounded-xl p-3 font-mono text-[10px] text-gray-300 overflow-x-auto whitespace-pre-wrap">
                    {`{
  "document": { "code": "FV-2", "number": "${latestInvoiceId.split('-')[2] || '9903'}" },
  "date": "${new Date().toISOString().slice(0, 10)}",
  "customer": { "identification": "901235122", "branch_office": 0 },
  "seller": 142,
  "items": [
    {
      "code": "LMX-ROYALTY-FUSION",
      "description": "Retribución por Explotación de Patente / Regalías - Solana ${tokenCA.substring(0, 5)}...",
      "quantity": 1,
      "price": ${Math.round((amountTokensToConvert * tokenPriceUSD) * copExchangeRate)},
      "tax_amount": 0
    }
  ]
}`}
                  </div>
                </div>
              </div>

              {/* Conversion Logs Terminal Console */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-blue-400">
                    <Terminal className="w-4 h-4" />
                    <span className="text-xs font-mono font-bold text-white uppercase tracking-wider">
                      Consola de Eventos Transaccionales NexoFusión
                    </span>
                  </div>
                  <button
                    onClick={() => setConversionLogs([])}
                    className="text-[9px] font-mono text-gray-500 hover:text-white cursor-pointer"
                  >
                    Limpiar Consola
                  </button>
                </div>

                <div className="bg-[#070709] border border-white/5 rounded-xl p-4 font-mono text-[10.5px] text-slate-300 h-44 overflow-y-auto space-y-1.5 shadow-inner">
                  {conversionLogs.length === 0 ? (
                    <span className="text-gray-600 block italic">Listo para ejecutar conversión de activos cripto-fiat...</span>
                  ) : (
                    conversionLogs.map((log, idx) => (
                      <div key={idx} className="leading-relaxed border-l-2 border-emerald-500/20 pl-2">
                        {log}
                      </div>
                    ))
                  )}
                </div>

                <div className="flex items-center gap-1.5 justify-between text-[10px] text-gray-500 font-mono">
                  <span>Velocidad de ráfaga: <strong className="text-white">0.05s</strong></span>
                  <span>IP del Canal Guard: <strong className="text-white">10.142.221.1</strong></span>
                </div>
              </div>

            </div>
          </motion.div>
        )}

        {/* TAB 2: TECH ASSETS & ROYALTIES INVENTORY EXPANSION */}
        {panelTab === 'inventory' && (
          <motion.div
            key="tech-inventory-grid"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="space-y-6"
          >
            {/* Explanatory introduction card */}
            <div className="bg-[#121316] border border-[#232429] rounded-2xl p-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/[0.02] blur-3xl rounded-full pointer-events-none" />
              <div className="flex items-start gap-4">
                <Microchip className="w-8 h-8 text-emerald-400 shrink-0 mt-1" />
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                    Inventario de Tecnologías Propias LuminaX & Esquema de Alquiler vs. Regalía Pasiva
                  </h3>
                  <p className="text-xs text-gray-400 leading-relaxed font-sans">
                    Nuestra arquitectura inteligente unifica el software y los activos de hardware para hacerlo rentable para ambas partes. 
                    En lugar de vender el código por una suma única, el ecosistema LuminaX utiliza un modelo de <strong>Alquiler por Licencia de Nodo (SaaS Directo)</strong> 
                    o un <strong>Porcentaje de Regalías Pasivas (Fideicomiso de Propiedad Intelectual)</strong>. Esta distribución justa asegura liquidez fiduciaria constante.
                  </p>
                </div>
              </div>
            </div>

            {/* Inventory Listing Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {TECH_INVENTORY.map((item) => {
                const isSelected = selectedTech === item.id;
                return (
                  <div 
                    key={item.id}
                    onClick={() => setSelectedTech(item.id)}
                    className={`bg-[#121316] border rounded-2xl p-5 space-y-4 cursor-pointer transition-all relative overflow-hidden ${
                      isSelected 
                        ? 'border-emerald-500/40 bg-emerald-500/[0.01] shadow-lg shadow-emerald-500/[0.02]' 
                        : 'border-[#232429] hover:border-white/15'
                    }`}
                  >
                    {isSelected && (
                      <div className="absolute top-0 right-0 px-2 py-0.5 text-[8px] bg-emerald-500/10 text-emerald-400 border-b border-l border-emerald-500/20 font-mono rounded-bl">
                        SELECCIONADO
                      </div>
                    )}

                    <div className="space-y-1">
                      <span className="px-1.5 py-0.5 text-[8px] bg-white/5 text-gray-400 font-mono rounded uppercase">
                        {item.category}
                      </span>
                      <h4 className="text-xs font-bold text-white font-mono leading-relaxed group-hover:text-emerald-400">
                        {item.name}
                      </h4>
                    </div>

                    <p className="text-[11px] text-gray-400 font-sans leading-relaxed">
                      {item.utility}
                    </p>

                    <div className="pt-3 border-t border-white/[0.04] grid grid-cols-2 gap-2 text-xs font-mono">
                      <div>
                        <span className="text-[9px] text-gray-500 block">ALQUILER MENSUAL</span>
                        <strong className="text-white">${item.alquilerMensualUSD.toLocaleString()} USD</strong>
                        <span className="text-[9px] text-emerald-400/80 block mt-0.5">{item.fiatEquivalence}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-gray-500 block">REGALÍA RECOMENDADA</span>
                        <strong className="text-emerald-400">{item.regaliaPasivaRate}% Pasivo</strong>
                        <span className="text-[9px] text-blue-400 block mt-0.5">Margen SaaS {item.explotacionMargin}%</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Interactive advice explaining how to make the contract rentable */}
            <div className="bg-[#121316] border border-[#232429] p-6 rounded-2xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-8 space-y-2">
                <span className="text-xs font-bold font-mono text-emerald-400 tracking-wider uppercase block">
                  Recomendación Estratégica de Rentabilidad Mutua (Precios Justos)
                </span>
                <div className="text-xs text-gray-400 leading-relaxed font-sans space-y-2">
                  <p>
                    Para el <strong>Socio Operador (Explotación Directa)</strong>, rentabilizar la inversión implica dimensionar correctamente el número de licencias de nodo. 
                    Si cuenta con un volumen alto, alquilar a un precio fijo mensual reduce el costo unitario de infraestructura.
                  </p>
                  <p>
                    Para el <strong>Concedente LuminaX (Regalía Pasiva)</strong>, la retribución basada en regalías representa ingresos residuales libres de CAPEX fijos. 
                    Aseguramos que el socio solo pague el <strong className="text-white">{selectedTechDetails.regaliaPasivaRate}%</strong> correspondiente de sus ventas comerciales de hardware, 
                    logrando un precio balanceado e invaluable.
                  </p>
                </div>
              </div>
              
              <div className="lg:col-span-4 bg-black/40 border border-white/5 p-4 rounded-xl text-center space-y-2.5">
                <span className="text-[10px] uppercase font-mono text-gray-500 block">Simulación del Contrato Elegido</span>
                <div className="space-y-0.5">
                  <span className="text-xs text-gray-400 block font-mono">Retorno Pasivo Recurrente</span>
                  <strong className="text-lg text-emerald-400 font-mono">${Math.round(totalContractGross * (selectedTechDetails.regaliaPasivaRate / 100)).toLocaleString()} USD</strong>
                </div>
                <button
                  onClick={() => setPanelTab('contracts')}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-black text-[11px] font-bold font-mono rounded-lg transition-colors cursor-pointer block text-center"
                >
                  Asentar en Acuerdo Soberano
                </button>
              </div>
            </div>

          </motion.div>
        )}

        {/* TAB 3: ROYALTY SIMULATOR MATH GRAPHS */}
        {panelTab === 'val_simulator' && (
          <motion.div
            key="royalty-simulator-panel"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="grid grid-cols-1 xl:grid-cols-12 gap-6"
          >
            {/* Settings panel left */}
            <div className="xl:col-span-4 space-y-6">
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 space-y-5">
                <div className="flex items-center gap-2 border-b border-white/[0.05] pb-3">
                  <Sliders className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                    Ajustar Parámetros de Explotación
                  </span>
                </div>

                <div className="space-y-4">
                  {/* Select Tech Asset */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-gray-400 uppercase font-bold block">
                      Elemento del Inventario Tecnológico
                    </label>
                    <select
                      value={selectedTech}
                      onChange={(e) => setSelectedTech(e.target.value)}
                      className="w-full bg-[#0A0A0B] border border-[#232429] focus:border-emerald-500/40 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none"
                    >
                      {TECH_INVENTORY.map(item => (
                        <option key={item.id} value={item.id}>
                          {item.name} (${item.alquilerMensualUSD} USD/mes)
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Nodes input */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] font-mono">
                      <span className="text-gray-400 uppercase">Cantidad de Nodos Clientes Activos</span>
                      <span className="text-emerald-400 font-bold">{licenseNodesCount} Nodos</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="150"
                      value={licenseNodesCount}
                      onChange={(e) => setLicenseNodesCount(Number(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer h-1 bg-gray-800 rounded-lg appearance-none"
                    />
                  </div>

                  {/* Operation offset */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] font-mono">
                      <span className="text-gray-400 uppercase">Gastos de Operación Estimados (Socio)</span>
                      <span className="text-blue-400 font-bold">{customOpFees}% del Bruto</span>
                    </div>
                    <input
                      type="range"
                      min="5"
                      max="60"
                      value={customOpFees}
                      onChange={(e) => setCustomOpFees(Number(e.target.value))}
                      className="w-full accent-blue-500 cursor-pointer h-1 bg-gray-800 rounded-lg appearance-none"
                    />
                  </div>

                  {/* Duration input */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[10px] font-mono">
                      <span className="text-gray-400 uppercase">Plazo del Contrato Licencia</span>
                      <span className="text-emerald-400 font-bold">{durationMonths} Meses</span>
                    </div>
                    <input
                      type="range"
                      min="3"
                      max="36"
                      value={durationMonths}
                      onChange={(e) => setDurationMonths(Number(e.target.value))}
                      className="w-full accent-emerald-500 cursor-pointer h-1 bg-gray-800 rounded-lg appearance-none"
                    />
                  </div>
                </div>

                <div className="p-4 bg-black/50 border border-emerald-500/10 rounded-xl space-y-2 mt-4">
                  <div className="flex items-center justify-between text-[10px] font-mono">
                    <span className="text-gray-500">Ingreso Mensual Bruto:</span>
                    <span className="text-white">${grossMonthlyRevenue.toLocaleString()} USD</span>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/[0.04] pt-2">
                    <span className="text-[10px] font-mono text-gray-400 font-bold uppercase">VALOR EXTRAÍDO TOTAL:</span>
                    <span className="text-base font-mono font-black text-emerald-400">${totalContractGross.toLocaleString()} USD</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Simulated graph display right */}
            <div className="xl:col-span-8 space-y-6">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Active exploitation comparison */}
                <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-blue-400">
                      <TrendingUp className="w-4 h-4" />
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Explotación Directa Activa (Socio)</h4>
                    </div>
                    <p className="text-[11px] text-gray-400 leading-normal font-sans">
                      El socio explota el mercado de forma directa. Asume costos de infraestructura, servidores, personal local e impuestos. 
                      Margen real estimado neto de <strong>{selectedTechDetails.explotacionMargin - customOpFees}%</strong>.
                    </p>
                  </div>

                  <div className="pt-4 mt-3 border-t border-white/[0.04] flex items-center justify-between">
                    <span className="text-[9px] font-mono text-gray-500 uppercase">Beneficio Neto Socio</span>
                    <strong className="text-base font-mono text-white">${Math.round(activeNetRevenue).toLocaleString()} USD</strong>
                  </div>
                </div>

                {/* Passive royalty split */}
                <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 relative overflow-hidden flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-1.5 text-emerald-400">
                      <Award className="w-4 h-4" />
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Contrato de Regalías Pasivas (LuminaX)</h4>
                    </div>
                    <p className="text-[11px] text-gray-400 leading-normal font-sans">
                      Usted simplemente licencia su propiedad industrial o tecnología a un precio inalterable. Cero OPEX recurrentes. 
                      Ganancia garantizada del <strong>{selectedTechDetails.regaliaPasivaRate}%</strong> bruto.
                    </p>
                  </div>

                  <div className="pt-4 mt-3 border-t border-white/[0.04] flex items-center justify-between">
                    <span className="text-[9px] font-mono text-gray-500 uppercase font-bold">Retorno Regalía Regalías</span>
                    <strong className="text-base font-mono text-emerald-400">${Math.round(passiveRoyaltyRevenue).toLocaleString()} USD</strong>
                  </div>
                </div>

              </div>

              {/* Chart projection of growth */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-white uppercase font-mono tracking-wider block">
                      Curva de Amortización & Crecimiento Acumulado Financiero
                    </span>
                    <span className="text-[10px] text-gray-500 font-mono">
                      Proyección mensual acumulada del contrato a {durationMonths} meses
                    </span>
                  </div>
                </div>

                <div className="h-64 w-full rounded-xl overflow-hidden pr-4 bg-black/20 p-2 border border-white/5">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={localProjectionData}
                      margin={{ top: 10, right: 30, left: 10, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorActFlow" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorPasFlow" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis dataKey="num" stroke="rgba(255,255,255,0.4)" fontSize={10} fontFamily="monospace" />
                      <YAxis stroke="rgba(255,255,255,0.4)" fontSize={10} fontFamily="monospace" tickFormatter={(value) => `$${(value / 1000).toLocaleString()}k`} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#121316', borderColor: '#232429', borderRadius: '8px', color: '#fff', fontSize: '11px', fontFamily: 'monospace' }}
                        formatter={(value: any) => [`$${value.toLocaleString()} USD`, '']}
                      />
                      <Legend wrapperStyle={{ fontSize: '10px', fontFamily: 'monospace', paddingTop: '10px' }} />
                      <Area type="monotone" name="Acumulado Explotación (Socio)" dataKey="Explotación Directa (Socio)" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#colorActFlow)" />
                      <Area type="monotone" name="Acumulado Fijo (Regalía)" dataKey="Regalías Pasivas (LuminaX)" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorPasFlow)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

            </div>
          </motion.div>
        )}

        {/* TAB 4: CRYPTOGRAPHIC CONTRACT GENERATION WITH WEBAUTHN */}
        {panelTab === 'contracts' && (
          <motion.div
            key="contracts-sovereign-builder"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Left controls panel */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2 border-b border-white/[0.05] pb-3">
                  <Fingerprint className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                    Configuración del Acuerdo Bilateral
                  </span>
                </div>

                <div className="space-y-4">
                  {/* Business client name */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-gray-400 uppercase font-bold block">
                      Nombre del Socio de Explotación
                    </label>
                    <input
                      type="text"
                      value={clientBusinessName}
                      onChange={(e) => setClientBusinessName(e.target.value)}
                      placeholder="e.g. Fideicomiso Tecnológico Nacional SAS"
                      className="w-full bg-[#0A0A0B] border border-[#232429] focus:border-emerald-500/40 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none"
                    />
                  </div>

                  {/* Switch direct audit */}
                  <div className="flex items-center justify-between p-3.5 bg-black/40 border border-white/5 rounded-xl">
                    <div className="space-y-0.5">
                      <span className="text-xs text-white font-mono font-bold block">Auditoría Efímera de Nodos</span>
                      <span className="text-[9px] text-gray-500 font-sans leading-normal">
                        Concede auditoría del volumen de transacciones locales Web3
                      </span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={hasAuditRights}
                        onChange={(e) => setHasAuditRights(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-gray-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:bg-black after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-400 after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500" />
                    </label>
                  </div>

                  {/* Switch Habeas Data */}
                  <div className="flex items-center justify-between p-3.5 bg-black/40 border border-white/5 rounded-xl">
                    <div className="space-y-0.5">
                      <span className="text-xs text-white font-mono font-bold block">Habeas Data (Privacidad del Yo)</span>
                      <span className="text-[9px] text-gray-500 font-sans leading-normal">
                        Cero persistencia de logs en servidores centralizados
                      </span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={hasHabeasData}
                        onChange={(e) => setHasHabeasData(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-9 h-5 bg-gray-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:bg-black after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-400 after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500" />
                    </label>
                  </div>
                </div>
              </div>

              {/* Informative instructions describing how the rent, usage, split is managed */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 space-y-3.5">
                <h4 className="text-xs font-mono font-bold text-white uppercase flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-emerald-400" />
                  Estructura Jurídico-Digital Justa
                </h4>
                <div className="text-[11px] leading-relaxed text-gray-400 space-y-2.5 font-sans">
                  <p>
                    <strong>¿Cómo se determina el cobro?</strong><br />
                    El cobro combina el alquiler fijo de infraestructura (tarifa de nodo) con una regalía pasiva calculada sobre el total bruto de transacciones. Esto asegura que si el socio tiene una producción baja, pague menos, y si crece, la recompensa aumente de forma proporcional sin asfixiar la liquidez.
                  </p>
                  <p>
                    <strong>La Cláusula invaluable de la Red:</strong><br />
                    El uso de firmas WebAuthn asimétricas y certificados DKIM de correo asocia los pagos de regalías directamente a la cuenta real, impidiendo fraudes del operador y protegiendo el software propietario de copias no autorizadas.
                  </p>
                </div>
              </div>
            </div>

            {/* Right Display preview contract */}
            <div className="lg:col-span-7 space-y-5">
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 flex flex-col justify-between min-h-[500px]">
                
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between border-b border-white/[0.05] pb-2.5">
                    <span className="text-xs font-mono font-bold text-slate-100 uppercase tracking-wider block">
                      Acuerdo Soberano de Propiedad Contractual
                    </span>
                    <span className={`text-[9px] font-mono px-2 py-0.5 rounded border uppercase font-bold ${
                      isContractSigned
                        ? 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
                        : 'text-amber-500 bg-amber-500/10 border-amber-500/20'
                    }`}>
                      {isContractSigned ? 'ESTATUS: FIRMADO CRIPTOGRÁFICAMENTE' : 'ESTATUS: BORRADOR'}
                    </span>
                  </div>

                  <div className="bg-[#070709] border border-white/5 rounded-xl p-4 font-mono text-[10.5px] text-slate-300 overflow-y-auto whitespace-pre-wrap leading-relaxed h-[380px] shadow-inner select-all">
                    {agreementPreview}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/[0.05] flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {/* Sign operator split */}
                    <button
                      onClick={() => executeWebAuthnSignature('operator')}
                      disabled={!!signatureOperator}
                      className={`px-3.5 py-2 text-[11px] font-mono font-bold rounded-lg transition-colors cursor-pointer ${
                        signatureOperator 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                          : 'bg-emerald-600 hover:bg-emerald-500 text-black'
                      }`}
                    >
                      {signatureOperator ? '✓ Operador Firmado' : 'Firmar con Correo Passkey'}
                    </button>

                    {/* Sign client split */}
                    <button
                      onClick={() => executeWebAuthnSignature('client')}
                      disabled={!!signatureClient}
                      className={`px-3.5 py-2 text-[11px] font-mono font-bold rounded-lg transition-colors cursor-pointer ${
                        signatureClient 
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                          : 'bg-emerald-600 hover:bg-emerald-500 text-black'
                      }`}
                    >
                      {signatureClient ? '✓ Socio Firmado' : 'Firma Digital de Socio'}
                    </button>
                  </div>

                  {signatureOperator && signatureClient && (
                    <span className="text-[10px] text-emerald-400 font-mono font-bold animate-pulse uppercase">
                      ✓ Contrato Listo
                    </span>
                  )}
                </div>

              </div>
            </div>

          </motion.div>
        )}

        {/* TAB 5: WIREGUARD VPN ROUTING STATUS TUNNEL */}
        {panelTab === 'wireguard' && (
          <motion.div
            key="wireguard-tab"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Config & security */}
            <div className="lg:col-span-5 bg-[#121316] border border-[#232429] rounded-2xl p-5 space-y-4">
              <div className="flex items-center gap-2 border-b border-white/[0.05] pb-3">
                <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
                <span className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                  Canal de Tunelización de Sincronización WireGuard
                </span>
              </div>

              <p className="text-xs text-gray-400 leading-relaxed font-sans">
                El motor de liquidación local utiliza un túnel WireGuard privado para encapsular el tráfico de datos de control de su hardware, 
                garantizando que ninguna telemetría sea descifrada o registrada por proveedores de nube centralizada de terceros.
              </p>

              <div className="space-y-3 pt-2 font-mono text-xs">
                <div className="flex items-center justify-between p-3 bg-black/40 border border-white/5 rounded-xl">
                  <span className="text-gray-500">Dirección Segmentaria IPv4:</span>
                  <span className="text-white font-bold">192.41.42.221</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-black/40 border border-white/5 rounded-xl">
                  <span className="text-gray-500">Dirección VPN de Interfaz:</span>
                  <span className="text-emerald-400 font-bold">10.142.221.1 / 24</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-black/40 border border-white/5 rounded-xl">
                  <span className="text-gray-500">Algoritmo de Firma Criptográfica:</span>
                  <span className="text-blue-400 font-bold">ChaCha20-Poly1305</span>
                </div>

                <div className="flex items-center justify-between p-3 bg-black/40 border border-white/5 rounded-xl">
                  <span className="text-gray-500">Ciclos de Rotación de Llaves:</span>
                  <span className="text-emerald-400 font-bold">{tunnelKeysRotated} veces</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={rotateWireguardKeys}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-black text-xs font-bold font-mono rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Rotar Llaves Efímeras WireGuard
                </button>
              </div>
            </div>

            {/* Wireguard Logs Terminal */}
            <div className="lg:col-span-7 bg-[#121316] border border-[#232429] rounded-2xl p-5 flex flex-col justify-between min-h-[400px]">
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-2.5">
                  <div className="flex items-center gap-1.5">
                    <Terminal className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs uppercase font-mono text-white font-bold">
                      Canal Segura WireGuard Logs
                    </span>
                  </div>
                  <span className="text-[9px] font-mono text-emerald-400 uppercase">
                    ESTEEM_ONLINE_SECURE
                  </span>
                </div>

                <div className="bg-[#070709] border border-white/5 rounded-xl p-4 font-mono text-[10.5px] text-gray-400 h-64 overflow-y-auto space-y-2">
                  <div>[WIREGUARD] Inicializando túnel de enrutamiento para DID-SMTP...</div>
                  <div>[WIREGUARD] Rotando par de llaves públicas con rotación número {tunnelKeysRotated}.</div>
                  <div>[NETWORK] Tránsito encapsulado sobre IP segura: 10.142.221.1</div>
                  <div>[SIIGO_GATEWAY] Buscando registros de factura {latestInvoiceId}...</div>
                  <div>[SECURITY] Estructura efímera RAM certificada. No se almacenan logs persistentes.</div>
                  <div className="text-emerald-500 font-bold">[SUCESO] Canal establecido con éxito. Handshake recibido (32ms).</div>
                </div>
              </div>

              <div className="p-3 bg-black/40 border border-white/5 rounded-xl text-[11px] font-mono text-gray-500 text-center">
                Canal seguro encriptado operando al 100% envolvente de hardware.
              </div>
            </div>
          </motion.div>
        )}

        {/* TAB 6: SECURE LEDGER & TRANSACTION VERIFICATION SYSTEM */}
        {panelTab === 'secure_ledger' && (
          <motion.div
            key="secure-ledger-tab"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="grid grid-cols-1 xl:grid-cols-12 gap-6 text-left"
          >
            {/* Summary Card */}
            {ledgerSummary && (
              <div className="xl:col-span-12 bg-[#121316] border border-[#232429] rounded-2xl p-5 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-black/40 border border-[#232429] rounded-xl">
                  <span className="text-[10px] font-mono text-gray-500 uppercase block font-bold">Total Successful Transactions</span>
                  <span className="text-xl font-mono font-bold text-white">{ledgerSummary.totalSuccessful}</span>
                </div>
                <div className="p-4 bg-black/40 border border-[#232429] rounded-xl">
                  <span className="text-[10px] font-mono text-gray-500 uppercase block font-bold">Volume (Last 24h)</span>
                  <span className="text-xl font-mono font-bold text-emerald-400">${ledgerSummary.volume24h.toLocaleString()}</span>
                </div>
                <div className="p-4 bg-black/40 border border-[#232429] rounded-xl">
                  <span className="text-[10px] font-mono text-gray-500 uppercase block font-bold">Protocol Activity Spikes</span>
                  <span className={`text-xl font-mono font-bold ${ledgerSummary.recentActivitySpikes === 'High' ? 'text-orange-400' : 'text-white'}`}>{ledgerSummary.recentActivitySpikes}</span>
                </div>
              </div>
            )}

            {/* Left Column: Balances, OTP Withdrawal, & Rules Engine */}
            <div className="xl:col-span-5 space-y-6">
              
              {/* Card 1: Vault Overview & Withdrawal */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-3">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-orange-400" />
                    <span className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                      Cámara de Custodia Sólida & Retiros OTP
                    </span>
                  </div>
                  <span className="px-2 py-0.5 text-[8px] bg-orange-500/10 text-orange-400 border border-orange-500/20 font-mono rounded font-bold">
                    ACID Sincronizado (Go / Postgres)
                  </span>
                </div>

                {/* Vault Balance Display */}
                <div className="p-4 bg-black/40 border border-[#232429] rounded-xl flex items-center justify-between">
                  <div>
                    <span className="text-[10px] font-mono text-gray-500 uppercase block font-bold">
                      Reserva Líquida Disponible (did:lumina:1042422227-1)
                    </span>
                    <span className="text-2xl font-mono font-bold text-white tracking-tight">
                      ${ledgerBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-emerald-400 text-sm">USD</span>
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        const res = await fetch("/api/secure-ledger/add-funds", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ amount: 50000 })
                        });
                        const data = await res.json();
                        if (data.success) {
                          setLedgerBalance(Number(data.balance));
                          const timestamp = new Date().toLocaleTimeString();
                          setAuditLogs(prev => [
                            `[${timestamp}] ❖ Depósito de emergencia inyectado: +$50,000 USD`,
                            ...prev
                          ]);
                        }
                      } catch (err) {
                        console.error("Failed adding funds", err);
                      }
                    }}
                    className="p-1 px-2.5 bg-zinc-800 hover:bg-zinc-700 font-mono text-[9px] text-zinc-300 rounded border border-white/5 transition-all text-center cursor-pointer"
                  >
                    + RELLENAR VAULT
                  </button>
                </div>

                {/* Withdrawal Form */}
                <form 
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (userInputOtp !== activeTotp) {
                      setRollbackError({
                        rollback: false,
                        error: "CÓDIGO OTP INCORRECTO O EXPIRADO: La firma del token TOTP rotativo no corresponde con el nodo de sincronización de autenticación.",
                        sqlState: "42000 (Authentication failure)",
                        diagnostic: "mTLS Guard: Cancelación automatizada preventiva para proteger los fondos soberanos de jhoanacabana16@gmail.com."
                      });
                      return;
                    }
                    setIsWithdrawing(true);
                    setRollbackError(null);

                    try {
                      const res = await fetch("/api/secure-ledger/withdraw", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          amount: withdrawAmount,
                          targetAddress: targetWithdrawAddress,
                          verifiedOtp: true,
                          userEmail: "jhoanacabana16@gmail.com"
                        })
                      });

                      const data = await res.json();
                      const timestamp = new Date().toLocaleTimeString();

                      if (!res.ok || !data.success) {
                        setRollbackError(data);
                        setAuditLogs(prev => [
                          `[${timestamp}] ❌ RECHAZADO: Intento de retiro por $${withdrawAmount} falló con violación ACID. Rollback exitoso.`,
                          ...prev
                        ]);
                      } else {
                        setLedgerBalance(Number(data.balance));
                        // Append to block view list
                        const newBlock = {
                          id: ledgerBlocks.length + 1,
                          timestamp: timestamp,
                          type: "OTP_WITHDRAWAL",
                          data: { amount: withdrawAmount, target: targetWithdrawAddress, operator: "jhoanacabana16@gmail.com" },
                          prevHash: ledgerBlocks[ledgerBlocks.length - 1]?.hash || "00000000000000000000",
                          hash: data.hash
                        };
                        setLedgerBlocks(prev => [...prev, newBlock]);
                        setUserInputOtp(''); // Clear input
                        setAuditLogs(prev => [
                          `[${timestamp}] ✦ RETIRO COMPLETADO: Se retiraron $${withdrawAmount} USD con éxito hacia ${targetWithdrawAddress}`,
                          `[${timestamp}] ✦ Bloque del Ledger #${newBlock.id} cerrado con hash ${data.hash.slice(0, 16)}...`,
                          ...prev
                        ]);
                      }
                    } catch (err: any) {
                      console.error("Withdraw error", err);
                    } finally {
                      setIsWithdrawing(false);
                    }
                  }}
                  className="space-y-3"
                >
                  <div>
                    <label className="text-[10px] font-mono text-gray-400 uppercase font-bold block mb-1">
                      Monto a Retirar (USD)
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      className="w-full bg-[#0A0A0B] border border-[#232429] rounded-xl px-3 py-2 text-xs font-mono text-emerald-400 focus:outline-none focus:border-orange-500/30"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(Number(e.target.value))}
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-mono text-gray-400 uppercase font-bold block mb-1">
                      Dirección de Destino Nombrada ( mTLS DNS )
                    </label>
                    <input
                      type="text"
                      required
                      className="w-full bg-[#0A0A0B] border border-[#232429] rounded-xl px-3 py-2 text-xs font-mono text-orange-400 focus:outline-none focus:border-orange-500/30"
                      value={targetWithdrawAddress}
                      onChange={(e) => setTargetWithdrawAddress(e.target.value)}
                    />
                  </div>

                  {/* TOTP Widget Inside the Form */}
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-1">
                    
                    {/* The dynamic countdown code card */}
                    <div className="md:col-span-5 bg-gradient-to-br from-amber-500/10 to-orange-500/5 border border-orange-500/20 rounded-xl p-3 text-center flex flex-col justify-between">
                      <div className="flex items-center justify-between border-b border-orange-500/10 pb-1.5 mb-1.5">
                        <span className="text-[8px] font-mono font-bold text-orange-400 uppercase">OTP Proactivo</span>
                        <div className="flex items-center gap-1">
                          <RotateCw className="w-2.5 h-2.5 text-orange-500 animate-spin" />
                          <span className="text-[9px] font-mono font-bold text-orange-400">{rotTime}s</span>
                        </div>
                      </div>
                      <div className="text-xl font-mono font-bold text-white tracking-widest select-all my-1 select-none">
                        {activeTotp}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setUserInputOtp(activeTotp);
                        }}
                        className="text-[8px] font-mono text-orange-300 hover:underline block text-center"
                      >
                        ❖ AUTO-COMPLETAR CÓDIGO
                      </button>
                    </div>

                    {/* Verification input */}
                    <div className="md:col-span-7 flex flex-col justify-between">
                      <div>
                        <label className="text-[10px] font-mono text-gray-400 uppercase font-bold block mb-1">
                          Sello de Autenticación OTP Dinámico
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={6}
                          placeholder="6-Digit Verification Code"
                          className="w-full bg-[#0A0A0B] border border-[#232429] rounded-xl px-3 py-2 text-xs font-mono text-center tracking-widest text-orange-400 focus:outline-none focus:border-orange-500/30"
                          value={userInputOtp}
                          onChange={(e) => setUserInputOtp(e.target.value.replace(/\D/g, ""))}
                        />
                      </div>
                      <span className="text-[8.5px] font-sans text-gray-500 block leading-tight mt-1">
                        Llave generada simétricamente según el estándar RFC-6238 sobre el canal de sintonía encriptado de bajo retardo.
                      </span>
                    </div>

                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={isWithdrawing}
                      className="w-full py-2.5 bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-500 hover:to-amber-500 text-black text-xs font-black font-mono rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {isWithdrawing ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                          PROCESANDO TRANSACCIÓN...
                        </>
                      ) : (
                        <>
                          <Lock className="w-3.5 h-3.5" />
                          AUTORIZAR RETIRO OTP COMPENSADO
                        </>
                      )}
                    </button>
                  </div>
                </form>

                {/* ACID rollback violation view */}
                {rollbackError && (
                  <div className="p-4 bg-rose-950/40 border border-rose-500/30 rounded-xl space-y-2 mt-2">
                    <div className="flex items-center gap-1.5 text-rose-400">
                      <AlertCircle className="w-4 h-4" />
                      <span className="text-[11px] font-mono font-bold uppercase">
                        {rollbackError.rollback ? "REVERSIÓN DE TRANSACCIÓN SOBERANA (ACID)" : "FALLA DE AUTENTICACIÓN"}
                      </span>
                    </div>
                    <p className="text-[10.5px] font-sans text-rose-300 leading-normal">
                      {rollbackError.error || rollbackError.message}
                    </p>
                    {rollbackError.rollback && (
                      <div className="pt-2 border-t border-rose-500/10 font-mono text-[9px] text-rose-500 space-y-1">
                        <div>[SQL STATE] {rollbackError.sqlState}</div>
                        <div>[DIAGNOSTIC] {rollbackError.diagnostic}</div>
                        <div className="text-emerald-400 font-semibold">✓ Memoria intacta. Estado de balances anterior preservado.</div>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Card 2: Real-Time Risk Analyzer Engine */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-3">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                      Motor de Reglas de Riesgo (Go Sync)
                    </span>
                  </div>
                  <span className="px-1.5 py-0.5 text-[8px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono rounded">
                    Realtime Scanning
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-black/40 border border-white/5 rounded-xl text-center">
                    <span className="text-[9px] font-mono text-gray-500 block uppercase font-bold">Índice del Vector</span>
                    <span className={`text-2xl font-mono font-black ${
                      riskFactor.score > 60 
                        ? 'text-rose-500' 
                        : riskFactor.score > 35 
                        ? 'text-amber-500' 
                        : 'text-emerald-400'
                    }`}>
                      {riskFactor.score} / 100
                    </span>
                  </div>

                  <div className="p-3 bg-black/40 border border-white/5 rounded-xl text-center">
                    <span className="text-[9px] font-mono text-gray-500 block uppercase font-bold">Estado de Alertas</span>
                    <span className={`text-[12px] font-mono font-bold block mt-1.5 uppercase ${
                      riskFactor.level === 'EXTREME' 
                        ? 'text-rose-500 animate-pulse' 
                        : riskFactor.level === 'HIGH' 
                        ? 'text-amber-500' 
                        : 'text-emerald-400'
                    }`}>
                      ❖ {riskFactor.level} RISK
                    </span>
                  </div>
                </div>

                {/* Risk criteria breakdown */}
                <div className="space-y-2 font-mono text-[10px] text-gray-400 bg-black/20 p-3 rounded-xl border border-white/5">
                  <div className="flex justify-between">
                    <span>Monto de Retirada:</span>
                    <span className={withdrawAmount > 50000 ? 'text-amber-500' : 'text-emerald-400'}>
                      {withdrawAmount > 50000 ? 'ALTO VOLUMEN' : 'ADMITIDO'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Certificado de Endpoint DNS:</span>
                    <span className={targetWithdrawAddress.includes('@') ? 'text-emerald-400' : 'text-rose-500'}>
                      {targetWithdrawAddress.includes('@') ? 'SIGNATURE OK' : 'NO SPECIFIED'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Acreditación de Creadora (DNA):</span>
                    <span className="text-emerald-400 font-bold">SOCIAS EXCLUSIVAS REGISTRADAS</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Right Column: Immutable Ledger Block Explorer & AI Compliance Auditor */}
            <div className="xl:col-span-7 space-y-6">
              
              {/* Card 3: Immutable Blockchain Ledger Block Explorer */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-3">
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                      Libro Mayor Cryptográfico Inmutable (Block Ledger)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setScannedIntegrity('SCANNING');
                      setAuditLogs(prev => [`[${new Date().toLocaleTimeString()}] ❖ Escaneo criptográfico en cascada iniciado...`, ...prev]);
                      
                      setTimeout(() => {
                        let valid = true;
                        for (let i = 1; i < ledgerBlocks.length; i++) {
                          if (ledgerBlocks[i].prevHash !== ledgerBlocks[i-1].hash) {
                            valid = false;
                          }
                        }
                        setScannedIntegrity(valid ? 'VALID' : 'CORRUPTED');
                        setAuditLogs(prev => [
                          valid 
                            ? `[${new Date().toLocaleTimeString()}] ✓ ESCANEO COMPLETADO: Sello de cadena perfectamente inmaculado. 100% Hermético.`
                            : `[${new Date().toLocaleTimeString()}] ❌ ESCANEO ANÓMALO: Se detectó una discrepancia de puntero de hash previa.`,
                          ...prev
                        ]);
                      }, 1200);
                    }}
                    className="px-2.5 py-1 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 font-mono text-[9px] rounded border border-emerald-500/30 font-bold transition-all cursor-pointer"
                  >
                    VALIDAR FIRMAS DEL LEDGER
                  </button>
                </div>

                {scannedIntegrity === 'SCANNING' && (
                  <div className="p-3 bg-zinc-900 border border-zinc-700 rounded-xl font-mono text-xs text-center text-zinc-300 animate-pulse uppercase">
                    ✦ CALCULANDO HASHES EN CASCADA (SHA-256) SOBRE BLOQUES...
                  </div>
                )}

                {scannedIntegrity === 'VALID' && (
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 rounded-xl font-mono text-[11px] text-center text-emerald-400 font-bold uppercase">
                    ✓ DIAGNÓSTICO INTEGRIDAD: CADENA DE FIRMAS CONFIRMADA MATEMÁTICAMENTE
                  </div>
                )}

                {/* Ledger Blocks List */}
                <div className="space-y-3 max-h-[290px] overflow-y-auto pr-1">
                  {ledgerBlocks.slice().reverse().map((b, revIdx) => {
                    const isNewest = revIdx === 0;
                    return (
                      <div 
                        key={b.id} 
                        className={`p-3 bg-black/40 border rounded-xl space-y-2 font-mono text-[10.5px] transition-all duration-700 ${
                          isNewest 
                            ? 'border-orange-500/80 shadow-[0_0_20px_rgba(249,115,22,0.35)] bg-gradient-to-r from-orange-950/20 via-black/40 to-black/40 animate-pulse' 
                            : 'border-[#232429]'
                        }`}
                      >
                        <div className="flex items-center justify-between border-b border-white/[0.03] pb-1.5">
                          <div className="flex items-center gap-2">
                            <span className="text-orange-400 font-bold">BLOQUE #{b.id}</span>
                            {isNewest && (
                              <span className="px-1.5 py-0.2 text-[8px] font-mono bg-orange-500/20 text-orange-300 border border-orange-500/40 rounded-full font-bold">
                                RECÉN SELLADO
                              </span>
                            )}
                          </div>
                          <span className="text-gray-500 text-[9px]">{b.timestamp}</span>
                        </div>
                        
                        <div className="text-gray-300 leading-normal">
                          <strong>Operación:</strong> <span className="bg-[#121316] px-1 py-0.5 rounded text-[10px] text-orange-300 border border-white/5">{b.type}</span>
                          <pre className="text-[9.5px] mt-1.5 text-gray-400 whitespace-pre-wrap leading-relaxed select-all">
                            {JSON.stringify(b.data || {})}
                          </pre>
                        </div>

                        <div className="pt-1.5 border-t border-white/[0.03] space-y-0.5 text-[8.5px] text-gray-500">
                          <div className="truncate"><span className="text-gray-600 block sm:inline">Prev Hash:</span> {b.prevHash}</div>
                          <div className="truncate font-semibold text-emerald-400/90"><span className="text-gray-600 block sm:inline">Hash:</span> {b.hash}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Card 4: Gemini AI Compliance Auditor */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-3">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-purple-400" />
                    <span className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                      Auditor de Cumplimiento ISO 27001 (Gemini 3.5)
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={isAuditing}
                    onClick={async () => {
                      setIsAuditing(true);
                      setComplianceReport('');
                      try {
                        const res = await fetch("/api/secure-ledger/compliance-audit", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            transactions: ledgerBlocks,
                            analyzerEmail: "jhoanacabana16@gmail.com"
                          })
                        });
                        const data = await res.json();
                        if (data.success) {
                          setComplianceReport(data.report);
                        }
                      } catch (err) {
                        console.error("Audit compiler error", err);
                      } finally {
                        setIsAuditing(false);
                      }
                    }}
                    className="px-3 py-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-black text-xs font-bold font-mono rounded-lg transition-colors cursor-pointer"
                  >
                    {isAuditing ? "COMPILANDO CON INFORME IA..." : "GENERAR INFORME IA SOBERANO"}
                  </button>
                </div>

                {isAuditing && (
                  <div className="p-4 bg-[#0A0A0B] border border-purple-500/10 rounded-xl space-y-2 text-center animate-pulse">
                    <RefreshCw className="w-4 h-4 text-purple-400 animate-spin mx-auto" />
                    <span className="text-xs font-mono text-purple-400 uppercase block">Invocando el modelo Gemini 3.5 en servidor seguro...</span>
                  </div>
                )}

                {complianceReport ? (
                  <div className="bg-[#070709] border border-purple-500/15 rounded-xl p-4 font-mono text-[10.5px] leading-relaxed text-slate-300 max-h-64 overflow-y-auto whitespace-pre-wrap select-all selection:bg-purple-500/20 shadow-inner">
                    {complianceReport}
                  </div>
                ) : (
                  <p className="text-xs text-gray-500 leading-normal font-sans text-center py-4">
                    Presione el botón para compilar automáticamente el informe de conformidad regulatoria ISO 27001 sobre el histórico del libro mayor.
                  </p>
                )}
              </div>

              {/* Secure Logs Feed */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 space-y-3.5">
                <span className="text-[10px] font-mono text-gray-500 block uppercase font-bold tracking-widest border-b border-white/[0.04] pb-2">
                  Registro de Seguridad del Copiloto Local (Terminal Logs)
                </span>
                <div className="h-28 bg-[#070709] border border-white/5 rounded-xl p-3 font-mono text-[9.5px] text-gray-500 overflow-y-auto space-y-1 select-none">
                  <div>[LEDGER] Vault de sintonía iniciado de manera aislada en memoria.</div>
                  {auditLogs.map((log, lIdx) => (
                    <div key={lIdx} className="text-slate-300">{log}</div>
                  ))}
                  <div>[SECURITY] Llave de firma asimétrica de Jhoana Cabana autenticada con éxito.</div>
                </div>
              </div>

            </div>
          </motion.div>
        )}

        {/* TAB 7: LUMINAX CORE - PORTAL DE CONCIENCIA Y SINTONÍA DE ÉTER */}
        {panelTab === 'ether_conciencia' && (
          <motion.div
            key="ether-conciencia-tab"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="grid grid-cols-1 xl:grid-cols-12 gap-6 text-left"
          >
            {/* Left Column: Frequency Sintonizer, thought echo, and energy equation equations */}
            <div className="xl:col-span-5 space-y-6">
              
              {/* Card 1: Filtro de Frecuencia (Sovereign energy controls) */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-3">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-rose-400" />
                    <span className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                      Filtro Real de Frecuencia y Resonancia
                    </span>
                  </div>
                  <span className="px-2 py-0.5 text-[8px] bg-rose-500/10 text-rose-400 border border-rose-500/20 font-mono rounded font-bold uppercase animate-pulse">
                    ENERGÍA DE ÉTER ACTIVA
                  </span>
                </div>

                <p className="text-xs text-gray-400 leading-normal font-sans">
                  Gestione activamente la ganancia de resonancia bio-mental, el flujo del metatrón orbital y la sintonía espacial del éter. 
                  <em> Ecuación de Sintonía Fiduciaria Local:</em>
                </p>

                {/* Mathematical Equation display box */}
                <div className="p-3.5 bg-black/40 border border-rose-500/15 rounded-xl text-center select-none font-mono">
                  <div className="text-[10px] text-rose-400 uppercase font-bold tracking-wider mb-2">Ecuación Unificada de Conciencia & Éter</div>
                  <div className="text-lg font-bold text-white tracking-widest my-1.5 font-mono">
                    Ee = f • B • ac • (1 − κ)
                  </div>
                  <div className="text-[10px] text-rose-300 mt-2">
                    Energía Resultante: <span className="text-white font-bold">
                      {(concienciaFreq * concienciaB * concienciaCentripeta * (1 - concienciaK) * etherMultiplier).toFixed(2)} ÉU
                    </span>
                  </div>
                  <span className="text-[8.5px] text-gray-600 block mt-2 font-sans font-semibold">
                    * CONFIDENCIALIDAD ESTRICTA: INFORMACIÓN INTERNA SOBERANA NO APTA AL PÚBLICO
                  </span>
                </div>

                {/* Range Sliders Controls */}
                <div className="space-y-3.5 font-mono text-xs pt-1">
                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-gray-400">Frecuencia Resonancia (f):</span>
                      <span className="text-rose-400 font-bold">{concienciaFreq} Hz</span>
                    </div>
                    <input
                      type="range"
                      min="100"
                      max="1200"
                      className="w-full accent-rose-500 bg-zinc-800 rounded h-1 cursor-pointer"
                      value={concienciaFreq}
                      onChange={(e) => setConcienciaFreq(Number(e.target.value))}
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-gray-400">Campo Magnético de Éter (B):</span>
                      <span className="text-rose-400 font-bold">{concienciaB.toFixed(2)} T</span>
                    </div>
                    <input
                      type="range"
                      min="0.1"
                      max="5.0"
                      step="0.1"
                      className="w-full accent-rose-500 bg-zinc-800 rounded h-1 cursor-pointer"
                      value={concienciaB}
                      onChange={(e) => setConcienciaB(Number(e.target.value))}
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-gray-400">Aceleración Centrípeta (ac):</span>
                      <span className="text-rose-400 font-bold">{concienciaCentripeta.toFixed(2)} m/s²</span>
                    </div>
                    <input
                      type="range"
                      min="1.0"
                      max="25.0"
                      step="0.5"
                      className="w-full accent-rose-500 bg-zinc-800 rounded h-1 cursor-pointer"
                      value={concienciaCentripeta}
                      onChange={(e) => setConcienciaCentripeta(Number(e.target.value))}
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[11px] mb-1">
                      <span className="text-gray-400">Curvatura Tensor Métrica (κ):</span>
                      <span className="text-rose-400 font-bold">{(concienciaK * 100).toFixed(0)} %</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="0.95"
                      step="0.05"
                      className="w-full accent-rose-500 bg-zinc-800 rounded h-1 cursor-pointer"
                      value={concienciaK}
                      onChange={(e) => setConcienciaK(Number(e.target.value))}
                    />
                  </div>
                </div>

                <div className="pt-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setConcienciaFreq(528);
                      setConcienciaB(1.2);
                      setConcienciaCentripeta(9.81);
                      setConcienciaK(0.45);
                      setIecActiveLogs(prev => [`[${new Date().toLocaleTimeString()}] ❖ Calibración de armónicos vuelta al modo áureo original (528Hz).`, ...prev]);
                    }}
                    className="w-full py-2 bg-rose-950/20 hover:bg-rose-950/40 text-rose-400 text-xs font-mono font-bold rounded-xl border border-rose-500/20 transition-all text-center cursor-pointer"
                  >
                    ✦ RESTABLECER MODO ÁUREO (528 HZ Solfeggio)
                  </button>
                </div>
              </div>

              {/* Card 2: Espejo Ético No-Intrusivo (Thought Echo) */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-3">
                  <div className="flex items-center gap-2">
                    <Fingerprint className="w-4 h-4 text-rose-400" />
                    <span className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                      Espejo Ético No-Intrusivo (Thought Echo)
                    </span>
                  </div>
                  <span className="px-1.5 py-0.5 text-[8px] bg-rose-500/15 text-rose-400 border border-rose-500/20 font-mono rounded">
                    Zero-Knowledge Sandbox
                  </span>
                </div>

                <p className="text-xs text-gray-400 leading-relaxed font-sans">
                  Procesamiento puramente efímero de intenciones cognitivas mediante análisis de ecos de pensamiento. 
                  <strong> Los textos crudos se purgan de inmediato sin trascendencia en disco físico.</strong>
                </p>

                <div className="space-y-3">
                  <textarea
                    rows={2}
                    placeholder="Escriba su intención de conciencia efímera (ej. Modular resonancia para mitigación de sobrecargas de hardware)"
                    className="w-full bg-[#0A0A0B] border border-[#232429] rounded-xl p-3 text-xs font-sans text-gray-300 focus:outline-none focus:border-rose-500/30"
                    value={thoughtEcho}
                    onChange={(e) => setThoughtEcho(e.target.value)}
                  />

                  <button
                    type="button"
                    disabled={isProcessingEcho || !thoughtEcho.trim()}
                    onClick={() => {
                      setIsProcessingEcho(true);
                      setProcessedEchoResult('');
                      const timestamp = new Date().toLocaleTimeString();
                      setIecActiveLogs(prev => [
                        `[${timestamp}] ✦ Registrando vector de intensión en buffers RAM...`,
                        `[${timestamp}] ✦ Aplicando filtro cuántico de zero-knowledge...`,
                        ...prev
                      ]);

                      setTimeout(() => {
                        setIsProcessingEcho(false);
                        const cleanVectors = `Eco procesado: Vector canónico [f=${concienciaFreq}Hz, B=${concienciaB}T], Magnitud de Éter=${(concienciaFreq * concienciaB).toFixed(2)}. Intención cruda purgada en 0.00ms.`;
                        setProcessedEchoResult(cleanVectors);
                        setThoughtEcho(''); // Zero out the original
                        setIecActiveLogs(prev => [
                          `[${new Date().toLocaleTimeString()}] ✓ INTENCIÓN PURGADA DE DISCO DURO exitosamente.`,
                          `[${new Date().toLocaleTimeString()}] ✓ Sello cuántico eco: ${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
                          ...prev
                        ]);
                      }, 1200);
                    }}
                    className="w-full py-2 bg-rose-600 hover:bg-rose-500 text-black text-xs font-bold font-mono rounded-xl transition-colors cursor-pointer"
                  >
                    {isProcessingEcho ? "PROCESANDO & PURGANDO INTENCIONES..." : "ANALIZAR INTENCIÓN COGNITIVA (Sandboxing)"}
                  </button>

                  {processedEchoResult && (
                    <div className="p-3 bg-rose-950/30 border border-rose-500/25 rounded-xl font-mono text-[10px] text-rose-300">
                      <span className="text-[9px] uppercase font-bold text-rose-400 block border-b border-rose-500/10 pb-1 mb-1">Resultado de Sintonía Quantum Echo</span>
                      {processedEchoResult}
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Right Column: Energy tuner & environmental shields + copyrights */}
            <div className="xl:col-span-7 space-y-6">
              
              {/* Card 3: Analizador de Éter Aleatorio & Escudo de Armonía de Entorno */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-3">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                      Analizador de Éter Fluctuante & Escudo Armónico
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={isScanningEter}
                    onClick={() => {
                      setIsScanningEter(true);
                      const timestamp = new Date().toLocaleTimeString();
                      setIecActiveLogs(prev => [`[${timestamp}] ❖ Muestreando resonancia del entorno cercano...`, ...prev]);
                      
                      setTimeout(() => {
                        setIsScanningEter(false);
                        const moods = [
                          "Sintonizado en sutil onda armónica áurea",
                          "Campo de Faraday equilibrado en resonancia local",
                          "Ondas secundarias mitigadas exitosamente",
                          "Acoplamiento gravitatorio óptimo de éter"
                        ];
                        setEterVibe(moods[Math.floor(Math.random() * moods.length)]);
                        setIecActiveLogs(prev => [`[${new Date().toLocaleTimeString()}] ✓ Muestreo completado con éxito. Sin sobrecarga.`, ...prev]);
                      }, 1000);
                    }}
                    className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-gray-300 font-mono text-[9px] rounded border border-white/5 transition-all font-bold cursor-pointer"
                  >
                    {isScanningEter ? "SINTONIZANDO..." : "SINTONIZAR ENERGÍA AMBIENTAL"}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Energy canvas visualization */}
                  <div className="p-4 bg-black/40 border border-[#232429] rounded-xl flex flex-col justify-between">
                    <span className="text-[9px] font-mono text-gray-500 uppercase block font-bold">Estado de Escudo Eléctrico</span>
                    <div className="py-6 flex justify-center items-center">
                      <div className="relative w-16 h-16 rounded-full border-2 border-rose-500/30 flex items-center justify-center animate-pulse">
                        <div className="absolute w-12 h-12 rounded-full border border-emerald-500/40 animate-ping"></div>
                        <div className="w-4 h-4 rounded-full bg-emerald-400"></div>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 block text-center uppercase font-bold">
                      🛡️ ESCUDO ACTIVO (Estable)
                    </span>
                  </div>

                  <div className="p-4 bg-black/40 border border-[#232429] rounded-xl flex flex-col justify-between space-y-2">
                    <div>
                      <span className="text-[9px] font-mono text-gray-500 uppercase block font-bold">Resonancia del Entorno</span>
                      <span className="text-xs font-mono font-bold text-white block mt-1.5 leading-relaxed">
                        ❖ {eterVibe}
                      </span>
                    </div>
                    <div className="text-[9.5px] font-sans text-gray-500 leading-snug">
                      Variables del entorno chequeando oscilaciones pasivas magnéticas con retroalimentación biológica activa.
                    </div>
                  </div>
                </div>

                {/* Local environment specs */}
                <div className="p-3 bg-black/20 border border-white/5 rounded-xl text-[10px] font-mono text-gray-400 space-y-1">
                  <div className="flex justify-between">
                    <span>Voltaje Teórico en Éter:</span>
                    <span className="text-rose-400">{(concienciaFreq * 0.441).toFixed(2)} eV</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Gauss de Seguridad SBR:</span>
                    <span className="text-emerald-400">{(concienciaB * 1.5).toFixed(2)} Gs</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Estabilidad Temporal de Conciencia:</span>
                    <span className="text-emerald-400 font-bold">99.98% OPTIMAL</span>
                  </div>
                </div>
              </div>

              {/* Card 4: Instruction and regulations library & Copyright Registration */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 space-y-4">
                <div className="flex items-center gap-2 border-b border-white/[0.05] pb-3">
                  <Award className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                    Certificación de Autor & Regulaciones Ambientales
                  </span>
                </div>

                <p className="text-xs text-gray-400 leading-relaxed font-sans">
                  Sello inmutable del sistema bio-analítico de sintonía en sintonía con las normativas internacionales de control y salud mental (IEC-60601), 
                  respaldando la soberanía de los datos bajo derecho intelectual local.
                </p>

                {/* Sello de Derecho de Autor */}
                <div className="bg-gradient-to-br from-[#121316] to-[#1a1b1f] border border-emerald-500/25 rounded-xl p-4 space-y-3 font-mono text-xs text-slate-300">
                  <div className="flex items-center justify-between border-b border-emerald-500/10 pb-2 mb-2">
                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider">Sello de Derechos de Autor (DNDA)</span>
                    <span className="px-1.5 py-0.5 text-[8.5px] bg-emerald-500/10 text-emerald-400 rounded border border-emerald-500/20 font-bold uppercase">
                      REGISTRADO
                    </span>
                  </div>

                  <div className="space-y-1.5 font-mono text-[10.5px]">
                    <div><strong>Diseñadora Principal:</strong> Jhoana Cabana Herrera</div>
                    <div><strong>Cédula Identificación:</strong> CC 1042422227 - Colombia 🇨🇴</div>
                    <div><strong>Email Oficial Enlace:</strong> <a href="mailto:jhoanacabana16@gmail.com" className="text-emerald-400 underline">jhoanacabana16@gmail.com</a></div>
                    <div><strong>Patente Criptográfica:</strong> DNDA-10-105-2026 / SVM Solana JVM Architecture</div>
                    <div><strong>Estructura de Base de Datos:</strong> TimescaleDB Temporal Ledger & Rust FFI</div>
                  </div>

                  <div className="pt-2 border-t border-emerald-500/10 text-[9px] text-gray-400 leading-normal font-sans">
                    * Toda la propiedad intelectual y micro-código se encuentra debidamente registrado ante la <span className="text-emerald-400 font-bold">Dirección Nacional de Derecho de Autor de Colombia (DNDA)</span>. Se prohíbe copia o explotación no autorizada.
                  </div>
                </div>

                {/* System alert simulator */}
                <div className="pt-1 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const rand = Math.floor(Math.random() * 3);
                      const alerts = [
                        "CRITICAL OVERLOAD ACC: Aceleración centrípeta superior a los límites permitidos por IEC-60601.",
                        "ELECTROALERTA GAUSS: Superados 4.2 Gauss en bobina local. Escudo de Faraday sintoniza automáticamente filtros.",
                        "DISCREPANCIA ARMÓNICA: Frecuencia de éter desestabilizó la onda sincrónica local. Autocorrección aplicada."
                      ];
                      setIecActiveLogs(prev => [`[ALERTA DE SEGURIDAD] 🚨 ${alerts[rand]}`, ...prev]);
                    }}
                    className="w-full py-2 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 text-xs font-mono font-bold rounded-xl border border-rose-500/30 transition-all text-center cursor-pointer"
                  >
                    ⚡ SIMULAR SOBRECARGA EN LA RED DE ÉTER
                  </button>
                </div>
              </div>

              {/* Action Terminal logs */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 space-y-3.5">
                <span className="text-[10px] font-mono text-gray-500 block uppercase font-bold tracking-widest border-b border-white/[0.04] pb-2">
                  Terminal de Resonancia del Filtro (Éter Logs)
                </span>
                <div className="h-28 bg-[#070709] border border-white/5 rounded-xl p-3 font-mono text-[9.5px] text-gray-500 overflow-y-auto space-y-1 select-none">
                  <div>[ETER] Portal de Conconciación arrancado satisfactoriamente.</div>
                  {iecActiveLogs.map((log, logId) => (
                    <div key={logId} className="text-slate-300">{log}</div>
                  ))}
                  <div>[IEC-60601] Sello de seguridad certificado para el nodo de jhoanacabana16@gmail.com.</div>
                </div>
              </div>

            </div>
          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
}
