import React, { useState, useEffect, useRef } from 'react';
import { 
  ShieldCheck, 
  Cpu, 
  Activity, 
  Lock, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Terminal, 
  Zap, 
  RefreshCw, 
  Wallet, 
  Server, 
  Layers, 
  TrendingUp, 
  DollarSign, 
  ArrowRight, 
  Check, 
  ExternalLink,
  ChevronRight,
  Database
} from 'lucide-react';

export default function App() {
  // System State & Wallet Status
  const [walletConnected, setWalletConnected] = useState(true);
  const [walletAddress] = useState('0x71C...4E89');
  
  // Pipeline State & Form Inputs
  const [isExecuting, setIsExecuting] = useState(false);
  const [pipelineStep, setPipelineStep] = useState(0); // 0: Idle, 1: VerisTrust ZK, 2: Lumina Risk, 3: Blockchain Audit, 4: Complete
  
  const [formData, setFormData] = useState({
    entityIdMasked: '***22227',
    zkProofHash: '0xabc123def45678901234567890abcdef1234567890abcdef1234567890123456',
    assetValueUsd: 1500,
    amountUsdt: 500,
    nationalIdMasked: '***5678',
    daviplataPhoneMasked: '***4321'
  });

  // Simulator Metrics State
  const [availableLiquidity, setAvailableLiquidity] = useState(15000);
  const [volatilityIndex, setVolatilityIndex] = useState(0.12);
  const [usdtCopRate, setUsdtCopRate] = useState(3920.50);

  // Agent Status States
  const [verisTrustAgent, setVerisTrustAgent] = useState({
    status: 'IDLE', // IDLE, PROCESSING, VERIFIED, FAILED
    zkStatus: 'READY',
    riskScore: 0.02,
    rwaEligible: true
  });

  const [riskAgent, setRiskAgent] = useState({
    status: 'IDLE', // IDLE, PROCESSING, APPROVED, REJECTED, FLAGGED
    circuitBreaker: 'PASS',
    decision: 'NEUTRAL',
    riskScore: 0.05
  });

  const [auditAgent, setAuditAgent] = useState({
    status: 'IDLE', // IDLE, SEALING, SEALED
    auditHash: '---',
    blockNumber: null
  });

  // Real-time Terminal Log Stream
  const [logs, setLogs] = useState([
    { timestamp: new Date().toLocaleTimeString(), level: 'INFO', message: 'LuminaX System initialized. Lumina Cloud K8s cluster operational.' },
    { timestamp: new Date().toLocaleTimeString(), level: 'INFO', message: 'VerisTrust-LuminaOfSol ZK Verification module listening on port 3000.' },
    { timestamp: new Date().toLocaleTimeString(), level: 'SUCCESS', message: 'Connected to Solana / LuminaOfSol Oracles (USDT/COP Feed Active).' }
  ]);

  const terminalEndRef = useRef(null);

  // Auto scroll terminal logs
  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  // Handle Form Change
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const addLog = (level, message) => {
    const time = new Date().toLocaleTimeString();
    setLogs(prev => [...prev, { timestamp: time, level, message }]);
  };

  // Execute Unified Flow Simulation
  const executeUnifiedFlow = () => {
    if (isExecuting) return;

    setIsExecuting(true);
    setPipelineStep(1);

    // Reset Agent States
    setVerisTrustAgent({ status: 'PROCESSING', zkStatus: 'VERIFYING', riskScore: 0.02, rwaEligible: false });
    setRiskAgent({ status: 'IDLE', circuitBreaker: 'PENDING', decision: 'PROCESSING', riskScore: 0.0 });
    setAuditAgent({ status: 'IDLE', auditHash: '---', blockNumber: null });

    addLog('INFO', `[VerisTrust] Initiating Zero-Knowledge proof evaluation for Entity ID: ${formData.entityIdMasked}`);

    // STEP 1: VerisTrust Verification (1.5s delay)
    setTimeout(() => {
      const isZkValid = formData.zkProofHash.startsWith('0x') && formData.zkProofHash.length >= 32;

      if (!isZkValid) {
        setVerisTrustAgent({ status: 'FAILED', zkStatus: 'INVALID_PROOF', riskScore: 0.95, rwaEligible: false });
        addLog('ERROR', '[VerisTrust] REJECTED: ZK-Proof Hash is invalid or malformed. Circuit breaker triggered.');
        setIsExecuting(false);
        setPipelineStep(0);
        return;
      }

      setVerisTrustAgent({ status: 'VERIFIED', zkStatus: 'PASSED_ZK_KYC', riskScore: 0.02, rwaEligible: true });
      addLog('SUCCESS', '[VerisTrust] VERIFIED: ZK-Proof valid. Entity cleared AML/KYC requirements. RWA Eligible.');
      
      // Move to STEP 2: Lumina Risk Engine
      setPipelineStep(2);
      setRiskAgent(prev => ({ ...prev, status: 'PROCESSING' }));
      addLog('INFO', `[Lumina Core] Assessing transaction risk for ${formData.amountUsdt} USDT via Lumina Risk Agent.`);

      // STEP 2: Lumina Core Risk Engine (1.5s delay)
      setTimeout(() => {
        const parsedAmount = parseFloat(formData.amountUsdt);

        if (parsedAmount > availableLiquidity) {
          setRiskAgent({ status: 'REJECTED', circuitBreaker: 'FAILED_LIQUIDITY', decision: 'REJECTED', riskScore: 1.0 });
          addLog('ERROR', '[Lumina Core] REJECTED: Amount exceeds available liquidity in the DaviPlata local pool.');
          setIsExecuting(false);
          setPipelineStep(0);
          return;
        }

        if (volatilityIndex > 0.75) {
          setRiskAgent({ status: 'FLAGGED', circuitBreaker: 'VOLATILITY_WARNING', decision: 'FLAGGED_FOR_AUDIT', riskScore: 0.82 });
          addLog('WARN', '[Lumina Core] FLAGGED: High market volatility index detected (>0.75). Requiring manual signoff.');
        } else {
          setRiskAgent({ status: 'APPROVED', circuitBreaker: 'PASS', decision: 'APPROVED', riskScore: 0.04 });
          addLog('SUCCESS', '[Lumina Core] APPROVED: Liquidity, rate stability, and transaction limits cleared successfully.');
        }

        // Move to STEP 3: Immutable Hash & Seal
        setPipelineStep(3);
        setAuditAgent({ status: 'SEALING', auditHash: 'Generating...', blockNumber: null });
        addLog('INFO', '[Audit Engine] Constructing combined RCCO state payload for immutable hashing.');

        // STEP 3: Blockchain Audit Seal (1.5s delay)
        setTimeout(() => {
          const generatedHash = '0x' + Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('');
          const block = Math.floor(18000000 + Math.random() * 500000);

          setAuditAgent({ status: 'SEALED', auditHash: generatedHash, blockNumber: block });
          setPipelineStep(4);
          setIsExecuting(false);

          addLog('SUCCESS', `[Audit Engine] SEALED: Immutable transaction hash ${generatedHash.substring(0, 18)}... recorded on LuminaOfSol.`);
          addLog('SUCCESS', '== UNIFIED MULTI-AGENT EXECUTION PIPELINE COMPLETED SUCCESSFULLY ==');
        }, 1500);

      }, 1500);

    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans p-4 md:p-6 space-y-6 selection:bg-cyan-500/30 selection:text-cyan-200">
      
      {/* 1. HEADER & SYSTEM STATUS BAR */}
      <header className="flex flex-col lg:flex-row justify-between items-start lg:items-center p-4 md:p-5 bg-slate-900/80 border border-slate-800/80 rounded-2xl backdrop-blur-xl gap-4 shadow-xl shadow-cyan-950/10">
        <div className="flex items-center space-x-3">
          <div className="p-2.5 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl shadow-lg shadow-cyan-500/20">
            <Zap className="w-6 h-6 text-slate-950 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl md:text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                LuminaX Dashboard
              </h1>
              <span className="px-2 py-0.5 text-xs font-mono font-semibold bg-cyan-950 text-cyan-400 border border-cyan-800/50 rounded-full">
                v2.4-Core
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">Orquestación autónoma de inteligencia financiera descentralizada</p>
          </div>
        </div>

        {/* System Badges */}
        <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
          <div className="flex items-center space-x-2 px-3 py-1.5 bg-slate-950/60 border border-slate-800 rounded-lg">
            <Server className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span className="text-slate-400">K8s Lumina Cloud:</span>
            <span className="text-emerald-400 font-semibold">HEALTHY</span>
          </div>

          <div className="flex items-center space-x-2 px-3 py-1.5 bg-slate-950/60 border border-slate-800 rounded-lg">
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span className="text-slate-400">Network:</span>
            <span className="text-cyan-300 font-semibold">Solana / LuminaOfSol</span>
          </div>

          <button 
            onClick={() => setWalletConnected(!walletConnected)}
            className={`flex items-center space-x-2 px-3.5 py-1.5 rounded-lg border transition-all duration-200 ${
              walletConnected 
                ? 'bg-cyan-950/40 border-cyan-500/40 text-cyan-300 hover:border-cyan-400' 
                : 'bg-rose-950/40 border-rose-500/40 text-rose-300 hover:border-rose-400'
            }`}
          >
            <Wallet className="w-3.5 h-3.5" />
            <span>{walletConnected ? walletAddress : 'Connect Wallet'}</span>
          </button>
        </div>
      </header>

      {/* METRICS DASHBOARD STRIP */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pool Liquidity */}
        <div className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-xl backdrop-blur-md relative overflow-hidden group hover:border-slate-700 transition">
          <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition">
            <DollarSign className="w-16 h-16 text-emerald-400" />
          </div>
          <span className="text-xs text-slate-400 font-mono uppercase tracking-wider">Pool Liquidity (USDT)</span>
          <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">
            ${availableLiquidity.toLocaleString()} <span className="text-xs text-slate-500 font-normal">USDT</span>
          </div>
          <div className="text-xs text-emerald-500/80 mt-1 flex items-center gap-1">
            <CheckCircle2 className="w-3 h-3" /> Local DaviPlata Pool Active
          </div>
        </div>

        {/* Market Rate */}
        <div className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-xl backdrop-blur-md relative overflow-hidden group hover:border-slate-700 transition">
          <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition">
            <TrendingUp className="w-16 h-16 text-cyan-400" />
          </div>
          <span className="text-xs text-slate-400 font-mono uppercase tracking-wider">Oracle Rate (USDT/COP)</span>
          <div className="text-2xl font-bold font-mono text-cyan-400 mt-1">
            ${usdtCopRate.toFixed(2)} <span className="text-xs text-slate-500 font-normal">COP</span>
          </div>
          <div className="text-xs text-cyan-500/80 mt-1 flex items-center gap-1">
            <Activity className="w-3 h-3 animate-pulse" /> Live Chainlink/Lumina Feed
          </div>
        </div>

        {/* Volatility Index */}
        <div className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-xl backdrop-blur-md relative overflow-hidden group hover:border-slate-700 transition">
          <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition">
            <Activity className="w-16 h-16 text-amber-400" />
          </div>
          <span className="text-xs text-slate-400 font-mono uppercase tracking-wider">Volatility Index</span>
          <div className="text-2xl font-bold font-mono text-amber-300 mt-1">
            {volatilityIndex} <span className="text-xs text-slate-500 font-normal">/ 1.0</span>
          </div>
          <div className="text-xs text-amber-500/80 mt-1 flex items-center gap-1">
            <ShieldCheck className="w-3 h-3" /> Safe Level (&lt; 0.75)
          </div>
        </div>

        {/* Active MAS Agents */}
        <div className="p-4 bg-slate-900/60 border border-slate-800/80 rounded-xl backdrop-blur-md relative overflow-hidden group hover:border-slate-700 transition">
          <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition">
            <Cpu className="w-16 h-16 text-violet-400" />
          </div>
          <span className="text-xs text-slate-400 font-mono uppercase tracking-wider">Active MAS Core</span>
          <div className="text-2xl font-bold font-mono text-violet-300 mt-1">
            3 <span className="text-xs text-slate-500 font-normal">Cognitive Agents</span>
          </div>
          <div className="text-xs text-violet-400/80 mt-1 flex items-center gap-1">
            <Database className="w-3 h-3" /> RCCO Cognition Engine Active
          </div>
        </div>
      </div>

      {/* 2. UNIFIED FLOW EXECUTION PANEL & LIVE PIPELINE PROGRESS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Form Panel (Left) */}
        <div className="lg:col-span-5 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Layers className="w-5 h-5 text-cyan-400" />
                <h2 className="font-semibold text-slate-200">Orquestador de Flujo Unificado</h2>
              </div>
              <span className="text-xs font-mono text-slate-400 bg-slate-950 px-2 py-1 rounded border border-slate-800">
                NestJS Gateway
              </span>
            </div>

            {/* VerisTrust Inputs Section */}
            <div className="space-y-3">
              <span className="text-xs font-mono text-cyan-400 font-semibold tracking-wider uppercase flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> 1. VerisTrust Parameters (ZK-Proof & RWA)
              </span>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-slate-400">Entity ID Masked</label>
                  <input 
                    type="text" 
                    name="entityIdMasked"
                    value={formData.entityIdMasked}
                    onChange={handleInputChange}
                    className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-cyan-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-slate-400">Asset Value ($ USD)</label>
                  <input 
                    type="number" 
                    name="assetValueUsd"
                    value={formData.assetValueUsd}
                    onChange={handleInputChange}
                    className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-cyan-200 focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[11px] font-mono text-slate-400">ZK Proof Hash (SHA-256)</label>
                <input 
                  type="text" 
                  name="zkProofHash"
                  value={formData.zkProofHash}
                  onChange={handleInputChange}
                  className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-300 focus:outline-none focus:border-cyan-500 truncate"
                />
              </div>
            </div>

            {/* Lumina Core Off-Ramp Section */}
            <div className="space-y-3 mt-5 pt-4 border-t border-slate-800/80">
              <span className="text-xs font-mono text-violet-400 font-semibold tracking-wider uppercase flex items-center gap-1">
                <Zap className="w-3.5 h-3.5" /> 2. Lumina Core Off-Ramp (USDT / COP)
              </span>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-[11px] font-mono text-slate-400">Amount (USDT)</label>
                  <input 
                    type="number" 
                    name="amountUsdt"
                    value={formData.amountUsdt}
                    onChange={handleInputChange}
                    className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-violet-200 focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-slate-400">National ID</label>
                  <input 
                    type="text" 
                    name="nationalIdMasked"
                    value={formData.nationalIdMasked}
                    onChange={handleInputChange}
                    className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-300 focus:outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label className="text-[11px] font-mono text-slate-400">DaviPlata Phone</label>
                  <input 
                    type="text" 
                    name="daviplataPhoneMasked"
                    value={formData.daviplataPhoneMasked}
                    onChange={handleInputChange}
                    className="w-full mt-1 bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs font-mono text-slate-300 focus:outline-none focus:border-violet-500"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Trigger Button */}
          <button
            onClick={executeUnifiedFlow}
            disabled={isExecuting}
            className={`w-full mt-6 py-3 px-4 rounded-xl font-mono text-xs font-bold tracking-wider uppercase flex items-center justify-center space-x-2 transition-all duration-300 shadow-lg ${
              isExecuting
                ? 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700'
                : 'bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 hover:from-cyan-400 hover:to-violet-500 text-slate-950 shadow-cyan-500/20 active:scale-[0.99]'
            }`}
          >
            {isExecuting ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin text-slate-400" />
                <span>Orquestando Agentes Cognitive...</span>
              </>
            ) : (
              <>
                <Zap className="w-4 h-4 fill-current" />
                <span>Ejecutar Flujo Unificado</span>
              </>
            )}
          </button>
        </div>

        {/* Live Pipeline Display (Right) */}
        <div className="lg:col-span-7 bg-slate-900/80 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl flex flex-col justify-between shadow-xl">
          <div>
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <Activity className="w-5 h-5 text-emerald-400" />
                <h2 className="font-semibold text-slate-200">Pipeline de Ejecución Multi-Agente (MAS)</h2>
              </div>
              <span className="text-xs font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800 px-2.5 py-1 rounded-full">
                {pipelineStep === 0 && 'STATUS: IDLE'}
                {pipelineStep === 1 && 'STATUS: VERISTRUST ZK CHECK'}
                {pipelineStep === 2 && 'STATUS: LUMINA RISK ENGINE'}
                {pipelineStep === 3 && 'STATUS: AUDIT SEALING'}
                {pipelineStep === 4 && 'STATUS: COMPLETED'}
              </span>
            </div>

            {/* Pipeline Step Visualizer */}
            <div className="space-y-4 my-2">
              
              {/* Step 1 */}
              <div className={`p-4 rounded-xl border transition-all duration-300 ${
                pipelineStep === 1 ? 'bg-cyan-950/30 border-cyan-500/60 shadow-lg shadow-cyan-950/20' :
                pipelineStep > 1 ? 'bg-slate-950/60 border-emerald-500/40' : 'bg-slate-950/30 border-slate-800/80'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${
                      pipelineStep === 1 ? 'bg-cyan-500 text-slate-950 animate-pulse' :
                      pipelineStep > 1 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'
                    }`}>
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-200">Fase 1: VerisTrust ZK-KYC & RWA Compliance</h3>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">Validación de prueba Zero-Knowledge y cumplimiento legal de activo RWA</p>
                    </div>
                  </div>
                  <div>
                    {pipelineStep === 1 && <RefreshCw className="w-5 h-5 text-cyan-400 animate-spin" />}
                    {pipelineStep > 1 && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                    {pipelineStep === 0 && <span className="text-xs font-mono text-slate-600">PENDING</span>}
                  </div>
                </div>
              </div>

              {/* Step 2 */}
              <div className={`p-4 rounded-xl border transition-all duration-300 ${
                pipelineStep === 2 ? 'bg-violet-950/30 border-violet-500/60 shadow-lg shadow-violet-950/20' :
                pipelineStep > 2 ? 'bg-slate-950/60 border-emerald-500/40' : 'bg-slate-950/30 border-slate-800/80'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${
                      pipelineStep === 2 ? 'bg-violet-500 text-slate-950 animate-pulse' :
                      pipelineStep > 2 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'
                    }`}>
                      <Cpu className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-200">Fase 2: Lumina Risk Engine & Volatility Agent</h3>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">Evaluación de liquidez local en pool, límites operativos e índice de riesgo</p>
                    </div>
                  </div>
                  <div>
                    {pipelineStep === 2 && <RefreshCw className="w-5 h-5 text-violet-400 animate-spin" />}
                    {pipelineStep > 2 && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                    {pipelineStep < 2 && <span className="text-xs font-mono text-slate-600">PENDING</span>}
                  </div>
                </div>
              </div>

              {/* Step 3 */}
              <div className={`p-4 rounded-xl border transition-all duration-300 ${
                pipelineStep === 3 ? 'bg-amber-950/30 border-amber-500/60 shadow-lg shadow-amber-950/20' :
                pipelineStep > 3 ? 'bg-slate-950/60 border-emerald-500/40' : 'bg-slate-950/30 border-slate-800/80'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${
                      pipelineStep === 3 ? 'bg-amber-500 text-slate-950 animate-pulse' :
                      pipelineStep > 3 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-500'
                    }`}>
                      <Lock className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-slate-200">Fase 3: Blockchain Audit Seal (LuminaOfSol)</h3>
                      <p className="text-xs text-slate-400 font-mono mt-0.5">Generación de Hash SHA-256 e inmutabilidad en smart contract</p>
                    </div>
                  </div>
                  <div>
                    {pipelineStep === 3 && <RefreshCw className="w-5 h-5 text-amber-400 animate-spin" />}
                    {pipelineStep > 3 && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
                    {pipelineStep < 3 && <span className="text-xs font-mono text-slate-600">PENDING</span>}
                  </div>
                </div>
              </div>

            </div>
          </div>

          {/* Audit Seal Final Display Box */}
          <div className="mt-4 p-3.5 bg-slate-950 border border-slate-800 rounded-xl font-mono text-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
            <div>
              <span className="text-slate-500">Immutable Audit Proof:</span>
              <div className="text-cyan-300 font-semibold truncate max-w-md">
                {auditAgent.auditHash}
              </div>
            </div>
            {auditAgent.blockNumber && (
              <span className="px-2.5 py-1 bg-emerald-950/80 text-emerald-400 border border-emerald-800 rounded text-[11px] font-bold">
                BLOCK #{auditAgent.blockNumber}
              </span>
            )}
          </div>
        </div>

      </div>

      {/* 3. MULTI-AGENT SYSTEM (MAS) LIVE CARDS MONITOR */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Agent 1: VerisTrust */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl relative overflow-hidden">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center space-x-2">
              <ShieldCheck className="w-5 h-5 text-cyan-400" />
              <h3 className="font-semibold text-slate-200 text-sm">VerisTrust Agent</h3>
            </div>
            <span className={`px-2 py-0.5 text-[10px] font-mono rounded font-bold uppercase ${
              verisTrustAgent.status === 'VERIFIED' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
              verisTrustAgent.status === 'FAILED' ? 'bg-rose-950 text-rose-400 border border-rose-800' :
              verisTrustAgent.status === 'PROCESSING' ? 'bg-cyan-950 text-cyan-400 border border-cyan-800 animate-pulse' :
              'bg-slate-800 text-slate-400'
            }`}>
              {verisTrustAgent.status}
            </span>
          </div>

          <div className="mt-4 space-y-2.5 font-mono text-xs">
            <div className="flex justify-between py-1 border-b border-slate-800/40">
              <span className="text-slate-400">ZK Proof Status:</span>
              <span className="text-slate-200 font-semibold">{verisTrustAgent.zkStatus}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/40">
              <span className="text-slate-400">RWA Eligibility:</span>
              <span className={verisTrustAgent.rwaEligible ? 'text-emerald-400' : 'text-slate-500'}>
                {verisTrustAgent.rwaEligible ? 'APPROVED' : 'PENDING'}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Compliance Risk Score:</span>
              <span className="text-cyan-300 font-bold">{verisTrustAgent.riskScore}</span>
            </div>
          </div>
        </div>

        {/* Agent 2: Lumina Risk Agent */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl relative overflow-hidden">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center space-x-2">
              <Cpu className="w-5 h-5 text-violet-400" />
              <h3 className="font-semibold text-slate-200 text-sm">Lumina Risk Agent</h3>
            </div>
            <span className={`px-2 py-0.5 text-[10px] font-mono rounded font-bold uppercase ${
              riskAgent.status === 'APPROVED' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
              riskAgent.status === 'REJECTED' ? 'bg-rose-950 text-rose-400 border border-rose-800' :
              riskAgent.status === 'FLAGGED' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
              riskAgent.status === 'PROCESSING' ? 'bg-violet-950 text-violet-400 border border-violet-800 animate-pulse' :
              'bg-slate-800 text-slate-400'
            }`}>
              {riskAgent.status}
            </span>
          </div>

          <div className="mt-4 space-y-2.5 font-mono text-xs">
            <div className="flex justify-between py-1 border-b border-slate-800/40">
              <span className="text-slate-400">Circuit Breaker:</span>
              <span className="text-slate-200 font-semibold">{riskAgent.circuitBreaker}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/40">
              <span className="text-slate-400">Financial Decision:</span>
              <span className={
                riskAgent.decision === 'APPROVED' ? 'text-emerald-400' :
                riskAgent.decision === 'REJECTED' ? 'text-rose-400' : 'text-slate-500'
              }>
                {riskAgent.decision}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Calculated Risk Score:</span>
              <span className="text-violet-300 font-bold">{riskAgent.riskScore}</span>
            </div>
          </div>
        </div>

        {/* Agent 3: Blockchain Audit Seal Agent */}
        <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-5 backdrop-blur-xl relative overflow-hidden">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center space-x-2">
              <Lock className="w-5 h-5 text-amber-400" />
              <h3 className="font-semibold text-slate-200 text-sm">Audit & Oracles Engine</h3>
            </div>
            <span className={`px-2 py-0.5 text-[10px] font-mono rounded font-bold uppercase ${
              auditAgent.status === 'SEALED' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
              auditAgent.status === 'SEALING' ? 'bg-amber-950 text-amber-400 border border-amber-800 animate-pulse' :
              'bg-slate-800 text-slate-400'
            }`}>
              {auditAgent.status}
            </span>
          </div>

          <div className="mt-4 space-y-2.5 font-mono text-xs">
            <div className="flex justify-between py-1 border-b border-slate-800/40">
              <span className="text-slate-400">Smart Contract:</span>
              <span className="text-amber-300 font-semibold truncate max-w-[130px]">LuminaAuditRegistry.sol</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/40">
              <span className="text-slate-400">PII Masking:</span>
              <span className="text-emerald-400 font-semibold">ENFORCED (SHA-256)</span>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-400">Target Chain:</span>
              <span className="text-cyan-300 font-bold">LuminaOfSol Network</span>
            </div>
          </div>
        </div>

      </div>

      {/* 4. REAL-TIME AUDIT LOG TERMINAL */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 font-mono shadow-2xl">
        <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-800/80">
          <div className="flex items-center space-x-2">
            <Terminal className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-semibold text-slate-300">Live Backend Terminal & LLM Reasoning Stream</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
            <span className="text-[11px] text-slate-500">NestJS Bus Streaming</span>
          </div>
        </div>

        {/* Scrollable Logs Window */}
        <div className="h-44 overflow-y-auto space-y-1.5 text-xs text-slate-300 pr-2 scrollbar-thin scrollbar-thumb-slate-800">
          {logs.map((log, idx) => (
            <div key={idx} className="flex items-start space-x-2 leading-relaxed">
              <span className="text-slate-600 shrink-0">[{log.timestamp}]</span>
              <span className={`px-1.5 py-0.2 text-[10px] rounded shrink-0 ${
                log.level === 'SUCCESS' ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' :
                log.level === 'ERROR' ? 'bg-rose-950 text-rose-400 border border-rose-800' :
                log.level === 'WARN' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                'bg-slate-900 text-cyan-400 border border-slate-800'
              }`}>
                {log.level}
              </span>
              <span className="text-slate-300 break-all">{log.message}</span>
            </div>
          ))}
          <div ref={terminalEndRef} />
        </div>
      </div>

    </div>
  );
}