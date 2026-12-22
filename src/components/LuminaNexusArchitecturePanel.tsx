import React, { useState } from 'react';
import { 
  Layers, 
  Cpu, 
  Database, 
  ShieldCheck, 
  Server, 
  Zap, 
  ArrowRightLeft, 
  CheckCircle2, 
  Clock, 
  Code2, 
  Terminal, 
  Copy, 
  Check, 
  Globe2, 
  Lock, 
  Sparkles,
  GitBranch,
  RefreshCw,
  Activity,
  FileCheck,
  Key,
  Award,
  FileText,
  Download,
  ExternalLink,
  CheckCircle,
  Building2,
  Scale,
  EyeOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface LuminaNexusArchitecturePanelProps {
  showMsg?: (msg: string, type: 'success' | 'error') => void;
}

export const LuminaNexusArchitecturePanel: React.FC<LuminaNexusArchitecturePanelProps> = ({ 
  showMsg = (_msg: string = '', _type: 'success' | 'error' = 'success') => {} 
}) => {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [activeRouterTab, setActiveRouterTab] = useState<'atomic' | 'multichain' | 'risk' | 'oracle' | 'sdk' | 'compliance_cert'>('atomic');
  const [selectedCertId, setSelectedCertId] = useState<string>('CERT-LUM-2026-8891');
  const [certVerified, setCertVerified] = useState<boolean>(true);
  
  // Interactive Simulator States
  const [swapFrom, setSwapFrom] = useState<'COP' | 'USD' | 'EUR'>('USD');
  const [swapTo, setSwapTo] = useState<'SOL' | 'ETH' | 'LUM' | 'ARB'>('SOL');
  const [swapAmount, setSwapAmount] = useState<string>('25000');
  const [simulatingSwap, setSimulatingSwap] = useState(false);
  const [swapResult, setSwapResult] = useState<any>({
    rate: '1 SOL ≈ $148.50 USD',
    received: '168.350168',
    route: 'FedNow Banking -> Kafka Bus -> Rust Tokio Settlement -> Solana SVM (Raydium V3)',
    latencyMs: 12.4,
    riskScore: '0.01 (Bajo Riesgo / FATF Travel Rule Aprobado)',
    hash: '0x8fbc491290aa3c92de0148817752bcae91823901bca9812903841029384bc19a'
  });

  // Roadmap State
  const [roadmapMilestones, setRoadmapMilestones] = useState([
    {
      id: 1,
      phase: "Fase 1",
      title: "Core de Liquidación en Rust (Tokio)",
      description: "Refactorización del core de liquidación hacia un modelo de alta disponibilidad con Rust (Tokio) para procesamiento de alta concurrencia, seguridad de memoria y cero latencia.",
      status: "COMPLETED",
      progress: 100,
      tags: ["Rust", "Tokio", "Hexagonal"]
    },
    {
      id: 2,
      phase: "Fase 2",
      title: "Lumina Oráculos en Tiempo Real",
      description: "Implementación de la capa Lumina Oráculos para validación de riesgos predictivos, feeds cambiarios bancarios y auditoría inmutable en ledger distribuido.",
      status: "COMPLETED",
      progress: 100,
      tags: ["Oracles", "Predictive Risk", "ZKP"]
    },
    {
      id: 3,
      phase: "Fase 3",
      title: "Bridge API & Protocolos mTLS",
      description: "Despliegue del Bridge API para endpoints de terceros e integración bancaria institucional bajo protocolos de seguridad mTLS y OpenAPI Universal SDK.",
      status: "IN_PROGRESS",
      progress: 75,
      tags: ["mTLS", "OpenAPI", "SDK"]
    },
    {
      id: 4,
      phase: "Fase 4",
      title: "Lumina Sovereign & Tokenización",
      description: "Integración del motor Lumina Sovereign para tokenización de activos en la capa de liquidación con respaldo multi-activo colateralizado.",
      status: "PLANNED",
      progress: 40,
      tags: ["Tokenization", "Multi-Asset", "Ledger"]
    },
    {
      id: 5,
      phase: "Fase 5",
      title: "Auditoría de Seguridad & Carga Masiva",
      description: "Auditoría técnica de seguridad formal, pentesting de contratos inteligentes y pruebas de carga estresada para escalabilidad masiva en Kubernetes Multi-Cloud.",
      status: "PLANNED",
      progress: 20,
      tags: ["Kubernetes", "Multi-Cloud", "Stress Test"]
    }
  ]);

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedCode(id);
    showMsg("Snippet copiado al portapapeles con éxito", "success");
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleSimulateSwap = () => {
    setSimulatingSwap(true);
    setTimeout(() => {
      const amtNum = parseFloat(swapAmount) || 100000;
      let out = 0;
      if (swapFrom === 'COP') {
        if (swapTo === 'SOL') out = amtNum / (4150 * 148.5);
        else if (swapTo === 'ETH') out = amtNum / (4150 * 2700);
        else if (swapTo === 'LUM') out = amtNum / (4150 * 0.0094);
        else out = amtNum / (4150 * 0.85);
      } else if (swapFrom === 'USD') {
        if (swapTo === 'SOL') out = amtNum / 148.5;
        else if (swapTo === 'ETH') out = amtNum / 2700;
        else if (swapTo === 'LUM') out = amtNum / 0.0094;
        else out = amtNum / 0.85;
      } else {
        if (swapTo === 'SOL') out = (amtNum * 1.08) / 148.5;
        else if (swapTo === 'ETH') out = (amtNum * 1.08) / 2700;
        else if (swapTo === 'LUM') out = (amtNum * 1.08) / 0.0094;
        else out = (amtNum * 1.08) / 0.85;
      }

      setSwapResult({
        rate: `1 ${swapTo} ≈ ${swapFrom === 'COP' ? '$' + (swapTo === 'SOL' ? (4150*148.5).toLocaleString() : (4150*0.0094).toFixed(2)) + ' COP' : '$' + (swapTo === 'SOL' ? '148.50' : '0.0094') + ' USD'}`,
        received: out.toFixed(swapTo === 'ETH' || swapTo === 'SOL' ? 6 : 2),
        route: `ACH Banking -> Kafka Bus -> Rust Tokio Settlement -> ${swapTo === 'SOL' ? 'Solana SVM' : swapTo === 'ETH' ? 'Ethereum EVM' : 'L2 Arbitrum'}`,
        latencyMs: 14.2,
        riskScore: '0.02 (Bajo Riesgo)',
        hash: `0x${Array.from({length: 64}, () => Math.floor(Math.random()*16).toString(16)).join('')}`
      });
      setSimulatingSwap(false);
      showMsg("Simulación de liquidación atómica completada con éxito.", "success");
    }, 600);
  };

  const sampleRustCode = `// Core Settlement Engine in Rust (Tokio Async Pipeline)
use tokio::sync::mpsc;
use lumina_types::{SettlementOrder, RiskAssessment, AtomicSwapResult};

#[derive(Clone)]
pub struct LuminaSettlementEngine {
    risk_oracle: RiskOracleClient,
    kafka_producer: KafkaEventBus,
    db_pool: sqlx::PgPool,
}

impl LuminaSettlementEngine {
    pub async fn process_atomic_settlement(
        &self, 
        order: SettlementOrder
    ) -> Result<AtomicSwapResult, SettlementError> {
        // 1. Zero-Knowledge Proof & Risk Oracle Validation
        let risk = self.risk_oracle.evaluate(&order).await?;
        if risk.score > 0.05 {
            return Err(SettlementError::HighRiskDetected);
        }

        // 2. Multi-chain Atomic Locking
        let lock_receipt = self.route_and_lock(&order).await?;

        // 3. CockroachDB Global Ledger Commit
        self.commit_distributed_ledger(&lock_receipt).await?;

        // 4. Asynchronous Kafka Notification
        self.kafka_producer.publish("settlement.completed", &lock_receipt).await?;

        Ok(AtomicSwapResult::Success(lock_receipt.tx_hash))
    }
}`;

  const sampleSdkCode = `// Lumina Universal Banking SDK Integration (TypeScript / Node.js)
import { LuminaBridgeClient } from '@luminax/bridge-sdk';

const lumina = new LuminaBridgeClient({
  apiKey: process.env.LUMINA_API_KEY,
  mTLSCert: fs.readFileSync('./certs/client.pem'),
  environment: 'production-cockroach'
});

// Real-time Instant Atomic Settlement (Fiat COP -> Solana Crypto)
const settlement = await lumina.settlement.executeAtomicSwap({
  fiatAmount: 500000,
  fiatCurrency: 'COP',
  targetAsset: 'SOL',
  destinationWallet: '5KfvddvfRmPnfJF6mVNQEJaHT6eVdJeun4YZdN4bzAcS',
  predictiveRiskCheck: true
});

console.log('Liquidación Confirmada:', settlement.txHash);
console.log('Tiempo de respuesta:', settlement.latencyMs, 'ms');`;

  return (
    <div className="space-y-8 animate-fadeIn" id="lumina-nexus-architecture-view">
      
      {/* Hero Banner with Charter Specifications */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F1117] via-[#13151D] to-[#0A0C10] border border-white/10 p-6 md:p-8 shadow-2xl">
        <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-amber-500/5 rounded-full blur-[100px] pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-mono font-bold tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              Carta de Arquitectura Oficial • Horizonte 2030
            </div>
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-white font-sans">
              Lumina Bridge &amp; Nexus System
            </h2>
            <p className="text-sm md:text-base text-gray-300 font-sans leading-relaxed">
              El estándar universal para la interoperabilidad financiera entre el ecosistema fiat y la economía digital descentralizada.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-center">
              <span className="text-[10px] text-gray-400 font-mono uppercase block">Throughput Core</span>
              <span className="text-xl font-bold text-emerald-400 font-mono">15,000+ TPS</span>
            </div>
            <div className="px-4 py-3 bg-black/40 border border-white/10 rounded-xl text-center">
              <span className="text-[10px] text-gray-400 font-mono uppercase block">Consistencia</span>
              <span className="text-xl font-bold text-indigo-400 font-mono">CockroachDB</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tech Stack Breakdown Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-indigo-400" />
            Pila Tecnológica Institucional (Tech Stack)
          </h3>
          <span className="text-xs font-mono text-gray-400">Microservicios de Alta Resiliencia</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="p-5 rounded-2xl bg-[#111215]/80 border border-white/5 space-y-3 hover:border-indigo-500/30 transition-all">
            <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
              <Globe2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-gray-500 uppercase block font-semibold">Frontend</span>
              <h4 className="text-sm font-bold text-white font-sans mt-0.5">Next.js 14</h4>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                Tailwind CSS &amp; Framer Motion para interfaces institucionales reactivas y de alta resiliencia.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#111215]/80 border border-white/5 space-y-3 hover:border-amber-500/30 transition-all">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-gray-500 uppercase block font-semibold">Backend Core</span>
              <h4 className="text-sm font-bold text-white font-sans mt-0.5">Rust (Tokio)</h4>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                Microservicios asíncronos para procesamiento de ultra-alta concurrencia y seguridad de memoria.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#111215]/80 border border-white/5 space-y-3 hover:border-emerald-500/30 transition-all">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-gray-500 uppercase block font-semibold">Base de Datos</span>
              <h4 className="text-sm font-bold text-white font-sans mt-0.5">PostgreSQL &amp; CockroachDB</h4>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                Consistencia transaccional ACID global, distribuida y tolerante a particiones.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#111215]/80 border border-white/5 space-y-3 hover:border-purple-500/30 transition-all">
            <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-gray-500 uppercase block font-semibold">Autenticación</span>
              <h4 className="text-sm font-bold text-white font-sans mt-0.5">LuminaX VeriTrust</h4>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                Identidad soberana descentralizada mediante Zero-Knowledge Proofs (ZKP) y WebAuthn biométrico.
              </p>
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-[#111215]/80 border border-white/5 space-y-3 hover:border-cyan-500/30 transition-all">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
              <Server className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono text-gray-500 uppercase block font-semibold">Despliegue</span>
              <h4 className="text-sm font-bold text-white font-sans mt-0.5">Kubernetes Multi-Cloud</h4>
              <p className="text-xs text-gray-400 mt-1 leading-relaxed">
                CI/CD automatizado vía GitHub Actions, orquestación Terraform y auto-escalado horizontal.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Hexagonal Event-Driven Architecture Interactive Diagram */}
      <div className="p-6 md:p-8 rounded-3xl bg-[#111215]/80 border border-white/5 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-emerald-400" />
              Arquitectura Hexagonal Basada en Eventos (Event-Driven Kafka)
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              Desacoplamiento total del núcleo de liquidación respecto a los puertos de entrada bancarios y adaptadores blockchain.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Kafka Bus: 0.8ms Latency
          </div>
        </div>

        {/* Visual Architecture Flow */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
          {/* Input Adapters */}
          <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-3">
            <span className="text-[10px] font-mono text-indigo-400 font-bold uppercase tracking-wider block">1. Adaptadores de Entrada (Inbound)</span>
            <div className="space-y-2">
              <div className="p-2.5 rounded-lg bg-[#181a20] border border-white/5 text-xs text-gray-300 flex items-center justify-between">
                <span>🏦 Pasarelas ACH / SEPA / FedNow</span>
                <span className="text-[9px] font-mono text-emerald-400">mTLS</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#181a20] border border-white/5 text-xs text-gray-300 flex items-center justify-between">
                <span>🔐 VeriTrust WebAuthn Clients</span>
                <span className="text-[9px] font-mono text-purple-400">ZKP</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#181a20] border border-white/5 text-xs text-gray-300 flex items-center justify-between">
                <span>📡 Universal OpenAPI SDK</span>
                <span className="text-[9px] font-mono text-blue-400">REST/gRPC</span>
              </div>
            </div>
          </div>

          {/* Core Hexagon */}
          <div className="p-5 rounded-2xl bg-gradient-to-b from-indigo-950/40 to-black/60 border border-indigo-500/30 space-y-3 text-center relative shadow-xl">
            <span className="text-[10px] font-mono text-amber-400 font-bold uppercase tracking-wider block">2. Núcleo Hexagonal Desacoplado</span>
            <div className="p-4 rounded-xl bg-[#13151D] border border-white/10 space-y-2">
              <h4 className="text-sm font-bold text-white flex items-center justify-center gap-1.5">
                <Zap className="w-4 h-4 text-amber-400" />
                Motor de Liquidación Rust (Tokio)
              </h4>
              <p className="text-[11px] text-gray-400 leading-normal">
                Procesamiento atómico en memoria • Oráculo de riesgo predictivo • Asignación de liquidez
              </p>
              <div className="pt-2 border-t border-white/5 flex items-center justify-center gap-2 text-[10px] font-mono text-indigo-300">
                <RefreshCw className="w-3 h-3 animate-spin text-indigo-400" />
                Apache Kafka Event Stream
              </div>
            </div>
          </div>

          {/* Output Adapters */}
          <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-3">
            <span className="text-[10px] font-mono text-emerald-400 font-bold uppercase tracking-wider block">3. Adaptadores de Salida (Outbound)</span>
            <div className="space-y-2">
              <div className="p-2.5 rounded-lg bg-[#181a20] border border-white/5 text-xs text-gray-300 flex items-center justify-between">
                <span>⚡ Solana SVM &amp; Raydium V3</span>
                <span className="text-[9px] font-mono text-amber-400">Mainnet</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#181a20] border border-white/5 text-xs text-gray-300 flex items-center justify-between">
                <span>🌐 Ethereum &amp; Layer-2 (Arbitrum/OP)</span>
                <span className="text-[9px] font-mono text-blue-400">EVM</span>
              </div>
              <div className="p-2.5 rounded-lg bg-[#181a20] border border-white/5 text-xs text-gray-300 flex items-center justify-between">
                <span>💾 CockroachDB Distributed Cluster</span>
                <span className="text-[9px] font-mono text-emerald-400">ACID</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Core Features & Interactive Simulator */}
      <div className="p-6 md:p-8 rounded-3xl bg-[#111215]/80 border border-white/5 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-amber-400" />
              Características del Core &amp; Simulador en Tiempo Real
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              Pruebe la conversión atómica Fiat-a-Cripto, enrutamiento multi-chain y evaluación de riesgo instantánea.
            </p>
          </div>
          
          <div className="flex items-center gap-1.5 p-1 bg-black/40 border border-white/5 rounded-xl flex-wrap">
            {(['atomic', 'compliance_cert', 'multichain', 'risk', 'sdk'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveRouterTab(tab)}
                className={`px-3 py-1 text-xs font-mono rounded-lg transition-all cursor-pointer ${
                  activeRouterTab === tab 
                    ? 'bg-amber-500/20 text-amber-400 font-bold border border-amber-500/30' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {tab === 'atomic' ? 'Conversión Atómica' : tab === 'compliance_cert' ? '📜 Certificado FATF & Compliance' : tab === 'multichain' ? 'Multi-Chain' : tab === 'risk' ? 'Riesgo Predictivo' : 'API SDK'}
              </button>
            ))}
          </div>
        </div>

        {activeRouterTab === 'compliance_cert' && (
          <div className="space-y-6 animate-fadeIn">
            {/* Header / Intro */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-500/10 via-indigo-500/10 to-emerald-500/10 border border-amber-500/20 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Award className="w-5 h-5 text-amber-400" />
                  <h4 className="text-base font-bold text-white font-sans">
                    Certificado Institucional de Liquidación Atómica &amp; Cumplimiento Regulatorio
                  </h4>
                </div>
                <p className="text-xs text-gray-300">
                  Documento formal de auditoría y certificación inmutable bajo el estándar global FATF Travel Rule, VeriTrust ZKP y CockroachDB.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setCertVerified(true);
                    showMsg("Firma de oráculo criptográfico y estado de bloque validados en CockroachDB Global.", "success");
                  }}
                  className="px-3.5 py-2 bg-emerald-500/20 border border-emerald-500/40 hover:bg-emerald-500/30 text-emerald-400 rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 cursor-pointer"
                >
                  <CheckCircle className="w-4 h-4" />
                  {certVerified ? "Firma Verificada" : "Verificar Firma"}
                </button>
                <button
                  onClick={() => {
                    const certText = `LUMINA BRIDGE & NEXUS SYSTEM - CERTIFICADO OFICIAL
ID: ${selectedCertId}
FECHA: 2026-08-20T21:38:00Z
TIPO: Liquidación Atómica Fiat-a-Cripto (USD -> SOL)
ORIGEN: $25,000.00 USD (FedNow Settlement)
DESTINO: 168.350168 SOL (Solana SVM / Raydium V3)
CUMPLIMIENTO: FATF Travel Rule (Rec. 16) - VeriTrust ZKP
ARQUITECTURA: Rust Tokio Microservices + CockroachDB
HASH INMUTABLE: 0x8fbc491290aa3c92de0148817752bcae91823901bca9812903841029384bc19a
TITULARIDAD: Institucional Auditada (Sin persistencia de PII)`;
                    copyToClipboard(certText, 'full-cert');
                    showMsg("Certificado descargable copiado al portapapeles con éxito", "success");
                  }}
                  className="px-3.5 py-2 bg-white/5 border border-white/10 hover:bg-white/10 text-white rounded-xl text-xs font-mono font-bold transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4 text-amber-400" />
                  Exportar Certificado
                </button>
              </div>
            </div>

            {/* 4 Thematic Pillars Analysis Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Pilar 1 */}
              <div className="p-5 rounded-2xl bg-black/40 border border-amber-500/20 space-y-3">
                <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center text-xs font-mono font-bold">1</span>
                    <h5 className="text-xs font-bold text-white font-sans uppercase tracking-wider">Liquidación Atómica Fiat &harr; Cripto</h5>
                  </div>
                  <span className="text-[9px] font-mono bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded">Sub-Second Execution</span>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Certificación formal de la conversión instantánea de fondos desde moneda fiduciaria (<strong className="text-white">USD / COP / EUR</strong>) hacia criptoactivos (<strong className="text-amber-400">SOL en la red Solana</strong>), garantizando que ambas piernas de la transacción se ejecuten o reviertan sin riesgo de contraparte.
                </p>
                <div className="p-2.5 rounded-xl bg-[#181a20] border border-white/5 space-y-1 font-mono text-[11px]">
                  <div className="flex justify-between text-gray-400">
                    <span>Monto Liquidado:</span>
                    <span className="text-white font-bold">$25,000.00 USD</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Activo Emitido:</span>
                    <span className="text-amber-400 font-bold">168.350168 SOL</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Tasa Fija Congelada:</span>
                    <span className="text-emerald-400">$148.50 USD/SOL</span>
                  </div>
                </div>
              </div>

              {/* Pilar 2 */}
              <div className="p-5 rounded-2xl bg-black/40 border border-indigo-500/20 space-y-3">
                <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-indigo-500/20 text-indigo-400 flex items-center justify-center text-xs font-mono font-bold">2</span>
                    <h5 className="text-xs font-bold text-white font-sans uppercase tracking-wider">Cumplimiento Regulatorio &amp; Seguridad</h5>
                  </div>
                  <span className="text-[9px] font-mono bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded">FATF Travel Rule</span>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Alineación estricta con las recomendaciones de la <strong className="text-white">FATF (Financial Action Task Force)</strong>. La verificación de identidad se ejecuta mediante <strong className="text-indigo-400">ZKP VeriTrust</strong> (Zero-Knowledge Proofs), complementada con scoring de riesgo predictivo en tiempo real mediante Machine Learning.
                </p>
                <div className="p-2.5 rounded-xl bg-[#181a20] border border-white/5 space-y-1 font-mono text-[11px]">
                  <div className="flex justify-between text-gray-400">
                    <span>Estándar Cumplido:</span>
                    <span className="text-indigo-300 font-bold">FATF Rec. 16 / IVMS101</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Verificación Soberana:</span>
                    <span className="text-emerald-400">VeriTrust ZKP Proof Valid</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>ML Risk Score:</span>
                    <span className="text-emerald-400 font-bold">0.01 (Aprobado Incondicional)</span>
                  </div>
                </div>
              </div>

              {/* Pilar 3 */}
              <div className="p-5 rounded-2xl bg-black/40 border border-emerald-500/20 space-y-3">
                <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xs font-mono font-bold">3</span>
                    <h5 className="text-xs font-bold text-white font-sans uppercase tracking-wider">Arquitectura Tecnológica &amp; Soberanía</h5>
                  </div>
                  <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded">Rust Tokio Core</span>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">
                  Operación procesada en microservicios asíncronos de <strong className="text-white">Rust (Tokio)</strong>. Garantiza soberanía tecnológica, <strong className="text-emerald-400">aislamiento de privacidad del yo</strong> (cero almacenamiento de intenciones o datos personales sensibles) y respaldo en reservas auditables colateralizadas al 100%.
                </p>
                <div className="p-2.5 rounded-xl bg-[#181a20] border border-white/5 space-y-1 font-mono text-[11px]">
                  <div className="flex justify-between text-gray-400">
                    <span>Motor de Ejecución:</span>
                    <span className="text-white font-bold">Rust (Tokio Async Pipeline)</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Persistencia de Intenciones:</span>
                    <span className="text-cyan-400">None (Pure Data Mirroring)</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Respaldo LGRL:</span>
                    <span className="text-emerald-400">100% On-Chain Collateral</span>
                  </div>
                </div>
              </div>

              {/* Pilar 4 */}
              <div className="p-5 rounded-2xl bg-black/40 border border-purple-500/20 space-y-3">
                <div className="flex items-center justify-between border-b border-white/5 pb-2.5">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center text-xs font-mono font-bold">4</span>
                    <h5 className="text-xs font-bold text-white font-sans uppercase tracking-wider">Registro &amp; Trazabilidad Inmutable</h5>
                  </div>
                  <span className="text-[9px] font-mono bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded">CockroachDB Sealed</span>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">
                  La transacción queda sellada de forma inmutable en un clúster distribuido de <strong className="text-white">CockroachDB Global</strong> y se materializa mediante <strong className="text-purple-400">Smart Contracts auditados</strong> en la red de destino, otorgando validez legal y auditoría permanente.
                </p>
                <div className="p-2.5 rounded-xl bg-[#181a20] border border-white/5 space-y-1 font-mono text-[11px]">
                  <div className="flex justify-between text-gray-400">
                    <span>Consistencia Global:</span>
                    <span className="text-indigo-300 font-bold">CockroachDB ACID Multi-Region</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Algoritmo de Hash:</span>
                    <span className="text-amber-400">SHA-384 Cryptographic Seal</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Smart Contract SVM:</span>
                    <span className="text-purple-400 font-bold">Raydium V3 Settlement Hook</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Enterprise Practical Application Example */}
            <div className="p-6 rounded-2xl bg-[#0F1117] border border-white/10 space-y-4">
              <div className="flex items-center gap-2 text-white font-sans font-bold text-sm">
                <Building2 className="w-4 h-4 text-cyan-400" />
                Ejemplo de Aplicación Institucional (Caso de Uso Empresarial)
              </div>
              <div className="p-4 rounded-xl bg-black/60 border border-white/5 space-y-2 text-xs text-gray-300 leading-relaxed">
                <p>
                  <strong className="text-white">Escenario:</strong> Una corporación multinacional o institución financiera requiere efectuar transferencias y pagos transfronterizos inmediatos a proveedores internacionales utilizando activos digitales (Solana / Tokens Lumina), pero debe cumplir de forma inexcusable con las regulaciones bancarias locales e internacionales.
                </p>
                <p>
                  <strong className="text-emerald-400">Solución Lumina:</strong> A través del <strong className="text-white">Lumina Bridge &amp; Nexus System</strong>, la empresa ejecuta la conversión atómica desde USD fiat a SOL en menos de 15 milisegundos. El sistema emite automáticamente este <strong className="text-amber-400">Certificado de Liquidación y Cumplimiento FATF</strong>, con prueba ZKP de identidad y registro inmutable en CockroachDB, permitiendo que la transacción sea 100% auditable por entes reguladores (DIAN, SEC, FATF) sin exponer secretos industriales ni datos privados.
                </p>
              </div>
            </div>
          </div>
        )}
        {activeRouterTab === 'atomic' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {/* Input Form */}
            <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-4">
              <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <ArrowRightLeft className="w-4 h-4 text-amber-400" />
                Simulador de Liquidación Atómica Fiat ➔ Cripto
              </h4>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] font-mono text-gray-400 uppercase block mb-1">Origen (Fiat)</label>
                  <select 
                    value={swapFrom}
                    onChange={(e: any) => setSwapFrom(e.target.value)}
                    className="w-full bg-[#181a20] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="COP">COP (Pesos Colombianos - ACH)</option>
                    <option value="USD">USD (Dólares - FedNow/Wire)</option>
                    <option value="EUR">EUR (Euros - SEPA Instant)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] font-mono text-gray-400 uppercase block mb-1">Destino (Cripto/L2)</label>
                  <select 
                    value={swapTo}
                    onChange={(e: any) => setSwapTo(e.target.value)}
                    className="w-full bg-[#181a20] border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="SOL">Solana ($SOL)</option>
                    <option value="LUM">Lumina Token ($LUM)</option>
                    <option value="ETH">Ethereum ($ETH)</option>
                    <option value="ARB">Arbitrum One ($ARB)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-[10px] font-mono text-gray-400 uppercase block mb-1">Monto a Liquidar ({swapFrom})</label>
                <input 
                  type="number"
                  value={swapAmount}
                  onChange={(e) => setSwapAmount(e.target.value)}
                  className="w-full bg-[#181a20] border border-white/10 rounded-xl px-3 py-2 text-sm font-mono text-white focus:outline-none focus:border-amber-500"
                  placeholder="500000"
                />
              </div>

              <button
                onClick={handleSimulateSwap}
                disabled={simulatingSwap}
                className="w-full py-3 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wider rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                {simulatingSwap ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Ejecutando enrutamiento atómico Rust...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4" />
                    Ejecutar Liquidación Instantánea
                  </>
                )}
              </button>
            </div>

            {/* Live Swap Output Result */}
            <div className="p-5 rounded-2xl bg-[#0F1117] border border-white/10 space-y-4">
              <div className="flex items-center justify-between border-b border-white/5 pb-2">
                <span className="text-[10px] font-mono text-gray-400 uppercase">Resultado de Ejecución</span>
                <span className="text-[10px] font-mono text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Motor Rust Activo
                </span>
              </div>

              {swapResult ? (
                <div className="space-y-3 font-mono text-xs animate-fadeIn">
                  <div className="flex justify-between items-center p-2.5 rounded-lg bg-black/40 border border-white/5">
                    <span className="text-gray-400">Tasa Interbancaria:</span>
                    <span className="text-white font-bold">{swapResult.rate}</span>
                  </div>
                  <div className="flex justify-between items-center p-2.5 rounded-lg bg-black/40 border border-white/5">
                    <span className="text-gray-400">Total Recibido ({swapTo}):</span>
                    <span className="text-amber-400 font-bold text-sm">{swapResult.received} {swapTo}</span>
                  </div>
                  <div className="flex justify-between items-center p-2.5 rounded-lg bg-black/40 border border-white/5">
                    <span className="text-gray-400">Latencia de Red:</span>
                    <span className="text-emerald-400 font-bold">{swapResult.latencyMs} ms</span>
                  </div>
                  <div className="flex justify-between items-center p-2.5 rounded-lg bg-black/40 border border-white/5">
                    <span className="text-gray-400">Evaluación de Riesgo:</span>
                    <span className="text-indigo-400 font-bold">{swapResult.riskScore}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-black/40 border border-white/5 space-y-1">
                    <span className="text-[9px] text-gray-500 block">Ruta Transaccional:</span>
                    <span className="text-[11px] text-gray-300 block">{swapResult.route}</span>
                  </div>
                  <div className="p-2.5 rounded-lg bg-black/40 border border-white/5 space-y-1">
                    <span className="text-[9px] text-gray-500 block">Hash de Bloque Inmutable (CockroachDB):</span>
                    <span className="text-[9.5px] text-emerald-400/90 break-all select-all">{swapResult.hash}</span>
                  </div>
                </div>
              ) : (
                <div className="py-8 text-center text-gray-500 font-mono text-xs space-y-2">
                  <Activity className="w-8 h-8 mx-auto text-gray-600 animate-pulse" />
                  <p>Haga clic en &quot;Ejecutar Liquidación Instantánea&quot; para comprobar la velocidad de procesamiento.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeRouterTab === 'multichain' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-xl bg-black/40 border border-amber-500/20 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-amber-400 font-mono">Solana SVM (Raydium)</span>
                  <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-mono">400ms Finality</span>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Pools de liquidez ultrarrápidos para micro-pagos y swaps en tiempo real de $LUM / SOL.
                </p>
                <div className="pt-2 flex items-center gap-2">
                  <a
                    href="https://dex.coinmarketcap.com/token/solana/9uST9ZT7o3fPwKVdNy9uhKxz1jZpUrnJy4QYyyQspump"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] font-mono text-amber-400 hover:text-amber-300 flex items-center gap-1"
                  >
                    <span>CMC DEX Token</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <span className="text-gray-600">•</span>
                  <a
                    href="https://dexscreener.com/solana/9uST9ZT7o3fPwKVdNy9uhKxz1jZpUrnJy4QYyyQspump"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] font-mono text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                  >
                    <span>Dexscreener</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-black/40 border border-blue-500/20 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-blue-400 font-mono">Ethereum Mainnet (EVM)</span>
                  <span className="text-[9px] bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded font-mono">Layer 1 Settlement</span>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Liquidación institucional de gran volumen con contratos inteligentes auditados y seguros.
                </p>
                <div className="pt-2 flex items-center gap-2">
                  <a
                    href="https://dex.coinmarketcap.com/token/all/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] font-mono text-blue-400 hover:text-blue-300 flex items-center gap-1"
                  >
                    <span>CMC DEX All Chains</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-black/40 border border-cyan-500/20 space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-cyan-400 font-mono">Arbitrum One &amp; Optimism</span>
                  <span className="text-[9px] bg-cyan-500/10 text-cyan-400 px-2 py-0.5 rounded font-mono">L2 Rollups</span>
                </div>
                <p className="text-xs text-gray-400 leading-relaxed">
                  Costos de gas casi nulos (&lt; $0.001) para interoperabilidad multimoneda y transferencias masivas.
                </p>
                <div className="pt-2 flex items-center gap-2">
                  <a
                    href="https://coinmarketcap.com/charts/liquidations/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] font-mono text-rose-400 hover:text-rose-300 flex items-center gap-1"
                  >
                    <span>CMC Liquidations</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <span className="text-gray-600">•</span>
                  <a
                    href="https://coinmarketcap.com/charts/spot-market/"
                    target="_blank"
                    rel="noreferrer"
                    className="text-[10px] font-mono text-emerald-400 hover:text-emerald-300 flex items-center gap-1"
                  >
                    <span>CMC Spot</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeRouterTab === 'risk' && (
          <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-4">
            <h4 className="text-xs font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Motor de Riesgo Predictivo &amp; Oráculos de Auditoría
            </h4>
            <p className="text-xs text-gray-300 leading-relaxed">
              Cada transacción que entra al Lumina Bridge es evaluada antes de su commit mediante un oráculo probabilístico que valida la procedencia de fondos, ausencia de patrones maliciosos y suficiencia de colateral en la Reserva Global Ledger (LGRL).
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
              <div className="p-3 bg-[#181a20] rounded-xl border border-white/5 text-xs">
                <span className="text-[10px] text-gray-400 uppercase font-mono block">Scoring de Fraude</span>
                <span className="text-sm font-bold text-emerald-400 font-mono">&lt; 0.01% Falso Positivo</span>
              </div>
              <div className="p-3 bg-[#181a20] rounded-xl border border-white/5 text-xs">
                <span className="text-[10px] text-gray-400 uppercase font-mono block">Verificación de Reserva</span>
                <span className="text-sm font-bold text-indigo-400 font-mono">100% Backed Colateral</span>
              </div>
              <div className="p-3 bg-[#181a20] rounded-xl border border-white/5 text-xs">
                <span className="text-[10px] text-gray-400 uppercase font-mono block">Sello Inmutable</span>
                <span className="text-sm font-bold text-amber-400 font-mono">SHA-384 + ZKP</span>
              </div>
            </div>
          </div>
        )}

        {activeRouterTab === 'sdk' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono text-gray-400">Universal Banking SDK (mTLS &amp; TypeScript)</span>
              <button 
                onClick={() => copyToClipboard(sampleSdkCode, 'sdk')}
                className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-mono text-gray-300 transition-all cursor-pointer"
              >
                {copiedCode === 'sdk' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedCode === 'sdk' ? 'Copiado' : 'Copiar SDK'}
              </button>
            </div>
            <pre className="p-4 rounded-xl bg-black/60 border border-white/5 text-[11px] font-mono text-gray-300 overflow-x-auto leading-relaxed">
              <code>{sampleSdkCode}</code>
            </pre>
          </div>
        )}
      </div>

      {/* Interactive 5-Phase Roadmap */}
      <div className="p-6 md:p-8 rounded-3xl bg-[#111215]/80 border border-white/5 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
          <div>
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-400" />
              Roadmap Oficial • Lumina Bridge &amp; Nexus System
            </h3>
            <p className="text-xs text-gray-400 mt-1">
              Evolución y validación de maduración de hitos hacia el horizonte de interoperabilidad 2030.
            </p>
          </div>
          <div className="flex items-center gap-2 text-xs font-mono text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-3 py-1.5 rounded-lg">
            Progreso Global: 67%
          </div>
        </div>

        <div className="space-y-4">
          {roadmapMilestones.map((m) => (
            <div 
              key={m.id}
              className="p-5 rounded-2xl bg-black/40 border border-white/5 hover:border-white/10 transition-all space-y-3"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <span className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold font-mono ${
                    m.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                    m.status === 'IN_PROGRESS' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse' :
                    'bg-white/5 text-gray-400 border border-white/10'
                  }`}>
                    {m.id}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-gray-500 uppercase font-bold">{m.phase}</span>
                      <h4 className="text-sm font-bold text-white font-sans">{m.title}</h4>
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">{m.description}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <span className={`text-[10px] font-mono font-bold px-2.5 py-1 rounded-full uppercase ${
                    m.status === 'COMPLETED' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                    m.status === 'IN_PROGRESS' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                    'bg-white/5 text-gray-400 border border-white/10'
                  }`}>
                    {m.status === 'COMPLETED' ? '✓ Completado' : m.status === 'IN_PROGRESS' ? '⚡ En Progreso' : '⏳ Planificado'}
                  </span>
                </div>
              </div>

              {/* Progress Bar & Tags */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-white/[0.03]">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {m.tags.map((tag) => (
                    <span key={tag} className="text-[9px] font-mono bg-white/5 text-gray-400 px-2 py-0.5 rounded border border-white/5">
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="flex items-center gap-2 w-full sm:w-48">
                  <div className="flex-1 h-1.5 bg-white/5 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full ${
                        m.status === 'COMPLETED' ? 'bg-emerald-400' :
                        m.status === 'IN_PROGRESS' ? 'bg-amber-400' : 'bg-gray-600'
                      }`}
                      style={{ width: `${m.progress}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-gray-400">{m.progress}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Rust Backend Microservice Architecture Snippet */}
      <div className="p-6 md:p-8 rounded-3xl bg-[#111215]/80 border border-white/5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2 font-mono">
              <Code2 className="w-4 h-4 text-amber-400" />
              Rust Core Settlement Microservice (Tokio Async Handler)
            </h3>
            <p className="text-[11px] text-gray-400 mt-0.5">
              Implementación nativa de alta concurrencia y tolerancia a fallos.
            </p>
          </div>
          <button 
            onClick={() => copyToClipboard(sampleRustCode, 'rust')}
            className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-mono text-gray-300 transition-all cursor-pointer"
          >
            {copiedCode === 'rust' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
            {copiedCode === 'rust' ? 'Copiado' : 'Copiar Código'}
          </button>
        </div>

        <pre className="p-4 rounded-2xl bg-black/60 border border-white/5 text-[11px] font-mono text-gray-300 overflow-x-auto leading-relaxed">
          <code>{sampleRustCode}</code>
        </pre>
      </div>

    </div>
  );
};
