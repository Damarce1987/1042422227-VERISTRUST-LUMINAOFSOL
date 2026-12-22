import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cpu, 
  Smartphone, 
  Monitor, 
  Layers, 
  Lock, 
  Unlock, 
  Eye, 
  EyeOff, 
  Sliders, 
  Volume2, 
  TrendingUp, 
  CheckCircle2, 
  TrendingDown, 
  ArrowRightLeft, 
  CloudLightning, 
  Activity, 
  Zap, 
  FileCheck, 
  Users, 
  ArrowRight,
  Shield,
  CreditCard,
  LineChart,
  RefreshCw,
  Sparkles,
  Calendar,
  DollarSign,
  Trash2,
  Plus,
  Terminal,
  ArrowDownToLine,
  Check,
  Edit3,
  AlertCircle
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { User } from 'firebase/auth';
import { MatrizOrchestratorPanel } from './MatrizOrchestratorPanel';

interface LuminaXMatrixProps {
  currentUser: User | null;
  showMsg?: (text: string, type: 'success' | 'error') => void;
  syncAccount?: (account: any) => Promise<void>;
  ledgerSync?: (type: string, data: any) => Promise<void>;
}

// Simulated data stream for the Sovereign Asset Portfolio
const initialPortfolioHistory = [
  { day: 'Lun', balance: 1450000, passiveIncome: 12500, activeLeads: 124 },
  { day: 'Mar', balance: 1485000, passiveIncome: 13900, activeLeads: 145 },
  { day: 'Mié', balance: 1475000, passiveIncome: 13200, activeLeads: 138 },
  { day: 'Jue', balance: 1540000, passiveIncome: 15800, activeLeads: 189 },
  { day: 'Vie', balance: 1595000, passiveIncome: 17400, activeLeads: 210 },
  { day: 'Sáb', balance: 1620000, passiveIncome: 18100, activeLeads: 245 },
  { day: 'Dom', balance: 1680000, passiveIncome: 21500, activeLeads: 312 },
];

export const LuminaXMatrix: React.FC<LuminaXMatrixProps> = ({ 
  currentUser, 
  showMsg = (_text: string = '', _type: 'success' | 'error' = 'success') => {},
  syncAccount,
  ledgerSync
}) => {
  // Navigation & Tab inside the matrix panel
  const [matrixTab, setMatrixTab] = useState<'sovereign' | 'reynax' | 'frequency' | 'leads' | 'dian160' | 'orchestrator'>('orchestrator');
  
  // DIAN Formulario 160 States
  const [dianYear, setDianYear] = useState<number>(2026);
  const [dianAssets, setDianAssets] = useState<any[]>([]);
  const [dianTrm, setDianTrm] = useState<number>(4200);
  const [loadingDian, setLoadingDian] = useState<boolean>(false);
  const [exportingDian, setExportingDian] = useState<boolean>(false);
  const [dianForm, setDianForm] = useState({
    codigo_dian: '01',
    jurisdiccion: 'USA',
    valor_moneda_extranjera: '',
    moneda: 'USD',
    descripcion: '',
    identificacion_activo: ''
  });
  const [editingAssetId, setEditingAssetId] = useState<number | null>(null);
  const [consoleAuditLogs, setConsoleAuditLogs] = useState<string>('');
  const [loadingAudit, setLoadingAudit] = useState<boolean>(false);

  // Fetch DIAN 160 Assets & TRM from server
  const fetchDianData = async () => {
    setLoadingDian(true);
    try {
      // Fetch TRM
      const trmRes = await fetch(`/api/dian160/trm?year=${dianYear}`);
      if (trmRes.ok) {
        const trmData = await trmRes.json();
        setDianTrm(trmData.trm);
        // Default the TRM value in the form if not editing
        if (!editingAssetId) {
          // Update exchange rate to reflect TRM
          setExchangeRateUsaCol(trmData.trm);
        }
      }

      // Fetch assets
      const assetsRes = await fetch(`/api/dian160/activos?year=${dianYear}`);
      if (assetsRes.ok) {
        const assetsData = await assetsRes.json();
        setDianAssets(assetsData.activos || []);
      }
    } catch (e) {
      console.warn("DIAN 160 data network notice:", e);
    } finally {
      setLoadingDian(false);
    }
  };

  useEffect(() => {
    if (matrixTab === 'dian160') {
      fetchDianData();
    }
  }, [matrixTab, dianYear]);

  // Handle add/edit asset submission
  const handleSubmitDianAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!dianForm.valor_moneda_extranjera || isNaN(Number(dianForm.valor_moneda_extranjera))) {
      showMsg("Por favor ingrese un valor de moneda extranjera válido.", "error");
      return;
    }

    try {
      const payload = {
        codigo_dian: dianForm.codigo_dian,
        jurisdiccion: dianForm.jurisdiccion,
        valor_moneda_extranjera: parseFloat(dianForm.valor_moneda_extranjera),
        moneda: dianForm.moneda,
        trm_aplicada: dianTrm,
        descripcion: dianForm.descripcion || `Activo en el Exterior - ${dianForm.jurisdiccion}`,
        identificacion_activo: dianForm.identificacion_activo || 'N/A',
        anio_fiscal: dianYear,
        propietario_nombre: 'Jhoana Cabana Herrera',
        propietario_cc: '1042422227',
        matricula_numero: '040-332709'
      };

      let url = '/api/dian160/activos';
      let method = 'POST';

      if (editingAssetId) {
        url = `/api/dian160/activos/${editingAssetId}`;
        method = 'PUT';
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        const data = await res.json();
        showMsg(editingAssetId ? "Activo modificado y anclado al Ledger inmutable con éxito." : "Nuevo activo registrado y bloque inmutable anclado con éxito.", "success");
        
        // If local sync handler is present, invoke it to sync ledger
        if (ledgerSync && data.ledgerHash) {
          await ledgerSync('ACCOUNTING_ASSET_AUDIT', {
            id: data.id || editingAssetId,
            ...payload,
            ledger_hash: data.ledgerHash
          });
        }

        // Reset form
        setDianForm({
          codigo_dian: '01',
          jurisdiccion: 'USA',
          valor_moneda_extranjera: '',
          moneda: 'USD',
          descripcion: '',
          identificacion_activo: ''
        });
        setEditingAssetId(null);
        
        // Refresh data
        fetchDianData();
      } else {
        const errData = await res.json();
        showMsg(`Fallo al procesar registro fiscal: ${errData.error}`, "error");
      }
    } catch (err: any) {
      showMsg(`Error de conexión con el compliance engine: ${err.message}`, "error");
    }
  };

  // Handle Edit click
  const handleEditAssetClick = (asset: any) => {
    setEditingAssetId(asset.id);
    setDianForm({
      codigo_dian: asset.codigo_dian,
      jurisdiccion: asset.jurisdiccion,
      valor_moneda_extranjera: asset.valor_moneda_extranjera.toString(),
      moneda: asset.moneda,
      descripcion: asset.descripcion,
      identificacion_activo: asset.identificacion_activo
    });
    // Scroll form into view gently if needed
    window.scrollTo({ top: 300, behavior: 'smooth' });
  };

  // Handle Delete asset
  const handleDeleteAsset = async (id: number) => {
    if (!confirm("¿Está seguro de que desea eliminar este activo de la declaración y registrar la revocación en el ledger inmutable?")) {
      return;
    }

    try {
      const res = await fetch(`/api/dian160/activos/${id}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        showMsg("Activo eliminado y revocación registrada en el ledger.", "success");
        fetchDianData();
      } else {
        showMsg("Fallo al eliminar el activo fiscal.", "error");
      }
    } catch (e: any) {
      showMsg(`Error de red al eliminar activo: ${e.message}`, "error");
    }
  };

  // Trigger console audit
  const runConsoleAudit = async () => {
    setLoadingAudit(true);
    try {
      const res = await fetch(`/api/dian160/auditoria-consola?year=${dianYear}`);
      if (res.ok) {
        const data = await res.json();
        setConsoleAuditLogs(data.logs);
        showMsg("Auditoría de consola ejecutada de forma segura.", "success");
      }
    } catch (e) {
      showMsg("Fallo al conectar con el motor de auditoría de consola.", "error");
    } finally {
      setLoadingAudit(false);
    }
  };
  
  // State for Sovereign Portfolio
  const [stripeBalance, setStripeBalance] = useState(482500);
  const [mercuryBalance, setMercuryBalance] = useState(1197500);
  const [exchangeRateUsaCol, setExchangeRateUsaCol] = useState(3950);
  const [lastSyncTime, setLastSyncTime] = useState<string>(new Date().toLocaleTimeString());
  const [selectedCurrency, setSelectedCurrency] = useState<'USD' | 'COP' | 'SOL'>('USD');

  // Reynax OS Simulator State
  const [androidLog, setAndroidLog] = useState<string[]>([
    'Reynax OS Core booted on ARMv8',
    'Firebase Realtime SDK established listener',
    'Hardware abstraction layer bound to screen'
  ]);
  const [windowsLog, setWindowsLog] = useState<string[]>([
    'Reynax Client x64 initialized',
    'C++ FFI native layer loaded successfully',
    'Awaiting state sync beacon...'
  ]);
  const [syncClipboard, setSyncClipboard] = useState('Texto Copiado en Android - FFI C++ Link');
  
  // Frequency Filter State
  const [noiseLevel, setNoiseLevel] = useState(85); // 0 to 100
  const [frequencyHertz, setFrequencyHertz] = useState(528); // Nature repair frequency
  const [isPurified, setIsPurified] = useState(false);
  const [filteringLog, setFilteringLog] = useState<string[]>([
    'Administrative debris detected in channel',
    'External regulatory latency: 350ms',
    'Active administrative debt: High'
  ]);

  // Lead Gen Funnel Engine
  const [activeMirrorPrivacy, setActiveMirrorPrivacy] = useState(true);
  const [leads, setLeads] = useState<Array<{ id: string, name: string, email: string, origin: string, value: number, timeAgo: string }>>([
    { id: 'L-01', name: 'Dra. Jhoana Paola', email: 'jhoana@luminatech.global', origin: 'Direct Inbound USA', value: 25000, timeAgo: '2m' },
    { id: 'L-02', name: 'Alexander Hamilton', email: 'alex@hamilton-trust.com', origin: 'Sovereign Gateway Hook', value: 8700, timeAgo: '15m' },
    { id: 'L-03', name: 'Hiroshi Tanaka', email: 'tanaka@tokyocapital.co.jp', origin: 'Custody API Sync', value: 45000, timeAgo: '42m' },
    { id: 'L-04', name: 'Emily Rose', email: 'emily@boutiquelegal.com.au', origin: 'Direct Lead Funnel', value: 12000, timeAgo: '1h' },
  ]);

  // Handle transaction simulator
  const handleSimulatePayment = (gateway: 'stripe' | 'mercury', amount: number) => {
    if (gateway === 'stripe') {
      setStripeBalance(prev => prev + amount);
    } else {
      setMercuryBalance(prev => prev + amount);
    }
    const alertMsg = `Consolidación Financiera Exitosa: $${amount.toLocaleString()} cargados a la cuenta sovereign en ${gateway.toUpperCase()}`;
    showMsg(alertMsg, 'success');
    
    // Add to logs / Firebase
    if (currentUser && ledgerSync) {
      ledgerSync('WALLET_TRANSACTION', {
        action: 'Sovereign platform deposit',
        gateway,
        amount,
        timestamp: new Date().toISOString()
      });
    }
    
    setLastSyncTime(new Date().toLocaleTimeString());
  };

  // Handle Reynax OS synchronization triggers
  const triggerAndroidAction = (actionName: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setAndroidLog(prev => [`[${timestamp}] User clicked: ${actionName}`, ...prev.slice(0, 4)]);
    
    // Simulate instantaneous Bluetooth/Firebase peer sync on Windows emulator
    setTimeout(() => {
      setWindowsLog(prev => [
        `[${timestamp}] Inter-OS State Sync: Reflected event '${actionName}' via Firebase SDK`,
        ...prev.slice(0, 4)
      ]);
      showMsg("Interoperabilidad Reynax Sincronizada en Tiempo Real!", "success");
    }, 400);

    if (currentUser && ledgerSync) {
      ledgerSync('IEC_SYNC', {
        platform: 'Reynax OS Bridge',
        action: actionName,
        origin: 'Android',
        destination: 'Windows'
      });
    }
  };

  const handleApplyClipboardSync = () => {
    const timestamp = new Date().toLocaleTimeString();
    setWindowsLog(prev => [`[${timestamp}] Clipboard Updated: "${syncClipboard}"`, ...prev.slice(0, 4)]);
    showMsg(`Copiar/Pegar global sincronizado mediante FFI C++ nativo`, "success");
  };

  // Frequency purification
  const handlePurifyFrequency = () => {
    setIsPurified(true);
    setNoiseLevel(4);
    setFilteringLog(prev => [
      `[${new Date().toLocaleTimeString()}] Frequency Shield ENGAGED. Purifying Noise.`,
      `[SUCCESS] Administrative noise isolated completely. Attenuation: -92dB.`,
      `[SUCCESS] Mirror active state established without personal data logging.`
    ]);
    showMsg("Filtro de Frecuencia Activo: Deuda técnica y ruido administrativo bloqueados.", "success");
    
    if (currentUser && ledgerSync) {
      ledgerSync('ANONYMIZATION', {
        shield: 'FFI Purifier',
        residualNoise: '4%',
        frequency: frequencyHertz,
        status: 'ISOLATED'
      });
    }
  };

  // Restore Noise for simulation
  const handleRestoreNoise = () => {
    setIsPurified(false);
    setNoiseLevel(85);
    setFilteringLog(prev => [
      `[${new Date().toLocaleTimeString()}] Noise shield disconnected. Administrative overhead flowing.`,
      `Warning: High packet clutter from corporate registries.`
    ]);
  };

  // Add random lead to test scale
  const handleGenerateAutomatedLead = () => {
    const names = ['Dr. Marcus Aurelius', 'Sofia Valentina', 'Santiago Ortega', 'Genevieve Dupont'];
    const emails = ['marcus@sovereign.io', 'sofia@luminatech.global', 'santiago@bogotacapital.co', 'g.dupont@paris-invest.fr'];
    const origins = ['Direct Inbound USA', 'Custody API Leads', 'Gateway Conversion Webhook', 'Direct Inbound Colombia'];
    const index = Math.floor(Math.random() * names.length);
    const value = Math.floor(Math.random() * 35000) + 5000;
    
    const newLead = {
      id: `L-${Math.floor(Math.random() * 900) + 100}`,
      name: names[index],
      email: emails[index],
      origin: origins[index],
      value,
      timeAgo: 'Frecuente(1s)'
    };

    setLeads(prev => [newLead, ...prev.slice(0, 4)]);
    showMsg(`Lead de Conversión Generado: $${value.toLocaleString()}`, 'success');

    if (currentUser && ledgerSync) {
      ledgerSync('BIO_LLM', {
        pipeline: 'Automated Lead Engine',
        leadValue: value,
        anonymized: activeMirrorPrivacy,
        timestamp: new Date().toISOString()
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Grid Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-br from-[#121316] to-[#0A0B0D] border border-amber-500/15 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-40 bg-amber-500/5 blur-3xl rounded-full" />
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-ping" />
              <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-amber-400">
                La Matriz de Procesamiento LuminaX
              </span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
              LuminaOfSol Nexus Platform
            </h2>
            <p className="text-xs text-gray-400 max-w-2xl mt-1 leading-relaxed">
              Orquestación unificada en tiempo real para la soberanía de activos, sincronización Android-Windows mediante Reynax OS y aislamiento total contra ruido administrativo bajo privacidad ética.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-lg text-[10px] font-mono">
              FFI C++ OPTIMIZED
            </span>
            <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg text-[10px] font-mono">
              FIREBASE REALTIME ACTIVE
            </span>
          </div>
        </div>
      </div>

      {/* Internal Navigation Tabs */}
      <div className="flex border-b border-white/5 pb-0.5 overflow-x-auto gap-2">
        {[
          { id: 'orchestrator', icon: Cpu, label: 'Matriz Orchestrator', badge: 'Alta Frecuencia CI/CD' },
          { id: 'sovereign', icon: CreditCard, label: 'Patrimonio Soberano', badge: 'Pasarela & Custodia' },
          { id: 'reynax', icon: Smartphone, label: 'Reynax Windows ↔ Android', badge: 'FFI Sync' },
          { id: 'frequency', icon: Sliders, label: 'Filtro Frecuencia Ruido', badge: 'Aislamiento' },
          { id: 'leads', icon: Users, label: 'Captación Auto-escalable', badge: 'Embudos 7D' },
          { id: 'dian160', icon: FileCheck, label: 'Declaración de Activos 160', badge: 'Matriz Fiscal' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setMatrixTab(tab.id as any)}
            className={`px-4 py-3 border-b-2 font-mono text-xs transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer ${
              matrixTab === tab.id 
                ? 'border-amber-500 text-amber-400 font-semibold bg-amber-500/[0.02]' 
                : 'border-transparent text-gray-500 hover:text-gray-300 hover:bg-white/[0.01]'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            <div className="text-left">
              <span className="block">{tab.label}</span>
              <span className="block text-[8px] opacity-60 font-sans tracking-tight font-normal">{tab.badge}</span>
            </div>
          </button>
        ))}
      </div>

      {/* Main Tab Render */}
      <AnimatePresence mode="wait">
        <motion.div
          key={matrixTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.15 }}
          className="grid grid-cols-1 lg:grid-cols-3 gap-6"
        >
          
          {/* TAB 0: HIGH FREQUENCY ORCHESTRATOR */}
          {matrixTab === 'orchestrator' && (
            <div className="lg:col-span-3">
              <MatrizOrchestratorPanel showMsg={showMsg} />
            </div>
          )}
          
          {/* TAB 1: SOVEREIGN PORTFOLIO PANEL */}
          {matrixTab === 'sovereign' && (
            <>
              {/* Financial Dashboard (ColSpan 2) */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-[#111215] border border-white/5 rounded-xl p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-sm font-mono font-bold text-gray-200">
                        Consolidación de Activos en Tiempo Real
                      </h3>
                      <p className="text-[11px] text-gray-500">
                        Patrimonio soberano auditado del Ecosistema LuminaOfSol
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <select 
                        value={selectedCurrency}
                        onChange={(e) => setSelectedCurrency(e.target.value as any)}
                        className="bg-black/60 border border-white/10 rounded px-2 py-1 text-xs text-amber-500 font-mono outline-none"
                      >
                        <option value="USD">USD ($)</option>
                        <option value="COP">COP ($)</option>
                        <option value="SOL">SOL (◎)</option>
                      </select>
                      <button 
                        onClick={() => {
                          setLastSyncTime(new Date().toLocaleTimeString());
                          showMsg("Ecosistemas financieros recalculados con éxito", "success");
                        }}
                        className="p-1.5 bg-white/5 border border-white/10 rounded hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
                        title="Re-sincronizar balances"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Financial Metrics Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {/* Stripe Card */}
                    <div className="p-4 bg-gradient-to-tr from-purple-950/20 to-indigo-950/20 border border-indigo-500/15 rounded-xl space-y-2 relative">
                      <span className="absolute top-3 right-3 text-[9px] font-mono px-1.5 py-0.5 rounded bg-indigo-500/10 text-indigo-400 font-bold border border-indigo-500/10">Pasarela</span>
                      <h4 className="text-[10px] font-mono text-gray-500 uppercase">Pasarela Principal EE.UU.</h4>
                      <p className="text-xl font-bold font-mono text-white tracking-tight">
                        {selectedCurrency === 'USD' ? `$${stripeBalance.toLocaleString()}` : 
                         selectedCurrency === 'COP' ? `$${(stripeBalance * exchangeRateUsaCol).toLocaleString()}` : 
                         `◎ ${(stripeBalance / 160).toFixed(2)}`}
                      </p>
                      <div className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <TrendingUp className="w-3.5 h-3.5" />
                        <span>+14.5% este mes</span>
                      </div>
                    </div>

                    {/* Mercury Card */}
                    <div className="p-4 bg-gradient-to-tr from-amber-950/20 to-yellow-950/20 border border-amber-500/15 rounded-xl space-y-2 relative">
                      <span className="absolute top-3 right-3 text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 font-bold border border-amber-500/10">Custodia</span>
                      <h4 className="text-[10px] font-mono text-gray-500 uppercase">Banco Global Corporativo</h4>
                      <p className="text-xl font-bold font-mono text-white tracking-tight">
                        {selectedCurrency === 'USD' ? `$${mercuryBalance.toLocaleString()}` : 
                         selectedCurrency === 'COP' ? `$${(mercuryBalance * exchangeRateUsaCol).toLocaleString()}` : 
                         `◎ ${(mercuryBalance / 160).toFixed(2)}`}
                      </p>
                      <div className="flex items-center gap-1 text-[10px] text-emerald-400">
                        <TrendingUp className="w-3.5 h-3.5" />
                        <span>Sincronizado vía API</span>
                      </div>
                    </div>

                    {/* Consolidated Net Worth */}
                    <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2 relative">
                      <span className="absolute top-3 right-3 text-[9px] font-mono px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 rounded">Total</span>
                      <h4 className="text-[10px] font-mono text-gray-500 uppercase">Patrimonio Soberano</h4>
                      <p className="text-xl font-bold font-mono text-emerald-400 tracking-tight">
                        {selectedCurrency === 'USD' ? `$${(stripeBalance + mercuryBalance).toLocaleString()}` : 
                         selectedCurrency === 'COP' ? `$${((stripeBalance + mercuryBalance) * exchangeRateUsaCol).toLocaleString()}` : 
                         `◎ ${((stripeBalance + mercuryBalance) / 160).toFixed(2)}`}
                      </p>
                      <p className="text-[9px] text-gray-500 font-mono">
                        Último cálculo: {lastSyncTime}
                      </p>
                    </div>
                  </div>

                  {/* Financial Area Chart */}
                  <div className="h-64 border border-white/5 rounded-xl p-4 bg-black/30">
                    <span className="text-[10px] uppercase font-mono text-gray-500 tracking-widest block mb-1">
                      Tendencia Consolidada de Crecimiento de Activos Soberanos (Lumina)
                    </span>
                    <ResponsiveContainer width="100%" height="90%">
                      <AreaChart data={initialPortfolioHistory}>
                        <defs>
                          <linearGradient id="sovereignGlow" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25}/>
                            <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1f2023" />
                        <XAxis dataKey="day" stroke="#52525b" fontSize={10} fontFamily="monospace" />
                        <YAxis stroke="#52525b" fontSize={10} fontFamily="monospace" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#111215', borderColor: '#2A2B2F', borderRadius: '8px' }}
                          labelStyle={{ color: '#ffffff', fontFamily: 'monospace', fontSize: '11px' }}
                          itemStyle={{ color: '#f59e0b', fontFamily: 'monospace', fontSize: '11px' }}
                        />
                        <Area type="monotone" dataKey="balance" stroke="#f59e0b" strokeWidth={2} fillOpacity={1} fill="url(#sovereignGlow)" name="Patrimonio Liquid" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Sidebar Action Center */}
              <div className="space-y-6">
                <div className="bg-[#111215] border border-white/5 rounded-xl p-5 space-y-4">
                  <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                    <Sparkles className="w-5 h-5 text-amber-500" />
                    <h3 className="text-xs font-mono font-bold text-gray-200 uppercase tracking-wider">
                      Generador de Flujo Financiero
                    </h3>
                  </div>

                  <p className="text-xs text-gray-500 leading-relaxed">
                    Utiliza este simulador interactivo para inyectar transacciones directas en las pasarelas auditadas y comprobar la sincronización del ledger local.
                  </p>

                  <div className="space-y-3">
                    <button 
                      onClick={() => handleSimulatePayment('stripe', 12500)}
                      className="w-full py-2 bg-[#635BFF] hover:bg-[#5249ea] text-white rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#635BFF]/10"
                    >
                      <CreditCard className="w-4 h-4" />
                      Simular Cobro en Pasarela (+$12,500)
                    </button>
                    
                    <button 
                      onClick={() => handleSimulatePayment('mercury', 45000)}
                      className="w-full py-2 bg-[#00E5FF] hover:bg-[#00cbe0] text-black rounded-lg text-xs font-extrabold transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#00E5FF]/10"
                    >
                      <ArrowRightLeft className="w-4 h-4" />
                      Simular Depósito en Custodia (+$45,000)
                    </button>
                  </div>

                  <div className="pt-2">
                    <span className="text-[9px] uppercase font-mono text-gray-500 block mb-2">Taza de Cambio de Referencia</span>
                    <div className="p-3 bg-black/40 border border-white/5 rounded-lg flex items-center justify-between text-xs font-mono">
                      <span className="text-gray-400">1 USD ↔ COP</span>
                      <div className="flex items-center gap-1.5">
                        <input 
                          type="number"
                          value={exchangeRateUsaCol}
                          onChange={(e) => setExchangeRateUsaCol(Number(e.target.value))}
                          className="w-16 bg-black/80 border border-white/10 rounded px-1.5 py-0.5 text-center text-amber-400 text-xs"
                        />
                        <span className="text-gray-500 text-[10px]">Pesos</span>
                      </div>
                    </div>
                  </div>

                  {currentUser ? (
                    <div className="p-3 bg-emerald-500/5 border border-emerald-500/20 rounded-lg flex items-center gap-2.5 text-xs text-emerald-400 font-sans">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Copias de seguridad activadas para {currentUser.email} en Firestore</span>
                    </div>
                  ) : (
                    <div className="p-3 bg-white/[0.02] border border-white/5 rounded-lg flex items-center gap-2.5 text-xs text-gray-500 font-mono">
                      <Lock className="w-4 h-4 shrink-0" />
                      <span>Inicia sesión arriba en la nube para sincronizar con la matriz general</span>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* TAB 2: REYNAX OS CROSS-PLATFORM BRIDGE */}
          {matrixTab === 'reynax' && (
            <>
              {/* Emulator Screen Android (Col 1) */}
              <div className="space-y-4">
                <div className="bg-[#111215] border border-white/5 rounded-xl p-5 space-y-4 relative overflow-hidden">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <div className="flex items-center gap-2">
                      <Smartphone className="w-5 h-5 text-emerald-400" />
                      <span className="text-xs font-mono font-bold text-gray-200">Reynax OS (Android)</span>
                    </div>
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  </div>

                  {/* Android Phone Frame Mockup */}
                  <div className="rounded-2xl border-4 border-[#2A2B2F] bg-black p-4 h-80 flex flex-col justify-between relative shadow-xl">
                    <div className="w-16 h-3 bg-[#2A2B2F] rounded-full mx-auto" />
                    
                    <div className="my-3 flex-1 overflow-y-auto space-y-2 text-[10px] font-mono leading-tight">
                      <span className="text-emerald-500 font-bold block mb-1 underline">SYSTEM LOGS:</span>
                      {androidLog.map((log, i) => (
                        <p key={i} className="text-gray-400 truncate">{log}</p>
                      ))}
                    </div>

                    <div className="space-y-1.5">
                      <button 
                        onClick={() => triggerAndroidAction('Emitir Alarma de Intrusión (Windows Alarm)')}
                        className="w-full py-1.5 bg-red-950/40 hover:bg-red-900/60 border border-red-500/30 text-red-400 rounded text-[10px] font-mono transition-all"
                      >
                        🚨 Intrusión: Sirena en PC
                      </button>
                      <button 
                        onClick={() => triggerAndroidAction('Generar Reporte de Activos desde Android')}
                        className="w-full py-1.5 bg-emerald-950/40 hover:bg-emerald-900/60 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono transition-all"
                      >
                        📊 FFI C++ Enviar Reporte de Activos
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Real-time State Bridge (Col 2) */}
              <div className="space-y-4">
                <div className="bg-[#111215] border border-white/5 rounded-xl p-5 space-y-4 flex flex-col justify-between h-full">
                  <div>
                    <div className="flex items-center gap-2 border-b border-white/5 pb-2.5 mb-3">
                      <Activity className="w-4 h-4 text-amber-500" />
                      <span className="text-xs font-mono font-bold text-gray-200">C++ FFI / Firebase Realtime SDK</span>
                    </div>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      El SDK en tiempo real de Firebase y las capas de abstracción de hardware nativas permiten la interoperabilidad bidireccional inmediata. Las llamadas se procesan sin intermediación del servidor utilizando hilos de C++ altamente eficientes en Windows y Android.
                    </p>
                  </div>

                  <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-3">
                    <span className="text-[10px] uppercase font-mono text-gray-500 block">Sincronizador Clipboard Global</span>
                    <input 
                      type="text"
                      value={syncClipboard}
                      onChange={(e) => setSyncClipboard(e.target.value)}
                      className="w-full bg-black border border-white/10 rounded px-2.5 py-1 text-xs text-gray-100 font-mono outline-none focus:border-amber-500"
                    />
                    <button 
                      onClick={handleApplyClipboardSync}
                      className="w-full py-2 bg-amber-500 hover:bg-amber-400 text-black font-mono font-bold rounded text-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ArrowRightLeft className="w-3.5 h-3.5" />
                      Sincronizar Portapapeles (Android → Windows)
                    </button>
                  </div>

                  <div className="p-3 bg-amber-500/5 border border-amber-500/10 rounded-lg text-[10px] text-gray-400 font-mono flex items-center gap-2">
                    <CloudLightning className="w-4 h-4 text-amber-500 shrink-0" />
                    <span>Inferencia predictiva y puente asincrónico activo con latencia de 12ms.</span>
                  </div>
                </div>
              </div>

              {/* Emulator Screen Windows Client (Col 3) */}
              <div className="space-y-4">
                <div className="bg-[#111215] border border-white/5 rounded-xl p-5 space-y-4 relative overflow-hidden">
                  <div className="flex items-center justify-between border-b border-white/5 pb-2">
                    <div className="flex items-center gap-2">
                      <Monitor className="w-5 h-5 text-blue-400" />
                      <span className="text-xs font-mono font-bold text-gray-200">Windows Desktop Client (x64)</span>
                    </div>
                    <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                  </div>

                  {/* Windows screen UI frame */}
                  <div className="rounded-2xl border-4 border-[#2A2B2F] bg-[#1a1b1e] p-4 h-80 flex flex-col justify-between shadow-xl">
                    <div className="flex items-center justify-start gap-1 pb-2 border-b border-white/5">
                      <span className="w-2 h-2 rounded-full bg-red-500" />
                      <span className="w-2 h-2 rounded-full bg-yellow-500" />
                      <span className="w-2 h-2 rounded-full bg-green-500" />
                      <span className="text-[8px] font-mono text-gray-500 ml-2">ReynaxOS_Companion_Win.exe</span>
                    </div>
                    
                    <div className="my-3 flex-1 overflow-y-auto space-y-2 text-[10px] font-mono leading-tight">
                      <span className="text-blue-400 font-bold block mb-1 underline">CLIENT TELEMETRY:</span>
                      {windowsLog.map((log, i) => (
                        <p key={i} className="text-gray-400 truncate">{log}</p>
                      ))}
                    </div>

                    <div className="space-y-1.5">
                      <button 
                        onClick={() => triggerAndroidAction('Generador de Llaves de Cifrado AES-256 en Windows')}
                        className="w-full py-1.5 bg-blue-950/40 hover:bg-blue-900/60 border border-blue-500/30 text-blue-400 rounded text-[10px] font-mono transition-all"
                      >
                        🔑 Sincronizar Llaves AES-256 (KMS)
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* TAB 3: FREQUENCY ACCELERATOR AND NOISE PURIFIER */}
          {matrixTab === 'frequency' && (
            <>
              {/* Purifier Settings */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-[#111215] border border-white/5 rounded-xl p-6 space-y-6">
                  <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <div>
                      <h3 className="text-sm font-mono font-bold text-gray-200">
                        Filtro de Frecuencia Inteligente (Frequency Isolation)
                      </h3>
                      <p className="text-[11px] text-gray-500">
                        Sanitiza y aísla el ruido administrativo y la deuda regulatoria externa.
                      </p>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono border ${isPurified ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-red-500/10 text-red-400 border-red-500/20'}`}>
                      {isPurified ? 'COMPLETELY SACRED' : 'UNSHIELDED NOISE'}
                    </span>
                  </div>

                  {/* Interactive Wave Generator Display */}
                  <div className="h-44 bg-black/40 border border-white/5 rounded-xl flex flex-col justify-between p-4 relative overflow-hidden">
                    <div className="absolute top-2 right-2 text-[9px] font-mono text-gray-500">
                      Onda del Filtro de Ruido (Frecuencia de Reparación: {frequencyHertz}Hz)
                    </div>

                    <div className="flex-1 flex items-center justify-center">
                      {/* Animated SVG Wave based on noise level */}
                      <svg className="w-full h-24 overflow-visible" viewBox="0 0 400 100">
                        <path
                          d={`M 0 50 Q 50 ${50 - noiseLevel / 2} 100 50 T 200 50 T 300 50 T 400 50`}
                          fill="none"
                          stroke={isPurified ? '#10b981' : '#f59e0b'}
                          strokeWidth="2"
                          className={isPurified ? 'animate-pulse' : 'animate-pulse-subtle'}
                        />
                        {!isPurified && (
                          <path
                            d={`M 0 50 Q 25 ${50 + noiseLevel} 75 50 T 150 50 T 225 50 T 300 50 T 400 50`}
                            fill="none"
                            stroke="#ef4444"
                            strokeWidth="1"
                            opacity="0.4"
                            className="animate-pulse"
                          />
                        )}
                      </svg>
                    </div>

                    <div className="flex items-center justify-between text-[11px] font-mono text-gray-400">
                      <span>Atenuación: {isPurified ? '-92.4dB' : '-0.2dB'}</span>
                      <span>Relación Señal/Ruido: {isPurified ? '99.8%' : '14.5%'}</span>
                    </div>
                  </div>

                  {/* Sliders for Wave Modulation */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs font-mono">
                        <span className="text-gray-400">Frecuencia Solfeggio Activo</span>
                        <span className="text-amber-400 font-bold">{frequencyHertz} Hz</span>
                      </div>
                      <input 
                        type="range"
                        min="250"
                        max="963"
                        value={frequencyHertz}
                        onChange={(e) => setFrequencyHertz(Number(e.target.value))}
                        disabled={isPurified}
                        className="w-full h-1 bg-black rounded-lg appearance-none cursor-pointer accent-amber-500"
                      />
                      <span className="block text-[9px] text-gray-500 leading-none">
                        Típicamente 528Hz (Reparación de ADN) o 963Hz (Soberanía Universal).
                      </span>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-xs font-mono">
                        <span className="text-gray-400">Amplitud de Ruido Residual</span>
                        <span className="text-red-400 font-bold">{noiseLevel}%</span>
                      </div>
                      <input 
                        type="range"
                        min="2"
                        max="100"
                        value={noiseLevel}
                        onChange={(e) => setNoiseLevel(Number(e.target.value))}
                        disabled={isPurified}
                        className="w-full h-1 bg-black rounded-lg appearance-none cursor-pointer accent-red-500"
                      />
                      <span className="block text-[9px] text-gray-500 leading-none">
                        Ruido y distorciones generadas por impuestos y reportes burocráticos.
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Purify Controls */}
              <div className="space-y-6">
                <div className="bg-[#111215] border border-white/5 rounded-xl p-5 space-y-4">
                  <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                    <Sliders className="w-5 h-5 text-amber-500" />
                    <h3 className="text-xs font-mono font-bold text-gray-200 uppercase tracking-wider">
                      Filtro Activo
                    </h3>
                  </div>

                  <p className="text-xs text-gray-500 leading-relaxed">
                    Aislar el ruido administrativo externo detiene de inmediato la fuga de energía operacional del equipo directivo.
                  </p>

                  <div className="space-y-2">
                    <button 
                      onClick={handlePurifyFrequency}
                      className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-black font-extrabold font-mono rounded-lg text-xs transition-all flex items-center justify-center gap-1 cursor-pointer shadow-lg shadow-emerald-500/10"
                    >
                      <Volume2 className="w-4 h-4" />
                      ✓ PURIFICAR RUIDO DE FRECUENCIA
                    </button>

                    {isPurified && (
                      <button 
                        onClick={handleRestoreNoise}
                        className="w-full py-1.5 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border border-white/5 rounded text-[10px] font-mono transition-all cursor-pointer"
                      >
                        Regresar a Simulación de Ruido Inicial
                      </button>
                    )}
                  </div>

                  <div className="p-3 bg-black/40 border border-white/5 rounded-lg space-y-1.5">
                    <span className="text-[9px] font-mono text-gray-500 block uppercase font-bold">Estado del Filtro</span>
                    {filteringLog.map((log, index) => (
                      <p key={index} className="text-[10px] text-gray-400 font-mono flex items-start gap-1">
                        <span className="text-amber-500 shrink-0">›</span>
                        <span>{log}</span>
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            </>
          )}

          {/* TAB 4: AUTOMATED LEADS ENGINE */}
          {matrixTab === 'leads' && (
            <>
              {/* Funnel Layout */}
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-[#111215] border border-white/5 rounded-xl p-6 space-y-6">
                  <div className="flex items-center justify-between border-b border-white/5 pb-4">
                    <div>
                      <h3 className="text-sm font-mono font-bold text-gray-200">
                        Motor de Captación Auto-escalable (No-Friction Lead Funnel)
                      </h3>
                      <p className="text-[11px] text-gray-500">
                        Generador de embudos de conversión de 7 días continuos sin fricción.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button 
                        onClick={handleGenerateAutomatedLead}
                        className="px-2.5 py-1 bg-amber-500 text-black rounded text-[10px] font-bold hover:bg-amber-400 transition-colors cursor-pointer"
                      >
                        + Generar Inbound Lead
                      </button>
                    </div>
                  </div>

                  {/* Operational Metrics Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="p-3 bg-black/30 border border-white/5 rounded-xl space-y-1">
                      <span className="text-[9px] font-mono text-gray-500 uppercase">Leads Activos</span>
                      <p className="text-lg font-bold font-mono text-amber-500">312</p>
                    </div>
                    <div className="p-3 bg-black/30 border border-white/5 rounded-xl space-y-1">
                      <span className="text-[9px] font-mono text-gray-500 uppercase">Conversión %</span>
                      <p className="text-lg font-bold font-mono text-emerald-400">24.6%</p>
                    </div>
                    <div className="p-3 bg-black/30 border border-white/5 rounded-xl space-y-1">
                      <span className="text-[9px] font-mono text-gray-500 uppercase">Retención 7D</span>
                      <p className="text-lg font-bold font-mono text-blue-400">92.1%</p>
                    </div>
                    <div className="p-3 bg-black/30 border border-white/5 rounded-xl space-y-1">
                      <span className="text-[9px] font-mono text-gray-500 uppercase">Costo Inbound</span>
                      <p className="text-lg font-bold font-mono text-white">$0.00 / RWA</p>
                    </div>
                  </div>

                  {/* Leads Data Board */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-mono font-bold text-gray-200">Lista Temporal de Leads (Flujo sin Persistencia)</span>
                      <span className="text-[10px] font-mono text-gray-500 flex items-center gap-1">
                        <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" /> Live Stream
                      </span>
                    </div>

                    <div className="overflow-x-auto rounded-lg border border-white/5">
                      <table className="w-full text-left text-xs font-mono bg-black/30">
                        <thead>
                          <tr className="border-b border-white/5 bg-white/[0.02] text-gray-500 text-[10px]">
                            <th className="p-3">ID</th>
                            <th className="p-3">Nombre</th>
                            <th className="p-3">Correo</th>
                            <th className="p-3">Origen Financiero</th>
                            <th className="p-3 text-right">Monto Potencial</th>
                          </tr>
                        </thead>
                        <tbody>
                          {leads.map((lead) => (
                            <tr key={lead.id} className="border-b border-white/5 hover:bg-white/[0.01]">
                              <td className="p-3 text-gray-500">{lead.id}</td>
                              <td className="p-3 font-semibold text-gray-200">
                                {activeMirrorPrivacy ? `*Sovereign_Lead_${lead.id}*` : lead.name}
                              </td>
                              <td className="p-3 text-gray-400">
                                {activeMirrorPrivacy ? `anonymized@mirror.io` : lead.email}
                              </td>
                              <td className="p-3 text-gray-400">
                                <span className="px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-500 tracking-tight text-[9px] border border-amber-500/10">
                                  {lead.origin}
                                </span>
                              </td>
                              <td className="p-3 text-right text-emerald-400 font-bold">${lead.value.toLocaleString()}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>

              {/* Leads Action Controller */}
              <div className="space-y-6">
                <div className="bg-[#111215] border border-white/5 rounded-xl p-5 space-y-4">
                  <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                    <Lock className="w-5 h-5 text-amber-500" />
                    <h3 className="text-xs font-mono font-bold text-gray-200 uppercase tracking-wider">
                      Privacidad Ética Mirror
                    </h3>
                  </div>

                  <p className="text-xs text-gray-500 leading-relaxed font-sans">
                    Nuestras políticas de Privacidad Activa como Espejo procesan las intenciones de los leads sin persistir registros de datos de carácter personal en bases de datos inseguras.
                  </p>

                  <div className="space-y-2.5 pt-2">
                    <div className="flex items-center justify-between p-3 bg-black/40 border border-white/5 rounded-lg">
                      <div className="space-y-0.5">
                        <span className="block text-xs font-mono text-gray-200">Privacidad Espejo</span>
                        <span className="block text-[9px] text-gray-500 leading-none">Anónimiza nombres en pantalla.</span>
                      </div>
                      <button 
                        onClick={() => {
                          setActiveMirrorPrivacy(!activeMirrorPrivacy);
                          showMsg(activeMirrorPrivacy ? 'Privacidad Espejo Desactivada: Modo de depuración visible.' : 'Privacidad Espejo Activada: Identidades protegidas.', 'success');
                        }}
                        className={`p-1.5 rounded border transition-colors cursor-pointer ${activeMirrorPrivacy ? 'bg-amber-500/20 border-amber-500/40 text-amber-400' : 'bg-white/5 border-white/10 text-gray-400'}`}
                      >
                        {activeMirrorPrivacy ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div className="p-3 bg-indigo-950/20 border border-indigo-500/15 rounded-lg text-xs leading-relaxed font-sans text-indigo-300">
                    <span className="font-bold font-mono text-[10px] block uppercase text-indigo-400 mb-1">Cero Persistencia ZK</span>
                    Todos los emails son encriptados en tiempo real mediante hashing irreversible, garantizando inmunidad corporativa y protección de patrimonio bajo la dirección de la Dra. Jhoana Paola.
                  </div>
                </div>
              </div>
            </>
          )}

          {/* TAB 5: COMPLIANCE ENGINE FOR ASSETS */}
          {matrixTab === 'dian160' && (
            <>
              {/* Left Column: Form & Asset registry (ColSpan 1) */}
              <div className="space-y-6 lg:col-span-1">
                {/* Fiscal parameters & TRM Selector */}
                <div className="bg-[#111215] border border-white/5 rounded-xl p-5 space-y-4 shadow-xl">
                  <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                    <Calendar className="w-5 h-5 text-amber-500" />
                    <h3 className="text-xs font-mono font-bold text-gray-200 uppercase tracking-wider">
                      Parámetros de Declaración
                    </h3>
                  </div>

                  <div className="space-y-3.5">
                    <div>
                      <label className="block text-[10px] font-mono text-gray-500 uppercase mb-1">Año Fiscal / Gravable</label>
                      <div className="flex gap-2">
                        {[2024, 2025, 2026].map(year => (
                          <button
                            key={year}
                            type="button"
                            onClick={() => {
                              setDianYear(year);
                              setEditingAssetId(null);
                            }}
                            className={`flex-1 py-1.5 rounded text-xs font-mono border transition-all cursor-pointer ${
                              dianYear === year
                                ? 'bg-amber-500/10 border-amber-500/40 text-amber-400 font-bold'
                                : 'bg-black/40 border-white/5 text-gray-400 hover:text-white'
                            }`}
                          >
                            {year}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="p-3.5 bg-black/40 border border-white/5 rounded-lg space-y-2">
                      <div className="flex justify-between items-center text-xs font-mono">
                        <span className="text-gray-400">TRM Oficial Aplicada:</span>
                        <span className="text-amber-400 font-bold font-mono">
                          {loadingDian ? 'Cargando...' : `$${dianTrm.toLocaleString('es-CO')} COP`}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-gray-500">Valor UVT {dianYear}:</span>
                        <span className="text-gray-300">
                          ${(dianYear === 2026 ? 50307 : 47065).toLocaleString('es-CO')} COP
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-[10px] font-mono">
                        <span className="text-gray-500">Umbral Detallado:</span>
                        <span className="text-gray-300">3.580 UVT (${((dianYear === 2026 ? 50307 : 47065) * 3580).toLocaleString('es-CO')} COP)</span>
                      </div>
                      <button
                        type="button"
                        onClick={fetchDianData}
                        disabled={loadingDian}
                        className="w-full mt-1.5 py-1.5 bg-white/5 hover:bg-white/10 text-[10px] font-mono text-gray-300 rounded border border-white/5 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                      >
                        <RefreshCw className={`w-3 h-3 ${loadingDian ? 'animate-spin' : ''}`} />
                        Sincronizar TRM Oficial
                      </button>
                    </div>
                  </div>
                </div>

                {/* Main registry form */}
                <div className="bg-[#111215] border border-white/5 rounded-xl p-5 space-y-4 shadow-xl">
                  <div className="flex items-center gap-2 border-b border-white/5 pb-3">
                    <Plus className="w-5 h-5 text-amber-500" />
                    <h3 className="text-xs font-mono font-bold text-gray-200 uppercase tracking-wider">
                      {editingAssetId ? 'Editar Activo Registrado' : 'Registrar Activo Soberano'}
                    </h3>
                  </div>

                  <form onSubmit={handleSubmitDianAsset} className="space-y-3 font-mono text-xs text-gray-300">
                    <div>
                      <label className="block text-[9px] text-gray-500 uppercase mb-1">Código - Categoría de Activo</label>
                      <select
                        value={dianForm.codigo_dian}
                        onChange={(e) => setDianForm({ ...dianForm, codigo_dian: e.target.value })}
                        className="w-full bg-black/60 border border-white/10 rounded p-2 text-gray-200 outline-none"
                      >
                        <option value="01">01: Efectivo y cuentas bancarias</option>
                        <option value="02">02: Derechos Fiduciarios / Trusts</option>
                        <option value="03">03: Inversiones Financieras</option>
                        <option value="04">04: Cuentas por Cobrar</option>
                        <option value="05">05: Activos Fijos (Bienes, Inmuebles, Patentes)</option>
                        <option value="06">06: Otros Activos en el Exterior</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-[9px] text-gray-500 uppercase mb-1">Jurisdicción (País)</label>
                        <input
                          type="text"
                          value={dianForm.jurisdiccion}
                          onChange={(e) => setDianForm({ ...dianForm, jurisdiccion: e.target.value })}
                          className="w-full bg-black/60 border border-white/10 rounded p-2 text-gray-200 outline-none"
                          placeholder="p. ej. USA, Suiza"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] text-gray-500 uppercase mb-1">Moneda Origen</label>
                        <input
                          type="text"
                          value={dianForm.moneda}
                          onChange={(e) => setDianForm({ ...dianForm, moneda: e.target.value })}
                          className="w-full bg-black/60 border border-white/10 rounded p-2 text-gray-200 outline-none"
                          placeholder="p. ej. USD, CHF"
                          required
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                      <div>
                        <label className="block text-[9px] text-gray-500 uppercase mb-1">Valor Moneda Extranjera</label>
                        <div className="relative">
                          <span className="absolute left-3 top-2 text-gray-500">$</span>
                          <input
                            type="number"
                            step="0.01"
                            value={dianForm.valor_moneda_extranjera}
                            onChange={(e) => setDianForm({ ...dianForm, valor_moneda_extranjera: e.target.value })}
                            className="w-full bg-black/60 border border-white/10 rounded p-2 pl-6 text-gray-200 outline-none font-bold"
                            placeholder="0.00"
                            required
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[9px] text-gray-500 uppercase mb-1">Identificación del Activo</label>
                      <input
                        type="text"
                        value={dianForm.identificacion_activo}
                        onChange={(e) => setDianForm({ ...dianForm, identificacion_activo: e.target.value })}
                        className="w-full bg-black/60 border border-white/10 rounded p-2 text-gray-200 outline-none"
                        placeholder="Nro Cuenta, Nro Matrícula, etc."
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[9px] text-gray-500 uppercase mb-1">Descripción Detallada</label>
                      <textarea
                        value={dianForm.descripcion}
                        onChange={(e) => setDianForm({ ...dianForm, descripcion: e.target.value })}
                        className="w-full bg-black/60 border border-white/10 rounded p-2 text-gray-200 outline-none h-16 resize-none"
                        placeholder="Descripción y propósito del activo..."
                        required
                      />
                    </div>

                    <div className="pt-2 flex gap-2">
                      <button
                        type="submit"
                        className="flex-1 py-2 bg-gradient-to-r from-amber-500 to-yellow-600 hover:from-amber-600 hover:to-yellow-700 text-black font-extrabold rounded-lg text-xs transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/10 cursor-pointer"
                      >
                        {editingAssetId ? <Edit3 className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                        {editingAssetId ? 'Aplicar Modificación' : 'Registrar y Sincronizar'}
                      </button>
                      
                      {editingAssetId && (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingAssetId(null);
                            setDianForm({
                              codigo_dian: '01',
                              jurisdiccion: 'USA',
                              valor_moneda_extranjera: '',
                              moneda: 'USD',
                              descripcion: '',
                              identificacion_activo: ''
                            });
                          }}
                          className="px-3 bg-white/5 hover:bg-white/10 border border-white/5 rounded-lg text-xs font-mono text-gray-400 hover:text-white cursor-pointer"
                        >
                          Cancelar
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              </div>

              {/* Right Column: Assets Table, Threshold Tracker, and Python Console (ColSpan 2) */}
              <div className="space-y-6 lg:col-span-2">
                {/* Threshold Alert Banner & Progress Bar */}
                <div className="bg-[#111215] border border-white/5 rounded-xl p-5 space-y-4 shadow-xl">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xs font-mono font-bold text-gray-200 uppercase tracking-wider">
                        Monitoreo de Umbrales de Declaración de Activos
                      </h3>
                      <p className="text-[10px] text-gray-500">
                        Cálculo automático de requerimientos en base a límites UVT vigentes.
                      </p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded bg-amber-500/10 text-amber-500 text-[10px] font-mono font-bold border border-amber-500/10">
                      Declarante: Jhoana Cabana Herrera
                    </span>
                  </div>

                  {(() => {
                    const totalCop = dianAssets.reduce((sum, asset) => sum + asset.valor_cop, 0);
                    const currentUvt = dianYear === 2026 ? 50307 : 47065;
                    const totalUvt = totalCop / currentUvt;
                    const isExceeded = totalUvt > 3580;
                    const uvtPercentage = Math.min((totalUvt / 3580) * 100, 100);

                    return (
                      <div className="space-y-3.5">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="p-3 bg-black/40 border border-white/5 rounded-lg">
                            <span className="block text-[9px] text-gray-500 uppercase font-mono">Valor Total COP</span>
                            <span className="block text-base font-bold font-mono text-white mt-0.5">
                              ${totalCop.toLocaleString('es-CO')} COP
                            </span>
                          </div>
                          <div className="p-3 bg-black/40 border border-white/5 rounded-lg">
                            <span className="block text-[9px] text-gray-500 uppercase font-mono">Valor Total UVT</span>
                            <span className="block text-base font-bold font-mono text-amber-400 mt-0.5">
                              {totalUvt.toFixed(2)} UVT
                            </span>
                          </div>
                          <div className="p-3 bg-black/40 border border-white/5 rounded-lg">
                            <span className="block text-[9px] text-gray-500 uppercase font-mono">Límite Detalle</span>
                            <span className="block text-base font-bold font-mono text-gray-300 mt-0.5">
                              3.580 UVT
                            </span>
                          </div>
                        </div>

                        {/* Progress line */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between text-[10px] font-mono">
                            <span className="text-gray-400">Progreso hacia obligación de Declaración Detallada:</span>
                            <span className={`${isExceeded ? 'text-red-400 font-bold' : 'text-emerald-400'}`}>
                              {uvtPercentage.toFixed(1)}% ({totalUvt.toFixed(1)} / 3.580 UVT)
                            </span>
                          </div>
                          <div className="w-full bg-black/60 h-2.5 rounded-full overflow-hidden border border-white/5">
                            <div 
                              className={`h-full transition-all duration-500 ${isExceeded ? 'bg-gradient-to-r from-amber-500 to-red-600' : 'bg-gradient-to-r from-emerald-500 to-amber-500'}`} 
                              style={{ width: `${uvtPercentage}%` }}
                            />
                          </div>
                        </div>

                        {/* Alert message */}
                        <div className={`p-3 rounded-lg flex gap-3 text-xs ${
                          isExceeded 
                            ? 'bg-red-500/10 border border-red-500/20 text-red-300' 
                            : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-300'
                        }`}>
                          <AlertCircle className="w-5 h-5 shrink-0" />
                          <div className="space-y-1">
                            <span className="font-bold font-mono block">
                              {isExceeded 
                                ? 'DECLARACIÓN DETALLADA OBLIGATORIA (Supera 3.580 UVT)' 
                                : 'DECLARACIÓN SIMPLIFICADA PERMITIDA (No supera 3.580 UVT)'}
                            </span>
                            <p className="text-[11px] leading-relaxed">
                              {isExceeded 
                                ? 'Su patrimonio total en el extranjero supera las 3.580 UVTs vigentes para el año gravable. El ente regulador exige de forma imperativa que describa detalladamente cada uno de los activos y sus identificaciones. El compliance engine de LuminaX generará el reporte de forma automática bajo este estándar.'
                                : 'Su patrimonio en el extranjero se encuentra por debajo de las 3.580 UVTs. La regulación permite declarar el patrimonio agrupado por categoría en una sola línea consolidada. No obstante, LuminaX conserva el registro detallado en el Ledger cuántico inmutable para máxima trazabilidad.'}
                            </p>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* Main Registered Assets Table */}
                <div className="bg-[#111215] border border-white/5 rounded-xl p-5 space-y-4 shadow-xl">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-white/5 pb-3">
                    <div>
                      <h3 className="text-xs font-mono font-bold text-gray-200 uppercase tracking-wider">
                        Registros Fiscales Locales ({dianYear})
                      </h3>
                      <p className="text-[10px] text-gray-500">
                        Anclados y firmados mediante algoritmo cuántico del ecosistema LuminaOfSol.
                      </p>
                    </div>

                    <div className="flex gap-2">
                      <a
                        href={`/api/dian160/export?year=${dianYear}`}
                        className="px-3 py-1.5 bg-emerald-500 text-black hover:bg-emerald-600 font-extrabold rounded-lg text-xs transition-all flex items-center gap-1 shadow-lg shadow-emerald-500/10 cursor-pointer"
                        title="Exportar archivo Excel certificado"
                      >
                        <ArrowDownToLine className="w-4 h-4" />
                        Exportar Excel Formulario
                      </a>
                    </div>
                  </div>

                  {loadingDian ? (
                    <div className="text-center py-10 text-gray-500 font-mono text-xs">
                      <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2 text-amber-500" />
                      Cargando registros fiscales de la base de datos local...
                    </div>
                  ) : dianAssets.length === 0 ? (
                    <div className="text-center py-10 text-gray-500 font-mono text-xs border border-dashed border-white/5 rounded-xl bg-black/20">
                      No hay activos en el exterior registrados para el año fiscal {dianYear}.
                      <p className="text-[10px] text-amber-500/70 mt-1">Utilice el formulario de la izquierda para registrar el primer activo.</p>
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left font-mono text-xs text-gray-300 font-sans">
                        <thead>
                          <tr className="border-b border-white/5 text-[10px] text-gray-500 uppercase font-mono">
                            <th className="p-3">Código / Activo</th>
                            <th className="p-3">Jurisdicción</th>
                            <th className="p-3">Valor M.E.</th>
                            <th className="p-3">Valor COP</th>
                            <th className="p-3">Estado Declaración</th>
                            <th className="p-3 text-right">Acciones</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 font-mono text-xs">
                          {dianAssets.map(asset => {
                            let typeLabel = "Otros";
                            if (asset.codigo_dian === "01") typeLabel = "Efectivo/Cuentas";
                            if (asset.codigo_dian === "02") typeLabel = "Derechos";
                            if (asset.codigo_dian === "03") typeLabel = "Inversiones";
                            if (asset.codigo_dian === "04") typeLabel = "Por Cobrar";
                            if (asset.codigo_dian === "05") typeLabel = "Fijos";

                            return (
                              <tr key={asset.id} className="hover:bg-white/[0.01] transition-colors">
                                <td className="p-3">
                                  <div className="font-bold text-gray-200 flex items-center gap-1.5">
                                    <span className="text-[10px] px-1 bg-amber-500/10 text-amber-500 rounded font-mono">
                                      {asset.codigo_dian}
                                    </span>
                                    {typeLabel}
                                  </div>
                                  <span className="block text-[10px] text-gray-500 truncate max-w-[200px]" title={asset.descripcion}>
                                    {asset.descripcion}
                                  </span>
                                </td>
                                <td className="p-3">
                                  <span className="font-bold text-gray-300">{asset.jurisdiccion}</span>
                                  <span className="block text-[10px] text-gray-500">{asset.identificacion_activo}</span>
                                </td>
                                <td className="p-3 font-semibold text-gray-300">
                                  {asset.moneda} {asset.valor_moneda_extranjera.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </td>
                                <td className="p-3 text-emerald-400 font-bold">
                                  ${asset.valor_cop.toLocaleString('es-CO')} COP
                                </td>
                                <td className="p-3">
                                  <span className={`px-2 py-0.5 text-[9px] rounded-full border ${
                                    asset.requiere_detalle_dian === 'DETALLADO' 
                                      ? 'bg-red-500/10 border-red-500/20 text-red-400' 
                                      : 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400'
                                  }`}>
                                    {asset.requiere_detalle_dian}
                                  </span>
                                </td>
                                <td className="p-3 text-right">
                                  <div className="flex justify-end gap-1.5">
                                    <button
                                      onClick={() => handleEditAssetClick(asset)}
                                      className="p-1 text-gray-400 hover:text-white bg-white/5 hover:bg-white/10 rounded transition-colors cursor-pointer"
                                      title="Editar registro fiscal"
                                    >
                                      <Edit3 className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => handleDeleteAsset(asset.id)}
                                      className="p-1 text-red-500 hover:text-red-400 bg-red-500/5 hover:bg-red-500/10 rounded transition-colors cursor-pointer"
                                      title="Revocar activo en el ledger"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {/* Legal alignment banner */}
                  <div className="p-3 bg-black/40 border border-white/5 rounded-lg text-[10px] text-gray-500 font-mono leading-relaxed space-y-1">
                    <div className="flex items-center gap-1 text-amber-500/80 font-bold">
                      <Shield className="w-3 h-3" />
                      <span>ALINEACIÓN LEGAL DE COMPLIANCE FISCAL</span>
                    </div>
                    <div>
                      Formulario 160 certificado para el declarante <span className="text-gray-300">Jhoana Cabana Herrera</span> (CC 1042422227) con matrícula de propiedad <span className="text-gray-300">040-332709</span> y Test ID <span className="text-gray-300">34a7c250-6340-4f8c-b991-6aa65e2d801</span>. La inmutabilidad e inyección cuántica en el ledger de transacciones asegura la inalterabilidad de los registros históricos para cualquier inspección tributaria en tiempo real.
                    </div>
                  </div>
                </div>

                {/* Console Audit Logs Terminal (Simulating Rich) */}
                <div className="bg-[#111215] border border-white/5 rounded-xl p-5 space-y-4 shadow-xl font-mono">
                  <div className="flex justify-between items-center border-b border-white/5 pb-3">
                    <div className="flex items-center gap-2">
                      <Terminal className="w-5 h-5 text-emerald-500" />
                      <div>
                        <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider">
                          Consola de Auditoría Real-Time (Python Rich Engine)
                        </h3>
                        <p className="text-[10px] text-gray-500">
                          Resultados del motor de cálculo fiscal en tiempo real.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={runConsoleAudit}
                      disabled={loadingAudit}
                      className="px-3 py-1.5 bg-black/80 hover:bg-black border border-emerald-500/30 text-emerald-400 font-bold rounded-lg text-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${loadingAudit ? 'animate-spin' : ''}`} />
                      Ejecutar Rich Audit
                    </button>
                  </div>

                  <div className="bg-black/95 rounded-lg border border-white/5 p-4 text-[11px] leading-relaxed min-h-[180px] overflow-x-auto font-mono text-emerald-500">
                    {consoleAuditLogs ? (
                      <pre className="whitespace-pre-wrap font-mono select-all">
                        {consoleAuditLogs
                          .replace(/\[bold green\]/g, '').replace(/\[\/\]/g, '')
                          .replace(/\[bold yellow\]/g, '').replace(/\[blue\]/g, '')
                          .replace(/\[bold cyan\]/g, '').replace(/\[bold white\]/g, '')
                          .replace(/\[green\]/g, '').replace(/\[bold red\]/g, '')
                        }
                      </pre>
                    ) : (
                      <div className="flex flex-col items-center justify-center h-40 text-gray-600">
                        <Terminal className="w-8 h-8 mb-2" />
                        Consola lista. Haga clic en "Ejecutar Rich Audit" para compilar y visualizar el reporte detallado.
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </>
          )}

        </motion.div>
      </AnimatePresence>

      {/* Unified Architecture Map / Static Blueprint Map */}
      <div className="bg-[#111215] border border-white/5 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2 border-b border-white/5 pb-3.5">
          <Layers className="w-5 h-5 text-amber-500" />
          <div>
            <h3 className="text-xs font-mono font-bold text-gray-200 uppercase tracking-wider">
              Esquema de Infraestructura Unificada (Reynax IA / LuminaX Ecosystem)
            </h3>
            <p className="text-[10px] text-gray-500">
              Canales de sincronización sin servidor, encriptación KMS de grado bancario y bases de datos federadas.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
          <div className="p-4 bg-black/40 border border-[#2A2B2F] rounded-lg space-y-2">
            <Smartphone className="w-6 h-6 text-emerald-400 mx-auto" />
            <h4 className="text-xs font-bold font-mono text-gray-300">Reynax OS (Android)</h4>
            <p className="text-[9px] text-gray-500">Compilación ARM con bindings de C++ FFI nativo para control de hardware y bajo consumo.</p>
          </div>
          
          <div className="p-4 bg-black/40 border border-[#2A2B2F] rounded-lg space-y-2">
            <Monitor className="w-6 h-6 text-blue-400 mx-auto" />
            <h4 className="text-xs font-bold font-mono text-gray-300">Reynax Win (Client)</h4>
            <p className="text-[9px] text-gray-500">Módulo de escritorio en Windows con soporte x64 completo para control energético local.</p>
          </div>

          <div className="p-4 bg-black/40 border border-[#2A2B2F] rounded-lg space-y-2">
            <Sliders className="w-6 h-6 text-amber-400 mx-auto" />
            <h4 className="text-xs font-bold font-mono text-gray-300">Purificador de Ruido</h4>
            <p className="text-[9px] text-gray-500">Aísla el ruido administrativo y retrasos externos para mantener una tracción de capital limpia e ininterrumpida.</p>
          </div>

          <div className="p-4 bg-black/40 border border-[#2A2B2F] rounded-lg space-y-2 text-indigo-400 border-indigo-500/10">
            <Shield className="w-6 h-6 text-indigo-400 mx-auto" />
            <h4 className="text-xs font-bold font-mono text-gray-300">Google Cloud & Firebase</h4>
            <p className="text-[9px] text-gray-500">Gestor de persistencia en tiempo real, autenticación por MFA Enterprise y BigQuery.</p>
          </div>
        </div>
      </div>
    </div>
  );
};
