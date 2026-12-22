import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  TrendingUp,
  DollarSign,
  Cpu,
  Layers,
  Shield,
  Activity,
  Sliders,
  Sparkles,
  PieChart as PieChartIcon,
  BarChart3,
  RefreshCw,
  Zap,
  Globe,
  Lock,
  EyeOff,
  Coins,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  AlertTriangle,
  Building,
  Scale,
  Flame,
  FileCheck,
  Search,
  PlusCircle,
  Copy,
  Check,
  Radio,
  SlidersHorizontal,
  ChevronRight,
  Share2,
  Download,
  Server,
  Binary,
  Play,
  Terminal,
  BookOpen,
  ExternalLink,
  Repeat,
  ArrowRightLeft
} from 'lucide-react';
import * as d3 from 'd3';
import { RwaMarketExplorerView } from './RwaMarketExplorerView';

// Types
export interface MarketAsset {
  symbol: string;
  name: string;
  type: string;
  priceUsd: number;
  change24hPct: number;
  volume24hUsd: number;
  marketCapUsd: number;
  circulatingSupply: number;
  totalSupply: number;
  rsi14?: number;
  macdSignal?: string;
  liquidityPoolUsd?: number;
  volatilityIndex?: number;
  apyYield?: number;
  collateralRatio?: number;
  network: string;
  cmcRank?: number;
  psRatio?: number;
  evEbitda?: number;
  peRatio?: number;
}

export interface BusinessUnitCost {
  id: string;
  name: string;
  monthlyCost: number;
  monthlyRevenue: number;
  grossMarginPct: number;
  costDrivers: string;
  unitMetric: string;
}

export interface RwaAsset {
  id: string;
  name: string;
  symbol: string;
  category: string;
  totalValuation: number;
  tokenSupply: number;
  tokenPrice: number;
  apyYield: number;
  collateralRatio: number;
  location: string;
  spvStructure: string;
  smartContract: string;
  zkpProof: string;
  status: string;
  createdAt?: string;
}

export interface ScalingPhase {
  phase: number;
  points: number;
  name: string;
  territory: string;
  arrUsd: number;
  mrrUsd: number;
  grossMarginPct: number;
  ebitdaUsd: number;
  ebitdaMarginPct: number;
  monthlyTransactions: number;
  cacUsd: number;
  ltvUsd: number;
  ltvCacRatio: number;
  paybackMonths: number;
  hardwareNodes: number;
  activeSalesAgents: number;
  valuationPsMultipleNvidia: number;
}

export interface GemaScanner {
  id: string;
  name: string;
  symbol: string;
  category: string;
  unit: string;
  currentSpotUSD: number;
  change24hPct: number;
  toleranceBandUSD: [number, number];
  zkAttestationStatus: string;
  thresholdQuorum: string;
  ephemeralShardHash: string;
  lastAttestedAt: string;
}

export interface GemaScanReport {
  gemaId: string;
  commodityName: string;
  symbol: string;
  spotPriceUSD: number;
  unit: string;
  priceTolerancePct: number;
  toleranceBandUSD: [number, number];
  epochIntervalSeconds: number;
  stealthExecution: {
    stealthAddress: string;
    viewTag8Bit: string;
    intentLeakRisk: string;
    transportProtocol: string;
  };
  zkVerification: {
    scheme: string;
    zkSnarkProofHash: string;
    pedersenCommitment: string;
    status: string;
    executionTimeMs: number;
    wasmSandbox: string;
    veristrustThresholdQuorum: string;
  };
  ephemeralStateLifecycle: {
    status: string;
    retainedData: string;
    mmrAccumulatorRoot: string;
    forwardSecrecy: string;
  };
  timestamp: string;
}

export const LuminaXOraclesEngine: React.FC = () => {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<
    'cfo_overview' | 'base_cost' | 'nvidia_valuation' | 'market_ticker' | 'rwa_tokenization' | 'frequency_filter' | 'scaling_300' | 'royalty_waterfall' | 'gema_scanners' | 'rwa_coingecko_markets'
  >('cfo_overview');

  // Gema Scanners & Commodity ZK State
  const [gemaScanners, setGemaScanners] = useState<GemaScanner[]>([]);
  const [gemaEpochSettings, setGemaEpochSettings] = useState<any>({
    epochIntervalSeconds: 60,
    epochWindowLabel: "Micro-Época Estándar (60s)",
    mmrPruningIntervalSeconds: 300,
    gasPaymasterEpochFeeUSD: 0.0018,
    activeEpochHeight: 84920
  });
  const [gemaQueryParams, setGemaQueryParams] = useState<any>({
    selectedCommodity: "BRENT",
    priceTolerancePct: 1.5,
    stealthViewTag8Bit: "0x9F",
    zkProofScheme: "Groth16 / BN254",
    confidentialPriceBandUSD: [65.0, 95.0],
    thresholdNodesRequired: "5/7",
    intentPrivacyMode: "Stealth-Mirror P2P (ECDH ephemeral)"
  });
  const [gemaRuntimeStats, setGemaRuntimeStats] = useState<any>(null);
  const [selectedGemaId, setSelectedGemaId] = useState<string>("gema-oil-brent");
  const [epochDurationInput, setEpochDurationInput] = useState<number>(60);
  const [priceToleranceInput, setPriceToleranceInput] = useState<number>(1.5);
  const [priceBandMinInput, setPriceBandMinInput] = useState<number>(65.0);
  const [priceBandMaxInput, setPriceBandMaxInput] = useState<number>(95.0);
  const [viewTagInput, setViewTagInput] = useState<string>("0x9F");
  const [zkSchemeInput, setZkSchemeInput] = useState<string>("Groth16 / BN254");
  const [isCalibratingGemas, setIsCalibratingGemas] = useState<boolean>(false);
  const [isScanningGema, setIsScanningGema] = useState<boolean>(false);
  const [scanStep, setScanStep] = useState<number>(0);
  const [lastScanReport, setLastScanReport] = useState<GemaScanReport | null>(null);

  // Live Market State
  const [marketAssets, setMarketAssets] = useState<MarketAsset[]>([]);
  const [fearGreed, setFearGreed] = useState({ score: 74, sentiment: "Greed / Institutional Accumulation" });
  const [marketLoading, setMarketLoading] = useState(false);
  const [lastTickerUpdate, setLastTickerUpdate] = useState<string>(new Date().toLocaleTimeString());

  // Spot Market & CoinMarketCap Glossary State
  const [selectedSpotPair, setSelectedSpotPair] = useState<string>("LUMINA_USDC");
  const [spotMarketData, setSpotMarketData] = useState<any>(null);
  const [spotTradeSide, setSpotTradeSide] = useState<'BUY' | 'SELL'>('BUY');
  const [spotTradeAmount, setSpotTradeAmount] = useState<number>(100);
  const [isExecutingSpotTrade, setIsExecutingSpotTrade] = useState<boolean>(false);
  const [spotTradeStep, setSpotTradeStep] = useState<number>(0);
  const [lastSpotTradeReceipt, setLastSpotTradeReceipt] = useState<any>(null);
  const [showSpotGlossaryModal, setShowSpotGlossaryModal] = useState<boolean>(false);

  // Base Cost Engine State
  const [operatingNodes, setOperatingNodes] = useState<number>(30);
  const [monthlyTx, setMonthlyTx] = useState<number>(750000);
  const [monthlyTokensMillions, setMonthlyTokensMillions] = useState<number>(85.0);
  const [kwhCost, setKwhCost] = useState<number>(0.085);
  const [baseCostSummary, setBaseCostSummary] = useState<any>(null);
  const [businessUnits, setBusinessUnits] = useState<BusinessUnitCost[]>([]);
  const [calculatingCost, setCalculatingCost] = useState(false);

  // NVIDIA Valuation Simulator State
  const [simRevenueUsd, setSimRevenueUsd] = useState<number>(8900000);
  const [simEbitdaMargin, setSimEbitdaMargin] = useState<number>(68.0);
  const [simGrowthYoY, setSimGrowthYoY] = useState<number>(145.0);
  const [selectedPeer, setSelectedPeer] = useState<string>('NVIDIA_NVDA');
  const [valuationResult, setValuationResult] = useState<any>(null);
  const [calculatingValuation, setCalculatingValuation] = useState(false);

  // RWA Tokenization State
  const [rwaAssets, setRwaAssets] = useState<RwaAsset[]>([]);
  const [rwaSummary, setRwaSummary] = useState<{ totalValuation: number; avgApy: number; count: number }>({
    totalValuation: 103700000,
    avgApy: 17.97,
    count: 4
  });
  const [showMintModal, setShowMintModal] = useState(false);
  const [newRwaForm, setNewRwaForm] = useState({
    name: '',
    symbol: '',
    category: 'INFRAESTRUCTURA_ENERGIA',
    totalValuation: 15000000,
    tokenPrice: 10.0,
    apyYield: 16.5,
    collateralRatio: 160.0,
    location: '',
    spvStructure: 'Lumina Sovereign Asset Trust SPV'
  });
  const [mintingRwa, setMintingRwa] = useState(false);

  // Frequency Filter & Privacy State
  const [harmonicHz, setHarmonicHz] = useState<number>(432.0);
  const [alphaNoiseFilter, setAlphaNoiseFilter] = useState<boolean>(true);
  const [liquidityBarrier, setLiquidityBarrier] = useState<boolean>(true);
  const [ethicalPrivacy, setEthicalPrivacy] = useState<boolean>(true);
  const [filterTelemetry, setFilterTelemetry] = useState<any>(null);

  // 300 Points Scaling Matrix State
  const [scalingPhases, setScalingPhases] = useState<ScalingPhase[]>([]);
  const [selectedPhase, setSelectedPhase] = useState<number>(2);

  // Royalty Waterfall State
  const [monthlyProtocolRev, setMonthlyProtocolRev] = useState<number>(741666);
  const [waterfallAllocation, setWaterfallAllocation] = useState<any>(null);

  // UI helpers
  const [copiedText, setCopiedText] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const d3ChartRef = useRef<SVGSVGElement | null>(null);
  const oscilloscopeRef = useRef<HTMLCanvasElement | null>(null);

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(label);
    setTimeout(() => setCopiedText(null), 2500);
  };

  const notify = (text: string, type: 'success' | 'error' = 'success') => {
    setStatusMsg({ text, type });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  // 1. Fetch Market Feed
  const fetchMarketFeed = async () => {
    setMarketLoading(true);
    try {
      const res = await fetch('/api/cfo/oracles/market-feed');
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setMarketAssets(data.assets || []);
          if (data.fearAndGreedIndex) {
            setFearGreed(data.fearAndGreedIndex);
          }
          setLastTickerUpdate(new Date().toLocaleTimeString());
        }
      }
    } catch (e) {
      console.warn("Market feed offline fallback", e);
    } finally {
      setMarketLoading(false);
    }
  };

  // 2. Calculate Base Cost
  const calculateBaseCost = async () => {
    setCalculatingCost(true);
    try {
      const res = await fetch('/api/cfo/oracles/base-cost/calculate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          operatingNodes,
          monthlyTransactions: monthlyTx,
          monthlyAiTokensMillions: monthlyTokensMillions,
          electricityCostPerKwh: kwhCost
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setBaseCostSummary(data.summary);
          setBusinessUnits(data.businessUnits || []);
        }
      }
    } catch (e) {
      console.error("Failed base cost calc", e);
    } finally {
      setCalculatingCost(false);
    }
  };

  // 3. Calculate NVIDIA Valuation
  const calculateValuation = async () => {
    setCalculatingValuation(true);
    try {
      const res = await fetch('/api/cfo/oracles/valuation-simulator', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          annualRevenueUsd: simRevenueUsd,
          ebitdaMarginPct: simEbitdaMargin,
          growthRateYoY: simGrowthYoY,
          peerBenchmark: selectedPeer
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setValuationResult(data);
        }
      }
    } catch (e) {
      console.error("Failed valuation calc", e);
    } finally {
      setCalculatingValuation(false);
    }
  };

  // 4. Fetch RWA Assets
  const fetchRwaAssets = async () => {
    try {
      const res = await fetch('/api/cfo/oracles/rwa-assets');
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setRwaAssets(data.assets || []);
          setRwaSummary({
            totalValuation: data.totalValuationUsd,
            avgApy: data.averageApyYieldPct,
            count: data.assetsCount
          });
        }
      }
    } catch (e) {
      console.warn("Failed RWA fetch", e);
    }
  };

  // 5. Mint / Tokenize RWA
  const handleMintRwa = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRwaForm.name || !newRwaForm.symbol || !newRwaForm.totalValuation) {
      notify("Completa los campos obligatorios", "error");
      return;
    }
    setMintingRwa(true);
    try {
      const res = await fetch('/api/cfo/oracles/rwa-tokenize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRwaForm)
      });
      const data = await res.json();
      if (data.success) {
        notify(`Activo RWA tokenizado exitosamente en blockchain: ${newRwaForm.name}`);
        setShowMintModal(false);
        setNewRwaForm({
          name: '',
          symbol: '',
          category: 'INFRAESTRUCTURA_ENERGIA',
          totalValuation: 15000000,
          tokenPrice: 10.0,
          apyYield: 16.5,
          collateralRatio: 160.0,
          location: '',
          spvStructure: 'Lumina Sovereign Asset Trust SPV'
        });
        fetchRwaAssets();
      } else {
        notify(data.error || "Error al tokenizar", "error");
      }
    } catch (e: any) {
      notify("Error en la solicitud de tokenización", "error");
    } finally {
      setMintingRwa(false);
    }
  };

  // 6. Calibrate Frequency Filter
  const calibrateFilter = async () => {
    try {
      const res = await fetch('/api/cfo/oracles/frequency-filter/calibrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          harmonicBaseHz: harmonicHz,
          alphaNoiseSuppression: alphaNoiseFilter,
          liquidityCascadeBarrier: liquidityBarrier,
          ethicalPrivacyMirror: ethicalPrivacy
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setFilterTelemetry(data.calibration);
          notify("Filtro de Frecuencia & Privacidad Calibrados a " + harmonicHz + " Hz");
        }
      }
    } catch (e) {
      console.warn("Filter calibration offline", e);
    }
  };

  // 7. Fetch Scaling Matrix
  const fetchScalingMatrix = async () => {
    try {
      const res = await fetch('/api/cfo/oracles/scaling-matrix');
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setScalingPhases(data.phases || []);
        }
      }
    } catch (e) {
      console.warn("Scaling matrix offline", e);
    }
  };

  // 8. Calculate Royalty Waterfall
  const calculateWaterfall = async (rev = monthlyProtocolRev) => {
    try {
      const res = await fetch('/api/cfo/oracles/royalty-waterfall', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ monthlyProtocolRevenue: rev })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setWaterfallAllocation(data);
        }
      }
    } catch (e) {
      console.warn("Waterfall calc offline", e);
    }
  };

  // 9. Fetch Gema Scanners & Calibration
  const fetchGemaScanners = async () => {
    try {
      const res = await fetch('/api/cfo/oracles/commodity-scanners');
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setGemaScanners(data.gemScanners || []);
          if (data.epochSettings) {
            setGemaEpochSettings(data.epochSettings);
            setEpochDurationInput(data.epochSettings.epochIntervalSeconds || 60);
          }
          if (data.queryParams) {
            setGemaQueryParams(data.queryParams);
            setPriceToleranceInput(data.queryParams.priceTolerancePct || 1.5);
            if (data.queryParams.confidentialPriceBandUSD) {
              setPriceBandMinInput(data.queryParams.confidentialPriceBandUSD[0]);
              setPriceBandMaxInput(data.queryParams.confidentialPriceBandUSD[1]);
            }
            if (data.queryParams.stealthViewTag8Bit) {
              setViewTagInput(data.queryParams.stealthViewTag8Bit);
            }
            if (data.queryParams.zkProofScheme) {
              setZkSchemeInput(data.queryParams.zkProofScheme);
            }
          }
          if (data.runtimeStats) {
            setGemaRuntimeStats(data.runtimeStats);
          }
        }
      }
    } catch (e) {
      console.warn("Failed fetching gema scanners", e);
    }
  };

  // 10. Calibrate Gema Parameters & Epoch Interval
  const handleCalibrateGemas = async () => {
    setIsCalibratingGemas(true);
    try {
      const selectedScanner = gemaScanners.find(g => g.id === selectedGemaId);
      const res = await fetch('/api/cfo/oracles/commodity-scanners/calibrate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          epochIntervalSeconds: epochDurationInput,
          priceTolerancePct: priceToleranceInput,
          selectedCommodity: selectedScanner?.symbol || "BRENT",
          confidentialPriceBandUSD: [priceBandMinInput, priceBandMaxInput],
          zkProofScheme: zkSchemeInput,
          stealthViewTag8Bit: viewTagInput
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          notify(`Parámetros calibrados: Época ${epochDurationInput}s | Tolerancia ±${priceToleranceInput}%`);
          fetchGemaScanners();
        } else {
          notify(data.error || "Error al calibrar", "error");
        }
      }
    } catch (e) {
      notify("Fallo en la conexión de calibración", "error");
    } finally {
      setIsCalibratingGemas(false);
    }
  };

  // 11. Execute Confidential Client-Side Wasm ZK-Scan
  const handleExecuteGemaScan = async (targetId = selectedGemaId) => {
    setIsScanningGema(true);
    setScanStep(1); // 1: ECDH Ephemeral Stealth Address
    try {
      await new Promise(r => setTimeout(r, 400));
      setScanStep(2); // 2: Veristrust Oracle Threshold Attestation
      await new Promise(r => setTimeout(r, 450));
      setScanStep(3); // 3: Local Wasm zk-SNARK Groth16 Prover
      await new Promise(r => setTimeout(r, 400));
      setScanStep(4); // 4: MMR Accumulator Pruning & Null Trace Verification

      const targetGema = gemaScanners.find(g => g.id === targetId);
      const res = await fetch('/api/cfo/oracles/commodity-scanners/execute-scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gemaId: targetId,
          targetCommodity: targetGema?.symbol || "BRENT",
          customTolerance: priceToleranceInput,
          epochDuration: epochDurationInput
        })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setLastScanReport(data.scanReport);
          notify(`Escaneo ZK completado para ${data.scanReport.commodityName}: 100% Confidencial`);
          fetchGemaScanners();
        } else {
          notify(data.error || "Fallo en escaneo ZK", "error");
        }
      }
    } catch (e) {
      notify("Error en la ejecución de la habilidad ZK", "error");
    } finally {
      setIsScanningGema(false);
      setScanStep(0);
    }
  };

  // 12. Fetch CoinMarketCap Spot Market Data
  const fetchSpotMarket = async (pairId = selectedSpotPair) => {
    try {
      const res = await fetch(`/api/cfo/oracles/spot-market?pair=${pairId}`);
      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setSpotMarketData(data);
        }
      }
    } catch (e) {
      console.warn("Spot market offline fallback", e);
    }
  };

  // 13. Execute Instant Spot Trade (T+0 Atomic Settlement)
  const handleExecuteSpotTrade = async () => {
    setIsExecutingSpotTrade(true);
    setSpotTradeStep(1); // 1: ECDH Ephemeral Keypair Generation
    try {
      await new Promise(r => setTimeout(r, 350));
      setSpotTradeStep(2); // 2: ZK Solvency & Paymaster Gas Proof
      await new Promise(r => setTimeout(r, 400));
      setSpotTradeStep(3); // 3: Immediate Non-Custodial Vault Settlement

      const res = await fetch('/api/cfo/oracles/spot-market/execute-trade', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pairId: selectedSpotPair,
          side: spotTradeSide,
          amount: spotTradeAmount
        })
      });

      if (res.ok) {
        const data = await res.json();
        if (data.success) {
          setLastSpotTradeReceipt(data.tradeReceipt);
          notify(`Comercio Spot ejecutado con éxito: ${data.tradeReceipt.amountBase} ${data.tradeReceipt.baseAsset} entregados inmediatamente (T+0).`);
          fetchSpotMarket(selectedSpotPair);
        } else {
          notify(data.error || "Fallo en comercio Spot", "error");
        }
      }
    } catch (e) {
      notify("Error en la ejecución de orden Spot", "error");
    } finally {
      setIsExecutingSpotTrade(false);
      setSpotTradeStep(0);
    }
  };

  // Initial Load
  useEffect(() => {
    fetchMarketFeed();
    calculateBaseCost();
    calculateValuation();
    fetchRwaAssets();
    calibrateFilter();
    fetchScalingMatrix();
    calculateWaterfall();
    fetchGemaScanners();
    fetchSpotMarket();

    // 15s auto-refresh for market ticker & spot
    const interval = setInterval(() => {
      fetchMarketFeed();
      fetchGemaScanners();
      fetchSpotMarket();
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  // Oscilloscope Animation for Frequency Filter
  useEffect(() => {
    if (!oscilloscopeRef.current) return;
    const canvas = oscilloscopeRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let phase = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const width = canvas.width;
      const height = canvas.height;
      const midY = height / 2;

      // Draw Grid lines
      ctx.strokeStyle = '#2A2B2F40';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 30) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Draw Raw Signal (Red/Orange with noise)
      if (!alphaNoiseFilter) {
        ctx.beginPath();
        ctx.strokeStyle = 'rgba(239, 68, 68, 0.45)';
        ctx.lineWidth = 1.5;
        for (let x = 0; x < width; x++) {
          const noise = (Math.random() - 0.5) * 18;
          const y = midY + Math.sin((x * 0.04) + phase * 2) * 25 + noise;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }

      // Draw Pure Harmonic Filtered Wave (Amber / Emerald)
      ctx.beginPath();
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2.5;
      ctx.shadowBlur = 12;
      ctx.shadowColor = '#F59E0B80';

      const freqMultiplier = (harmonicHz / 432.0) * 0.025;
      for (let x = 0; x < width; x++) {
        const y = midY + Math.sin((x * freqMultiplier) + phase) * 35;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.shadowBlur = 0; // reset

      // Secondary quantum echo wave
      ctx.beginPath();
      ctx.strokeStyle = '#10B981';
      ctx.lineWidth = 1.5;
      for (let x = 0; x < width; x++) {
        const y = midY + Math.cos((x * freqMultiplier * 1.5) + phase * 1.2) * 20;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();

      phase += 0.04;
      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [harmonicHz, alphaNoiseFilter]);

  // D3 Chart for Multiples Benchmark
  useEffect(() => {
    if (!d3ChartRef.current || !valuationResult?.peerComparison) return;

    const svg = d3.select(d3ChartRef.current);
    svg.selectAll('*').remove();

    const data = valuationResult.peerComparison;
    const width = 560;
    const height = 240;
    const margin = { top: 20, right: 30, bottom: 40, left: 60 };

    const x = d3.scaleBand()
      .domain(data.map((d: any) => d.name.split(' ')[0]))
      .range([margin.left, width - margin.right])
      .padding(0.35);

    const maxPs = Number(d3.max(data, (d: any) => d.psMultiple) || 40);
    const y = d3.scaleLinear()
      .domain([0, maxPs * 1.25])
      .nice()
      .range([height - margin.bottom, margin.top]);

    // X Axis
    svg.append('g')
      .attr('transform', `translate(0,${height - margin.bottom})`)
      .call(d3.axisBottom(x))
      .attr('color', '#9CA3AF')
      .selectAll('text')
      .attr('font-size', '11px')
      .attr('font-family', 'monospace');

    // Y Axis
    svg.append('g')
      .attr('transform', `translate(${margin.left},0)`)
      .call(d3.axisLeft(y).ticks(5).tickFormat((d: any) => `${d}x`))
      .attr('color', '#6B7280')
      .selectAll('text')
      .attr('font-size', '10px')
      .attr('font-family', 'monospace');

    // Bars
    svg.selectAll('.bar')
      .data(data)
      .join('rect')
      .attr('class', 'bar')
      .attr('x', (d: any) => x(d.name.split(' ')[0])!)
      .attr('y', (d: any) => y(d.psMultiple))
      .attr('width', x.bandwidth())
      .attr('height', (d: any) => y(0) - y(d.psMultiple))
      .attr('rx', 6)
      .attr('fill', (d: any) => d.key === selectedPeer ? '#F59E0B' : '#4B5563')
      .attr('opacity', 0.9);

    // Value Labels on Bars
    svg.selectAll('.val-label')
      .data(data)
      .join('text')
      .attr('class', 'val-label')
      .attr('x', (d: any) => x(d.name.split(' ')[0])! + x.bandwidth() / 2)
      .attr('y', (d: any) => y(d.psMultiple) - 6)
      .attr('text-anchor', 'middle')
      .attr('fill', (d: any) => d.key === selectedPeer ? '#F59E0B' : '#D1D5DB')
      .attr('font-size', '11px')
      .attr('font-weight', 'bold')
      .attr('font-family', 'monospace')
      .text((d: any) => `${d.psMultiple}x P/S`);

  }, [valuationResult, selectedPeer, activeTab]);

  return (
    <div className="space-y-8 font-sans text-gray-100 max-w-7xl mx-auto pb-16" id="lumina-cfo-oracles-dashboard">
      {/* Toast Notification */}
      <AnimatePresence>
        {statusMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl border shadow-2xl flex items-center gap-2.5 text-xs font-mono font-medium ${
              statusMsg.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-300 shadow-emerald-500/10'
                : 'bg-red-950/90 border-red-500/40 text-red-300 shadow-red-500/10'
            }`}
          >
            {statusMsg.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-400" /> : <AlertTriangle className="w-4 h-4 text-red-400" />}
            <span>{statusMsg.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Header */}
      <div className="bg-gradient-to-r from-[#121316] via-[#16171B] to-[#141824] border border-amber-500/20 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/[0.04] blur-3xl rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-64 h-64 bg-emerald-500/[0.03] blur-3xl rounded-full pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 uppercase tracking-widest flex items-center gap-1.5">
                <Sparkles className="w-3 h-3 text-amber-400 animate-pulse" /> Lumina Oráculos CFO Hub
              </span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-1">
                <Activity className="w-3 h-3" /> Oráculos CMC & Rust Core En Vivo
              </span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono text-blue-400 bg-blue-500/10 border border-blue-500/20">
                Horizonte 2030 (300 Puntos)
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
              Inteligencia Financiera Descentralizada & RWA Oracles
            </h1>
            <p className="text-xs sm:text-sm text-gray-400 max-w-3xl leading-relaxed">
              Motor analítico reflectivo bajo arquitectura de Ecos de Pensamiento con <strong>Privacidad Ética</strong>, cálculo automático de costo base por unidad de negocio, simulador de múltiplos de NVIDIA y tokenización de activos del mundo real.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <button
              onClick={fetchMarketFeed}
              disabled={marketLoading}
              className="px-4 py-2.5 bg-[#1C1D22] hover:bg-[#25262D] border border-white/10 rounded-xl text-xs font-mono font-bold text-gray-200 transition-all flex items-center justify-center gap-2"
              id="btn-refresh-oracles"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${marketLoading ? 'animate-spin' : ''}`} />
              Sincronizar Oráculos ({lastTickerUpdate})
            </button>

            <button
              onClick={() => setShowMintModal(true)}
              className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black rounded-xl text-xs font-mono font-bold transition-all shadow-lg shadow-amber-500/10 flex items-center justify-center gap-2"
              id="btn-open-rwa-mint"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Tokenizar Activo RWA
            </button>
          </div>
        </div>

        {/* Real-time Macro Ticker Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 mt-6 pt-6 border-t border-white/5">
          {marketAssets.slice(0, 6).map((asset) => (
            <div key={asset.symbol} className="bg-black/40 border border-white/5 rounded-xl p-3 space-y-1">
              <div className="flex items-center justify-between text-[10px] font-mono text-gray-400">
                <span className="font-bold text-gray-200">{asset.symbol}</span>
                <span className={`flex items-center text-[10px] ${asset.change24hPct >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                  {asset.change24hPct >= 0 ? '+' : ''}{asset.change24hPct}%
                </span>
              </div>
              <div className="text-sm font-mono font-extrabold text-white">
                ${asset.priceUsd >= 1000 ? asset.priceUsd.toLocaleString() : asset.priceUsd.toFixed(2)}
              </div>
              <div className="text-[9px] font-mono text-gray-500 truncate">
                Cap: ${(asset.marketCapUsd / 1e6).toFixed(1)}M
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-white/5 custom-scrollbar">
        {[
          { id: 'cfo_overview', label: '1. Resumen Ejecutivo CFO', icon: BarChart3, highlight: true },
          { id: 'base_cost', label: '2. Costo Base & Márgenes', icon: DollarSign },
          { id: 'nvidia_valuation', label: '3. Múltiplos NVIDIA & Valuación', icon: TrendingUp },
          { id: 'market_ticker', label: '4. Oráculos CoinMarketCap & Mercado Spot', icon: Coins, highlight: true },
          { id: 'rwa_tokenization', label: '5. Tokenización RWA (Real World)', icon: Building },
          { id: 'frequency_filter', label: '6. Filtro de Frecuencia & Privacidad', icon: Radio },
          { id: 'scaling_300', label: '7. Matriz Escalamiento 300 Puntos', icon: Layers },
          { id: 'royalty_waterfall', label: '8. Cascada de Regalías', icon: Scale },
          { id: 'gema_scanners', label: '9. Habilidades ZK (Commodity & Energía)', icon: Flame, highlight: true },
          { id: 'rwa_coingecko_markets', label: '10. Mercados RWA & Emisores (CoinGecko)', icon: Globe, highlight: true },
        ].map((tab) => {
          const Icon = tab.icon;
          const isCurrent = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
                isCurrent
                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/40 shadow-lg shadow-amber-500/5'
                  : 'bg-[#151619] hover:bg-[#1C1D22] text-gray-400 border border-[#2A2B2F] hover:text-gray-200'
              }`}
              id={`tab-cfo-${tab.id}`}
            >
              <Icon className={`w-3.5 h-3.5 ${isCurrent ? 'text-amber-400' : 'text-gray-500'}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: RESUMEN EJECUTIVO CFO */}
      {/* ========================================================================= */}
      {activeTab === 'cfo_overview' && (
        <div className="space-y-6">
          {/* Top KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-gray-400 uppercase tracking-wider">ARR Proyectado (30 Puntos)</span>
                <span className="p-2 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <TrendingUp className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-extrabold font-mono text-white">$8,900,000 USD</div>
              <div className="text-[11px] text-emerald-400 font-mono flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3" /> +145% Crecimiento YoY (Fase 2)
              </div>
            </div>

            <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-gray-400 uppercase tracking-wider">Margen Bruto Consolidado</span>
                <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <PieChartIcon className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-extrabold font-mono text-emerald-400">78.5%</div>
              <div className="text-[11px] text-gray-400 font-mono">
                Costo Base Optimizado vía Rust Core
              </div>
            </div>

            <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-gray-400 uppercase tracking-wider">Valuación Múltiplo NVIDIA (28.5x)</span>
                <span className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  <Zap className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-extrabold font-mono text-purple-300">$253,650,000 USD</div>
              <div className="text-[11px] text-purple-400 font-mono">
                Token Implícito: $17.75 USD
              </div>
            </div>

            <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-gray-400 uppercase tracking-wider">AUM Activos RWA Tokenizados</span>
                <span className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  <Building className="w-4 h-4" />
                </span>
              </div>
              <div className="text-2xl font-extrabold font-mono text-blue-400">${(rwaSummary.totalValuation / 1e6).toFixed(1)}M USD</div>
              <div className="text-[11px] text-blue-300 font-mono">
                Rendimiento Promedio: {rwaSummary.avgApy}% APY
              </div>
            </div>
          </div>

          {/* Quick Action Matrix & Live Status */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Activity className="w-4 h-4 text-amber-400" /> Matriz de Flujo de Fondos & Autosostenibilidad
                </h3>
                <span className="text-[10px] font-mono text-gray-500">Ejecución en Tiempo Real</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2">
                  <span className="text-[10px] font-mono text-gray-400 uppercase">1. Nodos Cuánticos Virtuales</span>
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm font-bold text-white">$126,000 / mes</span>
                    <span className="text-xs font-mono text-emerald-400 font-bold">Margen 91.2%</span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full w-[91.2%]" />
                  </div>
                </div>

                <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2">
                  <span className="text-[10px] font-mono text-gray-400 uppercase">2. Pasarela FinOps mTLS</span>
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm font-bold text-white">$71,250 / mes</span>
                    <span className="text-xs font-mono text-emerald-400 font-bold">Margen 81.1%</span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full w-[81.1%]" />
                  </div>
                </div>

                <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2">
                  <span className="text-[10px] font-mono text-gray-400 uppercase">3. Agentes de IA Ventas (Brian Tracy)</span>
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm font-bold text-white">$43,200 / mes</span>
                    <span className="text-xs font-mono text-emerald-400 font-bold">Margen 91.1%</span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full w-[91.1%]" />
                  </div>
                </div>

                <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2">
                  <span className="text-[10px] font-mono text-gray-400 uppercase">4. Fideicomiso & Custodia RWA</span>
                  <div className="flex justify-between items-baseline">
                    <span className="text-sm font-bold text-white">$129,625 / mes</span>
                    <span className="text-xs font-mono text-emerald-400 font-bold">Margen 92.3%</span>
                  </div>
                  <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-emerald-500 h-full rounded-full w-[92.3%]" />
                  </div>
                </div>
              </div>

              <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl flex items-center justify-between flex-wrap gap-3">
                <div className="space-y-0.5">
                  <div className="text-xs font-mono font-bold text-amber-300">Total Ingreso Mensual Protocolo (MRR)</div>
                  <div className="text-[11px] text-gray-400">Sumatoria agregada de 5 unidades de negocio activas</div>
                </div>
                <div className="text-xl font-mono font-extrabold text-amber-400">$741,666 USD / mes</div>
              </div>
            </div>

            {/* Sentiment & Security Matrix */}
            <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-400" /> Sentimiento & Riesgo DeFi
                </h3>
                <span className="text-[10px] font-mono text-emerald-400">Auditoría Ética</span>
              </div>

              <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-3">
                <div className="flex justify-between items-center text-xs font-mono">
                  <span className="text-gray-400">Fear & Greed Index:</span>
                  <span className="font-bold text-amber-400">{fearGreed.score} / 100</span>
                </div>
                <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
                  <div className="bg-gradient-to-r from-amber-500 to-emerald-500 h-full rounded-full" style={{ width: `${fearGreed.score}%` }} />
                </div>
                <div className="text-[10px] text-gray-400 font-mono">{fearGreed.sentiment}</div>
              </div>

              <div className="space-y-2 text-xs font-mono">
                <div className="flex justify-between p-2.5 bg-black/20 rounded-lg border border-white/5">
                  <span className="text-gray-400">Health Factor Protocolo:</span>
                  <span className="font-bold text-emerald-400">2.84 (Muy Seguro)</span>
                </div>
                <div className="flex justify-between p-2.5 bg-black/20 rounded-lg border border-white/5">
                  <span className="text-gray-400">Value at Risk (VaR 99%):</span>
                  <span className="font-bold text-gray-200">1.8% / 24h</span>
                </div>
                <div className="flex justify-between p-2.5 bg-black/20 rounded-lg border border-white/5">
                  <span className="text-gray-400">Filtro de Frecuencia:</span>
                  <span className="font-bold text-amber-400">432 Hz Calibrado</span>
                </div>
                <div className="flex justify-between p-2.5 bg-black/20 rounded-lg border border-white/5">
                  <span className="text-gray-400">Privacidad del Yo (ZKP):</span>
                  <span className="font-bold text-blue-400">Cero Retención de Intenciones</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: COSTO BASE & MÁRGENES (LUMINA BASE COST ENGINE) */}
      {/* ========================================================================= */}
      {activeTab === 'base_cost' && (
        <div className="space-y-6">
          {/* Controls Bar */}
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Sliders className="w-4 h-4 text-amber-400" /> Parámetros Dinámicos de Costo Base
                </h3>
                <p className="text-xs text-gray-400">Ajusta los factores de escala para recalcular en tiempo real el costo unitario y margen bruto.</p>
              </div>
              <button
                onClick={calculateBaseCost}
                disabled={calculatingCost}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${calculatingCost ? 'animate-spin' : ''}`} /> Recalcular
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-3 bg-black/40 border border-white/5 rounded-xl space-y-1.5">
                <label className="text-[10px] font-mono text-gray-400 uppercase">Nodos Operativos Activos</label>
                <input
                  type="number"
                  value={operatingNodes}
                  onChange={(e) => setOperatingNodes(Math.max(1, Number(e.target.value)))}
                  className="w-full bg-[#111215] border border-[#2A2B2F] rounded-lg px-3 py-1.5 text-sm font-mono font-bold text-white focus:outline-none focus:border-amber-500/50"
                />
                <span className="text-[9px] font-mono text-gray-500">Puntos de hardware en red</span>
              </div>

              <div className="p-3 bg-black/40 border border-white/5 rounded-xl space-y-1.5">
                <label className="text-[10px] font-mono text-gray-400 uppercase">Transacciones Mensuales</label>
                <input
                  type="number"
                  step={50000}
                  value={monthlyTx}
                  onChange={(e) => setMonthlyTx(Math.max(1000, Number(e.target.value)))}
                  className="w-full bg-[#111215] border border-[#2A2B2F] rounded-lg px-3 py-1.5 text-sm font-mono font-bold text-white focus:outline-none focus:border-amber-500/50"
                />
                <span className="text-[9px] font-mono text-gray-500">Throughput pasarela mTLS</span>
              </div>

              <div className="p-3 bg-black/40 border border-white/5 rounded-xl space-y-1.5">
                <label className="text-[10px] font-mono text-gray-400 uppercase">Tokens IA Mensuales (Millones)</label>
                <input
                  type="number"
                  step={5}
                  value={monthlyTokensMillions}
                  onChange={(e) => setMonthlyTokensMillions(Math.max(1, Number(e.target.value)))}
                  className="w-full bg-[#111215] border border-[#2A2B2F] rounded-lg px-3 py-1.5 text-sm font-mono font-bold text-white focus:outline-none focus:border-amber-500/50"
                />
                <span className="text-[9px] font-mono text-gray-500">Inferencia ventas Brian Tracy</span>
              </div>

              <div className="p-3 bg-black/40 border border-white/5 rounded-xl space-y-1.5">
                <label className="text-[10px] font-mono text-gray-400 uppercase">Costo Energía ($/kWh)</label>
                <input
                  type="number"
                  step={0.005}
                  value={kwhCost}
                  onChange={(e) => setKwhCost(Math.max(0.01, Number(e.target.value)))}
                  className="w-full bg-[#111215] border border-[#2A2B2F] rounded-lg px-3 py-1.5 text-sm font-mono font-bold text-white focus:outline-none focus:border-amber-500/50"
                />
                <span className="text-[9px] font-mono text-gray-500">PPA Solar & Geotérmica</span>
              </div>
            </div>
          </div>

          {/* Base Cost Summary Cards */}
          {baseCostSummary && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-5 bg-[#151619] border border-[#2A2B2F] rounded-2xl space-y-1">
                <div className="text-[11px] font-mono text-gray-400 uppercase">Costo Base Total Mensual</div>
                <div className="text-2xl font-extrabold font-mono text-red-400">${baseCostSummary.totalMonthlyBaseCost.toLocaleString()} USD</div>
                <div className="text-[10px] font-mono text-gray-500">Incluye energía, mTLS, tokens IA y custodia</div>
              </div>

              <div className="p-5 bg-[#151619] border border-[#2A2B2F] rounded-2xl space-y-1">
                <div className="text-[11px] font-mono text-gray-400 uppercase">Ingresos Totales Mensuales (MRR)</div>
                <div className="text-2xl font-extrabold font-mono text-emerald-400">${baseCostSummary.totalMonthlyRevenue.toLocaleString()} USD</div>
                <div className="text-[10px] font-mono text-gray-500">Run-rate Anual: ${baseCostSummary.annualRunRateRevenue.toLocaleString()} USD</div>
              </div>

              <div className="p-5 bg-[#151619] border border-[#2A2B2F] rounded-2xl space-y-1">
                <div className="text-[11px] font-mono text-gray-400 uppercase">Margen Bruto Real</div>
                <div className="text-2xl font-extrabold font-mono text-amber-400">{baseCostSummary.actualGrossMarginPct}%</div>
                <div className="text-[10px] font-mono text-gray-500">Punto de Equilibrio: {baseCostSummary.breakEvenNodes} Nodos</div>
              </div>
            </div>
          )}

          {/* Business Units Breakdown Table */}
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl overflow-hidden shadow-2xl">
            <div className="p-5 border-b border-white/5 flex items-center justify-between">
              <h4 className="text-sm font-mono font-bold text-white uppercase tracking-wider">
                Desglose Unitario por Unidad de Negocio (Unit Economics)
              </h4>
              <span className="text-[10px] font-mono text-emerald-400">Rentabilidad Comprobada</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-black/40 text-gray-400 border-b border-white/5">
                  <tr>
                    <th className="p-4">Unidad de Negocio</th>
                    <th className="p-4">Costo Mensual</th>
                    <th className="p-4">Ingreso Mensual</th>
                    <th className="p-4">Margen Bruto</th>
                    <th className="p-4">Métrica Unitaria</th>
                    <th className="p-4">Factores de Costo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {businessUnits.map((bu) => (
                    <tr key={bu.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="p-4 font-bold text-white">{bu.name}</td>
                      <td className="p-4 text-red-400 font-semibold">${bu.monthlyCost.toLocaleString()}</td>
                      <td className="p-4 text-emerald-400 font-semibold">${bu.monthlyRevenue.toLocaleString()}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded font-bold ${bu.grossMarginPct >= 80 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'}`}>
                          {bu.grossMarginPct}%
                        </span>
                      </td>
                      <td className="p-4 text-gray-300 font-bold">{bu.unitMetric}</td>
                      <td className="p-4 text-gray-500 text-[11px]">{bu.costDrivers}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: MÚLTIPLOS NVIDIA & SIMULADOR DE VALUACIÓN */}
      {/* ========================================================================= */}
      {activeTab === 'nvidia_valuation' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Controls */}
            <div className="lg:col-span-5 bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Scale className="w-4 h-4 text-purple-400" /> Simulador de Múltiplos de Mercado
                </h3>
                <span className="text-[10px] font-mono text-purple-400 bg-purple-500/10 px-2 py-0.5 rounded border border-purple-500/20">
                  Benchmark Peers
                </span>
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-gray-400 uppercase">Ingresos Anuales Proyectados (ARR USD)</label>
                  <input
                    type="number"
                    step={500000}
                    value={simRevenueUsd}
                    onChange={(e) => setSimRevenueUsd(Number(e.target.value))}
                    className="w-full bg-[#111215] border border-[#2A2B2F] rounded-lg px-3 py-2 text-sm font-mono font-bold text-white focus:outline-none focus:border-amber-500/50"
                  />
                  <div className="flex gap-2 pt-1">
                    {[2400000, 8900000, 34500000, 128700000].map((preset, idx) => (
                      <button
                        key={preset}
                        onClick={() => setSimRevenueUsd(preset)}
                        className="text-[9px] font-mono px-2 py-1 bg-white/5 hover:bg-white/10 rounded text-gray-300"
                      >
                        Fase {idx + 1} (${(preset / 1e6).toFixed(1)}M)
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-gray-400 uppercase">Margen EBITDA Estimado (%)</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={30}
                      max={88}
                      value={simEbitdaMargin}
                      onChange={(e) => setSimEbitdaMargin(Number(e.target.value))}
                      className="flex-1 accent-purple-500"
                    />
                    <span className="text-sm font-mono font-bold text-purple-400 w-12 text-right">{simEbitdaMargin}%</span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-gray-400 uppercase">Crecimiento Interanual YoY (%)</label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min={50}
                      max={300}
                      value={simGrowthYoY}
                      onChange={(e) => setSimGrowthYoY(Number(e.target.value))}
                      className="flex-1 accent-amber-500"
                    />
                    <span className="text-sm font-mono font-bold text-amber-400 w-16 text-right">+{simGrowthYoY}%</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-gray-400 uppercase">Selección de Empresa Benchmark</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { key: 'NVIDIA_NVDA', name: 'NVIDIA (NVDA)', p_s: '28.5x' },
                      { key: 'PALANTIR_PLTR', name: 'Palantir (PLTR)', p_s: '32.0x' },
                      { key: 'ARM_HOLDINGS', name: 'ARM Holdings', p_s: '38.0x' },
                      { key: 'CONSERVATIVE_SAAS', name: 'SaaS B2B AI', p_s: '16.5x' },
                    ].map((p) => (
                      <button
                        key={p.key}
                        onClick={() => setSelectedPeer(p.key)}
                        className={`p-2.5 rounded-xl text-left font-mono border transition-all ${
                          selectedPeer === p.key
                            ? 'bg-purple-500/20 text-purple-300 border-purple-500/50 shadow-md shadow-purple-500/10'
                            : 'bg-black/30 text-gray-400 border-white/5 hover:bg-white/5'
                        }`}
                      >
                        <div className="text-[11px] font-bold">{p.name}</div>
                        <div className="text-[9px] text-gray-500">Múltiplo P/S: {p.p_s}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  onClick={calculateValuation}
                  disabled={calculatingValuation}
                  className="w-full py-3 bg-gradient-to-r from-purple-600 to-purple-500 hover:from-purple-500 hover:to-purple-400 text-white font-mono font-bold text-xs rounded-xl shadow-lg shadow-purple-500/20 transition-all flex items-center justify-center gap-2"
                >
                  <Zap className="w-4 h-4" /> Simular Valuación con Múltiplos
                </button>
              </div>
            </div>

            {/* Right Output & D3 Visualization */}
            <div className="lg:col-span-7 space-y-6">
              {valuationResult && (
                <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-mono font-bold text-white uppercase tracking-wider">
                        Resultados de Valuación Institucional
                      </h4>
                      <p className="text-[11px] text-gray-400">{valuationResult.benchmark.description}</p>
                    </div>
                    <span className="text-[10px] font-mono text-purple-400 bg-purple-500/10 px-2 py-1 rounded border border-purple-500/20">
                      Multiplo P/S: {valuationResult.benchmark.psMultiple}x
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-1">
                      <div className="text-[10px] font-mono text-gray-400 uppercase">Valuación por P/S</div>
                      <div className="text-lg font-extrabold font-mono text-purple-300">
                        ${(valuationResult.metrics.valuationByPs / 1e6).toFixed(1)}M USD
                      </div>
                      <div className="text-[9px] font-mono text-gray-500">{simRevenueUsd.toLocaleString()} × {valuationResult.benchmark.psMultiple}x</div>
                    </div>

                    <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-1">
                      <div className="text-[10px] font-mono text-gray-400 uppercase">Valuación por EV/EBITDA</div>
                      <div className="text-lg font-extrabold font-mono text-purple-300">
                        ${(valuationResult.metrics.valuationByEvEbitda / 1e6).toFixed(1)}M USD
                      </div>
                      <div className="text-[9px] font-mono text-gray-500">{valuationResult.metrics.ebitdaUsd.toLocaleString()} × {valuationResult.benchmark.evEbitdaMultiple}x</div>
                    </div>

                    <div className="p-4 bg-purple-500/10 border border-purple-500/30 rounded-xl space-y-1">
                      <div className="text-[10px] font-mono text-purple-300 uppercase font-bold">Valuación Ponderada</div>
                      <div className="text-xl font-extrabold font-mono text-purple-200">
                        ${(valuationResult.metrics.blendedEnterpriseValuation / 1e6).toFixed(1)}M USD
                      </div>
                      <div className="text-[9px] font-mono text-purple-400 font-semibold">40% P/S + 40% EBITDA + 20% P/E</div>
                    </div>
                  </div>

                  {/* Token Price Implication */}
                  <div className="p-5 bg-gradient-to-r from-amber-500/10 via-purple-500/10 to-transparent border border-amber-500/30 rounded-xl flex items-center justify-between flex-wrap gap-4">
                    <div className="space-y-1">
                      <div className="text-xs font-mono font-bold text-amber-300 uppercase">Precio Implícito de Token ($LUMINA)</div>
                      <div className="text-[11px] text-gray-400">Captura de valor de red: 35% del Enterprise Value sobre 100M tokens</div>
                    </div>
                    <div className="flex items-baseline gap-3">
                      <div className="text-2xl font-extrabold font-mono text-amber-400">
                        ${valuationResult.metrics.impliedTokenPrice} USD
                      </div>
                      <div className="text-xs font-mono text-emerald-400 font-bold">
                        +{valuationResult.metrics.upsidePotentialPct}% vs $14.85 actual
                      </div>
                    </div>
                  </div>

                  {/* D3 Multiples Comparison Chart */}
                  <div className="space-y-2 pt-2">
                    <div className="text-xs font-mono text-gray-400 font-bold uppercase">Comparativa de Múltiplos Price-to-Sales (P/S)</div>
                    <div className="bg-black/60 rounded-xl p-3 border border-white/5 overflow-x-auto flex justify-center">
                      <svg ref={d3ChartRef} width={560} height={240} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: ORÁCULOS COINMARKETCAP & TICKER LIVE */}
      {/* ========================================================================= */}
      {activeTab === 'market_ticker' && (
        <div className="space-y-6">
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="space-y-1">
                <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Coins className="w-4 h-4 text-amber-400" /> Monitoreo de Activos & Oráculos CoinMarketCap
                </h3>
                <p className="text-xs text-gray-400">
                  Precios en vivo, volúmenes de 24h, pools de liquidez y señales técnicas sincronizadas con Solana y Quantum Nexus Bridge.
                </p>
              </div>
              <div className="text-xs font-mono text-gray-400 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                Actualizado: {lastTickerUpdate}
              </div>
            </div>

            {/* Assets Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs font-mono">
                <thead className="bg-black/40 text-gray-400 border-b border-white/5">
                  <tr>
                    <th className="p-4">#</th>
                    <th className="p-4">Activo / Token</th>
                    <th className="p-4">Tipo</th>
                    <th className="p-4">Precio USD</th>
                    <th className="p-4">24h %</th>
                    <th className="p-4">Volumen 24h</th>
                    <th className="p-4">Market Cap</th>
                    <th className="p-4">RSI (14)</th>
                    <th className="p-4">Señal Algorítmica</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {marketAssets.map((asset, index) => (
                    <tr key={asset.symbol} className="hover:bg-white/[0.02] transition-colors">
                      <td className="p-4 text-gray-500 font-bold">{index + 1}</td>
                      <td className="p-4">
                        <div className="font-bold text-white flex items-center gap-2">
                          <span>{asset.symbol}</span>
                          <span className="text-[10px] text-gray-400 font-normal">({asset.name})</span>
                        </div>
                        <div className="text-[9px] text-gray-500">{asset.network}</div>
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-white/5 text-gray-300 border border-white/10">
                          {asset.type}
                        </span>
                      </td>
                      <td className="p-4 text-sm font-bold text-white font-mono">
                        ${asset.priceUsd >= 1000 ? asset.priceUsd.toLocaleString() : asset.priceUsd.toFixed(2)}
                      </td>
                      <td className="p-4">
                        <span className={`font-bold flex items-center gap-0.5 ${asset.change24hPct >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {asset.change24hPct >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                          {asset.change24hPct}%
                        </span>
                      </td>
                      <td className="p-4 text-gray-300 font-mono">${(asset.volume24hUsd / 1e6).toFixed(2)}M</td>
                      <td className="p-4 text-gray-300 font-mono">${(asset.marketCapUsd / 1e6).toFixed(1)}M</td>
                      <td className="p-4">
                        <span className="text-gray-300">{asset.rsi14 || 58.2}</span>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          asset.macdSignal?.includes('BUY') || asset.macdSignal === 'ACCUMULATE'
                            ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                            : 'bg-blue-500/15 text-blue-400 border border-blue-500/30'
                        }`}>
                          {asset.macdSignal || 'HOLD'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ========================================================================= */}
          {/* COINMARKETCAP SPOT MARKET ENGINE & GLOSSARY SUITE */}
          {/* Reference: https://coinmarketcap.com/academy/glossary/spot */}
          {/* ========================================================================= */}
          <div className="bg-[#151619] border border-amber-500/20 rounded-2xl p-6 space-y-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />

            {/* Header: CoinMarketCap Academy Citation & Definition */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-5">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                    <BookOpen className="w-3 h-3" /> CoinMarketCap Academy Glossary
                  </span>
                  <span className="px-2.5 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                    Estándar Spot T+0
                  </span>
                </div>
                <h3 className="text-base font-mono font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                  <ArrowRightLeft className="w-5 h-5 text-amber-400" /> Mercado Spot (Spot Trading) & Liquidación Inmediata
                </h3>
                <p className="text-xs text-gray-400 max-w-3xl">
                  Según la definición de <span className="text-amber-300 font-semibold">CoinMarketCap</span>, una transacción <span className="text-white font-semibold">Spot</span> consiste en la compra o venta de un activo financiero (criptomonedas, materias primas o valores) para su <span className="text-emerald-400 font-semibold">entrega y liquidación inmediata (T+0)</span> en efectivo o tokens, a diferencia de los contratos de futuros y derivados donde la entrega se aplaza a una fecha pactada posterior.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start md:self-auto">
                <a
                  href="https://coinmarketcap.com/academy/glossary/spot"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3 py-2 bg-black/40 hover:bg-white/5 border border-white/10 hover:border-amber-500/30 rounded-xl text-xs font-mono text-gray-300 hover:text-white transition-all flex items-center gap-1.5"
                >
                  <ExternalLink className="w-3.5 h-3.5 text-amber-400" /> Glosario CMC Oficial
                </a>
                <button
                  onClick={() => setShowSpotGlossaryModal(true)}
                  className="px-3.5 py-2 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-1.5"
                >
                  <BookOpen className="w-3.5 h-3.5" /> Conceptos Clave
                </button>
              </div>
            </div>

            {/* 4 Pillars of Spot Market */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2 hover:border-amber-500/20 transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider font-semibold">1. Liquidación T+0</span>
                  <Zap className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-sm font-bold font-mono text-white">Inmediata & Atómica</div>
                <p className="text-[11px] text-gray-400 leading-relaxed">
                  Transferencia directa al monedero o bóveda local en el momento de confirmación, sin diferimiento ni cámara de compensación tradicional.
                </p>
              </div>

              <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2 hover:border-amber-500/20 transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider font-semibold">2. Propiedad Real</span>
                  <Lock className="w-4 h-4 text-blue-400" />
                </div>
                <div className="text-sm font-bold font-mono text-white">Custodia Directa</div>
                <p className="text-[11px] text-gray-400 leading-relaxed">
                  Se adquiere el activo físico o token soberano directamente, eliminando el riesgo de apalancamiento forzado o liquidación de margen de futuros.
                </p>
              </div>

              <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2 hover:border-amber-500/20 transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider font-semibold">3. Precio Spot</span>
                  <Activity className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-sm font-bold font-mono text-white">Mid-Market Realtime</div>
                <p className="text-[11px] text-gray-400 leading-relaxed">
                  Determinación instantánea de precio en el libro de órdenes entre el mejor comprador (Bid) y el mejor vendedor (Ask), certificado vía ZK-Oráculos.
                </p>
              </div>

              <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2 hover:border-amber-500/20 transition-all">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono text-gray-400 uppercase tracking-wider font-semibold">4. Basis Spread</span>
                  <Scale className="w-4 h-4 text-purple-400" />
                </div>
                <div className="text-sm font-bold font-mono text-white">Spot vs Futuros</div>
                <p className="text-[11px] text-gray-400 leading-relaxed">
                  Diferencial entre mercado spot y contratos futuros. Indica Contango (futuros más caros) o Backwardation (escasez inmediata de entrega).
                </p>
              </div>
            </div>

            {/* Pair Selector Tabs */}
            <div className="space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="text-xs font-mono font-bold text-gray-300 uppercase tracking-wider flex items-center gap-2">
                  <Coins className="w-4 h-4 text-amber-400" /> Seleccionar Par de Negociación Spot
                </div>
                <span className="text-[10px] font-mono text-gray-500">
                  Oráculos Multifuente: CoinMarketCap + Veristrust ZK-Proof
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                {[
                  { pairId: 'LUMINA_USDC', label: 'LUMINA / USDC', type: 'Protocolo Nativo', price: '$14.85' },
                  { pairId: 'SOL_USDC', label: 'SOL / USDC', type: 'Solana High-Throughput', price: '$184.20' },
                  { pairId: 'BTC_USDT', label: 'BTC / USDT', type: 'Reserva Soberana', price: '$94,800' },
                  { pairId: 'BRENT_USD', label: 'BRENT / USD', type: 'Commodity Petróleo', price: '$78.42' },
                  { pairId: 'WTI_USD', label: 'WTI / USD', type: 'Crudo Cushing Spot', price: '$74.15' }
                ].map((item) => (
                  <button
                    key={item.pairId}
                    onClick={() => {
                      setSelectedSpotPair(item.pairId);
                      fetchSpotMarket(item.pairId);
                    }}
                    className={`p-3 rounded-xl border text-left font-mono transition-all ${
                      selectedSpotPair === item.pairId
                        ? 'bg-amber-500/15 border-amber-500/50 text-white shadow-lg shadow-amber-500/10'
                        : 'bg-black/30 border-white/5 text-gray-400 hover:bg-white/5 hover:text-gray-200'
                    }`}
                  >
                    <div className="text-xs font-bold">{item.label}</div>
                    <div className="text-[10px] text-amber-300 font-mono mt-0.5">{item.price}</div>
                    <div className="text-[9px] text-gray-500 truncate mt-1">{item.type}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Live Spot Terminal Grid (Orderbook + Execution Console) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-2">
              {/* Orderbook Depth View (5 cols) */}
              <div className="lg:col-span-5 bg-black/40 border border-white/5 rounded-xl p-5 space-y-4 font-mono">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="space-y-0.5">
                    <span className="text-[10px] text-gray-400 uppercase font-bold tracking-wider">Libro de Órdenes Spot (Depth)</span>
                    <div className="text-xs font-bold text-white flex items-center gap-1.5">
                      <span>{spotMarketData?.selectedPair?.name || 'Lumina Sovereign / USD Coin'}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    En Vivo
                  </span>
                </div>

                {/* Asks (Venta - Rojo) */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[10px] text-gray-500 uppercase pb-1">
                    <span>Precio Venta (Ask)</span>
                    <span>Cantidad</span>
                    <span>Total USD</span>
                  </div>
                  {(spotMarketData?.selectedPair?.depth?.asks || [
                    { price: 14.95, amount: 110000, total: 1644500 },
                    { price: 14.90, amount: 74000, total: 1102600 },
                    { price: 14.88, amount: 39500, total: 587760 },
                    { price: 14.86, amount: 21200, total: 315032 }
                  ]).slice().reverse().map((ask: any, i: number) => (
                    <div key={i} className="flex justify-between items-center text-xs relative overflow-hidden py-0.5 px-1 rounded">
                      <div className="absolute inset-y-0 right-0 bg-red-500/10 rounded" style={{ width: `${Math.min(100, (ask.amount / 120000) * 100)}%` }} />
                      <span className="text-red-400 font-bold relative z-10">${ask.price.toFixed(2)}</span>
                      <span className="text-gray-300 relative z-10">{ask.amount.toLocaleString()}</span>
                      <span className="text-gray-500 text-[10px] relative z-10">${(ask.total / 1000).toFixed(0)}k</span>
                    </div>
                  ))}
                </div>

                {/* Spot Mid-Market Price Spread */}
                <div className="py-2.5 px-3 bg-white/[0.03] border-y border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-gray-400 uppercase font-semibold">Precio Spot Actual:</span>
                    <span className="text-base font-extrabold text-amber-300">
                      ${spotMarketData?.selectedPair?.spotPrice?.toFixed(2) || '14.85'} USD
                    </span>
                  </div>
                  <div className="text-[10px] text-gray-400 flex items-center gap-2">
                    <span className={`px-1.5 py-0.5 rounded font-bold ${
                      (spotMarketData?.selectedPair?.change24hPct || 5.82) >= 0 ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                    }`}>
                      {(spotMarketData?.selectedPair?.change24hPct || 5.82) >= 0 ? '+' : ''}{spotMarketData?.selectedPair?.change24hPct || 5.82}%
                    </span>
                    <span>Spread: 0.02 USD (0.13%)</span>
                  </div>
                </div>

                {/* Bids (Compra - Verde) */}
                <div className="space-y-1">
                  {(spotMarketData?.selectedPair?.depth?.bids || [
                    { price: 14.84, amount: 24500, total: 363580 },
                    { price: 14.82, amount: 48200, total: 714324 },
                    { price: 14.80, amount: 89000, total: 1317200 },
                    { price: 14.75, amount: 125000, total: 1843750 }
                  ]).map((bid: any, i: number) => (
                    <div key={i} className="flex justify-between items-center text-xs relative overflow-hidden py-0.5 px-1 rounded">
                      <div className="absolute inset-y-0 right-0 bg-emerald-500/10 rounded" style={{ width: `${Math.min(100, (bid.amount / 120000) * 100)}%` }} />
                      <span className="text-emerald-400 font-bold relative z-10">${bid.price.toFixed(2)}</span>
                      <span className="text-gray-300 relative z-10">{bid.amount.toLocaleString()}</span>
                      <span className="text-gray-500 text-[10px] relative z-10">${(bid.total / 1000).toFixed(0)}k</span>
                    </div>
                  ))}
                  <div className="flex justify-between text-[10px] text-gray-500 uppercase pt-1">
                    <span>Precio Compra (Bid)</span>
                    <span>Cantidad</span>
                    <span>Total USD</span>
                  </div>
                </div>

                {/* Basis Curve Spread */}
                <div className="p-3 bg-purple-500/10 border border-purple-500/20 rounded-xl space-y-1 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-purple-300 uppercase font-bold flex items-center gap-1">
                      <Scale className="w-3.5 h-3.5" /> Curva de Base (Spot vs Futuro 30D)
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-purple-500/20 text-purple-200">
                      {spotMarketData?.selectedPair?.basisCurveStatus || 'CONTANGO_NORMAL'}
                    </span>
                  </div>
                  <div className="flex justify-between items-baseline pt-1">
                    <span className="text-gray-400 text-[11px]">Diferencial Anualizado de Base:</span>
                    <span className="font-extrabold text-purple-300 font-mono">
                      {spotMarketData?.selectedPair?.basis30dPct > 0 ? '+' : ''}{spotMarketData?.selectedPair?.basis30dPct || '+0.85'}%
                    </span>
                  </div>
                  <div className="text-[10px] text-gray-400 leading-tight">
                    {spotMarketData?.selectedPair?.basis30dPct >= 0
                      ? 'Estructura en Contango: el mercado futuro descuenta costo de acarreo estándar sobre el precio spot.'
                      : 'Estructura en Backwardation: prima sobre el precio spot por alta demanda de entrega inmediata física/on-chain.'}
                  </div>
                </div>
              </div>

              {/* Instant Spot Trade Console (7 cols) */}
              <div className="lg:col-span-7 bg-[#1A1B20] border border-white/5 rounded-xl p-5 space-y-5 font-mono">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div className="space-y-0.5">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <Zap className="w-4 h-4 text-amber-400" /> Consola de Negociación Spot Inmediata (T+0)
                    </h4>
                    <p className="text-[11px] text-gray-400">
                      Ejecución sin custodia directa a la Bóveda Local con Stealth-Mirror y subsidio Paymaster.
                    </p>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    Slippage: 0.00%
                  </span>
                </div>

                {/* Buy / Sell Toggle */}
                <div className="grid grid-cols-2 gap-2 bg-black/40 p-1 rounded-xl border border-white/5">
                  <button
                    onClick={() => setSpotTradeSide('BUY')}
                    className={`py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      spotTradeSide === 'BUY'
                        ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Comprar Spot (Entrega Inmediata)
                  </button>
                  <button
                    onClick={() => setSpotTradeSide('SELL')}
                    className={`py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                      spotTradeSide === 'SELL'
                        ? 'bg-red-500 text-white shadow-lg shadow-red-500/20'
                        : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <ArrowDownRight className="w-3.5 h-3.5" /> Vender Spot (Liquidación Inmediata)
                  </button>
                </div>

                {/* Amount Input & Instant Quote */}
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs text-gray-400">
                      <span>Cantidad de Activo Base ({spotMarketData?.selectedPair?.baseAsset || 'LUMINA'}):</span>
                      <span className="text-gray-500">Saldo Bóveda Local: 1,450.00</span>
                    </div>
                    <div className="relative">
                      <input
                        type="number"
                        min="1"
                        max="1000000"
                        value={spotTradeAmount}
                        onChange={(e) => setSpotTradeAmount(Math.max(0.1, Number(e.target.value)))}
                        className="w-full bg-black/50 border border-white/10 rounded-xl px-4 py-2.5 text-base font-bold text-white focus:outline-none focus:border-amber-400 transition-colors"
                      />
                      <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                        <span className="text-xs font-bold text-amber-400">
                          {spotMarketData?.selectedPair?.baseAsset || 'LUMINA'}
                        </span>
                        <div className="flex gap-1">
                          {[50, 100, 500, 1000].map((preset) => (
                            <button
                              key={preset}
                              type="button"
                              onClick={() => setSpotTradeAmount(preset)}
                              className="px-1.5 py-0.5 rounded text-[9px] bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border border-white/5"
                            >
                              {preset}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Instant Quote Calculation */}
                  <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2">
                    <div className="flex justify-between items-baseline text-xs">
                      <span className="text-gray-400">Precio Spot de Ejecución:</span>
                      <span className="text-white font-bold">
                        ${spotMarketData?.selectedPair?.spotPrice?.toFixed(2) || '14.85'} USD
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline text-xs">
                      <span className="text-gray-400">Total Liquidación Contraparte:</span>
                      <span className="text-base font-extrabold text-amber-300">
                        ${((spotTradeAmount * (spotMarketData?.selectedPair?.spotPrice || 14.85))).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} {spotMarketData?.selectedPair?.quoteAsset || 'USDC'}
                      </span>
                    </div>
                    <div className="flex justify-between items-baseline text-[11px] text-gray-500 pt-1 border-t border-white/5">
                      <span>Tarifa de Liquidación Spot:</span>
                      <span className="text-emerald-400 font-bold">$0.00 (0.00% Zero Fee)</span>
                    </div>
                    <div className="flex justify-between items-baseline text-[11px] text-gray-500">
                      <span>Gas Paymaster v3.2 (Subvencionado):</span>
                      <span className="text-gray-300 font-bold">$0.0018 USD</span>
                    </div>
                    <div className="flex justify-between items-baseline text-[11px] text-gray-500">
                      <span>Destino de Custodia:</span>
                      <span className="text-purple-300 font-bold flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Bóveda Local Aislada (Air-Gapped)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Progress Indicators during Execution */}
                {isExecutingSpotTrade && (
                  <div className="p-3 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-2 text-xs">
                    <div className="flex items-center gap-2 text-amber-300 font-bold">
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Procesando Comercio Spot Atómico (T+0)...
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-[10px] text-gray-400">
                      <div className={`p-1.5 rounded ${spotTradeStep >= 1 ? 'bg-emerald-500/20 text-emerald-300 font-bold' : 'bg-black/20'}`}>
                        1. Llave ECDH Efímera
                      </div>
                      <div className={`p-1.5 rounded ${spotTradeStep >= 2 ? 'bg-emerald-500/20 text-emerald-300 font-bold' : 'bg-black/20'}`}>
                        2. Prueba ZK Solvencia
                      </div>
                      <div className={`p-1.5 rounded ${spotTradeStep >= 3 ? 'bg-emerald-500/20 text-emerald-300 font-bold' : 'bg-black/20'}`}>
                        3. Liquidación Bóveda
                      </div>
                    </div>
                  </div>
                )}

                {/* Execution Button */}
                <button
                  onClick={handleExecuteSpotTrade}
                  disabled={isExecutingSpotTrade}
                  className={`w-full py-3.5 rounded-xl font-mono font-bold text-xs shadow-xl transition-all flex items-center justify-center gap-2 ${
                    spotTradeSide === 'BUY'
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black shadow-emerald-500/20'
                      : 'bg-gradient-to-r from-red-500 to-rose-600 hover:from-red-400 hover:to-rose-500 text-white shadow-red-500/20'
                  }`}
                >
                  <ArrowRightLeft className="w-4 h-4" />
                  {isExecutingSpotTrade
                    ? 'Ejecutando Liquidación Spot...'
                    : `Ejecutar ${spotTradeSide === 'BUY' ? 'Compra' : 'Venta'} Spot Inmediata (${spotTradeAmount} ${spotMarketData?.selectedPair?.baseAsset || 'LUMINA'})`}
                </button>

                {/* Last Trade Receipt */}
                {lastSpotTradeReceipt && (
                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-300 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Recibo de Ejecución Spot Confirmado
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono">
                        Latencia: {lastSpotTradeReceipt.settlementLatencyMs}ms (T+0)
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-emerald-500/20">
                      <div>
                        <span className="text-gray-400 block text-[9px] uppercase">ID Transacción Spot</span>
                        <span className="text-white font-bold">{lastSpotTradeReceipt.executionId}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[9px] uppercase">Entrega Efectiva</span>
                        <span className="text-emerald-400 font-bold">
                          {lastSpotTradeReceipt.amountBase} {lastSpotTradeReceipt.baseAsset}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[9px] uppercase">Dirección Stealth de Entrega</span>
                        <span className="text-gray-300 font-mono truncate block" title={lastSpotTradeReceipt.stealthDetails?.stealthOneTimeAddress}>
                          {lastSpotTradeReceipt.stealthDetails?.stealthOneTimeAddress?.slice(0, 14)}...
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400 block text-[9px] uppercase">Prueba ZK Solvencia</span>
                        <span className="text-purple-300 font-mono truncate block" title={lastSpotTradeReceipt.zkVerification?.zkProofHash}>
                          {lastSpotTradeReceipt.zkVerification?.zkProofHash?.slice(0, 14)}...
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: TOKENIZACIÓN RWA (REAL WORLD ASSETS) */}
      {/* ========================================================================= */}
      {activeTab === 'rwa_tokenization' && (
        <div className="space-y-6">
          {/* Header Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 bg-[#151619] border border-[#2A2B2F] rounded-2xl space-y-1">
              <div className="text-[11px] font-mono text-gray-400 uppercase">Valuación Total de Activos RWA</div>
              <div className="text-2xl font-extrabold font-mono text-blue-400">${(rwaSummary.totalValuation / 1e6).toFixed(1)}M USD</div>
              <div className="text-[10px] font-mono text-gray-500">Respaldado en Fideicomisos Soberanos (SPVs)</div>
            </div>

            <div className="p-5 bg-[#151619] border border-[#2A2B2F] rounded-2xl space-y-1">
              <div className="text-[11px] font-mono text-gray-400 uppercase">Rendimiento Promedio Anual (APY)</div>
              <div className="text-2xl font-extrabold font-mono text-emerald-400">{rwaSummary.avgApy}% APY</div>
              <div className="text-[10px] font-mono text-gray-500">Distribuido mensualmente en USDC y $LUMX</div>
            </div>

            <div className="p-5 bg-[#151619] border border-[#2A2B2F] rounded-2xl space-y-1">
              <div className="text-[11px] font-mono text-gray-400 uppercase">Estándar Criptográfico</div>
              <div className="text-2xl font-extrabold font-mono text-amber-400">ERC-3643 / ZKP</div>
              <div className="text-[10px] font-mono text-gray-500">Pruebas Groth16 de Cumplimiento Legal</div>
            </div>
          </div>

          {/* RWA Catalog Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {rwaAssets.map((asset) => (
              <div key={asset.id} className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-4 hover:border-blue-500/30 transition-all shadow-xl">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/20 uppercase">
                      {asset.category.replace('_', ' ')}
                    </span>
                    <h4 className="text-base font-bold text-white">{asset.name}</h4>
                    <p className="text-xs text-gray-400 font-mono">{asset.location}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    +{asset.apyYield}% APY
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 bg-black/40 rounded-xl border border-white/5 font-mono text-xs">
                  <div>
                    <span className="text-[9px] text-gray-500 block uppercase">Valuación Total</span>
                    <span className="font-bold text-white">${(asset.totalValuation / 1e6).toFixed(1)}M USD</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-gray-500 block uppercase">Tokens Emitidos</span>
                    <span className="font-bold text-gray-300">{(asset.tokenSupply / 1e6).toFixed(2)}M {asset.symbol}</span>
                  </div>
                  <div>
                    <span className="text-[9px] text-gray-500 block uppercase">Colateral</span>
                    <span className="font-bold text-emerald-400">{asset.collateralRatio}%</span>
                  </div>
                </div>

                <div className="space-y-1 text-[10px] font-mono">
                  <div className="flex justify-between text-gray-400">
                    <span>Estructura Legal:</span>
                    <span className="text-gray-200 truncate max-w-[240px]">{asset.spvStructure}</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Smart Contract:</span>
                    <span className="text-amber-400 cursor-pointer flex items-center gap-1" onClick={() => copyToClipboard(asset.smartContract, asset.id)}>
                      {asset.smartContract} {copiedText === asset.id ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-gray-500" />}
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Prueba ZKP Auditoría:</span>
                    <span className="text-blue-400">{asset.zkpProof}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: FILTRO DE FRECUENCIA & PRIVACIDAD (ECOS DE PENSAMIENTO) */}
      {/* ========================================================================= */}
      {activeTab === 'frequency_filter' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Controls */}
            <div className="lg:col-span-5 bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-5">
              <div className="space-y-1">
                <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Radio className="w-4 h-4 text-amber-400" /> Calibración Espectral & Privacidad Ética
                </h3>
                <p className="text-xs text-gray-400">
                  Desacoplamiento total entre interfaz y núcleo lógico: el usuario actúa como espejo sin persistencia de intenciones en memoria permanente.
                </p>
              </div>

              <div className="space-y-4 font-mono">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-400">Frecuencia Armónica Base (Hz):</span>
                    <span className="font-bold text-amber-400">{harmonicHz} Hz</span>
                  </div>
                  <input
                    type="range"
                    min={396}
                    max={528}
                    step={1}
                    value={harmonicHz}
                    onChange={(e) => setHarmonicHz(Number(e.target.value))}
                    className="w-full accent-amber-500"
                  />
                  <div className="flex justify-between text-[9px] text-gray-500">
                    <span>396 Hz (Liberación)</span>
                    <span className="text-amber-400 font-bold">432 Hz (Puro)</span>
                    <span>528 Hz (Transformación)</span>
                  </div>
                </div>

                <div className="space-y-3 pt-2">
                  <label className="flex items-center justify-between p-3 bg-black/40 border border-white/5 rounded-xl cursor-pointer">
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-white block">Filtro de Ruido Alfa (&lt; 5.8 Hz)</span>
                      <span className="text-[10px] text-gray-400 block">Elimina picos erráticos y manipulación de oráculos</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={alphaNoiseFilter}
                      onChange={(e) => setAlphaNoiseFilter(e.target.checked)}
                      className="w-4 h-4 accent-amber-500 rounded"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 bg-black/40 border border-white/5 rounded-xl cursor-pointer">
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-white block">Barrera de Desacople de Cascada DeFi</span>
                      <span className="text-[10px] text-gray-400 block">Desconecta colaterales ante caídas bruscas &gt; 12% en 15m</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={liquidityBarrier}
                      onChange={(e) => setLiquidityBarrier(e.target.checked)}
                      className="w-4 h-4 accent-amber-500 rounded"
                    />
                  </label>

                  <label className="flex items-center justify-between p-3 bg-black/40 border border-white/5 rounded-xl cursor-pointer">
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-white block">Capa de Privacidad del Yo (Sin Logs)</span>
                      <span className="text-[10px] text-gray-400 block">Destrucción atómica de intenciones en RAM efímera</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={ethicalPrivacy}
                      onChange={(e) => setEthicalPrivacy(e.target.checked)}
                      className="w-4 h-4 accent-emerald-500 rounded"
                    />
                  </label>
                </div>

                <button
                  onClick={calibrateFilter}
                  className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs rounded-xl transition-all shadow-lg shadow-amber-500/10"
                >
                  Sincronizar Filtro de Frecuencia
                </button>
              </div>
            </div>

            {/* Right Oscilloscope Visualization */}
            <div className="lg:col-span-7 bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <h4 className="text-sm font-mono font-bold text-white uppercase tracking-wider">
                    Osciloscopio Cuántico en Tiempo Real
                  </h4>
                  <span className="text-[10px] font-mono text-amber-400">
                    Onda Portadora: {harmonicHz} Hz | Coherencia: 98.6%
                  </span>
                </div>
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              </div>

              <div className="bg-black rounded-xl p-2 border border-white/5 overflow-hidden flex justify-center">
                <canvas ref={oscilloscopeRef} width={560} height={200} className="w-full h-auto max-w-full" />
              </div>

              {filterTelemetry && (
                <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2 font-mono text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Relación Señal/Ruido:</span>
                    <span className="text-emerald-400 font-bold">{filterTelemetry.signalToNoiseDb} dB</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Sobrecarga de Latencia:</span>
                    <span className="text-white font-bold">{filterTelemetry.latencyOverheadUs} µs</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] pt-1 border-t border-white/5">
                    <span className="text-gray-500">ZKP Privacy Hash:</span>
                    <span className="text-blue-400 truncate max-w-[280px]">{filterTelemetry.privacyProofHash}</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 7: MATRIZ DE ESCALAMIENTO A 300 PUNTOS (HORIZONTE 2030) */}
      {/* ========================================================================= */}
      {activeTab === 'scaling_300' && (
        <div className="space-y-6">
          {/* Phase Selector */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {scalingPhases.map((phase) => (
              <button
                key={phase.phase}
                onClick={() => setSelectedPhase(phase.phase)}
                className={`p-4 rounded-2xl text-left border transition-all font-mono ${
                  selectedPhase === phase.phase
                    ? 'bg-amber-500/15 text-amber-300 border-amber-500/50 shadow-xl shadow-amber-500/5'
                    : 'bg-[#151619] hover:bg-[#1C1D22] text-gray-400 border-[#2A2B2F]'
                }`}
              >
                <span className="text-[10px] font-bold uppercase text-gray-500 block">Fase {phase.phase}</span>
                <span className="text-lg font-extrabold text-white block">{phase.points} Puntos</span>
                <span className="text-xs text-amber-400 font-bold">${(phase.arrUsd / 1e6).toFixed(1)}M ARR</span>
              </button>
            ))}
          </div>

          {/* Detailed Selected Phase Card */}
          {scalingPhases.find((p) => p.phase === selectedPhase) && (() => {
            const p = scalingPhases.find((item) => item.phase === selectedPhase)!;
            return (
              <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 sm:p-8 space-y-6">
                <div className="flex items-start justify-between flex-wrap gap-4 border-b border-white/5 pb-6">
                  <div className="space-y-1">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20 uppercase">
                      {p.name}
                    </span>
                    <h3 className="text-xl font-bold text-white font-mono">{p.territory}</h3>
                  </div>
                  <div className="text-right font-mono">
                    <div className="text-xs text-gray-400">Valuación Múltiplo NVIDIA (28.5x)</div>
                    <div className="text-2xl font-extrabold text-amber-400">${(p.valuationPsMultipleNvidia / 1e6).toFixed(1)}M USD</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono">
                  <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-1">
                    <span className="text-[10px] text-gray-500 uppercase block">ARR Proyectado</span>
                    <span className="text-base font-bold text-emerald-400">${(p.arrUsd / 1e6).toFixed(2)}M</span>
                  </div>
                  <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-1">
                    <span className="text-[10px] text-gray-500 uppercase block">Margen Bruto</span>
                    <span className="text-base font-bold text-amber-400">{p.grossMarginPct}%</span>
                  </div>
                  <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-1">
                    <span className="text-[10px] text-gray-500 uppercase block">EBITDA Anual</span>
                    <span className="text-base font-bold text-purple-400">${(p.ebitdaUsd / 1e6).toFixed(2)}M ({p.ebitdaMarginPct}%)</span>
                  </div>
                  <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-1">
                    <span className="text-[10px] text-gray-500 uppercase block">Transacciones / Mes</span>
                    <span className="text-base font-bold text-white">{(p.monthlyTransactions / 1e3).toLocaleString()}K</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 font-mono text-xs">
                  <div className="p-3 bg-black/20 border border-white/5 rounded-lg flex justify-between items-center">
                    <span className="text-gray-400">CAC:</span>
                    <span className="font-bold text-white">${p.cacUsd}</span>
                  </div>
                  <div className="p-3 bg-black/20 border border-white/5 rounded-lg flex justify-between items-center">
                    <span className="text-gray-400">LTV:</span>
                    <span className="font-bold text-emerald-400">${p.ltvUsd.toLocaleString()}</span>
                  </div>
                  <div className="p-3 bg-black/20 border border-white/5 rounded-lg flex justify-between items-center">
                    <span className="text-gray-400">LTV/CAC:</span>
                    <span className="font-bold text-amber-400">{p.ltvCacRatio}x</span>
                  </div>
                  <div className="p-3 bg-black/20 border border-white/5 rounded-lg flex justify-between items-center">
                    <span className="text-gray-400">Payback:</span>
                    <span className="font-bold text-blue-400">{p.paybackMonths} Meses</span>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 8: CASCADA DE REGALÍAS & AUTOSOSTENIBILIDAD */}
      {/* ========================================================================= */}
      {activeTab === 'royalty_waterfall' && (
        <div className="space-y-6">
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="space-y-1">
                <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Scale className="w-4 h-4 text-amber-400" /> Cascada de Distribución Soberana de Regalías
                </h3>
                <p className="text-xs text-gray-400">
                  Modelo de autosostenibilidad financiera: redistribución porcentual automática de ingresos del protocolo.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-gray-400">MRR Base:</span>
                <input
                  type="number"
                  step={25000}
                  value={monthlyProtocolRev}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setMonthlyProtocolRev(val);
                    calculateWaterfall(val);
                  }}
                  className="w-36 bg-black border border-[#2A2B2F] rounded-lg px-3 py-1 text-xs font-mono font-bold text-amber-400"
                />
              </div>
            </div>

            {waterfallAllocation && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 font-mono">
                <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-xl space-y-2">
                  <span className="text-[10px] text-emerald-400 font-bold uppercase block">40% Staking & Nodos</span>
                  <div className="text-lg font-extrabold text-emerald-300">
                    ${waterfallAllocation.allocation.liquidityStaking40Pct.toLocaleString()}
                  </div>
                  <p className="text-[10px] text-gray-400">Recompensas a proveedores de liquidez y cómputo</p>
                </div>

                <div className="p-4 bg-purple-500/10 border border-purple-500/30 rounded-xl space-y-2">
                  <span className="text-[10px] text-purple-400 font-bold uppercase block">25% I+D Cuántica</span>
                  <div className="text-lg font-extrabold text-purple-300">
                    ${waterfallAllocation.allocation.quantumHardwareRd25Pct.toLocaleString()}
                  </div>
                  <p className="text-[10px] text-gray-400">Desarrollo WebGPU, Rust Kernels y Hardware</p>
                </div>

                <div className="p-4 bg-amber-500/10 border border-amber-500/30 rounded-xl space-y-2">
                  <span className="text-[10px] text-amber-400 font-bold uppercase block">20% Reserva Oro & BTC</span>
                  <div className="text-lg font-extrabold text-amber-300">
                    ${waterfallAllocation.allocation.sovereignGoldBtcTreasury20Pct.toLocaleString()}
                  </div>
                  <p className="text-[10px] text-gray-400">Tesorería física auditada en Suiza y Bogotá</p>
                </div>

                <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl space-y-2">
                  <span className="text-[10px] text-blue-400 font-bold uppercase block">10% Becas Académicas</span>
                  <div className="text-lg font-extrabold text-blue-300">
                    ${waterfallAllocation.allocation.ethicalGrantsAcademic10Pct.toLocaleString()}
                  </div>
                  <p className="text-[10px] text-gray-400">Educación ética y validación científica</p>
                </div>

                <div className="p-4 bg-red-500/10 border border-red-500/30 rounded-xl space-y-2">
                  <span className="text-[10px] text-red-400 font-bold uppercase block">5% Quema Deflacionaria</span>
                  <div className="text-lg font-extrabold text-red-300">
                    ${waterfallAllocation.allocation.burnDeflationaryBuyback5Pct.toLocaleString()}
                  </div>
                  <p className="text-[10px] text-gray-400">~{waterfallAllocation.burnEstimatedLuminaTokens.toLocaleString()} $LUMINA retirados</p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 9. AGENTES GEMA ZK: COMMODITY & ENERGY SCANNERS */}
      {/* ========================================================================= */}
      {activeTab === 'gema_scanners' && (
        <div className="space-y-6 animate-fadeIn font-sans" id="gema-scanners-panel">
          {/* Top Architectural Topology Banner */}
          <div className="bg-gradient-to-r from-[#111216] via-[#16181F] to-[#141A18] border border-amber-500/30 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/[0.03] blur-3xl rounded-full pointer-events-none" />
            <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-emerald-500/[0.03] blur-3xl rounded-full pointer-events-none" />

            <div className="relative z-10 space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 uppercase tracking-widest flex items-center gap-1.5">
                      <Flame className="w-3 h-3 text-amber-400" /> Habilidades Especializadas ZK
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                      <Shield className="w-3 h-3" /> Subcapa Veristrust Activa
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Privacidad de Intención (Visibilidad Nula)
                    </span>
                  </div>
                  <h3 className="text-xl font-mono font-bold text-white tracking-wide">
                    Escáneres Autónomos ZK de Commodities & Mercados Energéticos
                  </h3>
                  <p className="text-xs text-gray-400 max-w-3xl leading-relaxed">
                    Tus módulos de <strong className="text-amber-300">Habilidad ZK</strong> operan como nodos autónomos de consulta confidencial ejecutados en contenedores WebAssembly en cliente. Las consultas de petróleo, gas natural y flujos energéticos no dejan rastro en la red pública gracias al protocolo <strong className="text-white">Stealth-Mirror P2P</strong> y pruebas de atestación <strong className="text-emerald-400">zk-SNARK</strong> sobre oráculos Veristrust.
                  </p>
                </div>

                <div className="flex items-center gap-2 self-start md:self-center">
                  <button
                    onClick={fetchGemaScanners}
                    className="px-3.5 py-2 bg-[#1C1D22] hover:bg-[#25262D] border border-white/10 rounded-xl text-xs font-mono text-gray-200 transition-all flex items-center gap-2"
                  >
                    <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
                    Actualizar Habilidades
                  </button>
                </div>
              </div>

              {/* Three Pillar Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-3 border-t border-white/5 font-mono text-xs">
                <div className="bg-black/40 border border-white/5 rounded-xl p-3.5 space-y-1.5">
                  <div className="flex items-center gap-2 text-amber-400 font-bold">
                    <EyeOff className="w-4 h-4" /> 1. Privacidad de Intención
                  </div>
                  <p className="text-[11px] text-gray-400 leading-normal font-sans">
                    Direcciones efímeras de un solo uso derivadas mediante ECDH. Filtrado O(1) con view-tags de 8 bits que neutraliza el análisis de tráfico y grafos de red.
                  </p>
                </div>

                <div className="bg-black/40 border border-white/5 rounded-xl p-3.5 space-y-1.5">
                  <div className="flex items-center gap-2 text-emerald-400 font-bold">
                    <Binary className="w-4 h-4" /> 2. Cómputo Wasm en Cliente
                  </div>
                  <p className="text-[11px] text-gray-400 leading-normal font-sans">
                    La lógica de escaneo corre en tu navegador en un sandbox aislado. La inteligencia y los parámetros de búsqueda nunca salen del host local.
                  </p>
                </div>

                <div className="bg-black/40 border border-white/5 rounded-xl p-3.5 space-y-1.5">
                  <div className="flex items-center gap-2 text-blue-400 font-bold">
                    <Shield className="w-4 h-4" /> 3. Poda Efímera & MMR
                  </div>
                  <p className="text-[11px] text-gray-400 leading-normal font-sans">
                    Solo se publica una prueba zk-SNARK de solvencia. Los fragmentos efímeros se autodestruyen en los nodos tras el cierre de época, garantizando forward secrecy.
                  </p>
                </div>
              </div>

              {/* Realtime stats ribbon */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 font-mono text-xs">
                <div className="bg-[#121316] border border-white/10 rounded-xl p-3">
                  <span className="text-[10px] text-gray-400 uppercase block">Época Activa</span>
                  <div className="text-base font-extrabold text-amber-300">
                    #{gemaEpochSettings.activeEpochHeight?.toLocaleString()}
                  </div>
                  <span className="text-[9px] text-gray-500">{gemaEpochSettings.epochWindowLabel}</span>
                </div>

                <div className="bg-[#121316] border border-white/10 rounded-xl p-3">
                  <span className="text-[10px] text-gray-400 uppercase block">Trazas Efímeras Podadas</span>
                  <div className="text-base font-extrabold text-emerald-400">
                    {gemaRuntimeStats?.ephemeralTracesScrubbed?.toLocaleString() || '14,210'}
                  </div>
                  <span className="text-[9px] text-emerald-500/80">0.00% Fuga de Intención</span>
                </div>

                <div className="bg-[#121316] border border-white/10 rounded-xl p-3">
                  <span className="text-[10px] text-gray-400 uppercase block">Consultas Stealth O(1)</span>
                  <div className="text-base font-extrabold text-blue-400">
                    {gemaRuntimeStats?.stealthQueriesFilteredO1?.toLocaleString() || '98,450'}
                  </div>
                  <span className="text-[9px] text-gray-500">View-Tag {gemaQueryParams.stealthViewTag8Bit}</span>
                </div>

                <div className="bg-[#121316] border border-white/10 rounded-xl p-3">
                  <span className="text-[10px] text-gray-400 uppercase block">Tarifa Época Paymaster</span>
                  <div className="text-base font-extrabold text-purple-300">
                    ${gemaEpochSettings.gasPaymasterEpochFeeUSD} USD
                  </div>
                  <span className="text-[9px] text-purple-400/80">Gas Engine v3.2 Fijo</span>
                </div>
              </div>
            </div>
          </div>

          {/* Controls Grid: Epoch Tuning & Query Parameter Calibration */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Panel 1: Epoch Interval Tuning */}
            <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <div className="space-y-0.5">
                  <h4 className="text-sm font-mono font-bold text-white flex items-center gap-2">
                    <SlidersHorizontal className="w-4 h-4 text-amber-400" /> Calibración de Intervalo de Época
                  </h4>
                  <p className="text-[11px] text-gray-400">
                    Frecuencia de corte para acumuladores Merkle Mountain Range (MMR) y rotación de paymasters
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-amber-400 px-2.5 py-1 bg-amber-500/10 border border-amber-500/20 rounded-lg">
                  {epochDurationInput}s por Época
                </span>
              </div>

              {/* Epoch Presets */}
              <div className="space-y-2">
                <label className="text-[11px] font-mono text-gray-400 uppercase block">Preajustes de Época</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-xs">
                  {[
                    { sec: 15, label: '15s Ultra-Rápida', desc: 'HFT / Arbitraje' },
                    { sec: 60, label: '60s Estándar', desc: 'Balance Óptimo' },
                    { sec: 300, label: '300s Ventana', desc: 'Bajo Tráfico' },
                    { sec: 600, label: '600s Profunda', desc: 'Poda Fría MMR' }
                  ].map((preset) => (
                    <button
                      key={preset.sec}
                      onClick={() => setEpochDurationInput(preset.sec)}
                      className={`p-2.5 rounded-xl border text-left transition-all ${
                        epochDurationInput === preset.sec
                          ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 shadow-md shadow-amber-500/10'
                          : 'bg-black/30 border-white/5 text-gray-300 hover:bg-white/5'
                      }`}
                    >
                      <div className="font-bold text-xs">{preset.label}</div>
                      <div className="text-[9px] text-gray-400">{preset.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Epoch Duration Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-gray-400">Duración Personalizada:</span>
                  <span className="text-white font-bold">{epochDurationInput} segundos</span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={900}
                  step={5}
                  value={epochDurationInput}
                  onChange={(e) => setEpochDurationInput(Number(e.target.value))}
                  className="w-full accent-amber-500 bg-black h-2 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-gray-500">
                  <span>10s (Alta Frecuencia)</span>
                  <span>300s (Ventana)</span>
                  <span>900s (15 min)</span>
                </div>
              </div>

              {/* Ephemeral Pruning Details */}
              <div className="p-3.5 bg-black/40 border border-white/5 rounded-xl font-mono text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-400">Ventana de Poda MMR:</span>
                  <span className="text-emerald-400 font-bold">{gemaEpochSettings.mmrPruningIntervalSeconds}s (Determinista)</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Paymaster Gas Engine:</span>
                  <span className="text-purple-300 font-bold">Epoch Paymaster v3.2 (Fijo)</span>
                </div>
                <div className="flex justify-between text-[11px] pt-1 border-t border-white/5 text-gray-400">
                  <span>Autodestrucción de Trazas:</span>
                  <span className="text-emerald-300">Inmediata tras verificación</span>
                </div>
              </div>
            </div>

            {/* Panel 2: Cryptographic Query Parameters */}
            <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-white/5 pb-3">
                <div className="space-y-0.5">
                  <h4 className="text-sm font-mono font-bold text-white flex items-center gap-2">
                    <Shield className="w-4 h-4 text-emerald-400" /> Parámetros de Consulta Confidencial
                  </h4>
                  <p className="text-[11px] text-gray-400">
                    Límites de tolerancia zk-SNARK y tags de anonimización para las habilidades
                  </p>
                </div>
                <span className="text-xs font-mono font-bold text-emerald-400 px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
                  Tolerancia ±{priceToleranceInput}%
                </span>
              </div>

              {/* Price Tolerance Slider */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-gray-400">Tolerancia de Dispersión ZK:</span>
                  <span className="text-emerald-400 font-bold">±{priceToleranceInput}%</span>
                </div>
                <input
                  type="range"
                  min={0.2}
                  max={5.0}
                  step={0.1}
                  value={priceToleranceInput}
                  onChange={(e) => setPriceToleranceInput(Number(e.target.value))}
                  className="w-full accent-emerald-500 bg-black h-2 rounded-lg cursor-pointer"
                />
                <div className="flex justify-between text-[10px] font-mono text-gray-500">
                  <span>±0.2% (Estricto)</span>
                  <span>±1.5% (Recomendado)</span>
                  <span>±5.0% (Amplio)</span>
                </div>
              </div>

              {/* Confidential Price Band Inputs */}
              <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                <div className="space-y-1">
                  <label className="text-gray-400 uppercase text-[10px]">Banda Mínima Confidencial (USD)</label>
                  <input
                    type="number"
                    value={priceBandMinInput}
                    onChange={(e) => setPriceBandMinInput(Number(e.target.value))}
                    className="w-full bg-black border border-[#2A2B2F] rounded-lg px-3 py-2 text-white font-bold focus:outline-none focus:border-amber-500/50"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-gray-400 uppercase text-[10px]">Banda Máxima Confidencial (USD)</label>
                  <input
                    type="number"
                    value={priceBandMaxInput}
                    onChange={(e) => setPriceBandMaxInput(Number(e.target.value))}
                    className="w-full bg-black border border-[#2A2B2F] rounded-lg px-3 py-2 text-white font-bold focus:outline-none focus:border-amber-500/50"
                  />
                </div>
              </div>

              {/* Scheme & View-Tag */}
              <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                <div className="space-y-1">
                  <label className="text-gray-400 uppercase text-[10px]">Esquema ZKP</label>
                  <select
                    value={zkSchemeInput}
                    onChange={(e) => setZkSchemeInput(e.target.value)}
                    className="w-full bg-black border border-[#2A2B2F] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500/50"
                  >
                    <option value="Groth16 / BN254">Groth16 (BN254 - O(1) Verify)</option>
                    <option value="PLONK (KZG Commitments)">PLONK (Universal Setup)</option>
                    <option value="Halo2 (Pasta Curves)">Halo2 (Sin Trusted Setup)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-gray-400 uppercase text-[10px]">8-Bit View-Tag</label>
                  <input
                    type="text"
                    value={viewTagInput}
                    onChange={(e) => setViewTagInput(e.target.value)}
                    className="w-full bg-black border border-[#2A2B2F] rounded-lg px-3 py-2 text-amber-300 font-bold focus:outline-none focus:border-amber-500/50"
                    placeholder="0x9F"
                  />
                </div>
              </div>

              {/* Submit Calibration Button */}
              <button
                onClick={handleCalibrateGemas}
                disabled={isCalibratingGemas}
                className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold font-mono text-xs rounded-xl transition-all shadow-lg shadow-amber-500/10 flex items-center justify-center gap-2"
              >
                {isCalibratingGemas ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Propagando Calibración a la Red...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    Guardar & Sincronizar Calibración en Red LuminaOfSol
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Active Gema Agents Grid */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h4 className="text-base font-mono font-bold text-white flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-400" /> Habilidades ZK en Monitoreo Confidencial
                </h4>
                <p className="text-xs text-gray-400">
                  Scanners de commodities de petróleo, hidrocarburos, uranio y energía renovable con atestación de oráculo Veristrust
                </p>
              </div>
              <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> {gemaScanners.length} Habilidades Activas en Local Wasm
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {gemaScanners.map((gema) => {
                const isSelected = selectedGemaId === gema.id;
                return (
                  <div
                    key={gema.id}
                    onClick={() => setSelectedGemaId(gema.id)}
                    className={`bg-[#151619] border rounded-2xl p-5 space-y-4 cursor-pointer transition-all ${
                      isSelected
                        ? 'border-amber-500/60 bg-gradient-to-b from-[#18191E] to-[#141519] shadow-xl shadow-amber-500/5 ring-1 ring-amber-500/30'
                        : 'border-[#2A2B2F] hover:border-white/20 hover:bg-[#1A1B20]'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-white/5 border border-white/10 text-amber-400 font-bold">
                            {gema.symbol}
                          </span>
                          <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            {gema.thresholdQuorum}
                          </span>
                        </div>
                        <h5 className="text-sm font-mono font-bold text-white">{gema.name}</h5>
                      </div>
                      <div className={`w-3 h-3 rounded-full mt-1 ${isSelected ? 'bg-amber-400 shadow-md shadow-amber-400' : 'bg-gray-600'}`} />
                    </div>

                    <div className="bg-black/50 border border-white/5 rounded-xl p-3 flex items-baseline justify-between font-mono">
                      <div>
                        <span className="text-[10px] text-gray-500 block uppercase">Spot Atestado</span>
                        <span className="text-lg font-extrabold text-white">
                          ${gema.currentSpotUSD >= 100 ? gema.currentSpotUSD.toLocaleString() : gema.currentSpotUSD.toFixed(2)}
                        </span>
                        <span className="text-[10px] text-gray-400 ml-1">USD</span>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-gray-500 block">{gema.unit}</span>
                        <span className={`text-xs font-bold ${gema.change24hPct >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                          {gema.change24hPct >= 0 ? '+' : ''}{gema.change24hPct}% (24h)
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2 font-mono text-[11px]">
                      <div className="flex justify-between text-gray-400">
                        <span>Banda Tolerancia ZK:</span>
                        <span className="text-amber-300 font-bold">
                          ${gema.toleranceBandUSD?.[0]} - ${gema.toleranceBandUSD?.[1]}
                        </span>
                      </div>
                      <div className="flex justify-between text-gray-400">
                        <span>Shard Efímero:</span>
                        <span className="text-gray-300 font-mono text-[10px] truncate max-w-[140px]">
                          {gema.ephemeralShardHash}
                        </span>
                      </div>
                      <div className="flex justify-between text-gray-400">
                        <span>Estado de Prueba:</span>
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <Check className="w-3 h-3" /> {gema.zkAttestationStatus}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedGemaId(gema.id);
                        handleExecuteGemaScan(gema.id);
                      }}
                      disabled={isScanningGema}
                      className={`w-full py-2.5 rounded-xl text-xs font-mono font-bold transition-all flex items-center justify-center gap-2 ${
                        isSelected
                          ? 'bg-amber-500 hover:bg-amber-400 text-black shadow-lg shadow-amber-500/10'
                          : 'bg-white/5 hover:bg-white/10 text-gray-200 border border-white/10'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5" />
                      Escanear con Wasm Local
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Interactive Wasm Execution & ZK Proof Console */}
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
              <div className="space-y-1">
                <h4 className="text-sm font-mono font-bold text-white flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-emerald-400" /> Consola de Ejecución Wasm & Verificador de Pruebas ZK
                </h4>
                <p className="text-xs text-gray-400">
                  Simula la ejecución en contenedor Wasm aislado: derivación ECDH, atestación Veristrust y prueba de compromiso sin filtración de intenciones.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleExecuteGemaScan()}
                  disabled={isScanningGema}
                  className="px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-black font-bold font-mono text-xs rounded-xl transition-all shadow-lg shadow-emerald-500/10 flex items-center gap-2"
                >
                  {isScanningGema ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      Ejecutando en Wasm Local...
                    </>
                  ) : (
                    <>
                      <Zap className="w-3.5 h-3.5" />
                      Disparar Escaneo ZK Confidencial
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* 4-Step Animated Pipeline */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 font-mono text-xs">
              <div className={`p-4 rounded-xl border transition-all ${
                scanStep === 1
                  ? 'bg-amber-500/15 border-amber-500/50 text-amber-300 ring-1 ring-amber-500/30'
                  : scanStep > 1
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-black/40 border-white/5 text-gray-400'
              }`}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] uppercase font-bold">Fase 1: Stealth Handshake</span>
                  {scanStep > 1 ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Lock className="w-3.5 h-3.5 text-amber-400" />}
                </div>
                <div className="font-bold text-white text-xs">Derivación ECDH</div>
                <p className="text-[10px] text-gray-400 mt-1 font-sans">
                  Dirección de un solo uso y view-tag {viewTagInput} sin correlación de grafos.
                </p>
              </div>

              <div className={`p-4 rounded-xl border transition-all ${
                scanStep === 2
                  ? 'bg-amber-500/15 border-amber-500/50 text-amber-300 ring-1 ring-amber-500/30'
                  : scanStep > 2
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-black/40 border-white/5 text-gray-400'
              }`}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] uppercase font-bold">Fase 2: Atestación Veristrust</span>
                  {scanStep > 2 ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Shield className="w-3.5 h-3.5 text-amber-400" />}
                </div>
                <div className="font-bold text-white text-xs">Firmas Umbral (7/7)</div>
                <p className="text-[10px] text-gray-400 mt-1 font-sans">
                  Validación de cotización externa por consenso TEE sin revelar la consulta del usuario.
                </p>
              </div>

              <div className={`p-4 rounded-xl border transition-all ${
                scanStep === 3
                  ? 'bg-amber-500/15 border-amber-500/50 text-amber-300 ring-1 ring-amber-500/30'
                  : scanStep > 3
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-black/40 border-white/5 text-gray-400'
              }`}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] uppercase font-bold">Fase 3: Circuito Wasm</span>
                  {scanStep > 3 ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Binary className="w-3.5 h-3.5 text-amber-400" />}
                </div>
                <div className="font-bold text-white text-xs">{zkSchemeInput}</div>
                <p className="text-[10px] text-gray-400 mt-1 font-sans">
                  Prueba de solvencia y rango en memoria aislada local sin persistencia en disco.
                </p>
              </div>

              <div className={`p-4 rounded-xl border transition-all ${
                scanStep === 4
                  ? 'bg-amber-500/15 border-amber-500/50 text-amber-300 ring-1 ring-amber-500/30'
                  : scanStep > 4 || lastScanReport
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                  : 'bg-black/40 border-white/5 text-gray-400'
              }`}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[10px] uppercase font-bold">Fase 4: Poda Efímera</span>
                  {scanStep > 4 || lastScanReport ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <EyeOff className="w-3.5 h-3.5 text-amber-400" />}
                </div>
                <div className="font-bold text-white text-xs">Acumulador MMR</div>
                <p className="text-[10px] text-gray-400 mt-1 font-sans">
                  Autodestrucción inmediata de trazas; solo la raíz ZK se compromete en la época.
                </p>
              </div>
            </div>

            {/* Scan Report Payload View */}
            {lastScanReport && (
              <div className="bg-black/60 border border-emerald-500/30 rounded-xl p-5 space-y-4 font-mono text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-bold border border-emerald-500/30 text-[10px]">
                      ZK PROOF VALIDADA
                    </span>
                    <span className="text-white font-bold">{lastScanReport.commodityName} ({lastScanReport.symbol})</span>
                  </div>
                  <span className="text-[10px] text-gray-400">
                    Ejecutado en: {new Date(lastScanReport.timestamp).toLocaleTimeString()} ({lastScanReport.zkVerification.executionTimeMs}ms)
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 text-[11px]">
                  <div className="p-3 bg-white/5 rounded-lg space-y-1">
                    <span className="text-gray-400 block text-[10px]">PRECIO SPOT ATESTADO</span>
                    <span className="text-base font-extrabold text-white">
                      ${lastScanReport.spotPriceUSD} {lastScanReport.unit}
                    </span>
                    <span className="text-[10px] text-emerald-400 block">
                      Tolerancia: ±{lastScanReport.priceTolerancePct}% (${lastScanReport.toleranceBandUSD[0]} - ${lastScanReport.toleranceBandUSD[1]})
                    </span>
                  </div>

                  <div className="p-3 bg-white/5 rounded-lg space-y-1">
                    <span className="text-gray-400 block text-[10px]">DIRECCIÓN STEALTH ECDH</span>
                    <span className="text-amber-300 font-mono text-[10px] block truncate">
                      {lastScanReport.stealthExecution.stealthAddress}
                    </span>
                    <span className="text-[10px] text-gray-400 block">
                      Riesgo Fuga: <strong className="text-emerald-400">{lastScanReport.stealthExecution.intentLeakRisk}</strong>
                    </span>
                  </div>

                  <div className="p-3 bg-white/5 rounded-lg space-y-1">
                    <span className="text-gray-400 block text-[10px]">COMPROMISO DE PEDERSEN</span>
                    <span className="text-blue-300 font-mono text-[10px] block truncate">
                      {lastScanReport.zkVerification.pedersenCommitment}
                    </span>
                    <span className="text-[10px] text-gray-400 block">
                      Esquema: {lastScanReport.zkVerification.scheme}
                    </span>
                  </div>

                  <div className="p-3 bg-white/5 rounded-lg space-y-1">
                    <span className="text-gray-400 block text-[10px]">RAÍZ ACUMULADOR MMR</span>
                    <span className="text-purple-300 font-mono text-[10px] block truncate">
                      {lastScanReport.ephemeralStateLifecycle.mmrAccumulatorRoot}
                    </span>
                    <span className="text-[10px] text-emerald-400 block">
                      Poda: {lastScanReport.ephemeralStateLifecycle.status}
                    </span>
                  </div>
                </div>

                <div className="p-3 bg-black/80 border border-white/5 rounded-lg font-mono text-[10px] space-y-1 text-gray-400">
                  <div className="flex justify-between">
                    <span>Hash zk-SNARK:</span>
                    <span className="text-emerald-300 truncate max-w-sm">{lastScanReport.zkVerification.zkSnarkProofHash}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Atestación Veristrust:</span>
                    <span className="text-white">{lastScanReport.zkVerification.veristrustThresholdQuorum} (Firma Umbral Verificada)</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Persistencia de Intención en Red:</span>
                    <span className="text-emerald-400 font-bold">{lastScanReport.ephemeralStateLifecycle.retainedData}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 10: COINGECKO RWA MARKETS, TICKERS & ISSUERS */}
      {/* ========================================================================= */}
      {activeTab === 'rwa_coingecko_markets' && (
        <RwaMarketExplorerView />
      )}

      {showMintModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            className="bg-[#151619] border border-amber-500/30 rounded-2xl max-w-lg w-full p-6 space-y-5 shadow-2xl relative font-sans"
          >
            <div className="flex items-center justify-between border-b border-white/5 pb-4">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Building className="w-5 h-5 text-amber-400" /> Tokenizar Activo del Mundo Real (RWA)
              </h3>
              <button
                onClick={() => setShowMintModal(false)}
                className="text-gray-400 hover:text-white text-xs font-mono"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleMintRwa} className="space-y-4 text-xs font-mono">
              <div className="space-y-1">
                <label className="text-gray-400 uppercase">Nombre del Activo Físico / Industrial</label>
                <input
                  type="text"
                  required
                  placeholder="ej. Central Hidroeléctrica Cuántica 25MW"
                  value={newRwaForm.name}
                  onChange={(e) => setNewRwaForm({ ...newRwaForm, name: e.target.value })}
                  className="w-full bg-black border border-[#2A2B2F] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500/50 font-sans"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-gray-400 uppercase">Símbolo Token</label>
                  <input
                    type="text"
                    required
                    placeholder="rwaHYDRO"
                    value={newRwaForm.symbol}
                    onChange={(e) => setNewRwaForm({ ...newRwaForm, symbol: e.target.value })}
                    className="w-full bg-black border border-[#2A2B2F] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500/50"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-gray-400 uppercase">Categoría</label>
                  <select
                    value={newRwaForm.category}
                    onChange={(e) => setNewRwaForm({ ...newRwaForm, category: e.target.value })}
                    className="w-full bg-black border border-[#2A2B2F] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500/50"
                  >
                    <option value="INFRAESTRUCTURA_ENERGIA">Energía Renovable</option>
                    <option value="COMMODITIES_CRITICOS">Metales & Litio</option>
                    <option value="COMPUTO_CUANTICO">Nodos Cuánticos</option>
                    <option value="INMOBILIARIO_INDUSTRIAL">Data Centers</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-gray-400 uppercase">Valuación Total (USD)</label>
                  <input
                    type="number"
                    required
                    value={newRwaForm.totalValuation}
                    onChange={(e) => setNewRwaForm({ ...newRwaForm, totalValuation: Number(e.target.value) })}
                    className="w-full bg-black border border-[#2A2B2F] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500/50"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-gray-400 uppercase">Rendimiento Estimado (% APY)</label>
                  <input
                    type="number"
                    step={0.1}
                    required
                    value={newRwaForm.apyYield}
                    onChange={(e) => setNewRwaForm({ ...newRwaForm, apyYield: Number(e.target.value) })}
                    className="w-full bg-black border border-[#2A2B2F] rounded-lg px-3 py-2 text-emerald-400 font-bold focus:outline-none focus:border-amber-500/50"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-gray-400 uppercase">Ubicación Geográfica / Jurisdicción</label>
                <input
                  type="text"
                  placeholder="ej. Antioquia, Colombia & Zúrich"
                  value={newRwaForm.location}
                  onChange={(e) => setNewRwaForm({ ...newRwaForm, location: e.target.value })}
                  className="w-full bg-black border border-[#2A2B2F] rounded-lg px-3 py-2 text-white focus:outline-none focus:border-amber-500/50 font-sans"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowMintModal(false)}
                  className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 rounded-xl text-gray-300 font-bold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={mintingRwa}
                  className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold rounded-xl flex items-center justify-center gap-2"
                >
                  {mintingRwa ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Emitir Token RWA'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL: GLOSARIO COINMARKETCAP ACADEMY - MERCADO & PRECIO SPOT */}
      {/* ========================================================================= */}
      {showSpotGlossaryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#151619] border border-amber-500/30 rounded-2xl p-6 sm:p-8 max-w-2xl w-full space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto font-mono"
          >
            <div className="flex items-start justify-between border-b border-white/5 pb-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                    <BookOpen className="w-3 h-3" /> CoinMarketCap Academy
                  </span>
                  <span className="text-[10px] text-gray-500">Definición Cripto & Financiera</span>
                </div>
                <h3 className="text-lg font-bold text-white">Glosario: ¿Qué es Spot (Mercado y Precio Spot)?</h3>
                <p className="text-xs text-amber-300">
                  Referencia oficial: <a href="https://coinmarketcap.com/academy/glossary/spot" target="_blank" rel="noopener noreferrer" className="underline hover:text-amber-200">coinmarketcap.com/academy/glossary/spot</a>
                </p>
              </div>
              <button
                onClick={() => setShowSpotGlossaryModal(false)}
                className="p-1 rounded-lg hover:bg-white/5 text-gray-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs text-gray-300 leading-relaxed font-sans">
              <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl space-y-2">
                <h4 className="font-bold text-amber-400 font-mono uppercase text-xs">Definición Esencial</h4>
                <p>
                  En los mercados financieros y de criptomonedas, el término <strong className="text-white">"Spot"</strong> hace referencia a una transacción en la que un activo se intercambia con <strong className="text-emerald-400">entrega física o transferencia criptográfica inmediata</strong> (liquidación T+0 o instantánea).
                </p>
                <p className="text-gray-400 text-[11px]">
                  El <strong className="text-white">Precio Spot (Spot Price)</strong> es la cotización actual a la que un activo puede comprarse o venderse en este preciso instante en el libro de órdenes, determinado por la interacción libre entre oferta (Ask) y demanda (Bid).
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-white font-mono uppercase text-xs">Diferencias Críticas: Spot vs Futuros / Derivados</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 font-mono text-[11px]">
                  <div className="p-3 bg-black/40 border border-emerald-500/20 rounded-xl space-y-1">
                    <div className="font-bold text-emerald-400 uppercase">Mercado Spot</div>
                    <ul className="list-disc list-inside space-y-1 text-gray-300 font-sans text-xs">
                      <li>Liquidación en el acto (T+0).</li>
                      <li>Entrega y custodia directa al comprador.</li>
                      <li>Sin riesgo de margen ni llamadas de liquidación.</li>
                      <li>Propiedad legítima del token o barril físico.</li>
                    </ul>
                  </div>
                  <div className="p-3 bg-black/40 border border-purple-500/20 rounded-xl space-y-1">
                    <div className="font-bold text-purple-400 uppercase">Mercado de Futuros / Derivados</div>
                    <ul className="list-disc list-inside space-y-1 text-gray-300 font-sans text-xs">
                      <li>Liquidación aplazada a una fecha futura pactada.</li>
                      <li>Contratos sintéticos o exposición apalancada.</li>
                      <li>Riesgo continuo de liquidación por volatilidad.</li>
                      <li>No transfiere custodia real hasta el vencimiento.</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2">
                <h4 className="font-bold text-purple-300 font-mono uppercase text-xs">Curva de Base (Basis): Contango vs Backwardation</h4>
                <p className="text-xs">
                  El diferencial entre el precio Spot y el precio futuro se conoce como <strong className="text-white">Base (Basis Spread)</strong>:
                </p>
                <div className="space-y-1 text-xs">
                  <div>
                    <strong className="text-purple-300">Contango:</strong> Precio Futuro &gt; Precio Spot. Refleja costos de custodia, intereses o expectativa alcista moderada.
                  </div>
                  <div>
                    <strong className="text-amber-300">Backwardation:</strong> Precio Spot &gt; Precio Futuro. Indica fuerte escasez de oferta inmediata (común en hidrocarburos como Petróleo Brent o Gas Natural cuando los inventarios se agotan).
                  </div>
                </div>
              </div>

              <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl space-y-2">
                <h4 className="font-bold text-emerald-400 font-mono uppercase text-xs">Integración en LuminaOfSol & Oráculos Veristrust</h4>
                <p className="text-xs">
                  En nuestra arquitectura soberana, las órdenes Spot eliminan la exposición pública mediante el motor <strong className="text-white">Stealth-Mirror P2P</strong>:
                </p>
                <ul className="list-disc list-inside space-y-1 text-xs text-gray-300">
                  <li>Las liquidaciones Spot se dirigen a una <em>dirección efímera de un solo uso (ECDH)</em>.</li>
                  <li>El Motor de Gas v3.2 subvenciona la ejecución a tarifa plana de época ($0.0018).</li>
                  <li>Las atestaciones de precio spot provienen de oráculos ZK descentralizados con firmas umbral threshold (7/7 nodos).</li>
                </ul>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setShowSpotGlossaryModal(false)}
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-400 text-black font-bold rounded-xl text-xs transition-all"
              >
                Entendido
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
