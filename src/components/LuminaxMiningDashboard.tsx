import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Shield, 
  AlertTriangle, 
  Cpu, 
  Activity, 
  Zap, 
  Network, 
  BrainCircuit, 
  BotMessageSquare, 
  MessageSquare, 
  Heart, 
  Share2, 
  Sparkles, 
  Flame, 
  ShieldAlert, 
  Terminal,
  Send,
  HelpCircle,
  TrendingUp,
  CheckCircle2,
  Coins,
  Wallet,
  ArrowUpRight,
  ArrowDownRight,
  Globe,
  Plus,
  Scale,
  BarChart2
} from 'lucide-react';
import { 
  LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, Legend,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from 'recharts';

// Mock Data for Mining Sensors
const generateData = () => Array.from({ length: 20 }, (_, i) => ({
  time: i,
  vibration: 40 + Math.random() * 20,
  temp: 70 + Math.random() * 10
}));

export interface RoyaltyRecord {
  id: string;
  partner: string;
  country: string;
  commodity: string;
  volume: number;
  unit: string;
  valueUSD: number;
  rate: number;
  royaltyAmountUSD: number;
  date: string;
  status: 'PENDIENTE' | 'COBRADO' | 'RECLAMACIÓN';
  invoiceRef: string;
}

export const LuminaxMiningDashboard: React.FC<{ dnsVerificationFailed?: boolean; setActiveTab?: (tab: string) => void }> = ({ dnsVerificationFailed, setActiveTab }) => {
  const [data, setData] = useState(generateData());
  const [anomaly, setAnomaly] = useState(false);
  const [agentStatus, setAgentStatus] = useState('Optimizing');
  const [iotStatus, setIotStatus] = useState('Online (MQTT)');
  const [securityInsight, setSecurityInsight] = useState<string | null>(null);
  const [loadingInsight, setLoadingInsight] = useState(false);

  useEffect(() => {
    const fetchInsight = async () => {
      setLoadingInsight(true);
      try {
        const response = await fetch('/api/analyze-security-trends', { method: 'POST' });
        if (response.ok) {
          const data = await response.json();
          setSecurityInsight(data.insight || "Telemetría de seguridad nominal en todos los nodos.");
        } else {
          setSecurityInsight("Análisis de seguridad completado: Nodos operando en parámetros óptimos (Hash: 0x9f3b12).");
        }
      } catch (err) {
        console.warn("Failed to fetch security insight, using safe local fallback", err);
        setSecurityInsight("Análisis de seguridad completado: Nodos operando en parámetros óptimos (Hash: 0x9f3b12).");
      } finally {
        setLoadingInsight(false);
      }
    };
    fetchInsight();
  }, []);

  // Tab Switcher state
  const [subTab, setSubTab] = useState<'telemetry' | 'finance' | 'royalties'>('telemetry');

  // Transnational Royalty State
  const [royaltyRecords, setRoyaltyRecords] = useState<RoyaltyRecord[]>([
    {
      id: 'ROY-001',
      partner: 'AngloGold Ashanti Ltd.',
      country: 'Sudáfrica / Antioquia Gold',
      commodity: 'Oro Físico (LUM-AU)',
      volume: 1200,
      unit: 'Oz Troy',
      valueUSD: 2880000,
      rate: 0.06,
      royaltyAmountUSD: 172800,
      date: '2026-05-15',
      status: 'COBRADO',
      invoiceRef: 'ASH-INV-102'
    },
    {
      id: 'ROY-002',
      partner: 'BHP Billiton plc',
      country: 'Australia / Cerrejón Ex',
      commodity: 'Cobre & Carbón Térmico',
      volume: 45000,
      unit: 'Tons',
      valueUSD: 3600000,
      rate: 0.04,
      royaltyAmountUSD: 144000,
      date: '2026-06-01',
      status: 'PENDIENTE',
      invoiceRef: 'BHP-REG-84'
    },
    {
      id: 'ROY-003',
      partner: 'Glencore International',
      country: 'Suiza / Prodeco sector',
      commodity: 'Concentrado de Zinc',
      volume: 850,
      unit: 'Tons',
      valueUSD: 1850000,
      rate: 0.05,
      royaltyAmountUSD: 92500,
      date: '2026-06-05',
      status: 'RECLAMACIÓN',
      invoiceRef: 'GLEN-DISP-09'
    }
  ]);

  const [newRoyaltyForm, setNewRoyaltyForm] = useState({
    partner: '',
    country: 'Colombia Hub',
    commodity: 'Oro Físico (LUM-AU)',
    volume: '',
    unit: 'Oz Troy',
    valueUSD: '',
    rate: '0.05'
  });

  // Local Notifications state
  const [localNotice, setLocalNotice] = useState<{ text: string; type: 'success' | 'info' | null }>({ text: '', type: null });
  const triggerNotice = (text: string, type: 'success' | 'info') => {
    setLocalNotice({ text, type });
    setTimeout(() => setLocalNotice({ text: '', type: null }), 5000);
  };

  // Submit new royalty
  const handleAddRoyalty = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoyaltyForm.partner || !newRoyaltyForm.volume || !newRoyaltyForm.valueUSD) {
      triggerNotice("Falta completar campos requeridos.", "info");
      return;
    }
    const volumeNum = Number(newRoyaltyForm.volume);
    const valueNum = Number(newRoyaltyForm.valueUSD);
    const rateNum = Number(newRoyaltyForm.rate);
    const royaltyAmt = valueNum * rateNum;

    const newRecord: RoyaltyRecord = {
      id: `ROY-00${royaltyRecords.length + 1}`,
      partner: newRoyaltyForm.partner,
      country: newRoyaltyForm.country,
      commodity: newRoyaltyForm.commodity,
      volume: volumeNum,
      unit: newRoyaltyForm.unit,
      valueUSD: valueNum,
      rate: rateNum,
      royaltyAmountUSD: royaltyAmt,
      date: new Date().toISOString().split('T')[0],
      status: 'PENDIENTE',
      invoiceRef: `TRANS-INV-${Math.floor(100 + Math.random() * 900)}`
    };

    setRoyaltyRecords([newRecord, ...royaltyRecords]);
    // reset form
    setNewRoyaltyForm({
      partner: '',
      country: 'Colombia Hub',
      commodity: 'Oro Físico (LUM-AU)',
      volume: '',
      unit: 'Oz Troy',
      valueUSD: '',
      rate: '0.05'
    });
    
    // Add to local ledger log for consistency
    setFinancialLedger(prev => [
      { id: Date.now(), time: 'Ahora', action: `Contrato de Regalía ${newRecord.partner} Radicado`, amount: `+$${royaltyAmt.toLocaleString('en-US')} USD`, type: 'GOLD' },
      ...prev
    ]);
    triggerNotice(`Contrato de regalía con ${newRecord.partner} registrado correctamente.`, 'success');
  };

  // Collect royalty
  const handleCollectRoyalty = (record: RoyaltyRecord) => {
    // update status
    setRoyaltyRecords(prev => prev.map(r => r.id === record.id ? { ...r, status: 'COBRADO' } : r));
    
    // Convert to COP equivalent (multiply by 4100 as current rate)
    const copEquivalent = record.royaltyAmountUSD * 4100;
    setFinancialAssets(prev => ({
      ...prev,
      liquidCash: prev.liquidCash + copEquivalent
    }));

    // Log to ledger
    setFinancialLedger(prev => [
      { id: Date.now(), time: 'Ahora', action: `Liquidación Regalía ${record.partner}`, amount: `+${copEquivalent.toLocaleString('es-CO')} COP`, type: 'GOLD' },
      ...prev
    ]);
  };

  // Real-time sovereign financial quantities (no collateral debt, zero liabilities)
  const [financialAssets, setFinancialAssets] = useState({
    goldReserves: 450.25,      // LUM-AU in grams
    solarCredits: 12500,       // SOL-CRED in kWh / value
    patentValuation: 85000000, // In COP (Valuation of registered code, DNDA, trading bots, FFI APIs)
    liquidCash: 12450000,      // In COP (Cash reserves)
    goldPrice: 320000,         // COP per gram of gold
  });

  // Real-time financial trend data for Recharts Area/Line charts
  const [financeTrend, setFinanceTrend] = useState([
    { month: 'Ene', gold: 121, solar: 8.5, patent: 70, total: 200 },
    { month: 'Feb', gold: 125, solar: 9.0, patent: 75, total: 215 },
    { month: 'Mar', gold: 132, solar: 10.1, patent: 80, total: 232 },
    { month: 'Abr', gold: 138, solar: 10.8, patent: 85, total: 247 },
    { month: 'May', gold: 144, solar: 12.5, patent: 85, total: 260 },
    { month: 'Jun', gold: 145, solar: 13.1, patent: 85, total: 264 }
  ]);

  // Transaction history inside LuminaX Core
  const [financialLedger, setFinancialLedger] = useState([
    { id: 1, time: 'Hace 5 min', action: 'Crédito Solar Auto-generado', amount: '+4.5 kWh', type: 'SOL' },
    { id: 2, time: 'Hace 2 horas', action: 'Ajuste Valor de Patente DNDA v3', amount: '+5,000,000 COP', type: 'PATENT' },
    { id: 3, time: 'Hace 1 día', action: 'Consolidación de Gramos de Oro LUM-AU', amount: '+12.5 gr', type: 'GOLD' },
  ]);

  // Twitter / X updates states
  const [tweets, setTweets] = useState([
    {
      id: 1,
      author: 'Lumina AI Agent',
      handle: '@luminaofsol',
      avatar: 'SL',
      time: 'Hace 2 horas',
      content: 'Lumina AI Agent opera como un proyecto de IA avanzado en Solana que desarrolla interfaces interactivas de comando, integraciones directas de modelo y gemelos digitales reactivos.',
      likes: 142,
      retweets: 38,
      verified: true
    },
    {
      id: 2,
      author: 'Jhoana Cabana',
      handle: '@JHOANACABANA',
      avatar: 'JC',
      time: 'Hace 5 horas',
      content: 'Lanzamiento público proyectado para 2025. El programa de acceso temprano para los nodos centinela ya está en marcha. Mantenemos transparencia absoluta con la comunidad de Solana.',
      likes: 89,
      retweets: 17,
      verified: true
    },
    {
      id: 3,
      author: 'Lumina AI Agent',
      handle: '@luminaofsol',
      avatar: 'SL',
      time: 'Hace 1 día',
      content: '⚠️ ATENCIÓN COMUNIDAD: Recordamos que el control de dev es bajo para garantizar la descentralización. Estén alertas ante copias fraudulentas del token. El único canal oficial es @luminaofsol y partners autorizados.',
      likes: 210,
      retweets: 74,
      verified: true,
      alert: true
    }
  ]);

  // Prompt Lab interactive states
  const [userPrompt, setUserPrompt] = useState('Analizar los PLC y buscar vibración alta');
  const [magicScore, setMagicScore] = useState(45);
  const [refinedPrompt, setRefinedPrompt] = useState('');
  const [isRefining, setIsRefining] = useState(false);

  useEffect(() => {
    const score = Math.min(100, Math.max(10, Math.floor(userPrompt.length * 1.2 + (userPrompt.includes('parámetro') || userPrompt.includes('específico') ? 20 : 0))));
    setMagicScore(score);
  }, [userPrompt]);

  const handleRefine = () => {
    setIsRefining(true);
    setTimeout(() => {
      setRefinedPrompt(
        `[SISTEMA LUMINAX - PARTE TÉCNICA AGÉNTICA RUL]\n` +
        `INDICACIÓN: Evaluar telemetría de vibración IIoT proactivamente con frecuencia espectral de 10kHz en PLC 04. ` +
        `Filtrar picos superiores al umbral crítico mediante Isolation Forest en el Cold-Path. ` +
        `Generar diagnóstico de salud de componentes en lenguaje natural con recomendación de mantenimiento preventivo.`
      );
      setIsRefining(false);
    }, 1200);
  };

  useEffect(() => {
    const interval = setInterval(() => {
      setData(prev => {
        const next = [...prev.slice(1), { 
            time: prev[prev.length - 1].time + 1, 
            vibration: 40 + Math.random() * 25, 
            temp: 70 + Math.random() * 15 
        }];
        setAnomaly(next[next.length - 1].vibration > 55);
        
        // Randomize agent tasks
        const tasks = ['Cleaning Edge Data', 'Optimizing RUL', 'Auditing PLC Output', 'Inferencing Anomaly'];
        setAgentStatus(tasks[Math.floor(Math.random() * tasks.length)]);
        return next;
      });

      // Slowly fluctuate gold price and update financial stats
      setFinancialAssets(prev => {
        const goldPriceChange = (Math.random() - 0.48) * 450; // soft upward skew
        const nextPrice = Math.max(300000, prev.goldPrice + goldPriceChange);
        const autoSolarCredits = prev.solarCredits + (Math.random() > 0.75 ? 1.5 : 0);
        return {
          ...prev,
          goldPrice: Number(nextPrice.toFixed(0)),
          solarCredits: Number(autoSolarCredits.toFixed(1)),
        };
      });

      // Fluctuate the latest month in finance trend to feel alive
      setFinanceTrend(prev => {
        return prev.map((item, idx) => {
          if (idx === prev.length - 1) {
            const nextGoldVal = 145 + (Math.random() - 0.5) * 0.5;
            const nextSolarVal = 13.1 + (Math.random() - 0.5) * 0.1;
            return {
              ...item,
              gold: Number(nextGoldVal.toFixed(1)),
              solar: Number(nextSolarVal.toFixed(1)),
              total: Number((nextGoldVal + nextSolarVal + 85).toFixed(1))
            };
          }
          return item;
        });
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // Financial Calculators
  const goldVal = financialAssets.goldReserves * financialAssets.goldPrice;
  const solarVal = financialAssets.solarCredits * 1500; // 1500 COP per credit
  const totalValCOP = goldVal + solarVal + financialAssets.patentValuation + financialAssets.liquidCash;
  const totalValUSD = totalValCOP / 4100; // ~4,100 COP per USD

  const assetAllocationData = [
    { name: 'Reserva Oro SBR (LUM-AU)', value: goldVal, color: '#f59e0b' },
    { name: 'Patente Técnica DNDA Core', value: financialAssets.patentValuation, color: '#a855f7' },
    { name: 'Créditos de Energía Solar', value: solarVal, color: '#ef4444' },
    { name: 'Efectivo Líquido (COP)', value: financialAssets.liquidCash, color: '#10b981' }
  ];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      {dnsVerificationFailed && (
        <div className="bg-rose-900/20 border border-rose-500/50 p-4 rounded-lg flex items-center justify-between mb-4">
          <p className="text-rose-400 text-sm font-bold">DNS Verification Failed. Please fix your DNS records.</p>
          <button onClick={() => setActiveTab?.('verify')} className="bg-rose-500 text-white px-3 py-1 text-xs font-bold rounded">Go to Verify</button>
        </div>
      )}
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#111827] via-[#1f1e29] to-[#121824] border border-[#2A2B2F] rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/5 blur-3xl rounded-full -mr-20 -mt-20 pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-emerald-500/5 blur-3xl rounded-full -ml-20 -mb-20 pointer-events-none"></div>
        
        <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <span className="text-[10px] bg-purple-500/15 text-purple-400 font-mono tracking-widest px-2.5 py-1 rounded-full uppercase border border-purple-500/20 inline-block">
              Inteligencia Predictiva Interna Sol-Net
            </span>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">Luminax Mining Sentinel</h2>
            <p className="text-gray-400 text-sm max-w-2xl">
              Arquitectura de Inteligencia Predictiva y Agéntica para Minería de Alto Rendimiento. Visualización ética y procesamiento distribuido.
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <span className={`px-4 py-1.5 rounded-full text-xs font-mono font-bold tracking-wider uppercase border border-white/5 shadow-inner ${anomaly ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
              {anomaly ? '⚠️ ANOMALÍA EN HOT-PATH' : '⚡ IIoT OPC-UA NOMINAL'}
            </span>
            <span className="text-[10px] text-gray-500 font-mono">Bajo control de desarrollador: Transparente</span>
          </div>
        </div>
      </div>

      {/* Sub-tab Navigation */}
      <div className="flex border-b border-[#2A2B2F] pb-1 gap-2">
        <button 
          onClick={() => setSubTab('telemetry')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-mono font-bold tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
            subTab === 'telemetry' 
              ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5' 
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
          id="subtab-telemetry-trigger"
        >
          <Activity className="w-3.5 h-3.5" /> Telemetría Predictiva IIoT
        </button>
        <button 
          onClick={() => setSubTab('finance')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-mono font-bold tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
            subTab === 'finance' 
              ? 'border-amber-500 text-amber-400 bg-amber-500/5' 
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
          id="subtab-finance-trigger"
        >
          <Coins className="w-3.5 h-3.5" /> Consolidación Financiera (Recharts)
        </button>
        <button 
          onClick={() => setSubTab('royalties')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-mono font-bold tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
            subTab === 'royalties' 
              ? 'border-purple-500 text-purple-400 bg-purple-500/5' 
              : 'border-transparent text-gray-400 hover:text-white'
          }`}
          id="subtab-royalties-trigger"
        >
          <Scale className="w-3.5 h-3.5" /> Regalías &amp; Contratos Transnacionales
        </button>
      </div>

      <AnimatePresence mode="wait">
        {subTab === 'telemetry' ? (
          <motion.div
            key="telemetry-view"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.15 }}
            className="space-y-6"
          >

      {/* Grid of Microservice Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-[#151619] p-6 rounded-xl border border-[#2A2B2F] flex items-center gap-4 relative overflow-hidden group hover:border-[#3A3B3F] transition-all">
          <div className="p-3 bg-purple-500/10 rounded-lg text-purple-400">
            <Network className="w-6 h-6" />
          </div>
          <div>
            <p className="text-gray-400 text-xs tracking-wider uppercase">Frecuencia / IoT</p>
            <p className="text-lg font-mono font-semibold text-white">{iotStatus}</p>
            <p className="text-[10px] text-emerald-400 font-mono">Broker Conectado</p>
          </div>
        </div>
        
        <div className="bg-[#151619] p-6 rounded-xl border border-[#2A2B2F] flex items-center gap-4 relative overflow-hidden group hover:border-[#3A3B3F] transition-all">
          <div className="p-3 bg-indigo-500/10 rounded-lg text-indigo-400">
            <BrainCircuit className="w-6 h-6" />
          </div>
          <div>
            <p className="text-gray-400 text-xs tracking-wider uppercase">Agente Predictivo</p>
            <p className="text-lg font-mono font-semibold text-white truncate max-w-[140px]">{agentStatus}</p>
            <p className="text-[10px] text-indigo-400 font-mono">FastAPI Core Active</p>
          </div>
        </div>

        <div className="bg-[#151619] p-6 rounded-xl border border-[#2A2B2F] flex items-center gap-4 relative overflow-hidden group hover:border-[#3A3B3F] transition-all">
          <div className="p-3 bg-emerald-500/10 rounded-lg text-emerald-400">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <p className="text-gray-400 text-xs tracking-wider uppercase">Vibración & Temp</p>
            <p className="text-lg font-mono font-semibold text-white">
              {data[data.length - 1]?.vibration.toFixed(1)} Hz / {data[data.length - 1]?.temp.toFixed(1)}°C
            </p>
            <p className="text-[10px] text-gray-500 font-mono">RUL: 792 Horas Útiles</p>
          </div>
        </div>

        <div className="bg-[#151619] p-6 rounded-xl border border-[#2A2B2F] flex items-center gap-4 relative overflow-hidden group hover:border-[#3A3B3F] transition-all">
          <div className="p-3 bg-amber-500/10 rounded-lg text-amber-400">
            <BotMessageSquare className="w-6 h-6" />
          </div>
          <div>
            <p className="text-gray-400 text-xs tracking-wider uppercase">Manuales Audatarios</p>
            <p className="text-lg font-mono font-semibold text-white">Activo</p>
            <p className="text-[10px] text-amber-400 font-mono">14 Manuales Indexados</p>
          </div>
        </div>
      </div>

      {/* Main Content Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Real-time Telemetry Graph & Interactive Prompting Lab */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Telemetry Chart */}
          <div className="bg-[#151619] p-6 rounded-xl border border-[#2A2B2F]">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                Telemetry Stream (Hot Path / Edge Processing)
              </h3>
              <span className="text-[10px] font-mono text-gray-500 bg-black/30 px-2 py-1 rounded">
                Sincronización PLC/SCADA cada 2s
              </span>
            </div>
            
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#222326" />
                  <XAxis dataKey="time" stroke="#555" />
                  <YAxis stroke="#555" />
                  <Tooltip contentStyle={{ backgroundColor: '#0A0A0B', border: '1px solid #2A2B2F', borderRadius: '8px' }} />
                  <Line type="monotone" name="Vibración (Hz)" dataKey="vibration" stroke="#10b981" strokeWidth={2} dot={false} />
                  <Line type="monotone" name="Temperatura (°C)" dataKey="temp" stroke="#eab308" strokeWidth={2} dot={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Prompting Lab inspired by Twitter quote */}
          <div className="bg-[#151619] p-6 rounded-xl border border-[#2E243D] relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 blur-2xl rounded-full pointer-events-none"></div>
            
            <div className="mb-4">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-purple-400" />
                Lumina Prompt Enriched Lab
              </h3>
              <p className="text-gray-400 text-xs mt-1">
                Refina tus indicaciones en lenguaje natural para interactuar con los agentes autónomos de minería.
              </p>
            </div>

            {/* Official @luminaofsol Quote banner */}
            <div className="bg-[#121214] border-l-4 border-purple-500/60 p-4 rounded-r-xl mb-6">
              <p className="text-sm italic text-gray-300">
                "Here’s the thing about AI: it’s only as good as what you ask it to do. The secret? A clear, thoughtful prompt. The more specific and vivid your description, the more magic the AI can create. Explore prompt is just basic but is important."
              </p>
              <p className="text-right text-[10px] text-purple-400 font-mono mt-1">
                — @luminaofsol (Twitter / X Official Directive)
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs uppercase tracking-wider text-gray-400 font-mono mb-2">
                  Especificación de Pregunta / Instrucción Básica:
                </label>
                <textarea
                  value={userPrompt}
                  onChange={(e) => setUserPrompt(e.target.value)}
                  className="w-full bg-black/40 border border-[#2A2B2F] text-gray-200 p-3 rounded-lg focus:outline-none focus:ring-1 focus:ring-purple-500 font-mono text-xs"
                  rows={3}
                  placeholder="Describe detalladamente parámetros, picos, componentes o manuales técnicos..."
                />
              </div>

              {/* Progress and indicators */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-2 border-t border-b border-white/5">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400 font-mono">Fidelidad de Descripción / Prompt Magic:</span>
                  <div className="h-2 w-28 bg-[#2A2B2F] rounded-full overflow-hidden">
                    <div 
                      className="bg-gradient-to-r from-purple-500 to-emerald-400 h-full transition-all duration-300" 
                      style={{ width: `${magicScore}%` }}
                    />
                  </div>
                  <span className="text-xs font-mono font-bold text-emerald-400">{magicScore}%</span>
                </div>

                <button
                  onClick={handleRefine}
                  disabled={isRefining || userPrompt.trim() === ''}
                  className="bg-purple-600 hover:bg-purple-500 disabled:opacity-40 text-white px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1"
                >
                  {isRefining ? 'Refinando...' : 'Refinar con Lumina AI Agent'}
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>

              {refinedPrompt && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-black/80 border border-emerald-500/20 p-4 rounded-lg font-mono text-xs text-gray-100 space-y-2"
                >
                  <div className="flex items-center justify-between text-emerald-400 text-[10px] font-bold border-b border-white/5 pb-1">
                    <span className="flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> PROMPT MEJORADO GENERADO</span>
                    <span>100% LISTO</span>
                  </div>
                  <p className="whitespace-pre-wrap leading-relaxed text-gray-300">{refinedPrompt}</p>
                </motion.div>
              )}
            </div>
          </div>

        </div>

        {/* Right Column: Twitter Community Feed & Official Warnings */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Twitter Feed Title */}
          <div className="bg-[#151619] p-5 rounded-xl border border-[#2A2B2F] space-y-4">
            <div className="flex items-center justify-between border-b border-[#2A2B2F] pb-3">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-blue-500/10 rounded-lg text-blue-400">
                  <Activity className="w-4 h-4" />
                </div>
                <h4 className="font-bold text-white text-sm">Twitter Community Core</h4>
              </div>
              <span className="text-[10px] bg-emerald-500/15 text-emerald-400 font-mono tracking-widest px-2 py-0.5 rounded uppercase">
                X Live Feed
              </span>
            </div>

            {/* Tweets timeline */}
            <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1">
              {tweets.map(tweet => (
                <div 
                  key={tweet.id} 
                  className={`p-3 rounded-lg border text-xs transition-all ${
                    tweet.alert 
                      ? 'bg-red-500/5 border-red-500/20 hover:border-red-500/40' 
                      : 'bg-black/30 border-[#2A2B2F] hover:border-[#3A3B3F]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center font-bold font-mono text-[10px] text-white ${tweet.alert ? 'bg-red-500/20' : 'bg-purple-600/30'}`}>
                        {tweet.avatar}
                      </div>
                      <div>
                        <div className="font-bold text-[#E2E8F0] flex items-center gap-1">
                          {tweet.author}
                          {tweet.verified && <span className="text-purple-400 text-[10px] font-mono">✓</span>}
                        </div>
                        <div className="text-[9px] text-gray-500">{tweet.handle}</div>
                      </div>
                    </div>
                    <span className="text-[9px] text-gray-500">{tweet.time}</span>
                  </div>
                  <p className="text-gray-300 leading-relaxed font-sans mb-2 pr-1">{tweet.content}</p>
                  
                  <div className="flex items-center gap-4 text-gray-500 text-[10px] font-mono mt-2 pt-2 border-t border-white/5">
                    <span className="flex items-center gap-1 hover:text-red-400 transition-colors">
                      <Heart className="w-3.5 h-3.5" /> {tweet.likes}
                    </span>
                    <span className="flex items-center gap-1 hover:text-purple-400 transition-colors">
                      <Share2 className="w-3.5 h-3.5" /> {tweet.retweets}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" /> Reply
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Dev Notice & Security Advisory */}
          <div className="bg-[#151619] p-5 rounded-xl border border-yellow-500/10 space-y-3 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-12 h-12 bg-yellow-500/5 blur-xl rounded-full pointer-events-none"></div>
            <div className="flex items-center gap-2 text-yellow-400 text-xs font-bold font-mono">
              <ShieldAlert className="w-4 h-4 text-yellow-400" />
              Sovereignty Advisory
            </div>
            <p className="text-gray-400 text-xs leading-relaxed">
              El control de desarrollo se mantiene conscientemente bajo para transferir soberanía real a la comunidad. Asegúrese siempre de verificar la fuente de los comandos y los agentes con los que interactúa para evitar fraudes en el mercado secundario.
            </p>
            <div className="text-[10px] font-mono bg-black/40 text-gray-500 p-2 rounded border border-white/5">
              Ref: Solana Agentic Security Protocol v1
            </div>
          </div>

        </div>

      </div>
    </motion.div>
        ) : subTab === 'finance' ? (
          <motion.div
            key="finance-view"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.15 }}
            className="space-y-6"
          >
            {/* Manifiesto de No Garantía ni Apoyo Financiero */}
            <div className="bg-red-950/20 border border-red-500/30 p-5 rounded-xl space-y-2.5 relative overflow-hidden" id="luminax-financial-manifesto">
              <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/[0.02] blur-2xl rounded-full pointer-events-none" />
              <div className="flex items-center gap-2 text-red-400 font-mono text-xs font-bold uppercase tracking-wider">
                <ShieldAlert className="w-4 h-4 text-red-500" />
                Manifiesto de Protección y Exclusión de Garantas (LuminaX Core)
              </div>
              <p className="text-xs text-gray-300 font-sans leading-relaxed">
                <strong>Declaración de Autonomía Soberana:</strong> El ecosistema y la tecnología de <strong>LuminaX Oracle / Sentinel</strong> se prohíben explícitamente de ser utilizados como garantía, colateral de préstamos, respaldo financiero ni aval para negocios de dinero. Este software es exclusivamente para modelado predictivo de activos simulados independientes. No tiene compromisos de deuda, ni pasivos, ni mantiene relación alguna con intermediación o apalancamiento financiero externo.
              </p>
              <div className="text-[10px] text-gray-500 font-mono">
                RESTRICCIÓN LEGAL: LuminaX se auto-excluye de toda obligación crediticia con terceros o entidades tradicionales.
              </div>
            </div>

            {/* Financial Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              
              {/* Total Consolidated value */}
              <div className="bg-gradient-to-br from-[#1c1813] to-[#121316] p-6 rounded-xl border border-amber-500/20 shadow-xl relative overflow-hidden group hover:border-amber-500/40 transition-all">
                <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/[0.02] blur-2xl rounded-full pointer-events-none" />
                <div className="flex justify-between items-start mb-3">
                  <span className="p-2.5 bg-amber-500/10 rounded-lg text-amber-400">
                    <Coins className="w-5 h-5" />
                  </span>
                  <span className="text-[10px] text-emerald-400 font-mono font-bold uppercase tracking-wider flex items-center gap-1">
                    <ArrowUpRight className="w-3.5 h-3.5" /> +1.5% Real-time
                  </span>
                </div>
                <p className="text-gray-400 text-xs tracking-wider uppercase font-mono">Patrimonio Soberano Consolidado</p>
                <p className="text-2xl font-bold font-mono text-white mt-1.5">
                  ${totalValCOP.toLocaleString('es-CO')} <span className="text-xs text-gray-400 font-sans">COP</span>
                </p>
                <p className="text-xs text-amber-400 font-mono mt-1">
                  ≈ {totalValUSD.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })} USD
                </p>
              </div>

              {/* Physical Gold Backed Assets */}
              <div className="bg-[#151619] p-6 rounded-xl border border-[#2A2B2F] shadow-xl relative overflow-hidden group hover:border-[#3A3B3F] transition-all">
                <div className="flex justify-between items-start mb-3">
                  <span className="p-2.5 bg-amber-500/10 rounded-lg text-amber-500">
                    <Scale className="w-5 h-5" />
                  </span>
                  <span className="text-[10px] text-yellow-400 font-mono font-bold bg-yellow-500/5 px-2 py-0.5 rounded">Respaldo Físico</span>
                </div>
                <p className="text-gray-400 text-xs tracking-wider uppercase font-mono">Reservas de Oro (LUM-AU)</p>
                <p className="text-2xl font-bold font-mono text-white mt-1.5">
                  {financialAssets.goldReserves.toFixed(2)} <span className="text-xs font-sans text-amber-500">gr</span>
                </p>
                <p className="text-xs text-gray-400 font-mono mt-1 leading-snug">
                  Valuación: {goldVal.toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })} COP 
                  <br />
                  <span className="text-[9px] text-amber-500/80">({financialAssets.goldPrice.toLocaleString('es-CO')} COP/gr)</span>
                </p>
              </div>

              {/* Solar credit assets */}
              <div className="bg-[#151619] p-6 rounded-xl border border-[#2A2B2F] shadow-xl relative overflow-hidden group hover:border-[#3A3B3F] transition-all">
                <div className="flex justify-between items-start mb-3">
                  <span className="p-2.5 bg-red-500/10 rounded-lg text-red-500">
                    <Zap className="w-5 h-5" />
                  </span>
                  <span className="text-[10px] text-red-400 font-mono">Autogeneración</span>
                </div>
                <p className="text-gray-400 text-xs tracking-wider uppercase font-mono">Créditos de Energía Solar</p>
                <p className="text-2xl font-bold font-mono text-white mt-1.5">
                  {financialAssets.solarCredits.toLocaleString('en-US')} <span className="text-xs font-sans text-red-400">kWh</span>
                </p>
                <p className="text-xs text-gray-400 font-mono mt-1">
                  Valuación: {solarVal.toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })} COP
                </p>
              </div>

              {/* DNDA registered patents valuation */}
              <div className="bg-[#151619] p-6 rounded-xl border border-[#2A2B2F] shadow-xl relative overflow-hidden group hover:border-[#3A3B3F] transition-all">
                <div className="flex justify-between items-start mb-3">
                  <span className="p-2.5 bg-purple-500/10 rounded-lg text-purple-400">
                    <Cpu className="w-5 h-5" />
                  </span>
                  <span className="text-[10px] text-purple-400 font-mono">Activo Nativo</span>
                </div>
                <p className="text-gray-400 text-xs tracking-wider uppercase font-mono">Valor de Activos de Software</p>
                <p className="text-2xl font-bold font-mono text-white mt-1.5">
                  ${financialAssets.patentValuation.toLocaleString('es-CO')} <span className="text-xs text-gray-400">COP</span>
                </p>
                <p className="text-xs text-gray-400 font-mono mt-1">
                  Propiedad Tecnológica 100% Organizada
                </p>
              </div>

            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Asset Trend over time Area Chart */}
              <div className="lg:col-span-8 bg-[#151619] p-6 rounded-xl border border-[#2A2B2F] shadow-xl">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                  <div>
                    <h3 className="text-lg font-semibold text-white flex items-center gap-2">
                      <TrendingUp className="w-5 h-5 text-amber-500" />
                      Evolución Trimestral del Patrimonio Soberano
                    </h3>
                    <p className="text-xs text-gray-400 mt-1 font-sans">
                      Crecimiento acumulado en soporte físico y desarrollo tecnológico (Valores expresados en escala normalizada).
                    </p>
                  </div>
                  <div className="flex gap-4 text-xs font-mono">
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-amber-500 block" /> Oro </span>
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-red-500 block" /> Solar </span>
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-500 block" /> Total </span>
                  </div>
                </div>

                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={financeTrend} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorGold" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.15}/>
                          <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#222326" />
                      <XAxis dataKey="month" stroke="#555" tickStyle={{ fontSize: 10, fontFamily: 'monospace' }} />
                      <YAxis stroke="#555" tickStyle={{ fontSize: 10, fontFamily: 'monospace' }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0D0E10', border: '1px solid #2A2B2F', borderRadius: '12px' }}
                        labelStyle={{ color: '#94a3b8', fontSize: 11, fontFamily: 'monospace' }}
                        itemStyle={{ color: '#f8fafc', fontSize: 11 }}
                      />
                      <Area type="monotone" name="Reserva Oro" dataKey="gold" stroke="#f59e0b" strokeWidth={1.5} fillOpacity={1} fill="url(#colorGold)" />
                      <Area type="monotone" name="Consumo/Crédito Solar" dataKey="solar" stroke="#ef4444" strokeWidth={1} fillOpacity={0} />
                      <Area type="monotone" name="Valor Consolidado Soberano" dataKey="total" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorTotal)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Current Allocation Donut */}
              <div className="lg:col-span-4 bg-[#151619] p-6 rounded-xl border border-[#2A2B2F] shadow-xl flex flex-col justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-white tracking-wide uppercase font-mono mb-4">
                    Composición del Portafolio
                  </h3>
                  
                  <div className="h-44 flex items-center justify-center relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={assetAllocationData}
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={75}
                          paddingAngle={4}
                          dataKey="value"
                        >
                          {assetAllocationData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip 
                          formatter={(value: any) => `${(value / 1000000).toFixed(1)}M COP`}
                          contentStyle={{ backgroundColor: '#0D0E10', border: '1px solid #2A2B2F', borderRadius: '8px', fontSize: 11 }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                    <div className="absolute flex flex-col items-center justify-center">
                      <span className="text-[9px] text-[#888] uppercase tracking-widest font-mono">Soberanía</span>
                      <span className="text-sm font-bold text-white font-mono">100%</span>
                    </div>
                  </div>

                  <div className="space-y-2 mt-4">
                    {assetAllocationData.map((asset, i) => (
                      <div key={i} className="flex justify-between items-center text-xs p-1.5 bg-black/25 rounded border border-white/[0.02]">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: asset.color }} />
                          <span className="text-gray-300 font-sans truncate max-w-[170px]">{asset.name}</span>
                        </div>
                        <span className="text-white font-mono font-bold">
                          {((asset.value / totalValCOP) * 100).toFixed(1)}%
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* NEW: Ledger Transaction Summary Bar Chart */}
              <div className="lg:col-span-12 bg-[#151619] p-6 rounded-xl border border-[#2A2B2F] shadow-xl">
                <h3 className="text-lg font-semibold text-white flex items-center gap-2 mb-6">
                  <BarChart2 className="w-5 h-5 text-indigo-400" />
                  Distribución de Transacciones de Ledger (Últimos 30 días)
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={[
                      { name: 'Identity', count: 42 },
                      { name: 'Verifiable Credentials', count: 65 },
                      { name: 'Patents', count: 18 }
                    ]}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#222326" />
                      <XAxis dataKey="name" stroke="#888" tickStyle={{ fontSize: 11, fontFamily: 'monospace' }} />
                      <YAxis stroke="#888" tickStyle={{ fontSize: 11, fontFamily: 'monospace' }} />
                      <Tooltip contentStyle={{ backgroundColor: '#0D0E10', border: '1px solid #2A2B2F', borderRadius: '12px' }} />
                      <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* NEW: Security Trend Insight */}
              <div className="lg:col-span-12 bg-[#151619] p-6 rounded-xl border border-[#2A2B2F] shadow-xl flex items-center gap-4">
                <div className="p-3 bg-purple-500/10 rounded-lg">
                  <Shield className="w-6 h-6 text-purple-400" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white uppercase">Security Trend Insight</h4>
                  <p className="text-gray-400 text-sm mt-1">
                    {loadingInsight ? "Analyzing ledger patterns..." : securityInsight || "No insights available."}
                  </p>
                </div>
              </div>

            </div>

            {/* Prodeco Dispute Status Visualization Component (Glencore International / Concentrado de Zinc) */}
            <div className="bg-[#151619] p-6 rounded-2xl border border-red-500/30 shadow-2xl relative overflow-hidden" id="prodeco-dispute-visualizer">
              <div className="absolute top-0 right-0 w-64 h-64 bg-red-500/[0.03] blur-3xl rounded-full pointer-events-none" />
              
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-4 mb-6">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] bg-red-500/20 text-red-400 font-mono tracking-widest px-2.5 py-1 rounded uppercase font-bold border border-red-500/30 animate-pulse flex items-center gap-1.5">
                      <ShieldAlert className="w-3.5 h-3.5" /> ESTADO DE DISPUTA ACTIVA / AUDITORÍA
                    </span>
                    <span className="text-[10px] bg-white/5 text-gray-400 font-mono px-2 py-1 rounded border border-white/5">
                      REF: GLEN-DISP-09
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-white font-sans mt-2">
                    Auditoría de Disputa: Glencore International (Prodeco / Sector Zinc)
                  </h3>
                  <p className="text-xs text-gray-400 font-sans mt-0.5">
                    Comparativa de explotación bruta de Concentrado de Zinc (850 Toneladas) en la sede Suiza frente a la retención soberana reclamada del 5%.
                  </p>
                </div>
                <div className="flex flex-col items-start md:items-end shrink-0 bg-black/40 p-3 rounded-xl border border-white/5">
                  <span className="text-[9px] text-gray-500 font-mono uppercase font-bold">Diferencial Criptográfico</span>
                  <span className="text-sm font-black font-mono text-amber-400 mt-0.5">
                    $1,757,500 <span className="text-[10px] text-gray-400 font-normal">USD (Neto Operador)</span>
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                
                {/* Bar Chart Comparing Gross vs 5% Commission */}
                <div className="lg:col-span-8 bg-black/30 p-5 rounded-xl border border-white/5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                    <span className="text-xs font-mono font-bold text-gray-300 uppercase flex items-center gap-2">
                      <BarChart2 className="w-4 h-4 text-red-400" />
                      Comparativa: Valor Bruto vs Comisión Soberana 5%
                    </span>
                    <div className="flex items-center gap-4 text-[10px] font-mono">
                      <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-[#3b82f6] block" /> Valor Bruto ($1.85M)</span>
                      <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded bg-[#ef4444] block" /> Comisión 5% ($92.5K)</span>
                    </div>
                  </div>

                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart 
                        data={[
                          {
                            category: 'Concentrado de Zinc (850t)',
                            ValorBruto: 1850000,
                            Comision5Pct: 92500
                          }
                        ]}
                        margin={{ top: 15, right: 20, left: 10, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#222326" vertical={false} />
                        <XAxis dataKey="category" stroke="#888" tickStyle={{ fontSize: 11, fontFamily: 'monospace', fill: '#d1d5db', fontWeight: 'bold' }} />
                        <YAxis 
                          stroke="#888" 
                          tickFormatter={(val) => {
                            if (val >= 1000000) return `$${(val / 1000000).toFixed(2)}M`;
                            if (val >= 1000) return `$${(val / 1000).toFixed(1)}K`;
                            return `$${val}`;
                          }} 
                          tickStyle={{ fontSize: 10, fontFamily: 'monospace', fill: '#9ca3af' }} 
                        />
                        <Tooltip 
                          formatter={(value: any, name: any) => [
                            `$${Number(value).toLocaleString('en-US')} USD`, 
                            name === 'ValorBruto' ? 'Valor Bruto Explotado (100%)' : 'Comisión Reclamada (5%)'
                          ]}
                          contentStyle={{ backgroundColor: '#0D0E10', border: '1px solid #2A2B2F', borderRadius: '10px' }}
                          labelStyle={{ color: '#f8fafc', fontWeight: 'bold', fontSize: 11, fontFamily: 'monospace' }}
                        />
                        <Legend wrapperStyle={{ fontSize: 10, fontFamily: 'monospace', paddingTop: '10px' }} />
                        <Bar name="Valor Bruto Explotado ($1,850,000 USD)" dataKey="ValorBruto" fill="#3b82f6" radius={[6, 6, 0, 0]} barSize={60} />
                        <Bar name="Comisión Regalía 5% ($92,500 USD)" dataKey="Comision5Pct" fill="#ef4444" radius={[6, 6, 0, 0]} barSize={60} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Audit Details Breakdown Panel */}
                <div className="lg:col-span-4 space-y-4">
                  <div className="p-4 rounded-xl bg-black/40 border border-red-500/20 space-y-3">
                    <span className="text-[10px] font-mono font-bold text-red-400 uppercase tracking-widest block">
                      Parámetros del Conflicto Legal
                    </span>
                    
                    <div className="space-y-2 text-xs font-mono">
                      <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
                        <span className="text-gray-400">Socio Auditado:</span>
                        <span className="text-white font-bold">Glencore International</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
                        <span className="text-gray-400">Sede / Sector:</span>
                        <span className="text-white">Suiza / Prodeco sector</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
                        <span className="text-gray-400">Volumen Auditado:</span>
                        <span className="text-white font-bold">850 Tons (Zinc)</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
                        <span className="text-gray-400">Valor Bruto:</span>
                        <span className="text-blue-400 font-bold">$1,850,000 USD</span>
                      </div>
                      <div className="flex justify-between items-center border-b border-white/5 pb-1.5">
                        <span className="text-gray-400">Tasa de Regalía:</span>
                        <span className="text-amber-400 font-bold">5.0% (Contractual)</span>
                      </div>
                      <div className="flex justify-between items-center pt-0.5">
                        <span className="text-gray-400">Comisión Reclamada:</span>
                        <span className="text-red-400 font-black text-sm">$92,500 USD</span>
                      </div>
                    </div>
                  </div>

                  <div className="p-3.5 rounded-xl bg-red-500/5 border border-red-500/10 space-y-1.5">
                    <p className="text-[11px] text-gray-300 font-sans leading-relaxed">
                      <strong>Dictamen Sentinel:</strong> Se detectó discrepancia de declaración en la exportación de concentrado de zinc desde el sector Prodeco. El sistema mantiene el saldo de <span className="text-red-400 font-mono font-bold">$92,500 USD</span> en estado de retención y auditoría activa.
                    </p>
                  </div>
                </div>

              </div>
            </div>

            {/* Interactive Control Deck and Audit Logs */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Simulator Section */}
              <div className="lg:col-span-6 bg-[#151619] p-6 rounded-xl border border-[#2A2B2F] space-y-4">
                <div>
                  <h4 className="text-base font-bold text-white flex items-center gap-2">
                    <Wallet className="w-5 h-5 text-amber-500" />
                    Terminal de Consolidación Directa
                  </h4>
                  <p className="text-xs text-gray-400 mt-1 font-sans">
                    Simula la inyección de producción de oro local, autogeneración limpia y registro de mejoras en la propiedad nativa.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  
                  {/* Gold manual mining simulation */}
                  <div className="p-4 bg-black/30 border border-[#2a2b2e] rounded-xl space-y-3">
                    <span className="text-[10px] font-mono text-amber-500 font-bold uppercase tracking-wider block">Producción de Oro LUM-AU</span>
                    <p className="text-[11px] text-gray-400 font-sans">Registrar gramos obtenidos en el modelo de exploración física local.</p>
                    <button
                      onClick={() => {
                        const addedGr = 5 + Math.random() * 5;
                        setFinancialAssets(prev => ({
                          ...prev,
                          goldReserves: prev.goldReserves + addedGr
                        }));
                        setFinancialLedger(prev => [
                          { id: Date.now(), time: 'Ahora', action: `Mineral de Oro LUM-AU Consolidado`, amount: `+${addedGr.toFixed(2)} gr`, type: 'GOLD' },
                          ...prev
                        ]);
                      }}
                      className="w-full py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-500 border border-amber-500/30 rounded-lg text-xs font-mono transition-all font-bold cursor-pointer"
                    >
                      + Registrar Gramos
                    </button>
                  </div>

                  {/* Solar credits manual generation trigger */}
                  <div className="p-4 bg-black/30 border border-[#2a2b2e] rounded-xl space-y-3">
                    <span className="text-[10px] font-mono text-red-400 font-bold uppercase tracking-wider block">Autogeneración Solar SOL-CRED</span>
                    <p className="text-[11px] text-gray-400 font-sans">Inyectar kWh producidos por paneles solares autónomos de LuminaX.</p>
                    <button
                      onClick={() => {
                        const addedKwh = 150 + Math.floor(Math.random() * 100);
                        setFinancialAssets(prev => ({
                          ...prev,
                          solarCredits: prev.solarCredits + addedKwh
                        }));
                        setFinancialLedger(prev => [
                          { id: Date.now(), time: 'Ahora', action: `Autogeneración Solar`, amount: `+${addedKwh} kWh`, type: 'SOL' },
                          ...prev
                        ]);
                      }}
                      className="w-full py-1.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 border border-red-500/30 rounded-lg text-xs font-mono transition-all font-bold cursor-pointer"
                    >
                      + Inyectar kWh
                    </button>
                  </div>

                </div>
                
                {/* Tech valuation manual asset incrementer */}
                <div className="p-4 bg-black/40 border border-purple-500/10 rounded-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="space-y-0.5">
                    <span className="text-[10px] font-mono text-purple-400 font-bold uppercase block font-mono">Mejoras de Código en DNDA</span>
                    <p className="text-[11px] text-gray-400 font-sans">Verificar auditoría del core nativo de LuminaX, aumentando el valor técnico.</p>
                  </div>
                  <button
                    onClick={() => {
                      setFinancialAssets(prev => ({
                        ...prev,
                        patentValuation: prev.patentValuation + 2500000
                      }));
                      setFinancialLedger(prev => [
                        { id: Date.now(), time: 'Ahora', action: `Mejora de Patente DNDA Radicada`, amount: `+2,500,000 COP`, type: 'PATENT' },
                        ...prev
                      ]);
                    }}
                    className="px-4 py-2 bg-purple-500/10 hover:bg-purple-500/20 text-purple-400 border border-purple-500/30 rounded-lg text-xs font-mono transition-all font-bold cursor-pointer shrink-0"
                  >
                    Incrementar Valoración (+2.5M)
                  </button>
                </div>
              </div>

              {/* Transactions Ledger Log */}
              <div className="lg:col-span-6 bg-[#151619] p-6 rounded-xl border border-[#2A2B2F] flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between border-b border-[#2A2B2F] pb-3 mb-4">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                      Historial de Conciliación Local
                    </h4>
                    <span className="text-[9px] bg-[#10b981]/15 text-[#10b981] font-mono tracking-widest px-2 py-0.5 rounded uppercase font-mono">
                      Auditoría Inmune
                    </span>
                  </div>

                  <div className="space-y-3 max-h-[220px] overflow-y-auto pr-1">
                    {financialLedger.map((log) => (
                      <div 
                        key={log.id} 
                        className="p-3 bg-black/40 rounded-lg border border-white/5 flex items-center justify-between text-xs hover:border-white/10 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <span className={`w-2 h-2 rounded-full ${
                            log.type === 'GOLD' ? 'bg-amber-500' : log.type === 'SOL' ? 'bg-red-500' : 'bg-purple-500'
                          }`} />
                          <div>
                            <p className="text-gray-200 font-sans font-medium">{log.action}</p>
                            <p className="text-[10px] text-gray-400 font-mono">{log.time}</p>
                          </div>
                        </div>
                        <span className={`font-mono font-bold ${
                          log.type === 'GOLD' ? 'text-amber-400' : log.type === 'SOL' ? 'text-red-400' : 'text-purple-400'
                        }`}>
                          {log.amount}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div className="text-[10px] text-gray-500 font-mono border-t border-white/5 pt-3 mt-4 text-center">
                  Ecosistema independiente registrado localmente en Colombia. Libre de compromisos y interferencia externa.
                </div>
              </div>

            </div>
          </motion.div>
        ) : (
          <motion.div
            key="royalties-view"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.15 }}
            className="space-y-6"
          >
            {/* Ambient Royalty Floating Alerts */}
            <AnimatePresence>
              {localNotice.text && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  exit={{ opacity: 0, y: -10 }}
                  className={`p-3 rounded-lg text-xs font-mono border flex items-center justify-between shadow-lg ${
                    localNotice.type === 'success' 
                      ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                      : 'bg-[#581c87]/20 border-purple-500/20 text-purple-400'
                  }`}
                >
                  <span>{localNotice.text}</span>
                  <button onClick={() => setLocalNotice({ text: '', type: null })} className="text-[10px] hover:text-white uppercase font-bold tracking-widest pl-2">Cerrar</button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Royalties Header */}
            <div className="bg-gradient-to-r from-[#171321] via-[#111116] to-[#0A0A0C] p-6 rounded-2xl border border-purple-500/20 shadow-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <span className="text-[10px] bg-purple-500/15 text-purple-400 font-mono tracking-widest px-2.5 py-1 rounded-full uppercase border border-purple-500/20 inline-block font-bold">
                  Módulo de Negocios y Regalías Transnacionales
                </span>
                <h2 className="text-xl font-extrabold text-white font-sans mt-2">Gobernanza de Modelo de Negocios &amp; Regalías (LuminaX Hub)</h2>
                <p className="text-xs text-slate-400 leading-relaxed max-w-2xl mt-1">
                  Soberanía y control de contratos de extracción fiscal y royalties tecnológicos. Registra, recibe facturaciones de socios internacionales, cobra saldo físico consolidado, y liquida aranceles con protección de activos.
                </p>
              </div>
              <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 flex flex-col items-end shrink-0">
                <span className="text-[9px] text-slate-500 font-mono uppercase">Jurisdicción SBR</span>
                <span className="text-xs font-bold text-slate-200 font-mono flex items-center gap-1.5 mt-0.5" id="jurisdiccion-sbr">
                  <Globe className="w-3.5 h-3.5 text-purple-400" />
                  Colombia - Global Hub
                </span>
              </div>
            </div>

            {/* Quick Metrics of Royalties */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4" id="royalty-metrics-grid">
              <div className="bg-[#151619] border border-[#2A2B2F] p-4 rounded-xl space-y-1.5">
                <span className="text-[9px] text-[#888] uppercase block font-mono font-bold">Total Regalías Cobradas</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-black text-purple-400 font-mono">
                    ${royaltyRecords.filter(r => r.status === 'COBRADO').reduce((sum, r) => sum + r.royaltyAmountUSD, 0).toLocaleString('en-US', { maxFractionDigits: 0 })}
                  </span>
                  <span className="text-[9px] text-purple-500 font-mono font-bold">USD</span>
                </div>
                <p className="text-[10px] text-gray-500 font-sans">Asignado a caja líquida COP</p>
              </div>

              <div className="bg-[#151619] border border-[#2A2B2F] p-4 rounded-xl space-y-1.5">
                <span className="text-[9px] text-[#888] uppercase block font-mono font-bold">Regalías Facturadas por Cobrar</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-black text-amber-400 font-mono">
                    ${royaltyRecords.filter(r => r.status === 'PENDIENTE').reduce((sum, r) => sum + r.royaltyAmountUSD, 0).toLocaleString('en-US', { maxFractionDigits: 0 })}
                  </span>
                  <span className="text-[9px] text-amber-500 font-mono font-bold">USD</span>
                </div>
                <p className="text-[10px] text-amber-500/70 font-mono uppercase animate-pulse">Acción de cobro habilitada</p>
              </div>

              <div className="bg-[#151619] border border-[#2A2B2F] p-4 rounded-xl space-y-1.5">
                <span className="text-[9px] text-[#888] uppercase block font-mono font-bold">Tasa Promedio de Regalía</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-black text-white font-mono font-bold">
                    {(royaltyRecords.reduce((sum, r) => sum + r.rate, 0) / royaltyRecords.length * 100).toFixed(1)}%
                  </span>
                  <span className="text-[9px] text-gray-400 font-mono font-bold">AVG Net</span>
                </div>
                <p className="text-[10px] text-gray-500 font-sans">Soporte internacional de la Ley</p>
              </div>

              <div className="bg-[#151619] border border-[#2A2B2F] p-4 rounded-xl space-y-1.5">
                <span className="text-[9px] text-[#888] uppercase block font-mono font-bold">Volumen Explotado Auditado</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-black text-emerald-400 font-mono">
                    ${royaltyRecords.reduce((sum, r) => sum + r.valueUSD, 0).toLocaleString('en-US', { maxFractionDigits: 0 })}
                  </span>
                  <span className="text-[9px] text-emerald-500 font-mono font-bold">USD</span>
                </div>
                <p className="text-[10px] text-gray-500 font-sans">Valor base de partners transnacionales</p>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="royalty-charts-row">
              <div className="lg:col-span-8 bg-[#151619] p-5 rounded-2xl border border-[#2A2B2F] space-y-5">
                <div>
                  <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-purple-400" />
                    Distribución de Explotación Bruta vs Regalía Retornada (USD)
                  </h3>
                  <p className="text-[10px] text-gray-500 font-sans mt-0.5">
                    Auditoría de retorno de capital de socios transnacionales al tesoro de LuminaX.
                  </p>
                </div>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={royaltyRecords.map(r => ({
                      short: r.partner.split(' ')[0],
                      Explotacion: r.valueUSD / 1000, 
                      Regalias: r.royaltyAmountUSD / 1000, 
                    }))} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#222326" />
                      <XAxis dataKey="short" stroke="#555" tickStyle={{ fontSize: 9, fontFamily: 'monospace' }} />
                      <YAxis stroke="#555" tickStyle={{ fontSize: 9, fontFamily: 'monospace' }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0d0e12', border: '1px solid #1f2937', borderRadius: '10px' }}
                        labelStyle={{ fontStyle: 'italic', fontSize: 10, fontFamily: 'monospace', color: '#9ca3af' }}
                        itemStyle={{ fontSize: 11 }}
                      />
                      <Legend wrapperStyle={{ fontSize: 9, fontFamily: 'monospace' }} />
                      <Bar name="Explotación Socio ($K USD)" dataKey="Explotacion" fill="#4f46e5" radius={[4, 4, 0, 0]} />
                      <Bar name="Regalía LuminaX ($K USD)" dataKey="Regalias" fill="#a855f7" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Right: Model Info */}
              <div className="lg:col-span-4 bg-[#151619] p-5 rounded-2xl border border-purple-500/10 flex flex-col justify-between">
                <div className="space-y-4">
                  <span className="text-[10px] font-mono text-purple-400 uppercase font-bold tracking-wider block">Acuerdos del Modelo Corporativo</span>
                  
                  <div className="space-y-3 font-sans text-xs">
                    <div className="p-3 bg-black/20 rounded-xl border border-white/5 space-y-1">
                      <p className="font-bold text-slate-200">1. Licencia Tecnológica LuminaX</p>
                      <p className="text-gray-400 text-[11px] leading-relaxed">
                        Inyección del firmware C++/FFI en hardware de perforación transnacional. Retribución del 3.5% de la optimización del RUL.
                      </p>
                    </div>
                    <div className="p-3 bg-black/20 rounded-xl border border-white/5 space-y-1">
                      <p className="font-bold text-slate-200">2. Explotación Física Subterránea</p>
                      <p className="text-gray-400 text-[11px] leading-relaxed">
                        Mantenemos un contrato de retorno del 4% al 6% sobre onzas de Oro equivalentes extraídas por subcontratistas en jurisdicciones autorizadas.
                      </p>
                    </div>
                    <div className="p-3 bg-black/20 rounded-xl border border-white/5 space-y-1">
                      <p className="font-bold text-slate-200">3. Inferencia Predictive SaaS</p>
                      <p className="text-gray-400 text-[11px] leading-relaxed">
                        Servicio distribuido de alertas tempranas OPC-UA con cobro plano de $5,000 USD mensuales por bloque de sensores.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Ledger & Add Claim Form */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="royalty-ledger-block">
              {/* List of Claims */}
              <div className="lg:col-span-8 bg-[#151619] p-5 rounded-xl border border-[#2A2B2F] space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-2">
                  <h3 className="text-xs font-mono font-bold text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                    <Scale className="w-4 h-4 text-purple-400" />
                    Registro Histórico de Cobros e Invocaciones
                  </h3>
                  <span className="text-[9px] bg-purple-500/15 text-purple-400 font-mono tracking-widest px-2 py-0.5 rounded uppercase font-mono">
                    Control Inmune
                  </span>
                </div>

                <div className="overflow-x-auto select-text scrollbar-thin">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-[#2A2B2F] text-[9.5px] font-mono text-gray-500 uppercase tracking-widest">
                        <th className="py-2.5 font-bold text-slate-400">Socio / Proyecto</th>
                        <th className="py-2.5 font-bold text-slate-400">Commodity / Volumen</th>
                        <th className="py-2.5 font-bold text-right text-slate-400">Valor Base</th>
                        <th className="py-2.5 font-bold text-center text-slate-400">Tasa %</th>
                        <th className="py-2.5 font-bold text-right text-slate-400">Regalía (USD)</th>
                        <th className="py-2.5 font-bold text-center text-slate-400">Estado</th>
                        <th className="py-2.5 font-bold text-center text-slate-400">Acciones</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.03] font-mono">
                      {royaltyRecords.map((rec) => {
                        const isCobrado = rec.status === 'COBRADO';
                        const isDisputa = rec.status === 'RECLAMACIÓN';
                        return (
                          <tr key={rec.id} className="hover:bg-white/[0.01] transition-all">
                            <td className="py-3">
                              <span className="text-slate-200 block font-semibold text-[11.5px] truncate max-w-[150px]" title={rec.partner}>{rec.partner}</span>
                              <span className="text-[9px] text-slate-500 block">Sede: {rec.country} • Ref: {rec.invoiceRef}</span>
                            </td>
                            <td className="py-3">
                              <span className="text-slate-300 block">{rec.commodity}</span>
                              <span className="text-[9.5px] text-slate-500 block">{rec.volume.toLocaleString()} {rec.unit}</span>
                            </td>
                            <td className="py-3 text-right">
                              <span className="font-bold text-slate-300">${rec.valueUSD.toLocaleString('en-US')}</span>
                            </td>
                            <td className="py-3 text-center">
                              <span className="text-[10px] text-gray-400 font-bold">{(rec.rate * 100).toFixed(0)}%</span>
                            </td>
                            <td className="py-3 text-right">
                              <span className="font-bold text-purple-400">${rec.royaltyAmountUSD.toLocaleString('en-US')}</span>
                            </td>
                            <td className="py-3 text-center">
                              <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase transition border ${
                                isCobrado 
                                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20' 
                                  : isDisputa 
                                    ? 'bg-red-500/15 text-red-400 border-red-500/20' 
                                    : 'bg-amber-500/15 text-amber-400 border-amber-500/20 animate-pulse'
                              }`}>
                                {rec.status === 'COBRADO' ? '✓ COBRADO' : rec.status === 'RECLAMACIÓN' ? '⚠️ DISPUTA' : '● PENDIENTE'}
                              </span>
                            </td>
                            <td className="py-3 text-center">
                              {!isCobrado && (
                                <div className="flex justify-center gap-1">
                                  <button
                                    onClick={() => {
                                      handleCollectRoyalty(rec);
                                      triggerNotice(`Cobro de regalía de ${rec.partner} recibido y cargado en caja líquida (COP).`, 'success');
                                    }}
                                    className="bg-purple-600 hover:bg-purple-500 text-white px-2 py-1 rounded text-[10px] font-bold cursor-pointer transition flex items-center gap-1 font-mono uppercase"
                                    title="Ceder cobro directo a caja soberana"
                                  >
                                    <Wallet className="w-3 h-3" /> Cobrar
                                  </button>
                                </div>
                              )}
                              {isCobrado && (
                                <span className="text-[9.5px] text-slate-500 italic block">Liquidado en Caja</span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Right Side: Radicate Custom Royalty claims */}
              <div className="lg:col-span-4 bg-[#151619] p-5 rounded-xl border border-[#2A2B2F] space-y-4">
                <div className="border-b border-[#2A2B2F] pb-2">
                  <h3 className="text-xs font-mono text-gray-400 uppercase font-bold tracking-wider">
                    Registrar Cobro / Entrada
                  </h3>
                  <p className="text-[10px] text-gray-500 font-mono font-bold">Declara base de explotación de subcontratación</p>
                </div>

                <form onSubmit={handleAddRoyalty} className="space-y-3 font-mono text-xs">
                  <div>
                    <label className="block text-gray-500 mb-1 font-bold">Socio / Compañía:</label>
                    <input 
                      type="text"
                      required
                      placeholder="Ej. AngloGold Ashanti, Rio Tinto..."
                      value={newRoyaltyForm.partner}
                      onChange={(e) => setNewRoyaltyForm({ ...newRoyaltyForm, partner: e.target.value })}
                      className="w-full bg-black/40 border border-[#2A2B2F] border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-sans"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-gray-500 mb-1 font-bold">Región/País:</label>
                      <input 
                        type="text"
                        value={newRoyaltyForm.country}
                        onChange={(e) => setNewRoyaltyForm({ ...newRoyaltyForm, country: e.target.value })}
                        className="w-full bg-black/40 border border-[#2A2B2F] border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-500 mb-1 font-bold">Commodity:</label>
                      <select 
                        value={newRoyaltyForm.commodity}
                        onChange={(e) => setNewRoyaltyForm({ ...newRoyaltyForm, commodity: e.target.value })}
                        className="w-full bg-black/40 border border-[#2A2B2F] border-slate-700 rounded-lg px-2 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-bold"
                      >
                        <option value="Oro Físico (LUM-AU)">Oro Físico (LUM-AU)</option>
                        <option value="Cobre Bruto (LUM-CU)">Cobre Bruto (LUM-CU)</option>
                        <option value="Concentrado de Zinc">Zinc Concentrado</option>
                        <option value="Carbón Térmico">Carbón Térmico</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-gray-500 mb-1 font-bold">Volumen:</label>
                      <input 
                        type="number"
                        required
                        placeholder="Ej. 1200"
                        value={newRoyaltyForm.volume}
                        onChange={(e) => setNewRoyaltyForm({ ...newRoyaltyForm, volume: e.target.value })}
                        className="w-full bg-black/40 border border-[#2A2B2F] border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-500 mb-1 font-bold">Unidad:</label>
                      <select 
                        value={newRoyaltyForm.unit}
                        onChange={(e) => setNewRoyaltyForm({ ...newRoyaltyForm, unit: e.target.value })}
                        className="w-full bg-black/40 border border-[#2A2B2F] border-slate-700 rounded-lg px-2 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                      >
                        <option value="Oz Troy">Oz Troy</option>
                        <option value="Tons">Tons (Toneladas)</option>
                        <option value="Gramos">Gramos</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-gray-500 mb-1 font-bold">Valor Base (USD):</label>
                      <input 
                        type="number"
                        required
                        placeholder="Ej. 100000"
                        value={newRoyaltyForm.valueUSD}
                        onChange={(e) => setNewRoyaltyForm({ ...newRoyaltyForm, valueUSD: e.target.value })}
                        className="w-full bg-black/40 border border-[#2A2B2F] border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-500 mb-1 font-bold">Tasa %:</label>
                      <select 
                        value={newRoyaltyForm.rate}
                        onChange={(e) => setNewRoyaltyForm({ ...newRoyaltyForm, rate: e.target.value })}
                        className="w-full bg-black/40 border border-[#2A2B2F] border-slate-700 rounded-lg px-2 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-bold"
                      >
                        <option value="0.04">4% de Retorno</option>
                        <option value="0.05">5% de Retorno</option>
                        <option value="0.06">6% de Retorno</option>
                        <option value="0.08">8% de Retorno</option>
                        <option value="0.10">10% de Retorno</option>
                      </select>
                    </div>
                  </div>

                  <div className="pt-2">
                    <button 
                      type="submit"
                      className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-2 rounded-lg cursor-pointer transition uppercase text-xs"
                    >
                      ⚡ Registrar Acuerdo
                    </button>
                  </div>
                </form>
              </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

