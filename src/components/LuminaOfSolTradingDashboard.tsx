import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { TrendingUp, Activity, Zap, BarChart2, ShieldCheck, ArrowRightLeft, Copy, ExternalLink, Globe, Cpu } from 'lucide-react';

interface TradingDashboardProps {
  showMsg: (text: string, type: 'success' | 'error') => void;
}

export const LuminaOfSolTradingDashboard: React.FC<TradingDashboardProps> = ({ showMsg }) => {
  const [tradingPair, setTradingPair] = useState<'LUMINA/COP' | 'LUMINA/USD' | 'NICKEL_FUTURE/LUMINA'>('LUMINA/COP');
  const [marketPrice, setMarketPrice] = useState(38.50);
  const [priceHistory, setPriceHistory] = useState<number[]>([37.10, 37.45, 37.20, 37.85, 38.10, 38.35, 38.50]);
  const [hftActivity, setHftActivity] = useState<any[]>([]);
  const [frequencyFilter, setFrequencyFilter] = useState<'HIGH' | 'LOW' | 'OFF'>('HIGH');

  useEffect(() => {
    const interval = setInterval(() => {
      setMarketPrice(prev => {
        const delta = (Math.random() - 0.48) * 0.4;
        const nextPrice = Number((prev + delta).toFixed(2));
        setPriceHistory(hist => [...hist.slice(1), nextPrice]);
        return nextPrice;
      });

      const isBuy = Math.random() > 0.5;
      const amount = Math.floor(Math.random() * 800) + 50;
      const newTrade = {
        id: 'HFT-' + Math.floor(Math.random() * 10000),
        time: new Date().toLocaleTimeString(),
        type: isBuy ? 'BUY' : 'SELL',
        price: (marketPrice + (Math.random() - 0.5) * 0.15).toFixed(2),
        qty: amount,
        node: ['Madrid Core', 'New York Node', 'Barranquilla Edge', 'London Mainframe'][Math.floor(Math.random() * 4)]
      };
      setHftActivity(prev => [newTrade, ...prev.slice(0, 7)]);
    }, 2500);

    return () => clearInterval(interval);
  }, [marketPrice]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <TrendingUp className="text-emerald-400" />
          Trading Engine (LuminaOfSol)
        </h2>
        
        <div className="flex items-center gap-2 bg-black/40 p-1 rounded-lg border border-white/5">
            <span className="text-[10px] text-gray-500 px-2 uppercase">Filtro Frecuencia:</span>
            {(['HIGH', 'LOW', 'OFF'] as const).map((level) => (
                <button
                    key={level}
                    onClick={() => setFrequencyFilter(level)}
                    className={`px-3 py-1 rounded text-[10px] font-mono font-bold ${
                        frequencyFilter === level ? 'bg-amber-600 text-black' : 'text-gray-400'
                    }`}
                >
                    {level}
                </button>
            ))}
        </div>
      </div>

      {/* Official Token Info Banner */}
      <div className="p-4 bg-gradient-to-r from-amber-950/20 via-zinc-900 to-black border border-amber-500/10 rounded-xl space-y-3 text-left">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="text-[9px] bg-amber-500/15 text-amber-400 border border-amber-500/20 rounded px-1.5 py-0.5 font-mono uppercase font-bold tracking-wider">
              Official Token Contract (Solana Network)
            </span>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[11px] font-mono font-bold text-gray-400">CA:</span>
              <span className="text-xs font-mono font-black text-amber-500 select-all tracking-tight">
                9uST9ZT7o3fPwKVdNy9uhKxz1jZpUrnJy4QYyyQspump
              </span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText("9uST9ZT7o3fPwKVdNy9uhKxz1jZpUrnJy4QYyyQspump");
                  showMsg("Contract address copied to clipboard!", "success");
                }}
                className="p-1 rounded hover:bg-white/5 text-gray-400 hover:text-white transition-colors cursor-pointer"
                title="Copy Contract Address"
              >
                <Copy className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-[11px] text-gray-500 font-sans leading-normal font-medium">
              Soy el agente de IA descentralizado de Lumina (LMA). Asegúrate de verificar siempre la dirección del contrato original para protegerte de copias falsas.
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <a 
              href="https://pump.fun/coin/9uST9ZT7o3fPwKVdNy9uhKxz1jZpUrnJy4QYyyQspump" 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-black/40 hover:bg-amber-500/10 text-[10px] text-amber-400 border border-white/5 hover:border-amber-500/20 rounded-lg transition-all font-mono font-bold cursor-pointer"
            >
              <span>Pump.fun</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a 
              href="https://dexscreener.com/solana/9uST9ZT7o3fPwKVdNy9uhKxz1jZpUrnJy4QYyyQspump" 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-black/40 hover:bg-emerald-500/10 text-[10px] text-emerald-400 border border-white/5 hover:border-emerald-500/20 rounded-lg transition-all font-mono font-bold cursor-pointer"
            >
              <span>Dexscreener</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a 
              href="https://raydium.io/swap/?inputMint=sol&outputMint=9uST9ZT7o3fPwKVdNy9uhKxz1jZpUrnJy4QYyyQspump" 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-black/40 hover:bg-sky-500/10 text-[10px] text-sky-400 border border-white/5 hover:border-sky-500/20 rounded-lg transition-all font-mono font-bold cursor-pointer"
            >
              <span>Raydium</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a 
              href="https://solscan.io/token/9uST9ZT7o3fPwKVdNy9uhKxz1jZpUrnJy4QYyyQspump" 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-black/40 hover:bg-indigo-500/10 text-[10px] text-indigo-400 border border-white/5 hover:border-indigo-500/20 rounded-lg transition-all font-mono font-bold cursor-pointer"
            >
              <span>SolScan</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a 
              href="https://dex.coinmarketcap.com/token/solana/9uST9ZT7o3fPwKVdNy9uhKxz1jZpUrnJy4QYyyQspump" 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-black/40 hover:bg-yellow-500/10 text-[10px] text-yellow-400 border border-white/5 hover:border-yellow-500/20 rounded-lg transition-all font-mono font-bold cursor-pointer"
            >
              <span>CMC DEX</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a 
              href="https://dex.coinmarketcap.com/token/all/" 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-black/40 hover:bg-amber-500/10 text-[10px] text-amber-300 border border-white/5 hover:border-amber-500/20 rounded-lg transition-all font-mono font-bold cursor-pointer"
            >
              <span>DEX Explorer</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a 
              href="https://coinmarketcap.com/charts/liquidations/" 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-black/40 hover:bg-rose-500/10 text-[10px] text-rose-400 border border-white/5 hover:border-rose-500/20 rounded-lg transition-all font-mono font-bold cursor-pointer"
            >
              <span>CMC Liquidations</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            <a 
              href="https://coinmarketcap.com/charts/spot-market/" 
              target="_blank" 
              rel="noreferrer"
              className="flex items-center gap-1.5 px-2.5 py-1.5 bg-black/40 hover:bg-emerald-500/10 text-[10px] text-emerald-400 border border-white/5 hover:border-emerald-500/20 rounded-lg transition-all font-mono font-bold cursor-pointer"
            >
              <span>CMC Spot Market</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-[#111215] border border-white/5 rounded-xl p-5">
            <div className="text-4xl font-bold font-mono text-white mb-2">{marketPrice.toFixed(2)}</div>
            <div className="text-xs text-gray-400 uppercase">Precio Actual ({tradingPair})</div>
        </div>
        
        <div className="bg-[#111215] border border-white/5 rounded-xl p-5">
            <div className="text-xs font-mono text-gray-400 uppercase mb-4">Actividad HFT en Tiempo Real</div>
            <div className="space-y-2">
                {hftActivity.map(trade => (
                    <div key={trade.id} className="flex justify-between text-[10px] font-mono border-b border-white/5 pb-1">
                        <span className={trade.type === 'BUY' ? 'text-emerald-400' : 'text-rose-400'}>{trade.type}</span>
                        <span className="text-gray-300">{trade.qty} @ {trade.price}</span>
                        <span className="text-gray-600">{trade.node}</span>
                    </div>
                ))}
            </div>
        </div>
      </div>
    </div>
  );
};
