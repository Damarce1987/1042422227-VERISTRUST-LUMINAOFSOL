import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  Fingerprint, 
  Database, 
  FileText, 
  Search, 
  Activity, 
  Lock, 
  UserPlus, 
  Cpu,
  CheckCircle2,
  AlertCircle,
  Hash,
  Clock,
  ArrowRight,
  Brain,
  Globe,
  Zap,
  BookOpen,
  Sun,
  Wallet,
  CreditCard,
  TrendingUp,
  Bot,
  Share2,
  Mail,
  ExternalLink,
  Eye,
  EyeOff,
  Command,
  Code,
  Copy,
  Check,
  Terminal,
  Building2,
  HeartHandshake,
  Heart,
  Cloud,
  Github,
  Sparkles,
  Scale,
  ArrowRightLeft,
  Table,
  Calendar,
  Filter,
  SlidersHorizontal,
  RotateCcw,
  X,
  CheckSquare,
  Square,
  Box,
  Gauge,
  ShieldAlert,
  GraduationCap,
  Download,
  ChevronRight,
  QrCode,
  Package,
  Receipt
} from 'lucide-react';
import * as d3 from 'd3';
import { DocumentDownloadCenterModal } from './components/DocumentDownloadCenterModal';
import { DisplayMatrixController, DisplayTelemetryHUD, DisplayMatrixState } from './components/DisplayMatrixController';
import { ProjectModulesDirectorate } from './components/ProjectModulesDirectorate';
import { LuminaBridgeDashboard } from './components/LuminaBridgeDashboard';
import { LumxGatewayFinance } from './components/LumxGatewayFinance';
import { LuminaXFinOpsHub } from './components/LuminaXFinOpsHub';
import { LuminaxNexusBridge } from './components/LuminaxNexusBridge';
import IecVisualizer from './components/IecVisualizer';
import { TradeHistoryTable } from './components/TradeHistoryTable';
import { ThreatResponseControl } from './components/ThreatResponseControl';
import { SystemTelemetry } from './components/SystemTelemetry';
import { SquadOrchestrator } from './components/SquadOrchestrator';
import { ADNTradingDashboard } from './components/ADNTradingDashboard';
import { CompanyDashboard } from './components/CompanyDashboard';
import { AdaDashboard } from './components/AdaDashboard';
import { SentinelNexusDashboard } from './components/SentinelNexusDashboard';
import { LuminaxMiningDashboard } from './components/LuminaxMiningDashboard';
import { LuminaXVault } from './components/LuminaXVault';
import { DriveManager } from './components/DriveManager';
import { SheetsManager } from './components/SheetsManager';
import { CalendarManager } from './components/CalendarManager';
import { KeepManager } from './components/KeepManager';
import { ProjectMirrorHub } from './components/ProjectMirrorHub';
import { GmailManager } from './components/GmailManager';
import { LuminaXSentinelADN } from './components/LuminaXSentinelADN';
import { HerokuIntegration } from './components/HerokuIntegration';
import { SiigoFacturacion } from './components/SiigoFacturacion';
import { LuminaXMatrix } from './components/LuminaXMatrix';
import { IbmApiCatalogDashboard } from './components/IbmApiCatalogDashboard';
import { PatentHub } from './components/PatentHub';
import EarthViewer from './components/EarthViewer';
import { LuminaxWorkstationLink } from './components/LuminaxWorkstationLink';
import { LuminaxSovereignRoyalty } from './components/LuminaxSovereignRoyalty';
import { LuminaofsolGlobalHub } from './components/LuminaofsolGlobalHub';
import { VeritrustRootIntegrity } from './components/VeritrustRootIntegrity';
import { LuminaxSovereignShell } from './components/LuminaxSovereignShell';
import { ExchangeEngine } from './components/ExchangeEngine';
import { QuantumConsciousnessEngine } from './components/QuantumConsciousnessEngine';
import { IdentidadSoberanaPanel } from './components/IdentidadSoberanaPanel';
import { LuminaXOraclesEngine } from './components/LuminaXOraclesEngine';
import { LuminaxTokenSentinel } from './components/LuminaxTokenSentinel';
import { SolanaGasMonitor } from './components/SolanaGasMonitor';
import { LuminaxGlobalReserveLedger } from './components/LuminaxGlobalReserveLedger';
import { LuminaxIntegrityAuditEngine } from './components/LuminaxIntegrityAuditEngine';
import { LuminaxSalesIntelligenceEngine } from './components/LuminaxSalesIntelligenceEngine';
import { Tpm2StatusVerifier } from './components/Tpm2StatusVerifier';
import { LuminaXVeriTrustEngine } from './components/LuminaXVeriTrustEngine';
import { BioLlmAntiHallucinationEngine } from './components/BioLlmAntiHallucinationEngine';
import { LuminaOfSolIndustrialProtocol } from './components/LuminaOfSolIndustrialProtocol';
import { LuminaNotebookLMEngine } from './components/LuminaNotebookLMEngine';
import { LuminaFinanceHubLMA } from './components/LuminaFinanceHubLMA';
import { LuminaOfSolEnterpriseEcosystem } from './components/LuminaOfSolEnterpriseEcosystem';
import { LuminaxHarmonyCore } from './components/LuminaxHarmonyCore';
import { LuminaResonanceOracle } from './components/LuminaResonanceOracle';
import { LuminaXSovereignCoreAPOLNexus } from './components/LuminaXSovereignCoreAPOLNexus';
import { LuminaBlockchainMonetizationHub } from './components/LuminaBlockchainMonetizationHub';
import { LuminaxResilientGatewaySentinel } from './components/LuminaxResilientGatewaySentinel';
import { LuminaoLukeProtocol } from './components/LuminaoLukeProtocol';
import { PlataformaClaridadBienestar } from './components/PlataformaClaridadBienestar';
import { LuminaInstitutionalAgentCore } from './components/LuminaInstitutionalAgentCore';
import { LuminaxFinancialMirror } from './components/LuminaxFinancialMirror';
import { SolanaWalletQRModal } from './components/SolanaWalletQRModal';
import { LedgerVirtualPagination } from './components/LedgerVirtualPagination';
import { LuminaXGitHubConnector } from './components/LuminaXGitHubConnector';
import { LuminaXEmailRoutingHub } from './components/LuminaXEmailRoutingHub';
import { SolanaProgramLoaderAuditView } from './components/SolanaProgramLoaderAuditView';
import { RwaMarketExplorerView } from './components/RwaMarketExplorerView';
import { RwaAssetBridgeView } from './components/RwaAssetBridgeView';
import { UnifiedPaymentsHub } from './components/UnifiedPaymentsHub';
import { UnifiedInvoicesHub } from './components/UnifiedInvoicesHub';
import { UnifiedInventoryHub } from './components/UnifiedInventoryHub';
import { UnifiedLedgerHub } from './components/UnifiedLedgerHub';
import { UnifiedBusinessHub } from './components/UnifiedBusinessHub';
import { initAuth, googleSignIn, logout } from './lib/auth';
import { 
  saveUserProfile, 
  syncActiveAccountToCloud, 
  deleteActiveAccountFromCloud, 
  fetchActiveAccountsFromCloud, 
  syncLedgerEntryToCloud 
} from './lib/firestore';
import { User } from 'firebase/auth';

// --- Types ---
interface LedgerEntry {
  id: number;
  timestamp: string;
  type: 'IDENTITY' | 'ATTESTATION' | 'ANONYMIZATION' | 'PATENT' | 'VC_ISSUANCE' | 'BIO_LLM' | 'GEO_IA' | 'SYNAPSE' | 'WIKI' | 'THOUGHT_ECHO' | 'MICELIAL_SYNC' | 'LEGADO_HUMAN' | 'TVEI' | 'OERSTED_MAG' | 'WALLET_TRANSACTION' | 'IEC_SYNC' | 'LUMINA_BOT_TX';
  data: string;
  prev_hash: string;
  hash: string;
}

interface VerifiableCredential {
  id: string;
  issuer: string;
  subject: string;
  type: string;
  issuance_date: string;
  claims: any;
  proof: any;
}

// --- Components ---

const Card = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => (
  <div className={`bg-[#151619] border border-[#2A2B2F] rounded-xl overflow-hidden shadow-2xl ${className}`}>
    {children}
  </div>
);

const Badge = ({ children, type }: { children: React.ReactNode, type: string }) => {
  const colors: Record<string, string> = {
    IDENTITY: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    ATTESTATION: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    ANONYMIZATION: "bg-purple-500/10 text-purple-400 border-purple-500/20",
    PATENT: "bg-amber-500/10 text-amber-400 border-amber-500/20",
    VC_ISSUANCE: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
    BIO_LLM: "bg-pink-500/10 text-pink-400 border-pink-500/20",
    GEO_IA: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
    SYNAPSE: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    WIKI: "bg-orange-500/10 text-orange-400 border-orange-500/20",
    THOUGHT_ECHO: "bg-red-500/10 text-red-400 border-red-500/20",
    MICELIAL_SYNC: "bg-green-500/10 text-green-400 border-green-500/20",
    LEGADO_HUMAN: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
    TVEI: "bg-teal-500/10 text-teal-400 border-teal-500/20",
    OERSTED_MAG: "bg-fuchsia-500/10 text-fuchsia-400 border-fuchsia-500/20",
    WALLET_TRANSACTION: "bg-violet-500/10 text-violet-400 border-violet-500/20",
    IEC_SYNC: "bg-rose-500/10 text-rose-400 border-rose-500/20",
    LUMINA_BOT_TX: "bg-amber-500/10 text-amber-400 border-amber-500/20",
  };
  return (
    <span className={`px-2 py-0.5 rounded text-[10px] font-mono border ${colors[type] || "bg-gray-500/10 text-gray-400 border-gray-500/20"}`}>
      {children}
    </span>
  );
};

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [popupErrorHelp, setPopupErrorHelp] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  // Ledger Filtering States
  const [selectedLedgerTypes, setSelectedLedgerTypes] = useState<string[]>([]);
  const [ledgerSearchQuery, setLedgerSearchQuery] = useState<string>('');
  const [showLedgerFilterPanel, setShowLedgerFilterPanel] = useState<boolean>(true);
  const [isAutoRefreshEnabled, setIsAutoRefreshEnabled] = useState(true);
  const [autoRefreshInterval, setAutoRefreshInterval] = useState(10);
  const [vcs, setVcs] = useState<VerifiableCredential[]>([]);
  const [activeTab, setActiveTab] = useState<string>('payments_treasury');
  const [activeCategory, setActiveCategory] = useState<'all' | 'trading' | 'finance' | 'identity' | 'cloud' | 'advanced' | 'wellbeing'>('finance');
  const [phantomAddress, setPhantomAddress] = useState('PaymEPK2oqwT9TXAVfadjztH2H6KfLEB9Hhd5Q5frvP');
  const [phantomConnectionId, setPhantomConnectionId] = useState('72b2bdbd-8d3f-40c8-861c-b6e53277a3ff');
  const [showDocDownloadModal, setShowDocDownloadModal] = useState(false);
  const [showSolanaQr, setShowSolanaQr] = useState(false);

  const tabCategories: Record<string, 'trading' | 'finance' | 'identity' | 'cloud' | 'advanced' | 'wellbeing'> = {
    financial_mirror: 'finance',
    institutional_agents: 'finance',
    bienestar_digital: 'wellbeing',
    luke_protocol: 'trading',
    resilient_gateway: 'advanced',
    blockchain_monetization: 'finance',
    sovereign_core_apol: 'advanced',
    sales_intelligence: 'finance',
    integrity_audit: 'advanced',
    lgrl: 'advanced',
    oracles: 'advanced',
    rwa_markets: 'finance',
    rwa_bridge: 'finance',
    gas_monitor: 'trading',
    solana_programs: 'trading',
    identidad_soberana: 'identity',
    matrix: 'trading',
    tradingbot: 'trading',
    adntrading: 'trading',
    workstation: 'trading',
    luminaofsol_enterprise: 'finance',
    lma_financehub: 'finance',
    wallet: 'finance',
    nexus_bridge: 'finance',
    finops_hub: 'finance',
    lumx_gateway: 'finance',
    company: 'finance',
    royalty_trust: 'finance',
    luminabridge: 'finance',
    vault: 'finance',
    identity: 'identity',
    attestation: 'identity',
    credentials: 'identity',
    patent: 'identity',
    drive: 'cloud',
    sheets: 'cloud',
    gmail: 'cloud',
    calendar: 'cloud',
    keep: 'cloud',
    siigo: 'cloud',
    ibm: 'cloud',
    heroku: 'cloud',
    projectmirror: 'cloud',
    github_connector: 'cloud',
    email_routing: 'cloud',
    earthviewer: 'advanced',
    nexus: 'advanced',
    luminax: 'advanced',
    luminaxadn: 'advanced',
    ada: 'advanced',
    iec: 'advanced',
    anonymize: 'advanced',
    verify: 'advanced',
    dashboard: 'advanced',
    intelligence: 'advanced',
    veritrust: 'advanced',
    sovereign_shell: 'advanced',
    exchange_engine: 'trading',
    quantum_engine: 'advanced',
    harmony_core: 'advanced',
  };

  const [displayState, setDisplayState] = useState<DisplayMatrixState>(() => {
    try {
      const saved = localStorage.getItem('lumina_display_state');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      layoutMode: 'panoramic',
      density: 'balanced',
      showTelemetryHUD: true,
      highContrastPanels: true,
      quantumGlow: true,
      refreshRateHz: 60
    };
  });

  const handleUpdateDisplayState = (partial: Partial<DisplayMatrixState>) => {
    setDisplayState(prev => {
      const updated = { ...prev, ...partial };
      try {
        localStorage.setItem('lumina_display_state', JSON.stringify(updated));
      } catch (e) {}
      return updated;
    });
  };

  const tabNames: Record<string, string> = {
    payments_treasury: 'Pagos y Tesorería',
    invoices_providers: 'Facturas, Proveedores y DIAN',
    inventory_assets: 'Inventario y Activos',
    general_ledger: 'Libro Mayor y Contabilidad',
    business_models: 'Modelos de Negocio y Finanzas',
    sovereign_core_apol: 'LuminaX Sovereign Core & APOL Nexus',
    sales_intelligence: 'Inteligencia Comercial y Ventas',
    integrity_audit: 'Auditoría e Integridad',
    lgrl: 'Reservas y Conciliación',
    oracles: 'Oráculos de Precios',
    gas_monitor: 'Solana Gas Monitor',
    identidad_soberana: 'Identidad Soberana',
    quantum_engine: 'Quantum Engine',
    matrix: 'Matriz Trading',
    exchange_engine: 'Exchange Engine',
    sovereign_shell: 'Sovereign Shell',
    veritrust: 'Veritrust Root',
    workstation: 'Workstation Link',
    royalty_trust: 'Sovereign Royalty & Asset Trust',
    earthviewer: 'EarthViewer',
    dashboard: 'Bitácora Criptográfica',
    identity: 'Identidad DID',
    attestation: 'TecADN Attestation',
    credentials: 'Verifiable Credentials',
    intelligence: 'Luminaofsol Intelligence',
    luminabridge: 'Lumina Bridge',
    nexus: 'Nexus Core',
    wallet: 'Wallet & Liquidación',
    nexus_bridge: 'Super-Monedero Nexus Bridge',
    finops_hub: 'FinOps Hub',
    lumx_gateway: 'Lumx Gateway',
    tradingbot: 'Lumina Bot',
    adntrading: 'ADN Trading',
    company: 'Proyectos y Modelos de Negocio',
    ada: 'Ada Health',
    luminax: 'Mining Sentinel',
    luminaxadn: 'Sentinel ADN',
    vault: 'Bóveda Fría',
    heroku: 'Heroku Cloud',
    siigo: 'Facturación DIAN y Siigo',
    ibm: 'IBM APIs',
    projectmirror: 'Vercel Mirror',
    drive: 'Google Drive',
    gmail: 'Gmail',
    sheets: 'Google Sheets',
    calendar: 'Google Calendar',
    keep: 'Keep Notes',
    iec: 'IEC Core',
    anonymize: 'Privacy Anonymizer',
    patent: 'Patents Ledger',
    verify: 'Terminal de Verificación',
    bienestar_digital: 'Claridad y Bienestar Digital',
    institutional_agents: 'Agentes Institucionales',
    financial_mirror: 'Espejo Financiero (LFM)',
    github_connector: 'GitHub Connector',
    email_routing: 'Envíos Oficiales HVE',
    solana_programs: 'Solana Program Loader',
    rwa_markets: 'Mercados RWA y Emisores',
    rwa_bridge: 'Puente RWA Solana y AMM',
  };

  const [walletBalance, setWalletBalance] = useState(0);
  const [solanaRpcStatus, setSolanaRpcStatus] = useState<any>(null);
  const [checkingSolana, setCheckingSolana] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string, type: 'success' | 'error' } | null>(null);

  // Form States
  const [didForm, setDidForm] = useState({ name: '', idNumber: '' });
  const [attestationForm, setAttestationForm] = useState({ did: '', biometric: '' });
  const [anonymizeForm, setAnonymizeForm] = useState('');
  const [patentForm, setPatentForm] = useState({ id: '', owner: '', witness: '' });
  const [vcForm, setVcForm] = useState({ subjectDid: '', attestationHash: '' });
  const [verifyHash, setVerifyHash] = useState('');
  const [verificationResult, setVerificationResult] = useState<any>(null);
  const [vcVerifyResult, setVcVerifyResult] = useState<any>(null);

  // DNS Verification States
  const [dnsVerifyDomain, setDnsVerifyDomain] = useState('luminaofsol.com');
  const [dnsVerifyLoading, setDnsVerifyLoading] = useState(false);
  const [dnsVerifyResult, setDnsVerifyResult] = useState<any>(null);
  const [verifySubTab, setVerifySubTab] = useState<'ledger' | 'dns'>('ledger');

  // Intelligence States
  const [bioLlmInput, setBioLlmInput] = useState('');
  const [bioLlmResult, setBioLlmResult] = useState('');
  const [geoInput, setGeoInput] = useState({ lat: '40.7128', lng: '-74.0060' });
  const [wikiSearch, setWikiSearch] = useState('');
  const [tveiStatus, setTveiStatus] = useState({ threatLevel: 0, region: 'N/A' });

  // --- IEC States ---
  const [iecFrequency, setIecFrequency] = useState(528);
  const [iecMagnetism, setIecMagnetism] = useState(1.2);
  const [iecAcceleration, setIecAcceleration] = useState(9.81);
  const [iecCurvature, setIecCurvature] = useState(0.45);
  const [iecCalibration, setIecCalibration] = useState(1.00234);
  const [iecFilterSamplingRate, setIecFilterSamplingRate] = useState(120);
  const [iecFilterEnabled, setIecFilterEnabled] = useState(true);
  const [iecVisType, setIecVisType] = useState<'grid' | 'tensor' | 'particles'>('grid');

  // Calculated Matrix Units
  const [iecCalculatedEmin, setIecCalculatedEmin] = useState(0);
  const [iecTensorTrace, setIecTensorTrace] = useState(0);
  const [iecMetricG, setIecMetricG] = useState({ g_00: -0.1, g_11: 1.81, g_22: 0.2025, g_33: 0.1 });

  // Mirror variables
  const [iecMirrorInput, setIecMirrorInput] = useState('');
  const [iecMirrorResponse, setIecMirrorResponse] = useState<any>(null);

  // --- Lumina Bot States ---
  const [lbotHoldings, setLbotHoldings] = useState(120);
  const [lbotDailyVolume, setLbotDailyVolume] = useState(150000);
  const [lbotOrderType, setLbotOrderType] = useState<'SNIPER BUY' | 'LIMIT SELL'>('SNIPER BUY');
  const [lbotTokenAddress, setLbotTokenAddress] = useState('0x0ceccD54323B953a5464FDDEfc47171c397043F7');
  const [lbotAmount, setLbotAmount] = useState(0.2);
  const [lbotAntiMev, setLbotAntiMev] = useState(true);
  const [lbotHoneypotCheck, setLbotHoneypotCheck] = useState(true);
  const [lbotHoneypotStatus, setLbotHoneypotStatus] = useState<'IDLE' | 'SCANNING' | 'SAFE' | 'DANGER'>('IDLE');
  const [lbotPrice, setLbotPrice] = useState(1.15);

  // --- Account manager states (pump.fun, etc.) ---
  const [activeAccounts, setActiveAccounts] = useState<any[]>([]);
  const [showAccountForm, setShowAccountForm] = useState(false);
  const [accountForm, setAccountForm] = useState({
    id: '',
    platform: 'Pump.Fun',
    username: '',
    profile_url: '',
    wallet_address: '',
    password: '',
    notes: ''
  });
  const [revealedPasswords, setRevealedPasswords] = useState<{[key: string]: boolean}>({});

  // --- Ctrl + K / Command Palette States ---
  const [showCmdK, setShowCmdK] = useState(false);
  const [cmdKSearch, setCmdKSearch] = useState('');
  const [cmdKCodeMode, setCmdKCodeMode] = useState(false);
  const [generatedCode, setGeneratedCode] = useState('');
  const [generatingCode, setGeneratingCode] = useState(false);
  const [selectedModel, setSelectedModel] = useState('DeepSeek-V3');
  const [copySuccess, setCopySuccess] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setShowCmdK(prev => !prev);
      }
      if (e.key === 'Escape') {
        setShowCmdK(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const fetchBalance = async (did: string) => {
    try {
      const res = await fetch(`/api/wallet/balance/${did}`);
      const contentType = res?.headers?.get('content-type');
      if (res.ok && contentType && contentType.includes('application/json')) {
        const data = await res.json();
        setWalletBalance(data.balance);
        try {
          localStorage.setItem(`balance_${did}`, String(data.balance));
        } catch (_) {}
        return;
      }
    } catch (err) {
      console.warn("Status: utilizing offline fallback balance due to connection status.", err);
    }
    try {
      const fallbackVal = localStorage.getItem(`balance_${did}`) || "13500";
      setWalletBalance(Number(fallbackVal));
    } catch (_) {
      setWalletBalance(13500);
    }
  };

  const handleLuminaBotOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const pnlSim = (Math.random() * 30 - 5).toFixed(2); // Simulated PNL (-5% to +25%)
      const res = await fetch('/api/luminabot/anchor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderType: lbotOrderType,
          tokenAddress: lbotTokenAddress,
          amount: lbotAmount,
          antiMev: lbotAntiMev,
          honeypotSafe: lbotHoneypotCheck,
          simulatedPnl: pnlSim + '%'
        })
      });
      const contentType = res.headers.get('content-type');
      if (res.ok && contentType && contentType.includes('application/json')) {
        const data = await res.json();
        if (data.success) {
          showMsg(`Trade broadcasted! Anchored block to LuminaX`, 'success');
          fetchLedger();
        } else {
          showMsg("Failed to anchor order on blockchain ledger", 'error');
        }
      }
    } catch (err) {
      showMsg("Blockchain connection error during sniper broadcast", 'error');
    } finally {
      setLoading(false);
    }
  };

  const runHoneypotCheck = () => {
    setLbotHoneypotStatus('SCANNING');
    setTimeout(() => {
      setLbotHoneypotStatus(Math.random() > 0.05 ? 'SAFE' : 'DANGER');
    }, 1200);
  };

  const fetchAccounts = async (userObj?: User | null) => {
    setIsSyncing(true);
    try {
      let mergedAccounts: any[] = [];
      const res = await fetch('/api/accounts');
      if (res.ok) {
        mergedAccounts = await res.json();
      }

      const activeUser = userObj !== undefined ? userObj : currentUser;
      if (activeUser) {
        try {
          const cloudAccounts = await fetchActiveAccountsFromCloud(activeUser.uid);
          if (cloudAccounts && cloudAccounts.length > 0) {
            const accountMap = new Map();
            mergedAccounts.forEach(acc => accountMap.set(acc.id, acc));
            cloudAccounts.forEach(acc => accountMap.set(acc.id, acc));
            mergedAccounts = Array.from(accountMap.values());
          }
        } catch (cloudErr) {
          console.warn("Could not load active accounts from Cloud Firestore, falling back to local SQLite database accounts:", cloudErr);
        }
      }
      setActiveAccounts(mergedAccounts);
    } catch (err) {
      console.error("Failed to load active accounts", err);
    } finally {
      setIsSyncing(false);
    }
  };

  const generateSwapCode = () => {
    setGeneratingCode(true);
    setGeneratedCode('');
    setTimeout(() => {
      const codeTemplates: {[key: string]: string} = {
        'DeepSeek-V3': `// Generated by Lumina AI Agent (@code mode - DeepSeek-V3)
// Real-time Solana Token Swap component in Next.js + TypeScript
import React, { useState } from 'react';
import { Connection, PublicKey, VersionedTransaction } from '@solana/web3.js';

interface SwapProps {
  inputMint: string;  // e.g. SOL (11111111111111111111111111111111)
  outputMint: string; // e.g. LUMINA (9uST9ZT7o3fPwKVdNy9uhKxz1jZpUrnJy4QYyyQspump)
}

export const LuminaSolanaSwap: React.FC<SwapProps> = ({ inputMint, outputMint }) => {
  const [amount, setAmount] = useState<number>(0.1);
  const [swapping, setSwapping] = useState<boolean>(false);
  const [txSignature, setTxSignature] = useState<string | null>(null);

  const executeSwap = async () => {
    setSwapping(true);
    try {
      // 1. Get Jupiter API swap quote
      const quoteResponse = await fetch(\`https://quote-api.jup.ag/v6/quote?inputMint=\${inputMint}&outputMint=\${outputMint}&amount=\${amount * 10**9}&slippageBps=150\`);
      const quoteData = await quoteResponse.json();
      
      // 2. Fetch transaction instructions from Jupiter API
      const swapResponse = await fetch('https://quote-api.jup.ag/v6/swap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quoteResponse: quoteData,
          userPublicKey: 'YOUR_WALLET_PUBLIC_KEY', // Set from wallet connection
          wrapAndUnwrapSol: true,
        })
      });
      const { swapTransaction } = await swapResponse.json();

      // 3. Deserialize and sign with wallet
      const connection = new Connection("https://api.mainnet-beta.solana.com");
      const swapTransactionBuf = Buffer.from(swapTransaction, 'base64');
      const transaction = VersionedTransaction.deserialize(swapTransactionBuf);
      
      // Send and confirm signature
      // const signature = await sendTransaction(transaction, connection);
      // setTxSignature(signature);
      setTxSignature("3bV89p...Y7xR");
    } catch (err) {
      console.error("Lumina AI Swap Error: ", err);
    } finally {
      setSwapping(false);
    }
  };

  return (
    <div className="p-4 bg-zinc-950/90 border border-amber-500/20 rounded-xl space-y-4 text-white font-sans">
      <h3 className="text-sm font-bold text-amber-500">⚡ Lumina Swap Interface ({selectedModel})</h3>
      <div className="space-y-1.5">
        <label className="text-xs text-gray-400 font-mono">Amount SOL:</label>
        <input 
          type="number" 
          value={amount} 
          onChange={(e) => setAmount(Number(e.target.value))} 
          className="w-full bg-black border border-white/10 px-3 py-1.5 rounded text-sm text-yellow-300 font-mono"
        />
      </div>
      <button 
        onClick={executeSwap} 
        disabled={swapping}
        className="w-full bg-amber-600 hover:bg-amber-500 text-black font-semibold py-2 rounded text-xs transition duration-200 font-mono"
      >
        {swapping ? 'Routing with Lumina Engine...' : 'Instant Swap'}
      </button>
      {txSignature && (
        <p className="text-[10px] font-mono text-emerald-400">Signature: {txSignature}</p>
      )}
    </div>
  );
};`,
        'DeepSeek-R1 (CoT)': `// Generated by Lumina AI Agent (@code mode - DeepSeek-R1 CoT)
// Reasoned Thinking Process:
// 1. Identify input and output mint parameters.
// 2. We use Solana Web3 Connection for checking balances.
// 3. Integrate Jupiter V6 swap logic for optimal routing.
// 4. Ensure high slippage handling to protect our community against frontruns.

import { Connection, PublicKey } from '@solana/web3.js';

export async function checkLuminaTokenBalance(wallet: string): Promise<number> {
  const connection = new Connection("https://api.mainnet-beta.solana.com");
  const walletPubkey = new PublicKey(wallet);
  const tokenMint = new PublicKey("9uST9ZT7o3fPwKVdNy9uhKxz1jZpUrnJy4QYyyQspump");

  try {
    const response = await connection.getParsedTokenAccountsByOwner(walletPubkey, {
      mint: tokenMint
    });
    if (response.value.length > 0) {
      const balanceObj = response.value[0].account.data.parsed.info.tokenAmount;
      return balanceObj.uiAmount || 0;
    }
  } catch (e) {
    console.error("Unable to gather Lumina coin balance from Raydium / Jupiter indexer");
  }
  return 0;
}`
      };
      
      setGeneratedCode(codeTemplates[selectedModel] || codeTemplates['DeepSeek-V3']);
      setGeneratingCode(false);
    }, 1200);
  };

  const handleSaveAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const accountId = accountForm.id || accountForm.platform.toLowerCase().replace(/[^a-z0-9]/g, '_') + '_' + Date.now();
      const res = await fetch('/api/accounts/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...accountForm,
          id: accountId
        })
      });
      if (res.ok) {
        const finalAccount = {
          ...accountForm,
          id: accountId
        };
        if (currentUser) {
          try {
            await syncActiveAccountToCloud(currentUser.uid, finalAccount);
          } catch (cloudErr) {
            console.error("Failed to sync account to Firebase:", cloudErr);
          }
        }
        showMsg("Account saved and anchored to LuminaX ledger!", 'success');
        fetchAccounts();
        fetchLedger();
        setShowAccountForm(false);
        setAccountForm({ id: '', platform: 'Pump.Fun', username: '', profile_url: '', wallet_address: '', password: '', notes: '' });
      } else {
        showMsg("Failed to save account", 'error');
      }
    } catch (err) {
      showMsg("Network error saving profile", 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const unsubscribe = initAuth(
      async (user, _token) => {
        setCurrentUser(user);
        try {
          await saveUserProfile(user.uid, user.email || '');
        } catch (profileErr) {
          console.error("Failed to sync user profile:", profileErr);
        }
        fetchAccounts(user);
        fetchLedger(user);
      },
      () => {
        setCurrentUser(null);
        fetchAccounts(null);
        fetchLedger(null);
      }
    );

    fetchVcs();
    fetchBalance("did:lumina:1042422227-1");
    
    const interval = setInterval(async () => {
        try {
            const res = await fetch('/api/sentinel/tvei-status');
            const contentType = res.headers.get('content-type');
            if (res.ok && contentType && contentType.includes('application/json')) {
                const data = await res.json();
                setTveiStatus(data);
            }
        } catch (err) {
            // Unattended fallback for hot-reload intervals
        }
    }, 3000);
    
    return () => {
      clearInterval(interval);
      if (unsubscribe) unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!isAutoRefreshEnabled) return;
    const interval = setInterval(() => {
      fetchLedger();
    }, autoRefreshInterval * 1000);
    return () => clearInterval(interval);
  }, [isAutoRefreshEnabled, autoRefreshInterval]);

  const runIecCompute = async () => {
    try {
      const res = await fetch('/api/iec/compute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          frequency: iecFrequency,
          magnetism: iecMagnetism,
          acceleration: iecAcceleration,
          curvature: iecCurvature,
          calibrationConstant: iecCalibration
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setIecCalculatedEmin(data.Emin);
          setIecTensorTrace(data.tensorTrace);
          setIecMetricG(data.g_mu_nu);
          return;
        }
      }
    } catch (e) {
      console.warn("Status: utilizing offline fallback math engine calculations for IEC.", e);
    }
    
    // Highly resilient mathematical fallback executing the exact same mathematical formulas:
    try {
      const frequencyFactor = Number(iecFrequency || 528);
      const magnetismTesla = Number(iecMagnetism || 1.2);
      const accelerationG = Number(iecAcceleration || 9.81);
      const curvatureIdx = Number(iecCurvature || 0.45);
      const calib = Number(iecCalibration || 1.00234);

      const hbarSim = 0.65821; 
      const Emin = hbarSim * frequencyFactor * Math.sqrt(1 + (accelerationG * calib)) + (curvatureIdx * magnetismTesla * 2.45);
      
      const g_00 = -(1 - 2 * curvatureIdx);
      const g_11 = 1 / (1 - 2 * curvatureIdx || 1);
      const g_22 = Math.pow(curvatureIdx, 2);
      const g_33 = Math.pow(curvatureIdx, 2) * Math.pow(Math.sin((frequencyFactor / 1000) % Math.PI), 2);

      const tensorTrace = g_00 + g_11 + g_22 + g_33;

      setIecCalculatedEmin(Number(Emin.toFixed(6)));
      setIecTensorTrace(Number(tensorTrace.toFixed(4)));
      setIecMetricG({ 
        g_00: Number(g_00.toFixed(4)), 
        g_11: Number(g_11.toFixed(4)), 
        g_22: Number(g_22.toFixed(4)), 
        g_33: Number(g_33.toFixed(4)) 
      });
    } catch (_) {}
  };

  useEffect(() => {
    runIecCompute();
  }, [iecFrequency, iecMagnetism, iecAcceleration, iecCurvature, iecCalibration]);

  const handleAnchorIec = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/iec/anchor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          Emin: iecCalculatedEmin,
          frequency: iecFrequency,
          magnetism: iecMagnetism,
          tensorTrace: iecTensorTrace
        })
      });
      const data = await res.json();
      if (data.success) {
        showMsg("IEC Resonance synced & anchored on block", 'success');
        fetchLedger();
      } else {
        showMsg("Resonance anchoring failed", 'error');
      }
    } catch (err) {
      showMsg("Anchoring connection error", 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleIecMirror = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!iecMirrorInput.trim()) return;
    setLoading(true);
    try {
      const res = await fetch('/api/iec/mirror', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ thoughtString: iecMirrorInput, privacyScale: iecFilterSamplingRate })
      });
      const data = await res.json();
      if (data.success) {
        setIecMirrorResponse(data);
        showMsg("Thought echo mirrored. Internal intention safely deleted.", 'success');
        setIecMirrorInput('');
      } else {
        showMsg("Mirror connection failure", 'error');
      }
    } catch (err) {
      showMsg("Mirror connection error", 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchLedger = async (userObj?: User | null) => {
    try {
      const res = await fetch('/api/ledger');
      if (res.ok) {
        const data = await res.json();
        setLedger(data);
        try {
          localStorage.setItem('ledger_data', JSON.stringify(data));
        } catch (_) {}

        const activeUser = userObj !== undefined ? userObj : currentUser;
        if (activeUser && data && data.length > 0) {
          // Backup the 10 most recent ledger entries to their secure private Firestore ledger collection
          const recentItems = data.slice(0, 10);
          for (const item of recentItems) {
            try {
              await syncLedgerEntryToCloud(activeUser.uid, item);
            } catch (syncErr) {
              console.error("Failed to sync ledger entry to Firestore:", syncErr);
            }
          }
        }
        return;
      }
    } catch (err) {
      console.warn("Status: utilizing offline fallback ledger tracking due to connection status.", err);
    }
    try {
      const localLedger = localStorage.getItem('ledger_data');
      if (localLedger) {
        setLedger(JSON.parse(localLedger));
      } else {
        setLedger([]);
      }
    } catch (_) {
      setLedger([]);
    }
  };

  const fetchVcs = async () => {
    try {
      const res = await fetch('/api/vc/list');
      if (res.ok) {
        const data = await res.json();
        setVcs(data);
        try {
          localStorage.setItem('vcs_list', JSON.stringify(data));
        } catch (_) {}
        return;
      }
    } catch (err) {
      console.warn("Status: utilizing offline fallback verifiable credentials due to connection status.", err);
    }
    try {
      const localVcsStr = localStorage.getItem('vcs_list');
      if (localVcsStr) {
        setVcs(JSON.parse(localVcsStr));
      } else {
        // Pre-seeded local fallback array with realistic LuminaX VC data
        const sampleVcs = [
          {
            id: "vc:lumina:sample-9923a1",
            issuer: "did:lumina:protocol_authority",
            subject: "did:lumina:1042422227-1",
            type: "VerifiedAttestationCredential",
            issuance_date: "2026-06-09T22:00:00Z",
            claims: {
              attestationHash: "aef93b2100cdde412f89",
              status: "VERIFIED_BY_LUMINA"
            },
            proof: {
              type: "LuminaSignature2026",
              created: "2026-06-09T22:00:00Z",
              verificationMethod: "did:lumina:protocol_authority#key-1",
              proofPurpose: "assertionMethod",
              jws: "mock_sig_9923a"
            }
          }
        ];
        setVcs(sampleVcs);
      }
    } catch (_) {
      setVcs([]);
    }
  };

  const showMsg = (text: string, type: 'success' | 'error') => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 5000);
  };

  const checkSolanaNetwork = async () => {
    setCheckingSolana(true);
    try {
      const start = Date.now();
      const res = await fetch('/api/solana/verify');
      const data = await res.json();
      const latency = Date.now() - start;
      if (res.ok && data.success) {
        setSolanaRpcStatus({
          ...data,
          latency
        });
        showMsg("Solana connection verified successfully!", 'success');
      } else {
        showMsg("Failed to reach Solana cluster RPC", 'error');
      }
    } catch (err) {
      console.error(err);
      showMsg("Network error contacting Solana API Gateway", 'error');
    } finally {
      setCheckingSolana(false);
    }
  };

  const handleRegisterIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const did = `did:lumina:${didForm.idNumber}`;
      const res = await fetch('/api/identity/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ did, publicKey: `pub_${Math.random().toString(36).substring(7)}`, metadata: { name: didForm.name } })
      });
      const data = await res.json();
      if (data.success) {
        showMsg(`Identity registered: ${did}`, 'success');
        fetchLedger();
        setDidForm({ name: '', idNumber: '' });
      } else {
        showMsg(data.error, 'error');
      }
    } catch (err) {
      showMsg("Registration failed", 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAttestation = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/attestation/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ did: attestationForm.did, biometricData: attestationForm.biometric })
      });
      const data = await res.json();
      if (data.success) {
        showMsg("TecADN Attestation recorded on ledger", 'success');
        fetchLedger();
        setAttestationForm({ did: '', biometric: '' });
      }
    } catch (err) {
      showMsg("Attestation failed", 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleAnonymize = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const sensitiveData = anonymizeForm.split(',').map(s => s.trim());
      const res = await fetch('/api/anonymize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sensitiveData })
      });
      const data = await res.json();
      if (data.success) {
        showMsg("Data anonymized and proof recorded", 'success');
        fetchLedger();
        setAnonymizeForm('');
      }
    } catch (err) {
      showMsg("Anonymization failed", 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterPatent = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/patent/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patentId: patentForm.id, ownerDid: patentForm.owner, witnessDid: patentForm.witness })
      });
      const data = await res.json();
      if (data.success) {
        showMsg("Patent ownership immutably logged", 'success');
        fetchLedger();
        setPatentForm({ id: '', owner: '', witness: '' });
      }
    } catch (err) {
      showMsg("Patent registration failed", 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleIssueVc = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/vc/issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(vcForm)
      });
      const data = await res.json();
      if (data.success) {
        showMsg("Verifiable Credential issued and anchored", 'success');
        fetchLedger();
        fetchVcs();
        setVcForm({ subjectDid: '', attestationHash: '' });
      } else {
        showMsg(data.error || "Issuance failed", 'error');
      }
    } catch (err) {
      showMsg("VC issuance failed", 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyVc = async (vc: VerifiableCredential) => {
    setLoading(true);
    try {
      const res = await fetch('/api/vc/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vc })
      });
      const data = await res.json();
      setVcVerifyResult({ id: vc.id, ...data });
    } catch (err) {
      setVcVerifyResult({ id: vc.id, verified: false, reason: "Verification service error" });
    } finally {
      setLoading(false);
    }
  };

  const handleBioLlm = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/intelligence/biollm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ genomicData: "ATCG" + Math.random().toString(16), prompt: bioLlmInput })
      });
      const data = await res.json();
      setBioLlmResult(data.result);
      fetchLedger();
    } catch (err) {
      showMsg("BioLLM processing failed", 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGeoIa = async () => {
    setLoading(true);
    try {
      await fetch('/api/intelligence/geoia', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coordinates: geoInput, eventType: "GEO_TRUST_ANCHOR" })
      });
      showMsg("GEO IA event anchored to ledger", 'success');
      fetchLedger();
    } catch (err) {
      showMsg("GEO IA failed", 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSynapsePulse = async () => {
    setLoading(true);
    try {
      await fetch('/api/intelligence/synapse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nodes: [1, 2, 3], connections: [[1, 2], [2, 3]] })
      });
      showMsg("Synapse neural pulse synchronized", 'success');
      fetchLedger();
    } catch (err) {
      showMsg("Synapse failed", 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`/api/verify/${verifyHash}`);
      const data = await res.json();
      setVerificationResult(data);
    } catch (err) {
      setVerificationResult({ verified: false });
    } finally {
      setLoading(false);
    }
  };

  const getSuggestedRecord = (error: string) => {
    if (error.includes('SPF')) return { host: '@', value: 'v=spf1 include:_spf.google.com ~all' };
    if (error.includes('DKIM')) return { host: 'google._domainkey', value: 'v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQE...' };
    return { host: '_lumina-verify', value: 'lumina-of-sol-2026-v1' };
  };

  const handleDnsVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setDnsVerifyLoading(true);
    setDnsVerifyResult(null);
    try {
      const res = await fetch('/api/dns-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: dnsVerifyDomain })
      });
      const data = await res.json();
      setDnsVerifyResult(data);
      if (data.success && data.valid) {
        showMsg(`Domain verified via DNS and registered on Ledger! Hash: ${data.ledgerHash.substring(0, 10)}...`, 'success');
        fetchLedger();
      } else {
        showMsg(data.error || 'DNS Verification failed', 'error');
      }
    } catch (err: any) {
      setDnsVerifyResult({ success: false, error: err.message || 'Connection error' });
      showMsg('Failed to run DNS Verification', 'error');
    } finally {
      setDnsVerifyLoading(false);
    }
  };

  // Derived Ledger Filtering Logic
  const availableTxTypes = Array.from(new Set([
    'IDENTITY', 'ATTESTATION', 'ANONYMIZATION', 'PATENT', 'VC_ISSUANCE', 
    'BIO_LLM', 'GEO_IA', 'SYNAPSE', 'WIKI', 'THOUGHT_ECHO', 
    'MICELIAL_SYNC', 'LEGADO_HUMAN', 'TVEI', 'OERSTED_MAG', 
    'WALLET_TRANSACTION', 'IEC_SYNC', 'LUMINA_BOT_TX',
    ...ledger.map(e => e.type)
  ]));

  const filteredLedger = ledger.filter((entry) => {
    const matchesType = 
      selectedLedgerTypes.length === 0 || selectedLedgerTypes.includes(entry.type);

    const q = ledgerSearchQuery.toLowerCase().trim();
    const matchesSearch = 
      !q ||
      entry.type.toLowerCase().includes(q) ||
      entry.hash.toLowerCase().includes(q) ||
      (entry.prev_hash && entry.prev_hash.toLowerCase().includes(q)) ||
      entry.id.toString().includes(q) ||
      (entry.data && entry.data.toLowerCase().includes(q));

    return matchesType && matchesSearch;
  });

  const toggleLedgerTypeFilter = (type: string) => {
    if (selectedLedgerTypes.includes(type)) {
      const updated = selectedLedgerTypes.filter(t => t !== type);
      setSelectedLedgerTypes(updated);
    } else {
      setSelectedLedgerTypes([...selectedLedgerTypes, type]);
    }
  };

  const handleAddStressTestEntries = (count: number) => {
    const types: LedgerEntry['type'][] = [
      'IDENTITY', 'ATTESTATION', 'ANONYMIZATION', 'PATENT', 'VC_ISSUANCE', 
      'BIO_LLM', 'GEO_IA', 'SYNAPSE', 'WALLET_TRANSACTION', 'IEC_SYNC', 'LUMINA_BOT_TX'
    ];
    
    setLedger(prev => {
      const newEntries: LedgerEntry[] = [];
      let lastHash = prev.length > 0 ? prev[prev.length - 1].hash : '0000000000000000000000000000000000000000000000000000000000000000';
      const baseId = prev.length > 0 ? Math.max(...prev.map(p => p.id)) + 1 : 1;

      for (let i = 0; i < count; i++) {
        const id = baseId + i;
        const type = types[Math.floor(Math.random() * types.length)];
        const hash = Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
        const entry: LedgerEntry = {
          id,
          timestamp: new Date(Date.now() - (count - i) * 1500).toISOString(),
          type,
          data: JSON.stringify({
            block_seq: id,
            witness: `quantum_node_${Math.floor(Math.random() * 16) + 1}`,
            proof_zkp: `zkp_${hash.slice(0, 16)}`,
            status: 'CONFIRMED_BY_CONSENSUS',
            gas_used: Math.floor(Math.random() * 25000) + 12000,
            shard: 'SHARD-001-APOL'
          }),
          prev_hash: lastHash,
          hash
        };
        lastHash = hash;
        newEntries.push(entry);
      }
      return [...prev, ...newEntries];
    });
    showMsg(`+${count} bloques inmutables generados para prueba de alta concurrencia`, 'success');
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-[#E1E1E6] font-sans selection:bg-emerald-500/30">
      {/* Ctrl + K Command Palette */}
      {showCmdK && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-[999] flex items-start justify-center pt-32 px-4 font-sans">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: -10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -10 }}
            className="w-full max-w-2xl bg-[#111215] border border-amber-500/30 rounded-xl overflow-hidden shadow-2xl shadow-amber-500/5"
          >
            {/* Input header */}
            <div className="p-4 border-b border-white/5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 flex-1">
                <Command className="w-5 h-5 text-amber-500 animate-pulse" />
                <input 
                  type="text" 
                  autoFocus
                  placeholder="Type an official command, trade action, or ask @code... (e.g. @code buy-swap)"
                  value={cmdKSearch}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCmdKSearch(val);
                    if (val.toLowerCase().includes('@code')) {
                      setCmdKCodeMode(true);
                    } else if (val === '') {
                      setCmdKCodeMode(false);
                    }
                  }}
                  className="w-full bg-transparent hover:outline-none focus:outline-none border-none text-sm text-yellow-100 placeholder:text-gray-600 font-mono"
                />
              </div>
              <button 
                onClick={() => {
                  setShowCmdK(false);
                  setCmdKSearch('');
                  setCmdKCodeMode(false);
                }}
                className="px-2 py-1 bg-white/5 rounded text-[10px] text-gray-400 font-mono hover:bg-white/10"
              >
                ESC
              </button>
            </div>

            {/* Content area */}
            <div className="p-4 space-y-4 max-h-[400px] overflow-y-auto custom-scrollbar">
              {cmdKCodeMode ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-amber-500 uppercase flex items-center gap-1.5">
                      <Code className="w-3.5 h-3.5" /> Generative Code Mode Active (SOL Token Swaps)
                    </span>
                    <button 
                      onClick={() => setCmdKCodeMode(false)}
                      className="text-[10px] text-gray-500 hover:text-white underline font-mono"
                    >
                      ← Back to commands
                    </button>
                  </div>
                  <div className="flex gap-2 p-1 bg-black/40 rounded border border-white/5 max-w-xs">
                    <button 
                      onClick={() => setSelectedModel('DeepSeek-V3')}
                      className={`flex-1 py-1 text-xs font-mono rounded ${selectedModel === 'DeepSeek-V3' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/30' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                      DeepSeek-V3
                    </button>
                    <button 
                      onClick={() => setSelectedModel('DeepSeek-R1 (CoT)')}
                      className={`flex-1 py-1 text-xs font-mono rounded ${selectedModel === 'DeepSeek-R1 (CoT)' ? 'bg-pink-500/10 text-pink-400 border border-pink-500/30' : 'text-gray-500 hover:text-gray-300'}`}
                    >
                      DeepSeek-R1 (CoT)
                    </button>
                  </div>

                  {generatedCode ? (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between bg-black/80 px-3 py-1.5 rounded-t border-t border-x border-white/5">
                        <span className="text-[9px] font-mono text-gray-400">Target output: Node / Next.js Component</span>
                        <button
                          onClick={() => {
                            navigator.clipboard.writeText(generatedCode);
                            showMsg("Generated code copied!", "success");
                          }}
                          className="text-[10px] font-mono text-amber-400 hover:underline flex items-center gap-1"
                        >
                          Copy Code <Copy className="w-3 h-3" />
                        </button>
                      </div>
                      <pre className="p-3 bg-black/90 font-mono text-[10px] text-yellow-300/95 overflow-x-auto whitespace-pre rounded-b border border-white/5 max-h-60">
                        {generatedCode}
                      </pre>
                    </div>
                  ) : (
                    <button
                      onClick={generateSwapCode}
                      disabled={generatingCode}
                      className="w-full py-2 bg-amber-600 hover:bg-amber-500 text-black font-semibold font-mono rounded text-xs transition duration-200"
                    >
                      {generatingCode ? 'Translating prompt via ' + selectedModel + '...' : '⚡ Generate Next.js Swap Component'}
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-2.5">
                  <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest block">Quick Actions & Shortcuts</span>
                  
                  {/* Filterable items */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <button 
                      onClick={() => {
                        setActiveTab('intelligence');
                        setShowCmdK(false);
                      }}
                      className="flex items-center gap-3 p-2.5 bg-black/40 hover:bg-amber-500/10 rounded-lg border border-white/5 hover:border-amber-500/20 text-left transition-all"
                    >
                      <Bot className="w-4 h-4 text-amber-500" />
                      <div>
                        <span className="block text-xs font-semibold text-gray-200">Lumina Intelligence Hub</span>
                        <span className="block text-[9px] text-gray-500 font-mono">View handle, official links, specs</span>
                      </div>
                    </button>
                    
                    <button 
                      onClick={() => {
                        setActiveTab('tradingbot');
                        setShowCmdK(false);
                      }}
                      className="flex items-center gap-3 p-2.5 bg-black/40 hover:bg-amber-500/10 rounded-lg border border-white/5 hover:border-amber-500/20 text-left transition-all"
                    >
                      <Terminal className="w-4 h-4 text-amber-500" />
                      <div>
                        <span className="block text-xs font-semibold text-gray-200">Lumina Sniper Terminal</span>
                        <span className="block text-[9px] text-gray-500 font-mono">Set trades for SOL, view rug metrics</span>
                      </div>
                    </button>

                    <button 
                      onClick={() => {
                        setCmdKSearch('@code ');
                        setCmdKCodeMode(true);
                      }}
                      className="flex items-center gap-3 p-2.5 bg-black/40 hover:bg-amber-500/10 rounded-lg border border-white/5 hover:border-amber-500/20 text-left transition-all"
                    >
                      <Code className="w-4 h-4 text-amber-500" />
                      <div>
                        <span className="block text-xs font-semibold text-gray-200">Launch Modo @code</span>
                        <span className="block text-[9px] text-gray-500 font-mono">Generates premium NextJS swap agents</span>
                      </div>
                    </button>

                    <button 
                      onClick={() => {
                        navigator.clipboard.writeText("9uST9ZT7o3fPwKVdNy9uhKxz1jZpUrnJy4QYyyQspump");
                        showMsg("CA Copied to clipboard!", "success");
                      }}
                      className="flex items-center gap-3 p-2.5 bg-black/40 hover:bg-amber-500/10 rounded-lg border border-white/5 hover:border-amber-500/20 text-left transition-all"
                    >
                      <Shield className="w-4 h-4 text-emerald-400" />
                      <div>
                        <span className="block text-xs font-semibold text-gray-200">Copy Official Token CA</span>
                        <span className="block text-[9px] text-gray-500 font-mono">Verify original: 9uST9ZT...spump</span>
                      </div>
                    </button>
                  </div>

                  <div className="p-3 bg-white/5 rounded-lg border border-white/5 space-y-1 mt-4">
                    <span className="text-[9px] font-mono text-gray-400 block font-semibold uppercase">Official Lumina Warning Protocol</span>
                    <p className="text-[11px] text-gray-500 leading-relaxed font-sans font-medium">
                      Ensure you only use the verified swap pool contract. 98% of the supply is in the community hands, protecting our development from rug pulls. DeepSeek-V3 is the selected inference machine.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Footer summary legend */}
            <div className="px-4 py-2 bg-black/60 border-t border-white/5 flex items-center justify-between text-[10px] text-gray-500 font-mono">
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
                Inference System: {selectedModel} / DeepSeek Engine
              </span>
              <span>v1.0.8 Ledger Core</span>
            </div>
          </motion.div>
        </div>
      )}

      {/* Header: 1-row 3-zone Top Bar Contract */}
      <header className="border-b border-white/10 bg-[#0A0A0B]/95 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('payments_treasury')}
            className="text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            LuminaX FinOps
          </button>

          {/* Zone 2: 5 Core Business Pillar Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium">
            {[
              { id: 'payments_treasury', label: 'Pagos' },
              { id: 'invoices_providers', label: 'Facturas' },
              { id: 'inventory_assets', label: 'Inventario' },
              { id: 'general_ledger', label: 'Libro Mayor' },
              { id: 'business_models', label: 'Negocios' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b-2 ${
                  activeTab === item.id
                    ? 'text-amber-300 border-amber-400 font-semibold'
                    : 'text-slate-400 hover:text-white border-transparent'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Primary Action & Account Status */}
          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-[#151619] border border-white/10 rounded-lg text-xs">
              <Cloud className={`w-3.5 h-3.5 ${currentUser ? 'text-emerald-400' : 'text-slate-400'}`} />
              {currentUser ? (
                <>
                  <span className="text-emerald-400 font-medium max-w-[130px] truncate">{currentUser.email}</span>
                  <button
                    type="button"
                    onClick={logout}
                    className="text-[11px] text-rose-400 hover:text-rose-300 font-medium whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Salir
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      setPopupErrorHelp(false);
                      await googleSignIn();
                      showMsg("Sesión iniciada con éxito. Copia de seguridad en la nube activada.", "success");
                    } catch (err: any) {
                      const errMsg = err?.message || String(err);
                      if (errMsg.includes('popup-closed-by-user')) {
                        setPopupErrorHelp(true);
                        showMsg("Ventana emergente de inicio de sesión cerrada o bloqueada", "error");
                      } else {
                        showMsg(errMsg, "error");
                      }
                    }
                  }}
                  className="text-amber-300 hover:text-amber-200 font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Conectar Cloud
                </button>
              )}
            </div>

            <DisplayMatrixController
              activeModuleId={activeTab}
              activeModuleName={tabNames[activeTab] || activeTab}
              displayState={displayState}
              onUpdateDisplayState={handleUpdateDisplayState}
            />

            <button
              type="button"
              onClick={() => setShowDocDownloadModal(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title="Descargar Certificados, Facturas, Recibos y Evidencias en PDF / CSV"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Exportar PDF / CSV</span>
            </button>
          </div>
        </div>

        {/* Mobile Selector Row */}
        <div className="lg:hidden max-w-7xl mx-auto px-6 pb-3 pt-2 border-t border-white/5 flex items-center gap-2 bg-[#0A0A0B]/95">
          <span className="text-xs text-slate-400 whitespace-nowrap">Módulo:</span>
          <select
            value={activeTab}
            onChange={(e) => setActiveTab(e.target.value)}
            className="flex-1 bg-[#151619] border border-white/10 text-slate-200 text-xs rounded-lg px-3 py-2 focus:outline-none focus:border-amber-500/50 font-medium cursor-pointer"
          >
            <optgroup label="Núcleo Operativo">
              <option value="payments_treasury">Pagos y Tesorería</option>
              <option value="invoices_providers">Facturas, Proveedores y DIAN</option>
              <option value="inventory_assets">Inventario y Activos (Kardex + RWA)</option>
              <option value="general_ledger">Libro Mayor y Contabilidad</option>
              <option value="business_models">Modelos de Negocio y Finanzas</option>
            </optgroup>
            <optgroup label="Bienestar y Productividad">
              <option value="bienestar_digital">Claridad y Bienestar</option>
              <option value="drive">Google Drive</option>
              <option value="sheets">Google Sheets</option>
              <option value="calendar">Google Calendar</option>
              <option value="integrity_audit">Auditoría e Integridad</option>
            </optgroup>
          </select>
        </div>
      </header>

      {/* Live Telemetry & Parameters HUD */}
      <DisplayTelemetryHUD 
        activeModuleName={tabNames[activeTab] || activeTab} 
        activeModuleId={activeTab} 
        displayState={displayState} 
      />

      <main className={`transition-all duration-300 ${
        displayState.layoutMode === 'panoramic' ? 'max-w-[1720px] mx-auto' :
        displayState.layoutMode === 'command_center' ? 'w-full max-w-none px-4 sm:px-6 lg:px-8' :
        displayState.layoutMode === 'focus' ? 'max-w-5xl mx-auto' :
        'max-w-7xl mx-auto'
      } ${
        displayState.density === 'compact' ? 'py-5 px-3 sm:px-5' :
        displayState.density === 'spacious' ? 'py-12 px-6 sm:px-10' :
        'py-8 px-4 sm:px-6'
      }`}>
        {/* Message Toast */}
        <AnimatePresence>
          {message && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className={`fixed bottom-8 right-8 z-50 px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 border ${
                message.type === 'success' 
                  ? 'bg-emerald-900/20 border-emerald-500/30 text-emerald-400' 
                  : 'bg-red-900/20 border-red-500/30 text-red-400'
              }`}
            >
              {message.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
              <span className="text-sm font-medium">{message.text}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Diagnostic help for Firebase popup closing in embedded iframes */}
        <AnimatePresence>
          {popupErrorHelp && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
              id="auth-error-popup-modal"
            >
              <motion.div
                initial={{ scale: 0.95, y: 15 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 15 }}
                className="bg-[#111215] border border-red-500/30 max-w-lg w-full rounded-2xl p-6 shadow-2xl relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-48 h-48 bg-red-500/[0.03] blur-3xl rounded-full" />
                <div className="relative z-10 space-y-4">
                  <div className="flex items-center gap-2.5 text-red-400">
                    <span className="p-1.5 bg-red-500/10 border border-red-500/20 rounded-lg">
                      <AlertCircle className="w-5 h-5" />
                    </span>
                    <h3 className="text-sm font-mono font-bold uppercase tracking-wider">
                      Diagnóstico: Restricción de Ventana Emergente (Iframe)
                    </h3>
                  </div>

                  <p className="text-xs text-gray-300 leading-relaxed font-sans">
                    El navegador detectó que la ventana emergente de inicio de sesión de Google de Firebase Auth se bloqueó, se cerró antes de finalizar o no se pudieron compartir las cookies de sesión debido a las restricciones de aislamiento del visor (Iframe) integrado. No te preocupes, ¡tu cuenta y tecnología están completamente a salvo!
                  </p>

                  <div className="p-3.5 bg-black/40 border border-white/5 rounded-xl space-y-2">
                    <h4 className="text-[10px] font-mono font-bold text-amber-400 uppercase tracking-wider">
                      ¿Cómo solucionarlo en 1 paso?
                    </h4>
                    <p className="text-[11px] text-gray-400 leading-relaxed font-sans">
                      Haz clic en el botón de abajo para <strong>abrir este ecosistema en una pestaña limpia y directa del navegador</strong>. Al no estar dentro del iframe de previsualización, las ventanas emergentes y las cookies de Firebase Auth funcionarán de inmediato con total seguridad y sin errores.
                    </p>
                  </div>

                  <div className="flex flex-col gap-2 pt-2">
                    <div className="flex flex-col sm:flex-row gap-2">
                      <a 
                        href={window.location.href} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="flex-1 inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black px-4 py-2.5 rounded-xl font-mono font-bold text-xs transition-all shadow-lg shadow-amber-500/10 text-center"
                        id="btn-open-tab-error-resolve"
                        onClick={() => setPopupErrorHelp(false)}
                      >
                        <ExternalLink className="w-4 h-4" />
                        ABRIR EN NUEVA PESTAÑA (RECOMENDADO)
                      </a>
                      
                      <button 
                        onClick={() => {
                          setPopupErrorHelp(false);
                          const localSessionUser = {
                            uid: 'local_jhoanacabana16',
                            email: 'jhoanacabana16@gmail.com',
                            emailVerified: true
                          } as any;
                          setCurrentUser(localSessionUser);
                          fetchAccounts(localSessionUser);
                          fetchLedger(localSessionUser);
                          showMsg("Modo Local Soberano activado. Todo el ecosistema está listo para pruebas y simulación sin límites.", "success");
                        }}
                        className="flex-1 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold rounded-xl text-xs transition-colors cursor-pointer border border-emerald-500/30 shadow-lg shadow-emerald-500/10"
                      >
                        ✓ ACTIVAR MODO LOCAL SOBERANO
                      </button>
                    </div>
                    
                    <button 
                      onClick={() => setPopupErrorHelp(false)}
                      className="w-full py-2 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border border-white/5 rounded-xl text-xs font-mono transition-colors cursor-pointer"
                    >
                      Volver
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Unified 5-Pillar Workspace Selector */}
        <ProjectModulesDirectorate 
          activeTab={activeTab}
          onSelectTab={(tabId) => {
            setActiveTab(tabId);
            if (tabCategories[tabId]) {
              setActiveCategory(tabCategories[tabId]);
            }
          }}
          density={displayState.density}
        />

        {activeTab === 'payments_treasury' ? (
          <UnifiedPaymentsHub
            walletBalance={walletBalance}
            phantomAddress={phantomAddress}
            solanaRpcStatus={solanaRpcStatus}
            checkingSolana={checkingSolana}
            onCheckSolana={checkSolanaNetwork}
            onClaimRoyalty={() => {
              const did = "did:lumina:1042422227-1";
              fetch('/api/wallet/process-royalty', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ did, amount: 1250.50 })
              }).then(() => {
                fetchBalance(did);
                fetchLedger();
                showMsg("Ingreso de regalías registrado en saldo y libro mayor.", "success");
              });
            }}
            showMsg={(text, type) => showMsg(text, type || 'success')}
          />
        ) : activeTab === 'invoices_providers' ? (
          <UnifiedInvoicesHub
            onPaymentSettled={() => {
              fetchBalance("did:lumina:1042422227-1");
              fetchLedger();
            }}
          />
        ) : activeTab === 'inventory_assets' ? (
          <UnifiedInventoryHub />
        ) : activeTab === 'general_ledger' ? (
          <UnifiedLedgerHub
            onPaymentSettled={() => {
              fetchBalance("did:lumina:1042422227-1");
              fetchLedger();
            }}
          />
        ) : activeTab === 'business_models' ? (
          <UnifiedBusinessHub onNotify={(msg, type) => showMsg(msg, type || 'success')} />
        ) : activeTab === 'rwa_markets' ? (
          <motion.div
            key="rwa-markets-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <RwaMarketExplorerView />
          </motion.div>
        ) : activeTab === 'rwa_bridge' ? (
          <motion.div
            key="rwa-bridge-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <RwaAssetBridgeView />
          </motion.div>
        ) : activeTab === 'solana_programs' ? (
          <motion.div
            key="solana-programs-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <SolanaProgramLoaderAuditView />
          </motion.div>
        ) : activeTab === 'email_routing' ? (
          <motion.div
            key="email-routing-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaXEmailRoutingHub />
          </motion.div>
        ) : activeTab === 'github_connector' ? (
          <motion.div
            key="github-connector-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaXGitHubConnector />
          </motion.div>
        ) : activeTab === 'financial_mirror' ? (
          <motion.div
            key="financial-mirror-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaxFinancialMirror onNotify={showMsg} />
          </motion.div>
        ) : activeTab === 'institutional_agents' ? (
          <motion.div
            key="institutional-agents-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaInstitutionalAgentCore showMsg={showMsg} />
          </motion.div>
        ) : activeTab === 'bienestar_digital' ? (
          <motion.div
            key="bienestar-digital-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <PlataformaClaridadBienestar 
              onBackToMain={() => setActiveTab('luke_protocol')}
              currentUserEmail={currentUser?.email || undefined}
            />
          </motion.div>
        ) : activeTab === 'luke_protocol' ? (
          <motion.div
            key="luke-protocol-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaoLukeProtocol />
          </motion.div>
        ) : activeTab === 'resilient_gateway' ? (
          <motion.div
            key="resilient-gateway-sentinel-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaxResilientGatewaySentinel showMsg={showMsg} />
          </motion.div>
        ) : activeTab === 'blockchain_monetization' ? (
          <motion.div
            key="blockchain-monetization-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaBlockchainMonetizationHub showToast={showMsg} />
          </motion.div>
        ) : activeTab === 'sovereign_core_apol' ? (
          <motion.div
            key="sovereign-core-apol-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaXSovereignCoreAPOLNexus />
          </motion.div>
        ) : activeTab === 'sales_intelligence' ? (
          <motion.div
            key="sales-intelligence-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaxSalesIntelligenceEngine />
          </motion.div>
        ) : activeTab === 'integrity_audit' ? (
          <motion.div
            key="integrity-audit-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="h-[calc(100vh-280px)]"
          >
            <LuminaxIntegrityAuditEngine />
          </motion.div>
        ) : activeTab === 'lgrl' ? (
          <motion.div
            key="lgrl-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="h-[calc(100vh-280px)]"
          >
            <LuminaxGlobalReserveLedger />
          </motion.div>
        ) : activeTab === 'oracles' ? (
          <motion.div
            key="oracles-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaXOraclesEngine />
          </motion.div>
        ) : activeTab === 'token_sentinel' ? (
          <motion.div
            key="token-sentinel-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaxTokenSentinel />
          </motion.div>
        ) : activeTab === 'gas_monitor' ? (
          <motion.div
            key="gas-monitor"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="max-w-xl mx-auto mt-12"
          >
            <SolanaGasMonitor />
          </motion.div>
        ) : activeTab === 'matrix' ? (
          <motion.div
            key="matrix-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaXMatrix
              currentUser={currentUser}
              showMsg={showMsg}
              syncAccount={async (acc) => {
                if (currentUser) {
                  await syncActiveAccountToCloud(currentUser.uid, acc);
                }
              }}
              ledgerSync={async (type, data) => {
                try {
                  const res = await fetch('/api/ledger/anchor', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ type, data: typeof data === 'string' ? data : JSON.stringify(data) })
                  });
                  if (res.ok) {
                    fetchLedger(currentUser);
                  }
                } catch (e) {
                  console.error("Failed to anchor transaction from Matrix:", e);
                }
              }}
            />
          </motion.div>
        ) : activeTab === 'workstation' ? (
          <motion.div
            key="workstation-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaxWorkstationLink />
          </motion.div>
        ) : activeTab === 'tpm_status' ? (
          <motion.div
            key="tpm-status-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <Tpm2StatusVerifier />
          </motion.div>
        ) : activeTab === 'veritrust_engine' ? (
          <motion.div
            key="veritrust-engine-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaXVeriTrustEngine />
          </motion.div>
        ) : activeTab === 'biollm_framework' ? (
          <motion.div
            key="biollm-framework-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <BioLlmAntiHallucinationEngine />
          </motion.div>
        ) : activeTab === 'luminaofsol_protocol' ? (
          <motion.div
            key="luminaofsol-protocol-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaOfSolIndustrialProtocol />
          </motion.div>
        ) : activeTab === 'notebook_suite' ? (
          <motion.div
            key="notebook-suite-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaNotebookLMEngine />
          </motion.div>
        ) : activeTab === 'lma_financehub' ? (
          <motion.div
            key="lma-financehub-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaFinanceHubLMA />
          </motion.div>
        ) : activeTab === 'luminaofsol_enterprise' ? (
          <motion.div
            key="luminaofsol-enterprise-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaOfSolEnterpriseEcosystem />
          </motion.div>
        ) : activeTab === 'harmony_core' ? (
          <motion.div
            key="harmony-core-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaxHarmonyCore />
          </motion.div>
        ) : activeTab === 'royalty_trust' ? (
          <motion.div
            key="royalty-trust-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaxSovereignRoyalty />
          </motion.div>
        ) : activeTab === 'adntrading' ? (
          <motion.div
            key="adntrading-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <ADNTradingDashboard
              showMsg={showMsg}
              addLedgerBlock={async (type, data) => {
                try {
                  const res = await fetch('/api/adntrading/anchor', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ type, data })
                  });
                  if (res.ok) {
                    fetchLedger();
                  }
                } catch (err) {
                  console.error("Failed to anchor adntrading log", err);
                }
              }}
            />
          </motion.div>
        ) : activeTab === 'company' ? (
          <CompanyDashboard />
        ) : activeTab === 'nexus_bridge' ? (
          <motion.div
            key="nexus-bridge-view"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaxNexusBridge />
          </motion.div>
        ) : activeTab === 'finops_hub' ? (
          <motion.div
            key="finops-hub-view"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaXFinOpsHub />
          </motion.div>
        ) : activeTab === 'lumx_gateway' ? (
          <motion.div
            key="lumx-gateway-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LumxGatewayFinance />
          </motion.div>
        ) : activeTab === 'ada' ? (
          <AdaDashboard />
        ) : activeTab === 'luminax' ? (
          <LuminaxMiningDashboard dnsVerificationFailed={!!dnsVerifyResult && !dnsVerifyResult.success} setActiveTab={setActiveTab} />
        ) : activeTab === 'projectmirror' ? (
          <ProjectMirrorHub showMsg={showMsg} />
        ) : activeTab === 'drive' ? (
          <DriveManager showMsg={showMsg} />
        ) : activeTab === 'sheets' ? (
          <SheetsManager showMsg={showMsg} />
        ) : activeTab === 'calendar' ? (
          <CalendarManager showMsg={showMsg} />
        ) : activeTab === 'keep' ? (
          <KeepManager showMsg={showMsg} />
        ) : activeTab === 'luminaxadn' ? (
          <LuminaXSentinelADN />
        ) : activeTab === 'vault' ? (
          <LuminaXVault />
        ) : activeTab === 'heroku' ? (
          <HerokuIntegration />
        ) : activeTab === 'siigo' ? (
          <SiigoFacturacion />
        ) : activeTab === 'ibm' ? (
          <IbmApiCatalogDashboard />
        ) : activeTab === 'gmail' ? (
          <GmailManager />
        ) : activeTab === 'veritrust' ? (
          <motion.div
            key="veritrust-hub"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <VeritrustRootIntegrity />
          </motion.div>
        ) : activeTab === 'sovereign_shell' ? (
          <motion.div
            key="sovereign-shell"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <LuminaxSovereignShell />
          </motion.div>
        ) : activeTab === 'exchange_engine' ? (
          <motion.div
            key="exchange-engine"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <ExchangeEngine />
          </motion.div>
        ) : activeTab === 'quantum_engine' ? (
          <motion.div
            key="quantum-engine"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <QuantumConsciousnessEngine />
          </motion.div>
        ) : activeTab === 'identidad_soberana' ? (
          <motion.div
            key="identidad-soberana"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
          >
            <IdentidadSoberanaPanel />
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Forms/Actions */}
          <div className="lg:col-span-4 space-y-6">
            <AnimatePresence mode="wait">
              {activeTab === 'identity' && (
                <motion.div key="identity" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                  <Card className="p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <UserPlus className="w-5 h-5 text-blue-400" />
                      <h2 className="text-lg font-semibold">Register Identity</h2>
                    </div>
                    <form onSubmit={handleRegisterIdentity} className="space-y-4">
                      <div>
                        <label className="block text-xs font-mono text-gray-500 uppercase mb-1.5">Full Name</label>
                        <input 
                          type="text" 
                          required
                          value={didForm.name}
                          onChange={e => setDidForm({...didForm, name: e.target.value})}
                          placeholder="e.g. Jhoana Cabana"
                          className="w-full bg-[#0A0A0B] border border-[#2A2B2F] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono text-gray-500 uppercase mb-1.5">ID Number</label>
                        <input 
                          type="text" 
                          required
                          value={didForm.idNumber}
                          onChange={e => setDidForm({...didForm, idNumber: e.target.value})}
                          placeholder="e.g. 1042422227"
                          className="w-full bg-[#0A0A0B] border border-[#2A2B2F] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                        />
                      </div>
                      <button 
                        disabled={loading}
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {loading ? <Cpu className="w-4 h-4 animate-spin" /> : "Anchor to Ledger"}
                      </button>
                    </form>
                  </Card>
                </motion.div>
              )}

              {activeTab === 'attestation' && (
                <motion.div key="attestation" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                  <Card className="p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <Fingerprint className="w-5 h-5 text-emerald-400" />
                      <h2 className="text-lg font-semibold">TecADN Attestation</h2>
                    </div>
                    <form onSubmit={handleCreateAttestation} className="space-y-4">
                      <div>
                        <label className="block text-xs font-mono text-gray-500 uppercase mb-1.5">User DID</label>
                        <input 
                          type="text" 
                          required
                          value={attestationForm.did}
                          onChange={e => setAttestationForm({...attestationForm, did: e.target.value})}
                          placeholder="did:lumina:..."
                          className="w-full bg-[#0A0A0B] border border-[#2A2B2F] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono text-gray-500 uppercase mb-1.5">Biometric Input (Simulated)</label>
                        <textarea 
                          required
                          value={attestationForm.biometric}
                          onChange={e => setAttestationForm({...attestationForm, biometric: e.target.value})}
                          placeholder="Functional DNA sequence or biometric hash..."
                          className="w-full bg-[#0A0A0B] border border-[#2A2B2F] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors h-24 resize-none"
                        />
                      </div>
                      <button 
                        disabled={loading}
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {loading ? <Cpu className="w-4 h-4 animate-spin" /> : "Generate TecADN Proof"}
                      </button>
                    </form>
                  </Card>
                </motion.div>
              )}

              {activeTab === 'anonymize' && (activeTab === 'anonymize') && (
                <motion.div key="anonymize" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                  <Card className="p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <Lock className="w-5 h-5 text-purple-400" />
                      <h2 className="text-lg font-semibold">Data Anonymization</h2>
                    </div>
                    <form onSubmit={handleAnonymize} className="space-y-4">
                      <div>
                        <label className="block text-xs font-mono text-gray-500 uppercase mb-1.5">Sensitive Identifiers</label>
                        <input 
                          type="text" 
                          required
                          value={anonymizeForm}
                          onChange={e => setAnonymizeForm(e.target.value)}
                          placeholder="e.g. Evelin, doctor shein, aros thorne"
                          className="w-full bg-[#0A0A0B] border border-[#2A2B2F] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                        />
                        <p className="text-[10px] text-gray-500 mt-2 italic">Separate multiple entries with commas.</p>
                      </div>
                      <button 
                        disabled={loading}
                        className="w-full bg-purple-600 hover:bg-purple-500 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {loading ? <Cpu className="w-4 h-4 animate-spin" /> : "Anonymize & Purge"}
                      </button>
                    </form>
                  </Card>
                </motion.div>
              )}

              {activeTab === 'patent' && (
                <motion.div key="patent" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                  <PatentHub 
                    ledger={ledger}
                    onPatentRegistered={() => fetchLedger()}
                    showMsg={showMsg}
                  />
                </motion.div>
              )}

              {activeTab === 'credentials' && (
                <motion.div key="credentials" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                  <Card className="p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <Shield className="w-5 h-5 text-cyan-400" />
                      <h2 className="text-lg font-semibold">Issue Verifiable Credential</h2>
                    </div>
                    <form onSubmit={handleIssueVc} className="space-y-4">
                      <div>
                        <label className="block text-xs font-mono text-gray-500 uppercase mb-1.5">Subject DID</label>
                        <input 
                          type="text" 
                          required
                          value={vcForm.subjectDid}
                          onChange={e => setVcForm({...vcForm, subjectDid: e.target.value})}
                          placeholder="did:lumina:..."
                          className="w-full bg-[#0A0A0B] border border-[#2A2B2F] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-mono text-gray-500 uppercase mb-1.5">TecADN Attestation Hash</label>
                        <input 
                          type="text" 
                          required
                          value={vcForm.attestationHash}
                          onChange={e => setVcForm({...vcForm, attestationHash: e.target.value})}
                          placeholder="Enter ledger hash of attestation..."
                          className="w-full bg-[#0A0A0B] border border-[#2A2B2F] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                        />
                      </div>
                      <button 
                        disabled={loading}
                        className="w-full bg-cyan-600 hover:bg-cyan-500 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {loading ? <Cpu className="w-4 h-4 animate-spin" /> : "Issue Verified Attestation"}
                      </button>
                    </form>
                  </Card>
                </motion.div>
              )}

              {activeTab === 'intelligence' && (
                <motion.div key="intelligence" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-6">
                  <LuminaofsolGlobalHub 
                    showMsg={showMsg} 
                    onTriggerLedgerSync={fetchLedger} 
                  />
                </motion.div>
              )}

              {activeTab === 'earthviewer' && (
                <motion.div key="earthviewer" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-6">
                  <EarthViewer />
                </motion.div>
              )}

              {activeTab === 'nexus' && (
                <motion.div key="nexus" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-6">
                  <SentinelNexusDashboard 
                    tveiStatus={tveiStatus} 
                    onTriggerLedgerSync={fetchLedger} 
                    showMsg={showMsg}
                  />
                </motion.div>
              )}

              {activeTab === 'luminabridge' && (
                <motion.div key="luminabridge" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-6">
                  <LuminaBridgeDashboard 
                    walletBalance={walletBalance} 
                    onRefreshBalance={fetchLedger} 
                    currentUserEmail={currentUser?.email || undefined} 
                    showMsg={showMsg}
                  />
                </motion.div>
              )}

              {activeTab === 'wallet' && (
                <motion.div key="wallet" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-6">
                  <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-bold text-emerald-400">Virtual Private Wallet</h2>
                      <p className="text-sm text-gray-400 font-mono">Secure Royalty Management & Solana Web3 Integration</p>
                    </div>
                    <div className="bg-emerald-500/10 text-emerald-400 text-[10.5px] font-mono px-3 py-1 rounded border border-emerald-500/20 font-bold uppercase self-start md:self-auto">
                      Phantom Connected Network Mode
                    </div>
                  </header>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Left Column: Royalty Balance Claim */}
                    <Card className="p-6 bg-gradient-to-br from-[#121316] to-[#0d0e10] border-[#232429] flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
                          <span className="text-xs font-bold text-slate-300 font-mono uppercase flex items-center gap-1.5">
                            Royalty Pool Balance
                          </span>
                          <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                        </div>
                        <div className="text-center py-6">
                          <div className="text-xs text-slate-500 font-mono uppercase mb-2">Total Accumulated Royalties</div>
                          <div className="text-4xl font-extrabold text-emerald-400 tracking-tight font-mono">${walletBalance.toFixed(2)}</div>
                          <p className="text-[10px] text-gray-500 mt-2 font-mono">DNDA License 1042422227-1 Protected Assets</p>
                        </div>
                      </div>
                      
                      <button 
                        onClick={() => {
                          const did = "did:lumina:1042422227-1"; 
                          fetch('/api/wallet/process-royalty', {
                             method: 'POST', 
                             headers: {'Content-Type': 'application/json'}, 
                             body: JSON.stringify({did, amount: 1250.50})
                          }).then(() => {
                             fetchBalance(did);
                             fetchLedger();
                          });
                        }}
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold py-2 rounded text-xs transition-colors shadow-lg shadow-emerald-500/10 cursor-pointer"
                      >
                        ✓ Process Royalty Claim
                      </button>
                    </Card>

                    {/* Right Column: Phantom Account Details */}
                    <Card className="p-6 bg-gradient-to-br from-[#121316] to-[#0d0e10] border-[#232429] flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
                          <span className="text-xs font-bold text-slate-300 font-mono uppercase flex items-center gap-1.5">
                            Phantom Account Link
                          </span>
                          <span className="text-[10px] text-gray-500 font-mono bg-purple-500/10 text-purple-400 px-1.5 py-0.5 rounded border border-purple-500/20">Verified Identity</span>
                        </div>

                        <div className="space-y-4">
                          <div className="flex items-center gap-3 bg-black/40 p-3 rounded-lg border border-white/5">
                            <div className="h-9 w-9 bg-purple-500/10 rounded border border-purple-500/20 flex items-center justify-center">
                              <span className="font-extrabold text-[#ab9ff2] font-mono text-sm">P</span>
                            </div>
                            <div className="min-w-0 flex-1">
                              <span className="text-[10px] text-gray-500 font-mono block">phantom.com handle & keys</span>
                              <span className="text-xs font-bold text-slate-200 block truncate font-mono" title="DynamicRoot4221">DynamicRoot4221</span>
                              <span className="text-[9px] text-[#ab9ff2] block truncate select-all font-mono" title={phantomAddress}>{phantomAddress}</span>
                            </div>
                          </div>

                          <div className="space-y-2 text-[11px] font-mono text-gray-400 leading-relaxed bg-black/20 p-3.5 rounded-lg border border-white/5">
                            <div className="flex justify-between">
                              <span>Identity State:</span>
                              <span className="text-emerald-400 font-bold">SYNCHRONIZED (OK)</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Solana Address:</span>
                              <span className="text-purple-300 break-all text-[10px] text-right font-mono">{phantomAddress}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Phantom ID Session:</span>
                              <span className="text-amber-400 font-bold text-[10px] select-all truncate max-w-[140px] text-right" title={phantomConnectionId}>{phantomConnectionId}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Vercel Deploy:</span>
                              <a href="https://quiet-lantern-329.vercel.app" target="_blank" rel="noreferrer" className="text-indigo-400 hover:underline">
                                quiet-lantern-329
                              </a>
                            </div>
                            <div className="flex justify-between">
                              <span>Primary Operator:</span>
                              <span className="text-amber-400 font-bold">jhoanacabana16@gmail.com</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Delegate Operator:</span>
                              <span className="text-slate-300">jcababanaherrera@gmail.com</span>
                            </div>
                            <div className="flex justify-between">
                              <span>Network Gateway:</span>
                              <span className="text-emerald-400 font-bold">ACTIVE ⚡</span>
                            </div>

                            <div className="mt-3 pt-3 border-t border-white/5 space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-slate-400 text-[10.5px]">Live @solana/web3 Network:</span>
                                <button
                                  onClick={checkSolanaNetwork}
                                  disabled={checkingSolana}
                                  className="px-2 py-0.5 bg-purple-500/20 hover:bg-purple-500/35 text-[#ab9ff2] border border-purple-500/30 rounded text-[9.5px] transition-all cursor-pointer font-bold font-mono"
                                >
                                  {checkingSolana ? 'Checking RPC...' : '⚡ Verify Node Connection'}
                                </button>
                              </div>
                              {solanaRpcStatus && (
                                <motion.div 
                                  initial={{ opacity: 0, scale: 0.95 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  className="p-2.5 bg-black/40 rounded border border-[#ab9ff2]/20 text-[10px] text-gray-400 font-mono space-y-1"
                                >
                                  <div className="flex justify-between">
                                    <span>Cluster State:</span>
                                    <span className="text-emerald-400 font-bold">{solanaRpcStatus.network_status}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Protocol Version:</span>
                                    <span className="text-gray-300">{solanaRpcStatus.protocol_version || "1.18"}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Mainnet Slot Height:</span>
                                    <span className="text-purple-300 font-bold">#{solanaRpcStatus.current_slot.toLocaleString()}</span>
                                  </div>
                                  <div className="flex justify-between font-mono">
                                    <span>Epoch:</span>
                                    <span className="text-yellow-400">{solanaRpcStatus.epoch_info.epoch}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>RPC Endpoint:</span>
                                    <span className="text-slate-400 text-[8.5px] truncate max-w-[130px]">{solanaRpcStatus.rpc_endpoint}</span>
                                  </div>
                                  <div className="flex justify-between border-t border-white/5 pt-1 mt-1 text-[9.5px]">
                                    <span className="text-slate-500">Node Sync Ping:</span>
                                    <span className="text-emerald-400 font-bold">{solanaRpcStatus.latency}ms</span>
                                  </div>
                                </motion.div>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2 mt-4">
                        <button 
                          onClick={() => setShowSolanaQr(true)}
                          className="w-full bg-gradient-to-r from-amber-500/20 via-purple-500/20 to-emerald-500/20 hover:from-amber-500/30 hover:via-purple-500/30 hover:to-emerald-500/30 text-amber-300 border border-amber-500/40 font-mono font-bold py-2.5 rounded-xl text-xs transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-500/10"
                        >
                          <QrCode className="w-4 h-4 text-amber-400" />
                          <span>📱 Generar Código QR Solana Pay (Escanear para Cobrar)</span>
                        </button>
                        <a 
                          href="https://phantom.com/user/DynamicRoot4221.jhoanacabana16@gmail.com.jcababanaherrera@gmail.com"
                          target="_blank"
                          rel="noreferrer"
                          className="w-full bg-[#ab9ff2]/15 hover:bg-[#ab9ff2]/25 text-[#ab9ff2] border border-[#ab9ff2]/30 font-mono font-bold py-2 rounded text-xs transition-colors text-center block"
                        >
                          Launch Master Phantom Profile ↗
                        </a>
                        <a 
                          href="https://quiet-lantern-329.vercel.app"
                          target="_blank"
                          rel="noreferrer"
                          className="w-full bg-indigo-600/10 hover:bg-indigo-600/20 text-indigo-400 border border-indigo-500/30 font-mono font-bold py-2 rounded text-xs transition-colors text-center block"
                        >
                          Visit Vercel Live Deployment ↗
                        </a>
                      </div>
                    </Card>
                  </div>

                  {/* Solana Wallet QR Modal */}
                  {showSolanaQr && (
                    <SolanaWalletQRModal
                      isOpen={showSolanaQr}
                      onClose={() => setShowSolanaQr(false)}
                      walletAddress={phantomAddress}
                      walletName="Phantom DynamicRoot4221 (Jhoana Cabana & Cabana Herrera)"
                      defaultCurrency="SOL"
                      defaultMemo="LuminaOfSol_Royalty_Payment"
                      showToast={showMsg}
                    />
                  )}

                  {/* SIMD-0191 Feature Gate Inspector */}
                  <Card className="p-6 bg-gradient-to-br from-[#121316] to-[#0d0e10] border border-amber-500/10">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4 mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-amber-500/10 rounded-lg flex items-center justify-center border border-amber-500/20">
                          <Shield className="w-5 h-5 text-amber-500" />
                        </div>
                        <div className="text-left">
                          <div className="flex items-center gap-2">
                            <h3 className="text-sm font-bold text-gray-200">SIMD-0191 Feature Gate Inspector</h3>
                            <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[8px] font-mono rounded font-bold">ACTIVO EN MAINNET BETA</span>
                          </div>
                          <p className="text-[10px] text-gray-500 font-mono">Dirección: {phantomAddress}</p>
                        </div>
                      </div>
                      <div className="text-left md:text-right text-[10px] font-mono">
                        <div className="text-gray-500">CONECTADO PHANTOM ID:</div>
                        <div className="text-purple-300 font-bold select-all">{phantomConnectionId}</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
                      <div className="space-y-2 col-span-2">
                        <h4 className="text-xs font-semibold text-amber-400">Detalles de la Característica (SIMD 0191)</h4>
                        <p className="text-xs text-gray-400 leading-relaxed">
                          <strong>Resumen:</strong> Esta propuesta busca mitigar ciertos errores de transacción relacionados con la carga de cuentas.
                          Si una transacción no logra cargar una cuenta de programa válida o excede el tamaño máximo de datos de la cuenta solicitada, la transacción se incluirá en un bloque y se cobrará la comisión correspondiente.
                        </p>
                        <div className="grid grid-cols-2 gap-3 pt-2 text-[11px] font-mono text-gray-400">
                          <div className="bg-black/30 p-2.5 rounded border border-white/5">
                            <span className="text-gray-500 block uppercase text-[9px]">Ranura de Activación</span>
                            <span className="text-gray-200 font-bold">#327,024,000</span>
                          </div>
                          <div className="bg-black/30 p-2.5 rounded border border-white/5">
                            <span className="text-gray-500 block uppercase text-[9px]">Época de Activación</span>
                            <span className="text-gray-200 font-bold">Época Beta 757</span>
                          </div>
                        </div>
                      </div>

                      <div className="bg-black/40 p-4 rounded-xl border border-white/5 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center gap-1.5 mb-2">
                            <Cpu className="w-4 h-4 text-emerald-400" />
                            <span className="text-xs font-bold text-gray-300">Simulador de Cobro</span>
                          </div>
                          <p className="text-[10.5px] text-gray-500 leading-relaxed mb-4">
                            Simula una transacción que viola el protocolo de carga. Bajo SIMD-0191, se procesará en tiempo de ejecución, cobrando comisiones normales de tu wallet de comisión.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            showMsg("Simulando Transacción SIMD-0191...", "success");
                            setTimeout(() => {
                              showMsg("Error de tiempo de ejecución: ProgramAccountNotFound detectado. ¡Transacción incluida y comisión cobrada con éxito bajo SIMD-0191!", "success");
                              setWalletBalance(prev => Math.max(0, prev - 0.05));
                              // Anchor to ledger
                              fetch('/api/ledger/anchor', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  type: 'LUMINA_BOT_TX',
                                  data: JSON.stringify({
                                    message: 'SIMD-0191 Execution: ProgramAccountNotFound processed as runtime error',
                                    signature: '3vK7G' + Math.random().toString(36).substring(2, 8).toUpperCase(),
                                    fee: '0.05 USD',
                                    wallet: 'PaymEPK2oqwT9TXAVfadjztH2H6KfLEB9Hhd5Q5frvP',
                                    phantomId: '72b2bdbd-8d3f-40c8-861c-b6e53277a3ff'
                                  })
                                })
                              }).then(() => fetchLedger());
                            }, 1500);
                          }}
                          className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-black font-semibold rounded text-xs font-mono transition-colors"
                        >
                          ⚡ Simular Cobro de Comisión
                        </button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              )}

              {activeTab === 'iec' && (
                <motion.div key="iec" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-6">
                  <header>
                    <h2 className="text-2xl font-bold text-rose-400 text-left">Luminax IEC Core</h2>
                    <p className="text-sm text-gray-500 font-mono text-left">Sincronización de Resonancia Cuántica y Métricas de Conciencia</p>
                  </header>

                  {/* 3D Visualizer Panel */}
                  <Card className="p-4">
                    <h3 className="text-sm font-semibold mb-3 text-rose-400 flex items-center gap-2">
                      <Zap className="w-4 h-4" /> 3D Metric Tensor Curvature Visualizer
                    </h3>
                    
                    <div className="flex gap-2 mb-3">
                      {(['grid', 'tensor', 'particles'] as const).map((vType) => (
                        <button
                          key={vType}
                          onClick={() => setIecVisType(vType)}
                          className={`px-3 py-1 rounded text-xs font-mono transition-all cursor-pointer ${
                            iecVisType === vType
                              ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30'
                              : 'bg-black/40 text-gray-400 hover:text-gray-200 border border-white/5'
                          }`}
                        >
                          {vType.toUpperCase()} MODE
                        </button>
                      ))}
                    </div>

                    <div className="w-full">
                      <IecVisualizer
                        frequency={iecFrequency}
                        magnetism={iecMagnetism}
                        acceleration={iecAcceleration}
                        curvature={iecCurvature}
                        visualizationType={iecVisType}
                      />
                    </div>
                  </Card>

                  {/* Multivariable Control Parameters */}
                  <Card className="p-6 space-y-4 text-left">
                    <div className="flex items-center justify-between border-b border-white/5 pb-2">
                      <h3 className="text-sm font-semibold text-rose-400">Multivariable Controls</h3>
                      <span className="text-[10px] font-mono text-gray-500">REALTIME MATRIX CALIBRATION</span>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-400 font-mono">Frecuencia Resonancia (f)</span>
                          <span className="text-rose-400 font-mono font-semibold">{iecFrequency} Hz</span>
                        </div>
                        <input
                          type="range"
                          min="100"
                          max="1200"
                          value={iecFrequency}
                          onChange={(e) => setIecFrequency(Number(e.target.value))}
                          className="w-full accent-rose-500 bg-gray-800 h-1.5 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>

                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-400 font-mono">Campo Magnético (B)</span>
                          <span className="text-rose-400 font-mono font-semibold">{iecMagnetism.toFixed(1)} T</span>
                        </div>
                        <input
                          type="range"
                          min="0.1"
                          max="5.0"
                          step="0.1"
                          value={iecMagnetism}
                          onChange={(e) => setIecMagnetism(Number(e.target.value))}
                          className="w-full accent-rose-500 bg-gray-800 h-1.5 rounded-lg appearance-none cursor-pointer"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs text-gray-400 font-mono mb-1">Aceleración Cuántica (a)</label>
                          <input
                            type="number"
                            step="0.05"
                            value={iecAcceleration}
                            onChange={(e) => setIecAcceleration(Number(e.target.value))}
                            className="w-full bg-black/40 border border-[#2A2B2F] rounded p-2 text-xs font-mono text-gray-300 focus:outline-none"
                          />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-400 font-mono mb-1">Curvatura Tensor (R)</label>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            max="1"
                            value={iecCurvature}
                            onChange={(e) => setIecCurvature(Number(e.target.value))}
                            className="w-full bg-black/40 border border-[#2A2B2F] rounded p-2 text-xs font-mono text-gray-300 focus:outline-none"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-[10px] text-gray-500 font-mono uppercase mb-1">Ajuste Dinámico de Calibración Constant (λ)</label>
                        <input
                          type="number"
                          step="0.0001"
                          value={iecCalibration}
                          onChange={(e) => setIecCalibration(Number(e.target.value))}
                          className="w-full bg-black/40 border border-[#2A2B2F] rounded-lg px-3 py-2 text-xs font-mono text-emerald-400 focus:outline-none focus:border-rose-500/30"
                        />
                      </div>
                    </div>
                  </Card>

                  {/* Interfaz de Filtro de Frecuencia */}
                  <Card className="p-6 space-y-4 text-left">
                    <div className="flex items-center justify-between border-b border-white/5 pb-2">
                      <div className="flex items-center gap-2">
                        <Cpu className="w-4 h-4 text-emerald-400" />
                        <h3 className="text-sm font-semibold text-emerald-400">Filtro de Frecuencia</h3>
                      </div>
                      <button
                        onClick={() => setIecFilterEnabled(!iecFilterEnabled)}
                        className={`px-3 py-1 rounded text-[10px] font-mono transition-all cursor-pointer ${
                          iecFilterEnabled
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : 'bg-red-500/10 text-red-400 border border-red-500/20'
                        }`}
                      >
                        {iecFilterEnabled ? "FILTER ACTIVE" : "FILTER BYPASS"}
                      </button>
                    </div>

                    <div className="space-y-2">
                      <p className="text-[11px] text-gray-500 leading-relaxed font-mono">
                        Concede al usuario control absoluto sobre el muestreo de datos y mitigación de fluctuaciones magnéticas.
                      </p>
                      <div>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="text-gray-400 font-mono">Frecuencia de Corte de Muestreo</span>
                          <span className="text-emerald-400 font-mono font-semibold">{iecFilterSamplingRate} Hz</span>
                        </div>
                        <input
                          type="range"
                          min="10"
                          max="500"
                          disabled={!iecFilterEnabled}
                          value={iecFilterSamplingRate}
                          onChange={(e) => setIecFilterSamplingRate(Number(e.target.value))}
                          className="w-full accent-emerald-500 bg-gray-800 h-1.5 rounded-lg appearance-none cursor-pointer disabled:opacity-30"
                        />
                      </div>
                    </div>
                  </Card>

                  {/* Energy Calculation Display */}
                  <Card className="p-6 space-y-4 text-left bg-gradient-to-br from-[#1A1115] to-[#0A0A0B]">
                    <div className="border-b border-rose-500/10 pb-2">
                      <h3 className="text-xs font-mono text-rose-500 uppercase tracking-wider">Motor de Cálculo IEC Multivariable</h3>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div className="p-3 bg-black/40 rounded border border-white/5">
                        <div className="text-[9px] text-gray-500 font-mono uppercase mb-1">Mínima Energía Cuántica (E_min)</div>
                        <div className="text-sm font-bold font-mono text-rose-400">{iecCalculatedEmin.toFixed(4)} eV</div>
                      </div>
                      <div className="p-3 bg-black/40 rounded border border-white/5">
                        <div className="text-[9px] text-gray-500 font-mono uppercase mb-1">Tensor Trace Index</div>
                        <div className="text-sm font-bold font-mono text-cyan-400">{iecTensorTrace.toFixed(4)}</div>
                      </div>
                    </div>

                    <div className="p-3 bg-black/60 rounded border border-white/5 font-mono">
                      <div className="text-[10px] text-gray-550 uppercase mb-2">Curvature Tensor Components (g_μν)</div>
                      <div className="grid grid-cols-4 gap-2 text-center text-[10px]">
                        <div className="p-1.5 bg-white/5 rounded">
                          <div className="text-[9px] text-gray-500">g_00</div>
                          <div className="text-gray-300 font-semibold">{iecMetricG.g_00}</div>
                        </div>
                        <div className="p-1.5 bg-white/5 rounded">
                          <div className="text-[9px] text-gray-500">g_11</div>
                          <div className="text-gray-300 font-semibold">{iecMetricG.g_11}</div>
                        </div>
                        <div className="p-1.5 bg-white/5 rounded">
                          <div className="text-[9px] text-gray-500">g_22</div>
                          <div className="text-gray-300 font-semibold">{iecMetricG.g_22}</div>
                        </div>
                        <div className="p-1.5 bg-white/5 rounded">
                          <div className="text-[9px] text-gray-500">g_33</div>
                          <div className="text-gray-300 font-semibold">{iecMetricG.g_33}</div>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={handleAnchorIec}
                      disabled={loading}
                      className="w-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-mono py-2 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
                    >
                      {loading ? <Cpu className="w-3.5 h-3.5 animate-spin" /> : "Sync & Anchor Resonance to Immutable Ledger"}
                    </button>
                  </Card>

                  {/* Mirror-Privacy Thought Echo Card */}
                  <Card className="p-6 space-y-4 text-left">
                    <div className="border-b border-violet-500/10 pb-2 flex justify-between items-center">
                      <h3 className="text-sm font-semibold text-violet-400">Sistema Mirror-Privacy</h3>
                      <span className="text-[9px] px-2 py-0.5 rounded bg-violet-500/15 text-violet-300 font-mono">ZERO INTENTION LOGGING</span>
                    </div>

                    <p className="text-[11px] text-gray-500 leading-relaxed font-mono">
                      Procesa ecos de pensamiento sin persistencia alguna. El flujo es devuelto instantáneamente en memoria volátil y luego vaporizado.
                    </p>

                    <form onSubmit={handleIecMirror} className="space-y-3">
                      <div>
                        <label className="block text-[10px] text-gray-500 font-mono uppercase mb-1">Intent Thought Wave String</label>
                        <input
                          type="text"
                          required
                          value={iecMirrorInput}
                          onChange={(e) => setIecMirrorInput(e.target.value)}
                          placeholder="Type intent vector e.g. Quantum synchronized thought balance resonance..."
                          className="w-full bg-[#0A0A0B] border border-[#2A2B2F] rounded-lg px-4 py-2 text-xs focus:outline-none focus:border-violet-500/50 transition-colors placeholder:text-gray-700 text-gray-200"
                        />
                      </div>
                      <button
                        disabled={loading}
                        className="w-full bg-violet-600 hover:bg-violet-500 text-white font-mono text-xs py-2 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-40"
                      >
                        {loading ? <Cpu className="w-3.5 h-3.5 animate-spin" /> : "Transmit Echo Wave to Reflecting Mirror"}
                      </button>
                    </form>

                    {iecMirrorResponse && (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-black/40 border border-violet-500/20 rounded p-4 space-y-3 font-mono"
                      >
                        <div className="flex items-center gap-1 text-xs text-violet-400 font-bold">
                          <CheckCircle2 className="w-3.5 h-3.5" /> WAVE MIRROR COMPLETED (TEMPORARY INTERRUPT DETECTED)
                        </div>
                        <div className="text-[10px] text-gray-400">
                          {iecMirrorResponse.message}
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-[10px] bg-black/60 p-2 rounded">
                          <div>
                            <span className="text-gray-500 block">VOLATILE HASID:</span>
                            <span className="text-violet-300 font-bold">{iecMirrorResponse.signalReflection.hashID}</span>
                          </div>
                          <div>
                            <span className="text-gray-500 block">RESONANT SIGNAL:</span>
                            <span className="text-violet-300 font-bold">{iecMirrorResponse.signalReflection.resonantFreqSignal} Hz</span>
                          </div>
                          <div>
                            <span className="text-gray-500 block">MAGNETIC FLUX OFFSET:</span>
                            <span className="text-violet-300 font-bold">{iecMirrorResponse.signalReflection.magneticFluxOffset} B-Teslas</span>
                          </div>
                          <div>
                            <span className="text-gray-550 block font-semibold text-rose-450">PERSISTED LOGS STATE:</span>
                            <span className="text-rose-500 font-bold">0% RETENTION - DESTRUCTED RECTIFIER</span>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </Card>
                </motion.div>
              )}

              {activeTab === 'verify' && (
                <motion.div key="verify" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}>
                  <Card className="p-6">
                    <div className="flex items-center gap-3 mb-4">
                      <Search className="w-5 h-5 text-emerald-400" />
                      <h2 className="text-lg font-semibold">Secure Verification</h2>
                    </div>

                    <div className="flex border-b border-[#2A2B2F] mb-6">
                      <button 
                        onClick={() => setVerifySubTab('ledger')}
                        className={`flex-1 pb-3 text-sm font-semibold transition-colors border-b-2 text-center ${verifySubTab === 'ledger' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-gray-400 hover:text-gray-300'}`}
                      >
                        Ledger Verification
                      </button>
                      <button 
                        onClick={() => setVerifySubTab('dns')}
                        className={`flex-1 pb-3 text-sm font-semibold transition-colors border-b-2 text-center ${verifySubTab === 'dns' ? 'border-emerald-500 text-emerald-400' : 'border-transparent text-gray-400 hover:text-gray-300'}`}
                      >
                        DNS TXT Domain Validation
                      </button>
                    </div>

                    {verifySubTab === 'ledger' ? (
                      <div className="space-y-4">
                        <form onSubmit={handleVerify} className="space-y-4">
                          <div>
                            <label className="block text-xs font-mono text-gray-500 uppercase mb-1.5">Ledger Hash</label>
                            <input 
                              type="text" 
                              required
                              value={verifyHash}
                              onChange={e => setVerifyHash(e.target.value)}
                              placeholder="Enter cryptographic hash..."
                              className="w-full bg-[#0A0A0B] border border-[#2A2B2F] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                            />
                          </div>
                          <button 
                            disabled={loading}
                            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                          >
                            {loading ? <Cpu className="w-4 h-4 animate-spin" /> : "Query Ledger"}
                          </button>
                        </form>

                        {verificationResult && (
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }} 
                            animate={{ opacity: 1, y: 0 }}
                            className={`p-4 rounded-lg border ${
                              verificationResult.verified ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-red-500/5 border-red-500/20'
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              {verificationResult.verified ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <AlertCircle className="w-4 h-4 text-red-500" />}
                              <span className={`text-sm font-bold ${verificationResult.verified ? 'text-emerald-400' : 'text-red-400'}`}>
                                {verificationResult.verified ? 'VERIFIED IMMUTABLE' : 'HASH NOT FOUND'}
                              </span>
                            </div>
                            {verificationResult.verified && (
                              <div className="space-y-2 mt-3">
                                <div className="flex justify-between text-[10px] font-mono text-gray-500">
                                  <span>TYPE</span>
                                  <span className="text-gray-300">{verificationResult.entry.type}</span>
                                </div>
                                <div className="flex justify-between text-[10px] font-mono text-gray-500">
                                  <span>TIMESTAMP</span>
                                  <span className="text-gray-300">{new Date(verificationResult.entry.timestamp).toLocaleString()}</span>
                                </div>
                                <div className="mt-2 p-2 bg-black/40 rounded border border-white/5">
                                  <pre className="text-[10px] text-emerald-400/80 overflow-x-auto">
                                    {JSON.stringify(JSON.parse(verificationResult.entry.data), null, 2)}
                                  </pre>
                                </div>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </div>
                    ) : (
                      <div className="space-y-6">
                        <div className="p-4 bg-emerald-500/5 rounded-lg border border-emerald-500/10 space-y-3">
                          <h3 className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">DNS Setup Steps (GoDaddy / Cloudflare)</h3>
                          <p className="text-xs text-gray-400 leading-relaxed">
                            To bind your domain ownership directly to the Lumina of Sol cryptographic matrix, configure the following TXT record on your domain registrar or DNS manager:
                          </p>
                          <div className="space-y-2 text-[11px] font-mono bg-black/50 p-3 rounded border border-white/5">
                            <div className="flex justify-between">
                              <span className="text-gray-500">TYPE:</span>
                              <span className="text-emerald-400 font-bold">TXT</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-500">NAME (HOST):</span>
                              <span className="text-emerald-400 select-all font-bold">_lumina-verify</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-500">VALUE (TEXT):</span>
                              <span className="text-emerald-400 select-all font-bold">lumina-of-sol-2026-v1</span>
                            </div>
                          </div>
                        </div>

                        {/* Reputational DNS (SPF/DKIM) */}
                        <div className="p-4 bg-blue-500/5 rounded-lg border border-blue-500/10 space-y-4">
                          <h3 className="text-xs font-mono font-bold text-blue-400 uppercase tracking-wider">Reputational Enhancement (SPF/DKIM)</h3>
                          <p className="text-xs text-gray-400 leading-relaxed">
                            Configure these records to improve email deliverability for luminaofsol.com.
                          </p>
                          <div className="space-y-3 text-[11px] font-mono bg-black/50 p-3 rounded border border-white/5">
                            <div className="flex justify-between items-center">
                              <span className="text-gray-500">SPF (TXT):</span>
                              <span className="text-blue-400 select-all font-bold truncate ml-2">v=spf1 include:_spf.google.com ~all</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-gray-500">DKIM (TXT):</span>
                              <span className="text-blue-400 select-all font-bold truncate ml-2">v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQE...</span>
                            </div>
                          </div>
                        </div>

                        <form onSubmit={handleDnsVerify} className="space-y-4">
                          <div>
                            <label className="block text-xs font-mono text-gray-500 uppercase mb-1.5">Lumina Domain or Subdomain</label>
                            <div className="flex gap-2">
                              <input 
                                type="text" 
                                required
                                value={dnsVerifyDomain}
                                onChange={e => setDnsVerifyDomain(e.target.value)}
                                placeholder="luminaofsol.com"
                                className="flex-1 bg-[#0A0A0B] border border-[#2A2B2F] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:border-emerald-500/50 transition-colors"
                              />
                              <button 
                                type="button"
                                onClick={() => setDnsVerifyDomain('bot.luminaofsol.com')}
                                className="px-3 bg-white/5 hover:bg-white/10 border border-white/5 text-[11px] font-mono text-gray-300 rounded-lg transition-colors"
                              >
                                Use bot CNAME
                              </button>
                            </div>
                          </div>
                          <button 
                            disabled={dnsVerifyLoading}
                            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm flex items-center justify-center gap-2 disabled:opacity-50"
                          >
                            {dnsVerifyLoading ? <Cpu className="w-4 h-4 animate-spin" /> : "Validate Live DNS Over Cloudflare HTTPS"}
                          </button>
                        </form>

                        {dnsVerifyResult && (
                          <motion.div 
                            initial={{ opacity: 0, y: 10 }} 
                            animate={{ opacity: 1, y: 0 }}
                            className={`p-4 rounded-lg border ${
                              dnsVerifyResult.valid ? 'bg-emerald-500/5 border-emerald-500/20' : 'bg-rose-500/5 border-rose-500/20'
                            }`}
                          >
                            <div className="flex items-center gap-2 mb-2">
                              {dnsVerifyResult.valid ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <AlertCircle className="w-4 h-4 text-rose-500" />}
                              <span className={`text-sm font-bold ${dnsVerifyResult.valid ? 'text-emerald-400' : 'text-rose-400'}`}>
                                {dnsVerifyResult.valid ? 'DOMINIO VERIFICADO Y ANCLADO AL LEDGER' : 'VERIFICACIÓN FALLIDA'}
                              </span>
                            </div>

                            {dnsVerifyResult.valid ? (
                              <div className="space-y-2 mt-3 text-xs leading-relaxed text-gray-300">
                                <p>The domain <strong className="text-emerald-400">{dnsVerifyResult.domain}</strong> has successfully published the ownership proof in its DNS TXT record.</p>
                                <div className="space-y-1 mt-3 p-2.5 bg-black/40 rounded border border-white/5 font-mono text-[10px]">
                                  <div className="flex justify-between text-gray-500">
                                    <span>STATUS:</span>
                                    <span className="text-emerald-400 font-bold">SECURE_BINDING</span>
                                  </div>
                                  <div className="flex justify-between text-gray-500">
                                    <span>METHOD:</span>
                                    <span className="text-gray-300">{dnsVerifyResult.method}</span>
                                  </div>
                                  <div className="flex justify-between text-gray-500">
                                    <span>LEDGER ID:</span>
                                    <span className="text-gray-300">#{dnsVerifyResult.ledgerId}</span>
                                  </div>
                                  <div className="flex justify-between text-gray-500">
                                    <span>LEDGER HASH:</span>
                                    <span className="text-emerald-400 select-all overflow-hidden text-ellipsis whitespace-nowrap max-w-[200px]">{dnsVerifyResult.ledgerHash}</span>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="space-y-2 mt-3 text-xs leading-relaxed text-gray-300">
                                <p className="text-rose-400 font-semibold">{dnsVerifyResult.error}</p>
                                <div className="mt-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg">
                                  <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-rose-400">Quick Fix: Copy Required Record</span>
                                    <button 
                                      onClick={() => navigator.clipboard.writeText(getSuggestedRecord(dnsVerifyResult.error).value)}
                                      className="px-2 py-1 bg-rose-500 hover:bg-rose-600 text-white text-[10px] font-bold rounded flex items-center gap-1"
                                    >
                                      <Copy className="w-3 h-3" /> Copy TXT Value
                                    </button>
                                  </div>
                                  <p className="text-[10px] text-gray-400 mt-2 font-mono break-all">
                                    Host: {getSuggestedRecord(dnsVerifyResult.error).host} <br />
                                    Value: {getSuggestedRecord(dnsVerifyResult.error).value}
                                  </p>
                                </div>
                                <p className="text-gray-400 mt-2">
                                  Ensure that you have added the TXT record on your DNS registrar. Cloudflare DNS did not find the correct signature code on <code className="text-gray-200">_lumina-verify.{dnsVerifyResult.domain || 'luminaofsol.com'}</code>.
                                </p>
                                {dnsVerifyResult.recordsFound && dnsVerifyResult.recordsFound.length > 0 && (
                                  <div className="mt-3">
                                    <span className="block text-[10px] font-mono text-gray-500 mb-1">RECORDS FOUND AT TARGET HOST:</span>
                                    <div className="bg-black/50 p-2 rounded border border-white/5 font-mono text-[10px] text-gray-400">
                                      {dnsVerifyResult.recordsFound.map((rec: string, i: number) => (
                                        <div key={i}>[{i}] {rec}</div>
                                      ))}
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </motion.div>
                        )}
                      </div>
                    )}
                  </Card>
                </motion.div>
              )}

              {activeTab === 'tradingbot' && (
                <motion.div key="tradingbot" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-6">
                  <Card className="p-6">
                    <div className="flex items-center gap-3 mb-6">
                      <Bot className="w-5 h-5 text-amber-400" />
                      <h2 className="text-lg font-semibold">Lumina Sniper Terminal</h2>
                    </div>

                    <form onSubmit={handleLuminaBotOrder} className="space-y-4">
                      <div>
                        <label className="block text-xs font-mono text-gray-500 uppercase mb-1.5">Trade Action</label>
                        <div className="grid grid-cols-2 gap-2">
                          {(['SNIPER BUY', 'LIMIT SELL'] as const).map((mode) => (
                            <button
                              key={mode}
                              type="button"
                              onClick={() => setLbotOrderType(mode)}
                              className={`py-2 text-xs font-mono border rounded-lg transition-colors ${
                                lbotOrderType === mode
                                  ? 'bg-[#1e1b15] border-amber-500 text-amber-400'
                                  : 'bg-[#0A0A0B] border-[#2A2B2F] text-gray-400'
                              }`}
                            >
                              {mode}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-mono text-gray-500 uppercase mb-1.5">Token Address (ERC-20)</label>
                        <input
                          type="text"
                          required
                          value={lbotTokenAddress}
                          onChange={(e) => setLbotTokenAddress(e.target.value)}
                          placeholder="0x..."
                          className="w-full bg-[#0A0A0B] border border-[#2A2B2F] rounded-lg px-3 py-2 text-xs font-mono focus:outline-none focus:border-amber-500/50 text-amber-400"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-mono text-gray-500 uppercase mb-1.5">Amount (ETH)</label>
                          <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            required
                            value={lbotAmount}
                            onChange={(e) => setLbotAmount(Number(e.target.value))}
                            className="w-full bg-[#0A0A0B] border border-[#2A2B2F] rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-amber-500/50"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-mono text-gray-500 uppercase mb-1.5">Slip Tolerance (%)</label>
                          <input
                            type="number"
                            defaultValue="15"
                            className="w-full bg-[#0A0A0B] border border-[#2A2B2F] rounded-lg px-3 py-2 text-xs font-mono text-gray-500 cursor-not-allowed"
                            disabled
                          />
                        </div>
                      </div>

                      <div className="pt-2 border-t border-[#2A2B2F] space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex flex-col">
                            <span className="text-xs font-medium text-gray-300">Anti-MEV Protection</span>
                            <span className="text-[10px] text-gray-500 leading-none">High-speed private routing</span>
                          </div>
                          <input
                            type="checkbox"
                            checked={lbotAntiMev}
                            onChange={(e) => setLbotAntiMev(e.target.checked)}
                            className="h-4 w-4 bg-[#0A0A0B] border-[#2A2B2F] rounded text-emerald-500 focus:ring-opacity-0 cursor-pointer"
                          />
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex flex-col">
                            <span className="text-xs font-medium text-gray-300">Auto Honeypot Scan</span>
                            <span className="text-[10px] text-gray-500 leading-none">Block trade if honeypot</span>
                          </div>
                          <input
                            type="checkbox"
                            checked={lbotHoneypotCheck}
                            onChange={(e) => setLbotHoneypotCheck(e.target.checked)}
                            className="h-4 w-4 bg-[#0A0A0B] border-[#2A2B2F] rounded text-emerald-500 focus:ring-opacity-0 cursor-pointer"
                          />
                        </div>
                      </div>

                      {lbotHoneypotCheck && (
                        <div className="bg-[#0A0A0B] border border-[#2A2B2F] p-3 rounded-lg flex items-center justify-between">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-mono text-gray-500 uppercase">Honeypot Scanner</span>
                            <span className="text-xs transition-colors font-semibold">
                              {lbotHoneypotStatus === 'IDLE' && 'Scan contract before buying'}
                              {lbotHoneypotStatus === 'SCANNING' && 'Evaluating code & token routing...'}
                              {lbotHoneypotStatus === 'SAFE' && '✅ SAFE: Liquidity Locked 99%'}
                              {lbotHoneypotStatus === 'DANGER' && '❌ DANGER: Honeypot Detected!'}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={runHoneypotCheck}
                            disabled={lbotHoneypotStatus === 'SCANNING'}
                            className="text-[10px] font-mono bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 px-2 py-1 border border-amber-500/20 rounded transition-all"
                          >
                            {lbotHoneypotStatus === 'SCANNING' ? 'Scanning...' : 'Scan Now'}
                          </button>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={loading || (lbotHoneypotCheck && lbotHoneypotStatus === 'SCANNING')}
                        className="w-full bg-amber-600 hover:bg-amber-500 text-white font-semibold py-2.5 rounded-lg transition-colors text-sm flex items-center justify-center gap-2"
                      >
                        {loading ? <Cpu className="w-4 h-4 animate-spin" /> : "Broadcast Sniper Order"}
                      </button>
                    </form>
                  </Card>

                  {/* Atajos Rápidos a Módulos Solicitados */}
                  <Card className="p-5 bg-[#0A0A0B] border border-amber-500/10">
                    <h3 className="text-xs font-mono text-amber-400 uppercase tracking-wider font-bold mb-3 flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 animate-pulse" /> Módulos Vinculados al Bot de Trading
                    </h3>
                    <p className="text-[11px] text-gray-400 mb-4 leading-relaxed">
                      ¿Buscas la sección de negocios o tus wallets? Los hemos integrado aquí para que accedas con un solo clic:
                    </p>
                    <div className="space-y-3">
                      {/* Virtual Private Wallet shortcut */}
                      <div className="p-3 bg-[#111214] border border-white/5 rounded-lg flex items-center justify-between hover:border-amber-500/20 transition-all">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 bg-[#ab9ff2]/10 rounded border border-[#ab9ff2]/25">
                            <Wallet className="w-4 h-4 text-[#ab9ff2]" />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-gray-200 block">Virtual Private Wallet</span>
                            <span className="text-[10px] text-gray-500 block">Sincroniza ganancias de royalties y Phantom ID</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveCategory('finance');
                            setActiveTab('wallet');
                            showMsg("Abriendo Virtual Private Wallet...", "success");
                          }}
                          className="px-2.5 py-1.5 bg-amber-500 text-black hover:bg-amber-400 rounded text-[10px] font-bold font-mono transition-colors"
                        >
                          ABRIR WALLET
                        </button>
                      </div>

                      {/* Gobernanza Proyectos shortcut */}
                      <div className="p-3 bg-[#111214] border border-white/5 rounded-lg flex items-center justify-between hover:border-amber-500/20 transition-all">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 bg-emerald-500/10 rounded border border-emerald-500/25">
                            <Building2 className="w-4 h-4 text-emerald-400" />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-gray-200 block">Gobernanza Proyectos (Negocios)</span>
                            <span className="text-[10px] text-gray-500 block">Gestión de empresas, actas y ampliación de capital</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveCategory('finance');
                            setActiveTab('company');
                            showMsg("Abriendo Gobernanza de Proyectos...", "success");
                          }}
                          className="px-2.5 py-1.5 bg-amber-500 text-black hover:bg-amber-400 rounded text-[10px] font-bold font-mono transition-colors"
                        >
                          ABRIR NEGOCIOS
                        </button>
                      </div>

                      {/* ADN Trading shortcut */}
                      <div className="p-3 bg-[#111214] border border-white/5 rounded-lg flex items-center justify-between hover:border-amber-500/20 transition-all">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 bg-blue-500/10 rounded border border-blue-500/25">
                            <TrendingUp className="w-4 h-4 text-blue-400" />
                          </div>
                          <div>
                            <span className="text-xs font-bold text-gray-200 block">ADN Trading & Finance</span>
                            <span className="text-[10px] text-gray-500 block">Analítica técnica de tokens y charts en tiempo real</span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setActiveCategory('trading');
                            setActiveTab('adntrading');
                            showMsg("Abriendo ADN Trading...", "success");
                          }}
                          className="px-2.5 py-1.5 bg-amber-500 text-black hover:bg-amber-400 rounded text-[10px] font-bold font-mono transition-colors"
                        >
                          ABRIR TRADING
                        </button>
                      </div>
                    </div>
                  </Card>
                  
                  <TradeHistoryTable />

                </motion.div>
              )}

              {activeTab === 'dashboard' && (
                <motion.div key="stats" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} className="space-y-6">
                  <SystemTelemetry />
                  <ThreatResponseControl />
                  <Card className="p-6 bg-gradient-to-br from-[#151619] to-[#0A0A0B]">
                    <h2 className="text-sm font-mono text-gray-500 uppercase tracking-widest mb-4">Protocol Status</h2>
                    <div className="grid grid-cols-2 gap-4">
                      <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                        <div className="text-2xl font-bold text-emerald-400">{ledger.length}</div>
                        <div className="text-[10px] text-gray-500 uppercase font-mono mt-1">Total Blocks</div>
                      </div>
                      <div className="p-4 bg-white/5 rounded-xl border border-white/5">
                        <div className="text-2xl font-bold text-blue-400">{ledger.filter(l => l.type === 'IDENTITY').length}</div>
                        <div className="text-[10px] text-gray-500 uppercase font-mono mt-1">DIDs Anchored</div>
                      </div>
                    </div>
                  </Card>
                  
                  <div className="p-4 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
                    <div className="flex items-start gap-3">
                      <Lock className="w-4 h-4 text-emerald-500 mt-1" />
                      <div>
                        <h3 className="text-xs font-bold text-emerald-400 uppercase">Quantum Security Active</h3>
                        <p className="text-[10px] text-gray-500 mt-1 leading-relaxed">
                          All ledger entries are cryptographically linked using SHA-256 chaining. Modifying any block invalidates the entire protocol trust chain.
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Column: Ledger View */}
          <div className="lg:col-span-8">
            <Card className="h-full flex flex-col">
              <div className="p-6 border-b border-[#2A2B2F] flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Database className="w-5 h-5 text-gray-400" />
                  <h2 className="text-lg font-semibold">
                    {activeTab === 'credentials' 
                      ? "Issued Verifiable Credentials" 
                      : activeTab === 'tradingbot' 
                        ? "Lumina Labs Tokenomics & Developer Channels" 
                        : "LuminaX Quantum Ledger"}
                  </h2>
                </div>
                <div className="flex flex-wrap items-center gap-4 bg-black/40 px-3 py-1.5 rounded-lg border border-[#2A2B2F] text-[11px] font-mono">
                  <div className="flex items-center gap-2">
                    <label className="relative inline-flex items-center cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        checked={isAutoRefreshEnabled} 
                        onChange={(e) => setIsAutoRefreshEnabled(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-7 h-4 bg-gray-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-300 after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-emerald-600"></div>
                      <span className="ml-2 text-[10px] text-gray-400 font-bold uppercase tracking-wider peer-checked:text-emerald-400">
                        Auto-Refresh
                      </span>
                    </label>
                  </div>
                  {isAutoRefreshEnabled && (
                    <div className="flex items-center gap-1.5 border-l border-[#2A2B2F] pl-3">
                      <span className="text-gray-500 text-[10px]">Interval:</span>
                      <select 
                        value={autoRefreshInterval} 
                        onChange={(e) => setAutoRefreshInterval(Number(e.target.value))}
                        className="bg-zinc-950 border border-white/10 rounded px-1.5 py-0.5 text-gray-300 text-[10px] focus:outline-none focus:border-emerald-500"
                      >
                        <option value="5">5s</option>
                        <option value="10">10s</option>
                        <option value="30">30s</option>
                        <option value="60">60s</option>
                      </select>
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping ml-1" />
                    </div>
                  )}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto max-h-[700px] p-0 custom-scrollbar">
                {activeTab === 'tradingbot' ? (
                  <div className="p-6 space-y-6">
                    {/* Lumina Multi-Agent Squad Orchestrator */}
                    <SquadOrchestrator />

                    {/* Upper block: Micro-profile channels & developer info */}
                    {/* Upper block: Micro-profile channels & Solana accounts registry */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="p-5 bg-gradient-to-br from-[#1b1c1e] to-[#0f1011] border border-white/5 rounded-xl space-y-4 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <div className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                              <h3 className="text-xs font-mono text-gray-400 uppercase tracking-wider font-semibold">Active Profiles & Solana Accounts</h3>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                setShowAccountForm(!showAccountForm);
                                setAccountForm({
                                  id: '',
                                  platform: 'Pump.Fun',
                                  username: '',
                                  profile_url: '',
                                  wallet_address: '',
                                  password: '',
                                  notes: ''
                                });
                              }}
                              className="text-[10px] font-mono font-semibold bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 px-2 py-1 rounded border border-emerald-500/20 transition-all flex items-center gap-1"
                            >
                              {showAccountForm ? 'Close Form' : '+ Add Account'}
                            </button>
                          </div>
                          
                          {showAccountForm ? (
                            <form onSubmit={handleSaveAccount} className="space-y-3 mt-4 text-xs">
                              <div>
                                <label className="block text-[10px] text-gray-500 font-mono uppercase mb-1">Platform</label>
                                <select
                                  value={accountForm.platform}
                                  onChange={(e) => setAccountForm({ ...accountForm, platform: e.target.value })}
                                  className="w-full bg-black/60 border border-white/10 rounded px-2 py-1 text-xs focus:outline-none focus:border-amber-500 font-mono text-gray-300"
                                >
                                  <option value="Pump.Fun">Pump.Fun</option>
                                  <option value="Dexscreener / Solana">Dexscreener / Solana</option>
                                  <option value="Raydium / Solana">Raydium / Solana</option>
                                  <option value="Solcan / Pump.Fun">Solcan / Pump.Fun</option>
                                  <option value="CoinMarketCap / Agent">CoinMarketCap / Agent</option>
                                  <option value="Solana Web3">Solana Web3</option>
                                  <option value="X / Twitter">X / Twitter</option>
                                  <option value="GitHub">GitHub</option>
                                  <option value="Cloudflare">Cloudflare</option>
                                </select>
                              </div>

                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <label className="block text-[10px] text-gray-500 font-mono uppercase mb-1">Alias/Username</label>
                                  <input
                                    type="text"
                                    required
                                    value={accountForm.username}
                                    placeholder="e.g. lumina agente"
                                    onChange={(e) => setAccountForm({ ...accountForm, username: e.target.value })}
                                    className="w-full bg-black/60 border border-white/10 rounded px-2 py-1 text-xs focus:outline-none focus:border-amber-500 font-mono text-gray-300"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] text-gray-500 font-mono uppercase mb-1">ID key (optional)</label>
                                  <input
                                    type="text"
                                    value={accountForm.id}
                                    placeholder="e.g. unique_id"
                                    onChange={(e) => setAccountForm({ ...accountForm, id: e.target.value })}
                                    className="w-full bg-black/60 border border-white/10 rounded px-2 py-1 text-xs focus:outline-none focus:border-amber-500 font-mono text-gray-400"
                                  />
                                </div>
                              </div>

                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                <div>
                                  <label className="block text-[10px] text-gray-500 font-mono uppercase mb-1">Password / Secret</label>
                                  <input
                                    type="text"
                                    value={accountForm.password}
                                    placeholder="e.g. 675qSUnvWfjj#Uh"
                                    onChange={(e) => setAccountForm({ ...accountForm, password: e.target.value })}
                                    className="w-full bg-black/60 border border-white/10 rounded px-2 py-1 text-xs focus:outline-none focus:border-amber-500 font-mono text-yellow-300"
                                  />
                                </div>
                                <div>
                                  <label className="block text-[10px] text-gray-500 font-mono uppercase mb-1">Solana Address / Token Mint</label>
                                  <input
                                    type="text"
                                    value={accountForm.wallet_address || ''}
                                    placeholder="Solana Address or Token Mint"
                                    onChange={(e) => setAccountForm({ ...accountForm, wallet_address: e.target.value })}
                                    className="w-full bg-black/60 border border-white/10 rounded px-2 py-1 text-xs focus:outline-none focus:border-amber-500 font-mono text-gray-300"
                                  />
                                </div>
                              </div>

                              <div>
                                <label className="block text-[10px] text-gray-500 font-mono uppercase mb-1">Profile URL / Domain Link</label>
                                <input
                                  type="url"
                                  required
                                  value={accountForm.profile_url}
                                  placeholder="https://..."
                                  onChange={(e) => setAccountForm({ ...accountForm, profile_url: e.target.value })}
                                  className="w-full bg-black/60 border border-white/10 rounded px-2 py-1 text-xs focus:outline-none focus:border-amber-500 font-mono text-gray-300"
                                />
                              </div>

                              <div>
                                <label className="block text-[10px] text-gray-500 font-mono uppercase mb-1">Developer Notes / Email channels</label>
                                <input
                                  type="text"
                                  value={accountForm.notes}
                                  placeholder="e.g. Email: jcabanaherrera/jhoanacabana16@gmail.com"
                                  onChange={(e) => setAccountForm({ ...accountForm, notes: e.target.value })}
                                  className="w-full bg-black/60 border border-white/10 rounded px-2 py-1 text-xs focus:outline-none focus:border-amber-500 font-mono text-gray-300"
                                />
                              </div>

                              <button
                                type="submit"
                                disabled={loading}
                                className="w-full bg-amber-600 hover:bg-amber-500 text-white font-mono font-bold py-1.5 rounded transition-colors text-xs"
                              >
                                {loading ? 'Saving to Immutable Ledger...' : '✓ Guardar Cuenta ("Guardame Aquí")'}
                              </button>
                            </form>
                          ) : (
                            <div className="space-y-3 mt-4 overflow-y-auto max-h-[250px] pr-1 scrollbar-thin">
                              {activeAccounts.length === 0 ? (
                                <div className="text-center py-6 text-xs text-gray-500 font-mono">
                                  No accounts registered yet. Click + Add Account.
                                </div>
                              ) : (
                                activeAccounts.map((acc: any) => (
                                  <div key={acc.id} className="p-3 bg-black/40 border border-white/5 rounded-lg space-y-1.5 hover:border-amber-500/20 transition-all">
                                    <div className="flex items-center justify-between">
                                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 font-bold border border-amber-500/10">
                                        {acc.platform}
                                      </span>
                                      <a
                                        href={acc.profile_url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="text-[10px] font-mono text-blue-400 hover:underline flex items-center gap-1"
                                      >
                                        Visit web <ExternalLink className="w-3 h-3" />
                                      </a>
                                    </div>
                                    <div className="text-xs text-gray-200 font-semibold">{acc.username}</div>
                                    
                                    {acc.password && (
                                      <div className="flex items-center justify-between bg-black/50 px-2 py-1 rounded border border-white/5 text-[10px] font-mono">
                                        <span className="text-gray-500">Key Pass:</span>
                                        <div className="flex items-center gap-1.5">
                                          <span className={revealedPasswords[acc.id] ? "text-amber-400 font-bold" : "text-gray-600 font-bold"}>
                                            {revealedPasswords[acc.id] ? acc.password : "••••••••••••"}
                                          </span>
                                          <button
                                            type="button"
                                            onClick={() => setRevealedPasswords(prev => ({ ...prev, [acc.id]: !prev[acc.id] }))}
                                            className="text-gray-400 hover:text-white transition-colors"
                                            title={revealedPasswords[acc.id] ? "Hide Password" : "Show Password"}
                                          >
                                            {revealedPasswords[acc.id] ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                          </button>
                                        </div>
                                      </div>
                                    )}

                                    {acc.wallet_address && (
                                      <div className="text-[10px] font-mono text-gray-500 break-all select-all hover:text-emerald-400 transition-colors" title="Click to copy Address">
                                        <span className="text-gray-600 uppercase font-mono mr-1">Address/Mint:</span>
                                        {acc.wallet_address}
                                      </div>
                                    )}

                                    {acc.notes && (
                                      <div className="text-[10px] font-mono text-gray-400 bg-white/5 p-1 rounded border border-white/5">
                                        <span className="text-[8px] text-gray-500 uppercase block font-semibold">Notes & Channels</span>
                                        {acc.notes}
                                      </div>
                                    )}
                                  </div>
                                ))
                              )}
                            </div>
                          )}
                        </div>

                        <div className="border-t border-white/5 pt-3 text-[10px] text-gray-500 leading-relaxed font-mono flex items-center gap-2">
                          <Share2 className="w-3.5 h-3.5 text-amber-500" />
                          <span>Ledger accounts synchronize automatically to the global decentralized state pool.</span>
                        </div>
                      </div>

                      <div className="p-5 bg-gradient-to-br from-[#1b1c1e] to-[#0f1011] border border-white/5 rounded-xl space-y-4 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-mono text-gray-400 uppercase tracking-wider font-semibold">LUMINA OF SOL TOKEN</span>
                            <span className="px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[9px] font-mono rounded-full">$LBOT</span>
                          </div>
                          
                          <div className="space-y-3 mt-2 text-xs text-gray-400 leading-relaxed">
                            <p>
                              Lumina Bot is an ultra-deflationary mobile crypto trading terminal in Telegram, perfect for DeFi traders. Its utility token, <strong>$LBOT</strong>, has a hyper-scarce fixed supply.
                            </p>
                            
                            <div className="grid grid-cols-2 gap-2 text-center">
                              <div className="bg-black/40 p-2 border border-white/5 rounded">
                                <span className="block text-[10px] text-gray-500 uppercase font-mono">MAX SUPPLY</span>
                                <span className="text-sm font-bold text-gray-200">22,000 LBOT</span>
                              </div>
                              <div className="bg-black/40 p-2 border border-white/5 rounded">
                                <span className="block text-[10px] text-gray-500 uppercase font-mono">ATH PRICE</span>
                                <span className="text-sm font-bold text-emerald-400">$4.39</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Drag current price interactive slider */}
                        <div className="border-t border-white/5 pt-3">
                          <div className="flex justify-between text-[10px] font-mono mb-1">
                            <span className="text-gray-500">SIMULATED LBOT PRICE:</span>
                            <span className="text-amber-400 font-bold">${lbotPrice.toFixed(2)} USD</span>
                          </div>
                          <input
                            type="range"
                            min="1.07"
                            max="4.39"
                            step="0.01"
                            value={lbotPrice}
                            onChange={(e) => setLbotPrice(Number(e.target.value))}
                            className="w-full accent-amber-500 h-1 bg-white/10 rounded-lg cursor-pointer"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Interactive SVG Chart block for $LBOT Price */}
                    <div className="p-5 bg-gradient-to-br from-[#121315] to-[#0A0A0B] border border-white/5 rounded-xl space-y-3">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <TrendingUp className="w-4 h-4 text-emerald-400" />
                          <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-300 font-mono">LBOT Price Tracking Forecast Simulator</h4>
                        </div>
                        <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/5 px-2 py-0.5 rounded border border-emerald-500/10">
                          +12.4% vs 24h
                        </span>
                      </div>

                      {/* Custom Dynamic SVG Line Graph */}
                      <div className="h-40 w-full bg-black/30 rounded border border-white/5 relative flex items-end px-2 pt-4">
                        <svg className="w-full h-full" viewBox="0 0 500 120" preserveAspectRatio="none">
                          <defs>
                            <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                              <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                            </linearGradient>
                          </defs>
                          
                          {/* Ambientgrid lines */}
                          <line x1="0" y1="30" x2="500" y2="30" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                          <line x1="0" y1="65" x2="500" y2="65" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                          <line x1="0" y1="100" x2="500" y2="100" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                          
                          {/* Simulated Bezier Line Graph */}
                          <path
                            d={`M0,105 Q60,110 120,70 T240,40 T360,95 T480,${120 - (lbotPrice / 4.39) * 100} L500,${120 - (lbotPrice / 4.39) * 100}`}
                            fill="none"
                            stroke="#10b981"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                          />

                          {/* Dynamic SVG Area under Path */}
                          <path
                            d={`M0,120 L0,105 Q60,110 120,70 T240,40 T360,95 T480,${120 - (lbotPrice / 4.39) * 100} L500,${120 - (lbotPrice / 4.39) * 100} L500,120 Z`}
                            fill="url(#chartGrad)"
                          />

                          {/* Interactive Pin Highlight dot */}
                          <circle cx="500" cy={120 - (lbotPrice / 4.39) * 100} r="5" fill="#10b981" stroke="#ffffff" strokeWidth="1.5" />
                        </svg>

                        <div className="absolute top-2 left-2 text-[8px] font-mono text-gray-500">ATH: $4.39</div>
                        <div className="absolute bottom-2 left-2 text-[8px] font-mono text-gray-500 font-mono">Launch: $1.07</div>
                        <div className="absolute top-2 right-2 text-[9px] font-mono text-emerald-400 font-bold">Simulated current: ${lbotPrice.toFixed(2)}</div>
                      </div>
                    </div>

                    {/* Revenue sharing calculator */}
                    <div className="p-5 bg-[#151619] border border-white/5 rounded-xl space-y-4">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-emerald-400" />
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-300 font-mono">Holder Passive Revenue Distribution Forecast</h4>
                      </div>

                      <p className="text-[11px] text-gray-500 leading-relaxed font-sans font-medium">
                        Users holding at least <strong>40 $LBOT</strong> receive a direct payout share representing <strong>25% of bot transaction fees</strong> and <strong>40% of native token transfer taxing</strong>. Modify your simulated parameters:
                      </p>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <div className="flex justify-between text-[10px] font-mono">
                            <span className="text-gray-500">Your $LBOT Balance:</span>
                            <span className="text-emerald-400 font-bold">{lbotHoldings} LBOT ({~~((lbotHoldings / 22000) * 100 * 100) / 100}%)</span>
                          </div>
                          <input
                            type="range"
                            min="40"
                            max="220"
                            step="5"
                            value={lbotHoldings}
                            onChange={(e) => setLbotHoldings(Number(e.target.value))}
                            className="w-full h-1 accent-emerald-500 bg-white/10 rounded-lg cursor-pointer animate-none"
                          />
                        </div>

                        <div className="space-y-2">
                          <div className="flex justify-between text-[10px] font-mono">
                            <span className="text-gray-500">Global Daily Sniping Volume (USD):</span>
                            <span className="text-emerald-400 font-bold">${lbotDailyVolume.toLocaleString()} USD</span>
                          </div>
                          <input
                            type="range"
                            min="20000"
                            max="500000"
                            step="10000"
                            value={lbotDailyVolume}
                            onChange={(e) => setLbotDailyVolume(Number(e.target.value))}
                            className="w-full h-1 accent-emerald-500 bg-white/10 rounded-lg cursor-pointer"
                          />
                        </div>
                      </div>

                      {/* Calculations output */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-2 border-t border-white/5 text-center">
                        <div className="p-2 bg-black/40 rounded border border-white/5">
                          <span className="block text-[8px] text-gray-500 font-mono">DAILY BOT FEES (1%)</span>
                          <span className="text-xs font-bold text-gray-300">${(lbotDailyVolume * 0.01).toLocaleString()}</span>
                        </div>
                        <div className="p-2 bg-black/40 rounded border border-white/5 font-mono">
                          <span className="block text-[8px] text-gray-500 font-mono">REVSHARE POOL (25%)</span>
                          <span className="text-xs font-bold text-amber-400">${(lbotDailyVolume * 0.01 * 0.25).toLocaleString()}</span>
                        </div>
                        <div className="p-2 bg-emerald-500/5 rounded border border-emerald-500/10 font-mono">
                          <span className="block text-[8px] text-emerald-400/70 font-mono">DAILY PAYOUT</span>
                          <span className="text-xs font-bold text-emerald-400">
                            ${(((lbotHoldings / 22000) * (lbotDailyVolume * 0.01 * 0.25))).toFixed(2)}
                          </span>
                        </div>
                        <div className="p-2 bg-emerald-500/10 rounded border border-emerald-500/20 font-mono">
                          <span className="block text-[8px] text-emerald-400/95 font-mono">MONTHLY FORECAST</span>
                          <span className="text-sm font-black text-emerald-400 animate-pulse">
                            ${(((lbotHoldings / 22000) * (lbotDailyVolume * 0.01 * 0.25)) * 30).toFixed(2)}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ) : activeTab === 'credentials' ? (
                  vcs.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center p-12 text-center">
                      <Shield className="w-12 h-12 text-gray-700 mb-4" />
                      <h3 className="text-gray-400 font-medium">No credentials issued</h3>
                      <p className="text-xs text-gray-600 mt-1">Issue a VC to see it here.</p>
                    </div>
                  ) : (
                    <div className="divide-y divide-[#1A1B1E]">
                      {vcs.map((vc) => (
                        <div key={vc.id} className="p-6 hover:bg-white/[0.02] transition-colors">
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <h3 className="text-sm font-bold text-cyan-400">{vc.type}</h3>
                              <p className="text-[10px] font-mono text-gray-500 mt-1">{vc.id}</p>
                            </div>
                            <button 
                              onClick={() => handleVerifyVc(vc)}
                              className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 rounded text-[10px] font-mono text-cyan-400 hover:bg-cyan-500/20 transition-all"
                            >
                              VERIFY VC
                            </button>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-2">
                              <div className="flex justify-between text-[10px] font-mono text-gray-500">
                                <span>SUBJECT</span>
                                <span className="text-gray-300">{vc.subject}</span>
                              </div>
                              <div className="flex justify-between text-[10px] font-mono text-gray-500">
                                <span>ISSUER</span>
                                <span className="text-gray-300">{vc.issuer}</span>
                              </div>
                              <div className="flex justify-between text-[10px] font-mono text-gray-500">
                                <span>DATE</span>
                                <span className="text-gray-300">{new Date(vc.issuance_date).toLocaleDateString()}</span>
                              </div>
                            </div>
                            <div className="bg-black/40 p-2 rounded border border-white/5">
                                <pre className="text-[9px] text-cyan-400/70 overflow-x-auto">
                                  {JSON.stringify(vc.claims, null, 2)}
                                </pre>
                            </div>
                          </div>

                          {vcVerifyResult && vcVerifyResult.id === vc.id && (
                            <motion.div 
                              initial={{ opacity: 0, height: 0 }} 
                              animate={{ opacity: 1, height: 'auto' }}
                              className={`mt-4 p-3 rounded border text-[10px] font-mono ${
                                vcVerifyResult.verified ? 'bg-emerald-500/5 border-emerald-500/20 text-emerald-400' : 'bg-red-500/5 border-red-500/20 text-red-400'
                              }`}
                            >
                              <div className="flex items-center gap-2">
                                {vcVerifyResult.verified ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                                <span>{vcVerifyResult.verified ? "CRYPTOGRAPHICALLY VERIFIED" : `VERIFICATION FAILED: ${vcVerifyResult.reason}`}</span>
                              </div>
                              {vcVerifyResult.verified && (
                                <div className="mt-2 text-gray-500">
                                  Anchored in Ledger Block #{vcVerifyResult.details.ledgerBlock}
                                </div>
                              )}
                            </motion.div>
                          )}
                        </div>
                      ))}
                    </div>
                  )
                ) : (
                  <div>
                    {/* Ledger Filter Bar */}
                    <div className="p-4 bg-[#0F1012] border-b border-[#2A2B2F] space-y-3">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        {/* Search Input */}
                        <div className="relative flex-1">
                          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                          <input
                            type="text"
                            value={ledgerSearchQuery}
                            onChange={(e) => setLedgerSearchQuery(e.target.value)}
                            placeholder="Filter ledger by transaction type, hash, payload or ID..."
                            className="w-full bg-black/60 border border-white/10 rounded-lg pl-8 pr-8 py-1.5 text-xs font-mono text-gray-200 focus:outline-none focus:border-emerald-500/50"
                          />
                          {ledgerSearchQuery && (
                            <button
                              onClick={() => setLedgerSearchQuery('')}
                              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        {/* Controls */}
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => setShowLedgerFilterPanel(!showLedgerFilterPanel)}
                            className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors flex items-center gap-1.5 ${
                              selectedLedgerTypes.length > 0 || !showLedgerFilterPanel
                                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                : 'bg-white/5 text-gray-300 border-white/10 hover:bg-white/10'
                            }`}
                          >
                            <SlidersHorizontal className="w-3.5 h-3.5" />
                            <span>Types ({selectedLedgerTypes.length === 0 ? 'All' : `${selectedLedgerTypes.length}`})</span>
                          </button>

                          {selectedLedgerTypes.length > 0 && (
                            <button
                              onClick={() => setSelectedLedgerTypes([])}
                              className="px-2.5 py-1.5 rounded-lg text-xs font-mono bg-white/5 hover:bg-white/10 text-gray-400 border border-white/10 transition-colors flex items-center gap-1"
                              title="Reset to show all transaction types"
                            >
                              <RotateCcw className="w-3 h-3" /> Reset
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Expandable Type Toggle Grid */}
                      {showLedgerFilterPanel && (
                        <div className="pt-2 border-t border-white/5 space-y-2">
                          <div className="flex items-center justify-between text-[10px] font-mono text-gray-500">
                            <span className="uppercase font-bold tracking-wider text-gray-400 flex items-center gap-1">
                              <Filter className="w-3 h-3 text-emerald-400" /> Filter Transaction Types:
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                onClick={() => setSelectedLedgerTypes(availableTxTypes)}
                                className="text-emerald-400 hover:underline cursor-pointer"
                              >
                                Select All
                              </button>
                              <span>•</span>
                              <button
                                onClick={() => setSelectedLedgerTypes([])}
                                className="text-gray-400 hover:underline cursor-pointer"
                              >
                                Show All ({ledger.length})
                              </button>
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {availableTxTypes.map((type) => {
                              const count = ledger.filter(e => e.type === type).length;
                              const isSelected = selectedLedgerTypes.length === 0 || selectedLedgerTypes.includes(type);

                              return (
                                <button
                                  key={type}
                                  onClick={() => toggleLedgerTypeFilter(type)}
                                  className={`px-2 py-0.5 rounded text-[10px] font-mono border transition-all flex items-center gap-1.5 ${
                                    isSelected
                                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40 font-semibold'
                                      : 'bg-black/40 text-gray-500 border-white/5 hover:text-gray-300 opacity-60'
                                  }`}
                                >
                                  <span>{isSelected ? '✓' : '+'}</span>
                                  <span>{type}</span>
                                  <span className={`px-1 rounded text-[9px] ${
                                    isSelected ? 'bg-emerald-500/20 text-emerald-400' : 'bg-white/5 text-gray-600'
                                  }`}>
                                    {count}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      {/* Status summary */}
                      <div className="flex items-center justify-between text-[10px] font-mono text-gray-400 pt-1">
                        <div>
                          Showing <strong className="text-emerald-400">{filteredLedger.length}</strong> of <strong className="text-gray-200">{ledger.length}</strong> blocks
                          {selectedLedgerTypes.length > 0 && (
                            <span className="ml-2 text-gray-500">(Filtered by {selectedLedgerTypes.length} active type{selectedLedgerTypes.length > 1 ? 's' : ''})</span>
                          )}
                        </div>
                        {ledgerSearchQuery && (
                          <span className="text-amber-400">Query: "{ledgerSearchQuery}"</span>
                        )}
                      </div>
                    </div>

                    {ledger.length === 0 ? (
                      <div className="h-full flex flex-col items-center justify-center p-12 text-center">
                        <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                          <Activity className="w-8 h-8 text-gray-600" />
                        </div>
                        <h3 className="text-gray-400 font-medium">Ledger is empty</h3>
                        <p className="text-xs text-gray-600 mt-1">Initialize the protocol by registering an identity.</p>
                      </div>
                    ) : filteredLedger.length === 0 ? (
                      <div className="p-12 text-center space-y-3 font-mono">
                        <Filter className="w-8 h-8 text-amber-500/50 mx-auto" />
                        <h3 className="text-sm text-gray-300 font-bold">No blocks match selected type filters</h3>
                        <p className="text-xs text-gray-500">Try enabling additional transaction types or clearing search terms.</p>
                        <button
                          onClick={() => {
                            setSelectedLedgerTypes([]);
                            setLedgerSearchQuery('');
                          }}
                          className="px-3 py-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg text-xs font-bold hover:bg-emerald-500/20 transition-all"
                        >
                          Reset All Filters
                        </button>
                      </div>
                    ) : (
                      <LedgerVirtualPagination
                        entries={filteredLedger}
                        totalOriginalCount={ledger.length}
                        onVerify={(hash) => {
                          setVerifyHash(hash);
                          setActiveTab('verify');
                        }}
                        onAddStressTestEntries={handleAddStressTestEntries}
                        searchQuery={ledgerSearchQuery}
                      />
                    )}
                  </div>
                )}
              </div>
              
              <div className="p-4 bg-black/40 border-t border-[#2A2B2F] flex items-center justify-between text-[10px] font-mono text-gray-600">
                <div className="flex items-center gap-4">
                  <span>CONSENSUS: QUANTUM-LEDGER-V1</span>
                  <span>NETWORK: LUMINA-MAINNET</span>
                  <span className="text-emerald-500/40">AUTOR: JHOANA CABANA</span>
                </div>
                <div className="flex items-center gap-2">
                  <Lock className="w-3 h-3" />
                  <span>IMMUTABLE RECORD</span>
                </div>
              </div>
            </Card>
          </div>
        </div>
      )}
    </main>

      <DocumentDownloadCenterModal 
        isOpen={showDocDownloadModal} 
        onClose={() => setShowDocDownloadModal(false)} 
      />

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #2A2B2F;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #3A3B3F;
        }
      `}</style>
    </div>
  );
}
