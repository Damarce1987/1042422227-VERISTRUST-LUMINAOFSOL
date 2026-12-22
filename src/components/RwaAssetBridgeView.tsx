import React, { useState, useEffect, useMemo } from 'react';
import {
  Wallet,
  FileText,
  Layers,
  ShieldCheck,
  ArrowRightLeft,
  RefreshCw,
  CheckCircle2,
  Cpu,
  Upload,
  Sparkles,
  Lock,
  Building2,
  User,
  TrendingUp,
  AlertTriangle,
  Zap
} from 'lucide-react';
import { JupiterDevnetPanel } from './JupiterDevnetPanel';

interface BridgeAsset {
  id: string;
  name: string;
  symbol: string;
  commodity: string;
  protocol: string;
  portfolio_scope: 'NEGOCIO' | 'PERSONAL';
  doc_sha256: string;
  doc_metadata: string;
  mint_address: string;
  tx_signature: string;
  zkp_groth16_proof: string;
  token_supply: number;
  available_balance: number;
  unit_price_usd: number;
  currentValuationUsd: number;
  currentValuationCop: number;
  wallet_address: string;
  status: string;
  created_at: string;
}

const COMMODITIES = [
  { name: 'Oro', defaultSymbol: 'rGOLD', defaultPrice: 84.2 },
  { name: 'Litio', defaultSymbol: 'rLITH', defaultPrice: 24.5 },
  { name: 'Petróleo', defaultSymbol: 'rPETRO', defaultPrice: 6.75 },
  { name: 'Superconductores & Chips', defaultSymbol: 'rCHIP', defaultPrice: 32.0 },
  { name: 'Materiales de Reciclaje', defaultSymbol: 'rRECIC', defaultPrice: 11.5 },
  { name: 'Nodos Blockchain & Oráculos', defaultSymbol: 'rNODE', defaultPrice: 18.4 },
  { name: 'Cobre', defaultSymbol: 'rCOPP', defaultPrice: 9.8 }
];

const PROTOCOLS = ['SPL Token-2022', 'SolRWA Vault', 'Metaplex RWA Core'];

export const RwaAssetBridgeView: React.FC = () => {
  const [stateData, setStateData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [actionBusy, setActionBusy] = useState(false);
  const [activeTab, setActiveTab] = useState<'WIZARD' | 'AMM' | 'PORTFOLIO' | 'JUPITER_DEVNET'>('WIZARD');
  const [scopeFilter, setScopeFilter] = useState<'ALL' | 'NEGOCIO' | 'PERSONAL'>('ALL');
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  const [bannerSuccess, setBannerSuccess] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);

  // Step 1: Wallet
  const [walletAddress, setWalletAddress] = useState('PaymEPK2oqwT9TXAVfadjztH2H6KfLEB9Hhd5Q5frvP');
  const [walletProvider, setWalletProvider] = useState<'Phantom' | 'Solflare' | 'ZKP-Verified'>('Phantom');

  // Step 2: SHA-256 Document Digitization
  const [commodity, setCommodity] = useState('Litio');
  const [docMetadata, setDocMetadata] = useState('Certificado de Ensayo y Custodia 2026 — Lote Verificado SPV');
  const [docFileName, setDocFileName] = useState<string | null>(null);
  const [docSha256, setDocSha256] = useState('');

  // Step 3: Protocol & Fractionalization
  const [assetName, setAssetName] = useState('Reserva Fraccionada Litio Andino');
  const [assetSymbol, setAssetSymbol] = useState('rLITH2');
  const [protocol, setProtocol] = useState('SPL Token-2022');
  const [portfolioScope, setPortfolioScope] = useState<'NEGOCIO' | 'PERSONAL'>('NEGOCIO');
  const [tokenSupply, setTokenSupply] = useState('2500');
  const [unitPriceUsd, setUnitPriceUsd] = useState('24.5');

  // Step 4 result
  const [mintResult, setMintResult] = useState<any>(null);

  // AMM Swap State
  const [selectedPoolId, setSelectedPoolId] = useState('');
  const [swapDirection, setSwapDirection] = useState<'RWA_TO_USDC' | 'USDC_TO_RWA'>('RWA_TO_USDC');
  const [swapAmount, setSwapAmount] = useState('100');
  const [lastSwap, setLastSwap] = useState<any>(null);

  const fetchState = async () => {
    setLoading(true);
    setBannerError(null);
    try {
      const res = await fetch('/api/rwa-bridge/state');
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'No se pudo cargar el estado de Luminax RWA Asset Bridge.');
      }
      setStateData(data);
      if (data.activeWallet?.address) {
        setWalletAddress(data.activeWallet.address);
      }
      if (data.pools?.length > 0 && !selectedPoolId) {
        setSelectedPoolId(data.pools[0].id);
      }
    } catch (err: any) {
      setBannerError(err?.message || 'Error consultando /api/rwa-bridge/state.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchState();
  }, []);

  // Real SHA-256 via Web Crypto API
  const computeWebCryptoSha256 = async (bufferOrText: ArrayBuffer | string) => {
    const bytes =
      typeof bufferOrText === 'string'
        ? new TextEncoder().encode(bufferOrText)
        : new Uint8Array(bufferOrText);
    const digest = await window.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  };

  const handleFileUploadSha256 = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDocFileName(file.name);
    const buffer = await file.arrayBuffer();
    const hex = await computeWebCryptoSha256(buffer);
    setDocSha256(hex);
    setDocMetadata(`Archivo: ${file.name} (${(file.size / 1024).toFixed(1)} KB) · Materia Prima: ${commodity}`);
  };

  const handleComputeMetadataHash = async () => {
    const payload = `${commodity}|${docMetadata}|${new Date().toISOString().slice(0, 10)}`;
    const hex = await computeWebCryptoSha256(payload);
    setDocSha256(hex);
  };

  const handleConnectBrowserWallet = async (providerName: 'Phantom' | 'Solflare' | 'ZKP-Verified') => {
    setWalletProvider(providerName);
    setActionBusy(true);
    setBannerError(null);
    setBannerSuccess(null);
    try {
      let resolvedAddress = walletAddress;
      const win = window as any;
      if (providerName === 'Phantom' && win?.solana?.isPhantom) {
        try {
          const resp = await win.solana.connect();
          if (resp?.publicKey?.toString()) resolvedAddress = resp.publicKey.toString();
        } catch {
          // Keep user's verified address if popup dismissed
        }
      } else if (providerName === 'Solflare' && win?.solflare?.isSolflare) {
        try {
          await win.solflare.connect();
          if (win.solflare.publicKey?.toString()) resolvedAddress = win.solflare.publicKey.toString();
        } catch {}
      }

      const res = await fetch('/api/rwa-bridge/wallet', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: resolvedAddress,
          provider: providerName,
          privacyMirrorEnabled: true
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error vinculando billetera.');
      setStateData(data);
      setBannerSuccess(`Billetera ${providerName} vinculada con compromiso Groth16: ${data.wallet.zkpCommitment.slice(0, 22)}...`);
      setWizardStep(2);
    } catch (err: any) {
      setBannerError(err?.message || 'Error al vincular billetera.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleMintRwaToken = async () => {
    setActionBusy(true);
    setBannerError(null);
    setBannerSuccess(null);
    try {
      let finalHash = docSha256;
      if (!finalHash) {
        finalHash = await computeWebCryptoSha256(`${commodity}|${docMetadata}`);
        setDocSha256(finalHash);
      }

      const res = await fetch('/api/rwa-bridge/tokenize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: assetName,
          symbol: assetSymbol,
          commodity,
          protocol,
          portfolioScope,
          docSha256: finalHash,
          docMetadata,
          tokenSupply: Number(tokenSupply),
          unitPriceUsd: Number(unitPriceUsd),
          walletAddress
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error emitiendo token RWA.');
      setStateData(data);
      setMintResult(data.mintedAsset);
      setBannerSuccess(`Token SPL ${data.mintedAsset.symbol} emitido on-chain con Mint Address ${data.mintedAsset.mintAddress.slice(0, 14)}...`);
      setWizardStep(5);
      if (data.pools?.length > 0) {
        setSelectedPoolId(data.pools[0].id);
      }
    } catch (err: any) {
      setBannerError(err?.message || 'No se pudo completar la emisión on-chain.');
    } finally {
      setActionBusy(false);
    }
  };

  const selectedPool = useMemo(
    () => stateData?.pools?.find((p: any) => p.id === selectedPoolId) || stateData?.pools?.[0],
    [stateData, selectedPoolId]
  );

  const selectedPoolAsset = useMemo(
    () => stateData?.assets?.find((a: BridgeAsset) => a.id === selectedPool?.asset_id),
    [stateData, selectedPool]
  );

  // Client preview of x * y = k curve with 0.25% LP fee
  const swapQuote = useMemo(() => {
    if (!selectedPool) return null;
    const qty = Number(swapAmount);
    if (!Number.isFinite(qty) || qty <= 0) return null;

    const x = selectedPool.reserve_rwa;
    const y = selectedPool.reserve_usdc;
    const k = x * y;
    const spotBefore = y / x;
    const feeRate = 0.0025;

    if (swapDirection === 'RWA_TO_USDC') {
      const effectiveIn = qty * (1 - feeRate);
      const newX = x + effectiveIn;
      const newY = k / newX;
      const out = Math.max(0, y - newY);
      const impact = Math.abs(((newY / newX - spotBefore) / spotBefore) * 100);
      return {
        outLabel: `${out.toFixed(2)} USDC`,
        outCop: Math.round(out * (stateData?.oracle?.usdCopRate || 4185)),
        feeUsdc: (qty * spotBefore * feeRate).toFixed(2),
        impactPct: impact.toFixed(3)
      };
    } else {
      const effectiveIn = qty * (1 - feeRate);
      const newY = y + effectiveIn;
      const newX = k / newY;
      const out = Math.max(0, x - newX);
      const impact = Math.abs(((newY / newX - spotBefore) / spotBefore) * 100);
      return {
        outLabel: `${out.toFixed(4)} ${selectedPool.token_symbol}`,
        outCop: Math.round(qty * (stateData?.oracle?.usdCopRate || 4185)),
        feeUsdc: (qty * feeRate).toFixed(2),
        impactPct: impact.toFixed(3)
      };
    }
  }, [selectedPool, swapAmount, swapDirection, stateData]);

  const handleExecuteSwap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPool) return;
    setActionBusy(true);
    setBannerError(null);
    setBannerSuccess(null);
    try {
      const res = await fetch('/api/rwa-bridge/swap', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          poolId: selectedPool.id,
          direction: swapDirection,
          amountIn: Number(swapAmount)
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error ejecutando swap AMM.');
      setStateData(data);
      setLastSwap(data.swap);
      setBannerSuccess(
        `Swap AMM liquidado (${data.swap.pairName}): recibido ${data.swap.amountOut} · Asiento contable ${data.swap.accountingRef}`
      );
    } catch (err: any) {
      setBannerError(err?.message || 'Error al ejecutar swap AMM.');
    } finally {
      setActionBusy(false);
    }
  };

  const filteredAssets: BridgeAsset[] = useMemo(() => {
    const list: BridgeAsset[] = stateData?.assets || [];
    if (scopeFilter === 'ALL') return list;
    return list.filter((a) => a.portfolio_scope === scopeFilter);
  }, [stateData, scopeFilter]);

  const usdCopRate = stateData?.oracle?.usdCopRate || 4185;

  return (
    <div className="max-w-7xl mx-auto space-y-6 text-slate-100 p-2 sm:p-4">
      {/* Header Banner */}
      <div className="bg-[#121318] border border-cyan-500/25 rounded-2xl p-6 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-cyan-500/10 border border-cyan-500/30 rounded-xl text-cyan-400">
              <Layers className="w-7 h-7" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-300 mb-1">
                <span>Solana SPL &amp; ZK-Proof Bridge</span>
                <span aria-hidden="true">·</span>
                <span>Privacidad Ética (Zero-Knowledge)</span>
                <span aria-hidden="true">·</span>
                <span>AMM x · y = k (0.25% LP)</span>
              </div>
              <h1 className="text-xl font-bold tracking-tight text-slate-100">
                Luminax RWA Asset Bridge
              </h1>
              <p className="text-xs text-gray-400 mt-1 max-w-3xl">
                Puente simplificado de 5 pasos para digitalizar materias primas reales en tokens fraccionados SPL sobre Solana y convertirlos en liquidez inmediata mediante pools AMM.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className="px-3.5 py-2 bg-black/50 border border-white/10 rounded-xl text-xs font-mono">
              <span className="text-gray-400">Solana Slot: </span>
              <span className="text-emerald-400 font-bold tabular-nums">
                {stateData?.solana?.slot ? stateData.solana.slot.toLocaleString() : '—'}
              </span>
              <span className="text-gray-500 mx-1.5">|</span>
              <span className="text-cyan-300 tabular-nums">
                {stateData?.solana?.tps ? `${stateData.solana.tps.toLocaleString()} TPS` : '—'}
              </span>
            </div>
            <button
              type="button"
              onClick={fetchState}
              disabled={loading}
              className="px-4 py-2 bg-cyan-600 hover:bg-cyan-500 text-black font-semibold rounded-xl text-xs flex items-center gap-2 transition cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>Actualizar Indexador</span>
            </button>
          </div>
        </div>

        {/* Personal vs Negocio Summary Strip */}
        <div className="mt-5 grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div className="p-3.5 bg-black/40 border border-white/10 rounded-xl">
            <span className="text-[11px] text-gray-400 block">Patrimonio Total Tokenizado</span>
            <span className="text-lg font-bold font-mono tabular-nums text-slate-100">
              ${stateData?.summary ? stateData.summary.totalUsd.toLocaleString() : '—'} USD
            </span>
            <span className="text-[11px] text-gray-400 font-mono tabular-nums block">
              ≈ {stateData?.summary ? stateData.summary.totalCop.toLocaleString() : '—'} COP
            </span>
          </div>
          <div className="p-3.5 bg-black/40 border border-white/10 rounded-xl">
            <span className="text-[11px] text-gray-400 flex items-center gap-1.5">
              <Building2 className="w-3.5 h-3.5 text-cyan-400" /> Cartera de Negocio
            </span>
            <span className="text-lg font-bold font-mono tabular-nums text-cyan-300">
              ${stateData?.summary ? stateData.summary.negocioUsd.toLocaleString() : '—'} USD
            </span>
            <span className="text-[11px] text-gray-400 font-mono block">
              {stateData?.summary?.negocioCount ?? 0} activos corporativos SPV
            </span>
          </div>
          <div className="p-3.5 bg-black/40 border border-white/10 rounded-xl">
            <span className="text-[11px] text-gray-400 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-emerald-400" /> Finanzas Personales
            </span>
            <span className="text-lg font-bold font-mono tabular-nums text-emerald-400">
              ${stateData?.summary ? stateData.summary.personalUsd.toLocaleString() : '—'} USD
            </span>
            <span className="text-[11px] text-gray-400 font-mono block">
              {stateData?.summary?.personalCount ?? 0} asignaciones personales
            </span>
          </div>
          <div className="p-3.5 bg-black/40 border border-white/10 rounded-xl">
            <span className="text-[11px] text-gray-400 block">Oráculo USD/COP &amp; Volumen AMM</span>
            <span className="text-lg font-bold font-mono tabular-nums text-amber-300">
              ${usdCopRate.toLocaleString()} COP
            </span>
            <span className="text-[11px] text-gray-400 font-mono tabular-nums block">
              Volumen Pools: ${stateData?.summary ? stateData.summary.totalVolumeUsdc.toLocaleString() : '0'} USDC
            </span>
          </div>
        </div>

        {/* Section Tabs */}
        <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-black/50 border border-white/10 rounded-xl">
            <button
              type="button"
              onClick={() => setActiveTab('WIZARD')}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'WIZARD' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>Puente Guiado RWA (5 Pasos)</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('AMM')}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'AMM' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'text-gray-400 hover:text-white'
              }`}
            >
              <ArrowRightLeft className="w-3.5 h-3.5" />
              <span>Pools AMM de Liquidez Instantánea</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('PORTFOLIO')}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'PORTFOLIO' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'text-gray-400 hover:text-white'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Auditoría Personal vs Negocio</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('JUPITER_DEVNET')}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'JUPITER_DEVNET' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/35' : 'text-gray-400 hover:text-white'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Jupiter Devnet (Cotizar &amp; Simular)</span>
            </button>
          </div>
        </div>
      </div>

      {/* Banners */}
      {bannerSuccess && (
        <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{bannerSuccess}</span>
        </div>
      )}

      {bannerError && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{bannerError}</span>
        </div>
      )}

      {/* VIEW 1: 5-STEP GUIDED TOKENIZATION WIZARD */}
      {activeTab === 'WIZARD' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-6">
            {/* Step Indicator Strip */}
            <div className="grid grid-cols-5 gap-2 text-[11px] font-mono">
              {[
                { s: 1, label: '1. Wallet ZK' },
                { s: 2, label: '2. SHA-256' },
                { s: 3, label: '3. SPL Spec' },
                { s: 4, label: '4. Emitir' },
                { s: 5, label: '5. AMM' }
              ].map((item) => (
                <button
                  key={item.s}
                  type="button"
                  onClick={() => setWizardStep(item.s as any)}
                  className={`py-2 px-2 rounded-lg border text-center transition cursor-pointer ${
                    wizardStep === item.s
                      ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300 font-bold'
                      : wizardStep > item.s
                      ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                      : 'bg-black/40 border-white/10 text-gray-400'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Step 1: Solana Wallet + ZK-Proof */}
            {wizardStep === 1 && (
              <div className="space-y-4 text-xs">
                <h2 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                  <Wallet className="w-4 h-4" /> Paso 1: Configurar Billetera Solana con Privacidad Zero-Knowledge
                </h2>
                <p className="text-gray-400">
                  Vincula tu billetera Phantom, Solflare o dirección verificada. Tus activos permanecen bajo tu soberanía total mediante compromiso Groth16 sin custodia centralizada.
                </p>

                <div className="space-y-1.5">
                  <label className="text-gray-300 font-semibold">Dirección Pública Solana:</label>
                  <input
                    type="text"
                    value={walletAddress}
                    onChange={(e) => setWalletAddress(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2.5 font-mono text-slate-100 focus:outline-none focus:border-cyan-500/50"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {(['Phantom', 'Solflare', 'ZKP-Verified'] as const).map((prov) => (
                    <button
                      key={prov}
                      type="button"
                      disabled={actionBusy}
                      onClick={() => handleConnectBrowserWallet(prov)}
                      className={`py-3 px-4 rounded-xl border font-semibold flex items-center justify-center gap-2 transition cursor-pointer ${
                        walletProvider === prov
                          ? 'bg-cyan-600 text-black border-cyan-400'
                          : 'bg-black/40 hover:bg-white/10 border-white/10 text-slate-200'
                      }`}
                    >
                      <Wallet className="w-4 h-4" />
                      <span>Conectar {prov}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 2: SHA-256 Document Digitization */}
            {wizardStep === 2 && (
              <div className="space-y-4 text-xs">
                <h2 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                  <FileText className="w-4 h-4" /> Paso 2: Digitalización Documental SHA-256 (Web Crypto API)
                </h2>
                <p className="text-gray-400">
                  Selecciona la materia prima y calcula el hash SHA-256 real de tu certificado o manifiesto de custodia directamente en el navegador.
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {COMMODITIES.map((c) => (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => {
                        setCommodity(c.name);
                        setAssetSymbol(c.defaultSymbol);
                        setUnitPriceUsd(String(c.defaultPrice));
                        setAssetName(`Lote Tokenizado ${c.name} RWA`);
                      }}
                      className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                        commodity === c.name
                          ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300'
                          : 'bg-black/40 border-white/10 text-gray-300 hover:border-white/25'
                      }`}
                    >
                      <div className="font-semibold">{c.name}</div>
                      <div className="font-mono text-[10px] text-gray-400">Ref ${c.defaultPrice} USD</div>
                    </button>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <label className="text-gray-300 font-semibold">Cargar Documento de Respaldo (PDF / Imagen / JSON):</label>
                  <label className="flex items-center justify-center gap-2 p-4 bg-black/50 border border-dashed border-cyan-500/35 rounded-xl cursor-pointer hover:bg-black/70 transition">
                    <Upload className="w-4 h-4 text-cyan-400" />
                    <span className="text-cyan-300">
                      {docFileName ? `Archivo procesado: ${docFileName}` : 'Seleccionar archivo para calcular SHA-256 real'}
                    </span>
                    <input type="file" onChange={handleFileUploadSha256} className="hidden" />
                  </label>
                </div>

                <div className="space-y-1.5">
                  <label className="text-gray-300 font-semibold">Metadatos del Lote / Certificado:</label>
                  <textarea
                    rows={2}
                    value={docMetadata}
                    onChange={(e) => setDocMetadata(e.target.value)}
                    className="w-full bg-black/60 border border-white/10 rounded-xl p-3 text-slate-100"
                  />
                </div>

                {docSha256 && (
                  <div className="p-3 bg-black/60 border border-emerald-500/30 rounded-xl font-mono text-[11px] text-emerald-300 break-all">
                    SHA-256 Verificado: {docSha256}
                  </div>
                )}

                <div className="flex justify-between gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleComputeMetadataHash}
                    className="px-4 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-cyan-300 font-semibold cursor-pointer"
                  >
                    Calcular SHA-256 de Metadatos
                  </button>
                  <button
                    type="button"
                    onClick={() => setWizardStep(3)}
                    className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-black font-bold rounded-xl cursor-pointer"
                  >
                    Continuar a Protocolo SPL →
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: SPL Protocol & Fractionalization */}
            {wizardStep === 3 && (
              <div className="space-y-4 text-xs">
                <h2 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                  <Cpu className="w-4 h-4" /> Paso 3: Protocolo SPL y Fraccionamiento Financiero
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-gray-300 font-semibold">Estándar / Protocolo Solana:</label>
                    <select
                      value={protocol}
                      onChange={(e) => setProtocol(e.target.value)}
                      className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2.5 text-slate-100"
                    >
                      {PROTOCOLS.map((p) => (
                        <option key={p} value={p}>
                          {p}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-gray-300 font-semibold">Asignación de Cartera:</label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['NEGOCIO', 'PERSONAL'] as const).map((sc) => (
                        <button
                          key={sc}
                          type="button"
                          onClick={() => setPortfolioScope(sc)}
                          className={`py-2.5 rounded-xl border font-semibold cursor-pointer ${
                            portfolioScope === sc
                              ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300'
                              : 'bg-black/40 border-white/10 text-gray-400'
                          }`}
                        >
                          {sc}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-gray-300 font-semibold">Nombre del Activo RWA:</label>
                    <input
                      type="text"
                      value={assetName}
                      onChange={(e) => setAssetName(e.target.value)}
                      className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2.5 text-slate-100"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-gray-300 font-semibold">Símbolo Ticker SPL:</label>
                    <input
                      type="text"
                      value={assetSymbol}
                      onChange={(e) => setAssetSymbol(e.target.value.toUpperCase())}
                      className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2.5 font-mono text-cyan-300"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-gray-300 font-semibold">Suministro Fraccionado (Tokens):</label>
                    <input
                      type="number"
                      min="1"
                      value={tokenSupply}
                      onChange={(e) => setTokenSupply(e.target.value)}
                      className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2.5 font-mono text-slate-100"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-gray-300 font-semibold">Precio Unitario (USD):</label>
                    <input
                      type="number"
                      step="0.01"
                      min="0.01"
                      value={unitPriceUsd}
                      onChange={(e) => setUnitPriceUsd(e.target.value)}
                      className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2.5 font-mono text-slate-100"
                    />
                  </div>
                </div>

                <div className="p-3.5 bg-black/40 border border-white/10 rounded-xl flex items-center justify-between font-mono">
                  <span className="text-gray-400">Valoración Estimada de Emisión:</span>
                  <span className="text-emerald-400 font-bold tabular-nums">
                    ${((Number(tokenSupply) || 0) * (Number(unitPriceUsd) || 0)).toLocaleString()} USD ·{' '}
                    {Math.round((Number(tokenSupply) || 0) * (Number(unitPriceUsd) || 0) * usdCopRate).toLocaleString()} COP
                  </span>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setWizardStep(4)}
                    className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-black font-bold rounded-xl cursor-pointer"
                  >
                    Revisar y Emitir On-Chain →
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: On-Chain Mint & Groth16 Commitment */}
            {wizardStep === 4 && (
              <div className="space-y-4 text-xs">
                <h2 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                  <Lock className="w-4 h-4" /> Paso 4: Emisión On-Chain en Solana y Compromiso ZK Groth16
                </h2>
                <div className="p-4 bg-black/40 border border-white/10 rounded-xl space-y-2 font-mono text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Activo / Símbolo:</span>
                    <span className="text-slate-100 font-bold">
                      {assetName} ({assetSymbol})
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Protocolo / Cartera:</span>
                    <span className="text-cyan-300">
                      {protocol} · {portfolioScope}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Suministro &amp; Valoración:</span>
                    <span className="text-emerald-400 tabular-nums">
                      {Number(tokenSupply).toLocaleString()} tokens ($
                      {((Number(tokenSupply) || 0) * (Number(unitPriceUsd) || 0)).toLocaleString()} USD)
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-gray-400 shrink-0">Wallet Destino:</span>
                    <span className="text-slate-300 truncate">{walletAddress}</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={actionBusy}
                  onClick={handleMintRwaToken}
                  className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-black font-bold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{actionBusy ? 'Emitiendo SPL & Compromiso Groth16...' : 'Ejecutar Emisión Token RWA en Solana'}</span>
                </button>
              </div>
            )}

            {/* Step 5: Confirmation + Bridge to AMM */}
            {wizardStep === 5 && (
              <div className="space-y-4 text-xs">
                <h2 className="text-sm font-bold text-emerald-400 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" /> Paso 5: Emisión Confirmada — Listo para Liquidez AMM
                </h2>
                {mintResult ? (
                  <div className="p-4 bg-black/50 border border-emerald-500/30 rounded-xl space-y-2 font-mono text-[11px]">
                    <div>
                      <span className="text-gray-400 block">Mint Address SPL:</span>
                      <span className="text-cyan-300 break-all">{mintResult.mintAddress}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Firma Transacción Solana:</span>
                      <span className="text-slate-200 break-all">{mintResult.txSignature}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block">Compromiso ZK Groth16:</span>
                      <span className="text-emerald-400 break-all">{mintResult.zkpProof}</span>
                    </div>
                  </div>
                ) : (
                  <p className="text-gray-400">Emite un activo en el Paso 4 o accede directamente a los Pools AMM para operar liquidez instantánea.</p>
                )}

                <button
                  type="button"
                  onClick={() => setActiveTab('AMM')}
                  className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-black font-bold rounded-xl flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ArrowRightLeft className="w-4 h-4" />
                  <span>Ir a Pools AMM de Liquidez Instantánea →</span>
                </button>
              </div>
            )}
          </div>

          {/* Right Column: Roadmap */}
          <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
              <TrendingUp className="w-4 h-4" /> Hoja de Ruta Luminax RWA Bridge
            </h3>
            <div className="space-y-3">
              {(stateData?.roadmap || []).map((r: any) => (
                <div key={r.step} className="p-3.5 bg-black/40 border border-white/10 rounded-xl space-y-1 text-xs">
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="text-cyan-300 font-bold">Paso 0{r.step}</span>
                    <span className="text-emerald-400">{r.status}</span>
                  </div>
                  <div className="font-semibold text-slate-100">{r.title}</div>
                  <p className="text-[11px] text-gray-400 leading-relaxed">{r.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: AMM LIQUIDITY POOLS (x * y = k, 0.25% LP FEE) */}
      {activeTab === 'AMM' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4 text-xs">
            <h3 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
              <ArrowRightLeft className="w-4 h-4" /> Swap AMM de Liquidez Instantánea (x · y = k)
            </h3>

            <form onSubmit={handleExecuteSwap} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-gray-300 font-semibold">Pool de Liquidez RWA / USDC:</label>
                <select
                  value={selectedPool?.id || ''}
                  onChange={(e) => setSelectedPoolId(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2.5 text-slate-100"
                >
                  {(stateData?.pools || []).map((p: any) => (
                    <option key={p.id} value={p.id}>
                      {p.pair_name} — Spot ${p.spotPriceUsd} USD
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setSwapDirection('RWA_TO_USDC')}
                  className={`py-2 rounded-xl border font-semibold cursor-pointer ${
                    swapDirection === 'RWA_TO_USDC'
                      ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300'
                      : 'bg-black/40 border-white/10 text-gray-400'
                  }`}
                >
                  Vender {selectedPool?.token_symbol || 'RWA'} → USDC
                </button>
                <button
                  type="button"
                  onClick={() => setSwapDirection('USDC_TO_RWA')}
                  className={`py-2 rounded-xl border font-semibold cursor-pointer ${
                    swapDirection === 'USDC_TO_RWA'
                      ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                      : 'bg-black/40 border-white/10 text-gray-400'
                  }`}
                >
                  Comprar USDC → {selectedPool?.token_symbol || 'RWA'}
                </button>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between">
                  <label className="text-gray-300 font-semibold">
                    Monto de Entrada ({swapDirection === 'RWA_TO_USDC' ? selectedPool?.token_symbol : 'USDC'}):
                  </label>
                  {selectedPoolAsset && swapDirection === 'RWA_TO_USDC' && (
                    <span className="font-mono text-[11px] text-gray-400 tabular-nums">
                      Saldo: {selectedPoolAsset.available_balance.toLocaleString()} {selectedPoolAsset.symbol}
                    </span>
                  )}
                </div>
                <input
                  type="number"
                  step="any"
                  min="0.01"
                  value={swapAmount}
                  onChange={(e) => setSwapAmount(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3.5 py-2.5 font-mono text-slate-100"
                  required
                />
              </div>

              {swapQuote && (
                <div className="p-3.5 bg-black/50 border border-white/10 rounded-xl space-y-1.5 font-mono text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Salida Estimada:</span>
                    <span className="text-emerald-400 font-bold tabular-nums">{swapQuote.outLabel}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Equivalente COP:</span>
                    <span className="text-slate-200 tabular-nums">${swapQuote.outCop.toLocaleString()} COP</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Impacto en Precio:</span>
                    <span className="text-amber-300 tabular-nums">{swapQuote.impactPct}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Comisión LP (0.25%):</span>
                    <span className="text-cyan-300 tabular-nums">${swapQuote.feeUsdc} USDC</span>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={actionBusy}
                className="w-full py-3 bg-cyan-600 hover:bg-cyan-500 text-black font-bold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer"
              >
                <ArrowRightLeft className="w-4 h-4" />
                <span>Ejecutar Swap &amp; Asentar Contabilidad</span>
              </button>
            </form>

            {lastSwap && (
              <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl font-mono text-[11px] space-y-1">
                <div className="text-emerald-300 font-bold">Liquidación Confirmada</div>
                <div className="text-gray-300">Asiento: {lastSwap.accountingRef}</div>
                <div className="text-gray-400 truncate">Tx: {lastSwap.txSignature}</div>
              </div>
            )}
          </div>

          {/* Right 2 Cols: Live AMM Pools & Swap History */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-cyan-400">Pools de Liquidez Activos (Curva Constante x · y = k)</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-gray-400 text-[11px]">
                      <th className="py-3 px-3">Par AMM</th>
                      <th className="py-3 px-3 text-right">Reserva RWA</th>
                      <th className="py-3 px-3 text-right">Reserva USDC</th>
                      <th className="py-3 px-3 text-right">Precio Spot (USD / COP)</th>
                      <th className="py-3 px-3 text-right">TVL</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {(stateData?.pools || []).map((p: any) => (
                      <tr key={p.id} className="hover:bg-white/[0.02]">
                        <td className="py-3 px-3 font-mono font-bold text-cyan-300">{p.pair_name}</td>
                        <td className="py-3 px-3 font-mono tabular-nums text-right text-slate-200">
                          {Number(p.reserve_rwa).toLocaleString()} {p.token_symbol}
                        </td>
                        <td className="py-3 px-3 font-mono tabular-nums text-right text-emerald-400">
                          ${Number(p.reserve_usdc).toLocaleString()}
                        </td>
                        <td className="py-3 px-3 font-mono tabular-nums text-right text-slate-200">
                          ${p.spotPriceUsd} / ${p.spotPriceCop.toLocaleString()} COP
                        </td>
                        <td className="py-3 px-3 font-mono tabular-nums text-right text-amber-300">
                          ${Number(p.tvlUsd).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="text-sm font-bold text-cyan-400">Historial de Swaps AMM y Asientos Contables</h3>
              <div className="overflow-x-auto max-h-60 overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-white/10 text-gray-400 text-[11px]">
                      <th className="py-2.5 px-3">Hora</th>
                      <th className="py-2.5 px-3">Dirección</th>
                      <th className="py-2.5 px-3 text-right">Entrada → Salida</th>
                      <th className="py-2.5 px-3 text-right">Impacto</th>
                      <th className="py-2.5 px-3 text-right">Ref. Contable</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {(stateData?.swaps || []).map((s: any) => (
                      <tr key={s.id} className="hover:bg-white/[0.02]">
                        <td className="py-2 px-3 font-mono tabular-nums text-[11px] text-gray-400">
                          {new Date(s.timestamp).toLocaleTimeString()}
                        </td>
                        <td className="py-2 px-3 font-mono text-[11px] text-cyan-300">
                          {s.token_symbol} · {s.direction}
                        </td>
                        <td className="py-2 px-3 font-mono tabular-nums text-right text-slate-200">
                          {s.amount_in} → {s.amount_out}
                        </td>
                        <td className="py-2 px-3 font-mono tabular-nums text-right text-amber-300">
                          {s.price_impact_pct}%
                        </td>
                        <td className="py-2 px-3 font-mono text-[11px] text-right text-emerald-400">
                          {s.accounting_ref}
                        </td>
                      </tr>
                    ))}
                    {(!stateData?.swaps || stateData.swaps.length === 0) && (
                      <tr>
                        <td colSpan={5} className="py-6 text-center text-gray-500">
                          Sin operaciones AMM registradas todavía. Ejecuta un swap para generar liquidez y su asiento contable.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: PERSONAL VS NEGOCIO REAL-TIME AUDIT */}
      {activeTab === 'PORTFOLIO' && (
        <div className="bg-[#151619] border border-white/10 rounded-2xl p-6 shadow-xl space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <h2 className="text-sm font-bold text-cyan-400 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                <span>Auditoría de Activos RWA en Tiempo Real (Privacidad Ética &amp; Carteras)</span>
              </h2>
              <p className="text-xs text-gray-400 mt-1">
                Segmentación entre capital empresarial (SPV Negocio) y patrimonio individual con verificación SHA-256 + Groth16 ZK-Proof.
              </p>
            </div>
            <div className="flex items-center gap-1 p-1 bg-black/50 border border-white/10 rounded-xl">
              {(['ALL', 'NEGOCIO', 'PERSONAL'] as const).map((sc) => (
                <button
                  key={sc}
                  type="button"
                  onClick={() => setScopeFilter(sc)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                    scopeFilter === sc ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30' : 'text-gray-400 hover:text-white'
                  }`}
                >
                  {sc === 'ALL' ? 'Todos' : sc === 'NEGOCIO' ? 'Negocio' : 'Personal'}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-gray-400 text-[11px]">
                  <th className="py-3 px-3">Activo / Materia Prima</th>
                  <th className="py-3 px-3">Cartera &amp; Protocolo</th>
                  <th className="py-3 px-3">Mint SPL / SHA-256 / Groth16</th>
                  <th className="py-3 px-3 text-right">Saldo Disponible</th>
                  <th className="py-3 px-3 text-right">Valoración (USD / COP)</th>
                  <th className="py-3 px-3 text-right">Liquidez</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {filteredAssets.map((a) => (
                  <tr key={a.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 px-3">
                      <div className="font-semibold text-slate-100">
                        {a.name} ({a.symbol})
                      </div>
                      <div className="text-[11px] text-gray-400">{a.commodity}</div>
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px]">
                      <div className={a.portfolio_scope === 'NEGOCIO' ? 'text-cyan-300 font-bold' : 'text-emerald-400 font-bold'}>
                        {a.portfolio_scope}
                      </div>
                      <div className="text-gray-400">{a.protocol}</div>
                    </td>
                    <td className="py-3 px-3 font-mono text-[10px] text-gray-400 max-w-xs">
                      <div className="truncate text-cyan-300">Mint: {a.mint_address}</div>
                      <div className="truncate">SHA256: {a.doc_sha256}</div>
                      <div className="truncate text-emerald-400">{a.zkp_groth16_proof}</div>
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums text-right text-slate-200">
                      {a.available_balance.toLocaleString()} {a.symbol}
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums text-right">
                      <div className="text-emerald-400 font-bold">${a.currentValuationUsd.toLocaleString()} USD</div>
                      <div className="text-[10px] text-gray-400">${a.currentValuationCop.toLocaleString()} COP</div>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => {
                          const matchPool = stateData?.pools?.find((p: any) => p.asset_id === a.id);
                          if (matchPool) setSelectedPoolId(matchPool.id);
                          setActiveTab('AMM');
                        }}
                        className="px-3 py-1.5 bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 rounded-lg text-[11px] font-semibold cursor-pointer"
                      >
                        Swap AMM
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 4: JUPITER SOLANA DEVNET QUOTE & ORDER SIMULATION */}
      {activeTab === 'JUPITER_DEVNET' && (
        <JupiterDevnetPanel
          defaultWalletAddress={walletAddress}
          onSuccessBanner={(msg) => {
            setBannerError(null);
            if (msg) setBannerSuccess(msg);
          }}
          onErrorBanner={(msg) => {
            if (msg) {
              setBannerSuccess(null);
              setBannerError(msg);
            } else {
              setBannerError(null);
            }
          }}
        />
      )}
    </div>
  );
};
