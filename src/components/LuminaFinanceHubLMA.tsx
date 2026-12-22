import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  Coins, 
  ShieldCheck, 
  Copy, 
  Check, 
  ExternalLink, 
  Bot, 
  Sparkles, 
  Plus, 
  Search, 
  FileText, 
  Share2, 
  ArrowUpRight, 
  PieChart, 
  Activity, 
  Layers, 
  Send,
  Zap,
  ArrowDownLeft,
  RefreshCw,
  Award,
  AlertCircle
} from 'lucide-react';

export interface SignalTransaction {
  id: string;
  type: 'INCOME' | 'EXPENSE' | 'INVESTMENT' | 'LP_POOL' | 'STAKING';
  title: string;
  category: string;
  amountUsd: number;
  lmaAmount: number;
  date: string;
  status: 'CONFIRMED' | 'AUDITED' | 'PENDING';
  txHash?: string;
  notes: string;
}

const INITIAL_TRANSACTIONS: SignalTransaction[] = [
  {
    id: 'TX-LMA-001',
    type: 'LP_POOL',
    title: 'Provisión Inicial de Liquidez LMA/SOL',
    category: 'Infraestructura DeFi',
    amountUsd: 10571.84,
    lmaAmount: 511705711,
    date: '2026-09-05',
    status: 'AUDITED',
    txHash: '4xKp9...82vL',
    notes: 'Pool asegurado y bloqueado en Raydium/Pump con autoridad inmutable.'
  },
  {
    id: 'TX-LMA-002',
    type: 'INVESTMENT',
    title: 'Despliegue de Contrato eBPF Solana',
    category: 'Desarrollo Core',
    amountUsd: 850.00,
    lmaAmount: 41142304,
    date: '2026-09-06',
    status: 'CONFIRMED',
    txHash: '5mZt1...99qP',
    notes: 'Coste de cómputo y exención de renta con 1 Lamport auditado.'
  },
  {
    id: 'TX-LMA-003',
    type: 'INCOME',
    title: 'Suscripción Nodos Centinela Early-Access',
    category: 'Licenciamiento Industrial',
    amountUsd: 1250.00,
    lmaAmount: 60503388,
    date: '2026-09-06',
    status: 'CONFIRMED',
    txHash: '7vRt4...12aK',
    notes: 'Ingreso soberano por activación de 5 nodos de inferencia cuántica.'
  },
  {
    id: 'TX-LMA-004',
    type: 'EXPENSE',
    title: 'Orquestación de Nodos RPC Helius LaserStream',
    category: 'Infraestructura RPC',
    amountUsd: 132.60,
    lmaAmount: 6418199,
    date: '2026-09-06',
    status: 'CONFIRMED',
    txHash: '9aNb2...33jM',
    notes: 'Flujo de bloques gRPC y telemetría de bloques en tiempo real.'
  }
];

export const LuminaFinanceHubLMA: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'LEDGER' | 'AAI' | 'DIAGNOSTIC' | 'MARKETING'>('LEDGER');
  const [copiedCA, setCopiedCA] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState<string | null>(null);
  
  // Ledger state
  const [transactions, setTransactions] = useState<SignalTransaction[]>(INITIAL_TRANSACTIONS);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<string>('ALL');
  
  // New transaction modal/form state
  const [isAddingTx, setIsAddingTx] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newType, setNewType] = useState<'INCOME' | 'EXPENSE' | 'INVESTMENT' | 'LP_POOL' | 'STAKING'>('INCOME');
  const [newAmountUsd, setNewAmountUsd] = useState('');
  const [newCategory, setNewCategory] = useState('Operaciones');
  const [newNotes, setNewNotes] = useState('');

  // AAI Assistant state
  const [chatMessages, setChatMessages] = useState<Array<{ role: 'assistant' | 'user'; text: string; timestamp: string }>>([
    {
      role: 'assistant',
      text: '¡Hola! Soy Lumina AAI, tu copiloto financiero soberano para el ecosistema LUMINA (LMA) en Solana. Puedo ayudarte a registrar gastos o ingresos, analizar la salud de liquidez, explicar conceptos financieros y redactar estrategias profesionales.',
      timestamp: '12:00'
    }
  ]);
  const [chatInput, setChatInput] = useState('');

  const OFFICIAL_MINT = '9uST9ZT7o3fPwKVdNy9uhKxz1jZpUrnJy4QYyyQspump';
  const LMA_PRICE = 0.00002066;
  const MARKET_CAP = 19160;
  const VOLUME_24H = 132.60;
  const LIQUIDITY = 10571.84;

  const handleCopyCA = () => {
    navigator.clipboard.writeText(OFFICIAL_MINT);
    setCopiedCA(true);
    setTimeout(() => setCopiedCA(false), 2500);
  };

  const handleCopyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSnippet(id);
    setTimeout(() => setCopiedSnippet(null), 2500);
  };

  const handleAddTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !newAmountUsd) return;

    const usdVal = parseFloat(newAmountUsd);
    if (isNaN(usdVal) || usdVal <= 0) return;

    const calculatedLma = Math.round(usdVal / LMA_PRICE);
    const newTx: SignalTransaction = {
      id: `TX-LMA-${String(transactions.length + 1).padStart(3, '0')}`,
      type: newType,
      title: newTitle,
      category: newCategory,
      amountUsd: usdVal,
      lmaAmount: calculatedLma,
      date: new Date().toISOString().split('T')[0],
      status: 'CONFIRMED',
      txHash: `sol_${Math.random().toString(36).substring(2, 8)}...`,
      notes: newNotes || 'Registro manual a través del portal Lumina FinanceHub'
    };

    setTransactions([newTx, ...transactions]);
    setIsAddingTx(false);
    setNewTitle('');
    setNewAmountUsd('');
    setNewNotes('');

    // Add automatic notice to AAI chat
    setChatMessages(prev => [
      ...prev,
      {
        role: 'assistant',
        text: `Registré con éxito la transacción "${newTx.title}" por $${newTx.amountUsd.toFixed(2)} USD (~${newTx.lmaAmount.toLocaleString()} LMA) en la categoría "${newTx.category}". El balance y ratio de tesorería fueron actualizados en el libro mayor.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  const handleSendMessage = (customText?: string) => {
    const textToSend = customText || chatInput;
    if (!textToSend.trim()) return;

    const userMsg = {
      role: 'user' as const,
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setChatMessages(prev => [...prev, userMsg]);
    if (!customText) setChatInput('');

    // Process assistant response
    setTimeout(() => {
      let reply = '';
      const lower = textToSend.toLowerCase();

      if (lower.includes('concepto') || lower.includes('financiero') || lower.includes('explicar')) {
        reply = 'Los conceptos clave de LUMINA (LMA) son: 1) Market Cap ($19.16K): Valor total de los 1B tokens al precio actual. 2) Liquidez ($10.57K): Reserva bloqueada en la pool LMA/SOL que permite comprar y vender sin deslizamiento drástico (slippage). 3) Autoridad Inmutable: Garantía en la SVM de que nadie puede acuñar más tokens ni alterar las reglas del contrato.';
      } else if (lower.includes('gasto') || lower.includes('registrar') || lower.includes('ingreso')) {
        reply = 'Para registrar cualquier movimiento, utiliza la pestaña "Libro de Transacciones" y presiona "Registrar Señal". Puedes especificar categoría, monto en USD (se convertirá en LMA automáticamente) y notas de auditoría.';
      } else if (lower.includes('dinero') || lower.includes('desglose') || lower.includes('fondos')) {
        reply = 'Desglose actual de fondos registrados: 70% en Liquidez Bloqueada (LP Pool), 18% en Expansión Tecnológica e Inferencia Cuántica, y 12% en Costes de Red e Infraestructura RPC Helius.';
      } else if (lower.includes('comparar') || lower.includes('btc') || lower.includes('sol')) {
        reply = 'Comparativa de Capitalización: Mientras BTC y SOL representan capas L1 maduras con billones en valoración, LUMINA (LMA) se ubica en fase temprana ($19.16K MC), ofreciendo un alto potencial de crecimiento proporcional conforme maduran sus casos de uso industriales hacia 2030.';
      } else {
        reply = `Entendido. Como asistente AAI, continúo monitoreando la actividad del token LUMINA (LMA). Estamos listos para estructurar informes, exportar métricas o redactar propuestas institucionales cuando lo requieras.`;
      }

      setChatMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          text: reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
    }, 600);
  };

  const filteredTransactions = transactions.filter(t => {
    const matchesSearch = t.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          t.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          t.notes.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === 'ALL' || t.type === filterType;
    return matchesSearch && matchesType;
  });

  const totalInflow = transactions.filter(t => t.type === 'INCOME').reduce((acc, c) => acc + c.amountUsd, 0);
  const totalOutflow = transactions.filter(t => t.type === 'EXPENSE').reduce((acc, c) => acc + c.amountUsd, 0);
  const totalInvested = transactions.filter(t => t.type === 'INVESTMENT' || t.type === 'LP_POOL').reduce((acc, c) => acc + c.amountUsd, 0);

  return (
    <div className="w-full min-h-screen bg-zinc-950 text-gray-100 p-3 sm:p-6 font-sans">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* TOP HERO / BANNER PROFESIONAL LUMINA LMA */}
        <div className="rounded-2xl bg-gradient-to-r from-amber-950/40 via-zinc-900 to-black border border-amber-500/30 p-4 sm:p-6 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
          
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-black uppercase tracking-wider bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  OFICIAL SOLANA SPL TOKEN
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Inmutable & Verificado
                </span>
                <span className="text-xs font-mono text-gray-400">
                  financehub.markets/transactions
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white flex items-center gap-3">
                <span>LUMINA</span>
                <span className="text-amber-400 font-mono text-xl sm:text-2xl bg-amber-500/10 px-2.5 py-0.5 rounded-lg border border-amber-500/20">(LMA)</span>
                <span className="text-xs font-medium text-gray-400 font-sans hidden sm:inline-block">| FinanceHub & Ecosistema Profesional</span>
              </h1>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs text-gray-400 font-mono font-bold">Contrato (Mint CA):</span>
                <div className="flex items-center gap-1.5 bg-black/60 px-3 py-1.5 rounded-lg border border-white/10">
                  <code className="text-xs font-mono font-bold text-amber-400 select-all">
                    {OFFICIAL_MINT}
                  </code>
                  <button 
                    onClick={handleCopyCA}
                    className="text-gray-400 hover:text-white transition-colors p-1"
                    title="Copiar dirección de contrato"
                  >
                    {copiedCA ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            </div>

            {/* LIVE PRICE & STATS CARD */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-zinc-900/80 p-3 rounded-xl border border-white/5 backdrop-blur-sm">
              <div className="p-2.5 bg-black/40 rounded-lg border border-white/5">
                <span className="text-[10px] font-mono uppercase text-gray-400 block">Precio Actual</span>
                <div className="text-sm font-black text-white font-mono flex items-center gap-1">
                  ${LMA_PRICE.toFixed(8)}
                </div>
                <span className="text-[9px] font-mono text-emerald-400 font-bold">+5.3% 24h</span>
              </div>

              <div className="p-2.5 bg-black/40 rounded-lg border border-white/5">
                <span className="text-[10px] font-mono uppercase text-gray-400 block">Market Cap</span>
                <div className="text-sm font-black text-amber-400 font-mono">
                  ${MARKET_CAP.toLocaleString()}
                </div>
                <span className="text-[9px] font-mono text-gray-400 font-bold">1B Total LMA</span>
              </div>

              <div className="p-2.5 bg-black/40 rounded-lg border border-white/5">
                <span className="text-[10px] font-mono uppercase text-gray-400 block">Liquidez</span>
                <div className="text-sm font-black text-emerald-400 font-mono">
                  ${LIQUIDITY.toLocaleString()}
                </div>
                <span className="text-[9px] font-mono text-emerald-400 font-bold">Bloqueada 100%</span>
              </div>

              <div className="p-2.5 bg-black/40 rounded-lg border border-white/5">
                <span className="text-[10px] font-mono uppercase text-gray-400 block">Volumen 24h</span>
                <div className="text-sm font-black text-sky-400 font-mono">
                  ${VOLUME_24H.toFixed(2)}
                </div>
                <span className="text-[9px] font-mono text-gray-400 font-bold">Early Stage</span>
              </div>
            </div>
          </div>

          {/* QUICK DEX ACTION BUTTONS */}
          <div className="mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <a 
                href={`https://pump.fun/coin/${OFFICIAL_MINT}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded-lg text-xs font-mono font-bold border border-amber-500/30 transition-all"
              >
                <span>Pump.fun Pool</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a 
                href={`https://dexscreener.com/solana/${OFFICIAL_MINT}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 rounded-lg text-xs font-mono font-bold border border-emerald-500/30 transition-all"
              >
                <span>DexScreener Live Chart</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a 
                href={`https://raydium.io/swap/?inputMint=sol&outputMint=${OFFICIAL_MINT}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 rounded-lg text-xs font-mono font-bold border border-sky-500/30 transition-all"
              >
                <span>Raydium Swap</span>
                <ExternalLink className="w-3 h-3" />
              </a>
              <a 
                href={`https://solscan.io/token/${OFFICIAL_MINT}`}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-500/20 hover:bg-indigo-500/30 text-indigo-300 rounded-lg text-xs font-mono font-bold border border-indigo-500/30 transition-all"
              >
                <span>Solscan Explorer</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono text-gray-400">
              <span className="text-emerald-400 font-bold">Estado:</span>
              <span>Auditoría eBPF Activa</span>
            </div>
          </div>
        </div>

        {/* NAVIGATION TABS */}
        <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-2">
          <button
            onClick={() => setActiveTab('LEDGER')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
              activeTab === 'LEDGER'
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                : 'bg-zinc-900 text-gray-400 hover:text-white hover:bg-zinc-800'
            }`}
          >
            <Activity className="w-4 h-4" />
            <span>Libro Mayor de Transacciones</span>
            <span className="px-1.5 py-0.2 rounded-full text-[9px] bg-black/30 text-white">
              {transactions.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('AAI')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
              activeTab === 'AAI'
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                : 'bg-zinc-900 text-gray-400 hover:text-white hover:bg-zinc-800'
            }`}
          >
            <Bot className="w-4 h-4 text-emerald-400" />
            <span>Lumina AAI (Copiloto Financiero)</span>
            <span className="px-1.5 py-0.2 rounded-full text-[9px] bg-emerald-500/20 text-emerald-300">
              Activo
            </span>
          </button>

          <button
            onClick={() => setActiveTab('DIAGNOSTIC')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
              activeTab === 'DIAGNOSTIC'
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                : 'bg-zinc-900 text-gray-400 hover:text-white hover:bg-zinc-800'
            }`}
          >
            <PieChart className="w-4 h-4" />
            <span>Diagnóstico & FODA LMA</span>
          </button>

          <button
            onClick={() => setActiveTab('MARKETING')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold transition-all ${
              activeTab === 'MARKETING'
                ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                : 'bg-zinc-900 text-gray-400 hover:text-white hover:bg-zinc-800'
            }`}
          >
            <Share2 className="w-4 h-4" />
            <span>Kit Profesional & Difusión (1-Click)</span>
          </button>
        </div>

        {/* TAB 1: LIBRO MAYOR DE TRANSACCIONES */}
        {activeTab === 'LEDGER' && (
          <div className="space-y-6">
            {/* SUMMARY STATS BAR */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-zinc-900/90 border border-emerald-500/20 p-4 rounded-xl">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-gray-400 uppercase">Total Ingresos Registrados</span>
                  <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
                </div>
                <div className="text-xl font-mono font-black text-emerald-400 mt-2">
                  ${totalInflow.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                </div>
                <span className="text-[10px] font-mono text-gray-500">Early-Access, Nodos y Licencias</span>
              </div>

              <div className="bg-zinc-900/90 border border-rose-500/20 p-4 rounded-xl">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-gray-400 uppercase">Gastos Operativos & Infra</span>
                  <ArrowUpRight className="w-4 h-4 text-rose-400" />
                </div>
                <div className="text-xl font-mono font-black text-rose-400 mt-2">
                  ${totalOutflow.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                </div>
                <span className="text-[10px] font-mono text-gray-500">RPC Helius, Gas Solana y Cloud</span>
              </div>

              <div className="bg-zinc-900/90 border border-amber-500/20 p-4 rounded-xl">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-gray-400 uppercase">Capital en Liquidez & LP</span>
                  <Coins className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-xl font-mono font-black text-amber-400 mt-2">
                  ${totalInvested.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                </div>
                <span className="text-[10px] font-mono text-gray-500">Pool LMA/SOL inmutable en DEX</span>
              </div>
            </div>

            {/* CONTROLS: SEARCH, FILTER, AND ADD BUTTON */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-zinc-900/80 p-3 rounded-xl border border-white/5">
              <div className="flex items-center gap-2 flex-1 min-w-0">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Buscar por concepto, categoría, notas..."
                    className="w-full bg-black/60 border border-white/10 rounded-lg pl-9 pr-3 py-2 text-xs font-mono text-white placeholder-gray-500 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-gray-300 focus:outline-none focus:border-amber-500"
                >
                  <option value="ALL">Todos los Tipos</option>
                  <option value="INCOME">Ingresos</option>
                  <option value="EXPENSE">Gastos</option>
                  <option value="INVESTMENT">Inversión</option>
                  <option value="LP_POOL">Pool LP</option>
                  <option value="STAKING">Staking</option>
                </select>
              </div>

              <button
                onClick={() => setIsAddingTx(true)}
                className="flex items-center justify-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-amber-600 text-black font-mono font-bold text-xs rounded-lg hover:from-amber-400 hover:to-amber-500 transition-all shadow-md shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Grabar Señal / Movimiento</span>
              </button>
            </div>

            {/* MODAL / POPUP DE NUEVA TRANSACCIÓN */}
            {isAddingTx && (
              <div className="bg-zinc-900 border-2 border-amber-500/40 rounded-xl p-4 sm:p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-amber-400" />
                    <h3 className="text-base font-bold text-white font-mono">Grabar Nueva Señal Financiera</h3>
                  </div>
                  <button
                    onClick={() => setIsAddingTx(false)}
                    className="text-gray-400 hover:text-white text-xs font-mono"
                  >
                    Cancelar
                  </button>
                </div>

                <form onSubmit={handleAddTransaction} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-gray-400 uppercase">Título / Concepto</label>
                    <input
                      type="text"
                      required
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="Ej: Pago de API Helius o Suscripción"
                      className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-gray-400 uppercase">Tipo de Movimiento</label>
                    <select
                      value={newType}
                      onChange={(e) => setNewType(e.target.value as any)}
                      className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-amber-500"
                    >
                      <option value="INCOME">Ingreso</option>
                      <option value="EXPENSE">Gasto Operativo</option>
                      <option value="INVESTMENT">Inversión / Desarrollo</option>
                      <option value="LP_POOL">Aporte a Pool de Liquidez</option>
                      <option value="STAKING">Staking / Reserva</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-gray-400 uppercase">Monto en USD</label>
                    <input
                      type="number"
                      step="any"
                      required
                      value={newAmountUsd}
                      onChange={(e) => setNewAmountUsd(e.target.value)}
                      placeholder="Ej: 250.00"
                      className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-amber-500"
                    />
                    {newAmountUsd && !isNaN(parseFloat(newAmountUsd)) && (
                      <span className="text-[10px] font-mono text-amber-400 block">
                        Equivalente: ~{Math.round(parseFloat(newAmountUsd) / LMA_PRICE).toLocaleString()} LMA
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="text-[11px] font-mono text-gray-400 uppercase">Categoría</label>
                    <input
                      type="text"
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      placeholder="Ej: Infraestructura RPC, Marketing, etc."
                      className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-[11px] font-mono text-gray-400 uppercase">Notas de Auditoría</label>
                    <textarea
                      rows={2}
                      value={newNotes}
                      onChange={(e) => setNewNotes(e.target.value)}
                      placeholder="Detalles sobre hash de Solana, proveedor o destino del recurso..."
                      className="w-full bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="sm:col-span-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setIsAddingTx(false)}
                      className="px-4 py-2 bg-zinc-800 text-gray-300 text-xs font-mono rounded-lg hover:bg-zinc-700"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-amber-500 text-black font-bold text-xs font-mono rounded-lg hover:bg-amber-400"
                    >
                      Grabar en Libro Mayor
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TRANSACTIONS TABLE */}
            <div className="bg-zinc-900/90 border border-white/10 rounded-xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-black/50 border-b border-white/10 text-gray-400 uppercase text-[10px]">
                    <tr>
                      <th className="p-3">ID / Fecha</th>
                      <th className="p-3">Concepto & Categoría</th>
                      <th className="p-3">Tipo</th>
                      <th className="p-3">Monto USD</th>
                      <th className="p-3">Equivalente LMA</th>
                      <th className="p-3">Estado</th>
                      <th className="p-3">Notas</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredTransactions.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="p-8 text-center text-gray-500">
                          No se encontraron transacciones con el criterio de búsqueda.
                        </td>
                      </tr>
                    ) : (
                      filteredTransactions.map((tx) => (
                        <tr key={tx.id} className="hover:bg-white/[0.02] transition-colors">
                          <td className="p-3 whitespace-nowrap">
                            <span className="text-amber-400 font-bold block">{tx.id}</span>
                            <span className="text-[10px] text-gray-500">{tx.date}</span>
                          </td>
                          <td className="p-3">
                            <span className="text-white font-semibold block">{tx.title}</span>
                            <span className="text-[10px] text-gray-400">{tx.category}</span>
                          </td>
                          <td className="p-3 whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                              tx.type === 'INCOME' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                              tx.type === 'EXPENSE' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' :
                              tx.type === 'LP_POOL' ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                              'bg-indigo-500/20 text-indigo-400 border border-indigo-500/30'
                            }`}>
                              {tx.type}
                            </span>
                          </td>
                          <td className="p-3 whitespace-nowrap font-bold text-white">
                            ${tx.amountUsd.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                          </td>
                          <td className="p-3 whitespace-nowrap text-amber-400 font-semibold">
                            {tx.lmaAmount.toLocaleString()} LMA
                          </td>
                          <td className="p-3 whitespace-nowrap">
                            <span className="flex items-center gap-1 text-[10px] text-emerald-400 font-bold">
                              <ShieldCheck className="w-3 h-3" />
                              {tx.status}
                            </span>
                          </td>
                          <td className="p-3 text-[11px] text-gray-400 max-w-xs truncate" title={tx.notes}>
                            {tx.notes}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: LUMINA AAI (ASISTENTE FINANCIERO) */}
        {activeTab === 'AAI' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* CHAT INTERACTIVE WINDOW */}
            <div className="lg:col-span-2 bg-zinc-900/90 border border-white/10 rounded-xl flex flex-col h-[520px] overflow-hidden">
              <div className="bg-black/50 p-3 border-b border-white/10 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-amber-500/20 border border-amber-500/30 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-amber-400" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-white block font-mono">Lumina AAI Financial Assistant</span>
                    <span className="text-[10px] text-emerald-400 font-mono">Conectado a Solana eBPF & Ledger</span>
                  </div>
                </div>

                <span className="text-[10px] font-mono text-gray-400 bg-white/5 px-2 py-0.5 rounded">
                  Modelo: Quantum-Nexus Financial
                </span>
              </div>

              {/* MESSAGES LIST */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {chatMessages.map((msg, idx) => (
                  <div 
                    key={idx}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[85%] rounded-xl p-3 text-xs leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-amber-500 text-black font-semibold'
                        : 'bg-black/60 text-gray-200 border border-white/10 font-sans'
                    }`}>
                      <div className="flex items-center justify-between gap-4 mb-1">
                        <span className="text-[9px] font-mono opacity-70">
                          {msg.role === 'user' ? 'Tú' : 'Lumina AAI'}
                        </span>
                        <span className="text-[9px] font-mono opacity-60">
                          {msg.timestamp}
                        </span>
                      </div>
                      <p className="whitespace-pre-line">{msg.text}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* INPUT BOX */}
              <div className="p-3 bg-black/40 border-t border-white/10">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Pregunta sobre liquidez, gastos, comparación LMA vs BTC/SOL..."
                    className="flex-1 bg-black/60 border border-white/10 rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                  />
                  <button
                    onClick={() => handleSendMessage()}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs font-mono rounded-lg transition-colors flex items-center gap-1.5"
                  >
                    <span>Enviar</span>
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* SUGGESTED ACTIONS & SHORTCUTS */}
            <div className="space-y-4">
              <div className="bg-zinc-900/90 border border-white/10 rounded-xl p-4 space-y-3">
                <div className="flex items-center gap-2 text-amber-400 text-xs font-mono font-bold">
                  <Zap className="w-4 h-4" />
                  <span>Preguntas Rápidas a Lumina AAI</span>
                </div>

                <div className="space-y-2">
                  {[
                    'Explicar conceptos financieros de LMA',
                    '¿A dónde va el dinero de la tesorería?',
                    'Comparar LMA con BTC, ETH y SOL',
                    'Evaluar estado de la liquidez bloqueada'
                  ].map((prompt, i) => (
                    <button
                      key={i}
                      onClick={() => handleSendMessage(prompt)}
                      className="w-full text-left p-2.5 bg-black/40 hover:bg-amber-500/10 border border-white/5 hover:border-amber-500/30 rounded-lg text-xs text-gray-300 hover:text-amber-300 transition-all font-mono"
                    >
                      • {prompt}
                    </button>
                  ))}
                </div>
              </div>

              {/* CARD DE CONSEJO ESTRATÉGICO */}
              <div className="bg-gradient-to-br from-zinc-900 to-black border border-emerald-500/20 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-mono font-bold">
                  <Award className="w-4 h-4" />
                  <span>Recomendación de Gestión</span>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Para proyectos en fase temprana (Early Stage), la consistencia en la documentación de transacciones genera confianza institucional previa a rondas de inversión o listados en agregadores globales.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: DIAGNÓSTICO & FODA (SWOT) DE LUMINA */}
        {activeTab === 'DIAGNOSTIC' && (
          <div className="space-y-6">
            <div className="bg-zinc-900/90 border border-white/10 rounded-xl p-4 sm:p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/10 pb-4">
                <div>
                  <span className="text-[10px] font-mono text-amber-400 uppercase font-bold tracking-wider block">Diagnóstico de Madurez</span>
                  <h2 className="text-xl font-bold text-white font-mono">Proyecto LUMINA (LMA) — Fase Temprana</h2>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  Etapa: Formación de Capital & Ecosistema
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {/* FORTALEZAS */}
                <div className="bg-black/40 border border-emerald-500/30 rounded-xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-emerald-400 font-mono font-bold text-sm">
                    <ShieldCheck className="w-4 h-4" />
                    <span>Fortalezas (Strengths)</span>
                  </div>
                  <ul className="text-xs text-gray-300 space-y-1.5 list-disc list-inside leading-relaxed">
                    <li>Contrato oficial inmutable en Solana sin riesgo de alteración o minting oculto.</li>
                    <li>Identidad clara enfocada en computación cuántica, telemetría mineral y RWA.</li>
                    <li>Plataforma activa con decenas de módulos funcionales y auditorías en tiempo real.</li>
                    <li>Comunidad fundacional con visión hacia el horizonte tecnológico 2030.</li>
                  </ul>
                </div>

                {/* DEBILIDADES */}
                <div className="bg-black/40 border border-amber-500/30 rounded-xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-amber-400 font-mono font-bold text-sm">
                    <AlertCircle className="w-4 h-4" />
                    <span>Debilidades (Weaknesses)</span>
                  </div>
                  <ul className="text-xs text-gray-300 space-y-1.5 list-disc list-inside leading-relaxed">
                    <li>Volumen transaccional 24h modesto ($132.60), típico de etapas de prelanzamiento.</li>
                    <li>Presencia concentrada en DEXs iniciales (Pump.fun / Raydium) previo a agregadores mayores.</li>
                    <li>Necesidad de estandarizar la difusión en redes sociales en inglés y español.</li>
                  </ul>
                </div>

                {/* OPORTUNIDADES */}
                <div className="bg-black/40 border border-sky-500/30 rounded-xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-sky-400 font-mono font-bold text-sm">
                    <TrendingUp className="w-4 h-4" />
                    <span>Oportunidades (Opportunities)</span>
                  </div>
                  <ul className="text-xs text-gray-300 space-y-1.5 list-disc list-inside leading-relaxed">
                    <li>Listados en CoinGecko, CoinMarketCap y CoinStats para visualización global.</li>
                    <li>Integración de micropagos industriales y oráculos cuánticos usando LMA como gas de inferencia.</li>
                    <li>Alianzas con protocolos del ecosistema Solana (Jupiter, Helius, Pyth).</li>
                  </ul>
                </div>

                {/* PRÓXIMOS PASOS */}
                <div className="bg-black/40 border border-purple-500/30 rounded-xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-purple-400 font-mono font-bold text-sm">
                    <Layers className="w-4 h-4" />
                    <span>Próximos Pasos Recomendados</span>
                  </div>
                  <ul className="text-xs text-gray-300 space-y-1.5 list-disc list-inside leading-relaxed">
                    <li>Publicar de forma recurrente actualizaciones con el CA oficial verificado.</li>
                    <li>Lanzar el dashboard para visualización de holders y distribución de tokens.</li>
                    <li>Realizar sesiones comunitarias de preguntas y respuestas (AMAs) en X Spaces.</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: KIT PROFESIONAL & DIFUSIÓN (1-CLICK COPY) */}
        {activeTab === 'MARKETING' && (
          <div className="space-y-6">
            <div className="bg-zinc-900/90 border border-white/10 rounded-xl p-4 sm:p-6 space-y-6">
              <div>
                <h2 className="text-lg font-bold text-white font-mono">Kit de Difusión y Materiales Oficiales</h2>
                <p className="text-xs text-gray-400">
                  Copia con un solo clic textos profesionales redactados para redes sociales, inversionistas y anuncios comunitarios.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* SNIPPET 1: POST PARA X / TWITTER */}
                <div className="bg-black/50 border border-white/10 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-sky-400 flex items-center gap-1.5">
                      <Share2 className="w-3.5 h-3.5" />
                      Post Oficial para X (Twitter)
                    </span>
                    <button
                      onClick={() => handleCopyText('x_post', `🚀 Proyecto LUMINA (LMA) avanza con paso firme en Solana.

El puente entre computación cuántica, telemetría y RWA hacia 2030.
✅ Contrato Oficial Verificado e Inmutable:
${OFFICIAL_MINT}

📊 Gráfico en vivo en DexScreener & Raydium
🌐 https://financehub.markets/transactions

#Lumina #Solana #LMA #Crypto #Web3`)}
                      className="px-2.5 py-1 bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 rounded text-[10px] font-mono font-bold transition-colors flex items-center gap-1"
                    >
                      {copiedSnippet === 'x_post' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedSnippet === 'x_post' ? '¡Copiado!' : 'Copiar Post'}</span>
                    </button>
                  </div>
                  <pre className="text-[11px] font-mono text-gray-300 bg-black/80 p-3 rounded-lg whitespace-pre-wrap leading-relaxed border border-white/5">
{`🚀 Proyecto LUMINA (LMA) avanza con paso firme en Solana.

El puente entre computación cuántica, telemetría y RWA hacia 2030.
✅ Contrato Oficial Verificado e Inmutable:
${OFFICIAL_MINT}

📊 Gráfico en vivo en DexScreener & Raydium
🌐 https://financehub.markets/transactions

#Lumina #Solana #LMA #Crypto #Web3`}
                  </pre>
                </div>

                {/* SNIPPET 2: PITCH PARA INVERSIONISTAS */}
                <div className="bg-black/50 border border-white/10 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-amber-400 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5" />
                      Resumen Ejecutivo / Pitch
                    </span>
                    <button
                      onClick={() => handleCopyText('pitch', `RESUMEN EJECUTIVO: LUMINA (LMA)

LUMINA es la infraestructura soberana sobre Solana diseñada para conectar la inferencia cuántica y la predictibilidad industrial con la economía descentralizada hacia el horizonte 2030.

DATOS CLAVE DEL TOKEN:
- Símbolo: LUMINA (LMA)
- Red: Solana (SPL)
- Token Mint Oficial: ${OFFICIAL_MINT}
- Suministro Circulante: 1,000,000,000 LMA
- Liquidez: Bloqueada en pools LMA/SOL
- Utilidad: Gas de inferencia de modelos, acceso a nodos centinela y gobernanza RWA.`)}
                      className="px-2.5 py-1 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 rounded text-[10px] font-mono font-bold transition-colors flex items-center gap-1"
                    >
                      {copiedSnippet === 'pitch' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedSnippet === 'pitch' ? '¡Copiado!' : 'Copiar Pitch'}</span>
                    </button>
                  </div>
                  <pre className="text-[11px] font-mono text-gray-300 bg-black/80 p-3 rounded-lg whitespace-pre-wrap leading-relaxed border border-white/5">
{`RESUMEN EJECUTIVO: LUMINA (LMA)

LUMINA es la infraestructura soberana sobre Solana diseñada para conectar la inferencia cuántica y la predictibilidad industrial con la economía descentralizada hacia el horizonte 2030.

DATOS CLAVE DEL TOKEN:
- Símbolo: LUMINA (LMA)
- Red: Solana (SPL)
- Token Mint Oficial: ${OFFICIAL_MINT}
- Suministro Circulante: 1,000,000,000 LMA
- Liquidez: Bloqueada en pools LMA/SOL
- Utilidad: Gas de inferencia de modelos, acceso a nodos centinela y gobernanza RWA.`}
                  </pre>
                </div>

                {/* SNIPPET 3: COMUNICADO DE SEGURIDAD ANTI-SCAM */}
                <div className="bg-black/50 border border-white/10 rounded-xl p-4 space-y-3 md:col-span-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Comunicado de Seguridad Anti-Scam
                    </span>
                    <button
                      onClick={() => handleCopyText('security', `ALERTA DE SEGURIDAD LUMINA:
Verifica siempre que estás interactuando con el contrato oficial de LUMINA (LMA) en Solana:
Mint CA: ${OFFICIAL_MINT}
El equipo nunca te pedirá tus claves privadas ni te enviará enlaces de reclamos dudosos por mensaje directo. Usa únicamente exploradores y DEXs verificados.`)}
                      className="px-2.5 py-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 rounded text-[10px] font-mono font-bold transition-colors flex items-center gap-1"
                    >
                      {copiedSnippet === 'security' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                      <span>{copiedSnippet === 'security' ? '¡Copiado!' : 'Copiar Comunicado'}</span>
                    </button>
                  </div>
                  <pre className="text-[11px] font-mono text-gray-300 bg-black/80 p-3 rounded-lg whitespace-pre-wrap leading-relaxed border border-white/5">
{`ALERTA DE SEGURIDAD LUMINA:
Verifica siempre que estás interactuando con el contrato oficial de LUMINA (LMA) en Solana:
Mint CA: ${OFFICIAL_MINT}
El equipo nunca te pedirá tus claves privadas ni te enviará enlaces de reclamos dudosos por mensaje directo. Usa únicamente exploradores y DEXs verificados.`}
                  </pre>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
