import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Shield, 
  Lock, 
  EyeOff, 
  Cpu, 
  Database, 
  Network,
  BarChart3,
  ArrowUpRight,
  ArrowDownRight,
  Filter,
  RefreshCw,
  Layers,
  History,
  Coins,
  ArrowLeftRight,
  Flame,
  PieChart,
  ExternalLink,
  AlertTriangle,
  Gauge,
  DollarSign,
  CheckCircle2,
  Sparkles,
  BarChart2
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid,
  BarChart,
  Bar,
  Cell,
  PieChart as RechartsPie,
  Pie
} from 'recharts';

// --- Types ---
interface Order {
  id: string;
  price: number;
  amount: number;
  side: 'buy' | 'sell';
  timestamp: number;
}

interface Trade {
  id: string;
  price: number;
  amount: number;
  side: 'buy' | 'sell';
  timestamp: number;
}

// --- Mock Data Generators ---
const generateOrderBook = (basePrice: number) => {
  const asks: Order[] = Array.from({ length: 8 }, (_, i) => ({
    id: `ask-${i}`,
    price: basePrice + (i + 1) * 0.5 + Math.random() * 0.2,
    amount: Math.random() * 2 + 0.1,
    side: 'sell' as const,
    timestamp: Date.now(),
  })).sort((a, b) => b.price - a.price);

  const bids: Order[] = Array.from({ length: 8 }, (_, i) => ({
    id: `bid-${i}`,
    price: basePrice - (i + 1) * 0.5 - Math.random() * 0.2,
    amount: Math.random() * 2 + 0.1,
    side: 'buy' as const,
    timestamp: Date.now(),
  })).sort((a, b) => b.price - a.price);

  return { asks, bids };
};

const generatePriceData = () => Array.from({ length: 30 }, (_, i) => ({
  time: `${i}:00`,
  price: 65000 + Math.random() * 1000 - 500,
}));

export const ExchangeEngine: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'exchange' | 'cmc_macro' | 'mirror' | 'filter' | 'audit'>('exchange');
  const [macroSubTab, setMacroSubTab] = useState<'liquidations' | 'spot_market'>('liquidations');
  const [liqTimeframe, setLiqTimeframe] = useState<'1h' | '4h' | '12h' | '24h'>('24h');
  const [price, setPrice] = useState(65432.10);
  const [priceData, setPriceData] = useState(generatePriceData());
  const [orderBook, setOrderBook] = useState(generateOrderBook(65432.10));
  const [recentTrades, setRecentTrades] = useState<Trade[]>([]);
  const [isFilterActive, setIsFilterActive] = useState(true);
  const [frequency, setFrequency] = useState(50); // ms
  const [engineStatus, setEngineStatus] = useState<'ACTIVE' | 'MAINTENANCE' | 'SYNCING'>('ACTIVE');

  // Simulated Price Feed
  useEffect(() => {
    const interval = setInterval(() => {
      setPrice(prev => {
        const change = (Math.random() - 0.5) * 10;
        const newPrice = prev + change;
        
        // Update price history
        setPriceData(p => [...p.slice(1), { time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), price: newPrice }]);
        
        // Randomly add a trade
        if (Math.random() > 0.7) {
          const trade: Trade = {
            id: Math.random().toString(36).substr(2, 9),
            price: newPrice,
            amount: Math.random() * 0.5,
            side: Math.random() > 0.5 ? 'buy' : 'sell',
            timestamp: Date.now(),
          };
          setRecentTrades(prevTrades => [trade, ...prevTrades.slice(0, 9)]);
        }

        // Update order book slightly
        setOrderBook(generateOrderBook(newPrice));

        return newPrice;
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6 text-left max-w-7xl mx-auto px-4 py-8 bg-[#07080A] min-h-screen text-gray-300 font-sans">
      
      {/* Engine Status Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-white/5">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="p-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg">
              <Zap className="w-6 h-6 text-emerald-400" />
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tighter uppercase">Luminaofsol Exchange</h1>
          </div>
          <p className="text-gray-500 text-sm font-medium">Matching Engine de Alta Latencia • Quantum Ledger Verified</p>
        </div>

        <div className="flex flex-wrap gap-4">
          <div className="flex flex-col items-end">
            <span className="text-[10px] text-gray-500 uppercase font-bold tracking-widest">Global Index</span>
            <div className="flex items-center gap-2">
              <span className="text-2xl font-mono text-white font-bold">${price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              <div className="flex items-center text-emerald-400 text-xs font-bold">
                <TrendingUp className="w-3 h-3 mr-1" />
                +2.45%
              </div>
            </div>
          </div>
          <div className="h-10 w-px bg-white/10 hidden md:block" />
          <div className="flex items-center gap-3 px-4 py-2 bg-emerald-500/5 border border-emerald-500/10 rounded-xl">
            <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-widest">Engine: {engineStatus}</span>
          </div>
        </div>
      </div>

      {/* Main Trading Interface */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        
        {/* Left Column: Navigation & Stats */}
        <div className="xl:col-span-3 space-y-4">
          <div className="bg-[#0D0E12] border border-white/5 rounded-2xl p-2 flex flex-col gap-1 shadow-2xl">
            {[
              { id: 'exchange', label: 'Trade Terminal', icon: BarChart3 },
              { id: 'cmc_macro', label: 'CMC Macro Charts', icon: Flame, badge: 'NEW' },
              { id: 'mirror', label: 'Mirror Portfolio', icon: EyeOff },
              { id: 'filter', label: 'Freq. Filter', icon: Filter },
              { id: 'audit', label: 'Ethics Audit', icon: Shield },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center justify-between px-4 py-3.5 rounded-xl text-sm font-bold transition-all ${
                  activeTab === tab.id 
                    ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/20' 
                    : 'text-gray-500 hover:text-gray-300 hover:bg-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <tab.icon className="w-4 h-4" />
                  {tab.label}
                </div>
                {tab.badge && (
                  <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-amber-400/20 text-amber-300 font-bold border border-amber-400/30">
                    {tab.badge}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Quick Engine Stats */}
          <div className="bg-[#0D0E12] border border-white/5 rounded-2xl p-6 space-y-6">
            <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">Matching Performance</h3>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-[11px] font-bold mb-1.5">
                  <span className="text-gray-500">Latency</span>
                  <span className="text-emerald-400">0.12ms</span>
                </div>
                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                  <div className="w-[85%] h-full bg-emerald-500" />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[11px] font-bold mb-1.5">
                  <span className="text-gray-500">Throughput</span>
                  <span className="text-blue-400">1.2M req/s</span>
                </div>
                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                  <div className="w-[92%] h-full bg-blue-500" />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[11px] font-bold mb-1.5">
                  <span className="text-gray-500">Order Reliability</span>
                  <span className="text-white">99.999%</span>
                </div>
                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                  <div className="w-[99%] h-full bg-white/20" />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Center/Right Content */}
        <div className="xl:col-span-9 space-y-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {activeTab === 'exchange' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* Chart Section */}
                  <div className="lg:col-span-8 bg-[#0D0E12] border border-white/5 rounded-2xl p-6 shadow-2xl relative overflow-hidden">
                    <div className="flex justify-between items-center mb-8">
                      <div>
                        <h2 className="text-xl font-bold text-white tracking-tight">Market Analytics</h2>
                        <p className="text-gray-500 text-xs">Real-time aggregate data feed via Polygon.io</p>
                      </div>
                      <div className="flex gap-2">
                        {['1M', '5M', '15M', '1H', '1D'].map(t => (
                          <button key={t} className={`px-3 py-1 rounded-lg text-[10px] font-bold ${t === '15M' ? 'bg-white/10 text-white' : 'text-gray-500 hover:text-gray-300'}`}>
                            {t}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="h-[350px] w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={priceData}>
                          <defs>
                            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                              <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                          <XAxis dataKey="time" hide />
                          <YAxis domain={['auto', 'auto']} hide />
                          <Tooltip 
                            contentStyle={{ backgroundColor: '#07080A', border: '1px solid #ffffff10', borderRadius: '12px', fontSize: '10px' }}
                            itemStyle={{ color: '#10b981' }}
                          />
                          <Area 
                            type="monotone" 
                            dataKey="price" 
                            stroke="#10b981" 
                            fillOpacity={1} 
                            fill="url(#colorPrice)" 
                            strokeWidth={2}
                            animationDuration={300}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="grid grid-cols-4 gap-4 mt-8 pt-6 border-t border-white/5">
                      <div className="flex flex-col">
                        <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">24h High</span>
                        <span className="text-sm font-mono text-white font-bold">$67,230.12</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">24h Low</span>
                        <span className="text-sm font-mono text-white font-bold">$63,890.45</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">24h Vol</span>
                        <span className="text-sm font-mono text-emerald-400 font-bold">12.8M SOL</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Open Interest</span>
                        <span className="text-sm font-mono text-blue-400 font-bold">45.2K</span>
                      </div>
                    </div>
                  </div>

                  {/* Order Book Section */}
                  <div className="lg:col-span-4 bg-[#0D0E12] border border-white/5 rounded-2xl p-6 shadow-2xl flex flex-col">
                    <h2 className="text-lg font-bold text-white tracking-tight mb-6 flex items-center gap-2">
                      <History className="w-4 h-4 text-emerald-400" />
                      Order Book
                    </h2>
                    
                    <div className="flex-1 space-y-4">
                      {/* Asks (Sell) */}
                      <div className="space-y-1">
                        {orderBook.asks.slice(0, 6).map((order) => (
                          <div key={order.id} className="relative flex justify-between items-center py-1 px-2 text-[11px] font-mono group hover:bg-white/5 rounded transition-colors overflow-hidden">
                            <div 
                              className="absolute right-0 top-0 bottom-0 bg-rose-500/5 transition-all duration-500" 
                              style={{ width: `${(order.amount / 2) * 100}%` }} 
                            />
                            <span className="text-rose-400 font-bold relative z-10">{order.price.toFixed(2)}</span>
                            <span className="text-gray-400 relative z-10">{order.amount.toFixed(4)}</span>
                          </div>
                        ))}
                      </div>

                      {/* Spread */}
                      <div className="py-3 border-y border-white/5 text-center">
                        <span className="text-white font-bold text-sm tracking-widest font-mono">
                          {price.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </span>
                      </div>

                      {/* Bids (Buy) */}
                      <div className="space-y-1">
                        {orderBook.bids.slice(0, 6).map((order) => (
                          <div key={order.id} className="relative flex justify-between items-center py-1 px-2 text-[11px] font-mono group hover:bg-white/5 rounded transition-colors overflow-hidden">
                            <div 
                              className="absolute left-0 top-0 bottom-0 bg-emerald-500/5 transition-all duration-500" 
                              style={{ width: `${(order.amount / 2) * 100}%` }} 
                            />
                            <span className="text-emerald-400 font-bold relative z-10">{order.price.toFixed(2)}</span>
                            <span className="text-gray-400 relative z-10">{order.amount.toFixed(4)}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-6 pt-6 border-t border-white/5">
                      <button className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-[0.2em] rounded-xl transition-all shadow-lg shadow-emerald-500/20">
                        Open Terminal
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'cmc_macro' && (
                <div className="space-y-6">
                  {/* Top Macro Banner with Official CoinMarketCap Links */}
                  <div className="p-6 bg-gradient-to-r from-zinc-900/90 via-black to-zinc-900/90 border border-white/10 rounded-2xl shadow-2xl relative overflow-hidden">
                    <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 relative z-10">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30 flex items-center gap-1.5">
                            <Sparkles className="w-3 h-3 text-amber-300" />
                            CoinMarketCap Macro Intelligence Feed
                          </span>
                          <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                            <div className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                            Live Sync 2026
                          </span>
                        </div>
                        <h2 className="text-2xl font-bold text-white tracking-tight">
                          Macroestructura del Mercado: Liquidaciones & Spot
                        </h2>
                        <p className="text-gray-400 text-xs mt-1 max-w-2xl leading-relaxed">
                          Monitor institucional de flujos de apalancamiento, cascadas de liquidación forzada en derivados y profundidad de liquidez en mercados Spot de contado.
                        </p>
                      </div>

                      {/* Direct External CMC Links */}
                      <div className="flex flex-wrap gap-3">
                        <a
                          href="https://coinmarketcap.com/charts/liquidations/"
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2 px-4 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-300 border border-rose-500/30 hover:border-rose-500/50 rounded-xl transition-all font-mono text-xs font-bold cursor-pointer shadow-lg shadow-rose-500/10"
                        >
                          <Flame className="w-4 h-4 text-rose-400" />
                          <span>CMC Liquidations Map</span>
                          <ExternalLink className="w-3.5 h-3.5 text-rose-400" />
                        </a>
                        <a
                          href="https://coinmarketcap.com/charts/spot-market/"
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 hover:border-emerald-500/50 rounded-xl transition-all font-mono text-xs font-bold cursor-pointer shadow-lg shadow-emerald-500/10"
                        >
                          <BarChart2 className="w-4 h-4 text-emerald-400" />
                          <span>CMC Spot Market Data</span>
                          <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                        </a>
                      </div>
                    </div>

                    {/* Sub Navigation Bar */}
                    <div className="flex items-center gap-3 mt-6 pt-5 border-t border-white/10">
                      <button
                        onClick={() => setMacroSubTab('liquidations')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
                          macroSubTab === 'liquidations'
                            ? 'bg-rose-600 text-white shadow-lg shadow-rose-500/25'
                            : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        <Flame className="w-3.5 h-3.5" />
                        <span>1. Mapa de Liquidaciones (Derivados & Futures)</span>
                      </button>
                      <button
                        onClick={() => setMacroSubTab('spot_market')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
                          macroSubTab === 'spot_market'
                            ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-500/25'
                            : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                        }`}
                      >
                        <BarChart2 className="w-3.5 h-3.5" />
                        <span>2. Mercados Spot & Volumen de Contado</span>
                      </button>
                    </div>
                  </div>

                  {/* Sub-view 1: LIQUIDATIONS */}
                  {macroSubTab === 'liquidations' && (
                    <div className="space-y-6">
                      {/* Metric Summary Cards */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="p-5 rounded-2xl bg-[#0D0E12] border border-white/5 space-y-1">
                          <span className="text-[10px] font-mono uppercase text-gray-500 font-bold tracking-wider">
                            Liquidaciones Totales (24h)
                          </span>
                          <div className="text-2xl font-bold font-mono text-white">$248,620,410</div>
                          <span className="text-[10px] font-mono text-rose-400 flex items-center gap-1 font-bold">
                            <TrendingUp className="w-3 h-3" />
                            +18.4% vs 24h previas
                          </span>
                        </div>

                        <div className="p-5 rounded-2xl bg-[#0D0E12] border border-rose-500/20 space-y-1">
                          <span className="text-[10px] font-mono uppercase text-rose-400 font-bold tracking-wider">
                            Liquidaciones Largos (Longs)
                          </span>
                          <div className="text-2xl font-bold font-mono text-rose-400">$158,210,000</div>
                          <span className="text-[10px] font-mono text-gray-500">63.6% del volumen total liquidado</span>
                        </div>

                        <div className="p-5 rounded-2xl bg-[#0D0E12] border border-emerald-500/20 space-y-1">
                          <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold tracking-wider">
                            Liquidaciones Cortos (Shorts)
                          </span>
                          <div className="text-2xl font-bold font-mono text-emerald-400">$90,410,410</div>
                          <span className="text-[10px] font-mono text-gray-500">36.4% del volumen total liquidado</span>
                        </div>

                        <div className="p-5 rounded-2xl bg-[#0D0E12] border border-amber-500/20 space-y-1">
                          <span className="text-[10px] font-mono uppercase text-amber-400 font-bold tracking-wider">
                            Mayor Liquidación Individual
                          </span>
                          <div className="text-2xl font-bold font-mono text-amber-400">$6.42M</div>
                          <span className="text-[10px] font-mono text-gray-500">BTC-USDT Swap en Binance</span>
                        </div>
                      </div>

                      {/* Main Chart: Longs vs Shorts Liquidations by Asset */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <div className="lg:col-span-8 p-6 bg-[#0D0E12] border border-white/5 rounded-2xl shadow-xl space-y-4">
                          <div className="flex justify-between items-center">
                            <div>
                              <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                                <Flame className="w-4 h-4 text-rose-400" />
                                Liquidaciones por Activo Cripto (Longs vs Shorts)
                              </h3>
                              <p className="text-[11px] text-gray-500 font-mono">
                                Datos agregados de Binance, OKX, Bybit, Deribit y DEXs
                              </p>
                            </div>
                            <div className="flex gap-1 bg-black/40 p-1 rounded-xl border border-white/5">
                              {(['1h', '4h', '12h', '24h'] as const).map(tf => (
                                <button
                                  key={tf}
                                  onClick={() => setLiqTimeframe(tf)}
                                  className={`px-2.5 py-1 text-[10px] font-mono font-bold rounded-lg transition-all ${
                                    liqTimeframe === tf ? 'bg-rose-500 text-white' : 'text-gray-500 hover:text-gray-300'
                                  }`}
                                >
                                  {tf.toUpperCase()}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="h-[280px] w-full pt-4">
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart
                                data={[
                                  { asset: 'BTC', longs: 84.5, shorts: 42.1, total: 126.6 },
                                  { asset: 'ETH', longs: 41.2, shorts: 24.8, total: 66.0 },
                                  { asset: 'SOL', longs: 21.4, shorts: 13.9, total: 35.3 },
                                  { asset: 'DOGE', longs: 7.8, shorts: 5.2, total: 13.0 },
                                  { asset: 'XRP', longs: 3.3, shorts: 4.4, total: 7.7 },
                                ]}
                                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                              >
                                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                                <XAxis dataKey="asset" stroke="#666" fontSize={11} fontFamily="monospace" />
                                <YAxis stroke="#666" fontSize={10} fontFamily="monospace" unit="M" />
                                <Tooltip
                                  contentStyle={{ backgroundColor: '#07080A', border: '1px solid #ffffff15', borderRadius: '12px', fontSize: '11px', fontFamily: 'monospace' }}
                                  formatter={(value: any, name: any) => [`$${value}M USD`, name === 'longs' ? 'Longs Liquidated' : 'Shorts Liquidated']}
                                />
                                <Bar dataKey="longs" name="longs" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                                <Bar dataKey="shorts" name="shorts" fill="#10b981" radius={[4, 4, 0, 0]} />
                              </BarChart>
                            </ResponsiveContainer>
                          </div>

                          <div className="flex items-center justify-between text-xs font-mono pt-3 border-t border-white/5 text-gray-400">
                            <div className="flex items-center gap-4">
                              <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-rose-500 rounded" /> Longs Liquidated (Pérdidas Alcistas)</span>
                              <span className="flex items-center gap-1.5"><div className="w-2.5 h-2.5 bg-emerald-500 rounded" /> Shorts Liquidated (Pérdidas Bajistas)</span>
                            </div>
                            <a 
                              href="https://coinmarketcap.com/charts/liquidations/"
                              target="_blank"
                              rel="noreferrer"
                              className="text-rose-400 hover:underline flex items-center gap-1"
                            >
                              <span>Ver Mapa Interactivo CMC</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>
                        </div>

                        {/* Side Panel: Real-time Liquidation Cascade Alerts */}
                        <div className="lg:col-span-4 p-6 bg-[#0D0E12] border border-white/5 rounded-2xl shadow-xl flex flex-col justify-between space-y-4">
                          <div>
                            <div className="flex justify-between items-center mb-3">
                              <h3 className="text-sm font-bold text-white tracking-tight flex items-center gap-2">
                                <AlertTriangle className="w-4 h-4 text-amber-400" />
                                Alertas de Liquidación en Vivo
                              </h3>
                              <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                                WebSocket Feed
                              </span>
                            </div>
                            <div className="space-y-2 max-h-[280px] overflow-y-auto pr-1 text-[11px] font-mono">
                              {[
                                { asset: 'SOL-PERP', amount: '$148,200', side: 'LONG', price: '$144.12', exchange: 'Raydium/Binance', time: '1s ago' },
                                { asset: 'BTC-USDT', amount: '$1,240,000', side: 'LONG', price: '$65,120', exchange: 'Bybit', time: '4s ago' },
                                { asset: 'ETH-USDT', amount: '$420,500', side: 'SHORT', price: '$3,485', exchange: 'OKX', time: '12s ago' },
                                { asset: 'LUM-SOL', amount: '$24,100', side: 'LONG', price: '$0.0094', exchange: 'Solana SVM', time: '28s ago' },
                                { asset: 'DOGE-PERP', amount: '$98,000', side: 'SHORT', price: '$0.124', exchange: 'Binance', time: '45s ago' },
                              ].map((item, idx) => (
                                <div key={idx} className="p-2.5 rounded-xl bg-black/40 border border-white/5 flex justify-between items-center">
                                  <div>
                                    <div className="flex items-center gap-1.5">
                                      <span className="font-bold text-white">{item.asset}</span>
                                      <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                                        item.side === 'LONG' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                      }`}>
                                        {item.side}
                                      </span>
                                    </div>
                                    <span className="text-[10px] text-gray-500">{item.exchange} • @{item.price}</span>
                                  </div>
                                  <div className="text-right">
                                    <div className="font-bold text-white">{item.amount}</div>
                                    <span className="text-[9px] text-gray-600">{item.time}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="pt-3 border-t border-white/5">
                            <div className="p-3 bg-rose-500/5 border border-rose-500/20 rounded-xl flex items-center gap-3">
                              <Gauge className="w-5 h-5 text-rose-400 shrink-0" />
                              <div className="text-[11px] leading-tight">
                                <span className="font-bold text-rose-300 block">Riesgo de Cascada: MODERADO</span>
                                <span className="text-gray-400 text-[10px]">Puntos de inflexión en SOL ($140) y BTC ($64,200).</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Sub-view 2: SPOT MARKET */}
                  {macroSubTab === 'spot_market' && (
                    <div className="space-y-6">
                      {/* Spot Metrics */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                        <div className="p-5 rounded-2xl bg-[#0D0E12] border border-white/5 space-y-1">
                          <span className="text-[10px] font-mono uppercase text-gray-500 font-bold tracking-wider">
                            Volumen Spot Global (24h)
                          </span>
                          <div className="text-2xl font-bold font-mono text-white">$78,410,950,000</div>
                          <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1 font-bold">
                            <TrendingUp className="w-3 h-3" />
                            +6.8% en volumen de contado
                          </span>
                        </div>

                        <div className="p-5 rounded-2xl bg-[#0D0E12] border border-blue-500/20 space-y-1">
                          <span className="text-[10px] font-mono uppercase text-blue-400 font-bold tracking-wider">
                            Ratio Spot vs Derivados
                          </span>
                          <div className="text-2xl font-bold font-mono text-blue-400">28.4% / 71.6%</div>
                          <span className="text-[10px] font-mono text-gray-500">Spot saludable con respaldo real</span>
                        </div>

                        <div className="p-5 rounded-2xl bg-[#0D0E12] border border-amber-500/20 space-y-1">
                          <span className="text-[10px] font-mono uppercase text-amber-400 font-bold tracking-wider">
                            Cuota Spot en DEXs (Solana/EVM)
                          </span>
                          <div className="text-2xl font-bold font-mono text-amber-400">22.8% DEX Share</div>
                          <span className="text-[10px] font-mono text-gray-500">Raydium & Uniswap V3 liderando</span>
                        </div>

                        <div className="p-5 rounded-2xl bg-[#0D0E12] border border-emerald-500/20 space-y-1">
                          <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold tracking-wider">
                            Profundidad Spot (+/- 2%)
                          </span>
                          <div className="text-2xl font-bold font-mono text-emerald-400">$990.4M</div>
                          <span className="text-[10px] font-mono text-gray-500">Bids $480M • Asks $510M</span>
                        </div>
                      </div>

                      {/* Spot Market Distribution & Depth Analysis */}
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        <div className="lg:col-span-7 p-6 bg-[#0D0E12] border border-white/5 rounded-2xl shadow-xl space-y-4">
                          <div className="flex justify-between items-center">
                            <div>
                              <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                                <BarChart2 className="w-4 h-4 text-emerald-400" />
                                Distribución de Volumen Spot por Plataforma
                              </h3>
                              <p className="text-[11px] text-gray-500 font-mono">
                                CEXs Tier-1 vs Solana Raydium & Uniswap
                              </p>
                            </div>
                            <a
                              href="https://coinmarketcap.com/charts/spot-market/"
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs font-mono text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                            >
                              <span>CMC Spot Chart</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </div>

                          <div className="space-y-3 pt-2">
                            {[
                              { exchange: 'Binance Spot', volume: '$28.6B', share: 36.5, type: 'CEX', color: '#F0B90B' },
                              { exchange: 'Coinbase Spot', volume: '$15.1B', share: 19.2, type: 'CEX', color: '#0052FF' },
                              { exchange: 'Bybit Spot', volume: '$11.8B', share: 15.1, type: 'CEX', color: '#FFA500' },
                              { exchange: 'Raydium (Solana SVM)', volume: '$8.7B', share: 11.1, type: 'DEX', color: '#14F195' },
                              { exchange: 'Uniswap V3 (Multi-Chain)', volume: '$7.5B', share: 9.6, type: 'DEX', color: '#FF007A' },
                              { exchange: 'OKX Spot', volume: '$6.7B', share: 8.5, type: 'CEX', color: '#2563EB' },
                            ].map((item, idx) => (
                              <div key={idx} className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-1.5">
                                <div className="flex justify-between items-center text-xs font-mono">
                                  <div className="flex items-center gap-2">
                                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                                    <span className="font-bold text-white">{item.exchange}</span>
                                    <span className="text-[9px] px-1.5 py-0.2 bg-white/10 rounded text-gray-400 font-bold">{item.type}</span>
                                  </div>
                                  <div className="flex items-center gap-3">
                                    <span className="text-gray-400">{item.volume}</span>
                                    <span className="font-bold text-emerald-400">{item.share}%</span>
                                  </div>
                                </div>
                                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${item.share * 2}%`, backgroundColor: item.color }} />
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Spot Depth & Order Absorption */}
                        <div className="lg:col-span-5 p-6 bg-[#0D0E12] border border-white/5 rounded-2xl shadow-xl flex flex-col justify-between space-y-4">
                          <div className="space-y-4">
                            <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                              <Layers className="w-4 h-4 text-cyan-400" />
                              Profundidad de Mercado Spot (+/- 2%)
                            </h3>
                            <p className="text-xs text-gray-400 leading-relaxed">
                              Medición de resiliencia del libro de órdenes contra deslizamiento (slippage) en órdenes de gran volumen institucional ($LUM, SOL, BTC).
                            </p>

                            <div className="p-4 rounded-xl bg-black/40 border border-white/5 space-y-3 font-mono text-xs">
                              <div className="flex justify-between items-center">
                                <span className="text-gray-400">Total Bids (+2% depth):</span>
                                <span className="font-bold text-emerald-400">$480.2M</span>
                              </div>
                              <div className="flex justify-between items-center">
                                <span className="text-gray-400">Total Asks (-2% depth):</span>
                                <span className="font-bold text-rose-400">$510.2M</span>
                              </div>
                              <div className="flex justify-between items-center pt-2 border-t border-white/5">
                                <span className="text-gray-400">Desequilibrio Bid/Ask:</span>
                                <span className="font-bold text-amber-300">-5.8% (Ligera Presión Vendedora)</span>
                              </div>
                            </div>

                            <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 space-y-1.5">
                              <div className="flex items-center gap-2 text-emerald-400 font-bold text-xs">
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Capacidad de Absorción Lumina Bridge</span>
                              </div>
                              <p className="text-[11px] text-gray-300 leading-normal">
                                El enrutador atómico puede liquidar hasta <span className="text-white font-mono font-bold">$2.5M USD</span> instantáneamente con menos de 0.04% de slippage en pools de Solana SVM.
                              </p>
                            </div>
                          </div>

                          <div className="pt-4 border-t border-white/5">
                            <a
                              href="https://coinmarketcap.com/charts/spot-market/"
                              target="_blank"
                              rel="noreferrer"
                              className="w-full py-3 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-[0.2em] rounded-xl transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 cursor-pointer"
                            >
                              <span>Abrir Portal de Mercados Spot en CoinMarketCap</span>
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {activeTab === 'mirror' && (
                <div className="bg-[#0D0E12] border border-white/5 rounded-2xl p-8 shadow-2xl">
                  <div className="flex justify-between items-start mb-12">
                    <div className="max-w-md">
                      <h2 className="text-2xl font-bold text-white tracking-tight">Portfolio Mirroring</h2>
                      <p className="text-gray-500 text-sm mt-2 leading-relaxed">
                        Privacidad Ética mediante Zero-Knowledge Proofs. Tu balance es procesado como ecos volátiles sin almacenamiento centralizado de intenciones.
                      </p>
                    </div>
                    <div className="p-3 bg-blue-500/10 border border-blue-500/20 rounded-xl">
                      <Lock className="w-6 h-6 text-blue-400" />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
                    <div className="p-6 bg-black/40 border border-white/5 rounded-2xl text-center space-y-2">
                      <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Shadow Balance</span>
                      <p className="text-3xl font-mono text-white font-bold tracking-tighter">1.24 BTC</p>
                      <span className="text-[10px] text-emerald-400 font-bold uppercase">+$2,400.00 (24h)</span>
                    </div>
                    <div className="p-6 bg-black/40 border border-white/5 rounded-2xl text-center space-y-2">
                      <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Active Echos</span>
                      <p className="text-3xl font-mono text-blue-400 font-bold tracking-tighter">45</p>
                      <span className="text-[10px] text-gray-600 font-bold uppercase">ZKP Verified</span>
                    </div>
                    <div className="p-6 bg-black/40 border border-white/5 rounded-2xl text-center space-y-2">
                      <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Privacy Score</span>
                      <p className="text-3xl font-mono text-emerald-400 font-bold tracking-tighter">98.5</p>
                      <span className="text-[10px] text-emerald-400/50 font-bold uppercase">Optimized</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h3 className="text-xs font-bold text-gray-500 uppercase tracking-widest">Encrypted Asset Nodes</h3>
                    {[
                      { coin: 'Bitcoin', symbol: 'BTC', amount: '1.2423', value: '$81,123.45', change: '+2.1%' },
                      { coin: 'Ethereum', symbol: 'ETH', amount: '15.882', value: '$38,230.12', change: '-1.4%' },
                      { coin: 'Solana', symbol: 'SOL', amount: '245.1', value: '$34,120.00', change: '+5.7%' },
                    ].map((asset) => (
                      <div key={asset.symbol} className="p-4 bg-white/5 border border-white/5 rounded-xl flex items-center justify-between group hover:bg-white/10 transition-all cursor-pointer">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 bg-black/60 rounded-full flex items-center justify-center border border-white/10 font-bold text-xs text-white">
                            {asset.symbol[0]}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-white">{asset.coin}</p>
                            <p className="text-[10px] text-gray-500 font-mono">{asset.amount} {asset.symbol}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-mono text-white font-bold">{asset.value}</p>
                          <p className={`text-[10px] font-bold ${asset.change.startsWith('+') ? 'text-emerald-400' : 'text-rose-400'}`}>{asset.change}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'filter' && (
                <div className="bg-[#0D0E12] border border-white/5 rounded-2xl p-8 shadow-2xl">
                  <div className="max-w-md mb-12">
                    <h2 className="text-2xl font-bold text-white tracking-tight">Filtro de Frecuencia</h2>
                    <p className="text-gray-500 text-sm mt-2">
                      Optimiza la ingesta de señales. El filtro protege tu terminal contra picos de volatilidad artificial y "flash-noise".
                    </p>
                  </div>

                  <div className="space-y-12">
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Sampling Rate ({frequency}ms)</label>
                        <span className={`text-[10px] font-bold px-3 py-1 rounded-full ${isFilterActive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-gray-800 text-gray-500'}`}>
                          {isFilterActive ? 'FILTER ACTIVE' : 'BYPASS MODE'}
                        </span>
                      </div>
                      <input 
                        type="range" 
                        min="1" 
                        max="500" 
                        value={frequency} 
                        onChange={(e) => setFrequency(parseInt(e.target.value))}
                        className="w-full h-2 bg-white/5 rounded-full appearance-none cursor-pointer accent-emerald-500"
                      />
                      <div className="flex justify-between text-[10px] text-gray-600 font-bold font-mono">
                        <span>1ms (Ultra)</span>
                        <span>250ms (Balanced)</span>
                        <span>500ms (Stable)</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-12 border-t border-white/5">
                      <div className="space-y-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center">
                            <Activity className="w-4 h-4 text-blue-400" />
                          </div>
                          <h4 className="text-sm font-bold text-white">IA Noise Suppression</h4>
                        </div>
                        <p className="text-xs text-gray-500 leading-relaxed">
                          Algoritmo neuronal que elimina señales de arbitraje de bots de alta frecuencia que no cumplen con los criterios de liquidez real.
                        </p>
                        <button 
                          onClick={() => setIsFilterActive(!isFilterActive)}
                          className={`w-full py-2.5 rounded-lg text-[10px] font-bold uppercase tracking-widest border transition-all ${
                            isFilterActive ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' : 'bg-white/5 border-white/10 text-gray-500'
                          }`}
                        >
                          {isFilterActive ? 'Deactivate Shield' : 'Activate Shield'}
                        </button>
                      </div>

                      <div className="p-6 bg-white/5 rounded-2xl border border-white/5 flex flex-col justify-center items-center text-center gap-4">
                        <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center">
                          <Cpu className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <p className="text-white font-bold text-sm">Edge Computing Processing</p>
                          <p className="text-gray-500 text-[10px] mt-1">Filtering happens at your node level.</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'audit' && (
                <div className="bg-[#0D0E12] border border-white/5 rounded-2xl p-8 shadow-2xl">
                  <div className="flex justify-between items-center mb-12">
                    <div>
                      <h2 className="text-2xl font-bold text-white tracking-tight">Auditoría de Ética Financiera</h2>
                      <p className="text-gray-500 text-sm mt-1">Verificación de cumplimiento bajo protocolos de Soberanía LuminaX.</p>
                    </div>
                    <button className="px-6 py-2.5 bg-emerald-600 text-white text-[10px] font-bold uppercase tracking-widest rounded-xl hover:bg-emerald-500 transition-all">
                      Generate Report
                    </button>
                  </div>

                  <div className="space-y-4">
                    {[
                      { id: 'AUD-991', task: 'Zero-Knowledge Vault Integrity', date: '2026-07-31', status: 'PASSED', integrity: '100%' },
                      { id: 'AUD-882', task: 'Frequency Filter Compliance', date: '2026-07-31', status: 'PASSED', integrity: '99.8%' },
                      { id: 'AUD-773', task: 'Data Residency (Barranquilla Node)', date: '2026-07-30', status: 'PASSED', integrity: '100%' },
                      { id: 'AUD-664', task: 'Anonymous Mirroring Protocol', date: '2026-07-29', status: 'PASSED', integrity: '100%' },
                    ].map((log) => (
                      <div key={log.id} className="p-5 bg-black/40 border border-white/5 rounded-2xl flex items-center justify-between group hover:border-emerald-500/30 transition-all">
                        <div className="flex items-center gap-5">
                          <div className="w-12 h-12 bg-white/5 rounded-xl flex items-center justify-center">
                            <Shield className="w-6 h-6 text-emerald-400" />
                          </div>
                          <div>
                            <p className="text-white font-bold text-sm tracking-tight">{log.task}</p>
                            <p className="text-[10px] text-gray-600 font-mono uppercase mt-1">ID: {log.id} • {log.date}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-xs font-bold text-emerald-400">{log.status}</p>
                          <p className="text-[10px] text-gray-500 font-mono mt-1">Integrity: {log.integrity}</p>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="mt-12 p-6 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl flex items-center gap-4">
                    <Activity className="w-6 h-6 text-emerald-400" />
                    <div>
                      <p className="text-white font-bold text-sm">Real-time Forensic Monitoring</p>
                      <p className="text-gray-500 text-xs">Todos los hilos de ejecución de Rust Actix son monitoreados por el núcleo de privacidad.</p>
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Footer Branding */}
      <div className="pt-12 pb-6 border-t border-white/5 flex flex-col items-center gap-4">
        <div className="flex items-center gap-2">
          <Zap className="w-5 h-5 text-emerald-500" />
          <span className="text-xl font-bold text-white tracking-tighter">LUMINAOFSOL EXCHANGE</span>
        </div>
        <p className="text-[10px] text-gray-600 font-mono uppercase tracking-[0.4em]">
          Autonomous Financial Infrastructure © 2026
        </p>
      </div>
    </div>
  );
};
