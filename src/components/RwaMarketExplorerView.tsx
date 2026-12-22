import React, { useState, useEffect, useMemo } from 'react';
import {
  Building2,
  TrendingUp,
  TrendingDown,
  Search,
  RefreshCw,
  Landmark,
  BarChart3,
  ExternalLink,
  Briefcase,
  Plus,
  Trash2,
  ShieldCheck,
  CheckCircle2
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';

interface RwaMarketItem {
  id: string;
  symbol: string;
  name: string;
  asset_class: string;
  issuer_id: string;
  issuer_name: string;
  current_price_usd: number;
  market_cap_usd: number;
  volume_24h_usd: number;
  price_change_24h_pct: number;
  circulating_supply: number;
  apy_yield_pct: number;
  underlying_asset: string;
  chains: string[];
  contract_addresses: Record<string, string>;
  jurisdiction: string;
  description: string;
}

interface RwaTicker {
  id: string;
  rwa_id: string;
  exchange_name: string;
  venue_type: string;
  pair: string;
  last_price_usd: number;
  volume_24h_usd: number;
  bid_ask_spread_pct: number;
  trust_score: string;
}

interface RwaIssuer {
  id: string;
  name: string;
  category: string;
  jurisdiction: string;
  total_aum_usd: number;
  assets_count: number;
  regulatory_framework: string;
  website: string;
  summary: string;
}

interface ChartPoint {
  date: string;
  priceUsd: number;
  marketCapUsd: number;
  volume24hUsd: number;
}

interface PortfolioHolding {
  rwaId: string;
  symbol: string;
  name: string;
  assetClass: string;
  issuerName: string;
  quantity: number;
  unitPriceUsd: number;
  positionValueUsd: number;
  change24hPct: number;
  pnl24hUsd: number;
  apyYieldPct: number;
  estimatedAnnualYieldUsd: number;
  allocationPct: number;
  custodyLayer: string;
  daoSuccessionEnabled: boolean;
  updatedAt: string;
}

interface PortfolioSummary {
  totalValueUsd: number;
  total24hPnlUsd: number;
  weighted24hChangePct: number;
  estimatedAnnualYieldUsd: number;
  weightedAvgApyPct: number;
  assetsCount: number;
  daoProtectedValueUsd: number;
  daoProtectedCount: number;
}

interface LegacyInfrastructureInfo {
  project: string;
  privacyArchitecture: string;
  authLayer: string;
  ledgerReplication: string;
  roadmapStages: Array<{ step: string; title: string; status: string }>;
}

const CUSTODY_LAYERS = [
  'Patrimonio Autónomo SPV + DAO Sucesión',
  'Bóveda ZKP Acting as a Mirror',
  'Custodia Institucional Regulada (Securitize)',
  'Multi-Sig Soberano LuminaOfSol (WebAuthn)'
];

function formatCompactUsd(val: number): string {
  if (val >= 1e9) return `$${(val / 1e9).toFixed(2)}B`;
  if (val >= 1e6) return `$${(val / 1e6).toFixed(1)}M`;
  if (val >= 1e3) return `$${(val / 1e3).toFixed(1)}K`;
  return `$${val.toFixed(2)}`;
}

function formatFullUsd(val: number): string {
  return `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export const RwaMarketExplorerView: React.FC = () => {
  const [markets, setMarkets] = useState<RwaMarketItem[]>([]);
  const [issuers, setIssuers] = useState<RwaIssuer[]>([]);
  const [dataSource, setDataSource] = useState<string>('LUMINAX_SQLITE_ORACLE_CACHE');
  const [stats, setStats] = useState({ totalAssets: 0, totalMarketCapUsd: 0, totalVolume24hUsd: 0 });
  const [loading, setLoading] = useState<boolean>(true);

  // My RWA Portfolio state
  const [holdings, setHoldings] = useState<PortfolioHolding[]>([]);
  const [portfolioSummary, setPortfolioSummary] = useState<PortfolioSummary>({
    totalValueUsd: 0,
    total24hPnlUsd: 0,
    weighted24hChangePct: 0,
    estimatedAnnualYieldUsd: 0,
    weightedAvgApyPct: 0,
    assetsCount: 0,
    daoProtectedValueUsd: 0,
    daoProtectedCount: 0
  });
  const [legacyInfo, setLegacyInfo] = useState<LegacyInfrastructureInfo | null>(null);
  const [portfolioRwaId, setPortfolioRwaId] = useState<string>('ondo-us-dollar-yield');
  const [portfolioQty, setPortfolioQty] = useState<string>('5000');
  const [portfolioCustody, setPortfolioCustody] = useState<string>(CUSTODY_LAYERS[0]);
  const [savingPortfolio, setSavingPortfolio] = useState<boolean>(false);
  const [portfolioError, setPortfolioError] = useState<string | null>(null);

  const [assetClassFilter, setAssetClassFilter] = useState<string>('ALL');
  const [issuerFilter, setIssuerFilter] = useState<string>('ALL');
  const [searchTerm, setSearchTerm] = useState<string>('');

  // Selected RWA detail state (/rwas/{id}, /tickers, /market_chart)
  const [selectedRwaId, setSelectedRwaId] = useState<string>('blackrock-buidl');
  const [selectedDetail, setSelectedDetail] = useState<RwaMarketItem | null>(null);
  const [tickers, setTickers] = useState<RwaTicker[]>([]);
  const [chartSeries, setChartSeries] = useState<ChartPoint[]>([]);
  const [chartDays, setChartDays] = useState<number>(30);
  const [loadingDetail, setLoadingDetail] = useState<boolean>(false);

  // Selected Issuer detail (/rwas/issuers/{id})
  const [selectedIssuerDetail, setSelectedIssuerDetail] = useState<(RwaIssuer & { tokens?: RwaMarketItem[] }) | null>(null);

  const applyPortfolioPayload = (data: any) => {
    if (data.holdings) setHoldings(data.holdings);
    if (data.summary) setPortfolioSummary(data.summary);
    if (data.legacyInfrastructure) setLegacyInfo(data.legacyInfrastructure);
  };

  const loadMarketsAndIssuers = async () => {
    setLoading(true);
    try {
      const [mkRes, issRes, portRes] = await Promise.all([
        fetch('/api/rwa-oracle/rwas/markets'),
        fetch('/api/rwa-oracle/rwas/issuers/list'),
        fetch('/api/rwa-oracle/portfolio')
      ]);
      const mkJson = await mkRes.json();
      const issJson = await issRes.json();
      const portJson = await portRes.json();

      if (mkJson.success) {
        setMarkets(mkJson.markets || []);
        if (mkJson.stats) setStats(mkJson.stats);
        if (mkJson.dataSource) setDataSource(mkJson.dataSource);
        if (mkJson.markets?.length > 0 && !selectedRwaId) {
          setSelectedRwaId(mkJson.markets[0].id);
        }
      }
      if (issJson.success) {
        setIssuers(issJson.issuers || []);
      }
      if (portJson.success) {
        applyPortfolioPayload(portJson);
      }
    } catch (err) {
      console.error('Error loading RWA markets, issuers & portfolio:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadRwaDetail = async (rwaId: string, days: number) => {
    if (!rwaId) return;
    setLoadingDetail(true);
    try {
      const [detRes, tickRes, chartRes] = await Promise.all([
        fetch(`/api/rwa-oracle/rwas/${encodeURIComponent(rwaId)}`),
        fetch(`/api/rwa-oracle/rwas/${encodeURIComponent(rwaId)}/tickers`),
        fetch(`/api/rwa-oracle/rwas/${encodeURIComponent(rwaId)}/market_chart?days=${days}`)
      ]);
      const detJson = await detRes.json();
      const tickJson = await tickRes.json();
      const chartJson = await chartRes.json();

      if (detJson.success && detJson.rwa) {
        setSelectedDetail(detJson.rwa);
      }
      if (tickJson.success) {
        setTickers(tickJson.tickers || []);
      }
      if (chartJson.success) {
        setChartSeries(chartJson.series || []);
      }
    } catch (err) {
      console.error('Error loading RWA detail:', err);
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleSavePortfolioItem = async (
    rwaId: string,
    quantity: number,
    custodyLayer: string = portfolioCustody,
    daoSuccessionEnabled: boolean = true
  ) => {
    if (!rwaId || !Number.isFinite(quantity) || quantity <= 0) {
      setPortfolioError('Ingresa una cantidad válida mayor a 0.');
      return;
    }
    setSavingPortfolio(true);
    setPortfolioError(null);
    try {
      const res = await fetch('/api/rwa-oracle/portfolio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rwaId, quantity, custodyLayer, daoSuccessionEnabled })
      });
      const data = await res.json();
      if (data.success) {
        applyPortfolioPayload(data);
      } else {
        setPortfolioError(data.error || 'No se pudo actualizar el portafolio RWA.');
      }
    } catch {
      setPortfolioError('Error de red actualizando /api/rwa-oracle/portfolio.');
    } finally {
      setSavingPortfolio(false);
    }
  };

  const handleRemovePortfolioItem = async (rwaId: string) => {
    setSavingPortfolio(true);
    try {
      const res = await fetch(`/api/rwa-oracle/portfolio/${encodeURIComponent(rwaId)}`, {
        method: 'DELETE'
      });
      const data = await res.json();
      if (data.success) {
        applyPortfolioPayload(data);
      }
    } catch (err) {
      console.error('Error removing portfolio asset:', err);
    } finally {
      setSavingPortfolio(false);
    }
  };

  const handleQuickAddFromMarket = async (item: RwaMarketItem) => {
    const existing = holdings.find((h) => h.rwaId === item.id);
    const defaultIncrement =
      item.current_price_usd >= 1000 ? 1 : item.current_price_usd >= 100 ? 10 : 1000;
    const nextQty = existing ? Number((existing.quantity + defaultIncrement).toFixed(4)) : defaultIncrement;
    await handleSavePortfolioItem(
      item.id,
      nextQty,
      existing?.custodyLayer || CUSTODY_LAYERS[0],
      existing ? existing.daoSuccessionEnabled : true
    );
  };

  const handleSelectIssuer = async (issuerId: string) => {
    setIssuerFilter(issuerId);
    if (issuerId === 'ALL') {
      setSelectedIssuerDetail(null);
      return;
    }
    try {
      const res = await fetch(`/api/rwa-oracle/rwas/issuers/${encodeURIComponent(issuerId)}`);
      const data = await res.json();
      if (data.success && data.issuer) {
        setSelectedIssuerDetail(data.issuer);
      }
    } catch {
      setSelectedIssuerDetail(null);
    }
  };

  useEffect(() => {
    loadMarketsAndIssuers();
  }, []);

  useEffect(() => {
    if (selectedRwaId) {
      loadRwaDetail(selectedRwaId, chartDays);
    }
  }, [selectedRwaId, chartDays]);

  const assetClasses = useMemo(() => {
    const set = new Set(markets.map((m) => m.asset_class));
    return ['ALL', ...Array.from(set)];
  }, [markets]);

  const filteredMarkets = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return markets.filter((m) => {
      const matchClass = assetClassFilter === 'ALL' || m.asset_class === assetClassFilter;
      const matchIssuer = issuerFilter === 'ALL' || m.issuer_id === issuerFilter;
      const matchSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.symbol.toLowerCase().includes(q) ||
        m.issuer_name.toLowerCase().includes(q) ||
        m.underlying_asset.toLowerCase().includes(q);
      return matchClass && matchIssuer && matchSearch;
    });
  }, [markets, assetClassFilter, issuerFilter, searchTerm]);

  const holdingIds = useMemo(() => new Set(holdings.map((h) => h.rwaId)), [holdings]);
  const portfolioUp = portfolioSummary.total24hPnlUsd >= 0;

  return (
    <div className="space-y-6 text-slate-100">
      {/* Header & Aggregated RWA Market Metrics */}
      <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs text-cyan-400 font-mono">
            <span>CoinGecko RWA Spec</span>
            <span aria-hidden="true">·</span>
            <span>{dataSource === 'COINGECKO_LIVE_API' ? 'CoinGecko Pro Live' : 'Oracle SQLite Cache'}</span>
            <span aria-hidden="true">·</span>
            <span>LuminaOfSol Legacy Infrastructure</span>
          </div>
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <Landmark className="w-5 h-5 text-cyan-400 shrink-0" />
            <span>Explorador Global de Activos Reales Tokenizados (RWA) &amp; Emisores</span>
          </h2>
          <p className="text-xs text-gray-400 max-w-3xl leading-relaxed">
            Datos agregados on-chain para bonos del Tesoro, materias primas, acciones tokenizadas y activos soberanos LuminaOfSol con valoración en tiempo real para tu portafolio RWA.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 border-t lg:border-t-0 lg:border-l border-white/10 pt-3 lg:pt-0 lg:pl-6 shrink-0">
          <div className="grid grid-cols-3 gap-5 font-mono tabular-nums text-xs">
            <div>
              <span className="text-[11px] text-gray-400 block font-sans">Activos RWA</span>
              <span className="text-lg font-bold text-white">{stats.totalAssets}</span>
            </div>
            <div>
              <span className="text-[11px] text-gray-400 block font-sans">Market Cap Total</span>
              <span className="text-lg font-bold text-emerald-400">{formatCompactUsd(stats.totalMarketCapUsd)}</span>
            </div>
            <div>
              <span className="text-[11px] text-gray-400 block font-sans">Volumen 24h</span>
              <span className="text-lg font-bold text-cyan-400">{formatCompactUsd(stats.totalVolume24hUsd)}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={loadMarketsAndIssuers}
            disabled={loading}
            className="px-3 py-2 bg-white/10 hover:bg-white/15 text-white rounded-xl text-xs font-medium flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Actualizar Feed</span>
          </button>
        </div>
      </div>

      {/* =================================================================== */}
      {/* MY RWA PORTFOLIO SECTION (AGGREGATED USER-SELECTED TOKENIZED ASSETS) */}
      {/* =================================================================== */}
      <div className="bg-[#0E1118] border border-cyan-500/25 rounded-2xl p-5 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
          <div className="space-y-1">
            <div className="text-xs font-mono text-cyan-400 flex flex-wrap items-center gap-2">
              <span>My RWA Portfolio</span>
              <span aria-hidden="true">·</span>
              <span>Valoración en Vivo /rwas/markets</span>
              <span aria-hidden="true">·</span>
              <span>Acting as a Mirror (Zero-Intent Custody)</span>
            </div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-cyan-400 shrink-0" />
              <span>Mi Portafolio RWA — Resumen Patrimonial Consolidado</span>
            </h3>
          </div>

          {/* Add / Update Asset Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSavePortfolioItem(portfolioRwaId, Number(portfolioQty), portfolioCustody, true);
            }}
            className="flex flex-wrap items-center gap-2 text-xs"
          >
            <select
              value={portfolioRwaId}
              onChange={(e) => setPortfolioRwaId(e.target.value)}
              aria-label="Seleccionar activo RWA para portafolio"
              className="bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-slate-100 focus:outline-none focus:border-cyan-500/50"
            >
              {markets.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.symbol} · {m.name} (${m.current_price_usd.toLocaleString()})
                </option>
              ))}
            </select>
            <input
              type="number"
              step="any"
              min="0.0001"
              value={portfolioQty}
              onChange={(e) => setPortfolioQty(e.target.value)}
              placeholder="Cantidad"
              aria-label="Cantidad de tokens RWA"
              className="w-28 bg-black/60 border border-white/10 rounded-xl px-3 py-2 font-mono tabular-nums text-white focus:outline-none focus:border-cyan-500/50"
            />
            <select
              value={portfolioCustody}
              onChange={(e) => setPortfolioCustody(e.target.value)}
              aria-label="Capa de custodia Legacy"
              className="bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-slate-200 focus:outline-none focus:border-cyan-500/50 max-w-[230px]"
            >
              {CUSTODY_LAYERS.map((layer) => (
                <option key={layer} value={layer}>
                  {layer}
                </option>
              ))}
            </select>
            <button
              type="submit"
              disabled={savingPortfolio || markets.length === 0}
              className="px-3.5 py-2 bg-cyan-600 hover:bg-cyan-500 text-black font-bold rounded-xl flex items-center gap-1.5 whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Agregar / Actualizar</span>
            </button>
          </form>
        </div>

        {portfolioError && (
          <div className="p-3 bg-rose-500/10 border border-rose-500/30 rounded-xl text-xs text-rose-300">
            {portfolioError}
          </div>
        )}

        {/* Total Value Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pb-4 border-b border-white/10 font-mono tabular-nums">
          <div className="p-3.5 bg-black/40 border border-white/10 rounded-xl space-y-1">
            <span className="text-[11px] text-gray-400 font-sans block">Valor Total del Portafolio</span>
            <div className="text-xl font-bold text-white">{formatFullUsd(portfolioSummary.totalValueUsd)}</div>
            <div className="text-[11px] text-gray-400 font-sans">
              {portfolioSummary.assetsCount} posiciones RWA activas
            </div>
          </div>

          <div className="p-3.5 bg-black/40 border border-white/10 rounded-xl space-y-1">
            <span className="text-[11px] text-gray-400 font-sans block">Rendimiento Anual Estimado</span>
            <div className="text-xl font-bold text-emerald-400">
              +{formatFullUsd(portfolioSummary.estimatedAnnualYieldUsd)}
            </div>
            <div className="text-[11px] text-emerald-300">
              {portfolioSummary.weightedAvgApyPct.toFixed(2)}% APY ponderado
            </div>
          </div>

          <div className="p-3.5 bg-black/40 border border-white/10 rounded-xl space-y-1">
            <span className="text-[11px] text-gray-400 font-sans block">Variación Mercado 24h</span>
            <div className={`text-xl font-bold flex items-center gap-1.5 ${portfolioUp ? 'text-emerald-400' : 'text-rose-400'}`}>
              {portfolioUp ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
              <span>
                {portfolioUp ? '+' : ''}
                {formatFullUsd(portfolioSummary.total24hPnlUsd)}
              </span>
            </div>
            <div className={`text-[11px] ${portfolioUp ? 'text-emerald-300' : 'text-rose-300'}`}>
              {portfolioUp ? '+' : ''}
              {portfolioSummary.weighted24hChangePct.toFixed(2)}% en las últimas 24h
            </div>
          </div>

          <div className="p-3.5 bg-black/40 border border-white/10 rounded-xl space-y-1">
            <span className="text-[11px] text-gray-400 font-sans block">Protección DAO &amp; Legacy</span>
            <div className="text-xl font-bold text-cyan-400">{formatFullUsd(portfolioSummary.daoProtectedValueUsd)}</div>
            <div className="text-[11px] text-gray-300 flex items-center gap-1 font-sans">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <span>{portfolioSummary.daoProtectedCount} de {portfolioSummary.assetsCount} en sucesión DAO</span>
            </div>
          </div>
        </div>

        {/* Portfolio Holdings Table */}
        {holdings.length === 0 ? (
          <div className="py-6 text-center text-xs text-gray-400 space-y-2">
            <p>Tu portafolio RWA está vacío. Agrega cualquier activo desde el selector superior o desde la tabla de mercados.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[11px] text-gray-400 font-semibold">
                  <th className="py-2 pr-3">Activo Tokenizado</th>
                  <th className="py-2 px-3">Capa de Custodia / Legacy</th>
                  <th className="py-2 px-3 text-right whitespace-nowrap">Cantidad</th>
                  <th className="py-2 px-3 text-right whitespace-nowrap">Precio Spot</th>
                  <th className="py-2 px-3 text-right whitespace-nowrap">Valor Total</th>
                  <th className="py-2 px-3 text-right whitespace-nowrap">Asignación</th>
                  <th className="py-2 px-3 text-right whitespace-nowrap">Yield Anual</th>
                  <th className="py-2 pl-3 text-right whitespace-nowrap">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {holdings.map((h) => (
                  <tr
                    key={h.rwaId}
                    onClick={() => setSelectedRwaId(h.rwaId)}
                    className="hover:bg-white/[0.03] cursor-pointer transition-colors"
                  >
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-white">
                        {h.symbol} <span className="font-normal text-gray-300">· {h.name}</span>
                      </div>
                      <div className="text-[11px] text-gray-400 mt-0.5">
                        {h.issuerName} · {h.assetClass}
                      </div>
                    </td>
                    <td className="py-3 px-3 text-[11px] text-cyan-200 max-w-[210px] truncate" title={h.custodyLayer}>
                      {h.custodyLayer}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => {
                            const step = h.unitPriceUsd >= 1000 ? 0.5 : h.unitPriceUsd >= 100 ? 1 : 100;
                            const next = Math.max(0.1, Number((h.quantity - step).toFixed(4)));
                            handleSavePortfolioItem(h.rwaId, next, h.custodyLayer, h.daoSuccessionEnabled);
                          }}
                          className="w-6 h-6 rounded bg-white/5 hover:bg-white/15 text-gray-300 cursor-pointer"
                          aria-label={`Reducir cantidad de ${h.symbol}`}
                        >
                          -
                        </button>
                        <span className="min-w-[54px] text-center text-white">
                          {h.quantity.toLocaleString('en-US', { maximumFractionDigits: 4 })}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            const step = h.unitPriceUsd >= 1000 ? 0.5 : h.unitPriceUsd >= 100 ? 1 : 100;
                            const next = Number((h.quantity + step).toFixed(4));
                            handleSavePortfolioItem(h.rwaId, next, h.custodyLayer, h.daoSuccessionEnabled);
                          }}
                          className="w-6 h-6 rounded bg-white/5 hover:bg-white/15 text-gray-300 cursor-pointer"
                          aria-label={`Aumentar cantidad de ${h.symbol}`}
                        >
                          +
                        </button>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-gray-300 whitespace-nowrap">
                      ${h.unitPriceUsd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 3 })}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums font-bold text-white whitespace-nowrap">
                      {formatFullUsd(h.positionValueUsd)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-cyan-300 whitespace-nowrap">
                      {h.allocationPct.toFixed(1)}%
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums text-emerald-400 whitespace-nowrap">
                      {h.estimatedAnnualYieldUsd > 0 ? `+${formatFullUsd(h.estimatedAnnualYieldUsd)}` : 'Spot 1:1'}
                    </td>
                    <td className="py-3 pl-3 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        onClick={() => handleRemovePortfolioItem(h.rwaId)}
                        className="p-1.5 rounded-lg text-gray-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                        aria-label={`Eliminar ${h.symbol} del portafolio`}
                        title="Quitar del portafolio"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Main Split: Market List (7 cols) & Selected RWA Chart + Tickers (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: RWA Markets Directory (/rwas/markets) */}
        <div className="lg:col-span-7 bg-[#0E1118] border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <h3 className="text-sm font-bold text-white">Mercados RWA Tokenizados</h3>
              <p className="text-xs text-gray-400 mt-0.5">
                Selecciona cualquier activo para ver su histórico `/market_chart` o agrégalo directo a tu portafolio.
              </p>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar ticker o emisor..."
                className="bg-black/60 border border-white/10 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 w-52"
              />
            </div>
          </div>

          {/* Asset Class Filter Buttons */}
          <div className="flex flex-wrap items-center gap-1.5">
            {assetClasses.map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => setAssetClassFilter(cls)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                  assetClassFilter === cls
                    ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-500/40'
                    : 'bg-black/40 text-gray-400 border border-white/10 hover:text-white'
                }`}
              >
                {cls === 'ALL' ? 'Todos los Activos' : cls}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="space-y-2 py-4">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="h-12 bg-white/[0.04] rounded-xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/10 text-[11px] text-gray-400 font-semibold">
                    <th className="py-2.5 pr-3">Activo / Emisor</th>
                    <th className="py-2.5 px-2 text-right whitespace-nowrap">Precio USD</th>
                    <th className="py-2.5 px-2 text-right whitespace-nowrap">24h</th>
                    <th className="py-2.5 px-2 text-right whitespace-nowrap">Market Cap</th>
                    <th className="py-2.5 pl-2 text-right whitespace-nowrap">Portafolio</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredMarkets.map((item) => {
                    const isSelected = selectedRwaId === item.id;
                    const isUp = item.price_change_24h_pct >= 0;
                    const inPortfolio = holdingIds.has(item.id);
                    return (
                      <tr
                        key={item.id}
                        onClick={() => setSelectedRwaId(item.id)}
                        className={`cursor-pointer transition-colors ${
                          isSelected ? 'bg-cyan-500/10' : 'hover:bg-white/[0.03]'
                        }`}
                      >
                        <td className="py-3 pr-3">
                          <div className="font-semibold text-white">
                            {item.symbol} <span className="font-normal text-gray-300">· {item.name}</span>
                          </div>
                          <div className="text-[11px] text-gray-400 mt-0.5">
                            {item.issuer_name} · {item.apy_yield_pct > 0 ? `${item.apy_yield_pct}% APY` : 'Spot 1:1'}
                          </div>
                        </td>
                        <td className="py-3 px-2 text-right font-mono tabular-nums text-white whitespace-nowrap">
                          ${item.current_price_usd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 3 })}
                        </td>
                        <td className="py-3 px-2 text-right font-mono tabular-nums whitespace-nowrap">
                          <span className={`inline-flex items-center gap-0.5 ${isUp ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {isUp ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                            <span>{isUp ? '+' : ''}{item.price_change_24h_pct.toFixed(2)}%</span>
                          </span>
                        </td>
                        <td className="py-3 px-2 text-right font-mono tabular-nums text-slate-200 whitespace-nowrap">
                          {formatCompactUsd(item.market_cap_usd)}
                        </td>
                        <td className="py-3 pl-2 text-right whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => handleQuickAddFromMarket(item)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-medium inline-flex items-center gap-1 transition-colors cursor-pointer ${
                              inPortfolio
                                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25'
                                : 'bg-white/10 text-white hover:bg-cyan-600 hover:text-black'
                            }`}
                          >
                            {inPortfolio ? <CheckCircle2 className="w-3 h-3" /> : <Plus className="w-3 h-3" />}
                            <span>{inPortfolio ? '+ Sumar' : 'Agregar'}</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right: Detailed Inspector + Market Chart + Exchange Tickers (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-5 space-y-4">
            {loadingDetail || !selectedDetail ? (
              <div className="space-y-3 py-6">
                <div className="h-6 w-2/3 bg-white/[0.05] rounded animate-pulse" />
                <div className="h-44 bg-white/[0.04] rounded-xl animate-pulse" />
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-3">
                  <div>
                    <div className="text-[11px] font-mono text-gray-400">
                      {selectedDetail.symbol} · {selectedDetail.issuer_name} · {selectedDetail.jurisdiction}
                    </div>
                    <h3 className="text-sm font-bold text-white mt-0.5">{selectedDetail.name}</h3>
                    <p className="text-[11px] text-gray-400 mt-1 leading-relaxed">{selectedDetail.description}</p>
                  </div>
                  <div className="text-right font-mono tabular-nums shrink-0">
                    <div className="text-base font-bold text-white">
                      ${selectedDetail.current_price_usd.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 3 })}
                    </div>
                    <div className="text-[11px] text-cyan-400">
                      Vol 24h: {formatCompactUsd(selectedDetail.volume_24h_usd)}
                    </div>
                  </div>
                </div>

                {/* Market Chart Controls + Recharts AreaChart */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white flex items-center gap-1.5">
                      <BarChart3 className="w-4 h-4 text-cyan-400" />
                      <span>Serie Histórica (`/market_chart`)</span>
                    </span>
                    <div className="flex items-center gap-1 bg-black/50 p-0.5 rounded-lg border border-white/10">
                      {[7, 30, 90].map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setChartDays(d)}
                          className={`px-2 py-1 rounded text-[11px] font-mono tabular-nums cursor-pointer ${
                            chartDays === d ? 'bg-cyan-500/20 text-cyan-200' : 'text-gray-400 hover:text-white'
                          }`}
                        >
                          {d}D
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="h-48 w-full pt-1">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartSeries} margin={{ top: 5, right: 5, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="rwaPriceGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.35} />
                            <stop offset="95%" stopColor="#22d3ee" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                        <XAxis
                          dataKey="date"
                          tick={{ fill: '#94a3b8', fontSize: 10 }}
                          tickFormatter={(v) => String(v).slice(5)}
                          minTickGap={20}
                        />
                        <YAxis
                          domain={['auto', 'auto']}
                          tick={{ fill: '#94a3b8', fontSize: 10 }}
                          width={54}
                          tickFormatter={(v) => `$${Number(v) >= 100 ? Math.round(v) : Number(v).toFixed(2)}`}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#0B0D12',
                            border: '1px solid rgba(255,255,255,0.12)',
                            borderRadius: '10px',
                            fontSize: '11px'
                          }}
                          formatter={(val: any) => [`$${Number(val).toLocaleString()}`, 'Precio']}
                        />
                        <Area
                          type="monotone"
                          dataKey="priceUsd"
                          stroke="#22d3ee"
                          strokeWidth={2}
                          fillOpacity={1}
                          fill="url(#rwaPriceGrad)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Metadata: Subyacente & Redes */}
                <div className="grid grid-cols-1 gap-2 border-t border-white/10 pt-3 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="text-gray-400">Activo Subyacente:</span>
                    <span className="text-slate-100 text-right">{selectedDetail.underlying_asset}</span>
                  </div>
                  <div className="flex justify-between gap-2">
                    <span className="text-gray-400">Redes Soportadas:</span>
                    <span className="font-mono text-cyan-200 text-right">
                      {(selectedDetail.chains || []).join(' · ')}
                    </span>
                  </div>
                </div>

                {/* Exchange Tickers (/rwas/{id}/tickers) */}
                <div className="space-y-2 border-t border-white/10 pt-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-white">Liquidez CEX &amp; DEX (`/tickers`)</span>
                    <span className="font-mono tabular-nums text-[11px] text-gray-400">{tickers.length} mercados</span>
                  </div>
                  <div className="divide-y divide-white/10 border border-white/10 rounded-xl bg-black/30 text-xs">
                    {tickers.map((t) => (
                      <div key={t.id} className="px-3 py-2 flex items-center justify-between gap-2">
                        <div>
                          <div className="font-semibold text-slate-100">
                            {t.exchange_name} <span className="text-gray-400 font-normal">· {t.venue_type}</span>
                          </div>
                          <div className="font-mono text-[11px] text-gray-400">{t.pair} · Spread {t.bid_ask_spread_pct}%</div>
                        </div>
                        <div className="text-right font-mono tabular-nums">
                          <div className="text-white">${t.last_price_usd.toLocaleString()}</div>
                          <div className="text-[11px] text-cyan-300">{formatCompactUsd(t.volume_24h_usd)}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Issuers Directory (/rwas/issuers/list & /rwas/issuers/{id}) */}
      <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Building2 className="w-4 h-4 text-cyan-400" />
              <span>Emisores Institucionales RWA (`/rwas/issuers/list`)</span>
            </h3>
            <p className="text-xs text-gray-400 mt-0.5">
              Haz clic en un emisor para filtrar sus tokens en el explorador y revisar su marco regulatorio.
            </p>
          </div>
          {issuerFilter !== 'ALL' && (
            <button
              type="button"
              onClick={() => handleSelectIssuer('ALL')}
              className="px-3 py-1.5 bg-white/10 hover:bg-white/15 text-white rounded-lg text-xs font-medium whitespace-nowrap cursor-pointer"
            >
              Mostrar Todos los Emisores
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {issuers.map((iss) => {
            const isSelected = issuerFilter === iss.id;
            return (
              <button
                key={iss.id}
                type="button"
                onClick={() => handleSelectIssuer(iss.id)}
                className={`p-4 rounded-xl border text-left transition-colors space-y-2 cursor-pointer ${
                  isSelected
                    ? 'bg-cyan-500/10 border-cyan-500/45'
                    : 'bg-black/35 border-white/10 hover:border-white/25'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-white">{iss.name}</div>
                    <div className="text-[11px] text-gray-400">{iss.category} · {iss.jurisdiction}</div>
                  </div>
                  <span className="font-mono tabular-nums text-xs font-bold text-emerald-400 shrink-0">
                    {formatCompactUsd(iss.total_aum_usd)}
                  </span>
                </div>
                <p className="text-[11px] text-gray-300 leading-relaxed">{iss.summary}</p>
                <div className="text-[11px] font-mono text-cyan-300 pt-1 border-t border-white/10 flex items-center justify-between gap-2">
                  <span className="truncate">{iss.regulatory_framework}</span>
                  <span className="shrink-0 tabular-nums">{iss.assets_count} RWA</span>
                </div>
              </button>
            );
          })}
        </div>

        {selectedIssuerDetail && (
          <div className="p-4 bg-black/45 border border-cyan-500/30 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="font-bold text-white flex items-center gap-2">
                <span>Emisor Filtrado: {selectedIssuerDetail.name}</span>
                <a
                  href={selectedIssuerDetail.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200 font-normal"
                >
                  <span>Sitio Oficial</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
              <div className="text-gray-300">
                Marco Regulatorio: {selectedIssuerDetail.regulatory_framework} · AUM Total: {formatCompactUsd(selectedIssuerDetail.total_aum_usd)}
              </div>
            </div>
            <div className="font-mono tabular-nums text-cyan-300 shrink-0">
              {selectedIssuerDetail.tokens?.length || 0} activos listados arriba
            </div>
          </div>
        )}
      </div>

      {/* LuminaOfSol Legacy Infrastructure Continuity & Governance Roadmap */}
      {legacyInfo && (
        <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <div className="text-xs font-mono text-cyan-400">
                {legacyInfo.privacyArchitecture} · {legacyInfo.authLayer} · {legacyInfo.ledgerReplication}
              </div>
              <h3 className="text-sm font-bold text-white mt-0.5">
                {legacyInfo.project} — Gobernanza DAO &amp; Continuidad Institucional RWA
              </h3>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
            {legacyInfo.roadmapStages.map((st) => (
              <div key={st.step} className="p-3 bg-black/35 border border-white/10 rounded-xl space-y-1.5">
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span className="text-cyan-400 font-bold">Fase {st.step}</span>
                  <span className="text-emerald-400">{st.status}</span>
                </div>
                <div className="text-slate-100 font-medium leading-snug">{st.title}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
