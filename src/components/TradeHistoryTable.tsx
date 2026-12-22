import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { RefreshCcw, ArrowUpRight, ArrowDownRight, Filter, Search, X } from 'lucide-react';

export const TradeHistoryTable = () => {
  const [trades, setTrades] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortField, setSortField] = useState<string>('id');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  
  // Filter States
  const [selectedOrderTypes, setSelectedOrderTypes] = useState<string[]>(['SNIPER BUY', 'LIMIT SELL']);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [pnlFilter, setPnlFilter] = useState<'ALL' | 'PROFIT' | 'LOSS'>('ALL');

  const fetchTrades = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ledger');
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data)) {
          const botTrades = data.filter((entry: any) => entry.type === 'LUMINA_BOT_TX')
            .map((entry: any) => ({
              ...entry,
              parsedData: typeof entry.data === 'string' ? (() => {
                try { return JSON.parse(entry.data); } catch { return { raw: entry.data }; }
              })() : entry.data
            }));
          setTrades(botTrades);
          return;
        }
      }
      setTrades([]);
    } catch (err) {
      console.warn('Failed to fetch trades, fallback to empty list', err);
      setTrades([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrades();
  }, []);

  const handleSort = (field: string) => {
    if (field === sortField) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const toggleOrderType = (type: string) => {
    if (selectedOrderTypes.includes(type)) {
      if (selectedOrderTypes.length === 1) return; // Keep at least one
      setSelectedOrderTypes(selectedOrderTypes.filter(t => t !== type));
    } else {
      setSelectedOrderTypes([...selectedOrderTypes, type]);
    }
  };

  // Filtered Trades
  const filteredTrades = trades.filter((trade) => {
    const orderType = trade.parsedData?.orderType || 'N/A';
    const matchesType = selectedOrderTypes.length === 0 || selectedOrderTypes.includes(orderType);
    
    const pnl = trade.parsedData?.simulatedPnl ?? 0;
    const matchesPnl = 
      pnlFilter === 'ALL' ? true :
      pnlFilter === 'PROFIT' ? pnl >= 0 :
      pnl < 0;

    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q ||
      trade.id.toString().includes(q) ||
      (trade.parsedData?.tokenAddress || '').toLowerCase().includes(q) ||
      orderType.toLowerCase().includes(q);

    return matchesType && matchesPnl && matchesSearch;
  });

  const sortedTrades = [...filteredTrades].sort((a, b) => {
    let valA = sortField === 'id' ? a.id : (a.parsedData ? a.parsedData[sortField] : '');
    let valB = sortField === 'id' ? b.id : (b.parsedData ? b.parsedData[sortField] : '');
    
    if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
    if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  return (
    <div className="bg-[#0d1117] border border-[#1f2937] rounded-xl p-6 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-100 font-mono tracking-wider flex items-center gap-2">
            TRADE_HISTORY
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-normal border border-emerald-500/20">
              {filteredTrades.length} / {trades.length}
            </span>
          </h2>
          <p className="text-xs text-gray-400 mt-1">Bot transactions & automated trading execution logs</p>
        </div>
        <button onClick={fetchTrades} className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-400 self-start sm:self-auto transition-colors">
          <RefreshCcw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Filter Controls Bar */}
      <div className="mb-6 p-4 bg-black/40 border border-white/5 rounded-lg space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Order Type Toggles */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-gray-400 flex items-center gap-1 font-semibold">
              <Filter className="w-3.5 h-3.5 text-amber-400" /> Order Type:
            </span>
            {['SNIPER BUY', 'LIMIT SELL'].map(type => {
              const active = selectedOrderTypes.includes(type);
              return (
                <button
                  key={type}
                  onClick={() => toggleOrderType(type)}
                  className={`px-2.5 py-1 text-xs font-mono rounded border transition-all ${
                    active
                      ? type === 'SNIPER BUY' 
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 font-bold' 
                        : 'bg-amber-500/20 text-amber-400 border-amber-500/40 font-bold'
                      : 'bg-white/5 text-gray-500 border-white/5 hover:text-gray-300'
                  }`}
                >
                  {active ? '✓ ' : '+ '}{type}
                </button>
              );
            })}
          </div>

          {/* PNL Filter */}
          <div className="flex items-center gap-1 bg-white/5 p-1 rounded border border-white/5 text-xs font-mono">
            <button
              onClick={() => setPnlFilter('ALL')}
              className={`px-2 py-0.5 rounded transition-colors ${pnlFilter === 'ALL' ? 'bg-amber-500 text-black font-bold' : 'text-gray-400 hover:text-gray-200'}`}
            >
              All PNL
            </button>
            <button
              onClick={() => setPnlFilter('PROFIT')}
              className={`px-2 py-0.5 rounded transition-colors ${pnlFilter === 'PROFIT' ? 'bg-emerald-500 text-black font-bold' : 'text-gray-400 hover:text-gray-200'}`}
            >
              Profit
            </button>
            <button
              onClick={() => setPnlFilter('LOSS')}
              className={`px-2 py-0.5 rounded transition-colors ${pnlFilter === 'LOSS' ? 'bg-rose-500 text-white font-bold' : 'text-gray-400 hover:text-gray-200'}`}
            >
              Loss
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search by ID, token address or type..."
            className="w-full bg-[#0d1117] border border-[#2A2B2F] rounded-md pl-8 pr-8 py-1.5 text-xs font-mono text-gray-200 focus:outline-none focus:border-amber-500/50"
          />
          {searchQuery && (
            <button onClick={() => setSearchQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#2A2B2F] text-[10px] font-mono text-gray-500 uppercase">
              <th className="p-3 cursor-pointer" onClick={() => handleSort('id')}>ID</th>
              <th className="p-3 cursor-pointer" onClick={() => handleSort('orderType')}>Type</th>
              <th className="p-3 cursor-pointer" onClick={() => handleSort('amount')}>Amount</th>
              <th className="p-3 cursor-pointer" onClick={() => handleSort('simulatedPnl')}>PNL</th>
              <th className="p-3">Timestamp</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {sortedTrades.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-xs text-gray-500 font-mono">
                  No trade history found matching current filters.
                </td>
              </tr>
            ) : (
              sortedTrades.map((trade) => (
                <tr key={trade.id} className="border-b border-[#2A2B2F]/50 hover:bg-white/5 transition-colors">
                  <td className="p-3 font-mono text-emerald-400">#{trade.id}</td>
                  <td className="p-3 font-mono">
                    <span className={`px-2 py-0.5 rounded text-[10px] ${
                      trade.parsedData?.orderType === 'SNIPER BUY' 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                    }`}>
                      {trade.parsedData?.orderType || 'N/A'}
                    </span>
                  </td>
                  <td className="p-3 font-mono">{trade.parsedData?.amount} ETH</td>
                  <td className={`p-3 font-mono flex items-center gap-1 ${trade.parsedData?.simulatedPnl >= 0 ? 'text-emerald-500' : 'text-red-500'}`}>
                    {trade.parsedData?.simulatedPnl >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
                    {trade.parsedData?.simulatedPnl}%
                  </td>
                  <td className="p-3 text-gray-400 text-xs font-mono">{new Date(trade.timestamp).toLocaleString()}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

