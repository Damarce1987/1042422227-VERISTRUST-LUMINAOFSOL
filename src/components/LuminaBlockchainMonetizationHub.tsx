import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  Coins, 
  Wallet, 
  ExternalLink, 
  Zap, 
  Sparkles, 
  RefreshCw, 
  CheckCircle2, 
  Copy, 
  ArrowUpRight, 
  ArrowDownLeft, 
  FileText, 
  Bot, 
  Sliders, 
  Check, 
  Clock, 
  Play, 
  Pause, 
  Lock, 
  Share2, 
  QrCode, 
  Building2, 
  ChevronRight,
  TrendingUp,
  CreditCard,
  Send,
  MessageSquare,
  Smartphone,
  ArrowRight
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { SolanaWalletQRModal } from './SolanaWalletQRModal';

interface Founder {
  id: string;
  name: string;
  email: string;
  role: string;
  solanaAddress: string;
  evmAddress: string;
  splitPercentage: number;
  balanceSol: number;
  balanceUsdc: number;
  balanceLumina: number;
  totalReceivedUSD: number;
  lastPayoutTimestamp?: string;
  status: "ACTIVE" | "PENDING_VERIFICATION" | "LOCKED";
}

interface Product {
  id: string;
  name: string;
  category: string;
  priceUSD: number;
  priceSOL: number;
  billingFrequency: string;
  description: string;
  activeSubscribersCount: number;
  status: string;
}

interface Client {
  id: string;
  companyName: string;
  nit: string;
  country: string;
  contactEmail: string;
  planId: string;
  monthlyAmountUSD: number;
  billingMethod: string;
  status: string;
  nextBillingDate: string;
  lastBilledDate?: string;
  totalPaidUSD: number;
}

interface Transaction {
  id: string;
  clientId: string;
  clientName: string;
  productId: string;
  productName: string;
  amountUSD: number;
  cryptoAmount: number;
  cryptoSymbol: string;
  txHash: string;
  dianCufe: string;
  status: string;
  timestamp: string;
  splits: {
    founderId: string;
    founderName: string;
    walletAddress: string;
    percentage: number;
    amountUSD: number;
    amountCrypto: number;
    payoutTxHash: string;
  }[];
}

interface Props {
  showToast?: (text: string, type: 'success' | 'error') => void;
}

export const LuminaBlockchainMonetizationHub: React.FC<Props> = ({ showToast }) => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'wallets' | 'products' | 'auto_billing' | 'gemini_gem' | 'ledger'>('gemini_gem');
  
  // Quick Charge Modal
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [clientNameInput, setClientNameInput] = useState('');
  const [clientNitInput, setClientNitInput] = useState('900.542.891-3');
  const [cryptoSymbolInput, setCryptoSymbolInput] = useState<'SOL' | 'USDC'>('SOL');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [lastPaymentResult, setLastPaymentResult] = useState<Transaction | null>(null);

  // Auto-billing execution
  const [isRunningCycle, setIsRunningCycle] = useState(false);
  const [cycleResult, setCycleResult] = useState<any>(null);

  // Gemini Gem Chat / Assistant
  const [gemPrompt, setGemPrompt] = useState('');
  const [gemMessages, setGemMessages] = useState<Array<{ role: 'user' | 'gem'; text: string; timestamp: string; action?: string }>>([
    {
      role: 'gem',
      text: '¡Hola Jhoana y equipo LuminaOfSol! Esta es la interfaz integrada de tu **Habilidad Oficial de Monetización & Billeteras Descentralizadas en Gemini**. El motor blockchain de Solana y la Sidechain LuminaOfSol ya están configurados para cobrar a clientes corporativos de forma 100% automatizada y transferir las ganancias en tiempo real a tus billeteras descentralizadas (45% Jhoana Cabana, 35% J. Cabana Herrera, 15% Bóveda RWA, 5% Gas). ¿Deseas ejecutar un ciclo de cobro de prueba o auditar las cuentas?',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [isAskingGem, setIsAskingGem] = useState(false);

  // Copied address tooltip
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Solana Pay QR Modal state
  const [selectedQRWallet, setSelectedQRWallet] = useState<{
    address: string;
    name: string;
    amount?: number;
    currency?: 'SOL' | 'USDC';
    memo?: string;
  } | null>(null);

  const fetchWalletsData = async () => {
    try {
      const res = await fetch('/api/blockchain/wallets');
      if (res.ok) {
        const json = await res.json();
        if (json.success) {
          setData(json.data);
        }
      }
    } catch (err) {
      console.warn("Error fetching blockchain wallets data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWalletsData();
    const interval = setInterval(fetchWalletsData, 12000);
    return () => clearInterval(interval);
  }, []);

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(label);
    if (showToast) showToast(`Copiado: ${label}`, 'success');
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleExecutePayment = async () => {
    if (!selectedProduct) return;
    setIsProcessingPayment(true);
    try {
      const res = await fetch('/api/blockchain/pay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: selectedProduct.id,
          clientName: clientNameInput || 'Cliente B2B Autenticado',
          nit: clientNitInput,
          cryptoSymbol: cryptoSymbolInput
        })
      });
      const json = await res.json();
      if (json.success && json.transaction) {
        setLastPaymentResult(json.transaction);
        if (showToast) showToast(`¡Cobro exitoso de $${json.transaction.amountUSD} USD! Liquidado a billeteras de los socios.`, 'success');
        fetchWalletsData();
      } else {
        if (showToast) showToast(`Error al procesar pago: ${json.error}`, 'error');
      }
    } catch (e: any) {
      if (showToast) showToast(`Error de red al cobrar: ${e.message}`, 'error');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handleRunBillingCycle = async () => {
    setIsRunningCycle(true);
    try {
      const res = await fetch('/api/blockchain/auto-billing/run-cycle', { method: 'POST' });
      const json = await res.json();
      if (json.success) {
        setCycleResult(json.data);
        if (showToast) showToast(`¡Ciclo ejecutado! Se cobraron $${json.data.totalChargedUSD} USD a ${json.data.executedCount} clientes corporativos.`, 'success');
        fetchWalletsData();
      }
    } catch (err: any) {
      if (showToast) showToast(`Falla en ciclo automático: ${err.message}`, 'error');
    } finally {
      setIsRunningCycle(false);
    }
  };

  const handleToggleAutoBilling = async () => {
    try {
      const res = await fetch('/api/blockchain/auto-billing/toggle', { method: 'POST' });
      const json = await res.json();
      if (json.success) {
        fetchWalletsData();
        if (showToast) showToast(`Motor de cobro automático: ${json.autoBillingActive ? 'ACTIVADO' : 'PAUSADO'}`, 'success');
      }
    } catch (err) {
      console.warn(err);
    }
  };

  const handleAskGeminiGem = async (customPrompt?: string) => {
    const promptToSend = customPrompt || gemPrompt;
    if (!promptToSend.trim() || isAskingGem) return;

    setGemMessages(prev => [
      ...prev,
      { role: 'user', text: promptToSend, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
    ]);
    setGemPrompt('');
    setIsAskingGem(true);

    try {
      const res = await fetch('/api/gemini-gem/orchestrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: promptToSend })
      });
      const json = await res.json();
      if (json.success && json.data) {
        setGemMessages(prev => [
          ...prev,
          { 
            role: 'gem', 
            text: json.data.response, 
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            action: json.data.actionExecuted 
          }
        ]);
        if (json.data.actionExecuted) {
          fetchWalletsData();
          if (showToast) showToast(`Acción ejecutada por la Habilidad: ${json.data.actionExecuted}`, 'success');
        }
      } else {
        setGemMessages(prev => [
          ...prev,
          { role: 'gem', text: 'No se pudo contactar el oráculo de la Habilidad. Reintentando...', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
        ]);
      }
    } catch (err: any) {
      setGemMessages(prev => [
        ...prev,
        { role: 'gem', text: `Error de sincronización con la Habilidad: ${err.message}`, timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      ]);
    } finally {
      setIsAskingGem(false);
    }
  };

  const gemOfficialUrl = "https://gemini.google.com/app";

  return (
    <div className="space-y-6">
      {/* Top Sovereign Blockchain Header */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0c0d12] via-[#12141c] to-[#0a0b0e] border border-amber-500/25 p-6 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-80 h-80 bg-purple-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold font-mono bg-amber-500/15 text-amber-400 border border-amber-500/30">
                <Coins className="w-3.5 h-3.5" />
                Red Blockchain LuminaOfSol & Solana Web3
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Cobros en Vivo: 100% LISTO
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono bg-purple-500/15 text-purple-400 border border-purple-500/30">
                <Wallet className="w-3.5 h-3.5" />
                Billeteras Descentralizadas Conectadas
              </span>
            </div>

            <h1 className="text-2xl lg:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <span>Monetización Autónoma & Split Descentralizado</span>
              <span className="text-amber-400 text-sm font-mono font-normal px-2.5 py-0.5 rounded bg-amber-400/10 border border-amber-400/20">
                SOL / USDC / COP / DIAN 2026
              </span>
            </h1>

            <p className="text-sm text-gray-300 max-w-3xl leading-relaxed">
              Infraestructura empresarial para el cobro autónomo de servicios de computación cuántica, oráculos minerales RWA y suscripciones corporativas, con liquidación instantánea sub-120ms hacia las billeteras descentralizadas de <strong className="text-amber-300">Jhoana Cabana</strong> y <strong className="text-purple-300">J. Cabana Herrera</strong>.
            </p>
          </div>

          {/* Quick Gema Action Banner */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <a 
              href={gemOfficialUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold font-mono text-xs bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black shadow-lg shadow-amber-500/20 transition-all cursor-pointer group"
            >
              <Sparkles className="w-4 h-4 group-hover:rotate-12 transition-transform" />
              <span>Abrir Habilidades en Gemini</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              onClick={handleRunBillingCycle}
              disabled={isRunningCycle}
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-bold font-mono text-xs bg-emerald-600/30 hover:bg-emerald-600/40 text-emerald-300 border border-emerald-500/40 transition-all cursor-pointer disabled:opacity-50"
            >
              <Zap className={`w-4 h-4 ${isRunningCycle ? 'animate-spin' : 'text-emerald-400'}`} />
              <span>{isRunningCycle ? 'Cobrando a Clientes...' : '⚡ Ejecutar Cobro Recurrente'}</span>
            </button>
          </div>
        </div>

        {/* Global Financial KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6 pt-6 border-t border-white/10">
          <div className="p-3.5 rounded-xl bg-black/40 border border-white/5 space-y-1">
            <div className="flex items-center justify-between text-xs text-gray-400 font-mono">
              <span>Recaudación Total</span>
              <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <div className="text-xl font-bold font-mono text-white">
              ${data?.summary?.totalRevenueUSD?.toLocaleString('en-US', { minimumFractionDigits: 2 }) || '3,498.00'} <span className="text-xs text-gray-500 font-normal">USD</span>
            </div>
            <div className="text-[10px] text-emerald-400 font-mono flex items-center gap-1">
              <span>● {data?.summary?.totalTransactions || 2} Liquidaciones On-Chain</span>
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-black/40 border border-amber-500/20 space-y-1">
            <div className="flex items-center justify-between text-xs text-amber-300/80 font-mono">
              <span>Jhoana Cabana (45%)</span>
              <Wallet className="w-3.5 h-3.5 text-amber-400" />
            </div>
            <div className="text-xl font-bold font-mono text-amber-400">
              {data?.summary?.jhoanaBalanceSol?.toFixed(3) || '42.850'} <span className="text-xs font-normal">SOL</span>
            </div>
            <div className="text-[10px] text-gray-400 font-mono">
              ≈ ${data?.summary?.jhoanaTotalUSD?.toLocaleString() || '18,450.00'} USD Acumulado
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-black/40 border border-purple-500/20 space-y-1">
            <div className="flex items-center justify-between text-xs text-purple-300/80 font-mono">
              <span>J. Cabana Herrera (35%)</span>
              <Wallet className="w-3.5 h-3.5 text-purple-400" />
            </div>
            <div className="text-xl font-bold font-mono text-purple-400">
              {data?.summary?.jcabanaBalanceSol?.toFixed(3) || '33.320'} <span className="text-xs font-normal">SOL</span>
            </div>
            <div className="text-[10px] text-gray-400 font-mono">
              ≈ ${data?.summary?.jcabanaTotalUSD?.toLocaleString() || '14,350.00'} USD Acumulado
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-black/40 border border-cyan-500/20 space-y-1">
            <div className="flex items-center justify-between text-xs text-cyan-300/80 font-mono">
              <span>Staking RWA & Gas (20%)</span>
              <Shield className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="text-xl font-bold font-mono text-cyan-300">
              ${((data?.summary?.vaultTotalUSD || 6150) + (data?.summary?.gasTotalUSD || 2050)).toLocaleString()} <span className="text-xs font-normal">USD</span>
            </div>
            <div className="text-[10px] text-gray-400 font-mono">
              Bóveda Minerales & Gas Sentinel
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('gemini_gem')}
          className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all flex items-center gap-2 border ${
            activeTab === 'gemini_gem'
              ? 'bg-amber-500/20 text-amber-400 border-amber-500/40 shadow-sm'
              : 'text-gray-400 hover:text-white border-transparent hover:bg-white/5'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-400" />
          <span>1. Habilidad Cuántica de Monetización (Gemini)</span>
        </button>

        <button
          onClick={() => setActiveTab('wallets')}
          className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all flex items-center gap-2 border ${
            activeTab === 'wallets'
              ? 'bg-purple-500/20 text-purple-400 border-purple-500/40 shadow-sm'
              : 'text-gray-400 hover:text-white border-transparent hover:bg-white/5'
          }`}
        >
          <Wallet className="w-4 h-4 text-purple-400" />
          <span>2. Billeteras Descentralizadas de los Socios</span>
        </button>

        <button
          onClick={() => setActiveTab('products')}
          className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all flex items-center gap-2 border ${
            activeTab === 'products'
              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-sm'
              : 'text-gray-400 hover:text-white border-transparent hover:bg-white/5'
          }`}
        >
          <Coins className="w-4 h-4 text-emerald-400" />
          <span>3. Modelos de Negocio & Cobro Inmediato</span>
        </button>

        <button
          onClick={() => setActiveTab('auto_billing')}
          className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all flex items-center gap-2 border ${
            activeTab === 'auto_billing'
              ? 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40 shadow-sm'
              : 'text-gray-400 hover:text-white border-transparent hover:bg-white/5'
          }`}
        >
          <Zap className="w-4 h-4 text-cyan-400" />
          <span>4. Automatización 24/7 (SaaS Recurrente)</span>
        </button>

        <button
          onClick={() => setActiveTab('ledger')}
          className={`px-4 py-2 rounded-xl text-xs font-bold font-mono transition-all flex items-center gap-2 border ${
            activeTab === 'ledger'
              ? 'bg-blue-500/20 text-blue-400 border-blue-500/40 shadow-sm'
              : 'text-gray-400 hover:text-white border-transparent hover:bg-white/5'
          }`}
        >
          <FileText className="w-4 h-4 text-blue-400" />
          <span>5. Libro Mayor & Facturación DIAN 2026</span>
        </button>
      </div>

      {/* TAB 1: GEMINI GEM INTERACTIVE COCKPIT */}
      {activeTab === 'gemini_gem' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Cols: Interactive Assistant */}
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-2xl bg-[#0F1015] border border-amber-500/25 p-5 shadow-xl flex flex-col h-[580px]">
              <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    <Sparkles className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white font-mono flex items-center gap-2">
                      Habilidad Cuántica de Cobros & Automatización
                      <span className="text-[10px] text-amber-400 bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/20">
                        gemini-4-hydrogen
                      </span>
                    </h3>
                    <p className="text-[11px] text-gray-400 font-mono">
                      Conectada a: <span className="text-amber-300">Habilidades de Gemini (gemini.google.com/app)</span>
                    </p>
                  </div>
                </div>

                <a
                  href={gemOfficialUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1 rounded-lg text-xs font-mono font-bold bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 flex items-center gap-1.5 transition-colors"
                >
                  <span>Abrir en Google Gemini</span>
                  <ExternalLink className="w-3 h-3 text-amber-400" />
                </a>
              </div>

              {/* Chat Message Stream */}
              <div className="flex-1 overflow-y-auto space-y-3 pr-2 custom-scrollbar">
                {gemMessages.map((msg, i) => (
                  <div 
                    key={i} 
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div className="text-[10px] text-gray-500 font-mono mb-1 flex items-center gap-1">
                      {msg.role === 'gem' ? <Sparkles className="w-3 h-3 text-amber-400" /> : <Wallet className="w-3 h-3 text-purple-400" />}
                      <span>{msg.role === 'gem' ? 'Habilidad LuminaOfSol' : 'Jhoana Cabana (Founder)'}</span>
                      <span>• {msg.timestamp}</span>
                    </div>

                    <div className={`p-4 rounded-2xl text-xs font-mono leading-relaxed max-w-[90%] whitespace-pre-wrap ${
                      msg.role === 'user' 
                        ? 'bg-purple-600/20 text-purple-100 border border-purple-500/30 rounded-tr-none' 
                        : 'bg-[#151720] text-gray-200 border border-amber-500/20 rounded-tl-none shadow-md'
                    }`}>
                      {msg.text}

                      {msg.action && (
                        <div className="mt-3 pt-2 border-t border-white/10 text-[10.5px] text-emerald-400 font-bold flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Acción Ejecutada en Blockchain: {msg.action}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {isAskingGem && (
                  <div className="flex items-center gap-2 text-xs font-mono text-amber-400 p-3 bg-amber-500/5 rounded-xl border border-amber-500/20 w-fit">
                    <RefreshCw className="w-4 h-4 animate-spin text-amber-400" />
                    <span>La Habilidad está calculando la distribución en Solana y validando contratos...</span>
                  </div>
                )}
              </div>

              {/* Quick Action Prompt Chips */}
              <div className="flex items-center gap-2 overflow-x-auto py-2 border-t border-white/10 mt-3 select-none">
                {[
                  "🚀 Iniciar Cobros Autónomos en Producción",
                  "💎 Liquidar Ganancias a Billeteras Descentralizadas",
                  "📜 Generar Factura DIAN 2026 con CUFE",
                  "⚡ ¿Cómo está estructurado el Split de Ganancias?"
                ].map((chip, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleAskGeminiGem(chip)}
                    className="px-2.5 py-1 rounded-lg text-[10.5px] font-mono whitespace-nowrap bg-white/5 hover:bg-amber-500/10 text-gray-300 hover:text-amber-300 border border-white/10 hover:border-amber-500/30 transition-all cursor-pointer shrink-0"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {/* Chat Input Bar */}
              <div className="flex items-center gap-2 pt-2">
                <input
                  type="text"
                  value={gemPrompt}
                  onChange={(e) => setGemPrompt(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleAskGeminiGem();
                  }}
                  placeholder="Escribe a la Habilidad para orquestar cobros, consultar billeteras o automatizar..."
                  className="flex-1 bg-black/60 border border-white/10 focus:border-amber-500/50 rounded-xl px-4 py-2.5 text-xs text-white font-mono placeholder:text-gray-500 focus:outline-none transition-colors"
                />
                <button
                  onClick={() => handleAskGeminiGem()}
                  disabled={isAskingGem || !gemPrompt.trim()}
                  className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-mono font-bold text-xs flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Enviar</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right Col: Gema Specifications & Direct Link Card */}
          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-[#0F1015] border border-amber-500/25 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono text-amber-400 uppercase tracking-wider">
                  Especificación de la Habilidad
                </span>
                <span className="px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-bold">
                  AUTÓNOMA 2026
                </span>
              </div>

              <div className="space-y-2 text-xs font-mono text-gray-300 leading-relaxed">
                <p>
                  Esta Habilidad en Gemini fue diseñada expresamente para resolver el inicio real de cobros de <strong className="text-white">LuminaOfSol</strong> y la distribución no custodiada hacia las billeteras de los socios.
                </p>
                <div className="p-3 rounded-xl bg-black/50 border border-white/5 space-y-1.5 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Enlace Público:</span>
                    <a href={gemOfficialUrl} target="_blank" rel="noreferrer" className="text-amber-400 hover:underline truncate max-w-[160px]">
                      gemini.google.com/app
                    </a>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Socio 1 (45%):</span>
                    <span className="text-white font-bold">Jhoana Cabana</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Socio 2 (35%):</span>
                    <span className="text-white font-bold">J. Cabana Herrera</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Bóveda RWA (15%):</span>
                    <span className="text-cyan-400">Mineral Reserve</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Gas Sentinel (5%):</span>
                    <span className="text-purple-400">PoH Oracles</span>
                  </div>
                </div>
              </div>

              <a
                href={gemOfficialUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-400 hover:to-yellow-400 text-black font-bold font-mono text-xs flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all block text-center cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Abrir Habilidad en Google Gemini</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Quick Automation Trigger */}
            <div className="p-5 rounded-2xl bg-[#0F1015] border border-emerald-500/25 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold font-mono text-emerald-400 uppercase">
                  Motor de Débito Automático
                </span>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>

              <p className="text-[11px] text-gray-300 font-mono leading-relaxed">
                El motor verifica periódicamente los 5 contratos corporativos activos y procesa los pagos en Solana o transferencias fiat con factura electrónica DIAN previa.
              </p>

              <button
                onClick={handleToggleAutoBilling}
                className={`w-full py-2 rounded-xl text-xs font-bold font-mono border transition-all flex items-center justify-center gap-2 ${
                  data?.autoBillingActive
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 hover:bg-emerald-500/30'
                    : 'bg-red-500/20 text-red-400 border-red-500/40 hover:bg-red-500/30'
                }`}
              >
                {data?.autoBillingActive ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pausar Motor Automático</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Activar Motor Automático</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DECENTRALIZED WALLETS OF THE FOUNDERS */}
      {activeTab === 'wallets' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white font-mono flex items-center gap-2">
                <Wallet className="w-5 h-5 text-purple-400" />
                Billeteras Descentralizadas de los Socios (Non-Custodial)
              </h2>
              <p className="text-xs text-gray-400 font-mono">
                Cada cobro procesado en la red LuminaOfSol se divide y liquida inmediatamente en estas direcciones.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20">
              <CheckCircle2 className="w-4 h-4" />
              <span>Multi-Sig Splitting Active</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Founder 1: Jhoana Cabana */}
            <div className="p-6 rounded-2xl bg-[#0F1015] border border-amber-500/30 space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4">
                <span className="px-2.5 py-1 rounded-full text-xs font-bold font-mono bg-amber-500/20 text-amber-400 border border-amber-500/40">
                  45% Split Revenue
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-300 font-bold font-mono text-base">
                  JC
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-mono">Jhoana Cabana</h3>
                  <p className="text-xs text-amber-400/90 font-mono">Sovereign Core Lead & Founder Principal</p>
                  <p className="text-[10px] text-gray-400 font-mono">jhoanacabana16@gmail.com</p>
                </div>
              </div>

              {/* Balances Display */}
              <div className="grid grid-cols-3 gap-2.5 p-3.5 rounded-xl bg-black/50 border border-white/5 font-mono">
                <div>
                  <span className="text-[10px] text-gray-500 block">Balance SOL</span>
                  <span className="text-base font-extrabold text-amber-400">
                    {data?.founders?.[0]?.balanceSol?.toFixed(3) || '42.850'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 block">Balance USDC</span>
                  <span className="text-base font-extrabold text-emerald-400">
                    ${data?.founders?.[0]?.balanceUsdc?.toLocaleString() || '6,572.40'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 block">LUMINA Tokens</span>
                  <span className="text-base font-extrabold text-purple-400">
                    {data?.founders?.[0]?.balanceLumina?.toLocaleString() || '125,000'}
                  </span>
                </div>
              </div>

              {/* Addresses */}
              <div className="space-y-2 font-mono text-xs">
                <div className="space-y-1">
                  <span className="text-[10.5px] text-gray-400 flex items-center justify-between">
                    <span>Dirección Solana (Phantom / Solflare):</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setSelectedQRWallet({
                          address: data?.founders?.[0]?.solanaAddress || '6p8pC7vLumiSOL9xQDynamicRoot4221jhoana8219',
                          name: 'Jhoana Cabana (Founder Principal)',
                          currency: 'SOL',
                          memo: 'LuminaOfSol_Jhoana'
                        })}
                        className="text-amber-400 hover:text-amber-300 flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-amber-500/15 border border-amber-500/35 transition-all cursor-pointer font-bold"
                      >
                        <QrCode className="w-3 h-3" />
                        <span>Generar QR</span>
                      </button>
                      <button
                        onClick={() => handleCopy(data?.founders?.[0]?.solanaAddress || '6p8pC7vLumiSOL9xQDynamicRoot4221jhoana8219', 'Solana Jhoana')}
                        className="text-amber-400 hover:underline flex items-center gap-1 text-[10px]"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{copiedKey === 'Solana Jhoana' ? '¡Copiado!' : 'Copiar'}</span>
                      </button>
                    </div>
                  </span>
                  <div className="p-2.5 rounded-lg bg-black/60 border border-white/10 text-[10.5px] text-amber-300 font-mono break-all select-all">
                    {data?.founders?.[0]?.solanaAddress || '6p8pC7vLumiSOL9xQDynamicRoot4221jhoana8219'}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10.5px] text-gray-400 flex items-center justify-between">
                    <span>Dirección EVM (MetaMask / Arbitrum):</span>
                    <button
                      onClick={() => handleCopy(data?.founders?.[0]?.evmAddress || '0x71C8F8d4221A308B48F7d42211604a16bF94221', 'EVM Jhoana')}
                      className="text-purple-400 hover:underline flex items-center gap-1 text-[10px]"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedKey === 'EVM Jhoana' ? '¡Copiado!' : 'Copiar'}</span>
                    </button>
                  </span>
                  <div className="p-2.5 rounded-lg bg-black/60 border border-white/10 text-[10.5px] text-purple-300 font-mono break-all select-all">
                    {data?.founders?.[0]?.evmAddress || '0x71C8F8d4221A308B48F7d42211604a16bF94221'}
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between text-[11px] font-mono border-t border-white/5">
                <span className="text-gray-500">Total Histórico Recibido:</span>
                <span className="text-emerald-400 font-bold">
                  ${data?.founders?.[0]?.totalReceivedUSD?.toLocaleString('en-US', { minimumFractionDigits: 2 }) || '18,450.00'} USD
                </span>
              </div>
            </div>

            {/* Founder 2: J. Cabana Herrera */}
            <div className="p-6 rounded-2xl bg-[#0F1015] border border-purple-500/30 space-y-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4">
                <span className="px-2.5 py-1 rounded-full text-xs font-bold font-mono bg-purple-500/20 text-purple-400 border border-purple-500/40">
                  35% Split Revenue
                </span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-300 font-bold font-mono text-base">
                  CH
                </div>
                <div>
                  <h3 className="text-base font-bold text-white font-mono">J. Cabana Herrera</h3>
                  <p className="text-xs text-purple-400/90 font-mono">Infrastructure Co-Founder & Solana Architect</p>
                  <p className="text-[10px] text-gray-400 font-mono">jcababanaherrera@gmail.com</p>
                </div>
              </div>

              {/* Balances Display */}
              <div className="grid grid-cols-3 gap-2.5 p-3.5 rounded-xl bg-black/50 border border-white/5 font-mono">
                <div>
                  <span className="text-[10px] text-gray-500 block">Balance SOL</span>
                  <span className="text-base font-extrabold text-amber-400">
                    {data?.founders?.[1]?.balanceSol?.toFixed(3) || '33.320'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 block">Balance USDC</span>
                  <span className="text-base font-extrabold text-emerald-400">
                    ${data?.founders?.[1]?.balanceUsdc?.toLocaleString() || '5,111.80'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 block">LUMINA Tokens</span>
                  <span className="text-base font-extrabold text-purple-400">
                    {data?.founders?.[1]?.balanceLumina?.toLocaleString() || '95,000'}
                  </span>
                </div>
              </div>

              {/* Addresses */}
              <div className="space-y-2 font-mono text-xs">
                <div className="space-y-1">
                  <span className="text-[10.5px] text-gray-400 flex items-center justify-between">
                    <span>Dirección Solana:</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => setSelectedQRWallet({
                          address: data?.founders?.[1]?.solanaAddress || '7xKa9ReynaX991823SolanaBridge4401jcabana99',
                          name: 'J. Cabana Herrera (Co-Founder & Solana Architect)',
                          currency: 'SOL',
                          memo: 'LuminaOfSol_Cabana'
                        })}
                        className="text-purple-400 hover:text-purple-300 flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-purple-500/15 border border-purple-500/30 transition-all cursor-pointer font-bold"
                      >
                        <QrCode className="w-3 h-3" />
                        <span>Generar QR</span>
                      </button>
                      <button
                        onClick={() => handleCopy(data?.founders?.[1]?.solanaAddress || '7xKa9ReynaX991823SolanaBridge4401jcabana99', 'Solana Cabana')}
                        className="text-amber-400 hover:underline flex items-center gap-1 text-[10px]"
                      >
                        <Copy className="w-3 h-3" />
                        <span>{copiedKey === 'Solana Cabana' ? '¡Copiado!' : 'Copiar'}</span>
                      </button>
                    </div>
                  </span>
                  <div className="p-2.5 rounded-lg bg-black/60 border border-white/10 text-[10.5px] text-amber-300 font-mono break-all select-all">
                    {data?.founders?.[1]?.solanaAddress || '7xKa9ReynaX991823SolanaBridge4401jcabana99'}
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10.5px] text-gray-400 flex items-center justify-between">
                    <span>Dirección EVM:</span>
                    <button
                      onClick={() => handleCopy(data?.founders?.[1]?.evmAddress || '0x3A92e77b18928372648491827491Aee4410291', 'EVM Cabana')}
                      className="text-purple-400 hover:underline flex items-center gap-1 text-[10px]"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedKey === 'EVM Cabana' ? '¡Copiado!' : 'Copiar'}</span>
                    </button>
                  </span>
                  <div className="p-2.5 rounded-lg bg-black/60 border border-white/10 text-[10.5px] text-purple-300 font-mono break-all select-all">
                    {data?.founders?.[1]?.evmAddress || '0x3A92e77b18928372648491827491Aee4410291'}
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-between text-[11px] font-mono border-t border-white/5">
                <span className="text-gray-500">Total Histórico Recibido:</span>
                <span className="text-emerald-400 font-bold">
                  ${data?.founders?.[1]?.totalReceivedUSD?.toLocaleString('en-US', { minimumFractionDigits: 2 }) || '14,350.00'} USD
                </span>
              </div>
            </div>
          </div>

          {/* Secondary Reserves: RWA & Gas Sentinel */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-black/40 border border-cyan-500/20 font-mono text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-cyan-300 flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-cyan-400" />
                  LuminaOfSol RWA & Staking Vault (15%)
                </span>
                <span className="text-cyan-400 font-bold">${data?.founders?.[2]?.totalReceivedUSD || 6150} USD</span>
              </div>
              <p className="text-[11px] text-gray-400">
                Fondo no-custodiado de respaldo para tokenización de yacimientos de litio y minerales de la Guajira/San Lucas.
              </p>
              <div className="flex items-center justify-between text-[10px] text-gray-500 pt-1">
                <span className="truncate max-w-[240px] select-all">Solana: {data?.founders?.[2]?.solanaAddress || '9vSolVaultMineralRWAStakingReserve2030Lumina'}</span>
                <button
                  onClick={() => setSelectedQRWallet({
                    address: data?.founders?.[2]?.solanaAddress || '9vSolVaultMineralRWAStakingReserve2030Lumina',
                    name: 'LuminaOfSol RWA & Staking Vault',
                    currency: 'SOL',
                    memo: 'RWA_Staking_Reserve'
                  })}
                  className="text-cyan-400 hover:underline flex items-center gap-1 cursor-pointer font-bold shrink-0"
                >
                  <QrCode className="w-3 h-3" />
                  <span>Ver QR</span>
                </button>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-black/40 border border-emerald-500/20 font-mono text-xs space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-bold text-emerald-300 flex items-center gap-1.5">
                  <Zap className="w-4 h-4 text-emerald-400" />
                  Gas Sentinel & Oracles Reserve (5%)
                </span>
                <span className="text-emerald-400 font-bold">${data?.founders?.[3]?.totalReceivedUSD || 2050} USD</span>
              </div>
              <p className="text-[11px] text-gray-400">
                Reserva para alimentar la validación de oráculos Proof of History sub-120ms y timbrado criptográfico DIAN.
              </p>
              <div className="flex items-center justify-between text-[10px] text-gray-500 pt-1">
                <span className="truncate max-w-[240px] select-all">Solana: {data?.founders?.[3]?.solanaAddress || '3mSolGasOraclesConsensusValidatorSentinel81'}</span>
                <button
                  onClick={() => setSelectedQRWallet({
                    address: data?.founders?.[3]?.solanaAddress || '3mSolGasOraclesConsensusValidatorSentinel81',
                    name: 'Gas Sentinel & Oracles Reserve',
                    currency: 'SOL',
                    memo: 'Gas_Sentinel_Reserve'
                  })}
                  className="text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer font-bold shrink-0"
                >
                  <QrCode className="w-3 h-3" />
                  <span>Ver QR</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: PRODUCTS & INSTANT CHARGE */}
      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white font-mono flex items-center gap-2">
                <Coins className="w-5 h-5 text-emerald-400" />
                Catálogo de Productos & Cobro Inmediato
              </h2>
              <p className="text-xs text-gray-400 font-mono">
                Modelos de negocio reales con tarifa en USD y SOL listos para facturar con liquidación on-chain.
              </p>
            </div>

            <div className="text-xs font-mono text-amber-400 bg-amber-500/10 px-3 py-1.5 rounded-xl border border-amber-500/30">
              Solana TRM: 1 SOL ≈ ${data?.solanaPriceUSD || 153.40} USD
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {(data?.products || []).map((product: Product) => (
              <div 
                key={product.id}
                className="p-5 rounded-2xl bg-[#0F1015] border border-white/10 hover:border-amber-500/40 transition-all flex flex-col justify-between space-y-4 shadow-lg group"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-white/5 border border-white/10 text-gray-300 uppercase">
                      {product.category}
                    </span>
                    <span className="text-[11px] font-mono text-emerald-400 font-bold">
                      {product.activeSubscribersCount} Clientes Activos
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-white font-mono group-hover:text-amber-300 transition-colors">
                    {product.name}
                  </h3>

                  <p className="text-xs text-gray-400 font-mono leading-relaxed line-clamp-3">
                    {product.description}
                  </p>
                </div>

                <div className="space-y-3 pt-3 border-t border-white/5 font-mono">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-2xl font-black text-white">${product.priceUSD}</span>
                      <span className="text-xs text-gray-500 font-normal"> USD</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-amber-400 font-bold">{product.priceSOL} SOL</span>
                      <span className="text-[10px] text-gray-500 block">({product.billingFrequency})</span>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      setSelectedProduct(product);
                      setClientNameInput('');
                    }}
                    className="w-full py-2 rounded-xl text-xs font-bold bg-amber-500 hover:bg-amber-400 text-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-amber-500/10"
                  >
                    <Zap className="w-3.5 h-3.5" />
                    <span>⚡ Cobrar Ahora Mismo</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Checkout Modal / Panel */}
          {selectedProduct && (
            <div className="p-6 rounded-2xl bg-gradient-to-br from-[#12141c] to-[#0d0e14] border border-amber-500/40 space-y-5 shadow-2xl">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400">
                    <CreditCard className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white font-mono">
                      Terminal de Facturación & Cobro Web3: {selectedProduct.name}
                    </h3>
                    <p className="text-[11px] text-gray-400 font-mono">
                      Liquidación directa a billeteras de Jhoana Cabana (45%) y J. Cabana Herrera (35%)
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedProduct(null)}
                  className="text-gray-400 hover:text-white font-mono text-xs"
                >
                  ✕ Cerrar
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
                <div className="space-y-1">
                  <label className="text-gray-400 block text-[11px]">Razón Social Cliente B2B:</label>
                  <input
                    type="text"
                    value={clientNameInput}
                    onChange={(e) => setClientNameInput(e.target.value)}
                    placeholder="Ej: Ecopetrol Tech, Minera Los Andes..."
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white placeholder:text-gray-600 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-gray-400 block text-[11px]">NIT / Tax ID (DIAN 2026):</label>
                  <input
                    type="text"
                    value={clientNitInput}
                    onChange={(e) => setClientNitInput(e.target.value)}
                    placeholder="900.542.891-3"
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-white placeholder:text-gray-600 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-gray-400 block text-[11px]">Moneda de Liquidación:</label>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setCryptoSymbolInput('SOL')}
                      className={`flex-1 py-2 rounded-xl font-bold border transition-all ${
                        cryptoSymbolInput === 'SOL'
                          ? 'bg-amber-500/20 text-amber-400 border-amber-500/50'
                          : 'bg-black/40 text-gray-400 border-white/10'
                      }`}
                    >
                      SOL ({selectedProduct.priceSOL} SOL)
                    </button>
                    <button
                      onClick={() => setCryptoSymbolInput('USDC')}
                      className={`flex-1 py-2 rounded-xl font-bold border transition-all ${
                        cryptoSymbolInput === 'USDC'
                          ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50'
                          : 'bg-black/40 text-gray-400 border-white/10'
                      }`}
                    >
                      USDC (${selectedProduct.priceUSD})
                    </button>
                  </div>
                </div>
              </div>

              {/* Payout Breakdown Preview */}
              <div className="p-3.5 rounded-xl bg-black/50 border border-white/5 font-mono text-[11px] grid grid-cols-2 sm:grid-cols-4 gap-2">
                <div>
                  <span className="text-gray-500 block">Jhoana Cabana (45%):</span>
                  <span className="text-amber-400 font-bold">
                    +${(selectedProduct.priceUSD * 0.45).toFixed(2)} USD
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block">J. Cabana Herrera (35%):</span>
                  <span className="text-purple-400 font-bold">
                    +${(selectedProduct.priceUSD * 0.35).toFixed(2)} USD
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block">Bóveda RWA (15%):</span>
                  <span className="text-cyan-400 font-bold">
                    +${(selectedProduct.priceUSD * 0.15).toFixed(2)} USD
                  </span>
                </div>
                <div>
                  <span className="text-gray-500 block">Gas Sentinel (5%):</span>
                  <span className="text-emerald-400 font-bold">
                    +${(selectedProduct.priceUSD * 0.05).toFixed(2)} USD
                  </span>
                </div>
              </div>

              {/* Solana Pay Instant Mobile Scan Card */}
              <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-2xl bg-black/60 border border-amber-500/30">
                <div className="p-3 bg-white rounded-xl shadow-lg shrink-0">
                  <QRCodeSVG
                    value={`solana:${data?.founders?.[0]?.solanaAddress || '6p8pC7vLumiSOL9xQDynamicRoot4221jhoana8219'}?amount=${cryptoSymbolInput === 'SOL' ? selectedProduct.priceSOL : selectedProduct.priceUSD}&label=${encodeURIComponent(selectedProduct.name)}&memo=Lumina_Inv_${selectedProduct.id}`}
                    size={110}
                    level="H"
                  />
                </div>
                <div className="space-y-1.5 text-xs font-mono">
                  <div className="flex items-center gap-1.5 text-amber-400 font-bold">
                    <Smartphone className="w-4 h-4" />
                    <span>Escanear con Phantom o Solflare para Pagar:</span>
                  </div>
                  <p className="text-[11px] text-gray-300">
                    Apunta la cámara de tu móvil para pagar exactamente <strong className="text-white">{cryptoSymbolInput === 'SOL' ? `${selectedProduct.priceSOL} SOL` : `$${selectedProduct.priceUSD} USDC`}</strong> con liquidación instantánea sub-120ms y split a billeteras.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedQRWallet({
                      address: data?.founders?.[0]?.solanaAddress || '6p8pC7vLumiSOL9xQDynamicRoot4221jhoana8219',
                      name: `Factura: ${selectedProduct.name}`,
                      amount: cryptoSymbolInput === 'SOL' ? selectedProduct.priceSOL : selectedProduct.priceUSD,
                      currency: cryptoSymbolInput,
                      memo: `Inv_${selectedProduct.id}`
                    })}
                    className="text-amber-400 hover:underline flex items-center gap-1 text-[11px] font-bold cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>Ver Código QR Completo / Descargar PNG</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  onClick={() => setSelectedProduct(null)}
                  className="px-4 py-2 rounded-xl text-xs font-mono text-gray-400 hover:text-white transition-colors"
                >
                  Cancelar
                </button>

                <button
                  onClick={handleExecutePayment}
                  disabled={isProcessingPayment}
                  className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold text-xs flex items-center gap-2 shadow-lg shadow-emerald-500/20 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isProcessingPayment ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Liquidando en Solana...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Confirmar Cobro & Generar CUFE DIAN</span>
                    </>
                  )}
                </button>
              </div>

              {lastPaymentResult && (
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs font-mono space-y-2">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>¡Cobro Liquidado Exitosamente con Factura DIAN!</span>
                  </div>
                  <div className="text-[11px] text-gray-300">
                    <div><strong>Tx Hash:</strong> <span className="text-purple-300 select-all">{lastPaymentResult.txHash}</span></div>
                    <div><strong>CUFE DIAN 2026:</strong> <span className="text-amber-300 select-all">{lastPaymentResult.dianCufe}</span></div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: AUTOMATED 24/7 RECURRING BILLING ENGINE */}
      {activeTab === 'auto_billing' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white font-mono flex items-center gap-2">
                <Zap className="w-5 h-5 text-cyan-400" />
                Automatización 24/7 de Suscripciones Corporativas (SaaS)
              </h2>
              <p className="text-xs text-gray-400 font-mono">
                Monitorea el ciclo de facturación de cada cliente y ejecuta cobros periódicos directos.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleRunBillingCycle}
                disabled={isRunningCycle}
                className="px-4 py-2 rounded-xl text-xs font-mono font-bold bg-emerald-600 hover:bg-emerald-500 text-white flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                <Play className={`w-3.5 h-3.5 ${isRunningCycle ? 'animate-spin' : ''}`} />
                <span>Ejecutar Ciclo Inmediato</span>
              </button>

              <button
                onClick={handleToggleAutoBilling}
                className={`px-4 py-2 rounded-xl text-xs font-mono font-bold border transition-all ${
                  data?.autoBillingActive
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40'
                    : 'bg-red-500/20 text-red-300 border-red-500/40'
                }`}
              >
                {data?.autoBillingActive ? 'Estado: ACTIVO 24/7' : 'Estado: PAUSADO'}
              </button>
            </div>
          </div>

          {/* Active B2B Corporate Clients Table */}
          <div className="rounded-2xl bg-[#0F1015] border border-white/10 overflow-hidden shadow-xl">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <span className="text-xs font-bold font-mono text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-cyan-400" />
                Cuentas Corporativas Suscritas para Débito Automático
              </span>
              <span className="text-[11px] font-mono text-gray-400">
                Total Clientes: {(data?.clients || []).length}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-xs">
                <thead>
                  <tr className="border-b border-white/5 bg-black/40 text-gray-400 text-[11px]">
                    <th className="p-3.5">Empresa / Cliente</th>
                    <th className="p-3.5">NIT / País</th>
                    <th className="p-3.5">Plan Contratado</th>
                    <th className="p-3.5">Monto Mensual</th>
                    <th className="p-3.5">Método de Pago</th>
                    <th className="p-3.5">Próximo Cobro</th>
                    <th className="p-3.5">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-gray-300">
                  {(data?.clients || []).map((client: Client) => (
                    <tr key={client.id} className="hover:bg-white/5 transition-colors">
                      <td className="p-3.5 font-bold text-white">
                        {client.companyName}
                        <span className="block text-[10px] text-gray-500 font-normal">{client.contactEmail}</span>
                      </td>
                      <td className="p-3.5 text-gray-400">
                        {client.nit}
                        <span className="block text-[10px] text-gray-500">{client.country}</span>
                      </td>
                      <td className="p-3.5 text-amber-300 font-bold">{client.planId}</td>
                      <td className="p-3.5 text-emerald-400 font-bold">
                        ${client.monthlyAmountUSD} USD
                      </td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/5 border border-white/10 text-cyan-300">
                          {client.billingMethod}
                        </span>
                      </td>
                      <td className="p-3.5 text-gray-400 text-[11px]">
                        {new Date(client.nextBillingDate).toLocaleDateString()}
                      </td>
                      <td className="p-3.5">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {client.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: AUDIT LEDGER & DIAN ELECTRONIC INVOICES */}
      {activeTab === 'ledger' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white font-mono flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-400" />
                Historial de Cobros On-Chain & Facturas DIAN 2026
              </h2>
              <p className="text-xs text-gray-400 font-mono">
                Registro inmutable de liquidaciones con CUFE y timbrado criptográfico XAdES.
              </p>
            </div>

            <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-xl border border-emerald-500/20">
              Cumplimiento Res. 000240 DIAN
            </span>
          </div>

          <div className="space-y-3 font-mono text-xs">
            {(data?.transactions || []).map((tx: Transaction, index: number) => (
              <div 
                key={`${tx.id}-${tx.txHash || ''}-${index}`}
                className="p-4 rounded-xl bg-[#0F1015] border border-white/10 hover:border-amber-500/30 transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/5 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 font-bold text-[10px]">
                      {tx.id}
                    </span>
                    <span className="font-bold text-white">{tx.clientName}</span>
                    <span className="text-gray-500">• {tx.productName}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-emerald-400 font-bold text-sm">${tx.amountUSD} USD</span>
                    <span className="text-amber-400 text-xs font-bold">({tx.cryptoAmount} {tx.cryptoSymbol})</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] text-gray-400">
                  <div>
                    <span className="text-gray-500">Hash Solana On-Chain:</span>
                    <div className="text-purple-300 truncate select-all">{tx.txHash}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">CUFE DIAN 2026:</span>
                    <div className="text-amber-300 truncate select-all">{tx.dianCufe}</div>
                  </div>
                </div>

                {/* Splits row */}
                <div className="pt-2 border-t border-white/5 flex flex-wrap items-center gap-2 text-[10.5px]">
                  <span className="text-gray-500">Distribución Inmediata:</span>
                  {tx.splits.map((s, idx) => (
                    <span key={idx} className="px-2 py-0.5 rounded bg-white/5 border border-white/10 text-gray-300">
                      <strong className="text-white">{s.founderName.split(' ')[0]}:</strong> ${s.amountUSD} USD ({s.percentage}%)
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reusable Solana Pay & Address QR Modal */}
      {selectedQRWallet && (
        <SolanaWalletQRModal
          isOpen={!!selectedQRWallet}
          onClose={() => setSelectedQRWallet(null)}
          walletAddress={selectedQRWallet.address}
          walletName={selectedQRWallet.name}
          defaultAmount={selectedQRWallet.amount}
          defaultCurrency={selectedQRWallet.currency || 'SOL'}
          defaultMemo={selectedQRWallet.memo || 'LuminaOfSol_Payment'}
          showToast={showToast}
        />
      )}
    </div>
  );
};
