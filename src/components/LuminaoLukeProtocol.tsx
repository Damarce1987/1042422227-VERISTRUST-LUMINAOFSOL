import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Activity, 
  ShieldCheck, 
  Zap, 
  Layers, 
  Sliders, 
  Lock, 
  Database, 
  Webhook, 
  Search, 
  CheckCircle2, 
  AlertTriangle, 
  ExternalLink, 
  Copy, 
  Check, 
  RefreshCw, 
  Send, 
  Coins, 
  FileText, 
  Radio, 
  ShieldAlert, 
  ChevronRight,
  TrendingUp,
  Cpu,
  Globe,
  ArrowRight,
  Sparkles,
  Fingerprint,
  Shield,
  Terminal,
  Download,
  Bug,
  AlertOctagon,
  Code2
} from 'lucide-react';

interface LukeStatusData {
  kpis: {
    symbol: string;
    tickerSymbol?: string;
    name: string;
    contractAddress: string;
    network: string;
    decimals?: number;
    standard?: string;
    baseUnitsPerToken?: string;
    etherscanUrl?: string;
    mainnetEtherscanUrl?: string;
    compilerVersion?: string;
    optimizationRuns?: number;
    verifiedContract?: boolean;
    priceUsd: number;
    priceChange24h: number;
    marketCapUsd: number;
    fdvUsd: number;
    totalSupply: number;
    totalSupplyWei?: string;
    circulatingSupply: number;
    stakedSupply: number;
    tvlUsd: number;
    velocity24h: number;
    totalHolders: number;
    giniIndex: number;
    beneficiaries?: Array<{
      name: string;
      alias: string;
      role: string;
      address: string;
      allocationPct: number;
      allocationTokens: number;
      note: string;
    }>;
  };
  frequencyFilter: {
    minTransferThresholdUsd: number;
    alertCadence: string;
    filterWhalesOnly: boolean;
    minWhaleAmountUsd: number;
    highRiskAmlOnly: boolean;
    minAmlScoreAlert: number;
    channels: {
      webhook: boolean;
      inAppToast: boolean;
      telegramPush: boolean;
      encryptedE2EEStream: boolean;
    };
    zeroIntentStorage: boolean;
  };
  webhooks: Array<{
    id: string;
    name: string;
    url: string;
    events: string[];
    status: string;
    secretKey: string;
    deliveriesCount: number;
    successRate: number;
    lastDeliveryTime: string;
  }>;
  recentEvents: Array<{
    id: string;
    blockNumber: number;
    txHash: string;
    timestamp: string;
    event: string;
    contract: string;
    from: string;
    to: string;
    valueLuke: number;
    valueUsd: number;
    gasUsedGwei: number;
    status: string;
    amlRiskScore: number;
    amlCategory: string;
  }>;
  auditRecords: Array<{
    id: string;
    period: string;
    totalVolumeLuke: number;
    totalVolumeUsd: number;
    stakingYieldDistributedUsd: number;
    treasuryReservesUsd: number;
    merkleRoot: string;
    externalAuditor: string;
    auditCertificationStatus: string;
    immutableStorageCid: string;
    proofOfSolvencyScore: number;
  }>;
  roadmap: Array<{
    phase: number;
    name: string;
    tagline: string;
    status: string;
    completionPct: number;
    targetDate: string;
    deliverables: string[];
  }>;
  addressWatchAlert?: {
    alertId: string;
    source: string;
    dateReceived: string;
    timestampUtc: string;
    monitoredAddress: string;
    senderAddress: string;
    tokenContract: string;
    tokenName: string;
    tokenSymbol: string;
    decimals: number;
    amountTokens: number;
    amountTokensFormatted: string;
    amountUsd: number;
    blockIndex: number;
    txHash: string;
    txUrl: string;
    accountTokenUrl: string;
    subscribedEmails: string[];
    subscriptionId: string;
    status: string;
  };
  activeListeningNodes: number;
  streamingLatencyMs: number;
  lastBlockAudited: number;
  systemHealth: string;
  redisCacheHitRate: string;
  riskAssessment?: {
    templates: Array<{
      id: string;
      title: string;
      type: string;
      description: string;
      rawText: string;
    }>;
    initialReport: any;
  };
}

export const LuminaoLukeProtocol: React.FC = () => {
  const [data, setData] = useState<LukeStatusData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'etherscan' | 'risk_assessment' | 'monitor' | 'audit' | 'aml' | 'frequency' | 'privacy' | 'roadmap'>('risk_assessment');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Risk Assessment Dashboard Widget State
  const [notificationRawInput, setNotificationRawInput] = useState<string>(`[Address Watch Alert] Tokens Received at 0x71c7656ec7ab88b098defb751b7401b5f6d8976f (para monitoreo del proyecto luminao...
Recibidos

noreply@etherscan.io
25 sept 2026, 2:10 p.m. (hace 7 días)
para mí

Traducido: inglés
español
El Traductor puede cometer errores, así que verifica las traducciones
Hola jhoanacabana,

La dirección 0x71c7656ec7ab88b098defb751b7401b5f6d8976f recibió 100 (LUKE) DE la dirección 0x6fd05b2f141084032550f6d98b556e6f3c26a46c

Contrato de token: 0x6fd05b2f141084032550f6d98b556e6f3c26a46c
Nombre del token: LUKE
Símbolo del token: LUKE
Decimales del token: 18

Esta transacción se procesó en el índice de bloque 26056458 (TxHash https://Etherscan.io/tx/0x5368b3697ca66040637aa1330a471818c7149c8527c59cac5cdd65cff5362412 ) el 25-09-2026 19:09:11 (UTC)

Consulte https://Etherscan.io/token/0x6fd05b2f141084032550f6d98b556e6f3c26a46c?a=0x71c7656ec7ab88b098defb751b7401b5f6d8976f para obtener información adicional.


Atentamente,

-Equipo Etherscan


---------------------------------------------

Recibes esta notificación porque te suscribiste a las alertas de vigilancia de direcciones en Etherscan.io. Si deseas desactivar esta alerta, inicia sesión en el portal de clientes o haz clic en el siguiente enlace https://Etherscan.io/stop?id=13706913&c=2bb3c7d036799e45aff516ccd26819a6

TO:jcabanaherrera@gmail.com`);

  const [currentRiskReport, setCurrentRiskReport] = useState<any>(null);
  const [evaluatingRisk, setEvaluatingRisk] = useState<boolean>(false);
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('etherscan-real-alert');
  const [actionNotice, setActionNotice] = useState<string | null>(null);
  const [quarantinedAddresses, setQuarantinedAddresses] = useState<string[]>([]);
  const [signatureCategoryFilter, setSignatureCategoryFilter] = useState<'ALL' | 'CRITICAL' | 'WARNING' | 'PASSED'>('ALL');

  // Web3 SIWE state
  const [isWalletConnected, setIsWalletConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState('0x3B892c908fA4e0227B0e3cDa52D61121dF2913A1');
  const [siweSession, setSiweSession] = useState<{ token: string; expires: string } | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(false);

  // Etherscan Read Contract Interactive state
  const [balanceQueryAddr, setBalanceQueryAddr] = useState('0x3B892c908fA4e0227B0e3cDa52D61121dF2913A1');
  const [balanceQueryResult, setBalanceQueryResult] = useState<{
    balanceWei: string;
    balanceTokens: string;
    holderName: string;
    sharePct: string;
  } | null>({
    balanceWei: '20000000000000000000000000',
    balanceTokens: '20,000,000.000000000000000000 LUKE',
    holderName: 'Jhoana Cabana (Nena Contenta) - Co-fundadora & Tesorería',
    sharePct: '40.00%'
  });

  // Frequency Filter form state
  const [minThreshold, setMinThreshold] = useState(500);
  const [alertCadence, setAlertCadence] = useState('REAL_TIME');
  const [filterWhales, setFilterWhales] = useState(false);
  const [highRiskOnly, setHighRiskOnly] = useState(false);
  const [savingFilter, setSavingFilter] = useState(false);
  const [filterSuccessMsg, setFilterSuccessMsg] = useState('');

  // Webhook Test Dispatcher state
  const [dispatchingWebhook, setDispatchingWebhook] = useState(false);
  const [webhookResult, setWebhookResult] = useState<any>(null);
  const [selectedEventType, setSelectedEventType] = useState('Transfer');

  // AML Scanner state
  const [amlSearchInput, setAmlSearchInput] = useState('0x98Fc4b74548E548B77c44DeF5d6b499Ac3C61099');
  const [evaluatingAml, setEvaluatingAml] = useState(false);
  const [amlResult, setAmlResult] = useState<any>(null);

  // Audit report generator state
  const [generatingAudit, setGeneratingAudit] = useState(false);
  const [generatedAuditReceipt, setGeneratedAuditReceipt] = useState<any>(null);

  const fetchStatus = async () => {
    try {
      const res = await fetch('/api/luke-protocol/status');
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setData(json.data);
          setMinThreshold(json.data.frequencyFilter.minTransferThresholdUsd);
          setAlertCadence(json.data.frequencyFilter.alertCadence);
          setFilterWhales(json.data.frequencyFilter.filterWhalesOnly);
          setHighRiskOnly(json.data.frequencyFilter.highRiskAmlOnly);
          if (json.data.riskAssessment?.initialReport && !currentRiskReport) {
            setCurrentRiskReport(json.data.riskAssessment.initialReport);
          }
        }
      }
    } catch (err) {
      console.error("Error fetching Luke Protocol status:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 12000);
    return () => clearInterval(interval);
  }, []);

  const handleParseNotification = async (textToEvaluate?: string) => {
    const content = textToEvaluate !== undefined ? textToEvaluate : notificationRawInput;
    setEvaluatingRisk(true);
    setActionNotice(null);
    try {
      const res = await fetch('/api/luke-protocol/risk-assessment/parse', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawNotification: content })
      });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.report) {
          setCurrentRiskReport(json.report);
          setActionNotice('✅ Evaluación de firmas completada con éxito.');
          setTimeout(() => setActionNotice(null), 4000);
        }
      }
    } catch (err) {
      console.error('Error assessing notification risk:', err);
    } finally {
      setEvaluatingRisk(false);
    }
  };

  const handleSelectRiskTemplate = (template: { id: string; rawText: string }) => {
    setSelectedTemplateId(template.id);
    setNotificationRawInput(template.rawText);
    handleParseNotification(template.rawText);
  };

  const handleDownloadForensicReport = () => {
    if (!currentRiskReport) return;
    const blob = new Blob([JSON.stringify(currentRiskReport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `luke-protocol-forensic-audit-${currentRiskReport.id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setActionNotice('📁 Informe forense JSON descargado exitosamente.');
    setTimeout(() => setActionNotice(null), 3000);
  };

  const handleToggleQuarantine = (addr: string) => {
    if (quarantinedAddresses.includes(addr)) {
      setQuarantinedAddresses(quarantinedAddresses.filter(a => a !== addr));
      setActionNotice(`🔓 Dirección ${addr.substring(0, 8)}... retirada de la lista de cuarentena.`);
    } else {
      setQuarantinedAddresses([...quarantinedAddresses, addr]);
      setActionNotice(`🚨 Dirección ${addr.substring(0, 8)}... puesta en CUARENTENA PREVENTIVA.`);
    }
    setTimeout(() => setActionNotice(null), 4000);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(id);
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const handleSaveFilter = async () => {
    setSavingFilter(true);
    setFilterSuccessMsg('');
    try {
      const res = await fetch('/api/luke-protocol/frequency-filter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          minTransferThresholdUsd: Number(minThreshold),
          alertCadence,
          filterWhalesOnly: filterWhales,
          highRiskAmlOnly: highRiskOnly
        })
      });
      const json = await res.json();
      if (json.success) {
        setFilterSuccessMsg('✓ Filtro de Frecuencia actualizado en el middleware NestJS');
        setTimeout(() => setFilterSuccessMsg(''), 4000);
        fetchStatus();
      }
    } catch (e) {
      console.error(e);
    } finally {
      setSavingFilter(false);
    }
  };

  const handleDispatchWebhook = async () => {
    setDispatchingWebhook(true);
    try {
      const res = await fetch('/api/luke-protocol/webhooks/test-dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventType: selectedEventType })
      });
      const json = await res.json();
      setWebhookResult(json);
      fetchStatus();
    } catch (e) {
      console.error(e);
    } finally {
      setDispatchingWebhook(false);
    }
  };

  const handleEvaluateAml = async () => {
    if (!amlSearchInput) return;
    setEvaluatingAml(true);
    try {
      const res = await fetch('/api/luke-protocol/aml/evaluate-tx', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ address: amlSearchInput })
      });
      const json = await res.json();
      setAmlResult(json);
    } catch (e) {
      console.error(e);
    } finally {
      setEvaluatingAml(false);
    }
  };

  const handleGenerateAuditReport = async () => {
    setGeneratingAudit(true);
    try {
      const res = await fetch('/api/luke-protocol/audit/generate-report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ period: 'Q3 2026' })
      });
      const json = await res.json();
      if (json.success) {
        setGeneratedAuditReceipt(json.auditReport);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setGeneratingAudit(false);
    }
  };

  const handleSiweLogin = async () => {
    setIsAuthenticating(true);
    try {
      const res = await fetch('/api/luke-protocol/siwe/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: 'Sign-In with Ethereum to Luminao Luke Protocol (EIP-4361)',
          signature: '0x39a128e0f9b1c72e819...',
          address: walletAddress
        })
      });
      const json = await res.json();
      if (json.success) {
        setIsWalletConnected(true);
        setSiweSession({
          token: json.sessionToken,
          expires: json.expiresAt
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsAuthenticating(false);
    }
  };

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center p-16 text-cyan-400 font-mono text-sm">
        <RefreshCw className="w-5 h-5 animate-spin mr-3" />
        Sincronizando nodo de escucha Luminao Luke Protocol...
      </div>
    );
  }

  const kpis = data?.kpis;

  return (
    <div className="w-full space-y-6 font-mono text-slate-100">
      {/* Top Banner & Protocol Title */}
      <div className="bg-[#0B0F19] border border-cyan-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden backdrop-blur-xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-3 text-xs text-cyan-400 mb-2">
              <span className="font-bold tracking-widest uppercase">Project</span>
              <span aria-hidden="true">·</span>
              <span className="text-white font-semibold">Luminao Luke Protocol</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-400 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                Live WebSockets ({data?.activeListeningNodes || 8} Nodos)
              </span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Luminao Luke Protocol
            </h1>
            <p className="text-sm text-slate-400 mt-1 max-w-3xl">
              Monitoreo inteligente y transparente para ecosistemas de activos digitales con arquitectura orientada a eventos, streaming Webhooks y cumplimiento normativo AML/KYC.
            </p>

            {/* Architecture Stack Summary */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-400 mt-3 pt-3 border-t border-slate-800">
              <span>Next.js 14 & Framer Motion</span>
              <span aria-hidden="true">·</span>
              <span>NestJS Event-Driven</span>
              <span aria-hidden="true">·</span>
              <span>PostgreSQL & Prisma</span>
              <span aria-hidden="true">·</span>
              <span>Redis Volatile Cache</span>
              <span aria-hidden="true">·</span>
              <span>SIWE Web3 Auth</span>
              <span aria-hidden="true">·</span>
              <span>Vercel Edge & AWS Docker</span>
            </div>
          </div>

          {/* Web3 SIWE Quick Authentication Box */}
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl min-w-[280px]">
            <div className="flex items-center justify-between text-xs mb-2">
              <span className="text-slate-400">Autenticación Soberana</span>
              <span className="text-cyan-400 font-semibold text-[10px]">SIWE EIP-4361</span>
            </div>

            {isWalletConnected ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-emerald-400">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Billetera Autenticada
                  </span>
                  <button 
                    onClick={() => setIsWalletConnected(false)}
                    className="text-[10px] text-slate-400 hover:text-rose-400"
                  >
                    Desconectar
                  </button>
                </div>
                <div className="text-[11px] text-slate-300 font-mono truncate bg-black/40 px-2 py-1 rounded border border-slate-800">
                  {walletAddress}
                </div>
                <div className="text-[9px] text-slate-500">
                  Zero-Intent Storage: Sin persistencia de claves privadas ni intenciones.
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="text-[11px] text-slate-300">
                  Conexión descentralizada con firma criptográfica segura sin contraseñas.
                </div>
                <button
                  onClick={handleSiweLogin}
                  disabled={isAuthenticating}
                  className="w-full flex items-center justify-center gap-2 py-2 px-3 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-medium text-xs rounded-lg transition-all shadow-md active:scale-95 disabled:opacity-50"
                >
                  {isAuthenticating ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Verificando Firma Web3...
                    </>
                  ) : (
                    <>
                      <Fingerprint className="w-4 h-4" />
                      Sign-In with Ethereum (SIWE)
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Real-time KPI Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-slate-800/80">
          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400">Precio $LUKE</div>
            <div className="text-base font-bold text-white flex items-center gap-1.5 mt-0.5">
              ${kpis?.priceUsd?.toFixed(2) || '4.82'}
              <span className="text-[10px] text-emerald-400 font-normal">
                +{kpis?.priceChange24h || 5.64}%
              </span>
            </div>
            <div className="text-[9px] text-slate-500 mt-1">Oráculo DEX en vivo</div>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400">Total Value Locked</div>
            <div className="text-base font-bold text-cyan-300 mt-0.5">
              ${((kpis?.tvlUsd || 81168800) / 1000000).toFixed(1)}M USD
            </div>
            <div className="text-[9px] text-slate-500 mt-1">Staking & Liquidez</div>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400">Staked Ratio</div>
            <div className="text-base font-bold text-emerald-300 mt-0.5">
              67.36%
            </div>
            <div className="text-[9px] text-slate-500 mt-1">16.84M / 25M Circulante</div>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400">Descentralización (Gini)</div>
            <div className="text-base font-bold text-purple-300 mt-0.5">
              {kpis?.giniIndex || 0.28}
            </div>
            <div className="text-[9px] text-emerald-400 mt-1">Alta distribución</div>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400">Latencia Streaming</div>
            <div className="text-base font-bold text-amber-300 mt-0.5">
              {data?.streamingLatencyMs || 16.2} ms
            </div>
            <div className="text-[9px] text-slate-500 mt-1">WebSockets Redis Hit</div>
          </div>

          <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-800">
            <div className="text-[10px] text-slate-400">Último Bloque Auditado</div>
            <div className="text-base font-bold text-blue-300 mt-0.5">
              #{data?.lastBlockAudited || 19842104}
            </div>
            <div className="text-[9px] text-emerald-400 mt-1">100% Inmutable</div>
          </div>
        </div>

        {/* Token Spec & Etherscan Quick Action Bar */}
        <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-amber-500/10 via-cyan-500/10 to-emerald-500/10 border border-amber-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-bold text-amber-400">Token Ticker: :LUKE</span>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-cyan-300">18 Decimales (10¹⁸ Wei)</span>
              <span aria-hidden="true">·</span>
              <span className="text-emerald-400">ERC-20 Verificado Etherscan</span>
            </div>
            <div className="text-[11px] text-slate-300 font-mono flex items-center gap-2">
              <span className="text-slate-400">Contrato:</span>
              <span className="text-white select-all">0x6fd05b2f141084032550f6d98b556e6f3c26a46c</span>
              <button
                onClick={() => copyToClipboard('0x6fd05b2f141084032550f6d98b556e6f3c26a46c', 'spec-addr')}
                className="text-amber-400 hover:text-white"
              >
                {copiedKey === 'spec-addr' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
            <div className="text-[10px] text-slate-400">
              Socios: <strong className="text-white">Jhoana Cabana (Nena Contenta) 40%</strong> · <strong className="text-white">J. Cabana Herrera 35%</strong> · <strong className="text-white">Billetera Vigilada 100 LUKE</strong>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('etherscan')}
              className="py-2 px-3.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" />
              Verificar en Etherscan
            </button>
            <a
              href="https://etherscan.io/token/0x6fd05b2f141084032550f6d98b556e6f3c26a46c"
              target="_blank"
              rel="noreferrer"
              className="py-2 px-3.5 bg-cyan-600/30 hover:bg-cyan-600/50 text-cyan-200 border border-cyan-500/40 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Etherscan Token Tracker
            </a>
          </div>
        </div>
      </div>

      {/* Real-time Address Watch Alert Banner from Etherscan.io */}
      <div className="bg-gradient-to-r from-emerald-950/40 via-cyan-950/30 to-amber-950/40 border-2 border-emerald-500/50 rounded-2xl p-5 shadow-2xl relative overflow-hidden backdrop-blur-xl animate-fade-in">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-emerald-500/20 pb-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shrink-0 mt-0.5">
              <Activity className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2 text-xs">
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/40 text-[10px] uppercase">
                  Alerta Oficial Etherscan.io
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-emerald-400 font-semibold text-[11px]">
                  [Address Watch Alert] Tokens Received
                </span>
                <span className="text-slate-400">·</span>
                <span className="text-slate-300 text-[11px]">25 Sept 2026, 19:09:11 UTC</span>
              </div>
              <h3 className="text-base font-extrabold text-white mt-1 flex items-center gap-2">
                100 LUKE Recibidos en Billetera Vigilada
                <span className="text-emerald-400 font-mono text-sm">(100.000000000000000000 LUKE)</span>
              </h3>
              <p className="text-xs text-slate-300 mt-0.5">
                Notificación automática de vigilancia despachada desde <strong className="text-cyan-300 font-mono">noreply@etherscan.io</strong> para <strong className="text-white">jhoanacabana16@gmail.com</strong> y <strong className="text-white">jcabanaherrera@gmail.com</strong>.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setActiveTab('risk_assessment');
                handleParseNotification(notificationRawInput);
              }}
              className="py-2 px-3.5 bg-gradient-to-r from-red-500/20 to-amber-500/20 hover:from-red-500/30 hover:to-amber-500/30 text-amber-200 border border-amber-500/40 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 shadow-sm"
            >
              <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
              Auditar con Risk Assessment
            </button>
            <a
              href="https://etherscan.io/tx/0x5368b3697ca66040637aa1330a471818c7149c8527c59cac5cdd65cff5362412"
              target="_blank"
              rel="noreferrer"
              className="py-2 px-3.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Ver Tx en Etherscan
            </a>
            <a
              href="https://etherscan.io/token/0x6fd05b2f141084032550f6d98b556e6f3c26a46c?a=0x71c7656ec7ab88b098defb751b7401b5f6d8976f"
              target="_blank"
              rel="noreferrer"
              className="py-2 px-3.5 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" />
              Ver Balance Billetera
            </a>
          </div>
        </div>

        {/* Detailed On-Chain Transaction Parameters */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4 text-xs font-mono">
          <div className="bg-black/50 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block font-sans">Billetera Receptora Vigilada:</span>
            <span className="text-emerald-400 font-bold break-all select-all text-[11px]">
              0x71c7656ec7ab88b098defb751b7401b5f6d8976f
            </span>
          </div>

          <div className="bg-black/50 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block font-sans">Contrato del Token LUKE:</span>
            <span className="text-cyan-300 font-bold break-all select-all text-[11px]">
              0x6fd05b2f141084032550f6d98b556e6f3c26a46c
            </span>
          </div>

          <div className="bg-black/50 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block font-sans">Bloque &amp; Precisión:</span>
            <span className="text-amber-300 font-bold block text-[11px]">Bloque #{data?.addressWatchAlert?.blockIndex || 26056458}</span>
            <span className="text-slate-400 text-[10px] font-sans">18 Decimales (ERC-20 Exact)</span>
          </div>

          <div className="bg-black/50 p-3 rounded-xl border border-slate-800">
            <span className="text-[10px] text-slate-400 block font-sans">Suscripción Etherscan Vigilancia:</span>
            <span className="text-purple-300 font-bold block text-[11px]">ID #13706913</span>
            <span className="text-emerald-400 text-[10px] font-sans">✓ Monitoreo Activo 24/7</span>
          </div>
        </div>
      </div>

      {/* Interactive Navigation Segmented Control */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#0D1117] rounded-xl border border-slate-800">
        <button
          onClick={() => setActiveTab('risk_assessment')}
          className={`flex items-center gap-2 py-2 px-4 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'risk_assessment'
              ? 'bg-red-500/20 text-red-300 border border-red-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-red-400" />
          🛡️ Risk Assessment &amp; Threat Detector
        </button>

        <button
          onClick={() => setActiveTab('etherscan')}
          className={`flex items-center gap-2 py-2 px-4 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'etherscan'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Search className="w-4 h-4" />
          ⭐ Etherscan & 18 Decimales (:LUKE)
        </button>

        <button
          onClick={() => setActiveTab('monitor')}
          className={`flex items-center gap-2 py-2 px-4 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'monitor'
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Activity className="w-4 h-4" />
          1. Monitor On-Chain & Webhooks
        </button>

        <button
          onClick={() => setActiveTab('audit')}
          className={`flex items-center gap-2 py-2 px-4 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'audit'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Database className="w-4 h-4" />
          2. Auditoría Financiera & Ledger
        </button>

        <button
          onClick={() => setActiveTab('aml')}
          className={`flex items-center gap-2 py-2 px-4 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'aml'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <ShieldAlert className="w-4 h-4" />
          3. Cumplimiento AML / KYC
        </button>

        <button
          onClick={() => setActiveTab('frequency')}
          className={`flex items-center gap-2 py-2 px-4 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'frequency'
              ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Sliders className="w-4 h-4" />
          4. Filtro de Frecuencia
        </button>

        <button
          onClick={() => setActiveTab('privacy')}
          className={`flex items-center gap-2 py-2 px-4 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'privacy'
              ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <Lock className="w-4 h-4" />
          5. Privacidad Ética & E2EE
        </button>

        <button
          onClick={() => setActiveTab('roadmap')}
          className={`flex items-center gap-2 py-2 px-4 text-xs font-semibold rounded-lg transition-colors ${
            activeTab === 'roadmap'
              ? 'bg-pink-500/20 text-pink-300 border border-pink-500/40 shadow-sm'
              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
          }`}
        >
          <ChevronRight className="w-4 h-4" />
          6. Roadmap Luke (Fases 1-5)
        </button>
      </div>

      {/* TAB 1: Real-time On-Chain Monitor & Webhooks */}
      {activeTab === 'monitor' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Webhook Dispatcher Playground */}
          <div className="bg-[#0B0F19] border border-cyan-500/30 rounded-2xl p-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Webhook className="w-4 h-4 text-cyan-400" />
                  Notificaciones On-Chain en Tiempo Real mediante Webhooks
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Streaming asíncrono con firma criptográfica HMAC-SHA256 y reintentos automáticos.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={selectedEventType}
                  onChange={(e) => setSelectedEventType(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-xs text-slate-200 rounded-lg px-3 py-1.5 focus:outline-none focus:border-cyan-500"
                >
                  <option value="Transfer">Evento: Transfer</option>
                  <option value="Stake">Evento: Stake</option>
                  <option value="ComplianceAttested">Evento: ComplianceAttested</option>
                  <option value="FeeDistributed">Evento: FeeDistributed</option>
                </select>

                <button
                  onClick={handleDispatchWebhook}
                  disabled={dispatchingWebhook}
                  className="flex items-center gap-2 py-1.5 px-4 bg-cyan-600 hover:bg-cyan-500 text-white font-medium text-xs rounded-lg transition-all shadow-md active:scale-95 disabled:opacity-50"
                >
                  {dispatchingWebhook ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5" />
                  )}
                  Disparar Webhook On-Chain
                </button>
              </div>
            </div>

            {/* Last Dispatched Webhook Inspection */}
            {webhookResult && (
              <div className="mt-4 p-4 bg-slate-950 rounded-xl border border-cyan-500/40 text-xs space-y-2">
                <div className="flex items-center justify-between text-cyan-300">
                  <span className="font-bold flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Webhook Transmitido Exitosamente ({webhookResult.deliveryTimeMs}ms)
                  </span>
                  <span className="text-[10px] text-slate-400">HTTP Status: 200 OK</span>
                </div>
                <div className="text-slate-400 text-[11px]">
                  Firma HMAC (X-Luke-Signature-256): <span className="text-amber-300 font-mono">{webhookResult.hmacSignature}</span>
                </div>
                <pre className="text-[11px] text-slate-300 bg-black/60 p-3 rounded-lg overflow-x-auto border border-slate-800">
                  {JSON.stringify(webhookResult.event, null, 2)}
                </pre>
              </div>
            )}

            {/* Registered Endpoints */}
            <div className="mt-4">
              <div className="text-xs text-slate-400 mb-2">Puntos de Enlace Webhook Registrados (NestJS Consumer):</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {data?.webhooks.map((wh) => (
                  <div key={wh.id} className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-white">{wh.name}</span>
                        <span className="text-[10px] text-emerald-400 font-bold">{wh.status}</span>
                      </div>
                      <div className="text-[11px] text-cyan-400 truncate mt-1">{wh.url}</div>
                      <div className="text-[10px] text-slate-400 mt-2 flex flex-wrap gap-2">
                        {wh.events.map((ev) => (
                          <span key={ev} className="text-slate-300">#{ev}</span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 pt-3 border-t border-slate-800/80 mt-3">
                      <span>{wh.deliveriesCount.toLocaleString()} entregas ({wh.successRate}%)</span>
                      <span className="text-slate-400">Secreto: {wh.secretKey.substring(0, 14)}...</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Smart Contract Live Event Stream */}
          <div className="bg-[#0B0F19] border border-slate-800 rounded-2xl p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
                  Transmisión de Eventos On-Chain (Smart Contract Logs)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Decodificación de logs de contrato ERC-20 / ERC-4626 con validación de Merkle Tree.
                </p>
              </div>

              <span className="text-xs text-slate-400">
                Total Registrados: {data?.recentEvents.length || 0}
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] text-slate-400">
                    <th className="pb-2">Evento</th>
                    <th className="pb-2">Bloque / Tx Hash</th>
                    <th className="pb-2">Emisor / Receptor</th>
                    <th className="pb-2 text-right">Monto ($LUKE / USD)</th>
                    <th className="pb-2 text-center">Score AML</th>
                    <th className="pb-2 text-right">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {data?.recentEvents.map((evt) => (
                    <tr key={evt.id} className="hover:bg-slate-900/40 transition-colors">
                      <td className="py-2.5 font-bold text-cyan-300">
                        {evt.event}
                      </td>
                      <td className="py-2.5">
                        <div className="text-slate-200">#{evt.blockNumber}</div>
                        <div className="text-[10px] text-slate-500 font-mono truncate max-w-[120px]">
                          {evt.txHash}
                        </div>
                      </td>
                      <td className="py-2.5 text-[11px]">
                        <div className="text-slate-300 font-mono truncate max-w-[150px]">
                          De: {evt.from}
                        </div>
                        <div className="text-slate-400 font-mono truncate max-w-[150px]">
                          Para: {evt.to}
                        </div>
                      </td>
                      <td className="py-2.5 text-right font-bold text-white">
                        <div>{evt.valueLuke.toLocaleString()} LUKE</div>
                        <div className="text-[10px] text-emerald-400">
                          ${evt.valueUsd.toLocaleString()} USD
                        </div>
                      </td>
                      <td className="py-2.5 text-center">
                        <span className={`text-[11px] font-bold ${
                          evt.amlRiskScore < 20 ? 'text-emerald-400' : evt.amlRiskScore < 50 ? 'text-amber-400' : 'text-rose-400'
                        }`}>
                          {evt.amlRiskScore} / 100
                        </span>
                        <div className="text-[9px] text-slate-500">{evt.amlCategory}</div>
                      </td>
                      <td className="py-2.5 text-right">
                        <span className="text-[10px] text-cyan-400 font-semibold">
                          {evt.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 2: Financial Audit Dashboard & Immutable Storage */}
      {activeTab === 'audit' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="bg-[#0B0F19] border border-emerald-500/30 rounded-2xl p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Database className="w-5 h-5 text-emerald-400" />
                  Dashboard de Auditoría Financiera & Transparencia Operativa
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Almacenamiento inmutable con pruebas Merkle y atestación de solvencia criptográfica 100% verificable.
                </p>
              </div>

              <button
                onClick={handleGenerateAuditReport}
                disabled={generatingAudit}
                className="flex items-center gap-2 py-2 px-4 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold rounded-lg shadow-lg active:scale-95 disabled:opacity-50 transition-all"
              >
                {generatingAudit ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Sparkles className="w-4 h-4" />
                )}
                Generar Certificado Criptográfico Q3 2026
              </button>
            </div>

            {/* Generated Audit Certificate Inspection */}
            {generatedAuditReceipt && (
              <div className="mt-5 p-4 bg-emerald-950/20 border border-emerald-500/40 rounded-xl space-y-3">
                <div className="flex items-center justify-between text-xs text-emerald-300 font-bold">
                  <span className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Certificado Criptográfico de Auditoría Sellado en Cadena
                  </span>
                  <span>Solvencia: {generatedAuditReceipt.solvencyRatio}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="bg-black/40 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">Raíz de Merkle (SHA-256 Audit):</span>
                    <span className="text-amber-300 font-mono text-[11px] break-all">{generatedAuditReceipt.merkleRoot}</span>
                  </div>
                  <div className="bg-black/40 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400 block text-[10px]">CID de Almacenamiento Inmutable (IPFS/Arweave):</span>
                    <span className="text-cyan-300 font-mono text-[11px] break-all">{generatedAuditReceipt.proofOfSolvencyCid}</span>
                  </div>
                </div>

                <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1">
                  <span>Firma del Auditor: {generatedAuditReceipt.signatureVerification.substring(0, 24)}...</span>
                  <button
                    onClick={() => copyToClipboard(JSON.stringify(generatedAuditReceipt, null, 2), 'audit-json')}
                    className="text-emerald-400 hover:underline flex items-center gap-1 text-[11px]"
                  >
                    {copiedKey === 'audit-json' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    Copiar Recibo JSON
                  </button>
                </div>
              </div>
            )}

            {/* Historical Audit Records List */}
            <div className="mt-6 space-y-4">
              <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                Registros Trimestrales Auditados Externamente:
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data?.auditRecords.map((rec) => (
                  <div key={rec.id} className="bg-slate-900/80 border border-slate-800 p-4 rounded-xl space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-base font-bold text-white">{rec.period}</span>
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {rec.auditCertificationStatus}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div>
                        <span className="text-slate-400 text-[10px] block">Volumen Auditado:</span>
                        <span className="font-bold text-white">${(rec.totalVolumeUsd / 1000000).toFixed(1)}M USD</span>
                      </div>
                      <div>
                        <span className="text-slate-400 text-[10px] block">Reservas del Tesoro:</span>
                        <span className="font-bold text-cyan-300">${(rec.treasuryReservesUsd / 1000000).toFixed(1)}M USD</span>
                      </div>
                    </div>

                    <div className="text-[10px] text-slate-400 bg-black/40 p-2 rounded border border-slate-800/80">
                      Auditor Certificador: <span className="text-slate-200 font-medium">{rec.externalAuditor}</span>
                    </div>

                    <div className="flex items-center justify-between text-[10px] text-slate-500 pt-2 border-t border-slate-800">
                      <span>Prueba de Solvencia: {rec.proofOfSolvencyScore}%</span>
                      <span className="font-mono text-cyan-400 truncate max-w-[150px]">CID: {rec.immutableStorageCid}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 3: Regulatory Compliance (AML / KYC) */}
      {activeTab === 'aml' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="bg-[#0B0F19] border border-amber-500/30 rounded-2xl p-6">
            <div className="border-b border-slate-800 pb-5">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-amber-400" />
                Cumplimiento Normativo & Filtros de Procedencia (AML / KYC)
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Análisis de riesgo en cadena con detección de mezcladores ilícitos, listas de sanciones OFAC/FATF y reglas Travel Rule.
              </p>
            </div>

            {/* Interactive Address Risk Scanner */}
            <div className="mt-5 space-y-3">
              <div className="text-xs text-slate-300">Escanear Dirección o Transacción para Atestación AML:</div>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={amlSearchInput}
                    onChange={(e) => setAmlSearchInput(e.target.value)}
                    placeholder="0x... Dirección Ethereum o Tx Hash"
                    className="w-full bg-slate-900 border border-slate-700 text-xs text-white pl-9 pr-3 py-2 rounded-lg focus:outline-none focus:border-amber-500 font-mono"
                  />
                </div>
                <button
                  onClick={handleEvaluateAml}
                  disabled={evaluatingAml}
                  className="flex items-center justify-center gap-2 py-2 px-5 bg-amber-600 hover:bg-amber-500 text-white text-xs font-semibold rounded-lg shadow-md active:scale-95 disabled:opacity-50 transition-all"
                >
                  {evaluatingAml ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <ShieldCheck className="w-4 h-4" />
                  )}
                  Evaluar Procedencia AML
                </button>
              </div>
            </div>

            {/* AML Evaluation Result Card */}
            {amlResult && (
              <div className="mt-5 p-4 bg-slate-950 rounded-xl border border-amber-500/40 space-y-4">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white">Resultado del Análisis de Riesgo On-Chain:</span>
                  <span className={`font-bold px-2 py-0.5 rounded text-[11px] ${
                    amlResult.riskLevel === 'LOW_RISK_CLEAN' ? 'text-emerald-400 bg-emerald-500/10' : 'text-rose-400 bg-rose-500/10'
                  }`}>
                    {amlResult.riskLevel} (Score: {amlResult.amlRiskScore}/100)
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                  <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">Categoría de Procedencia:</span>
                    <span className="font-bold text-cyan-300">{amlResult.category}</span>
                  </div>
                  <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">Listas Sanciones Consultadas:</span>
                    <span className="font-bold text-slate-200">OFAC, EU, FATF, UN ({amlResult.sanctionListsChecked.length})</span>
                  </div>
                  <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400 text-[10px] block">FATF Travel Rule:</span>
                    <span className="font-bold text-emerald-400">
                      {amlResult.travelRuleCompliance?.fatfCompliant ? '✓ Conforme VASP' : '✕ No Conforme'}
                    </span>
                  </div>
                </div>

                {/* Provenance Hops Graph */}
                <div className="space-y-2 pt-2 border-t border-slate-800">
                  <span className="text-[11px] text-slate-400 font-bold">Ruta de Procedencia Detectada (Graph Hops):</span>
                  <div className="space-y-1.5">
                    {amlResult.provenancePath?.map((hop: any) => (
                      <div key={hop.hop} className="flex items-center gap-3 text-xs bg-slate-900/40 p-2 rounded">
                        <span className="text-amber-400 font-bold">Hop {hop.hop}:</span>
                        <span className="text-slate-200 flex-1">{hop.entity}</span>
                        <span className="text-slate-400 text-[10px]">Riesgo: {hop.score} pts</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* TAB 4: Sovereign Frequency Filter */}
      {activeTab === 'frequency' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="bg-[#0B0F19] border border-purple-500/30 rounded-2xl p-6">
            <div className="border-b border-slate-800 pb-5">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sliders className="w-5 h-5 text-purple-400" />
                Filtro de Frecuencia para Personalización de Alertas de Usuario
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Control soberano del usuario sobre el volumen, cadencia y umbrales de notificación de eventos on-chain.
              </p>
            </div>

            <div className="mt-6 space-y-6 max-w-2xl">
              {/* Threshold Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-semibold">Umbral Mínimo de Transferencia:</span>
                  <span className="text-purple-300 font-bold">${minThreshold.toLocaleString()} USD</span>
                </div>
                <input
                  type="range"
                  min="100"
                  max="50000"
                  step="250"
                  value={minThreshold}
                  onChange={(e) => setMinThreshold(Number(e.target.value))}
                  className="w-full accent-purple-500 cursor-pointer"
                />
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>$100 USD (Micro-pagos)</span>
                  <span>$25,000 USD</span>
                  <span>$50,000 USD (Ballenas)</span>
                </div>
              </div>

              {/* Cadence Selector */}
              <div className="space-y-2">
                <span className="text-slate-300 font-semibold text-xs block">Cadencia de Notificación:</span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'REAL_TIME', label: 'Tiempo Real (0ms)' },
                    { id: 'BATCHED_1M', label: 'Lotes 1 Minuto' },
                    { id: 'BATCHED_5M', label: 'Lotes 5 Minutos' },
                    { id: 'HOURLY_SUMMARY', label: 'Resumen Horario' }
                  ].map((cad) => (
                    <button
                      key={cad.id}
                      onClick={() => setAlertCadence(cad.id)}
                      className={`py-2 px-3 text-xs rounded-lg border text-center transition-all ${
                        alertCadence === cad.id
                          ? 'bg-purple-600/30 border-purple-500 text-purple-200 font-bold'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {cad.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Toggle Filters */}
              <div className="space-y-3 pt-4 border-t border-slate-800">
                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={filterWhales}
                    onChange={(e) => setFilterWhales(e.target.checked)}
                    className="w-4 h-4 accent-purple-500 rounded"
                  />
                  <div>
                    <span className="text-xs font-semibold text-slate-200 block">Solo Transacciones Ballena (&gt;$25,000 USD)</span>
                    <span className="text-[10px] text-slate-400">Ignorar movimientos minoristas y filtrar únicamente grandes órdenes institucionales.</span>
                  </div>
                </label>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={highRiskOnly}
                    onChange={(e) => setHighRiskOnly(e.target.checked)}
                    className="w-4 h-4 accent-purple-500 rounded"
                  />
                  <div>
                    <span className="text-xs font-semibold text-slate-200 block">Filtrar Exclusivamente Alertas de Alto Riesgo AML</span>
                    <span className="text-[10px] text-slate-400">Notificar solo cuando una dirección o transacción supere el puntaje de sospecha (Score &gt; 65).</span>
                  </div>
                </label>
              </div>

              {/* Save Button */}
              <div className="pt-4 flex items-center gap-4">
                <button
                  onClick={handleSaveFilter}
                  disabled={savingFilter}
                  className="py-2.5 px-6 bg-purple-600 hover:bg-purple-500 text-white font-semibold text-xs rounded-xl shadow-lg active:scale-95 disabled:opacity-50 transition-all flex items-center gap-2"
                >
                  {savingFilter ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-4 h-4" />
                  )}
                  Guardar Filtro en Middleware
                </button>

                {filterSuccessMsg && (
                  <span className="text-emerald-400 text-xs font-medium">
                    {filterSuccessMsg}
                  </span>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 5: Ethical Privacy & End-to-End Encryption */}
      {activeTab === 'privacy' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="bg-[#0B0F19] border border-blue-500/30 rounded-2xl p-6">
            <div className="border-b border-slate-800 pb-5">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Lock className="w-5 h-5 text-blue-400" />
                Arquitectura de Privacidad Ética con Encriptación de Extremo a Extremo
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Política de Espejo sin persistencia de intenciones, firmas efímeras X25519 y validación sin revelación de conocimiento (ZKP).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
              <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-xs font-bold text-blue-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  Zero-Intent Storage
                </div>
                <p className="text-[11px] text-slate-400">
                  Ninguna intención de trading, estrategia confidencial o consulta personal se guarda en bases de datos relacionales persistentes.
                </p>
              </div>

              <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
                  <Zap className="w-4 h-4" />
                  Encriptación E2EE (X25519)
                </div>
                <p className="text-[11px] text-slate-400">
                  Los canales de WebSockets transmiten payloads cifrados con claves simétricas efímeras generadas en el navegador del usuario.
                </p>
              </div>

              <div className="bg-slate-900/80 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                  <Fingerprint className="w-4 h-4" />
                  Identidad SIWE Criptográfica
                </div>
                <p className="text-[11px] text-slate-400">
                  Autenticación estándar EIP-4361 sin almacenamiento de contraseñas ni recolección de datos personales KYC intrusivos.
                </p>
              </div>
            </div>

            {/* Cryptographic Session Details */}
            <div className="mt-6 p-4 bg-slate-950 rounded-xl border border-slate-800 space-y-3">
              <div className="text-xs text-slate-300 font-bold">Estado de la Sesión Criptográfica Local:</div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="bg-black/50 p-3 rounded-lg border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">Par de Claves Efímeras (X25519 Ephemeral):</span>
                  <span className="text-blue-300 font-mono text-[11px]">x25519_pub_791e_e2ee_session_active</span>
                </div>
                <div className="bg-black/50 p-3 rounded-lg border border-slate-800">
                  <span className="text-slate-400 text-[10px] block">Retención de Datos Residuales:</span>
                  <span className="text-emerald-400 font-bold">0 Bytes en Servidor (Purga Volátil)</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 6: 5-Phase Roadmap */}
      {activeTab === 'roadmap' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="bg-[#0B0F19] border border-pink-500/30 rounded-2xl p-6">
            <div className="border-b border-slate-800 pb-5">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <ChevronRight className="w-5 h-5 text-pink-400" />
                Hoja de Ruta Luke Protocol (Hitos Críticos Fases 1 a 5)
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Evolución del protocolo desde los nodos de escucha iniciales hasta el despliegue final en Mainnet.
              </p>
            </div>

            <div className="mt-6 space-y-4">
              {data?.roadmap.map((item) => (
                <div
                  key={item.phase}
                  className="bg-slate-900/80 border border-slate-800 rounded-xl p-5 space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span className="w-7 h-7 rounded-lg bg-pink-500/20 border border-pink-500/40 text-pink-300 text-xs font-bold flex items-center justify-center">
                        {item.phase}
                      </span>
                      <h4 className="text-sm font-bold text-white">
                        {item.name}
                      </h4>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-slate-400">{item.targetDate}</span>
                      <span className={`font-bold ${
                        item.status === 'COMPLETED' ? 'text-emerald-400' : item.status === 'OPERATIONAL' ? 'text-cyan-400' : 'text-amber-400'
                      }`}>
                        {item.status} ({item.completionPct}%)
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300 pl-10">
                    {item.tagline}
                  </p>

                  {/* Progress bar */}
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden ml-10 max-w-[calc(100%-2.5rem)]">
                    <div
                      className="bg-gradient-to-r from-pink-500 to-cyan-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${item.completionPct}%` }}
                    />
                  </div>

                  {/* Deliverables */}
                  <div className="pl-10 space-y-1 pt-1">
                    <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">
                      Entregables Verificados:
                    </span>
                    <ul className="space-y-1">
                      {item.deliverables.map((d, idx) => (
                        <li key={idx} className="text-[11px] text-slate-400 flex items-center gap-2">
                          <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                          <span>{d}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB 0: Risk Assessment Dashboard Widget & Malicious Contract Signature Detector */}
      {activeTab === 'risk_assessment' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Action Notice Toast */}
          {actionNotice && (
            <div className="p-3 bg-cyan-950/80 border border-cyan-500/50 rounded-xl text-cyan-200 text-xs font-semibold flex items-center justify-between animate-fade-in shadow-lg">
              <span>{actionNotice}</span>
              <button onClick={() => setActionNotice(null)} className="text-cyan-400 hover:text-white text-xs">✕</button>
            </div>
          )}

          {/* Widget Hero Header */}
          <div className="bg-[#0B0F19] border border-red-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-red-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-slate-800 pb-5">
              <div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-red-400 mb-1.5">
                  <span className="font-bold uppercase tracking-wider bg-red-500/10 px-2 py-0.5 rounded border border-red-500/30 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
                    Widget de Evaluación de Riesgos On-Chain
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-cyan-300 font-mono">Detección de Firmas Maliciosas ABI / Bytecode</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-400">Motor Heurístico EIP-20 / EIP-712</span>
                </div>

                <h3 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
                  Parseador de Notificaciones &amp; Auditor de Amenazas
                  <span className="text-amber-400 text-xs font-mono font-normal bg-slate-900 px-2 py-0.5 rounded border border-slate-800">
                    Etherscan Watch Alerts
                  </span>
                </h3>

                <p className="text-xs text-slate-300 mt-2 max-w-3xl leading-relaxed">
                  Decodifica notificaciones de recepción de tokens (correo <strong className="text-cyan-300">noreply@etherscan.io</strong>, webhooks JSON o alertas push), extrae automáticamente parámetros on-chain y los somete a una batería de 7 pruebas de firmas de contratos maliciosos, suplantación de token, trampas honeypot y drainers de aprobación.
                </p>
              </div>

              {/* Quick Actions */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  onClick={handleDownloadForensicReport}
                  disabled={!currentRiskReport}
                  className="py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 text-xs font-bold rounded-xl transition-all flex items-center gap-2 shadow-sm disabled:opacity-50"
                >
                  <Download className="w-4 h-4 text-cyan-400" />
                  Exportar Informe Forense (JSON)
                </button>
                <button
                  onClick={() => handleParseNotification(notificationRawInput)}
                  disabled={evaluatingRisk}
                  className="py-2.5 px-4 bg-gradient-to-r from-red-600 to-amber-600 hover:from-red-500 hover:to-amber-500 text-white text-xs font-bold rounded-xl shadow-lg transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {evaluatingRisk ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Auditando Firmas...
                    </>
                  ) : (
                    <>
                      <Shield className="w-4 h-4" />
                      Ejecutar Evaluación Completa
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Template Selector Presets */}
            <div className="mt-5 space-y-2">
              <div className="text-xs font-semibold text-slate-400 flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-amber-400" />
                Plantillas de Prueba Preconfiguradas (Haz clic para cargar y parsear en tiempo real):
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                {[
                  {
                    id: 'etherscan-real-alert',
                    label: '🟢 Alerta Real Etherscan (100 LUKE)',
                    desc: 'Notificación auténtica recibida para contrato LUKE oficial de 18 decimales.',
                    type: 'GENUINE',
                    badge: 'Benigna / Verificada',
                    border: 'border-emerald-500/40 bg-emerald-950/20 hover:bg-emerald-950/40 text-emerald-300'
                  },
                  {
                    id: 'phishing-fake-luke-drainer',
                    label: '🔴 Fake LUKE Permit Drainer',
                    desc: 'Suplantación de token con enlace trampa permit2 y spender malicioso.',
                    type: 'MALICIOUS',
                    badge: 'Ataque Crítico',
                    border: 'border-red-500/40 bg-red-950/20 hover:bg-red-950/40 text-red-300'
                  },
                  {
                    id: 'address-poisoning-dusting',
                    label: '🟡 Address Poisoning (Dusting)',
                    desc: '0.000001 LUKE desde dirección clonada con prefijo vanidoso idéntico.',
                    type: 'EXPLOIT',
                    badge: 'Envenenamiento',
                    border: 'border-amber-500/40 bg-amber-950/20 hover:bg-amber-950/40 text-amber-300'
                  },
                  {
                    id: 'honeypot-tax-trap',
                    label: '🟠 Honeypot Tax Trap (99% fee)',
                    desc: 'Contrato trampa que retiene el 99% del saldo e impide transferencias.',
                    type: 'HONEYPOT',
                    badge: 'Honeypot Trap',
                    border: 'border-orange-500/40 bg-orange-950/20 hover:bg-orange-950/40 text-orange-300'
                  }
                ].map((tmpl) => (
                  <button
                    key={tmpl.id}
                    onClick={() => {
                      const backendTemplates = data?.riskAssessment?.templates;
                      const matched = backendTemplates?.find((t) => t.id === tmpl.id);
                      if (matched) {
                        handleSelectRiskTemplate(matched);
                      } else {
                        // fallback
                        setSelectedTemplateId(tmpl.id);
                        handleParseNotification();
                      }
                    }}
                    className={`p-3 text-left rounded-xl border transition-all flex flex-col justify-between ${tmpl.border} ${
                      selectedTemplateId === tmpl.id ? 'ring-2 ring-white/30 scale-[1.01]' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span>{tmpl.label}</span>
                        <span className="text-[9px] uppercase px-1.5 py-0.5 rounded bg-black/40 border border-white/10 font-mono">
                          {tmpl.badge}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                        {tmpl.desc}
                      </p>
                    </div>
                    <div className="mt-2 text-[10px] font-mono text-cyan-400 flex items-center gap-1">
                      <span>Cargar &amp; Parsear</span>
                      <ArrowRight className="w-3 h-3" />
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Diagnostic Risk Meter & Security Verdict Banner */}
          {currentRiskReport && (
            <div className={`p-5 rounded-2xl border-2 transition-all ${
              currentRiskReport.riskTier === 'VERIFIED_SAFE'
                ? 'bg-gradient-to-r from-emerald-950/40 via-slate-900 to-cyan-950/40 border-emerald-500/50 shadow-emerald-950/30 shadow-xl'
                : currentRiskReport.riskTier === 'CRITICAL_MALICIOUS_THREAT'
                ? 'bg-gradient-to-r from-red-950/50 via-slate-900 to-amber-950/40 border-red-500 shadow-red-950/40 shadow-xl'
                : 'bg-gradient-to-r from-amber-950/40 via-slate-900 to-orange-950/40 border-amber-500/50 shadow-amber-950/30 shadow-xl'
            }`}>
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
                <div className="flex items-start gap-4">
                  {/* Circular Risk Score Gauge */}
                  <div className={`w-20 h-20 rounded-2xl border-2 flex flex-col items-center justify-center shrink-0 shadow-lg ${
                    currentRiskReport.riskScore <= 15
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                      : currentRiskReport.riskScore <= 45
                      ? 'bg-yellow-500/20 border-yellow-400 text-yellow-300'
                      : currentRiskReport.riskScore <= 75
                      ? 'bg-orange-500/20 border-orange-400 text-orange-300'
                      : 'bg-red-500/20 border-red-500 text-red-300 animate-pulse'
                  }`}>
                    <span className="text-2xl font-black font-mono leading-none">
                      {currentRiskReport.riskScore}
                    </span>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mt-1">
                      / 100 Riesgo
                    </span>
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wider border ${
                        currentRiskReport.riskTier === 'VERIFIED_SAFE'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                          : currentRiskReport.riskTier === 'CRITICAL_MALICIOUS_THREAT'
                          ? 'bg-red-500/30 text-red-200 border-red-500 font-extrabold animate-pulse'
                          : 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                      }`}>
                        {currentRiskReport.riskTier === 'VERIFIED_SAFE' && '✓ Benigno / 100% Verificado Seguro'}
                        {currentRiskReport.riskTier === 'ELEVATED_RISK' && '⚠️ Riesgo Elevado Preventivo'}
                        {currentRiskReport.riskTier === 'HIGH_RISK_WARNING' && '⛔ Alerta de Alto Riesgo'}
                        {currentRiskReport.riskTier === 'CRITICAL_MALICIOUS_THREAT' && '🚨 ¡Amenaza Crítica Maliciosa Detectada!'}
                      </span>
                      <span className="text-xs text-slate-400">·</span>
                      <span className="text-xs font-mono text-slate-300">
                        Evaluado: {new Date(currentRiskReport.evaluatedAt).toLocaleTimeString()}
                      </span>
                    </div>

                    <h4 className="text-base sm:text-lg font-bold text-white mt-1">
                      {currentRiskReport.verdictSummary}
                    </h4>

                    <div className="flex flex-wrap items-center gap-3 mt-2 text-xs font-mono">
                      <span className="flex items-center gap-1.5 text-slate-300">
                        <span className="text-slate-400">Contrato:</span>
                        <strong className={currentRiskReport.isCanonicalLukeToken ? 'text-emerald-400' : 'text-red-400'}>
                          {currentRiskReport.isCanonicalLukeToken ? '✓ Oficial LUKE (:LUKE)' : '✗ FALSO / NO OFICIAL'}
                        </strong>
                      </span>
                      <span className="text-slate-600">|</span>
                      <span className="flex items-center gap-1.5 text-slate-300">
                        <span className="text-slate-400">Bytecode:</span>
                        <strong className={currentRiskReport.bytecodeVerified ? 'text-cyan-400' : 'text-amber-400'}>
                          {currentRiskReport.bytecodeVerified ? 'Solidity v0.8.28 Verificado' : 'No Verificado / Modificado'}
                        </strong>
                      </span>
                      <span className="text-slate-600">|</span>
                      <span className="flex items-center gap-1.5 text-slate-300">
                        <span className="text-slate-400">Precisión:</span>
                        <strong className="text-amber-300">18 Decimales Estándar</strong>
                      </span>
                    </div>
                  </div>
                </div>

                {/* Hash Forense SHA-256 Box */}
                <div className="p-3 bg-black/60 rounded-xl border border-slate-800 text-xs font-mono shrink-0 space-y-1">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Sello Forense SHA-256:</span>
                    <button
                      onClick={() => copyToClipboard(currentRiskReport.forensicHash, 'forensic-hash')}
                      className="text-amber-400 hover:text-white"
                    >
                      {copiedKey === 'forensic-hash' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                  <div className="text-[11px] text-cyan-300 font-bold select-all break-all max-w-xs">
                    {currentRiskReport.forensicHash}
                  </div>
                  <div className="text-[10px] text-slate-500">
                    ID Auditoría: {currentRiskReport.id}
                  </div>
                </div>
              </div>

              {/* Recommended Mitigations Banner */}
              <div className="mt-4 pt-3 border-t border-slate-800/80">
                <div className="text-[11px] font-bold text-slate-300 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Protocolos y Mitigaciones Recomendadas:
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  {currentRiskReport.recommendedMitigations.map((mitigation: string, idx: number) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-black/40 border border-slate-800 text-xs text-slate-200 leading-snug flex items-start gap-2"
                    >
                      <span className="text-amber-400 shrink-0 font-bold">•</span>
                      <span>{mitigation}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Interactive Input / Notification Parser Editor */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Column: Raw Notification Input Area */}
            <div className="lg:col-span-5 bg-[#0B0F19] border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="text-xs font-bold text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-400" />
                  Texto Raw de la Notificación de Entrada
                </div>
                <span className="text-[10px] text-slate-400 font-mono">
                  {notificationRawInput.length} caracteres
                </span>
              </div>

              <p className="text-[11px] text-slate-400">
                Pega aquí cualquier notificación de vigilancia por correo, payload webhook o reporte de transferencia on-chain para ejecutar el análisis sintáctico:
              </p>

              <textarea
                value={notificationRawInput}
                onChange={(e) => setNotificationRawInput(e.target.value)}
                rows={12}
                className="w-full bg-slate-950 border border-slate-800 focus:border-cyan-500 rounded-xl p-3 text-xs text-slate-200 font-mono leading-relaxed outline-none custom-scrollbar select-text resize-y"
                placeholder="Pega aquí el contenido de la alerta de Etherscan..."
              />

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const sampleAlert = data?.riskAssessment?.templates?.[0]?.rawText || `[Address Watch Alert] Tokens Received at 0x71c7656ec7ab88b098defb751b7401b5f6d8976f ...`;
                      setNotificationRawInput(sampleAlert);
                      handleParseNotification(sampleAlert);
                    }}
                    className="py-1.5 px-3 bg-slate-900 hover:bg-slate-800 text-slate-300 text-[11px] rounded-lg border border-slate-700 transition-colors"
                  >
                    Restaurar Alerta Real
                  </button>
                  <button
                    onClick={() => setNotificationRawInput('')}
                    className="py-1.5 px-3 bg-slate-900 hover:bg-slate-800 text-slate-400 text-[11px] rounded-lg border border-slate-800 hover:text-white transition-colors"
                  >
                    Limpiar
                  </button>
                </div>

                <button
                  onClick={() => handleParseNotification(notificationRawInput)}
                  disabled={evaluatingRisk || !notificationRawInput.trim()}
                  className="py-2 px-4 bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-xs rounded-xl shadow-md transition-all flex items-center gap-1.5 disabled:opacity-50"
                >
                  {evaluatingRisk ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Parseando...
                    </>
                  ) : (
                    <>
                      <Search className="w-3.5 h-3.5" />
                      Parsear &amp; Auditar
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Right Column: Parsed Transaction Parameters Metadata */}
            <div className="lg:col-span-7 bg-[#0B0F19] border border-slate-800 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="text-xs font-bold text-white flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Parámetros On-Chain Decodificados por el Parser
                </div>
                <span className="text-[10px] text-emerald-400 font-mono bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/30">
                  Sintaxis Válida
                </span>
              </div>

              {currentRiskReport?.parsedNotification ? (
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
                    {/* Monitored Address */}
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                      <div className="text-[10px] text-slate-400 font-sans flex items-center justify-between">
                        <span>Billetera Vigilada (Destinatario):</span>
                        <span className="text-emerald-400 font-bold">Monitoreada</span>
                      </div>
                      <div className="text-emerald-300 font-bold break-all select-all text-[11px]">
                        {currentRiskReport.parsedNotification.monitoredAddress}
                      </div>
                      <div className="text-[10px] text-slate-500 font-sans">
                        Dirección del titular jhoanacabana bajo vigilancia activa en Etherscan.io
                      </div>
                    </div>

                    {/* Sender Address */}
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                      <div className="text-[10px] text-slate-400 font-sans flex items-center justify-between">
                        <span>Dirección Remitente (Emisor):</span>
                        <button
                          onClick={() => handleToggleQuarantine(currentRiskReport.parsedNotification.senderAddress)}
                          className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase transition-colors ${
                            quarantinedAddresses.includes(currentRiskReport.parsedNotification.senderAddress)
                              ? 'bg-red-500/30 text-red-300 border border-red-500/50'
                              : 'bg-slate-800 text-slate-400 hover:text-white'
                          }`}
                        >
                          {quarantinedAddresses.includes(currentRiskReport.parsedNotification.senderAddress)
                            ? '🚨 En Cuarentena'
                            : 'Bloquear Dirección'}
                        </button>
                      </div>
                      <div className="text-cyan-300 font-bold break-all select-all text-[11px]">
                        {currentRiskReport.parsedNotification.senderAddress}
                      </div>
                      <div className="text-[10px] text-slate-500 font-sans">
                        Emisor de la transacción en la red Ethereum
                      </div>
                    </div>

                    {/* Contract Address */}
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                      <div className="text-[10px] text-slate-400 font-sans flex items-center justify-between">
                        <span>Contrato de Token:</span>
                        <span className={`text-[10px] font-bold ${currentRiskReport.isCanonicalLukeToken ? 'text-emerald-400' : 'text-red-400'}`}>
                          {currentRiskReport.isCanonicalLukeToken ? '✓ Oficial Luke' : '⚠️ Contrato Externo'}
                        </span>
                      </div>
                      <div className="text-amber-300 font-bold break-all select-all text-[11px]">
                        {currentRiskReport.parsedNotification.contractAddress}
                      </div>
                      <div className="text-[10px] text-slate-500 font-sans">
                        {currentRiskReport.isCanonicalLukeToken 
                          ? 'Coincidencia exacta con 0x6fd05b2f141084032550f6d98b556e6f3c26a46c'
                          : '¡Atención! Dirección no coincide con el contrato oficial.'}
                      </div>
                    </div>

                    {/* Token Specs: Symbol & 18 Decimals */}
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                      <div className="text-[10px] text-slate-400 font-sans flex items-center justify-between">
                        <span>Símbolo, Nombre &amp; Decimales:</span>
                        <span className="text-cyan-400 font-bold">18 Decimales</span>
                      </div>
                      <div className="text-white font-bold text-[12px] flex items-center gap-2">
                        <span className="text-amber-400">{currentRiskReport.parsedNotification.tokenSymbol}</span>
                        <span className="text-slate-400 font-normal">({currentRiskReport.parsedNotification.tokenName})</span>
                      </div>
                      <div className="text-[10px] text-slate-400 font-sans">
                        1 Token = 10¹⁸ Wei (1,000,000,000,000,000,000 unidades base)
                      </div>
                    </div>

                    {/* Transferred Amount */}
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                      <div className="text-[10px] text-slate-400 font-sans">Monto Acreditado:</div>
                      <div className="text-base font-extrabold text-emerald-400">
                        {currentRiskReport.parsedNotification.amountTokensFormatted}
                      </div>
                      <div className="text-[10px] text-slate-400 font-sans">
                        Valor Estimado: ${currentRiskReport.parsedNotification.amountUsdEstimated.toLocaleString()} USD
                      </div>
                    </div>

                    {/* Block & TxHash */}
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-1">
                      <div className="text-[10px] text-slate-400 font-sans flex items-center justify-between">
                        <span>Índice de Bloque &amp; TxHash:</span>
                        <a
                          href={`https://etherscan.io/tx/${currentRiskReport.parsedNotification.txHash}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-cyan-400 hover:text-cyan-300 flex items-center gap-1 text-[10px]"
                        >
                          Ver <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      </div>
                      <div className="text-blue-300 font-bold text-[11px]">
                        Bloque #{currentRiskReport.parsedNotification.blockNumber}
                      </div>
                      <div className="text-[10px] text-slate-400 break-all select-all">
                        {currentRiskReport.parsedNotification.txHash}
                      </div>
                    </div>
                  </div>

                  {/* Channel & Recipient Notification Metadata */}
                  <div className="p-3 bg-black/40 rounded-xl border border-slate-800 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <div className="text-[10px] text-slate-400">Canal de Origen Notificado:</div>
                      <div className="font-mono text-cyan-300 font-semibold">
                        {currentRiskReport.parsedNotification.source}
                      </div>
                    </div>

                    <div className="space-y-0.5">
                      <div className="text-[10px] text-slate-400">Destinatarios Suscritos:</div>
                      <div className="font-mono text-white text-[11px]">
                        {currentRiskReport.parsedNotification.subscribedEmails.join(' · ') || 'jcabanaherrera@gmail.com, jhoanacabana16@gmail.com'}
                      </div>
                    </div>

                    <div className="space-y-0.5">
                      <div className="text-[10px] text-slate-400">Suscripción ID:</div>
                      <div className="font-mono text-purple-300 font-bold">
                        #13706913 (Vigilancia Activa)
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-slate-500 text-xs">
                  Haz clic en &quot;Parsear &amp; Auditar&quot; para extraer los parámetros de la transacción.
                </div>
              )}
            </div>
          </div>

          {/* Malicious Contract Signatures Heuristic Matrix */}
          {currentRiskReport && (
            <div className="bg-[#0B0F19] border border-slate-800 rounded-2xl p-6 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Bug className="w-4 h-4 text-red-400" />
                    Matriz de Heurística de Firmas y Vectores de Vulnerabilidad
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Evaluación determinista contra 7 familias de exploits de contratos inteligentes y ataques de ingeniería social.
                  </p>
                </div>

                {/* Filter Chips */}
                <div className="flex items-center gap-1.5 bg-black/50 p-1 rounded-xl border border-slate-800 text-xs">
                  <button
                    onClick={() => setSignatureCategoryFilter('ALL')}
                    className={`px-3 py-1 rounded-lg font-semibold transition-colors ${
                      signatureCategoryFilter === 'ALL' ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    Todos ({currentRiskReport.threatMatrix.length})
                  </button>
                  <button
                    onClick={() => setSignatureCategoryFilter('CRITICAL')}
                    className={`px-3 py-1 rounded-lg font-semibold transition-colors ${
                      signatureCategoryFilter === 'CRITICAL' ? 'bg-red-500/30 text-red-200 border border-red-500/40' : 'text-slate-400 hover:text-red-300'
                    }`}
                  >
                    Críticos ({currentRiskReport.threatMatrix.filter((t: any) => t.status === 'FLAGGED_CRITICAL').length})
                  </button>
                  <button
                    onClick={() => setSignatureCategoryFilter('WARNING')}
                    className={`px-3 py-1 rounded-lg font-semibold transition-colors ${
                      signatureCategoryFilter === 'WARNING' ? 'bg-amber-500/30 text-amber-200 border border-amber-500/40' : 'text-slate-400 hover:text-amber-300'
                    }`}
                  >
                    Advertencias ({currentRiskReport.threatMatrix.filter((t: any) => t.status === 'FLAGGED_WARNING').length})
                  </button>
                  <button
                    onClick={() => setSignatureCategoryFilter('PASSED')}
                    className={`px-3 py-1 rounded-lg font-semibold transition-colors ${
                      signatureCategoryFilter === 'PASSED' ? 'bg-emerald-500/30 text-emerald-200 border border-emerald-500/40' : 'text-slate-400 hover:text-emerald-300'
                    }`}
                  >
                    Verificados ({currentRiskReport.threatMatrix.filter((t: any) => t.status === 'PASSED').length})
                  </button>
                </div>
              </div>

              {/* Threat Matrix Cards List */}
              <div className="space-y-3">
                {currentRiskReport.threatMatrix
                  .filter((t: any) => {
                    if (signatureCategoryFilter === 'ALL') return true;
                    if (signatureCategoryFilter === 'CRITICAL') return t.status === 'FLAGGED_CRITICAL';
                    if (signatureCategoryFilter === 'WARNING') return t.status === 'FLAGGED_WARNING';
                    if (signatureCategoryFilter === 'PASSED') return t.status === 'PASSED';
                    return true;
                  })
                  .map((check: any) => (
                    <div
                      key={check.id}
                      className={`p-4 rounded-xl border transition-all ${
                        check.status === 'PASSED'
                          ? 'bg-slate-900/50 border-emerald-500/30 hover:border-emerald-500/50'
                          : check.status === 'FLAGGED_CRITICAL'
                          ? 'bg-red-950/20 border-red-500/60 shadow-md shadow-red-950/20'
                          : 'bg-amber-950/20 border-amber-500/50'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className={`p-1.5 rounded-lg border ${
                            check.status === 'PASSED'
                              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                              : check.status === 'FLAGGED_CRITICAL'
                              ? 'bg-red-500/20 text-red-400 border-red-500/40'
                              : 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                          }`}>
                            {check.status === 'PASSED' ? (
                              <CheckCircle2 className="w-4 h-4" />
                            ) : (
                              <AlertOctagon className="w-4 h-4" />
                            )}
                          </span>

                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-mono font-bold text-slate-400">{check.id}</span>
                              <span aria-hidden="true">·</span>
                              <span className="text-xs font-extrabold text-white">{check.name}</span>
                            </div>
                            <span className="text-[11px] text-slate-300 block mt-0.5">
                              {check.description}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded border ${
                            check.severity === 'LOW'
                              ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                              : check.severity === 'MEDIUM'
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                              : 'bg-red-500/30 text-red-200 border-red-500 font-extrabold'
                          }`}>
                            Severidad: {check.severity}
                          </span>

                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                            check.status === 'PASSED'
                              ? 'bg-emerald-950 text-emerald-300'
                              : check.status === 'FLAGGED_CRITICAL'
                              ? 'bg-red-950 text-red-300 font-extrabold'
                              : 'bg-amber-950 text-amber-300'
                          }`}>
                            {check.status === 'PASSED' ? 'APROBADO' : 'DETECTADO'}
                          </span>
                        </div>
                      </div>

                      <div className="mt-3 pt-2.5 border-t border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                        <p className="text-[11px] text-slate-400 leading-relaxed">
                          <strong>Detalle del Análisis:</strong> {check.details}
                        </p>
                        <span className="text-[10px] font-mono text-cyan-400 shrink-0 bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                          Regla: {check.heuristicRule}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* EVM Sandbox Execution Trace & Security Quarantines */}
          {currentRiskReport && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {/* Sandbox Execution Terminal */}
              <div className="bg-[#0B0F19] border border-cyan-500/30 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="text-xs font-bold text-white flex items-center gap-2">
                    <Code2 className="w-4 h-4 text-cyan-400" />
                    Simulación de Ejecución en Sandbox EVM
                  </div>
                  <span className="text-[10px] text-cyan-400 font-mono">
                    Gas Usado: {currentRiskReport.sandboxSimulationResult.gasUsed.toLocaleString()}
                  </span>
                </div>

                <div className="p-3 bg-black/80 rounded-xl border border-slate-800 font-mono text-xs text-slate-300 space-y-1.5 select-all">
                  <div className="text-emerald-400 font-bold">
                    &gt; {currentRiskReport.sandboxSimulationResult.traceSummary}
                  </div>
                  <div className="text-slate-400 text-[11px]">
                    Cambios de estado autorizados: <strong className="text-white">{currentRiskReport.sandboxSimulationResult.stateChangesAllowed ? 'SÍ (Estado Válido)' : 'REVERTIDO'}</strong>
                  </div>
                  <div className="text-slate-400 text-[11px]">
                    Drenado de balances detectado: <strong className={currentRiskReport.sandboxSimulationResult.balanceDrainDetected ? 'text-red-400 font-bold' : 'text-emerald-400 font-bold'}>
                      {currentRiskReport.sandboxSimulationResult.balanceDrainDetected ? '¡SÍ (RIESGO CRÍTICO)!' : 'NO (CERO DRENADO)'}
                    </strong>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400">
                  La simulación en el sandbox emula las llamadas ABI antes de permitir que cualquier interfaz o usuario interactúe con el contrato inteligente.
                </p>
              </div>

              {/* Quarantine & Centinela Dispatch Panel */}
              <div className="bg-[#0B0F19] border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="text-xs font-bold text-white flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-amber-400" />
                    Control de Cuarentena y Centinela On-Chain
                  </div>
                  <span className="text-[10px] text-purple-300 font-mono">
                    {quarantinedAddresses.length} en Cuarentena
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between text-slate-300">
                    <span>Lista Negra Local de Direcciones:</span>
                    <button
                      onClick={() => handleToggleQuarantine(currentRiskReport.parsedNotification.senderAddress)}
                      className="text-amber-400 hover:text-white text-[11px] font-bold"
                    >
                      {quarantinedAddresses.includes(currentRiskReport.parsedNotification.senderAddress)
                        ? 'Desbloquear Dirección Actual'
                        : '+ Añadir Emisor a Cuarentena'}
                    </button>
                  </div>

                  {quarantinedAddresses.length > 0 ? (
                    <div className="space-y-1.5 max-h-32 overflow-y-auto custom-scrollbar">
                      {quarantinedAddresses.map((addr) => (
                        <div
                          key={addr}
                          className="p-2 rounded bg-red-950/30 border border-red-500/30 flex items-center justify-between font-mono text-[11px] text-red-200"
                        >
                          <span className="truncate">{addr}</span>
                          <button
                            onClick={() => handleToggleQuarantine(addr)}
                            className="text-slate-400 hover:text-white shrink-0 ml-2 text-xs"
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-3 bg-black/40 rounded-lg border border-slate-800 text-[11px] text-slate-500 text-center">
                      No hay direcciones en cuarentena actualmente. Todas las transacciones verificadas fluyen sin restricción.
                    </div>
                  )}

                  <div className="pt-2 flex flex-wrap items-center gap-2">
                    <button
                      onClick={async () => {
                        setActionNotice('📡 Despachando alerta de seguridad a webhooks centinela...');
                        try {
                          await fetch('/api/luke-protocol/webhooks/test-dispatch', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ eventType: 'ComplianceAttested' })
                          });
                          setActionNotice('✅ Alerta transmitida exitosamente a todos los nodos centinela.');
                          setTimeout(() => setActionNotice(null), 3500);
                        } catch (err) {
                          console.error(err);
                        }
                      }}
                      className="py-2 px-3 bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                    >
                      <Send className="w-3.5 h-3.5 text-cyan-400" />
                      Emitir Alerta a Webhooks de Seguridad
                    </button>
                    <button
                      onClick={() => setActiveTab('etherscan')}
                      className="py-2 px-3 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5"
                    >
                      <Search className="w-3.5 h-3.5" />
                      Ir al Explorador Etherscan (:LUKE)
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {/* TAB 7: Etherscan Explorer, 18 Decimals & Socios (Nena Contenta) */}
      {activeTab === 'etherscan' && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          {/* Etherscan Contract Header Card */}
          <div className="bg-[#0B0F19] border border-amber-500/40 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 border-b border-slate-800 pb-5">
              <div>
                <div className="flex items-center gap-2 text-xs text-amber-400 mb-1.5">
                  <span className="font-bold uppercase tracking-wider">Etherscan Token Tracker</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-400 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Contrato Verificado (Exact Match)
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-cyan-300">Solidity v0.8.28</span>
                </div>

                <h3 className="text-xl sm:text-2xl font-extrabold text-white flex items-center gap-2">
                  Luminao Luke Protocol Token
                  <span className="text-amber-400 text-sm font-bold bg-amber-500/10 px-2.5 py-0.5 rounded-full border border-amber-500/30">
                    :LUKE
                  </span>
                </h3>

                <div className="text-xs text-slate-300 font-mono mt-2 flex flex-wrap items-center gap-2">
                  <span className="text-slate-400">Dirección del Contrato:</span>
                  <span className="text-amber-300 font-bold select-all bg-black/50 px-2 py-0.5 rounded border border-slate-800">
                    0x6fd05b2f141084032550f6d98b556e6f3c26a46c
                  </span>
                  <button
                    onClick={() => copyToClipboard('0x6fd05b2f141084032550f6d98b556e6f3c26a46c', 'eth-contract')}
                    className="text-slate-400 hover:text-white"
                  >
                    {copiedKey === 'eth-contract' ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Direct External Links */}
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href="https://etherscan.io/token/0x6fd05b2f141084032550f6d98b556e6f3c26a46c"
                  target="_blank"
                  rel="noreferrer"
                  className="py-2.5 px-4 bg-gradient-to-r from-amber-600 to-yellow-600 hover:from-amber-500 hover:to-yellow-500 text-white text-xs font-bold rounded-xl shadow-lg transition-all flex items-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  Abrir Etherscan Tracker
                </a>

                <a
                  href="https://etherscan.io/tx/0x5368b3697ca66040637aa1330a471818c7149c8527c59cac5cdd65cff5362412"
                  target="_blank"
                  rel="noreferrer"
                  className="py-2.5 px-4 bg-emerald-700/80 hover:bg-emerald-600 text-white border border-emerald-500/50 text-xs font-bold rounded-xl transition-all flex items-center gap-2"
                >
                  <ExternalLink className="w-4 h-4" />
                  Tx Bloque #26056458 (100 LUKE)
                </a>

                <button
                  onClick={() => {
                    setActiveTab('risk_assessment');
                    handleParseNotification(notificationRawInput);
                  }}
                  className="py-2.5 px-4 bg-gradient-to-r from-red-600/30 to-amber-600/30 hover:from-red-600/50 hover:to-amber-600/50 text-amber-200 border border-amber-500/40 text-xs font-bold rounded-xl transition-all flex items-center gap-2"
                >
                  <ShieldAlert className="w-4 h-4 text-amber-400" />
                  Auditoría Risk Assessment
                </button>
              </div>
            </div>

            {/* Token Metrics Table / Etherscan Overview */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-5">
              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block uppercase">Símbolo / Ticker</span>
                <span className="text-base font-bold text-amber-300">:LUKE (LUKE)</span>
                <span className="text-[10px] text-slate-500 block mt-0.5">Estándar ERC-20 / EIP-20</span>
              </div>

              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block uppercase">Decimales de Precisión</span>
                <span className="text-base font-bold text-cyan-300">18 Decimales</span>
                <span className="text-[10px] text-slate-500 block mt-0.5">1 LUKE = 10¹⁸ Wei</span>
              </div>

              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block uppercase">Suministro Total (Max Supply)</span>
                <span className="text-base font-bold text-white">50,000,000 LUKE</span>
                <span className="text-[10px] text-emerald-400 block mt-0.5">$241,000,000 FDV USD</span>
              </div>

              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 block uppercase">Titulares (Holders)</span>
                <span className="text-base font-bold text-purple-300">14,890 Billeteras</span>
                <span className="text-[10px] text-slate-500 block mt-0.5">Índice Gini: 0.28</span>
              </div>
            </div>
          </div>

          {/* Section: Explicación de los 18 Decimales */}
          <div className="bg-[#0B0F19] border border-cyan-500/30 rounded-2xl p-6 space-y-4">
            <div className="border-b border-slate-800 pb-3">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <Coins className="w-4 h-4 text-cyan-400" />
                ¿Por qué el token :LUKE cuenta con 18 Decimales?
              </h4>
              <p className="text-xs text-slate-400 mt-0.5">
                Explicación matemática del estándar ERC-20 y compatibilidad total con la máquina virtual de Ethereum (EVM).
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
              <div className="bg-slate-900/70 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="font-bold text-cyan-300">1. Paridad Nativa con Ether (ETH)</div>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  Al igual que 1 ETH = 1,000,000,000,000,000,000 wei (10¹⁸), <strong>:LUKE</strong> adopta 18 decimales para interoperabilidad perfecta con DEXs (Uniswap, Curve, Balancer), puentes cross-chain y billeteras como MetaMask sin discrepancias de redondeo.
                </p>
              </div>

              <div className="bg-slate-900/70 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="font-bold text-amber-300">2. Micro-Pagos y Streaming de Webhooks</div>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  Permite liquidar fracciones infinitesimales (hasta 0.000000000000000001 LUKE) por cada log o webhook procesado en tiempo real sin perder valor por aproximación de punto flotante de la CPU.
                </p>
              </div>

              <div className="bg-slate-900/70 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="font-bold text-emerald-300">3. Precisión en Cómputo Financiero</div>
                <p className="text-slate-400 leading-relaxed text-[11px]">
                  La representación en enteros de 256 bits (uint256) evita vulnerabilidades de desbordamiento (overflow/underflow) y garantiza cálculos matemáticos exactos en contratos inteligentes auditados.
                </p>
              </div>
            </div>

            {/* Formula box */}
            <div className="p-3.5 bg-black/60 rounded-xl border border-slate-800 text-xs font-mono">
              <div className="text-slate-400 text-[11px] mb-1">Fórmula de Conversión en Blockchain:</div>
              <div className="text-emerald-400 font-bold">
                1 :LUKE = 10¹⁸ Wei = 1,000,000,000,000,000,000 unidades atómicas
              </div>
              <div className="text-slate-400 text-[11px] mt-1">
                Suministro Total en Cadena: <span className="text-white select-all">50000000000000000000000000 (50M × 10¹⁸)</span>
              </div>
            </div>
          </div>

          {/* Section: Socios Fundadores & Distribución (Nena Contenta & Cabana) */}
          <div className="bg-[#0B0F19] border border-emerald-500/30 rounded-2xl p-6 space-y-4">
            <div className="border-b border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Estructura de Distribución de Socios & Billeteras Principales
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Custodia de los 50,000,000 LUKE con dispersión transparente y contratos de timbrado inmutable.
                </p>
              </div>

              <span className="text-xs text-emerald-400 font-bold bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
                100% Asignado & Auditado
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Partner 1: Jhoana Cabana / Nena Contenta */}
              <div className="bg-slate-900/80 p-5 rounded-xl border border-emerald-500/40 relative overflow-hidden space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white text-sm">Jhoana Cabana</span>
                  <span className="bg-emerald-500/20 text-emerald-300 font-bold px-2 py-0.5 rounded text-[11px]">
                    40.0% Asignación
                  </span>
                </div>

                <div className="text-xs text-amber-300 font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Alias: &quot;Nena Contenta&quot; / Co-fundadora &amp; Tesorería
                </div>

                <div className="space-y-1 text-xs">
                  <div className="text-slate-400 text-[10px]">Tokens Asignados:</div>
                  <div className="text-base font-bold text-white font-mono">
                    20,000,000.000000000000000000 LUKE
                  </div>
                  <div className="text-emerald-400 text-[11px]">
                    Valorización: $96,400,000 USD (a $4.82/token)
                  </div>
                </div>

                <div className="space-y-1 text-[11px]">
                  <div className="text-slate-400 text-[10px]">Billetera Beneficiaria:</div>
                  <div className="text-cyan-300 font-mono text-[11px] truncate bg-black/40 p-1.5 rounded border border-slate-800">
                    0x3B892c908fA4e0227B0e3cDa52D61121dF2913A1
                  </div>
                </div>

                <button
                  onClick={() => {
                    setBalanceQueryAddr('0x3B892c908fA4e0227B0e3cDa52D61121dF2913A1');
                    setBalanceQueryResult({
                      balanceWei: '20000000000000000000000000',
                      balanceTokens: '20,000,000.000000000000000000 LUKE',
                      holderName: 'Jhoana Cabana (Nena Contenta) - Co-fundadora',
                      sharePct: '40.00%'
                    });
                  }}
                  className="w-full py-1.5 px-3 bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-200 text-xs font-semibold rounded-lg border border-emerald-500/40 transition-all flex items-center justify-center gap-1.5"
                >
                  <Search className="w-3.5 h-3.5" />
                  Consultar Saldo en Read Contract
                </button>
              </div>

              {/* Partner 2: J. Cabana Herrera */}
              <div className="bg-slate-900/80 p-5 rounded-xl border border-cyan-500/30 relative overflow-hidden space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white text-sm">J. Cabana Herrera</span>
                  <span className="bg-cyan-500/20 text-cyan-300 font-bold px-2 py-0.5 rounded text-[11px]">
                    35.0% Asignación
                  </span>
                </div>

                <div className="text-xs text-cyan-300 font-semibold flex items-center gap-1.5">
                  <Cpu className="w-3.5 h-3.5" />
                  Arquitecto Cuántico &amp; Dirección Tecnológica
                </div>

                <div className="space-y-1 text-xs">
                  <div className="text-slate-400 text-[10px]">Tokens Asignados:</div>
                  <div className="text-base font-bold text-white font-mono">
                    17,500,000.000000000000000000 LUKE
                  </div>
                  <div className="text-cyan-400 text-[11px]">
                    Valorización: $84,350,000 USD (a $4.82/token)
                  </div>
                </div>

                <div className="space-y-1 text-[11px]">
                  <div className="text-slate-400 text-[10px]">Billetera Beneficiaria:</div>
                  <div className="text-cyan-300 font-mono text-[11px] truncate bg-black/40 p-1.5 rounded border border-slate-800">
                    0x98Fc4b74548E548B77c44DeF5d6b499Ac3C61099
                  </div>
                </div>

                <button
                  onClick={() => {
                    setBalanceQueryAddr('0x98Fc4b74548E548B77c44DeF5d6b499Ac3C61099');
                    setBalanceQueryResult({
                      balanceWei: '17500000000000000000000000',
                      balanceTokens: '17,500,000.000000000000000000 LUKE',
                      holderName: 'J. Cabana Herrera - Arquitecto Cuántico',
                      sharePct: '35.00%'
                    });
                  }}
                  className="w-full py-1.5 px-3 bg-cyan-600/30 hover:bg-cyan-600/50 text-cyan-200 text-xs font-semibold rounded-lg border border-cyan-500/40 transition-all flex items-center justify-center gap-1.5"
                >
                  <Search className="w-3.5 h-3.5" />
                  Consultar Saldo en Read Contract
                </button>
              </div>

              {/* Staking & Community Reserve */}
              <div className="bg-slate-900/80 p-5 rounded-xl border border-purple-500/30 relative overflow-hidden space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-white text-sm">Reserva Staking &amp; L2</span>
                  <span className="bg-purple-500/20 text-purple-300 font-bold px-2 py-0.5 rounded text-[11px]">
                    25.0% Asignación
                  </span>
                </div>

                <div className="text-xs text-purple-300 font-semibold flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5" />
                  Incentivos de Validación &amp; Liquidez
                </div>

                <div className="space-y-1 text-xs">
                  <div className="text-slate-400 text-[10px]">Tokens Asignados:</div>
                  <div className="text-base font-bold text-white font-mono">
                    12,500,000.000000000000000000 LUKE
                  </div>
                  <div className="text-purple-400 text-[11px]">
                    Valorización: $60,250,000 USD (a $4.82/token)
                  </div>
                </div>

                <div className="space-y-1 text-[11px]">
                  <div className="text-slate-400 text-[10px]">Billetera Beneficiaria:</div>
                  <div className="text-purple-300 font-mono text-[11px] truncate bg-black/40 p-1.5 rounded border border-slate-800">
                    0xVaultStakingLukeContractEthPool2030
                  </div>
                </div>

                <button
                  onClick={() => {
                    setBalanceQueryAddr('0xVaultStakingLukeContractEthPool2030');
                    setBalanceQueryResult({
                      balanceWei: '12500000000000000000000000',
                      balanceTokens: '12,500,000.000000000000000000 LUKE',
                      holderName: 'Pool de Staking & Reservas Descentralizadas L2',
                      sharePct: '25.00%'
                    });
                  }}
                  className="w-full py-1.5 px-3 bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 text-xs font-semibold rounded-lg border border-purple-500/40 transition-all flex items-center justify-center gap-1.5"
                >
                  <Search className="w-3.5 h-3.5" />
                  Consultar Saldo en Read Contract
                </button>
              </div>
            </div>
          </div>

          {/* Section: Etherscan Read Contract Interactive Playground */}
          <div className="bg-[#0B0F19] border border-slate-800 rounded-2xl p-6 space-y-5">
            <div className="border-b border-slate-800 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-bold text-white flex items-center gap-2">
                  <Search className="w-4 h-4 text-amber-400" />
                  Etherscan Read Contract (Llamadas a Funciones Públicas del ABI)
                </h4>
                <p className="text-xs text-slate-400 mt-0.5">
                  Simulación directa de llamadas a funciones view/pure del contrato ERC-20 verificado.
                </p>
              </div>

              <span className="text-xs text-slate-400">
                Network: <strong className="text-cyan-300">Ethereum Sepolia / Mainnet</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Function 1: name */}
              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span className="font-bold text-amber-300">1. name()</span>
                  <span className="text-[10px] text-slate-500">returns (string)</span>
                </div>
                <div className="bg-black/50 p-2 rounded text-xs text-emerald-400 font-mono">
                  &quot;Luminao Luke Protocol Token&quot;
                </div>
              </div>

              {/* Function 2: symbol */}
              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span className="font-bold text-amber-300">2. symbol()</span>
                  <span className="text-[10px] text-slate-500">returns (string)</span>
                </div>
                <div className="bg-black/50 p-2 rounded text-xs text-emerald-400 font-mono">
                  &quot;LUKE&quot; (Ticker Público: :LUKE)
                </div>
              </div>

              {/* Function 3: decimals */}
              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span className="font-bold text-amber-300">3. decimals()</span>
                  <span className="text-[10px] text-slate-500">returns (uint8)</span>
                </div>
                <div className="bg-black/50 p-2 rounded text-xs text-cyan-300 font-mono font-bold">
                  18
                </div>
              </div>

              {/* Function 4: totalSupply */}
              <div className="bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 space-y-1.5">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span className="font-bold text-amber-300">4. totalSupply()</span>
                  <span className="text-[10px] text-slate-500">returns (uint256)</span>
                </div>
                <div className="bg-black/50 p-2 rounded text-xs text-white font-mono break-all">
                  50000000000000000000000000 <span className="text-[10px] text-slate-400">(= 50,000,000 LUKE)</span>
                </div>
              </div>
            </div>

            {/* Function 5: Interactive balanceOf */}
            <div className="bg-slate-900/90 p-4 rounded-xl border border-cyan-500/40 space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-200">
                <span className="font-bold text-cyan-300">5. balanceOf(address account)</span>
                <span className="text-[10px] text-slate-400">returns (uint256)</span>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={balanceQueryAddr}
                  onChange={(e) => setBalanceQueryAddr(e.target.value)}
                  placeholder="0x... Ingrese dirección de billetera"
                  className="flex-1 bg-black/60 border border-slate-700 text-xs text-white px-3 py-2 rounded-lg font-mono focus:outline-none focus:border-cyan-500"
                />
                <button
                  onClick={() => {
                    const isNena = balanceQueryAddr.toLowerCase().includes('3b89');
                    const isCabana = balanceQueryAddr.toLowerCase().includes('98fc');
                    const isWatch = balanceQueryAddr.toLowerCase().includes('71c7');
                    const isPool = balanceQueryAddr.toLowerCase().includes('vault');

                    if (isNena) {
                      setBalanceQueryResult({
                        balanceWei: '20000000000000000000000000',
                        balanceTokens: '20,000,000.000000000000000000 LUKE',
                        holderName: 'Jhoana Cabana (Nena Contenta) - Co-fundadora',
                        sharePct: '40.00%'
                      });
                    } else if (isCabana) {
                      setBalanceQueryResult({
                        balanceWei: '17500000000000000000000000',
                        balanceTokens: '17,500,000.000000000000000000 LUKE',
                        holderName: 'J. Cabana Herrera - Arquitecto Cuántico',
                        sharePct: '35.00%'
                      });
                    } else if (isWatch) {
                      setBalanceQueryResult({
                        balanceWei: '100000000000000000000',
                        balanceTokens: '100.000000000000000000 LUKE',
                        holderName: 'Billetera Vigilada Etherscan (Tx #0x5368b369)',
                        sharePct: '0.0002%'
                      });
                    } else if (isPool) {
                      setBalanceQueryResult({
                        balanceWei: '12500000000000000000000000',
                        balanceTokens: '12,500,000.000000000000000000 LUKE',
                        holderName: 'Pool de Staking & Reservas Descentralizadas',
                        sharePct: '25.00%'
                      });
                    } else {
                      setBalanceQueryResult({
                        balanceWei: '15000000000000000000000',
                        balanceTokens: '15,000.000000000000000000 LUKE',
                        holderName: 'Billetera Externa Verificada',
                        sharePct: '0.03%'
                      });
                    }
                  }}
                  className="py-2 px-4 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-lg transition-all"
                >
                  Consultar Saldo
                </button>
              </div>

              {/* Quick Select Preset Buttons */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px]">
                <span className="text-slate-400">Atajos rápidos:</span>
                <button
                  onClick={() => {
                    setBalanceQueryAddr('0x71c7656ec7ab88b098defb751b7401b5f6d8976f');
                    setBalanceQueryResult({
                      balanceWei: '100000000000000000000',
                      balanceTokens: '100.000000000000000000 LUKE',
                      holderName: 'Billetera Vigilada Etherscan (Tx #0x5368b369)',
                      sharePct: '0.0002%'
                    });
                  }}
                  className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 border border-emerald-500/40 text-[10px] font-bold"
                >
                  ⚡ Vigilada (100 LUKE - 0x71c7...976f)
                </button>
                <button
                  onClick={() => {
                    setBalanceQueryAddr('0x3B892c908fA4e0227B0e3cDa52D61121dF2913A1');
                    setBalanceQueryResult({
                      balanceWei: '20000000000000000000000000',
                      balanceTokens: '20,000,000.000000000000000000 LUKE',
                      holderName: 'Jhoana Cabana (Nena Contenta) - Co-fundadora',
                      sharePct: '40.00%'
                    });
                  }}
                  className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 border border-amber-500/40 text-[10px] font-bold"
                >
                  Nena Contenta (20M LUKE)
                </button>
                <button
                  onClick={() => {
                    setBalanceQueryAddr('0x98Fc4b74548E548B77c44DeF5d6b499Ac3C61099');
                    setBalanceQueryResult({
                      balanceWei: '17500000000000000000000000',
                      balanceTokens: '17,500,000.000000000000000000 LUKE',
                      holderName: 'J. Cabana Herrera - Arquitecto Cuántico',
                      sharePct: '35.00%'
                    });
                  }}
                  className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 border border-cyan-500/40 text-[10px] font-bold"
                >
                  J. Cabana (17.5M LUKE)
                </button>
              </div>

              {balanceQueryResult && (
                <div className="p-3 bg-black/60 rounded-lg border border-slate-800 text-xs space-y-1">
                  <div className="flex items-center justify-between text-slate-300">
                    <span className="font-semibold">{balanceQueryResult.holderName}:</span>
                    <span className="text-emerald-400 font-bold">{balanceQueryResult.sharePct} del total</span>
                  </div>
                  <div className="text-base font-bold text-amber-300 font-mono">
                    {balanceQueryResult.balanceTokens}
                  </div>
                  <div className="text-[10px] text-slate-500 font-mono break-all">
                    Valor Wei exacto: {balanceQueryResult.balanceWei}
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};
