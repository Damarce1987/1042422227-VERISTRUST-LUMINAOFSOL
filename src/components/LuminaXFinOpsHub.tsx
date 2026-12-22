import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  CreditCard, 
  ArrowRightLeft, 
  ShieldCheck, 
  Database, 
  Activity, 
  Globe, 
  Zap, 
  Lock, 
  RefreshCw, 
  Building2, 
  Coins, 
  Fingerprint,
  BarChart3,
  ExternalLink,
  ChevronRight,
  Clock,
  Layers,
  Cpu,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Download,
  Settings,
  Sliders,
  DollarSign,
  Send,
  Radio,
  Check,
  Shield,
  Eye,
  TrendingUp,
  FileCheck,
  Building,
  Filter,
  Play,
  Pause,
  RotateCcw,
  XCircle,
  Sparkles,
  Workflow,
  ShieldAlert,
  Hash,
  Share2,
  Key,
  Wallet,
  Users
} from 'lucide-react';
import { downloadInvoicePDF, downloadCSV, InvoiceData } from '../lib/documentExportHub';
import { LuminaMtlsManager } from './LuminaMtlsManager';
import { FinOpsPersonalErp, FinOpsPersonalData } from './FinOpsPersonalErp';
import {
  FinOpsEnterpriseErp,
  FinOpsEnterpriseData,
  FinancialContract,
  AuditInvoiceRecord
} from './FinOpsEnterpriseErp';
import { FinOpsUniversalRegistry, VaultSummary, UniversalAsset } from './FinOpsUniversalRegistry';
import { FinOpsFamilyAndBridge, FamilyFundItem, BridgeOperation, JurisdictionRule } from './FinOpsFamilyAndBridge';
import { FinOpsMasterOsSchema, IdentityRecord, SchemaEntityStat, Audit6WRow } from './FinOpsMasterOsSchema';

export interface PaymentMethodConfig {
  id: string;
  name: string;
  category: 'LATAM_FIAT' | 'GLOBAL_FIAT' | 'STABLECOIN' | 'INSTITUTIONAL';
  provider: string;
  currency: string;
  settlementTime: string;
  feePercent: number;
  status: 'ACTIVE' | 'CONFIRMED' | 'REQUIRES_2FA' | 'RESTRICTED';
  dailyLimitUSD: number;
  fatfCompliant: boolean;
  dianValid: boolean;
  zkpEnabled: boolean;
  description: string;
  iconType: 'bank' | 'card' | 'crypto' | 'globe';
}

export interface PendingTransaction {
  id: string;
  reference: string;
  clientName: string;
  clientTaxId: string;
  channel: 'PSE' | 'PIX' | 'SPEI' | 'SWIFT' | 'VISA_CORP' | 'USDC_SPL';
  channelLabel: string;
  sourceCurrency: 'COP' | 'USD' | 'BRL' | 'MXN';
  sourceAmount: number;
  targetCurrency: 'USDC' | 'COP-D' | 'SOL' | 'BTC' | 'BRL-D';
  targetEstimatedAmount: number;
  exchangeRate: number;
  createdAt: string;
  expiresInMinutes: number;
  riskScore: number; // 0-100
  riskLevel: 'LOW' | 'MEDIUM' | 'ELEVATED';
  status: 'PENDING_CONFIRMATION' | 'IN_SETTLEMENT' | 'SETTLED' | 'REJECTED' | 'HELD_FOR_AUDIT';
  currentStep: number; // 1 to 6
  fatfAttestationId: string;
  dianCufeCode: string;
  originBank: string;
  destWallet: string;
  slippageTolerance: number;
  notes: string;
}

export interface SettlementStage {
  step: number;
  title: string;
  shortName: string;
  engine: string;
  description: string;
  stateKey: string;
  latency: string;
  icon: any;
  proofType: string;
}

export const LuminaXFinOpsHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState<
    | 'master_os'
    | 'enterprise_erp'
    | 'universal_rwa'
    | 'personal_finances'
    | 'family_bridge'
    | 'confirmation_queue'
    | 'methods'
    | 'settlement'
    | 'risk_oracles'
    | 'fatf_compliance'
    | 'kafka_architecture'
    | 'mtls_management'
  >('master_os');

  // ERP State (OS + Personal + Family + Enterprise + Universal RWA + Bridge + Jurisdictions)
  const [erpSummary, setErpSummary] = useState<{
    trm: number;
    oracleRates: { lumPriceUsd: number; solPriceUsd: number; usdtPriceUsd: number };
    consolidatedPatrimonyUSD: number;
    consolidatedPatrimonyCOP: number;
    identities: IdentityRecord[];
    holdingSummary: {
      subsidiariesCount: number;
      totalBalanceUSD: number;
      totalPatrimonyUSD: number;
      monthlyCashflowUSD: number;
    };
    schemaEntityStats: SchemaEntityStat[];
    personal: FinOpsPersonalData;
    family: {
      items: FamilyFundItem[];
      totalCOP: number;
      totalUSD: number;
      monthlyAllocationCOP: number;
    };
    enterprise: FinOpsEnterpriseData;
    vaults: VaultSummary[];
    contracts: FinancialContract[];
    invoices: AuditInvoiceRecord[];
    assets: UniversalAsset[];
    bridgeOperations: BridgeOperation[];
    jurisdictions: JurisdictionRule[];
    totalAuditLog: Audit6WRow[];
  } | null>(null);
  const [erpLoading, setErpLoading] = useState<boolean>(true);
  const [erpError, setErpError] = useState<string | null>(null);
  
  // Real-time rates state
  const [rates, setRates] = useState({
    copUsd: 4048.50,
    mxnUsd: 18.65,
    brlUsd: 5.42,
    usdcUsd: 1.0001,
    solUsd: 148.20,
    btcUsd: 64250.00
  });

  // Simulated Kafka event stream
  const [kafkaEvents, setKafkaEvents] = useState<{ id: string; topic: string; latency: string; status: string; timestamp: string }[]>([
    { id: 'EVT-9011', topic: 'finops.fiat.ingress.pse', latency: '4.2ms', status: 'CONSUMED', timestamp: '14:28:10' },
    { id: 'EVT-9012', topic: 'finops.risk.predictive.oracle', latency: '2.8ms', status: 'VERIFIED', timestamp: '14:28:12' },
    { id: 'EVT-9013', topic: 'finops.settlement.atomic.rust', latency: '6.1ms', status: 'COMMITTED', timestamp: '14:28:15' },
    { id: 'EVT-9014', topic: 'finops.fatf.travelrule.zkp', latency: '3.4ms', status: 'ATTESTED', timestamp: '14:28:18' },
  ]);

  // Settlement Stages Definition for Atomic Visualizer
  const settlementStages: SettlementStage[] = [
    {
      step: 1,
      title: 'Bloqueo de Fondos Fiat & Escrow Gateway',
      shortName: '1. Ingress Fiat',
      engine: 'mTLS Banking Gateway (PSE / BACEN / Banxico)',
      description: 'Verificación de solvencia en la cuenta de origen y reserva de saldo fiduciario en custodia bancaria regulada.',
      stateKey: 'FIAT_ESCROW_RESERVED',
      latency: '1.8ms',
      icon: Building2,
      proofType: 'mTLS Cert + Bank Auth ID'
    },
    {
      step: 2,
      title: 'Atestación FATF Travel Rule & ZKP Handshake',
      shortName: '2. FATF / ZKP',
      engine: 'Zero-Knowledge Merkle Engine (IVMS101)',
      description: 'Intercambio criptográfico de metadatos de originador y beneficiario sin revelar información privada sensible.',
      stateKey: 'FATF_ZKP_VERIFIED',
      latency: '2.4ms',
      icon: ShieldCheck,
      proofType: 'ZK-SNARK Merkle Root Proof'
    },
    {
      step: 3,
      title: 'Fijación de Tasa con Oráculo Descentralizado',
      shortName: '3. Oráculo Pyth',
      engine: 'Pyth Network + Switchboard (Sub-Second)',
      description: 'Consenso de tasa de cambio multi-fuente con ponderación de liquidez y seguro de slippage cero (<0.02%).',
      stateKey: 'PRICE_LOCKED_ZERO_SLIPPAGE',
      latency: '1.2ms',
      icon: Activity,
      proofType: 'Pyth TWAP Confidence Interval'
    },
    {
      step: 4,
      title: 'Ejecución del Swap Atómico en Rust (Tokio Core)',
      shortName: '4. Swap Rust',
      engine: 'Rust Tokio Async Lockless Reactor',
      description: 'Ejecución simultánea del contrato HTLC que intercambia la reserva fiat por liquidez cripto en un solo ciclo atómico.',
      stateKey: 'ATOMIC_SWAP_COMMITTED',
      latency: '4.1ms',
      icon: Zap,
      proofType: 'HTLC Hash Secret Pre-Image'
    },
    {
      step: 5,
      title: 'Emisión de Token & Acreditación de Billetera',
      shortName: '5. Mint On-Chain',
      engine: 'Solana SPL Engine / BTG Sovereign Ledger',
      description: 'Transferencia irreversible de stablecoins (USDC / COP-D) directo a la bóveda de custodia del usuario titular.',
      stateKey: 'ONCHAIN_MINT_CONFIRMED',
      latency: '3.2ms',
      icon: Coins,
      proofType: 'Ed25519 Signature + Block #89214'
    },
    {
      step: 6,
      title: 'Certificación Fiscal DIAN & Emisión CUFE XML',
      shortName: '6. DIAN CUFE',
      engine: 'DIAN XML Auto-Signer & Tax Hash',
      description: 'Generación y firma digital del Comprobante Fiscal Electrónico con código CUFE para deducción tributaria legal.',
      stateKey: 'DIAN_CUFE_EMITTED',
      latency: '2.1ms',
      icon: FileCheck,
      proofType: 'SHA-256 CUFE Fiscal Signature'
    }
  ];

  // Pending Transactions Pool
  const [pendingTransactions, setPendingTransactions] = useState<PendingTransaction[]>([
    {
      id: 'TX-PSE-2026-9142',
      reference: 'ACH-COL-8829104',
      clientName: 'Grupo Argos S.A. / Tesorería Corporativa',
      clientTaxId: 'NIT 890.900.286-0',
      channel: 'PSE',
      channelLabel: 'PSE / Bancolombia Empresas',
      sourceCurrency: 'COP',
      sourceAmount: 48500000,
      targetCurrency: 'USDC',
      targetEstimatedAmount: 11979.74,
      exchangeRate: 4048.50,
      createdAt: 'Hace 3 minutos',
      expiresInMinutes: 12,
      riskScore: 8,
      riskLevel: 'LOW',
      status: 'PENDING_CONFIRMATION',
      currentStep: 1,
      fatfAttestationId: 'FATF-CO-VASP-9921',
      dianCufeCode: 'cufe-e9182a7c4f0b2d3e5a6c7b8d9e0f1a2b3c4d5e6f',
      originBank: 'Bancolombia S.A. (Cuenta Corriente)',
      destWallet: 'Solana SPL Vault: 7xK...9qL (Lumina Trust)',
      slippageTolerance: 0.05,
      notes: 'Liquidación de orden de compra internacional de equipamiento industrial.'
    },
    {
      id: 'TX-PIX-2026-7833',
      reference: 'BACEN-SPI-441029',
      clientName: 'Embraer Logística Brasil Ltda',
      clientTaxId: 'CNPJ 07.689.002/0001-89',
      channel: 'PIX',
      channelLabel: 'PIX Instant (Banco Central do Brasil)',
      sourceCurrency: 'BRL',
      sourceAmount: 125000,
      targetCurrency: 'USDC',
      targetEstimatedAmount: 23062.73,
      exchangeRate: 5.42,
      createdAt: 'Hace 6 minutos',
      expiresInMinutes: 9,
      riskScore: 14,
      riskLevel: 'LOW',
      status: 'PENDING_CONFIRMATION',
      currentStep: 2,
      fatfAttestationId: 'FATF-BR-BACEN-3391',
      dianCufeCode: 'cufe-8b7a6c5d4e3f2a1b0c9d8e7f6a5b4c3d2e1f0a9b',
      originBank: 'BTG Pactual Brasil SPI Gateway',
      destWallet: 'Multi-Sig Treasury: did:luminax:corp:881a',
      slippageTolerance: 0.02,
      notes: 'Pago de servicios en la nube cuántica y tensores de inferencia.'
    },
    {
      id: 'TX-SPEI-2026-4421',
      reference: 'BANXICO-SPEI-91024',
      clientName: 'Grupo Bimbo Tech Solutions',
      clientTaxId: 'RFC GBI-840912-K76',
      channel: 'SPEI',
      channelLabel: 'SPEI México (Banxico / Bitso Business)',
      sourceCurrency: 'MXN',
      sourceAmount: 450000,
      targetCurrency: 'USDC',
      targetEstimatedAmount: 24128.68,
      exchangeRate: 18.65,
      createdAt: 'Hace 11 minutos',
      expiresInMinutes: 4,
      riskScore: 22,
      riskLevel: 'LOW',
      status: 'PENDING_CONFIRMATION',
      currentStep: 1,
      fatfAttestationId: 'FATF-MX-CNBV-1029',
      dianCufeCode: 'cufe-3c2b1a0f9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b',
      originBank: 'BBVA México SPEI Interbancario',
      destWallet: 'Ethereum ERC-20 Safe: 0x98...33F',
      slippageTolerance: 0.05,
      notes: 'Financiamiento de inventario y reconciliación contable automatizada.'
    },
    {
      id: 'TX-SWIFT-2026-1109',
      reference: 'SWIFT-MT103-JPMC-994',
      clientName: 'AeroSpace Components USA Inc',
      clientTaxId: 'EIN 47-2910394',
      channel: 'SWIFT',
      channelLabel: 'SWIFT / mTLS JPMorgan Chase',
      sourceCurrency: 'USD',
      sourceAmount: 85000,
      targetCurrency: 'USDC',
      targetEstimatedAmount: 84787.50,
      exchangeRate: 1.00,
      createdAt: 'Hace 18 minutos',
      expiresInMinutes: 42,
      riskScore: 35,
      riskLevel: 'MEDIUM',
      status: 'PENDING_CONFIRMATION',
      currentStep: 3,
      fatfAttestationId: 'FATF-US-FinCEN-7782',
      dianCufeCode: 'cufe-4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b',
      originBank: 'JPMorgan Chase New York (mTLS Fedwire)',
      destWallet: 'Institutional Custody: did:luminax:trust:01c',
      slippageTolerance: 0.01,
      notes: 'Transferencia institucional para liquidación de contratos de regalía.'
    }
  ]);

  // Selected Transaction for Inspection and Step-by-Step Visualization
  const [selectedTx, setSelectedTx] = useState<PendingTransaction | null>(pendingTransactions[0]);
  
  // Interactive Visualizer Simulation State
  const [activeStepIndex, setActiveStepIndex] = useState<number>(1);
  const [isSimulatingAtomic, setIsSimulatingAtomic] = useState<boolean>(false);
  const [simulationSpeed, setSimulationSpeed] = useState<'fast' | 'normal'>('normal');
  const [filterChannel, setFilterChannel] = useState<'ALL' | 'PSE' | 'PIX' | 'SPEI' | 'SWIFT'>('ALL');
  const [confirmationMessage, setConfirmationMessage] = useState<string | null>(null);
  const [modalVerificationOpen, setModalVerificationOpen] = useState<boolean>(false);
  const [txBeingConfirmed, setTxBeingConfirmed] = useState<PendingTransaction | null>(null);

  // Payment Methods List (Configurable & Updatable)
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethodConfig[]>([
    {
      id: 'pse_colombia',
      name: 'PSE / ACH Colombia (Bancolombia, Nequi, Daviplata)',
      category: 'LATAM_FIAT',
      provider: 'ACH Colombia / Redeban / SuperFinanciera',
      currency: 'COP',
      settlementTime: '< 3 segundos (Atómico)',
      feePercent: 0.15,
      status: 'CONFIRMED',
      dailyLimitUSD: 100000,
      fatfCompliant: true,
      dianValid: true,
      zkpEnabled: true,
      description: 'Transferencias bancarias instantáneas desde cuentas corrientes/ahorros en Colombia con liquidación tokenizada.',
      iconType: 'bank'
    },
    {
      id: 'pix_brasil',
      name: 'PIX Brasil Instant (Banco Central do Brasil)',
      category: 'LATAM_FIAT',
      provider: 'BTG Pactual / BACEN Direct SPI',
      currency: 'BRL',
      settlementTime: '< 1.5 segundos',
      feePercent: 0.10,
      status: 'CONFIRMED',
      dailyLimitUSD: 250000,
      fatfCompliant: true,
      dianValid: true,
      zkpEnabled: true,
      description: 'Protocolo de pago instantáneo 24/7 de Brasil con conversión directa a stablecoins y arbitraje JIT.',
      iconType: 'bank'
    },
    {
      id: 'spei_mexico',
      name: 'SPEI México (Banxico / Bitso Business)',
      category: 'LATAM_FIAT',
      provider: 'Banco de México / Bitso Wholesale Gateway',
      currency: 'MXN',
      settlementTime: '< 2 segundos',
      feePercent: 0.12,
      status: 'CONFIRMED',
      dailyLimitUSD: 200000,
      fatfCompliant: true,
      dianValid: true,
      zkpEnabled: true,
      description: 'Conexión directa interbancaria mexicana con cumplimiento de Ley Fintech y custodia respaldada.',
      iconType: 'bank'
    },
    {
      id: 'swift_wire',
      name: 'Transferencia Corporativa SWIFT / SEPA / mTLS',
      category: 'GLOBAL_FIAT',
      provider: 'Banca Corresponsal / JPMorgan / Santander',
      currency: 'USD / EUR',
      settlementTime: 'Mismo día (Same-Day Wire)',
      feePercent: 0.25,
      status: 'CONFIRMED',
      dailyLimitUSD: 2000000,
      fatfCompliant: true,
      dianValid: true,
      zkpEnabled: true,
      description: 'Riel bancario internacional de alta capacidad con certificados mTLS y validación de contraparte institucional.',
      iconType: 'globe'
    },
    {
      id: 'corporate_cards',
      name: 'Tarjetas Visa / Mastercard Corp & Apple Pay',
      category: 'GLOBAL_FIAT',
      provider: 'Stripe Corporate / Visa Direct',
      currency: 'USD / COP / Multi-divisa',
      settlementTime: 'Instantáneo (< 800ms)',
      feePercent: 1.45,
      status: 'CONFIRMED',
      dailyLimitUSD: 50000,
      fatfCompliant: true,
      dianValid: true,
      zkpEnabled: true,
      description: 'Pasarela de adquirencia con tokenización 3DS 2.2, protección anti-fraude y conciliación contable.',
      iconType: 'card'
    },
    {
      id: 'usdc_solana',
      name: 'USDC Soberano (Solana SPL / Ethereum)',
      category: 'STABLECOIN',
      provider: 'Circle Financial / Solana Foundation',
      currency: 'USDC',
      settlementTime: '400ms (Solana Sub-Second Finality)',
      feePercent: 0.02,
      status: 'CONFIRMED',
      dailyLimitUSD: 5000000,
      fatfCompliant: true,
      dianValid: true,
      zkpEnabled: true,
      description: 'Dólar digital auditado con liquidación atómica en blockchain de alta velocidad y cero riesgo de contraparte.',
      iconType: 'crypto'
    },
    {
      id: 'cop_tokenized',
      name: 'COP Digital Tokenizado (Reserva 1:1)',
      category: 'STABLECOIN',
      provider: 'Lumina Sovereign Royalty Trust / BTG Ledger',
      currency: 'COP-D',
      settlementTime: 'Atómico (< 100ms)',
      feePercent: 0.01,
      status: 'CONFIRMED',
      dailyLimitUSD: 1000000,
      fatfCompliant: true,
      dianValid: true,
      zkpEnabled: true,
      description: 'Stablecoin respaldada al 100% en cuentas fiduciarias auditadas para liquidación local sin volatilidad.',
      iconType: 'crypto'
    },
    {
      id: 'btg_institutional',
      name: 'Pool Institucional BTG Pactual & Bitso Liquidity',
      category: 'INSTITUTIONAL',
      provider: 'BTG Pactual Investment Banking & Bitso Institutional',
      currency: 'Multi-Asset Liquidity',
      settlementTime: 'Instantáneo (Deep Liquidity)',
      feePercent: 0.05,
      status: 'CONFIRMED',
      dailyLimitUSD: 10000000,
      fatfCompliant: true,
      dianValid: true,
      zkpEnabled: true,
      description: 'Línea de liquidez mayorista de banca de inversión para transacciones de alto volumen transfronterizo.',
      iconType: 'globe'
    }
  ]);

  // Manual settlement sandbox form
  const [selectedMethodId, setSelectedMethodId] = useState('pse_colombia');
  const [inputAmount, setInputAmount] = useState('15000000');
  const [inputCurrency, setInputCurrency] = useState<'COP' | 'USD' | 'MXN' | 'BRL'>('COP');
  const [settlementResult, setSettlementResult] = useState<any | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const fetchErpSummary = async () => {
    try {
      setErpError(null);
      const res = await fetch('/api/finops-erp/summary');
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Error cargando datos ERP de FinOps');
      }
      setErpSummary({
        trm: data.trm,
        oracleRates: data.oracleRates || { lumPriceUsd: 0.125, solPriceUsd: 148.20, usdtPriceUsd: 1.0001 },
        consolidatedPatrimonyUSD: data.consolidatedPatrimonyUSD || 0,
        consolidatedPatrimonyCOP: data.consolidatedPatrimonyCOP || 0,
        identities: data.identities || [],
        holdingSummary: data.holdingSummary || { subsidiariesCount: 0, totalBalanceUSD: 0, totalPatrimonyUSD: 0, monthlyCashflowUSD: 0 },
        schemaEntityStats: data.schemaEntityStats || [],
        personal: data.personal,
        family: data.family,
        enterprise: data.enterprise,
        vaults: data.vaults || [],
        contracts: data.contracts,
        invoices: data.invoices,
        assets: data.assets || [],
        bridgeOperations: data.bridgeOperations || [],
        jurisdictions: data.jurisdictions || [],
        totalAuditLog: data.totalAuditLog || []
      });
    } catch (err: any) {
      setErpError(err.message || 'No se pudo conectar con /api/finops-erp/summary');
    } finally {
      setErpLoading(false);
    }
  };

  useEffect(() => {
    fetchErpSummary();
  }, []);

  // Live Rates Tick Effect
  useEffect(() => {
    const timer = setInterval(() => {
      setRates(prev => ({
        ...prev,
        copUsd: Number((prev.copUsd + (Math.random() - 0.5) * 4).toFixed(2)),
        usdcUsd: Number((1.0000 + (Math.random() - 0.5) * 0.0004).toFixed(4)),
        solUsd: Number((prev.solUsd + (Math.random() - 0.5) * 0.4).toFixed(2)),
      }));
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  // Handler to Execute Step-by-Step Simulation for Selected Pending Transaction
  useEffect(() => {
    let interval: any = null;
    if (isSimulatingAtomic) {
      const delay = simulationSpeed === 'fast' ? 700 : 1500;
      interval = setInterval(() => {
        setActiveStepIndex(prev => {
          if (prev >= 6) {
            setIsSimulatingAtomic(false);
            if (selectedTx) {
              handleMarkAsSettled(selectedTx.id);
            }
            return 6;
          }
          return prev + 1;
        });
      }, delay);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isSimulatingAtomic, simulationSpeed, selectedTx]);

  // Mark transaction as settled
  const handleMarkAsSettled = (txId: string) => {
    setPendingTransactions(prev => prev.map(t => {
      if (t.id === txId) {
        return { ...t, status: 'SETTLED', currentStep: 6 };
      }
      return t;
    }));

    if (selectedTx && selectedTx.id === txId) {
      setSelectedTx(prev => prev ? { ...prev, status: 'SETTLED', currentStep: 6 } : null);
    }

    setConfirmationMessage(`Transacción ${txId} liquidada y confirmada con éxito. CUFE DIAN emitido.`);
    setTimeout(() => setConfirmationMessage(null), 4500);

    // Add event to Kafka stream
    setKafkaEvents(prev => [
      {
        id: `EVT-${Math.floor(1000 + Math.random() * 9000)}`,
        topic: `finops.settlement.atomic.success`,
        latency: '3.8ms',
        status: 'CONFIRMED_DIAN',
        timestamp: new Date().toTimeString().slice(0, 8)
      },
      ...prev.slice(0, 5)
    ]);
  };

  // Open Confirmation Modal
  const handleOpenVerification = (tx: PendingTransaction) => {
    setTxBeingConfirmed(tx);
    setSelectedTx(tx);
    setActiveStepIndex(tx.currentStep || 1);
    setModalVerificationOpen(true);
  };

  // Confirm and Execute from Modal
  const handleConfirmAndRunSettlement = () => {
    if (!txBeingConfirmed) return;
    setModalVerificationOpen(false);
    setActiveStepIndex(1);
    setIsSimulatingAtomic(true);
    
    // Update tx status to in settlement
    setPendingTransactions(prev => prev.map(t => {
      if (t.id === txBeingConfirmed.id) {
        return { ...t, status: 'IN_SETTLEMENT' };
      }
      return t;
    }));

    setConfirmationMessage(`Iniciando pipeline de liquidación atómica para ${txBeingConfirmed.id}...`);
    setTimeout(() => setConfirmationMessage(null), 3000);
  };

  // Reject transaction
  const handleRejectTransaction = (txId: string) => {
    setPendingTransactions(prev => prev.map(t => {
      if (t.id === txId) {
        return { ...t, status: 'REJECTED' };
      }
      return t;
    }));
    if (selectedTx && selectedTx.id === txId) {
      setSelectedTx(prev => prev ? { ...prev, status: 'REJECTED' } : null);
    }
    setModalVerificationOpen(false);
    setConfirmationMessage(`Transacción ${txId} rechazada por el oficial de cumplimiento.`);
    setTimeout(() => setConfirmationMessage(null), 4000);
  };

  // Add a new mock pending transaction
  const handleCreateMockPendingTx = () => {
    const channels: ('PSE' | 'PIX' | 'SPEI' | 'SWIFT')[] = ['PSE', 'PIX', 'SPEI', 'SWIFT'];
    const randomChannel = channels[Math.floor(Math.random() * channels.length)];
    const mockId = `TX-${randomChannel}-2026-${Math.floor(1000 + Math.random() * 9000)}`;

    let sourceCurr: 'COP' | 'USD' | 'BRL' | 'MXN' = 'COP';
    let sourceAmt = 25000000;
    let targetEstimated = 6175.12;

    if (randomChannel === 'PIX') {
      sourceCurr = 'BRL';
      sourceAmt = 50000;
      targetEstimated = 9225.09;
    } else if (randomChannel === 'SPEI') {
      sourceCurr = 'MXN';
      sourceAmt = 180000;
      targetEstimated = 9651.47;
    } else if (randomChannel === 'SWIFT') {
      sourceCurr = 'USD';
      sourceAmt = 45000;
      targetEstimated = 44887.50;
    }

    const newTx: PendingTransaction = {
      id: mockId,
      reference: `REF-AUTO-${Date.now().toString().slice(-6)}`,
      clientName: 'Comercio / Entidad Corporativa Aliada',
      clientTaxId: 'NIT 901.442.810-1',
      channel: randomChannel,
      channelLabel: `${randomChannel} Ingress Gateway`,
      sourceCurrency: sourceCurr,
      sourceAmount: sourceAmt,
      targetCurrency: 'USDC',
      targetEstimatedAmount: targetEstimated,
      exchangeRate: sourceCurr === 'COP' ? rates.copUsd : sourceCurr === 'BRL' ? rates.brlUsd : sourceCurr === 'MXN' ? rates.mxnUsd : 1,
      createdAt: 'Justo ahora',
      expiresInMinutes: 15,
      riskScore: Math.floor(5 + Math.random() * 20),
      riskLevel: 'LOW',
      status: 'PENDING_CONFIRMATION',
      currentStep: 1,
      fatfAttestationId: `FATF-AUTO-${Math.floor(1000 + Math.random() * 9000)}`,
      dianCufeCode: `cufe-${Math.random().toString(36).substring(2, 15)}${Math.random().toString(36).substring(2, 15)}`,
      originBank: 'Banco Emisor Regulado (mTLS)',
      destWallet: 'Solana SPL Treasury: 8vB...11p',
      slippageTolerance: 0.02,
      notes: 'Orden de pago ingresada en tiempo real para liquidación inmediata.'
    };

    setPendingTransactions(prev => [newTx, ...prev]);
    setSelectedTx(newTx);
    setActiveStepIndex(1);
    setConfirmationMessage(`Nueva transacción pendiente ${mockId} ingresada al inbox de confirmación.`);
    setTimeout(() => setConfirmationMessage(null), 3500);
  };

  // Download Invoice PDF for a transaction
  const handleDownloadTxInvoice = (tx: PendingTransaction) => {
    const invData: InvoiceData = {
      invoiceNumber: tx.id,
      type: 'FACTURA ELECTRÓNICA',
      issuer: {
        name: 'LuminaX Sovereign FinOps Hub (LatAm Ops)',
        nit: '901.884.219-5 (DIAN Autorizado)',
        address: 'Centro Corporativo Financiero Torre 2, Bogotá / São Paulo',
        email: 'finops@luminax.quantum',
        phone: '+57 (601) 880-9000'
      },
      client: {
        name: tx.clientName,
        idNumber: tx.clientTaxId,
        did: 'did:luminax:zkp:9f4b81e2...77a3',
        email: 'tesoreria@corporativo.com'
      },
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date().toISOString().split('T')[0],
      items: [
        {
          description: `Liquidación Atómica Fiat-a-Cripto vía ${tx.channelLabel} (${tx.sourceCurrency} a ${tx.targetCurrency})`,
          quantity: 1,
          unitPrice: tx.sourceAmount,
          total: tx.sourceAmount
        }
      ],
      currency: tx.sourceCurrency,
      subtotal: tx.sourceAmount,
      taxRate: 0,
      taxAmount: 0,
      total: tx.sourceAmount,
      paymentMethod: `${tx.channelLabel} - FATF Travel Rule Conforme`,
      status: tx.status === 'SETTLED' ? 'PAGADA' : 'PENDIENTE',
      notes: `CUFE DIAN: ${tx.dianCufeCode}. Hash SHA-256 verificado en Rust Tokio Runtime & CockroachDB.`
    };
    downloadInvoicePDF(invData);
  };

  // Update Method Status or Limits
  const handleToggleStatus = (methodId: string) => {
    setPaymentMethods(prev => prev.map(m => {
      if (m.id === methodId) {
        const nextStatus = m.status === 'CONFIRMED' ? 'ACTIVE' : m.status === 'ACTIVE' ? 'RESTRICTED' : 'CONFIRMED';
        return { ...m, status: nextStatus };
      }
      return m;
    }));
    setConfirmationMessage(`Forma de pago actualizada y confirmada con el marco regulatorio.`);
    setTimeout(() => setConfirmationMessage(null), 3500);
  };

  // Execute Atomic Settlement Sandbox Test
  const handleExecuteAtomicSettlement = () => {
    setIsProcessing(true);
    const method = paymentMethods.find(m => m.id === selectedMethodId) || paymentMethods[0];
    
    setTimeout(() => {
      const amountNum = parseFloat(inputAmount.replace(/\D/g, '')) || 15000000;
      let calculatedUSDC = 0;
      if (inputCurrency === 'COP') calculatedUSDC = amountNum / rates.copUsd;
      else if (inputCurrency === 'USD') calculatedUSDC = amountNum;
      else if (inputCurrency === 'MXN') calculatedUSDC = amountNum / rates.mxnUsd;
      else if (inputCurrency === 'BRL') calculatedUSDC = amountNum / rates.brlUsd;

      const fee = calculatedUSDC * (method.feePercent / 100);
      const netUSDC = calculatedUSDC - fee;
      const txHash = '0x' + Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join('');

      const result = {
        txId: `LUMX-FINOPS-${Date.now().toString().slice(-6)}`,
        method: method.name,
        currency: inputCurrency,
        originalAmount: amountNum,
        rateApplied: inputCurrency === 'COP' ? rates.copUsd : 1,
        grossUSD: calculatedUSDC,
        feeUSD: fee,
        netUSDC: netUSDC,
        timestamp: new Date().toLocaleString('es-CO'),
        hash: txHash,
        fatfVerification: 'PASSED (VASP-ZKP-2026-CO)',
        dianInvoiceStatus: 'REGISTRADO_DIAN_XML_CUFE',
        latency: '8.4ms (Tokio Engine)',
        kafkaOffset: 489210
      };

      setSettlementResult(result);
      setIsProcessing(false);

      // Add to Kafka Event Stream
      setKafkaEvents(prev => [
        {
          id: `EVT-${Math.floor(1000 + Math.random() * 9000)}`,
          topic: `finops.settlement.${method.id}`,
          latency: '5.1ms',
          status: 'COMMITTED',
          timestamp: new Date().toTimeString().slice(0, 8)
        },
        ...prev.slice(0, 5)
      ]);
    }, 900);
  };

  const filteredPendingTxs = pendingTransactions.filter(tx => {
    if (filterChannel === 'ALL') return true;
    return tx.channel === filterChannel;
  });

  const pendingCount = pendingTransactions.filter(t => t.status === 'PENDING_CONFIRMATION').length;

  return (
    <div className="space-y-6 font-mono text-gray-200">
      {/* Top Banner: LuminaX Sovereign FinOps Hub */}
      <div className="p-6 rounded-3xl bg-[#0D0E12] border border-amber-500/25 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-6 opacity-10 pointer-events-none">
          <Cpu className="w-32 h-32 text-amber-400" />
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2.5 bg-gradient-to-br from-amber-500/20 to-emerald-500/20 rounded-2xl border border-amber-500/40 text-amber-300 shadow-md">
                <Building2 className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                    LuminaX Sovereign FinOps Hub
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
                    15,000+ TPS Ready
                  </span>
                </div>
                <p className="text-xs text-amber-400 font-bold uppercase tracking-wider">
                  El estándar universal para la interoperabilidad financiera entre el ecosistema fiat y la economía digital descentralizada
                </p>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-gray-400 max-w-3xl leading-relaxed font-sans mt-2">
              Infraestructura de confirmación de pagos, liquidación atómica fiat-a-cripto de ultra-baja latencia (Rust Tokio), cumplimiento automático <strong className="text-slate-200">FATF Travel Rule</strong> y soberanía de datos con <strong className="text-slate-200">Zero-Knowledge Proofs (ZKP)</strong>.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-2 shrink-0">
            <span className="text-[10px] text-gray-500 uppercase tracking-widest">Tecnología & Arquitectura</span>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-md bg-orange-500/10 border border-orange-500/30 text-orange-400 text-[10px] font-bold">
                RUST (TOKIO)
              </span>
              <span className="px-2 py-0.5 rounded-md bg-purple-500/10 border border-purple-500/30 text-purple-400 text-[10px] font-bold">
                APACHE KAFKA
              </span>
              <span className="px-2 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/30 text-blue-400 text-[10px] font-bold">
                COCKROACHDB
              </span>
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
                ZKP + FATF
              </span>
            </div>
          </div>
        </div>

        {/* Live Metrics Ticker Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6 pt-4 border-t border-white/10 text-xs">
          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
            <span className="text-[9.5px] text-gray-500 uppercase block">TRM USD/COP</span>
            <span className="text-sm font-bold text-emerald-400">${rates.copUsd.toLocaleString('es-CO')}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
            <span className="text-[9.5px] text-gray-500 uppercase block">USD/BRL (PIX)</span>
            <span className="text-sm font-bold text-amber-400">R$ {rates.brlUsd}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
            <span className="text-[9.5px] text-gray-500 uppercase block">USD/MXN (SPEI)</span>
            <span className="text-sm font-bold text-cyan-400">${rates.mxnUsd}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
            <span className="text-[9.5px] text-gray-500 uppercase block">USDC Parity</span>
            <span className="text-sm font-bold text-white">${rates.usdcUsd}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
            <span className="text-[9.5px] text-gray-500 uppercase block">Latencia Tokio Engine</span>
            <span className="text-sm font-bold text-emerald-400">5.8ms avg</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
            <span className="text-[9.5px] text-gray-500 uppercase block">FATF Travel Rule</span>
            <span className="text-sm font-bold text-emerald-400 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> 100% ACTIVO
            </span>
          </div>
        </div>
      </div>

      {/* Confirmation Toast Alert */}
      {confirmationMessage && (
        <motion.div 
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center justify-between shadow-lg"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{confirmationMessage}</span>
          </div>
          <span className="text-[10px] text-emerald-400 font-mono">FINOPS CONFIRMED</span>
        </motion.div>
      )}

      {/* Module Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2 overflow-x-auto custom-scrollbar">
        {[
          { id: 'master_os', label: 'LuminaX Core · Catastro, Holding & Esquema v1', icon: Globe, count: erpSummary ? `${erpSummary.identities.length} Entidades` : 'OS v1', highlight: true },
          { id: 'enterprise_erp', label: 'Tesorería Empresa, Contratos & Auditoría', icon: Building2, count: erpSummary ? `${erpSummary.contracts.length} Contratos` : 'ERP', highlight: true },
          { id: 'universal_rwa', label: 'Catastro Universal, Bóvedas & RWA', icon: Database, count: erpSummary ? `${erpSummary.assets.length} Activos` : 'RWA', highlight: true },
          { id: 'personal_finances', label: 'Finanzas Personales & Patrimonio', icon: Wallet, count: 'Aislado', highlight: true },
          { id: 'family_bridge', label: 'Patrimonio Familiar, Puente & Jurisdicciones', icon: Users, count: '6 Países', highlight: true },
          { id: 'confirmation_queue', label: 'Confirmación de Pago & Visualizador Atómico', icon: CheckCircle2, count: `${pendingCount} Pendientes` },
          { id: 'methods', label: 'Formas de Pago & Regulaciones', icon: CreditCard, count: paymentMethods.length },
          { id: 'settlement', label: 'Terminal de Liquidación & Sandbox', icon: ArrowRightLeft, count: 'Rust' },
          { id: 'risk_oracles', label: 'Motor de Riesgo & Oráculos', icon: Activity, count: 'En Vivo' },
          { id: 'fatf_compliance', label: 'FATF Travel Rule & DIAN', icon: ShieldCheck, count: 'ZKP' },
          { id: 'kafka_architecture', label: 'Arquitectura Hexagonal Kafka', icon: Layers, count: 'Tokio' },
          { id: 'mtls_management', label: 'Gestión mTLS Bancaria (Rust Core)', icon: Key, count: '6 Bancos' },
        ].map(tab => {
          const IconComp = tab.icon;
          const isCurrent = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                isCurrent
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-inner'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent'
              }`}
            >
              <IconComp className="w-4 h-4 shrink-0" />
              <span>{tab.label}</span>
              <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                isCurrent 
                  ? 'bg-amber-500/30 text-amber-200' 
                  : tab.highlight ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-white/5 text-gray-500'
              }`}>
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* OS TAB 0: LUMINAX CORE · SISTEMA OPERATIVO PATRIMONIAL, HOLDING & ESQUEMA MAESTRO V1 */}
      {activeTab === 'master_os' && (
        erpLoading ? (
          <div className="p-10 rounded-2xl bg-[#0D0E12] border border-white/10 text-center text-xs text-slate-400">
            Cargando Sistema Operativo Patrimonial LuminaX Core & Holding...
          </div>
        ) : erpError || !erpSummary ? (
          <div className="p-8 rounded-2xl bg-[#0D0E12] border border-rose-500/30 text-center space-y-3">
            <p className="text-xs text-rose-300">{erpError || 'Error cargando Sistema Operativo Patrimonial.'}</p>
            <button
              onClick={fetchErpSummary}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
            >
              Reintentar Conexión
            </button>
          </div>
        ) : (
          <FinOpsMasterOsSchema
            consolidatedPatrimonyUSD={erpSummary.consolidatedPatrimonyUSD}
            consolidatedPatrimonyCOP={erpSummary.consolidatedPatrimonyCOP}
            personalNetWorthUSD={erpSummary.personal.netWorthUSD}
            familyTotalUSD={erpSummary.family.totalUSD}
            identities={erpSummary.identities}
            holdingSummary={erpSummary.holdingSummary}
            schemaEntityStats={erpSummary.schemaEntityStats}
            assets={erpSummary.assets}
            contracts={erpSummary.contracts}
            invoices={erpSummary.invoices}
            totalAuditLog={erpSummary.totalAuditLog}
            trm={erpSummary.trm}
            onRefresh={fetchErpSummary}
            onNotify={(msg) => {
              setConfirmationMessage(msg);
              setTimeout(() => setConfirmationMessage(null), 4000);
            }}
          />
        )
      )}

      {/* ERP TAB A: TESORERÍA EMPRESARIAL, CONTRATOS & AUDITORÍA DE FACTURAS */}
      {activeTab === 'enterprise_erp' && (
        erpLoading ? (
          <div className="p-10 rounded-2xl bg-[#0D0E12] border border-white/10 text-center text-xs text-slate-400">
            Cargando Tesorería Empresarial, Aliados Financieros y Auditoría DIAN...
          </div>
        ) : erpError || !erpSummary ? (
          <div className="p-8 rounded-2xl bg-[#0D0E12] border border-rose-500/30 text-center space-y-3">
            <p className="text-xs text-rose-300">{erpError || 'Error cargando datos ERP.'}</p>
            <button
              onClick={fetchErpSummary}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
            >
              Reintentar Conexión
            </button>
          </div>
        ) : (
          <FinOpsEnterpriseErp
            enterprise={erpSummary.enterprise}
            contracts={erpSummary.contracts}
            invoices={erpSummary.invoices}
            trm={erpSummary.trm}
            onRefresh={fetchErpSummary}
            onNotify={(msg) => {
              setConfirmationMessage(msg);
              setTimeout(() => setConfirmationMessage(null), 4000);
            }}
          />
        )
      )}

      {/* ERP TAB B: CATASTRO UNIVERSAL DE ACTIVOS, BÓVEDAS DIVERSIFICADAS & RWA */}
      {activeTab === 'universal_rwa' && (
        erpLoading ? (
          <div className="p-10 rounded-2xl bg-[#0D0E12] border border-white/10 text-center text-xs text-slate-400">
            Cargando Catastro Financiero Universal, Bóvedas Diversificadas y Motor RWA...
          </div>
        ) : erpError || !erpSummary ? (
          <div className="p-8 rounded-2xl bg-[#0D0E12] border border-rose-500/30 text-center space-y-3">
            <p className="text-xs text-rose-300">{erpError || 'Error cargando catastro RWA.'}</p>
            <button
              onClick={fetchErpSummary}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
            >
              Reintentar Conexión
            </button>
          </div>
        ) : (
          <FinOpsUniversalRegistry
            vaults={erpSummary.vaults}
            assets={erpSummary.assets}
            trm={erpSummary.trm}
            onRefresh={fetchErpSummary}
            onNotify={(msg) => {
              setConfirmationMessage(msg);
              setTimeout(() => setConfirmationMessage(null), 4000);
            }}
          />
        )
      )}

      {/* ERP TAB C: PATRIMONIO FAMILIAR, PUENTE LUM->SOL->BINANCE->COP & JURISDICCIONES */}
      {activeTab === 'family_bridge' && (
        erpLoading ? (
          <div className="p-10 rounded-2xl bg-[#0D0E12] border border-white/10 text-center text-xs text-slate-400">
            Cargando Patrimonio Familiar, Puente Solana/Binance y Motor Multi-Jurisdicción...
          </div>
        ) : erpError || !erpSummary ? (
          <div className="p-8 rounded-2xl bg-[#0D0E12] border border-rose-500/30 text-center space-y-3">
            <p className="text-xs text-rose-300">{erpError || 'Error cargando módulo familiar y puente.'}</p>
            <button
              onClick={fetchErpSummary}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
            >
              Reintentar Conexión
            </button>
          </div>
        ) : (
          <FinOpsFamilyAndBridge
            family={erpSummary.family}
            bridgeOperations={erpSummary.bridgeOperations}
            jurisdictions={erpSummary.jurisdictions}
            oracleRates={erpSummary.oracleRates}
            trm={erpSummary.trm}
            onRefresh={fetchErpSummary}
            onNotify={(msg) => {
              setConfirmationMessage(msg);
              setTimeout(() => setConfirmationMessage(null), 4000);
            }}
          />
        )
      )}

      {/* ERP TAB B: FINANZAS PERSONALES SEPARADAS & PATRIMONIO NETO */}
      {activeTab === 'personal_finances' && (
        erpLoading ? (
          <div className="p-10 rounded-2xl bg-[#0D0E12] border border-white/10 text-center text-xs text-slate-400">
            Cargando Bóveda de Finanzas Personales Aislada...
          </div>
        ) : erpError || !erpSummary ? (
          <div className="p-8 rounded-2xl bg-[#0D0E12] border border-rose-500/30 text-center space-y-3">
            <p className="text-xs text-rose-300">{erpError || 'Error cargando bóveda personal.'}</p>
            <button
              onClick={fetchErpSummary}
              className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white cursor-pointer"
            >
              Reintentar Conexión
            </button>
          </div>
        ) : (
          <FinOpsPersonalErp
            personal={erpSummary.personal}
            trm={erpSummary.trm}
            onRefresh={fetchErpSummary}
            onNotify={(msg) => {
              setConfirmationMessage(msg);
              setTimeout(() => setConfirmationMessage(null), 4000);
            }}
          />
        )
      )}

      {/* TAB 1: INTERFAZ DE CONFIRMACIÓN DE PAGOS & VISUALIZADOR ATÓMICO FIAT-CRIPTO */}
      {activeTab === 'confirmation_queue' && (
        <div className="space-y-6">
          {/* Top Control Bar for Verification Queue */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0A0B0E] p-4 rounded-2xl border border-white/10">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Bandeja de Confirmación de Pagos & Verificación de Transacciones
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold">
                  {pendingCount} Por Autorizar
                </span>
              </div>
              <p className="text-[11px] text-gray-400 font-sans mt-0.5">
                Verifica órdenes de pago entrantes en fiat (PSE, PIX, SPEI, SWIFT) y ejecuta la liquidación atómica con validación regulatoria en tiempo real.
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Channel Filter */}
              <div className="flex items-center gap-1 bg-black/50 p-1 rounded-xl border border-white/10 text-[10px]">
                <Filter className="w-3 h-3 text-gray-400 ml-1.5" />
                {(['ALL', 'PSE', 'PIX', 'SPEI', 'SWIFT'] as const).map(ch => (
                  <button
                    key={ch}
                    onClick={() => setFilterChannel(ch)}
                    className={`px-2 py-0.5 rounded-lg font-bold transition cursor-pointer ${
                      filterChannel === ch 
                        ? 'bg-amber-500/30 text-amber-200 border border-amber-500/40' 
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    {ch}
                  </button>
                ))}
              </div>

              {/* Action: Add Mock Incoming Payment */}
              <button
                onClick={handleCreateMockPendingTx}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 text-xs font-bold transition cursor-pointer"
                title="Simular nuevo pago ingresando por riel bancario"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>+ Simular Pago Entrante</span>
              </button>
            </div>
          </div>

          {/* Main Grid: Pending Transactions Table + Atomic Settlement Visualizer */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            
            {/* Left Column (5 Cols): Pending Transactions List */}
            <div className="lg:col-span-5 space-y-3">
              <div className="flex items-center justify-between px-1">
                <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">
                  Transacciones en Cola de Verificación ({filteredPendingTxs.length})
                </span>
                <span className="text-[10px] text-gray-500">Selecciona para inspeccionar</span>
              </div>

              <div className="space-y-2 max-h-[640px] overflow-y-auto custom-scrollbar pr-1">
                {filteredPendingTxs.length === 0 ? (
                  <div className="p-8 text-center bg-[#0D0E12] rounded-2xl border border-white/5 text-gray-500">
                    <p className="text-xs">No hay transacciones con el filtro seleccionado.</p>
                  </div>
                ) : (
                  filteredPendingTxs.map(tx => {
                    const isSelected = selectedTx?.id === tx.id;
                    return (
                      <div
                        key={tx.id}
                        onClick={() => {
                          setSelectedTx(tx);
                          setActiveStepIndex(tx.currentStep || 1);
                        }}
                        className={`p-3.5 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                          isSelected
                            ? 'bg-[#151720] border-amber-500/50 shadow-lg ring-1 ring-amber-500/30'
                            : 'bg-[#0D0E12] border-white/5 hover:border-white/20 hover:bg-[#111218]'
                        }`}
                      >
                        {isSelected && (
                          <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-400" />
                        )}

                        <div className="flex items-start justify-between gap-2 mb-1.5">
                          <div className="flex items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded-md bg-white/10 text-white font-mono text-[10px] font-bold">
                              {tx.channel}
                            </span>
                            <span className="text-xs font-bold text-white truncate max-w-[170px]">
                              {tx.id}
                            </span>
                          </div>

                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                            tx.status === 'SETTLED'
                              ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                              : tx.status === 'IN_SETTLEMENT'
                              ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400 animate-pulse'
                              : tx.status === 'REJECTED'
                              ? 'bg-red-500/10 border-red-500/30 text-red-400'
                              : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                          }`}>
                            {tx.status === 'SETTLED' ? 'LIQUIDADA' :
                             tx.status === 'IN_SETTLEMENT' ? 'EN PROCESO' :
                             tx.status === 'REJECTED' ? 'RECHAZADA' : 'PENDIENTE VERIFICACIÓN'}
                          </span>
                        </div>

                        <p className="text-[11px] text-gray-300 font-sans truncate font-medium mb-2">
                          {tx.clientName}
                        </p>

                        <div className="grid grid-cols-2 gap-2 bg-black/40 p-2 rounded-xl border border-white/5 text-[10px] mb-2 font-mono">
                          <div>
                            <span className="text-gray-500 block text-[8.5px]">MONTO FIAT ENTRANTE</span>
                            <span className="text-white font-bold">
                              ${tx.sourceAmount.toLocaleString()} {tx.sourceCurrency}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-500 block text-[8.5px]">ESTIMADO CRIPTO</span>
                            <span className="text-emerald-400 font-bold">
                              ${tx.targetEstimatedAmount.toFixed(2)} {tx.targetCurrency}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-[9.5px] text-gray-400 pt-1 border-t border-white/5">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-gray-500" />
                            {tx.createdAt}
                          </span>
                          <span className="text-emerald-400 font-bold">
                            Riesgo: {tx.riskScore}/100 ({tx.riskLevel})
                          </span>
                        </div>

                        {/* Quick action button inside card */}
                        <div className="mt-2.5 pt-2 border-t border-white/5 flex items-center justify-between gap-2">
                          {tx.status === 'PENDING_CONFIRMATION' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenVerification(tx);
                              }}
                              className="flex-1 py-1 px-2.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[10px] font-bold transition flex items-center justify-center gap-1 border border-emerald-500/30 cursor-pointer"
                            >
                              <ShieldCheck className="w-3 h-3" />
                              <span>Verificar & Confirmar</span>
                            </button>
                          )}
                          {tx.status === 'SETTLED' && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDownloadTxInvoice(tx);
                              }}
                              className="flex-1 py-1 px-2.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 text-[10px] font-bold transition flex items-center justify-center gap-1 border border-cyan-500/30 cursor-pointer"
                            >
                              <Download className="w-3 h-3" />
                              <span>Descargar DIAN CUFE</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Right Column (7 Cols): Visualizador de Estados de Liquidación Atómica */}
            <div className="lg:col-span-7 space-y-4">
              {selectedTx ? (
                <div className="p-6 rounded-3xl bg-[#0D0E12] border border-cyan-500/30 shadow-2xl space-y-6">
                  
                  {/* Header of Visualizer */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <div className="p-2 bg-cyan-500/10 rounded-xl text-cyan-400 border border-cyan-500/30">
                          <Workflow className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
                            Visualizador de Estados: Liquidación Atómica Fiat ⇄ Cripto
                          </h3>
                          <p className="text-[10px] text-gray-400 font-mono">
                            ID: <span className="text-cyan-300 font-bold">{selectedTx.id}</span> • Canal: <span className="text-white font-bold">{selectedTx.channelLabel}</span>
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold border ${
                        selectedTx.status === 'SETTLED'
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                          : selectedTx.status === 'IN_SETTLEMENT'
                          ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400'
                          : selectedTx.status === 'REJECTED'
                          ? 'bg-red-500/10 border-red-500/30 text-red-400'
                          : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
                      }`}>
                        {selectedTx.status}
                      </span>
                    </div>
                  </div>

                  {/* Summary of Transaction to Settle */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-black/50 p-3 rounded-2xl border border-white/5 text-xs font-mono">
                    <div>
                      <span className="text-[9px] text-gray-500 block uppercase">Origen Fiduciario</span>
                      <span className="text-white font-bold block">${selectedTx.sourceAmount.toLocaleString()} {selectedTx.sourceCurrency}</span>
                      <span className="text-[8.5px] text-gray-400 truncate block">{selectedTx.originBank}</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-gray-500 block uppercase">Destino Cripto</span>
                      <span className="text-emerald-400 font-bold block">${selectedTx.targetEstimatedAmount.toFixed(2)} {selectedTx.targetCurrency}</span>
                      <span className="text-[8.5px] text-gray-400 truncate block">Solana SPL Token</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-gray-500 block uppercase">Tasa de Oráculo (Pyth)</span>
                      <span className="text-cyan-300 font-bold block">${selectedTx.exchangeRate}</span>
                      <span className="text-[8.5px] text-emerald-400">Slippage &lt; 0.02%</span>
                    </div>
                    <div>
                      <span className="text-[9px] text-gray-500 block uppercase">Regulación & DIAN</span>
                      <span className="text-purple-300 font-bold block">FATF Validado</span>
                      <span className="text-[8.5px] text-gray-400">CUFE Listo</span>
                    </div>
                  </div>

                  {/* STEP-BY-STEP ATOMIC PIPELINE VISUALIZER (6 STAGES) */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">
                        Pipeline de Ejecución Atómica (Rust Tokio Engine)
                      </span>
                      <span className="text-[10px] text-cyan-300 font-mono font-bold">
                        Paso {activeStepIndex} de 6 Completado
                      </span>
                    </div>

                    {/* Progress Bar Track */}
                    <div className="w-full h-1.5 bg-black/60 rounded-full overflow-hidden border border-white/5">
                      <div 
                        className="h-full bg-gradient-to-r from-amber-500 via-cyan-500 to-emerald-400 transition-all duration-500"
                        style={{ width: `${(activeStepIndex / 6) * 100}%` }}
                      />
                    </div>

                    {/* Stages Grid (6 Steps) */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                      {settlementStages.map((stage) => {
                        const IconComp = stage.icon;
                        const isPast = stage.step < activeStepIndex;
                        const isCurrent = stage.step === activeStepIndex;
                        const isFuture = stage.step > activeStepIndex;

                        return (
                          <div
                            key={stage.step}
                            onClick={() => setActiveStepIndex(stage.step)}
                            className={`p-2.5 rounded-xl border transition-all cursor-pointer text-center flex flex-col justify-between ${
                              isCurrent
                                ? 'bg-cyan-500/15 border-cyan-400 shadow-md ring-1 ring-cyan-500/40 text-white'
                                : isPast
                                ? 'bg-emerald-500/10 border-emerald-500/30 text-gray-200'
                                : 'bg-black/30 border-white/5 text-gray-500'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[8.5px] font-mono font-bold">
                                {stage.step}.
                              </span>
                              {isPast ? (
                                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                              ) : isCurrent ? (
                                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
                              ) : (
                                <div className="w-2 h-2 rounded-full bg-gray-700" />
                              )}
                            </div>

                            <div className="my-1 flex justify-center">
                              <IconComp className={`w-4 h-4 ${
                                isCurrent ? 'text-cyan-300' : isPast ? 'text-emerald-400' : 'text-gray-600'
                              }`} />
                            </div>

                            <span className="text-[9.5px] font-bold truncate block">
                              {stage.shortName}
                            </span>
                            <span className="text-[8px] text-gray-400 font-mono">
                              {stage.latency}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Active Step Deep Inspector */}
                  {settlementStages[activeStepIndex - 1] && (
                    <div className="p-4 rounded-2xl bg-black/60 border border-white/10 space-y-3 font-mono text-xs">
                      <div className="flex items-center justify-between border-b border-white/5 pb-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] font-bold">
                            ESTADO ACTUAL: PASO {activeStepIndex}
                          </span>
                          <span className="text-white font-bold text-xs">
                            {settlementStages[activeStepIndex - 1].title}
                          </span>
                        </div>
                        <span className="text-[10px] text-emerald-400">
                          Latencia: {settlementStages[activeStepIndex - 1].latency}
                        </span>
                      </div>

                      <p className="text-[11px] text-gray-300 font-sans">
                        {settlementStages[activeStepIndex - 1].description}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] pt-1">
                        <div className="p-2 rounded-xl bg-white/[0.02] border border-white/5">
                          <span className="text-gray-500 block text-[8.5px]">MOTOR EJECUTOR</span>
                          <span className="text-cyan-300 font-semibold">{settlementStages[activeStepIndex - 1].engine}</span>
                        </div>
                        <div className="p-2 rounded-xl bg-white/[0.02] border border-white/5">
                          <span className="text-gray-500 block text-[8.5px]">PRUEBA / ATESTACIÓN CRIPTOGRÁFICA</span>
                          <span className="text-purple-300 font-semibold">{settlementStages[activeStepIndex - 1].proofType}</span>
                        </div>
                      </div>

                      {/* Live Cryptographic Payload Preview */}
                      <div className="p-2.5 rounded-xl bg-black/80 border border-white/5 text-[9.5px] text-gray-400 space-y-0.5 overflow-x-auto">
                        <div className="text-gray-500">// Protocol Payload JSON Stream</div>
                        <div className="text-cyan-300 font-mono">
                          {`{"stage": "${settlementStages[activeStepIndex - 1].stateKey}", "txRef": "${selectedTx.reference}", "cufe": "${selectedTx.dianCufeCode.slice(0, 24)}...", "zkpProof": "0x89ab...71c", "status": "VERIFIED"}`}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Simulator Controls & Verification Actions */}
                  <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          if (isSimulatingAtomic) {
                            setIsSimulatingAtomic(false);
                          } else {
                            if (activeStepIndex >= 6) setActiveStepIndex(1);
                            setIsSimulatingAtomic(true);
                          }
                        }}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                          isSimulatingAtomic
                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                            : 'bg-gradient-to-r from-cyan-500 to-blue-500 text-black font-extrabold shadow-md'
                        }`}
                      >
                        {isSimulatingAtomic ? (
                          <>
                            <Pause className="w-3.5 h-3.5" />
                            <span>Pausar Simulación</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5 fill-black" />
                            <span>Auto-Ejecutar Pipeline</span>
                          </>
                        )}
                      </button>

                      <button
                        onClick={() => {
                          setActiveStepIndex(prev => Math.min(6, prev + 1));
                          if (activeStepIndex === 5) {
                            handleMarkAsSettled(selectedTx.id);
                          }
                        }}
                        disabled={activeStepIndex >= 6}
                        className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 disabled:opacity-30 text-gray-200 text-xs font-bold border border-white/10 transition cursor-pointer"
                      >
                        Paso Siguiente &gt;
                      </button>

                      <button
                        onClick={() => setActiveStepIndex(1)}
                        className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition cursor-pointer"
                        title="Reiniciar a Paso 1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 w-full sm:w-auto">
                      {selectedTx.status === 'PENDING_CONFIRMATION' && (
                        <button
                          onClick={() => handleOpenVerification(selectedTx)}
                          className="w-full sm:w-auto px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-extrabold text-xs uppercase tracking-wider transition shadow-lg cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <ShieldCheck className="w-4 h-4 fill-black" />
                          <span>Verificar & Confirmar Pago</span>
                        </button>
                      )}

                      {selectedTx.status === 'SETTLED' && (
                        <button
                          onClick={() => handleDownloadTxInvoice(selectedTx)}
                          className="w-full sm:w-auto px-4 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 font-bold text-xs transition cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Descargar Comprobante DIAN (PDF)</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-12 text-center bg-[#0D0E12] rounded-3xl border border-white/10 text-gray-500 space-y-3">
                  <Workflow className="w-10 h-10 mx-auto text-gray-600" />
                  <p className="text-xs">Selecciona una transacción en la columna izquierda para visualizar su estado de liquidación.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE CONFIRMACIÓN Y AUTORIZACIÓN DE PAGO */}
      {modalVerificationOpen && txBeingConfirmed && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-lg rounded-3xl bg-[#0D0E12] border border-amber-500/40 p-6 shadow-2xl space-y-5 font-mono text-gray-200">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-500/10 rounded-xl text-amber-400 border border-amber-500/30">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Confirmación de Liquidación Atómica
                  </h3>
                  <p className="text-[10px] text-gray-400">Autorización de Operación Transfronteriza</p>
                </div>
              </div>

              <button
                onClick={() => setModalVerificationOpen(false)}
                className="text-gray-500 hover:text-white p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Transaction Data Verification Box */}
            <div className="space-y-2 bg-black/50 p-4 rounded-2xl border border-white/5 text-xs">
              <div className="flex justify-between text-gray-400">
                <span>Referencia de Pago:</span>
                <span className="text-white font-bold">{txBeingConfirmed.id}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Cliente / Contraparte:</span>
                <span className="text-cyan-300 font-bold truncate max-w-[200px]">{txBeingConfirmed.clientName}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>NIT / Identificación Fiscal:</span>
                <span className="text-gray-200">{txBeingConfirmed.clientTaxId}</span>
              </div>
              <div className="flex justify-between text-gray-400 border-t border-white/5 pt-2">
                <span>Monto Fiduciario Entrante:</span>
                <span className="text-white font-extrabold text-sm">
                  ${txBeingConfirmed.sourceAmount.toLocaleString()} {txBeingConfirmed.sourceCurrency}
                </span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Equivalente Cripto Acreditar:</span>
                <span className="text-emerald-400 font-extrabold text-sm">
                  ${txBeingConfirmed.targetEstimatedAmount.toFixed(2)} {txBeingConfirmed.targetCurrency}
                </span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Tasa TRM / Paridad Oráculo:</span>
                <span className="text-amber-300 font-bold">${txBeingConfirmed.exchangeRate}</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Tolerancia de Slippage:</span>
                <span className="text-emerald-400 font-bold">&lt; {txBeingConfirmed.slippageTolerance * 100}% (Garantizado)</span>
              </div>
            </div>

            {/* Compliance & ZKP Status Check */}
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl space-y-1 text-[11px]">
              <div className="flex items-center gap-1.5 text-emerald-300 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Cumplimiento FATF Travel Rule & DIAN Aprobado</span>
              </div>
              <p className="text-[10px] text-gray-400 font-sans">
                Atestación criptográfica ZKP verificada. La emisión de CUFE se registrará automáticamente en CockroachDB y el libro mayor inmutable.
              </p>
            </div>

            {/* Modal Actions */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button
                onClick={() => handleRejectTransaction(txBeingConfirmed.id)}
                className="py-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 font-bold text-xs uppercase tracking-wider transition cursor-pointer"
              >
                Rechazar Operación
              </button>

              <button
                onClick={handleConfirmAndRunSettlement}
                className="py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-black font-extrabold text-xs uppercase tracking-wider transition shadow-lg cursor-pointer flex items-center justify-center gap-2"
              >
                <Zap className="w-4 h-4 fill-black" />
                <span>Autorizar & Liquidar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Formas de Pago Confirmadas & Reguladas */}
      {activeTab === 'methods' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0A0B0E] p-4 rounded-2xl border border-white/5">
            <div>
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-amber-400" />
                Catálogo Oficial de Formas de Pago Habilitadas
              </h3>
              <p className="text-[11px] text-gray-400 font-sans">
                Confirma, activa o ajusta los parámetros de liquidación, límites y cumplimiento fiscal para cada canal de cobro y pago.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  setConfirmationMessage('Todos los métodos han sido re-auditados con el estándar FATF & DIAN.');
                  setTimeout(() => setConfirmationMessage(null), 3000);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-xs font-bold transition cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Confirmar Todas las Formas de Pago</span>
              </button>
            </div>
          </div>

          {/* Payment Methods Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-4 gap-4">
            {paymentMethods.map(method => {
              return (
                <div
                  key={method.id}
                  className={`p-4 rounded-2xl border transition-all flex flex-col justify-between ${
                    method.status === 'CONFIRMED'
                      ? 'bg-[#121318] border-amber-500/30 shadow-lg'
                      : method.status === 'ACTIVE'
                      ? 'bg-[#121318]/70 border-emerald-500/20'
                      : 'bg-black/40 border-red-500/20 opacity-70'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
                        {method.iconType === 'bank' && <Building className="w-4 h-4" />}
                        {method.iconType === 'card' && <CreditCard className="w-4 h-4" />}
                        {method.iconType === 'crypto' && <Coins className="w-4 h-4" />}
                        {method.iconType === 'globe' && <Globe className="w-4 h-4" />}
                      </div>

                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                        method.status === 'CONFIRMED'
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                          : method.status === 'ACTIVE'
                          ? 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                          : 'bg-red-500/10 border-red-500/30 text-red-400'
                      }`}>
                        {method.status}
                      </span>
                    </div>

                    <h4 className="text-xs font-bold text-white mb-1 leading-snug">
                      {method.name}
                    </h4>

                    <p className="text-[10px] text-gray-400 line-clamp-2 mb-3 font-sans">
                      {method.description}
                    </p>

                    <div className="space-y-1 text-[10px] bg-black/40 p-2.5 rounded-xl border border-white/5 mb-3">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Proveedor:</span>
                        <span className="text-gray-300 font-semibold truncate max-w-[130px]">{method.provider}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Velocidad:</span>
                        <span className="text-emerald-400 font-semibold">{method.settlementTime}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Comisión Base:</span>
                        <span className="text-amber-300 font-semibold">{method.feePercent}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Límite Diario:</span>
                        <span className="text-white font-semibold">${method.dailyLimitUSD.toLocaleString()} USD</span>
                      </div>
                    </div>

                    {/* Regulatory Badges */}
                    <div className="flex flex-wrap items-center gap-1 mb-3">
                      {method.fatfCompliant && (
                        <span className="px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-300 text-[8.5px] font-bold border border-emerald-500/20">
                          FATF Travel Rule
                        </span>
                      )}
                      {method.dianValid && (
                        <span className="px-1.5 py-0.2 rounded bg-blue-500/10 text-blue-300 text-[8.5px] font-bold border border-blue-500/20">
                          DIAN Homologado
                        </span>
                      )}
                      {method.zkpEnabled && (
                        <span className="px-1.5 py-0.2 rounded bg-purple-500/10 text-purple-300 text-[8.5px] font-bold border border-purple-500/20">
                          ZKP Private
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/5 flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleToggleStatus(method.id)}
                      className="flex-1 py-1.5 px-2 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white text-[10px] font-bold transition cursor-pointer text-center"
                    >
                      {method.status === 'CONFIRMED' ? 'Actualizar Regla' : 'Habilitar Método'}
                    </button>
                    <button
                      onClick={() => {
                        setSelectedMethodId(method.id);
                        setActiveTab('settlement');
                      }}
                      className="p-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 transition cursor-pointer"
                      title="Probar liquidación atómica con este método"
                    >
                      <ArrowRightLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 3: Liquidación Atómica & Sandbox */}
      {activeTab === 'settlement' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: Settlement Execution Box */}
          <div className="lg:col-span-6 p-6 rounded-3xl bg-[#0D0E12] border border-amber-500/20 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-amber-500/10 rounded-xl text-amber-400">
                  <ArrowRightLeft className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Terminal de Liquidación Atómica (Rust Engine)
                  </h3>
                  <p className="text-[10px] text-gray-400">Conversión instantánea con emisión de comprobante y CUFE</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                Tokio 8.4ms
              </span>
            </div>

            {/* Select Method */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-gray-400 uppercase font-bold">1. Seleccionar Forma de Pago Confirmada:</label>
              <select
                value={selectedMethodId}
                onChange={(e) => setSelectedMethodId(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500/50"
              >
                {paymentMethods.map(m => (
                  <option key={m.id} value={m.id}>
                    {m.name} ({m.currency}) - {m.provider}
                  </option>
                ))}
              </select>
            </div>

            {/* Input Amount */}
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2 space-y-1.5">
                <label className="text-[10px] text-gray-400 uppercase font-bold">2. Monto a Procesar:</label>
                <input
                  type="text"
                  value={inputAmount}
                  onChange={(e) => setInputAmount(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-amber-500/50"
                  placeholder="15000000"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] text-gray-400 uppercase font-bold">Moneda:</label>
                <select
                  value={inputCurrency}
                  onChange={(e) => setInputCurrency(e.target.value as any)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-amber-300 font-bold focus:outline-none"
                >
                  <option value="COP">COP (Colombia)</option>
                  <option value="USD">USD (Dólar)</option>
                  <option value="BRL">BRL (Brasil PIX)</option>
                  <option value="MXN">MXN (México SPEI)</option>
                </select>
              </div>
            </div>

            {/* Quick Conversion Preview */}
            <div className="p-3 rounded-2xl bg-black/40 border border-white/5 space-y-2 text-xs">
              <div className="flex justify-between text-gray-400">
                <span>Tasa de Conversión Aplicada:</span>
                <span className="text-white font-bold">
                  {inputCurrency === 'COP' ? `1 USD = $${rates.copUsd} COP` :
                   inputCurrency === 'BRL' ? `1 USD = R$ ${rates.brlUsd} BRL` :
                   inputCurrency === 'MXN' ? `1 USD = $${rates.mxnUsd} MXN` : '1:1 Paridad USD'}
                </span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Arbitraje JIT (Slippage Zero):</span>
                <span className="text-emerald-400 font-bold">+0.04% Optimizado</span>
              </div>
              <div className="flex justify-between text-gray-400">
                <span>Cumplimiento FATF Travel Rule:</span>
                <span className="text-cyan-400 font-bold">Payload Criptográfico Adjunto</span>
              </div>
            </div>

            {/* Action Button */}
            <button
              onClick={handleExecuteAtomicSettlement}
              disabled={isProcessing}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-emerald-500 hover:from-amber-400 hover:to-emerald-400 text-black font-extrabold text-xs uppercase tracking-wider transition shadow-lg cursor-pointer flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Procesando en Rust Tokio Runtime...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 fill-black" />
                  <span>Confirmar & Liquidar Atómicamente</span>
                </>
              )}
            </button>
          </div>

          {/* Right Column: Settlement Receipt & Legal Verification */}
          <div className="lg:col-span-6 p-6 rounded-3xl bg-[#0D0E12] border border-white/10 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-5 h-5 text-emerald-400" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Comprobante de Liquidación & Registro Legal
                  </h3>
                </div>
                {settlementResult && (
                  <button
                    onClick={() => {
                      if (!settlementResult) return;
                      const invData: InvoiceData = {
                        invoiceNumber: settlementResult.txId,
                        type: 'FACTURA ELECTRÓNICA',
                        issuer: {
                          name: 'LuminaX Sovereign FinOps Hub (LatAm Ops)',
                          nit: '901.884.219-5 (DIAN Autorizado)',
                          address: 'Centro Corporativo Financiero Torre 2, Bogotá / São Paulo',
                          email: 'finops@luminax.quantum',
                          phone: '+57 (601) 880-9000'
                        },
                        client: {
                          name: 'Comercio / Entidad Corporativa Verificada',
                          idNumber: 'NIT-900.742.115-3',
                          did: 'did:luminax:zkp:9f4b81e2...77a3',
                          email: 'tesoreria@corporativo.com'
                        },
                        date: new Date().toISOString().split('T')[0],
                        dueDate: new Date().toISOString().split('T')[0],
                        items: [
                          {
                            description: `Liquidación Atómica Fiat-a-Cripto vía ${settlementResult.method}`,
                            quantity: 1,
                            unitPrice: settlementResult.originalAmount,
                            total: settlementResult.originalAmount
                          }
                        ],
                        currency: settlementResult.currency,
                        subtotal: settlementResult.originalAmount,
                        taxRate: 0,
                        taxAmount: 0,
                        total: settlementResult.originalAmount,
                        paymentMethod: `${settlementResult.method} - FATF Travel Rule Conforme`,
                        status: 'PAGADA',
                        notes: `Hash Criptográfico SHA-256: ${settlementResult.hash}. Validación ZKP & Cufe DIAN verificada en CockroachDB & Rust Tokio Runtime.`
                      };
                      downloadInvoicePDF(invData);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 rounded-lg text-xs font-bold transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Descargar PDF Fiscal</span>
                  </button>
                )}
              </div>

              {settlementResult ? (
                <div className="space-y-3 font-mono text-xs animate-fade-in">
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-between">
                    <span className="text-emerald-400 font-bold">ESTADO: LIQUIDADO & CONFIRMADO</span>
                    <span className="text-[10px] text-gray-400">{settlementResult.timestamp}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="p-2.5 bg-black/40 rounded-xl border border-white/5">
                      <span className="text-gray-500 block text-[9.5px]">NÚMERO DE OPERACIÓN</span>
                      <span className="text-white font-bold">{settlementResult.txId}</span>
                    </div>
                    <div className="p-2.5 bg-black/40 rounded-xl border border-white/5">
                      <span className="text-gray-500 block text-[9.5px]">MÉTODO UTILIZADO</span>
                      <span className="text-amber-300 font-bold truncate block">{settlementResult.method}</span>
                    </div>
                    <div className="p-2.5 bg-black/40 rounded-xl border border-white/5">
                      <span className="text-gray-500 block text-[9.5px]">MONTO ORIGINAL</span>
                      <span className="text-white font-bold">${settlementResult.originalAmount.toLocaleString()} {settlementResult.currency}</span>
                    </div>
                    <div className="p-2.5 bg-black/40 rounded-xl border border-white/5">
                      <span className="text-gray-500 block text-[9.5px]">NETO ACREDITADO</span>
                      <span className="text-emerald-400 font-bold">${settlementResult.netUSDC.toFixed(2)} USDC</span>
                    </div>
                  </div>

                  <div className="p-3 bg-black/50 rounded-xl border border-white/5 space-y-1.5 text-[10px]">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Hash SHA-256:</span>
                      <span className="text-gray-300 font-mono truncate max-w-[240px]">{settlementResult.hash}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Verificación FATF:</span>
                      <span className="text-emerald-400 font-semibold">{settlementResult.fatfVerification}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Estado DIAN:</span>
                      <span className="text-cyan-400 font-semibold">{settlementResult.dianInvoiceStatus}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Latencia Tokio:</span>
                      <span className="text-amber-400 font-semibold">{settlementResult.latency}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-gray-500 space-y-3 my-auto">
                  <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-gray-400">
                    <FileText className="w-6 h-6" />
                  </div>
                  <p className="text-xs">
                    Ejecuta una liquidación en el terminal izquierdo para generar el comprobante fiscal y la atestación legal.
                  </p>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between text-[10px] text-gray-500">
              <span>Auditoría: CockroachDB + ZKP</span>
              <span className="text-emerald-400 font-bold">VASP-FATF HOMOLOGATED</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Motor de Riesgo & Oráculos en Tiempo Real */}
      {activeTab === 'risk_oracles' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-5 rounded-2xl bg-[#0D0E12] border border-amber-500/20">
              <span className="text-[10px] text-gray-500 uppercase block font-bold mb-1">Algoritmo Predictivo de Slippage</span>
              <span className="text-xl font-extrabold text-amber-300">0.02% Promedio</span>
              <p className="text-[10px] text-gray-400 mt-2">
                Monitoreo continuo de profundidad de libro en BTG y Bitso para evitar deslizamientos de precio en grandes volúmenes.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#0D0E12] border border-emerald-500/20">
              <span className="text-[10px] text-gray-500 uppercase block font-bold mb-1">Arbitraje JIT (Just-in-Time)</span>
              <span className="text-xl font-extrabold text-emerald-400">ACTIVADO 24/7</span>
              <p className="text-[10px] text-gray-400 mt-2">
                Captura de spreads cambiarios favorables en microsegundos redistribuidos al margen del comercio local.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-[#0D0E12] border border-cyan-500/20">
              <span className="text-[10px] text-gray-500 uppercase block font-bold mb-1">Nodos de Oráculos Activos</span>
              <span className="text-xl font-extrabold text-cyan-300">Pyth + Switchboard</span>
              <p className="text-[10px] text-gray-400 mt-2">
                Validación de precios multi-fuente con ponderación por volumen e intervalo de confianza matemático.
              </p>
            </div>
          </div>

          {/* Real-time price chart representation */}
          <div className="p-6 rounded-3xl bg-[#0D0E12] border border-white/10">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                  Feeds Cambiarios y de Arbitraje en Tiempo Real
                </h4>
                <p className="text-[10px] text-gray-400">Actualización continua mediante WebSockets sub-segundo</p>
              </div>
              <span className="flex items-center gap-1.5 text-xs text-emerald-400 font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                CONEXIÓN EN VIVO
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { pair: 'COP / USD (TRM)', price: `$${rates.copUsd}`, change: '+0.12%', status: 'ESTABLE' },
                { pair: 'USDC / USD Parity', price: `$${rates.usdcUsd}`, change: '+0.01%', status: 'EXACTO' },
                { pair: 'BRL / USD (PIX)', price: `R$ ${rates.brlUsd}`, change: '-0.05%', status: 'ÓPTIMO' },
                { pair: 'SOL / USD Feed', price: `$${rates.solUsd}`, change: '+1.45%', status: 'RÁPIDO' },
              ].map((item, idx) => (
                <div key={idx} className="p-3.5 rounded-xl bg-black/40 border border-white/5">
                  <span className="text-[10px] text-gray-500 block uppercase font-bold">{item.pair}</span>
                  <span className="text-base font-bold text-white block my-0.5">{item.price}</span>
                  <div className="flex justify-between items-center text-[10px]">
                    <span className="text-emerald-400 font-semibold">{item.change}</span>
                    <span className="text-gray-500">{item.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: FATF Travel Rule & Cumplimiento Regulatorio */}
      {activeTab === 'fatf_compliance' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-3xl bg-[#0D0E12] border border-blue-500/20 space-y-4">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-blue-400" />
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                FATF Travel Rule Compliance Engine
              </h3>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed font-sans">
              Cumplimiento automático de las directrices del <strong className="text-slate-200">Grupo de Acción Financiera Internacional (GAFI / FATF)</strong> para proveedores de servicios de activos virtuales (VASP).
            </p>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between">
                <span className="text-gray-400">Intercambio de Metadatos VASP:</span>
                <span className="text-emerald-400 font-bold">CIFRADO END-TO-END</span>
              </div>
              <div className="p-3 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between">
                <span className="text-gray-400">Verificación ZKP de Contraparte:</span>
                <span className="text-purple-400 font-bold">SIN DIVULGACIÓN DE DATOS</span>
              </div>
              <div className="p-3 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between">
                <span className="text-gray-400">Monitoreo Anti-Lavado (SARLAFT/AML):</span>
                <span className="text-cyan-400 font-bold">AUTOMATIZADO</span>
              </div>
              <div className="p-3 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between">
                <span className="text-gray-400">Integración DIAN Factura Electrónica:</span>
                <span className="text-amber-400 font-bold">CUFE / XML FISCAL</span>
              </div>
            </div>
          </div>

          <div className="p-6 rounded-3xl bg-[#0D0E12] border border-white/10 flex flex-col justify-between">
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">
                Atestación de Soberanía & Privacidad Ética
              </h4>
              <p className="text-[11px] text-gray-400 font-sans leading-relaxed mb-4">
                El sistema utiliza el principio de <strong className="text-slate-200">Ecos de Pensamiento</strong>: los datos sensibles de la intención financiera son efímeros y no se almacenan de manera persistente fuera de los registros contables cifrados exigidos por la ley.
              </p>

              <div className="p-4 rounded-2xl bg-purple-500/5 border border-purple-500/20 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-purple-300">
                  <Fingerprint className="w-4 h-4" />
                  <span>WEBAUTHN + ZKP MERKLE ROOT</span>
                </div>
                <div className="text-[10px] text-gray-400 font-mono break-all">
                  MerkleRoot: 0x9f4b81e2dc603189a01f92e88a0b01c34a9b2c3d4e5f6a7b8c9d0e1f2a3b4c5d
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/5 flex items-center justify-between text-[10px] text-gray-500">
              <span>Jurisdicción: Colombia & LatAm</span>
              <span className="text-emerald-400 font-bold">COMPLIANCE PASSED</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 6: Arquitectura Hexagonal Basada en Eventos con Kafka */}
      {activeTab === 'kafka_architecture' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-[#0D0E12] border border-purple-500/20">
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-2">
              Flujo de Eventos Asíncronos (Apache Kafka + Tokio Core)
            </h4>
            <p className="text-[11px] text-gray-400 font-sans mb-4">
              Desacoplamiento total entre adaptadores bancarios (PSE, PIX, SPEI), motor de riesgo, liquidez y registro final.
            </p>

            {/* Architecture Visual Diagram */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-mono mb-6">
              <div className="p-4 rounded-2xl bg-blue-950/20 border border-blue-500/30 space-y-2">
                <span className="text-[10px] text-blue-400 font-bold block uppercase">1. Adaptadores de Entrada</span>
                <p className="text-[11px] text-gray-300 font-semibold">REST / mTLS Webhooks</p>
                <div className="text-[9.5px] text-gray-400 space-y-0.5">
                  <div>• PSE / Bancolombia Gateway</div>
                  <div>• PIX BACEN Ingress</div>
                  <div>• SPEI Banxico Connector</div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-purple-950/20 border border-purple-500/30 space-y-2">
                <span className="text-[10px] text-purple-400 font-bold block uppercase">2. Kafka Event Bus & Tokio</span>
                <p className="text-[11px] text-purple-300 font-semibold">Rust Tokio Atomic Engine</p>
                <div className="text-[9.5px] text-gray-400 space-y-0.5">
                  <div>• Topic: finops.fiat.ingress</div>
                  <div>• Topic: finops.risk.evaluated</div>
                  <div>• Topic: finops.settlement.committed</div>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-2">
                <span className="text-[10px] text-emerald-400 font-bold block uppercase">3. Adaptadores de Salida</span>
                <p className="text-[11px] text-emerald-300 font-semibold">Ledger & Blockchain</p>
                <div className="text-[9.5px] text-gray-400 space-y-0.5">
                  <div>• BTG Pactual Core Ledger</div>
                  <div>• CockroachDB Transaccional</div>
                  <div>• Solana Network Settlement</div>
                </div>
              </div>
            </div>

            {/* Live Kafka Log Stream */}
            <div className="space-y-2">
              <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold block">
                Stream de Mensajes Kafka en Tiempo Real
              </span>
              <div className="bg-black/60 rounded-2xl border border-white/5 p-3 font-mono text-[11px] space-y-1.5">
                {kafkaEvents.map(evt => (
                  <div key={evt.id} className="flex items-center justify-between py-1 border-b border-white/5 last:border-0">
                    <div className="flex items-center gap-2">
                      <span className="text-purple-400 font-bold">{evt.id}</span>
                      <span className="text-gray-300">{evt.topic}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-emerald-400">{evt.latency}</span>
                      <span className="px-1.5 py-0.2 rounded bg-emerald-500/10 text-emerald-300 text-[9px] font-bold">
                        {evt.status}
                      </span>
                      <span className="text-gray-500 text-[10px]">{evt.timestamp}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: GESTIÓN DE CERTIFICADOS mTLS & CONEXIONES BANCARIAS (RUST CORE) */}
      {activeTab === 'mtls_management' && (
        <LuminaMtlsManager />
      )}
    </div>
  );
};

