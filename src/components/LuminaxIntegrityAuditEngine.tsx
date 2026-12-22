import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldAlert, 
  ShieldCheck, 
  Activity, 
  Lock, 
  Cpu, 
  AlertTriangle, 
  CheckCircle2, 
  RefreshCw, 
  Search, 
  Sliders, 
  FileCheck, 
  Terminal, 
  Zap, 
  Server, 
  Download, 
  EyeOff, 
  Radio, 
  Filter, 
  Flame, 
  Copy, 
  Check, 
  Database,
  Send,
  Play,
  RotateCcw,
  Layers,
  ArrowRight,
  Share2,
  Code,
  Sparkles,
  Info,
  Clock,
  ChevronRight,
  GitBranch,
  Building2,
  Scale,
  FileSearch
} from 'lucide-react';
import { LedgerIntegrityD3Audit } from './LedgerIntegrityD3Audit';
import { LedgerRecursiveAuditView } from './LedgerRecursiveAuditView';
import { BankingContractsAuditView } from './BankingContractsAuditView';
import { ComplianceCambiarioView } from './ComplianceCambiarioView';
import { EstadoTramiteView } from './EstadoTramiteView';
import { SolanaProgramLoaderAuditView } from './SolanaProgramLoaderAuditView';
import { recursiveLedgerIntegrityScan } from '../lib/ledgerRecursiveAudit';

export interface AuditEvent {
  id: string;
  contractId: string;
  topic: 'contracts.settlement.v1' | 'security.fraud.heuristics' | 'identity.zkp.attestation' | 'telemetry.frequency.mirror';
  partition: number;
  offset: number;
  eventType: string;
  amountUsd?: number;
  asset?: string;
  riskScore: number; // 0 - 100
  status: 'CLEARED' | 'FLAGGED' | 'BLOCKED' | 'AUDITING';
  anomalyType: 'EXFILTRATION_ATTEMPT' | 'SYBIL_NODE' | 'FREQUENCY_SPIKE' | 'INTEGRITY_MISMATCH' | 'NONE';
  nodeOrigin: string;
  timestamp: string;
  echoHash: string;
  latencyMs: number;
  payloadSummary: string;
  verificationStages: {
    ingest: boolean;
    hexagonalValidation: boolean;
    fraudHeuristics: boolean;
    timescaleSealed: boolean;
    settled: boolean;
  };
}

export interface NodeStatus {
  id: string;
  name: string;
  region: string;
  status: 'HEALTHY' | 'SHIELDED' | 'ISOLATED' | 'HIGH_RISK';
  threatsBlocked: number;
  cpuLoad: number;
  memoryUsage: number;
  mirrorSync: number; // percentage
  eventsProcessed: number;
}

export interface BusTopic {
  id: 'contracts.settlement.v1' | 'security.fraud.heuristics' | 'identity.zkp.attestation' | 'telemetry.frequency.mirror';
  name: string;
  description: string;
  throughputEps: number; // events per second
  lagMs: number;
  partitions: number;
  totalEvents: number;
  status: 'ACTIVE' | 'THROTTLED' | 'SYNCING';
  color: string;
}

export const LuminaxIntegrityAuditEngine: React.FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<'RECURSIVE_SCAN' | 'D3_LEDGER_AUDIT' | 'BANKING_CONTRACTS' | 'COMPLIANCE_CAMBIARIO' | 'ESTADO_TRAMITE' | 'SOLANA_PROGRAMS' | 'EVENT_BUS' | 'FORENSIC' | 'BLOCKADE' | 'FREQUENCY' | 'CONTINGENCY'>('RECURSIVE_SCAN');
  const [selectedComplianceContractId, setSelectedComplianceContractId] = useState<string | undefined>(undefined);
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  
  // Controls
  const [frequencyLimitHz, setFrequencyLimitHz] = useState<number>(500);
  const [isMirrorPrivacyActive, setIsMirrorPrivacyActive] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [riskFilter, setRiskFilter] = useState<'ALL' | 'HIGH_RISK' | 'BLOCKED' | 'CLEARED'>('ALL');
  const [selectedTopicFilter, setSelectedTopicFilter] = useState<string>('ALL');

  // Interactive Event Emitter State
  const [emitterContractId, setEmitterContractId] = useState<string>('0x742d...892e');
  const [emitterEventType, setEmitterEventType] = useState<string>('SETTLEMENT_CLEARING_EXEC');
  const [emitterTopic, setEmitterTopic] = useState<AuditEvent['topic']>('contracts.settlement.v1');
  const [emitterAmount, setEmitterAmount] = useState<string>('45000');
  const [emitterAsset, setEmitterAsset] = useState<string>('USDC-Solana');
  const [emitterNode, setEmitterNode] = useState<string>('Frankfurt Core Audit Node');
  const [simulateThreat, setSimulateThreat] = useState<boolean>(false);
  const [selectedThreatType, setSelectedThreatType] = useState<AuditEvent['anomalyType']>('EXFILTRATION_ATTEMPT');
  const [isEmitting, setIsEmitting] = useState<boolean>(false);

  // Selected event for forensic inspection modal/drawer
  const [selectedEvent, setSelectedEvent] = useState<AuditEvent | null>(null);
  const [isReplaying, setIsReplaying] = useState<boolean>(false);

  // Stats
  const [auditedCount, setAuditedCount] = useState<number>(1489203);
  const [blockedThreatsCount, setBlockedThreatsCount] = useState<number>(3421);
  const [avgRiskScore, setAvgRiskScore] = useState<number>(1.8);
  const [timeSeriesLatencyMs, setTimeSeriesLatencyMs] = useState<number>(0.92);
  const [eventBusThroughput, setEventBusThroughput] = useState<number>(128.4);

  // Topics State
  const [topics, setTopics] = useState<BusTopic[]>([
    {
      id: 'contracts.settlement.v1',
      name: 'contracts.settlement.v1',
      description: 'Trazabilidad inmutable de clearing, contratos inteligentes y liquidación de saldos.',
      throughputEps: 64.2,
      lagMs: 0.8,
      partitions: 16,
      totalEvents: 842190,
      status: 'ACTIVE',
      color: 'from-emerald-500 to-teal-600'
    },
    {
      id: 'security.fraud.heuristics',
      name: 'security.fraud.heuristics',
      description: 'Canalización directa de transacciones hacia el motor heurístico de detección de fraude.',
      throughputEps: 38.5,
      lagMs: 1.1,
      partitions: 8,
      totalEvents: 412030,
      status: 'ACTIVE',
      color: 'from-rose-500 to-red-600'
    },
    {
      id: 'identity.zkp.attestation',
      name: 'identity.zkp.attestation',
      description: 'Atestaciones criptográficas Zero-Knowledge Proofs sin retención de PII.',
      throughputEps: 15.2,
      lagMs: 0.6,
      partitions: 4,
      totalEvents: 172940,
      status: 'ACTIVE',
      color: 'from-amber-500 to-yellow-600'
    },
    {
      id: 'telemetry.frequency.mirror',
      name: 'telemetry.frequency.mirror',
      description: 'Control de ingesta gobernada por el filtro de frecuencia y aislamiento Mirror.',
      throughputEps: 10.5,
      lagMs: 0.4,
      partitions: 4,
      totalEvents: 62043,
      status: 'ACTIVE',
      color: 'from-blue-500 to-indigo-600'
    }
  ]);

  // Nodes state
  const [nodes, setNodes] = useState<NodeStatus[]>([
    { id: 'node-eu1', name: 'Frankfurt Core Audit Node', region: 'EU-Central (Istio Mesh)', status: 'HEALTHY', threatsBlocked: 1240, cpuLoad: 24, memoryUsage: 42, mirrorSync: 100, eventsProcessed: 612400 },
    { id: 'node-us1', name: 'Virginia Mirror Shield', region: 'US-East (Kubernetes Edge)', status: 'HEALTHY', threatsBlocked: 1480, cpuLoad: 31, memoryUsage: 55, mirrorSync: 100, eventsProcessed: 549300 },
    { id: 'node-ap1', name: 'Tokyo Forensic Sentry', region: 'APAC-East (TimescaleDB)', status: 'SHIELDED', threatsBlocked: 620, cpuLoad: 18, memoryUsage: 38, mirrorSync: 99.9, eventsProcessed: 284100 },
    { id: 'node-q1', name: 'Quantum Edge Isolated Node', region: 'Global Hybrid Edge', status: 'HEALTHY', threatsBlocked: 81, cpuLoad: 12, memoryUsage: 22, mirrorSync: 100, eventsProcessed: 43403 },
  ]);

  // Audit Events Feed
  const [auditEvents, setAuditEvent] = useState<AuditEvent[]>([
    {
      id: 'EVT-9985',
      contractId: '0x88f2a1...491a',
      topic: 'contracts.settlement.v1',
      partition: 4,
      offset: 1984201,
      eventType: 'CONTRACT_CLEARING_EXEC',
      amountUsd: 125000,
      asset: 'USDC-Solana',
      riskScore: 2,
      status: 'CLEARED',
      anomalyType: 'NONE',
      nodeOrigin: 'Frankfurt Core Audit Node',
      timestamp: new Date().toLocaleTimeString(),
      echoHash: '0x992a812b19283f012a8849bca091c892b1920',
      latencyMs: 0.84,
      payloadSummary: '{"op":"DISPATCH_SETTLEMENT","recipient":"PaymEPK2...frvP","amount":125000,"zkProof":"circom_groth16_pass"}',
      verificationStages: { ingest: true, hexagonalValidation: true, fraudHeuristics: true, timescaleSealed: true, settled: true }
    },
    {
      id: 'EVT-9984',
      contractId: '0x12c49a...9011',
      topic: 'security.fraud.heuristics',
      partition: 2,
      offset: 894012,
      eventType: 'UNAUTHORIZED_EXFIL_ATTEMPT',
      amountUsd: 850000,
      asset: 'USDT-Ethereum',
      riskScore: 94,
      status: 'BLOCKED',
      anomalyType: 'EXFILTRATION_ATTEMPT',
      nodeOrigin: 'Virginia Mirror Shield',
      timestamp: new Date(Date.now() - 12000).toLocaleTimeString(),
      echoHash: '0x77c120993a128f9100acbe891024bb8839210',
      latencyMs: 1.42,
      payloadSummary: '{"op":"FORCE_MEMPOOL_DRAIN","target":"0x000...000","anomaly":"RAPID_BURST_EXFILTRATION"}',
      verificationStages: { ingest: true, hexagonalValidation: true, fraudHeuristics: false, timescaleSealed: true, settled: false }
    },
    {
      id: 'EVT-9983',
      contractId: '0x44d18e...8812',
      topic: 'telemetry.frequency.mirror',
      partition: 1,
      offset: 394810,
      eventType: 'FREQUENCY_BURST_DETECTED',
      amountUsd: 14200,
      asset: 'SOL-Wrapped',
      riskScore: 78,
      status: 'FLAGGED',
      anomalyType: 'FREQUENCY_SPIKE',
      nodeOrigin: 'Tokyo Forensic Sentry',
      timestamp: new Date(Date.now() - 35000).toLocaleTimeString(),
      echoHash: '0x1100982c3301982a41990bb7810398bb10928',
      latencyMs: 0.98,
      payloadSummary: '{"op":"ORACLE_PRICE_HEARTBEAT","hz":950,"threshold":500,"status":"THROTTLED"}',
      verificationStages: { ingest: true, hexagonalValidation: true, fraudHeuristics: true, timescaleSealed: true, settled: false }
    },
    {
      id: 'EVT-9982',
      contractId: '0x99a33d...1102',
      topic: 'identity.zkp.attestation',
      partition: 0,
      offset: 142981,
      eventType: 'ZKP_SOVEREIGN_ID_PROVE',
      amountUsd: 0,
      asset: 'VERIFIABLE_CREDENTIAL',
      riskScore: 1,
      status: 'CLEARED',
      anomalyType: 'NONE',
      nodeOrigin: 'Quantum Edge Isolated Node',
      timestamp: new Date(Date.now() - 75000).toLocaleTimeString(),
      echoHash: '0x882a1293c8812a009187bbce0918239019283',
      latencyMs: 0.55,
      payloadSummary: '{"op":"ATTEST_MEMBERSHIP","credentialType":"KYC_AML_SOVEREIGN","zkNullifier":"0x498a..."}',
      verificationStages: { ingest: true, hexagonalValidation: true, fraudHeuristics: true, timescaleSealed: true, settled: true }
    }
  ]);

  // Real-time live simulation stream
  useEffect(() => {
    const timer = setInterval(() => {
      setAuditedCount(prev => prev + 1);
      setTimeSeriesLatencyMs(+(0.85 + Math.random() * 0.2).toFixed(2));
      setEventBusThroughput(+(115 + Math.random() * 25).toFixed(1));

      // Randomly spawn audit events into the distributed bus
      if (Math.random() > 0.45) {
        const isThreat = Math.random() < 0.22;
        const anomalyTypes: AuditEvent['anomalyType'][] = [
          'EXFILTRATION_ATTEMPT', 'SYBIL_NODE', 'FREQUENCY_SPIKE', 'INTEGRITY_MISMATCH'
        ];
        const chosenAnomaly = isThreat ? anomalyTypes[Math.floor(Math.random() * anomalyTypes.length)] : 'NONE';
        const risk = isThreat ? Math.floor(65 + Math.random() * 33) : Math.floor(1 + Math.random() * 8);
        
        let status: AuditEvent['status'] = 'CLEARED';
        if (risk > 80) status = 'BLOCKED';
        else if (risk > 50) status = 'FLAGGED';

        if (status === 'BLOCKED') {
          setBlockedThreatsCount(prev => prev + 1);
        }

        const topicsList: AuditEvent['topic'][] = [
          'contracts.settlement.v1', 
          'security.fraud.heuristics', 
          'identity.zkp.attestation', 
          'telemetry.frequency.mirror'
        ];
        const chosenTopic = isThreat ? 'security.fraud.heuristics' : topicsList[Math.floor(Math.random() * topicsList.length)];
        const originNode = nodes[Math.floor(Math.random() * nodes.length)];

        const newEv: AuditEvent = {
          id: `EVT-${Math.floor(1000 + Math.random() * 9000)}`,
          contractId: '0x' + Math.random().toString(16).substring(2, 8) + '...' + Math.random().toString(16).substring(2, 6),
          topic: chosenTopic,
          partition: Math.floor(Math.random() * 8),
          offset: Math.floor(1000000 + Math.random() * 900000),
          eventType: isThreat ? `THREAT_${chosenAnomaly}` : 'CONTRACT_AUDIT_PASS',
          amountUsd: Math.floor(5000 + Math.random() * 150000),
          asset: ['USDC-Solana', 'USDT-Ethereum', 'SOL-Wrapped'][Math.floor(Math.random() * 3)],
          riskScore: risk,
          status: status,
          anomalyType: chosenAnomaly,
          nodeOrigin: originNode.name,
          timestamp: new Date().toLocaleTimeString(),
          echoHash: '0x' + Math.random().toString(16).substring(2, 18) + Math.random().toString(16).substring(2, 18),
          latencyMs: +(0.4 + Math.random() * 0.9).toFixed(2),
          payloadSummary: JSON.stringify({
            event: isThreat ? `ALERT_${chosenAnomaly}` : 'SETTLEMENT_VERIFIED',
            contract: '0x' + Math.random().toString(16).substring(2, 6),
            zkPass: !isThreat
          }),
          verificationStages: {
            ingest: true,
            hexagonalValidation: true,
            fraudHeuristics: status !== 'BLOCKED',
            timescaleSealed: true,
            settled: status === 'CLEARED'
          }
        };

        setAuditEvent(prev => [newEv, ...prev.slice(0, 29)]);

        // Update topics count
        setTopics(prev => prev.map(t => {
          if (t.id === chosenTopic) {
            return {
              ...t,
              totalEvents: t.totalEvents + 1,
              throughputEps: +(t.throughputEps + (Math.random() * 2 - 1)).toFixed(1)
            };
          }
          return t;
        }));
      }
    }, 2800);

    return () => clearInterval(timer);
  }, [nodes]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(text);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  // Custom Event Emitter Handler
  const handleEmitCustomEvent = () => {
    setIsEmitting(true);
    setTimeout(() => {
      const isThreat = simulateThreat;
      const anomaly = isThreat ? selectedThreatType : 'NONE';
      const risk = isThreat ? (anomaly === 'EXFILTRATION_ATTEMPT' ? 96 : 78) : 2;
      const status: AuditEvent['status'] = isThreat ? (risk > 80 ? 'BLOCKED' : 'FLAGGED') : 'CLEARED';

      if (status === 'BLOCKED') {
        setBlockedThreatsCount(prev => prev + 1);
      }

      const newEv: AuditEvent = {
        id: `EVT-EMIT-${Math.floor(1000 + Math.random() * 9000)}`,
        contractId: emitterContractId,
        topic: emitterTopic,
        partition: Math.floor(Math.random() * 4),
        offset: Math.floor(2000000 + Math.random() * 50000),
        eventType: emitterEventType,
        amountUsd: Number(emitterAmount) || 0,
        asset: emitterAsset,
        riskScore: risk,
        status: status,
        anomalyType: anomaly,
        nodeOrigin: emitterNode,
        timestamp: new Date().toLocaleTimeString(),
        echoHash: '0x' + Math.random().toString(16).substring(2, 18) + Math.random().toString(16).substring(2, 18),
        latencyMs: +(0.62 + Math.random() * 0.4).toFixed(2),
        payloadSummary: JSON.stringify({
          contract: emitterContractId,
          amount: Number(emitterAmount) || 0,
          asset: emitterAsset,
          threatSimulated: isThreat,
          anomaly: anomaly,
          signature: 'ed25519_valid'
        }),
        verificationStages: {
          ingest: true,
          hexagonalValidation: true,
          fraudHeuristics: status !== 'BLOCKED',
          timescaleSealed: true,
          settled: status === 'CLEARED'
        }
      };

      setAuditEvent(prev => [newEv, ...prev]);
      setAuditedCount(prev => prev + 1);
      setIsEmitting(false);
      setSelectedEvent(newEv);
    }, 450);
  };

  // Replay Event into Event Bus for forensic re-testing
  const handleReplayEvent = (event: AuditEvent) => {
    setIsReplaying(true);
    setTimeout(() => {
      const replayedEv: AuditEvent = {
        ...event,
        id: `EVT-REPLAY-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: new Date().toLocaleTimeString(),
        eventType: `REPLAY_${event.eventType}`,
        offset: event.offset + 1,
        echoHash: '0x_REPLAY_' + Math.random().toString(16).substring(2, 16)
      };
      setAuditEvent(prev => [replayedEv, ...prev]);
      setAuditedCount(prev => prev + 1);
      setIsReplaying(false);
      setSelectedEvent(replayedEv);
    }, 400);
  };

  const handleManualSweep = () => {
    const sweepEv: AuditEvent = {
      id: `EVT-SWEEP-${Math.floor(1000 + Math.random() * 9000)}`,
      contractId: '0x742d1192849182a4',
      topic: 'security.fraud.heuristics',
      partition: 0,
      offset: 9948210,
      eventType: 'FORENSIC_ALGORITHMIC_SWEEP_OK',
      amountUsd: 0,
      asset: 'CORE_VALIDATOR',
      riskScore: 0,
      status: 'CLEARED',
      anomalyType: 'NONE',
      nodeOrigin: 'Frankfurt Core Audit Node',
      timestamp: new Date().toLocaleTimeString(),
      echoHash: '0x_SWEEP_' + Math.random().toString(16).substring(2, 14),
      latencyMs: 0.42,
      payloadSummary: '{"op":"HEURISTIC_CLUSTER_SCAN","scannedContracts":150,"status":"CLEARED"}',
      verificationStages: { ingest: true, hexagonalValidation: true, fraudHeuristics: true, timescaleSealed: true, settled: true }
    };
    setAuditEvent(prev => [sweepEv, ...prev]);
    setAuditedCount(prev => prev + 150);
  };

  const handleToggleNodeShield = (nodeId: string) => {
    setNodes(prev => prev.map(n => {
      if (n.id === nodeId) {
        const nextStatus = n.status === 'ISOLATED' ? 'HEALTHY' : 'ISOLATED';
        return { ...n, status: nextStatus };
      }
      return n;
    }));
  };

  // Filtered Events List
  const filteredAuditEvents = useMemo(() => {
    return auditEvents.filter(e => {
      const matchesSearch = 
        e.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.contractId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.eventType.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.topic.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.nodeOrigin.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesTopic = selectedTopicFilter === 'ALL' || e.topic === selectedTopicFilter;

      if (riskFilter === 'HIGH_RISK') return matchesSearch && matchesTopic && e.riskScore > 50;
      if (riskFilter === 'BLOCKED') return matchesSearch && matchesTopic && e.status === 'BLOCKED';
      if (riskFilter === 'CLEARED') return matchesSearch && matchesTopic && e.status === 'CLEARED';
      return matchesSearch && matchesTopic;
    });
  }, [auditEvents, searchQuery, riskFilter, selectedTopicFilter]);

  return (
    <div className="flex flex-col h-full bg-[#080A0E] text-gray-100 font-sans selection:bg-rose-500/30 overflow-hidden">
      
      {/* Top Main Banner & Global Metrics */}
      <div className="bg-gradient-to-r from-[#0E1118] via-[#141822] to-[#0E1118] border-b border-rose-500/20 p-5 sm:p-6 shadow-2xl relative overflow-hidden flex-shrink-0">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-b from-rose-500/10 via-amber-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <div className="p-2 bg-gradient-to-br from-rose-500 to-red-600 rounded-xl shadow-lg shadow-rose-500/20 text-white">
                <ShieldAlert className="w-5 h-5 sm:w-6 sm:h-6 animate-pulse" />
              </div>
              <h1 className="text-lg sm:text-2xl font-black text-white tracking-tight">
                Luminax Integrity Audit Engine
              </h1>
              <span className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-400 border border-rose-500/30 font-bold uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-ping" />
                Bus Distribuido Activo
              </span>
              <button
                onClick={() => setActiveSubTab('RECURSIVE_SCAN')}
                className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-xs font-mono font-bold flex items-center gap-1.5 transition-all shadow-sm"
                title="Ejecutar escaneo recursivo del ledger y recálculo de hashes"
              >
                <RefreshCw className="w-3.5 h-3.5 text-emerald-400" />
                <span>Escaneo Recursivo SHA-256</span>
              </button>
            </div>
            <p className="text-xs text-gray-400 max-w-2xl leading-relaxed">
              Captura y emisión de eventos de transacciones en tiempo real con bus distribuido, trazabilidad contractual inmutable y motor heurístico contra fraude.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 font-mono text-xs">
            <div className="bg-black/50 p-2.5 sm:p-3 rounded-xl border border-white/10">
              <span className="text-[10px] text-gray-400 block uppercase font-sans">Eventos Capturados</span>
              <span className="text-sm sm:text-base font-bold text-rose-400">
                {auditedCount.toLocaleString()}
              </span>
            </div>

            <div className="bg-black/50 p-2.5 sm:p-3 rounded-xl border border-white/10">
              <span className="text-[10px] text-gray-400 block uppercase font-sans">Throughput Bus</span>
              <span className="text-sm sm:text-base font-bold text-blue-400">
                {eventBusThroughput} eps
              </span>
            </div>

            <div className="bg-black/50 p-2.5 sm:p-3 rounded-xl border border-white/10">
              <span className="text-[10px] text-gray-400 block uppercase font-sans">Fraudes Bloqueados</span>
              <span className="text-sm sm:text-base font-bold text-amber-400">
                {blockedThreatsCount.toLocaleString()}
              </span>
            </div>

            <div className="bg-black/50 p-2.5 sm:p-3 rounded-xl border border-white/10">
              <span className="text-[10px] text-gray-400 block uppercase font-sans">Latencia Timescale</span>
              <span className="text-sm sm:text-base font-bold text-emerald-400">
                {timeSeriesLatencyMs} ms
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="bg-[#0A0C10]/90 backdrop-blur-md border-b border-white/10 px-4 sm:px-6 py-2 flex-shrink-0">
        <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto scrollbar-none text-xs font-mono">
          {[
            { id: 'RECURSIVE_SCAN', label: 'Escáner Recursivo de Hashes', icon: RefreshCw, badge: 'SHA-256 RECURSIVO' },
            { id: 'D3_LEDGER_AUDIT', label: 'Auditoría D3.js & Hashes Ledger', icon: GitBranch, badge: 'D3 CORE' },
            { id: 'BANKING_CONTRACTS', label: 'Auditoría Bancaria (Bancolombia / Davivienda)', icon: Building2, badge: 'BIOLLM' },
            { id: 'COMPLIANCE_CAMBIARIO', label: 'Compliance Cambiario (RWA Colombia)', icon: Scale, badge: 'BANREP / DIAN' },
            { id: 'ESTADO_TRAMITE', label: 'Estado de Trámite (En Línea vs Físico)', icon: FileSearch, badge: 'DCIP-83' },
            { id: 'SOLANA_PROGRAMS', label: 'Solana Native Loader & Programas', icon: Cpu, badge: 'SOLANA RPC' },
            { id: 'EVENT_BUS', label: 'Bus de Eventos & Emisor Real-Time', icon: Radio },
            { id: 'FORENSIC', label: 'Auditoría Forense & Fraude', icon: Search },
            { id: 'BLOCKADE', label: 'Malla de Nodos & Bloqueo', icon: ShieldCheck },
            { id: 'FREQUENCY', label: 'Filtro Frecuencia & Mirror', icon: Sliders },
            { id: 'CONTINGENCY', label: 'Plan Contingencia & Blindaje', icon: FileCheck }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeSubTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveSubTab(tab.id as any)}
                className={`flex items-center gap-2 px-3.5 py-1.5 sm:py-2 rounded-xl transition-all whitespace-nowrap ${
                  isActive 
                    ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30 font-bold shadow-md' 
                    : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-rose-400' : 'text-gray-400'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className={`text-[9px] px-1.5 py-0.2 rounded font-semibold ml-1 border ${
                    tab.id === 'RECURSIVE_SCAN'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-teal-500/20 text-teal-300 border-teal-500/30'
                  }`}>
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main View Area */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 max-w-7xl mx-auto w-full space-y-6">
        <AnimatePresence mode="wait">
          
          {/* TAB 0: RECURSIVE LEDGER INTEGRITY SCANNER (COMPREHENSIVE SHA-256 RECALCULATION & ANCESTRY TRAVERSAL) */}
          {activeSubTab === 'RECURSIVE_SCAN' && (
            <motion.div
              key="recursive-ledger-scan-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <LedgerRecursiveAuditView />
            </motion.div>
          )}

          {/* TAB 0.5: D3.JS LEDGER INTEGRITY AUDIT (CANONICAL LEDGER CONSUMER & ANOMALY DETECTOR) */}
          {activeSubTab === 'D3_LEDGER_AUDIT' && (
            <motion.div
              key="d3-ledger-audit-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <LedgerIntegrityD3Audit />
            </motion.div>
          )}

          {/* TAB 0.7: BANKING CONTRACTS AUDIT (BANCOLOMBIA / DAVIVIENDA + BIOLLM COMPARE) */}
          {activeSubTab === 'BANKING_CONTRACTS' && (
            <motion.div
              key="banking-contracts-audit-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <BankingContractsAuditView
                onOpenComplianceCambiario={(contractId) => {
                  setSelectedComplianceContractId(contractId);
                  setActiveSubTab('COMPLIANCE_CAMBIARIO');
                }}
              />
            </motion.div>
          )}

          {/* TAB 0.8: COMPLIANCE CAMBIARIO COLOMBIA (BIOLLM + BANREP / DIAN / COOPERATIVAS RWA) */}
          {activeSubTab === 'COMPLIANCE_CAMBIARIO' && (
            <motion.div
              key="compliance-cambiario-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <ComplianceCambiarioView initialContractId={selectedComplianceContractId} />
            </motion.div>
          )}

          {/* TAB 0.9: ESTADO DE TRAMITE (EN LINEA VS PRESENTACION FISICA) */}
          {activeSubTab === 'ESTADO_TRAMITE' && (
            <motion.div
              key="estado-tramite-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <EstadoTramiteView />
            </motion.div>
          )}

          {/* TAB 0.95: SOLANA NATIVE LOADER & PROGRAM DEPLOYMENT AUDIT */}
          {activeSubTab === 'SOLANA_PROGRAMS' && (
            <motion.div
              key="solana-programs-view"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <SolanaProgramLoaderAuditView />
            </motion.div>
          )}

          {/* TAB 1: DISTRIBUTED EVENT BUS & EMITTER (PRIMARY CORE) */}
          {activeSubTab === 'EVENT_BUS' && (
            <motion.div
              key="eventbus-full"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Header & Quick Actions */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#0E1118] p-4 rounded-2xl border border-white/10">
                <div>
                  <h2 className="text-base font-bold text-white font-mono flex items-center gap-2">
                    <Radio className="w-5 h-5 text-rose-400" /> Bus de Eventos Distribuido para Trazabilidad Contractual
                  </h2>
                  <p className="text-xs text-gray-400">Captura, serialización y emisión de eventos en topics distribuidos con validación hexagonal y pipeline anti-fraude.</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(auditEvents, null, 2));
                      const downloadAnchor = document.createElement('a');
                      downloadAnchor.setAttribute("href", dataStr);
                      downloadAnchor.setAttribute("download", `event_bus_traces_${Date.now()}.json`);
                      document.body.appendChild(downloadAnchor);
                      downloadAnchor.click();
                      downloadAnchor.remove();
                    }}
                    className="px-3 py-2 bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 rounded-xl text-xs font-mono flex items-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" /> Exportar Trazas JSON
                  </button>
                  <button
                    onClick={handleManualSweep}
                    className="px-4 py-2 bg-gradient-to-r from-rose-500 to-red-600 text-white font-mono font-bold text-xs rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
                  >
                    <Zap className="w-4 h-4 fill-white" /> Inyectar Pulso de Auditoría
                  </button>
                </div>
              </div>

              {/* Topics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {topics.map(topic => (
                  <div 
                    key={topic.id}
                    onClick={() => setSelectedTopicFilter(selectedTopicFilter === topic.id ? 'ALL' : topic.id)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                      selectedTopicFilter === topic.id 
                        ? 'bg-rose-950/20 border-rose-500/50 shadow-lg shadow-rose-500/10 ring-1 ring-rose-500/30' 
                        : 'bg-[#0E1118] border-white/10 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-mono font-bold text-rose-400 truncate max-w-[170px]">{topic.name}</span>
                      <span className="text-[9px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {topic.status}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-400 mb-3 line-clamp-2">{topic.description}</p>
                    
                    <div className="grid grid-cols-2 gap-2 text-[10px] font-mono pt-2 border-t border-white/5">
                      <div>
                        <span className="text-gray-500 block">THROUGHPUT</span>
                        <span className="text-white font-bold">{topic.throughputEps} eps</span>
                      </div>
                      <div>
                        <span className="text-gray-500 block">PARTICIONES</span>
                        <span className="text-blue-400 font-bold">{topic.partitions}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 block">TOTAL LOG</span>
                        <span className="text-amber-400 font-bold">{topic.totalEvents.toLocaleString()}</span>
                      </div>
                      <div>
                        <span className="text-gray-500 block">LAG</span>
                        <span className="text-emerald-400 font-bold">{topic.lagMs} ms</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Event Emitter Panel & Forensic Pipeline in a 2-Column Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                
                {/* Column 1: Interactive Real-Time Event Emitter (5 cols) */}
                <div className="lg:col-span-5 bg-[#0E1118] border border-white/10 rounded-2xl p-5 space-y-4">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <Send className="w-4 h-4 text-amber-400" />
                      <h3 className="text-xs font-bold text-white font-mono uppercase tracking-wider">
                        Emisor de Eventos Contractuales
                      </h3>
                    </div>
                    <span className="text-[10px] font-mono text-gray-400 bg-black/50 px-2 py-0.5 rounded border border-white/10">
                      Kafka/Pulsar RPC Mesh
                    </span>
                  </div>

                  {/* Preset Buttons */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-mono text-gray-400 block uppercase">Plantillas de Emisión Rápida:</label>
                    <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono">
                      <button
                        type="button"
                        onClick={() => {
                          setEmitterContractId('0x88f2a1...491a');
                          setEmitterEventType('SETTLEMENT_CLEARING_EXEC');
                          setEmitterTopic('contracts.settlement.v1');
                          setEmitterAmount('75000');
                          setEmitterAsset('USDC-Solana');
                          setSimulateThreat(false);
                        }}
                        className="p-2 bg-black/40 hover:bg-white/5 border border-white/10 rounded-xl text-left text-gray-300 hover:text-white transition-colors"
                      >
                        <span className="text-emerald-400 block font-bold">● Clearing Legítimo</span>
                        <span className="text-[9px] text-gray-500">ZK-Proof verificado</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEmitterContractId('0x12c49a...9011');
                          setEmitterEventType('RAPID_MEMPOOL_DRAIN');
                          setEmitterTopic('security.fraud.heuristics');
                          setEmitterAmount('450000');
                          setEmitterAsset('USDT-Ethereum');
                          setSimulateThreat(true);
                          setSelectedThreatType('EXFILTRATION_ATTEMPT');
                        }}
                        className="p-2 bg-black/40 hover:bg-rose-950/20 border border-rose-500/20 rounded-xl text-left text-gray-300 hover:text-white transition-colors"
                      >
                        <span className="text-rose-400 block font-bold">▲ Simular Exfiltración</span>
                        <span className="text-[9px] text-gray-500">Heurística &gt; 90 risk</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEmitterContractId('0x44d18e...8812');
                          setEmitterEventType('FREQUENCY_BURST_FLOOD');
                          setEmitterTopic('telemetry.frequency.mirror');
                          setEmitterAmount('12000');
                          setEmitterAsset('SOL-Wrapped');
                          setSimulateThreat(true);
                          setSelectedThreatType('FREQUENCY_SPIKE');
                        }}
                        className="p-2 bg-black/40 hover:bg-amber-950/20 border border-amber-500/20 rounded-xl text-left text-gray-300 hover:text-white transition-colors"
                      >
                        <span className="text-amber-400 block font-bold">⚡ Ráfaga de Frecuencia</span>
                        <span className="text-[9px] text-gray-500">Spike &gt; 500 Hz</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setEmitterContractId('0x99a33d...1102');
                          setEmitterEventType('ZKP_SOVEREIGN_ID_PROVE');
                          setEmitterTopic('identity.zkp.attestation');
                          setEmitterAmount('0');
                          setEmitterAsset('VERIFIABLE_CREDENTIAL');
                          setSimulateThreat(false);
                        }}
                        className="p-2 bg-black/40 hover:bg-white/5 border border-white/10 rounded-xl text-left text-gray-300 hover:text-white transition-colors"
                      >
                        <span className="text-blue-400 block font-bold">🆔 Atestación ZKP</span>
                        <span className="text-[9px] text-gray-500">IAM Descentralizado</span>
                      </button>
                    </div>
                  </div>

                  {/* Form fields */}
                  <div className="space-y-3 font-mono text-xs">
                    <div>
                      <label className="text-[10px] text-gray-400 block mb-1">CONTRATO / CUENTA TARGET</label>
                      <input
                        type="text"
                        value={emitterContractId}
                        onChange={e => setEmitterContractId(e.target.value)}
                        className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-rose-500/50"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-gray-400 block mb-1">TOPIC DEL BUS</label>
                        <select
                          value={emitterTopic}
                          onChange={e => setEmitterTopic(e.target.value as any)}
                          className="w-full bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-gray-300 focus:outline-none focus:border-rose-500/50 text-[11px]"
                        >
                          <option value="contracts.settlement.v1">contracts.settlement.v1</option>
                          <option value="security.fraud.heuristics">security.fraud.heuristics</option>
                          <option value="identity.zkp.attestation">identity.zkp.attestation</option>
                          <option value="telemetry.frequency.mirror">telemetry.frequency.mirror</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[10px] text-gray-400 block mb-1">NODO EMISOR</label>
                        <select
                          value={emitterNode}
                          onChange={e => setEmitterNode(e.target.value)}
                          className="w-full bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-gray-300 focus:outline-none focus:border-rose-500/50 text-[11px]"
                        >
                          {nodes.map(n => (
                            <option key={n.id} value={n.name}>{n.name}</option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] text-gray-400 block mb-1">MONTO (USD EQUIV)</label>
                        <input
                          type="number"
                          value={emitterAmount}
                          onChange={e => setEmitterAmount(e.target.value)}
                          className="w-full bg-black/50 border border-white/10 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:border-rose-500/50"
                        />
                      </div>

                      <div>
                        <label className="text-[10px] text-gray-400 block mb-1">ACTIVO</label>
                        <select
                          value={emitterAsset}
                          onChange={e => setEmitterAsset(e.target.value)}
                          className="w-full bg-black/50 border border-white/10 rounded-lg px-2.5 py-1.5 text-gray-300 focus:outline-none focus:border-rose-500/50 text-[11px]"
                        >
                          <option value="USDC-Solana">USDC-Solana</option>
                          <option value="USDT-Ethereum">USDT-Ethereum</option>
                          <option value="SOL-Wrapped">SOL-Wrapped</option>
                          <option value="VERIFIABLE_CREDENTIAL">VERIFIABLE_CREDENTIAL</option>
                        </select>
                      </div>
                    </div>

                    {/* Threat Injection Toggle */}
                    <div className="p-3 bg-black/60 border border-white/10 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-gray-300 flex items-center gap-1.5">
                          <AlertTriangle className={`w-3.5 h-3.5 ${simulateThreat ? 'text-rose-400' : 'text-gray-500'}`} />
                          Inyectar Vector Anómalo
                        </span>
                        <input
                          type="checkbox"
                          checked={simulateThreat}
                          onChange={e => setSimulateThreat(e.target.checked)}
                          className="accent-rose-500 cursor-pointer"
                        />
                      </div>

                      {simulateThreat && (
                        <select
                          value={selectedThreatType}
                          onChange={e => setSelectedThreatType(e.target.value as any)}
                          className="w-full bg-black/70 border border-rose-500/30 rounded-lg px-2.5 py-1.5 text-rose-300 text-[11px]"
                        >
                          <option value="EXFILTRATION_ATTEMPT">Intento de Exfiltración de Fondos</option>
                          <option value="FREQUENCY_SPIKE">Pico de Frecuencia No Autorizado</option>
                          <option value="SYBIL_NODE">Suplantación de Nodo Sybil</option>
                          <option value="INTEGRITY_MISMATCH">Inconsistencia de Hash Contractual</option>
                        </select>
                      )}
                    </div>

                    <button
                      onClick={handleEmitCustomEvent}
                      disabled={isEmitting}
                      className="w-full py-2.5 bg-gradient-to-r from-rose-500 via-red-600 to-amber-600 hover:from-rose-400 hover:to-amber-500 text-white font-mono font-bold text-xs rounded-xl shadow-lg shadow-rose-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isEmitting ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" /> Publicando en Bus Distribuido...
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" /> Emitir Evento al Bus Real-Time
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Column 2: Forensic Verification Pipeline & Live Stream (7 cols) */}
                <div className="lg:col-span-7 space-y-4">
                  
                  {/* Pipeline Stepper Visualizer */}
                  <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-4 space-y-3">
                    <div className="flex items-center justify-between border-b border-white/5 pb-2">
                      <span className="text-xs font-mono font-bold text-gray-300 flex items-center gap-2">
                        <Layers className="w-4 h-4 text-blue-400" /> Pipeline Forense del Bus de Eventos
                      </span>
                      <span className="text-[10px] font-mono text-emerald-400">Latencia E2E: ~0.9 ms</span>
                    </div>

                    <div className="grid grid-cols-5 gap-1 text-center font-mono text-[10px]">
                      <div className="p-2 bg-black/40 border border-emerald-500/20 rounded-xl">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block mb-1" />
                        <span className="block font-bold text-white">1. Ingress Bus</span>
                        <span className="text-[9px] text-gray-500">Filtro Hz & Mirror</span>
                      </div>
                      <div className="p-2 bg-black/40 border border-emerald-500/20 rounded-xl">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block mb-1" />
                        <span className="block font-bold text-white">2. Hexagonal</span>
                        <span className="text-[9px] text-gray-500">Contrato & ZKP</span>
                      </div>
                      <div className="p-2 bg-black/40 border border-amber-500/20 rounded-xl">
                        <span className="w-2 h-2 rounded-full bg-amber-400 inline-block mb-1" />
                        <span className="block font-bold text-white">3. Heurística</span>
                        <span className="text-[9px] text-gray-500">Score de Fraude</span>
                      </div>
                      <div className="p-2 bg-black/40 border border-blue-500/20 rounded-xl">
                        <span className="w-2 h-2 rounded-full bg-blue-400 inline-block mb-1" />
                        <span className="block font-bold text-white">4. Timescale</span>
                        <span className="text-[9px] text-gray-500">Echo Inmutable</span>
                      </div>
                      <div className="p-2 bg-black/40 border border-purple-500/20 rounded-xl">
                        <span className="w-2 h-2 rounded-full bg-purple-400 inline-block mb-1" />
                        <span className="block font-bold text-white">5. Dispatch</span>
                        <span className="text-[9px] text-gray-500">Settled/Blocked</span>
                      </div>
                    </div>
                  </div>

                  {/* Filters & Live Event Log */}
                  <div className="bg-[#0E1118] border border-white/10 rounded-2xl p-4 space-y-3">
                    <div className="flex flex-col sm:flex-row gap-2 justify-between items-center">
                      <div className="relative w-full sm:w-64">
                        <Search className="w-3.5 h-3.5 text-gray-400 absolute left-2.5 top-2.5" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={e => setSearchQuery(e.target.value)}
                          placeholder="Filtrar por hash, contrato o topic..."
                          className="w-full bg-black/50 border border-white/10 rounded-lg pl-8 pr-2.5 py-1 text-xs font-mono text-white focus:outline-none focus:border-rose-500/50"
                        />
                      </div>

                      <div className="flex items-center gap-2 w-full sm:w-auto">
                        <select
                          value={riskFilter}
                          onChange={e => setRiskFilter(e.target.value as any)}
                          className="bg-black/50 border border-white/10 rounded-lg px-2.5 py-1 text-xs font-mono text-gray-300 focus:outline-none focus:border-rose-500/50 flex-1 sm:flex-none"
                        >
                          <option value="ALL">Todos los Estados</option>
                          <option value="CLEARED">Solo Cleared</option>
                          <option value="BLOCKED">Solo Bloqueados</option>
                          <option value="HIGH_RISK">Riesgo Alto &gt; 50</option>
                        </select>
                      </div>
                    </div>

                    {/* Stream Container */}
                    <div className="space-y-2 max-h-[340px] overflow-y-auto pr-1">
                      {filteredAuditEvents.map((ev) => (
                        <div 
                          key={ev.id}
                          onClick={() => setSelectedEvent(ev)}
                          className={`p-3 rounded-xl border transition-all cursor-pointer font-mono text-xs ${
                            selectedEvent?.id === ev.id
                              ? 'bg-rose-950/30 border-rose-500/50 ring-1 ring-rose-500/20'
                              : 'bg-black/40 hover:bg-white/[0.04] border-white/5'
                          }`}
                        >
                          <div className="flex justify-between items-center mb-1">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-rose-400">{ev.id}</span>
                              <span className="text-[10px] text-gray-400 bg-white/5 px-2 py-0.5 rounded">
                                {ev.topic} (p:{ev.partition} o:{ev.offset})
                              </span>
                            </div>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                              ev.status === 'BLOCKED' ? 'bg-rose-500/15 text-rose-400 border-rose-500/30' :
                              ev.status === 'FLAGGED' ? 'bg-amber-500/15 text-amber-400 border-amber-500/30' :
                              'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                            }`}>
                              ● {ev.status}
                            </span>
                          </div>

                          <div className="flex justify-between items-center text-gray-300 text-[11px]">
                            <span className="font-sans font-medium text-white">{ev.eventType}</span>
                            <span className="text-amber-400 font-bold">
                              {ev.amountUsd ? `$${ev.amountUsd.toLocaleString()} ${ev.asset}` : ev.asset}
                            </span>
                          </div>

                          <div className="flex justify-between items-center text-[10px] text-gray-500 mt-1 pt-1 border-t border-white/5">
                            <span>Nodo: {ev.nodeOrigin}</span>
                            <span>Score: <b className={ev.riskScore > 50 ? 'text-rose-400' : 'text-emerald-400'}>{ev.riskScore}/100</b> ({ev.latencyMs}ms)</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>

              {/* Event Inspector Modal / Drawer */}
              {selectedEvent && (
                <div className="bg-[#0E1118] border border-rose-500/30 rounded-2xl p-5 space-y-4 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5 text-amber-400" />
                      <div>
                        <h3 className="text-xs font-bold text-white font-mono">
                          Inspección Forense de Traza: <span className="text-rose-400">{selectedEvent.id}</span>
                        </h3>
                        <span className="text-[10px] text-gray-400 font-mono">Tópico: {selectedEvent.topic} • Partición: {selectedEvent.partition} • Offset: {selectedEvent.offset}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleReplayEvent(selectedEvent)}
                        disabled={isReplaying}
                        className="px-3 py-1.5 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/40 rounded-xl text-xs font-mono font-bold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                      >
                        {isReplaying ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
                        Replay al Motor de Fraude
                      </button>
                      <button
                        onClick={() => setSelectedEvent(null)}
                        className="px-2.5 py-1 bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white rounded-lg text-xs font-mono"
                      >
                        ✕ Cerrar
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
                    <div className="bg-black/50 p-3.5 rounded-xl border border-white/5 space-y-2">
                      <span className="text-[10px] text-gray-400 block uppercase">Metadatos de Contrato</span>
                      <div className="text-gray-300 space-y-1">
                        <div>Contrato: <span className="text-white font-bold">{selectedEvent.contractId}</span></div>
                        <div>Evento: <span className="text-amber-400">{selectedEvent.eventType}</span></div>
                        <div>Monto: <span className="text-emerald-400">${selectedEvent.amountUsd?.toLocaleString() || 0}</span></div>
                        <div>Activo: <span className="text-blue-400">{selectedEvent.asset}</span></div>
                      </div>
                    </div>

                    <div className="bg-black/50 p-3.5 rounded-xl border border-white/5 space-y-2">
                      <span className="text-[10px] text-gray-400 block uppercase">Evaluación Heurística de Riesgo</span>
                      <div className="text-gray-300 space-y-1">
                        <div>Risk Score: <span className={`font-bold ${selectedEvent.riskScore > 50 ? 'text-rose-400' : 'text-emerald-400'}`}>{selectedEvent.riskScore} / 100</span></div>
                        <div>Vector de Anomalía: <span className="text-rose-300">{selectedEvent.anomalyType}</span></div>
                        <div>Estatus Forense: <span className="text-amber-300">{selectedEvent.status}</span></div>
                        <div>Latencia de Detección: <span className="text-emerald-400">{selectedEvent.latencyMs} ms</span></div>
                      </div>
                    </div>

                    <div className="bg-black/50 p-3.5 rounded-xl border border-white/5 space-y-2">
                      <span className="text-[10px] text-gray-400 block uppercase">Criptografía & Atestación ZK</span>
                      <div className="text-gray-300 space-y-1">
                        <div className="flex items-center justify-between">
                          <span>Echo Hash:</span>
                          <button
                            onClick={() => copyToClipboard(selectedEvent.echoHash)}
                            className="text-gray-400 hover:text-white"
                          >
                            {copiedHash === selectedEvent.echoHash ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                        <p className="text-[10px] text-gray-500 break-all">{selectedEvent.echoHash}</p>
                        <div>Origen: <span className="text-gray-400">{selectedEvent.nodeOrigin}</span></div>
                      </div>
                    </div>
                  </div>

                  {/* Raw Payload JSON */}
                  <div className="bg-black/70 p-3.5 rounded-xl border border-white/5 font-mono text-[11px] space-y-1">
                    <span className="text-[10px] text-gray-500 block">RAW EVENT BUS PAYLOAD (TIMESCALEDB IMMUTABLE SERIES)</span>
                    <pre className="text-emerald-400 whitespace-pre-wrap overflow-x-auto">
                      {selectedEvent.payloadSummary}
                    </pre>
                  </div>
                </div>
              )}

            </motion.div>
          )}

          {/* TAB 2: FORENSIC FRAUD DETECTION TAB */}
          {activeSubTab === 'FORENSIC' && (
            <motion.div
              key="forensic"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-white font-mono flex items-center gap-2">
                    <Search className="w-5 h-5 text-rose-400" /> Registro de Auditoría Forense en Tiempo Real
                  </h2>
                  <p className="text-xs text-gray-400">Detección heurística de fraude y exfiltración en microservicios NestJS + TimescaleDB.</p>
                </div>
                <button
                  onClick={handleManualSweep}
                  className="px-4 py-2 bg-gradient-to-r from-rose-500 to-red-600 text-white font-mono font-bold text-xs rounded-xl shadow-lg hover:shadow-xl transition-all flex items-center gap-2"
                >
                  <Zap className="w-4 h-4 fill-white" /> Ejecutar Barrido Algorítmico
                </button>
              </div>

              {/* Filter controls */}
              <div className="flex flex-col sm:flex-row gap-3 bg-[#0E1118] p-3 rounded-xl border border-white/10">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                    placeholder="Buscar por ID, contrato o tipo de anomalía..."
                    className="w-full bg-black/50 border border-white/10 rounded-lg pl-9 pr-3 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-rose-500/50"
                  />
                </div>
                <select
                  value={riskFilter}
                  onChange={e => setRiskFilter(e.target.value as any)}
                  className="bg-black/50 border border-white/10 rounded-lg px-3 py-1.5 text-xs font-mono text-gray-300 focus:outline-none focus:border-rose-500/50"
                >
                  <option value="ALL">Todos los Eventos</option>
                  <option value="HIGH_RISK">Riesgo Alto / Flagueados</option>
                  <option value="BLOCKED">Solo Amenazas Bloqueadas</option>
                  <option value="CLEARED">Solo Cleared</option>
                </select>
              </div>

              {/* Event Feed Table */}
              <div className="bg-[#0E1118] border border-white/10 rounded-2xl overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs font-mono">
                    <thead>
                      <tr className="bg-black/60 border-b border-white/10 text-gray-400">
                        <th className="p-3">ID Evento</th>
                        <th className="p-3">Topic / Partición</th>
                        <th className="p-3">Contrato / Target</th>
                        <th className="p-3">Tipo de Evento</th>
                        <th className="p-3">Origen Nodo</th>
                        <th className="p-3">Risk Score</th>
                        <th className="p-3">Estatus</th>
                        <th className="p-3">Echo Hash (ZKP)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {filteredAuditEvents.map(e => (
                        <tr key={e.id} className="hover:bg-white/[0.02] transition-colors cursor-pointer" onClick={() => setSelectedEvent(e)}>
                          <td className="p-3 text-rose-400 font-bold">{e.id}</td>
                          <td className="p-3 text-gray-400 text-[10px]">{e.topic} (p:{e.partition})</td>
                          <td className="p-3 text-gray-300">{e.contractId}</td>
                          <td className="p-3 font-sans font-medium text-white">{e.eventType}</td>
                          <td className="p-3 text-gray-400">{e.nodeOrigin}</td>
                          <td className="p-3">
                            <span className={`font-bold ${
                              e.riskScore > 75 ? 'text-rose-500' : e.riskScore > 40 ? 'text-amber-400' : 'text-emerald-400'
                            }`}>
                              {e.riskScore} / 100
                            </span>
                          </td>
                          <td className="p-3">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                              e.status === 'BLOCKED' ? 'bg-rose-500/10 text-rose-400 border-rose-500/30' :
                              e.status === 'FLAGGED' ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' :
                              'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            }`}>
                              {e.status}
                            </span>
                          </td>
                          <td className="p-3 text-gray-500 text-[10px]">{e.echoHash.substring(0, 12)}...</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 3: BLOCKADE & NODES TAB */}
          {activeSubTab === 'BLOCKADE' && (
            <motion.div
              key="blockade"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-bold text-white font-mono flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-emerald-400" /> Matriz de Nodos & Bloqueo Preventivo
                  </h2>
                  <p className="text-xs text-gray-400">Análisis de comportamiento de nodos en Kubernetes Service Mesh (Istio).</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {nodes.map(n => (
                  <div key={n.id} className="p-5 bg-[#0E1118] border border-white/10 rounded-2xl space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <Server className="w-5 h-5 text-rose-400" />
                        <div>
                          <h3 className="text-xs font-bold text-white font-mono">{n.name}</h3>
                          <span className="text-[10px] text-gray-400 block">{n.region}</span>
                        </div>
                      </div>
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold border ${
                        n.status === 'HEALTHY' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                        n.status === 'ISOLATED' ? 'bg-rose-500/15 text-rose-400 border-rose-500/30' :
                        'bg-amber-500/10 text-amber-400 border-amber-500/20'
                      }`}>
                        ● {n.status}
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 font-mono text-[11px] bg-black/40 p-3 rounded-xl border border-white/5">
                      <div>
                        <span className="text-[9px] text-gray-500 block">BLOQUEOS</span>
                        <span className="text-amber-400 font-bold">{n.threatsBlocked}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-gray-500 block">CPU LOAD</span>
                        <span className="text-emerald-400 font-bold">{n.cpuLoad}%</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-gray-500 block">MIRROR SYNC</span>
                        <span className="text-blue-400 font-bold">{n.mirrorSync}%</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] text-gray-400 font-mono">Aislamiento perimetral activo</span>
                      <button
                        onClick={() => handleToggleNodeShield(n.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold transition-all ${
                          n.status === 'ISOLATED'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30'
                        }`}
                      >
                        {n.status === 'ISOLATED' ? 'Reconectar Nodo' : 'Aislar Nodo Preventivamente'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* TAB 4: FREQUENCY FILTER & MIRROR TAB */}
          {activeSubTab === 'FREQUENCY' && (
            <motion.div
              key="frequency"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              <div className="p-6 bg-[#0E1118] border border-white/10 rounded-2xl space-y-5">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div>
                    <h2 className="text-base font-bold text-white font-mono flex items-center gap-2">
                      <Sliders className="w-5 h-5 text-amber-400" /> Filtro de Frecuencia & Control Soberano de Datos
                    </h2>
                    <p className="text-xs text-gray-400">Regulación del flujo de datos en tiempo real bajo la Privacidad Ética Mirror.</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-gray-400">Mirror Privacy:</span>
                    <button
                      onClick={() => setIsMirrorPrivacyActive(!isMirrorPrivacyActive)}
                      className={`px-3 py-1 rounded-full text-xs font-mono font-bold border transition-colors ${
                        isMirrorPrivacyActive 
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' 
                          : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                      }`}
                    >
                      {isMirrorPrivacyActive ? '● ACTIVADA (Sin Retención)' : '○ DESACTIVADA'}
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-xs font-mono mb-2">
                      <span className="text-gray-300">Límite de Frecuencia de Ingesta (Hz):</span>
                      <span className="text-amber-400 font-bold">{frequencyLimitHz} Hz</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="1000"
                      step="10"
                      value={frequencyLimitHz}
                      onChange={e => setFrequencyLimitHz(Number(e.target.value))}
                      className="w-full accent-amber-500 cursor-pointer"
                    />
                    <div className="flex justify-between text-[10px] font-mono text-gray-500 mt-1">
                      <span>10 Hz (Strict Privacy)</span>
                      <span>500 Hz (Balanced)</span>
                      <span>1000 Hz (High Throughput)</span>
                    </div>
                  </div>

                  <div className="p-4 bg-black/50 border border-white/5 rounded-xl space-y-2">
                    <h3 className="text-xs font-mono font-bold text-amber-400 flex items-center gap-2">
                      <EyeOff className="w-4 h-4" /> Paradigma de Privacidad Ética 'Mirroring'
                    </h3>
                    <p className="text-xs text-gray-300 leading-relaxed">
                      El sistema desacopla la interfaz del almacenamiento personal. Los datos solo generan 'ecos' sin guardar intenciones o perfiles del usuario en base de datos.
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 5: CONTINGENCY TAB */}
          {activeSubTab === 'CONTINGENCY' && (
            <motion.div
              key="contingency"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <div className="p-6 bg-[#0E1118] border border-white/10 rounded-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <h2 className="text-base font-bold text-white font-mono flex items-center gap-2">
                    <FileCheck className="w-5 h-5 text-purple-400" /> Plan de Contingencia & Blindaje Legal y Técnico
                  </h2>
                  <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20">
                    Protocolo Activo
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-xs">
                  <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2">
                    <span className="text-amber-400 font-bold block">1. Respaldos Inmutables</span>
                    <p className="text-[11px] text-gray-400 font-sans">Series temporales en TimescaleDB con firmas digitales SHA-256 para auditoría judicial.</p>
                  </div>
                  <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2">
                    <span className="text-emerald-400 font-bold block">2. Failover Automático</span>
                    <p className="text-[11px] text-gray-400 font-sans">Segmentación de nodos Istio Mesh con conmutación en menos de 100 ms ante ataques.</p>
                  </div>
                  <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2">
                    <span className="text-blue-400 font-bold block">3. Blindaje Normativo</span>
                    <p className="text-[11px] text-gray-400 font-sans">Certificación de cumplimiento OIDC / IAM descentralizado con reportes automatizados.</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

    </div>
  );
};
