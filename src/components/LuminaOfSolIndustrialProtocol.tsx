import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Pickaxe,
  Mountain,
  Layers,
  ShieldCheck,
  ShieldAlert,
  Cpu,
  Database,
  Sparkles,
  TrendingUp,
  Activity,
  CheckCircle2,
  AlertTriangle,
  Globe,
  Lock,
  FileText,
  BarChart3,
  RefreshCw,
  Play,
  Sliders,
  Radio,
  Terminal,
  ArrowRight,
  Search,
  Zap,
  Eye,
  Check,
  X,
  ChevronRight,
  Scale,
  Building2,
  Box,
  Fingerprint,
  Link as LinkIcon,
  Shield
} from 'lucide-react';

// --- Interfaces & Types ---

export interface MineralDepositPrediction {
  id: string;
  depositName: string;
  region: string;
  country: string;
  coordinates: { lat: number; lng: number };
  targetMineral: 'Litio (Li₂CO₃)' | 'Cobre de Alta Pureza (Cu)' | 'Tierras Raras (Nd/Dy)' | 'Níquel Grado Batería (Ni)' | 'Oro Aluvial Certificado (Au)';
  estimatedReserveTons: number;
  aiProbabilityScore: number; // 0 - 100%
  spectralAnomalyIndex: number; // 0.0 - 1.0
  geologicalTensorRank: number; // 1 - 5
  depthMeters: number;
  feasibilityStatus: 'ALTA_CERTEZA' | 'EXPLORACION_PRIORITARIA' | 'EN_EVALUACION_ORACULO';
  oracleVerificationStatus: 'CHAINLINK_VERIFIED' | 'PENDING_ATTESTATION' | 'CROSS_CHECKED';
  ipfsMetadataCid: string;
  lastSatellitePass: string;
}

export interface TokenizedMineralAsset {
  id: string;
  tokenSymbol: string;
  name: string;
  standard: 'ERC-3643 (Permisionado)' | 'ERC-1155 (Semi-Fungible)' | 'RWA-Sovereign-L2';
  mineralType: string;
  backingVaultLocation: string;
  custodyAuditor: string;
  totalTokenSupply: number;
  circulatingTokens: number;
  tokenPriceUsd: number;
  proofOfReserveStatus: '100% PROVED_ON_CHAIN' | 'ORACLE_HEARTBEAT_ACTIVE' | 'AUDIT_LOCKED';
  chainlinkOracleAddress: string;
  reserveVerificationHash: string;
  ipfsLegalDeedCid: string;
  yieldApy: number;
  marketCapUsd: number;
}

export interface SmartContractGovernanceNode {
  contractAddress: string;
  name: string;
  layer: 'L1 Ethereum Mainnet' | 'L2 Arbitrum Sovereign' | 'Private Sidechain LuminaOfSol';
  circuitBreakerStatus: 'NORMAL_OPERATION' | 'EMERGENCY_PAUSED' | 'THROTTLED_GOVERNANCE';
  governanceThreshold: string;
  multiSigSignersCount: string;
  totalVolumeLockedUsd: number;
  lastEmergencyAudit: string;
  antiScamRating: 'AAA+ INSTITUTIONAL' | 'AA VERIFIED';
}

export interface EntityAntiScamAudit {
  entityId: string;
  companyName: string;
  jurisdiction: string;
  miningLicenseId: string;
  didIdentifier: string;
  zkpAttestationHash: string;
  auditGrade: 'VERIFICADA_100' | 'SIN_RIESGO_ESTAFA' | 'AUDITORIA_VIGENTE';
  verifiedAssetsCount: number;
  reputationScore: number; // 0 - 100
  registeredAt: string;
  merkleRootHash: string;
}

export const LuminaOfSolIndustrialProtocol: React.FC = () => {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<
    'ai_predictions' | 'tokenized_assets' | 'contracts_governance' | 'entity_audit' | 'privacy_mirror' | 'roadmap_2030'
  >('ai_predictions');

  // Predictions State
  const [deposits, setDeposits] = useState<MineralDepositPrediction[]>([]);
  const [selectedDeposit, setSelectedDeposit] = useState<MineralDepositPrediction | null>(null);
  const [mineralFilter, setMineralFilter] = useState<string>('ALL');
  const [searchDeposit, setSearchDeposit] = useState('');
  const [isSimulatingAI, setIsSimulatingAI] = useState(false);

  // Tokenized Assets State
  const [assets, setAssets] = useState<TokenizedMineralAsset[]>([]);
  const [selectedAsset, setSelectedAsset] = useState<TokenizedMineralAsset | null>(null);

  // Smart Contracts & Circuit Breakers State
  const [contracts, setContracts] = useState<SmartContractGovernanceNode[]>([]);
  const [isTogglingBreaker, setIsTogglingBreaker] = useState(false);

  // Anti-Scam Audits State
  const [entities, setEntities] = useState<EntityAntiScamAudit[]>([]);
  const [selectedEntity, setSelectedEntity] = useState<EntityAntiScamAudit | null>(null);

  // Privacy Mirror Controls
  const [mirrorAnonymityLevel, setMirrorAnonymityLevel] = useState<'MAX_ZKP' | 'INSTITUTIONAL_PROOF'>('MAX_ZKP');
  const [zkpGenerationActive, setZkpGenerationActive] = useState(false);
  const [latestZkpProof, setLatestZkpProof] = useState<string | null>(null);

  // Toast Notification
  const [toast, setToast] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  const notify = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Seed Data Initializer
  useEffect(() => {
    const initialDeposits: MineralDepositPrediction[] = [
      {
        id: 'DEP-LUM-001',
        depositName: 'Salar Alto de Atacama & Puna',
        region: 'Región de Antofagasta / Puna Tripartita',
        country: 'Chile / Argentina',
        coordinates: { lat: -23.8634, lng: -68.1432 },
        targetMineral: 'Litio (Li₂CO₃)',
        estimatedReserveTons: 1450000,
        aiProbabilityScore: 97.4,
        spectralAnomalyIndex: 0.94,
        geologicalTensorRank: 5,
        depthMeters: 140,
        feasibilityStatus: 'ALTA_CERTEZA',
        oracleVerificationStatus: 'CHAINLINK_VERIFIED',
        ipfsMetadataCid: 'bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi',
        lastSatellitePass: '2026-08-31 08:42 UTC (Sentinel-2 + SAR)'
      },
      {
        id: 'DEP-LUM-002',
        depositName: 'Macizo Geológico Cordillera Central',
        region: 'Zona Cuprífera Andina',
        country: 'Perú / Colombia',
        coordinates: { lat: -11.9542, lng: -76.0123 },
        targetMineral: 'Cobre de Alta Pureza (Cu)',
        estimatedReserveTons: 3820000,
        aiProbabilityScore: 94.8,
        spectralAnomalyIndex: 0.89,
        geologicalTensorRank: 5,
        depthMeters: 380,
        feasibilityStatus: 'ALTA_CERTEZA',
        oracleVerificationStatus: 'CHAINLINK_VERIFIED',
        ipfsMetadataCid: 'bafybeihdwdcefgh4dqj3pf7udm7hu76uh7y26nf3efuylqabf3oclgtqy55',
        lastSatellitePass: '2026-08-31 06:15 UTC (Landsat 9 + ASTER)'
      },
      {
        id: 'DEP-LUM-003',
        depositName: 'Complejo Carbonatítico Neodimio-Disprosio',
        region: 'Escudo Guyanés & Macizo Oriental',
        country: 'Brasil / Surinam',
        coordinates: { lat: 3.8421, lng: -55.9124 },
        targetMineral: 'Tierras Raras (Nd/Dy)',
        estimatedReserveTons: 620000,
        aiProbabilityScore: 91.2,
        spectralAnomalyIndex: 0.85,
        geologicalTensorRank: 4,
        depthMeters: 210,
        feasibilityStatus: 'EXPLORACION_PRIORITARIA',
        oracleVerificationStatus: 'CROSS_CHECKED',
        ipfsMetadataCid: 'bafybeicb7q3y26nf3efuylqabf3oclgtqy55fbzdidyz5sfp7udm7hu76uh',
        lastSatellitePass: '2026-08-30 22:10 UTC (SAR Interferometry)'
      },
      {
        id: 'DEP-LUM-004',
        depositName: 'Formación de Lateritas Niquelíferas',
        region: 'Cinturón Níquel-Cobalto',
        country: 'República Dominicana / Cuba',
        coordinates: { lat: 18.9845, lng: -70.4128 },
        targetMineral: 'Níquel Grado Batería (Ni)',
        estimatedReserveTons: 980000,
        aiProbabilityScore: 88.6,
        spectralAnomalyIndex: 0.81,
        geologicalTensorRank: 4,
        depthMeters: 65,
        feasibilityStatus: 'EN_EVALUACION_ORACULO',
        oracleVerificationStatus: 'PENDING_ATTESTATION',
        ipfsMetadataCid: 'bafybeia26nf3efuylqabf3oclgtqy55fbzdidyz5sfp7udm7hu76uhcb7q3y',
        lastSatellitePass: '2026-08-30 19:40 UTC (Multi-Spectral Radar)'
      },
      {
        id: 'DEP-LUM-005',
        depositName: 'Cuenca Aluvial Fray Martín Certificada',
        region: 'Antioquia / Chocó Biogeográfico',
        country: 'Colombia',
        coordinates: { lat: 6.2442, lng: -75.5812 },
        targetMineral: 'Oro Aluvial Certificado (Au)',
        estimatedReserveTons: 420,
        aiProbabilityScore: 96.1,
        spectralAnomalyIndex: 0.92,
        geologicalTensorRank: 5,
        depthMeters: 45,
        feasibilityStatus: 'ALTA_CERTEZA',
        oracleVerificationStatus: 'CHAINLINK_VERIFIED',
        ipfsMetadataCid: 'bafybeih5fbzdidyz5sfp7udm7hu76uhcb7q3y26nf3efuylqabf3oclgtqy',
        lastSatellitePass: '2026-08-31 11:20 UTC (LiDAR 3D Topographic)'
      }
    ];

    const initialAssets: TokenizedMineralAsset[] = [
      {
        id: 'RWA-LITH-01',
        tokenSymbol: 'LUM-LI26',
        name: 'Lumina Lithium Carbonate Battery Grade RWA',
        standard: 'ERC-3643 (Permisionado)',
        mineralType: 'Litio Grado Batería 99.5%',
        backingVaultLocation: 'Bóveda Aduanera Zona Franca Antofagasta (Chile)',
        custodyAuditor: 'Bureau Veritas & SGS International',
        totalTokenSupply: 500000,
        circulatingTokens: 382400,
        tokenPriceUsd: 18.5,
        proofOfReserveStatus: '100% PROVED_ON_CHAIN',
        chainlinkOracleAddress: '0x38bE1A47e0A3F1d7b3C4C9B1c7e9a8f2B56d4E19',
        reserveVerificationHash: '0x9fa1c4e7b8a2c3d4e5f60718293a4b5c6d7e8f901a2b3c4d5e6f7a8b9c0d1e2f',
        ipfsLegalDeedCid: 'ipfs://bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi/deed.pdf',
        yieldApy: 7.8,
        marketCapUsd: 7074400
      },
      {
        id: 'RWA-COPP-02',
        tokenSymbol: 'LUM-CU99',
        name: 'Lumina Refined Copper Cathode Grade A',
        standard: 'ERC-3643 (Permisionado)',
        mineralType: 'Cátodos de Cobre Grado A (LME Quality)',
        backingVaultLocation: 'Bóveda Logística Callao Port (Perú)',
        custodyAuditor: 'Intertek Testing Services',
        totalTokenSupply: 1200000,
        circulatingTokens: 940000,
        tokenPriceUsd: 9.85,
        proofOfReserveStatus: '100% PROVED_ON_CHAIN',
        chainlinkOracleAddress: '0x71cA8b56D1e9A47e0A3F1d7b3C4C9B1c7e9a8f2B',
        reserveVerificationHash: '0x1c4e7b8a2c3d4e5f60718293a4b5c6d7e8f901a2b3c4d5e6f7a8b9c0d1e2f9fa',
        ipfsLegalDeedCid: 'ipfs://bafybeihdwdcefgh4dqj3pf7udm7hu76uh7y26nf3efuylqabf3oclgtqy55/title.pdf',
        yieldApy: 6.4,
        marketCapUsd: 9259000
      },
      {
        id: 'RWA-RARE-03',
        tokenSymbol: 'LUM-REE2030',
        name: 'Lumina Sovereign Neodymium Rare Earth Vault',
        standard: 'RWA-Sovereign-L2',
        mineralType: 'Óxidos de Neodimio y Praseodimio (NdPr)',
        backingVaultLocation: 'Bóveda Estratégica Soberana Georgetown',
        custodyAuditor: 'Sovereign Geological Attestation Labs',
        totalTokenSupply: 300000,
        circulatingTokens: 185000,
        tokenPriceUsd: 64.2,
        proofOfReserveStatus: 'ORACLE_HEARTBEAT_ACTIVE',
        chainlinkOracleAddress: '0x99cA3F1d7b3C4C9B1c7e9a8f2B56d4E1938bE1A4',
        reserveVerificationHash: '0x3d4e5f60718293a4b5c6d7e8f901a2b3c4d5e6f7a8b9c0d1e2f9fa1c4e7b8a2c',
        ipfsLegalDeedCid: 'ipfs://bafybeicb7q3y26nf3efuylqabf3oclgtqy55fbzdidyz5sfp7udm7hu76uh/reserve.pdf',
        yieldApy: 9.2,
        marketCapUsd: 11877000
      }
    ];

    const initialContracts: SmartContractGovernanceNode[] = [
      {
        contractAddress: '0x88F1c4e7B8a2C3D4E5F60718293A4b5C6D7e8F90',
        name: 'LuminaOfSol MineralVault Core (L2)',
        layer: 'L2 Arbitrum Sovereign',
        circuitBreakerStatus: 'NORMAL_OPERATION',
        governanceThreshold: '4 de 7 Firmas DID Validadas',
        multiSigSignersCount: '7 Nodos Soberanos',
        totalVolumeLockedUsd: 28210400,
        lastEmergencyAudit: '2026-08-30 23:00 UTC (ConsenSys Diligence Pattern)',
        antiScamRating: 'AAA+ INSTITUTIONAL'
      },
      {
        contractAddress: '0x19a2b3c4D5E6F7A8B9C0D1E2F9FA1C4E7B8A2C3D',
        name: 'Chainlink Proof-of-Reserve Bridge (L1)',
        layer: 'L1 Ethereum Mainnet',
        circuitBreakerStatus: 'NORMAL_OPERATION',
        governanceThreshold: '3 de 5 Oráculos Independientes',
        multiSigSignersCount: '5 Nodos Oráculo',
        totalVolumeLockedUsd: 16333400,
        lastEmergencyAudit: '2026-08-31 02:30 UTC (Formal Verification Passed)',
        antiScamRating: 'AAA+ INSTITUTIONAL'
      },
      {
        contractAddress: '0x5C6D7E8F901A2B3C4D5E6F7A8B9C0D1E2F9FA1C4',
        name: 'Lumina Private Sidechain Depository',
        layer: 'Private Sidechain LuminaOfSol',
        circuitBreakerStatus: 'NORMAL_OPERATION',
        governanceThreshold: 'Control Tradicional Descentralizado (ZKP-DID)',
        multiSigSignersCount: '12 Nodos Validador',
        totalVolumeLockedUsd: 45000000,
        lastEmergencyAudit: '2026-08-31 10:15 UTC (OpenZeppelin Defender Auto-Guard)',
        antiScamRating: 'AAA+ INSTITUTIONAL'
      }
    ];

    const initialEntities: EntityAntiScamAudit[] = [
      {
        entityId: 'ENT-MIN-881',
        companyName: 'Lumina Mining Consortium Latam S.A.S.',
        jurisdiction: 'Jurisdicción Minera Internacional / Suiza & Colombia',
        miningLicenseId: 'LIC-MIN-2026-LATAM-00491',
        didIdentifier: 'did:lumina:latam:0x88f1c4e7b8a2c3d4e5f6',
        zkpAttestationHash: '0x7e8f901a2b3c4d5e6f7a8b9c0d1e2f9fa1c4e7b8a2c3d4e5f60718293a4b5c6d',
        auditGrade: 'VERIFICADA_100',
        verifiedAssetsCount: 4,
        reputationScore: 99.8,
        registeredAt: '2025-01-15',
        merkleRootHash: '0x3c4d5e6f7a8b9c0d1e2f9fa1c4e7b8a2c3d4e5f60718293a4b5c6d7e8f901a2b'
      },
      {
        entityId: 'ENT-MIN-902',
        companyName: 'Andina Strategic Metals & Lithium SpA',
        jurisdiction: 'Chile / Santiago & Antofagasta',
        miningLicenseId: 'SERNAGEOMIN-2026-LITIO-8812',
        didIdentifier: 'did:lumina:chile:0x19a2b3c4d5e6f7a8b9c0',
        zkpAttestationHash: '0x9fa1c4e7b8a2c3d4e5f60718293a4b5c6d7e8f901a2b3c4d5e6f7a8b9c0d1e2f',
        auditGrade: 'SIN_RIESGO_ESTAFA',
        verifiedAssetsCount: 2,
        reputationScore: 98.9,
        registeredAt: '2025-06-20',
        merkleRootHash: '0x1e2f9fa1c4e7b8a2c3d4e5f60718293a4b5c6d7e8f901a2b3c4d5e6f7a8b9c0d'
      },
      {
        entityId: 'ENT-MIN-944',
        companyName: 'Soberanía Mineral del Chocó & Pacífica E.U.',
        jurisdiction: 'Colombia / Quibdó & Medellín (Certificación Verde)',
        miningLicenseId: 'ANM-COL-MIN-ORO-2026-551',
        didIdentifier: 'did:lumina:choco:0x5c6d7e8f901a2b3c4d5e',
        zkpAttestationHash: '0x4b5c6d7e8f901a2b3c4d5e6f7a8b9c0d1e2f9fa1c4e7b8a2c3d4e5f60718293a',
        auditGrade: 'VERIFICADA_100',
        verifiedAssetsCount: 1,
        reputationScore: 99.4,
        registeredAt: '2025-11-10',
        merkleRootHash: '0x6d7e8f901a2b3c4d5e6f7a8b9c0d1e2f9fa1c4e7b8a2c3d4e5f60718293a4b5c'
      }
    ];

    setDeposits(initialDeposits);
    setSelectedDeposit(initialDeposits[0]);
    setAssets(initialAssets);
    setSelectedAsset(initialAssets[0]);
    setContracts(initialContracts);
    setEntities(initialEntities);
    setSelectedEntity(initialEntities[0]);
  }, []);

  // Filtered Deposits
  const filteredDeposits = useMemo(() => {
    return deposits.filter(d => {
      const matchMineral = mineralFilter === 'ALL' || d.targetMineral.includes(mineralFilter);
      const matchSearch =
        d.depositName.toLowerCase().includes(searchDeposit.toLowerCase()) ||
        d.region.toLowerCase().includes(searchDeposit.toLowerCase()) ||
        d.country.toLowerCase().includes(searchDeposit.toLowerCase()) ||
        d.targetMineral.toLowerCase().includes(searchDeposit.toLowerCase());
      return matchMineral && matchSearch;
    });
  }, [deposits, mineralFilter, searchDeposit]);

  // Simulate AI Scan
  const handleTriggerAIScan = () => {
    setIsSimulatingAI(true);
    notify('Ejecutando inferencia espectral y tensores geológicos vía IA...', 'info');

    setTimeout(() => {
      const updated = deposits.map(d => ({
        ...d,
        aiProbabilityScore: Math.min(99.9, +(d.aiProbabilityScore + (Math.random() * 0.8 - 0.3)).toFixed(1)),
        spectralAnomalyIndex: Math.min(0.99, +(d.spectralAnomalyIndex + (Math.random() * 0.04 - 0.02)).toFixed(2)),
        lastSatellitePass: '2026-08-31 13:40 UTC (Sentinel-2 Real-Time)'
      }));
      setDeposits(updated);
      setIsSimulatingAI(false);
      notify('Predicción de yacimientos actualizada con datos satelitales en vivo', 'success');
    }, 1000);
  };

  // Toggle Circuit Breaker Simulation
  const handleToggleCircuitBreaker = (contractAddress: string) => {
    setIsTogglingBreaker(true);
    setTimeout(() => {
      setContracts(prev =>
        prev.map(c => {
          if (c.contractAddress === contractAddress) {
            const nextStatus =
              c.circuitBreakerStatus === 'NORMAL_OPERATION' ? 'EMERGENCY_PAUSED' : 'NORMAL_OPERATION';
            notify(
              `Circuit Breaker para ${c.name}: ${nextStatus === 'EMERGENCY_PAUSED' ? 'PAUSA DE EMERGENCIA ACTIVADA' : 'OPERACIÓN NORMAL RESTABLECIDA'}`,
              nextStatus === 'EMERGENCY_PAUSED' ? 'error' : 'success'
            );
            return { ...c, circuitBreakerStatus: nextStatus };
          }
          return c;
        })
      );
      setIsTogglingBreaker(false);
    }, 600);
  };

  // Generate ZKP Proof for Privacy Mirror
  const handleGenerateZkpProof = () => {
    setZkpGenerationActive(true);
    notify('Generando prueba de conocimiento cero zk-SNARK (Groth16)...', 'info');

    setTimeout(() => {
      const mockZkp = `zkp_proof_sol_mineral_${Math.random().toString(16).substring(2, 10)}_verified_ok`;
      setLatestZkpProof(mockZkp);
      setZkpGenerationActive(false);
      notify('Prueba ZKP generada exitosamente. Acreditación sin revelar identidad.', 'success');
    }, 800);
  };

  return (
    <div className="space-y-8 font-sans text-gray-100 max-w-7xl mx-auto pb-16" id="luminaofsol-industrial-protocol">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl border shadow-2xl flex items-center gap-2.5 text-xs font-mono font-medium ${
              toast.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-300 shadow-emerald-500/10'
                : toast.type === 'error'
                ? 'bg-red-950/90 border-red-500/40 text-red-300 shadow-red-500/10'
                : 'bg-amber-950/90 border-amber-500/40 text-amber-300 shadow-amber-500/10'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : toast.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 text-red-400" />
            ) : (
              <Sparkles className="w-4 h-4 text-amber-400" />
            )}
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Header Banner */}
      <div className="bg-gradient-to-r from-[#111622] via-[#161c2b] to-[#0d131f] border border-amber-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/[0.07] blur-3xl rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-orange-600/[0.05] blur-3xl rounded-full pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30 uppercase tracking-widest flex items-center gap-1.5">
                <Pickaxe className="w-3.5 h-3.5 text-amber-400" /> LuminaOfSol Industrial Protocol
              </span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-1">
                <ShieldCheck className="w-3 h-3" /> Anti-Scam Zero Fraud
              </span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 flex items-center gap-1">
                <Radio className="w-3 h-3" /> Chainlink Proof-of-Reserve
              </span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono text-purple-400 bg-purple-500/10 border border-purple-500/20 flex items-center gap-1">
                <Fingerprint className="w-3 h-3" /> ZKP-DID Identity
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
              Industria Descentralizada de Predictibilidad Mineral & Gestión de Activos
            </h1>
            <p className="text-xs sm:text-sm text-gray-400 max-w-3xl leading-relaxed">
              Infraestructura híbrida L1/L2 de tokenización de activos minerales estratégicos (Litio, Cobre, Tierras Raras, Oro) con inferencia predictiva de yacimientos por IA, contratos inteligentes con Circuit Breakers y gobernanza tradicional descentralizada.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="p-3 bg-black/50 border border-white/10 rounded-xl flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
                <Mountain className="w-5 h-5 text-amber-400" />
              </div>
              <div className="text-left">
                <span className="text-[9px] font-mono text-gray-400 uppercase">Reservas Validadas</span>
                <div className="text-sm font-mono font-extrabold text-amber-300">6.87M Toneladas</div>
              </div>
            </div>

            <div className="p-3 bg-black/50 border border-white/10 rounded-xl flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="text-left">
                <span className="text-[9px] font-mono text-gray-400 uppercase">Valor RWA On-Chain</span>
                <div className="text-sm font-mono font-extrabold text-emerald-400">$28.21M USD</div>
              </div>
            </div>
          </div>
        </div>

        {/* Tech Stack Specs Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 mt-6 pt-6 border-t border-white/5 text-[11px] font-mono">
          <div className="bg-black/30 border border-white/5 rounded-xl p-2.5 space-y-0.5">
            <span className="text-[9px] text-gray-500 uppercase">Frontend</span>
            <div className="text-cyan-300 font-bold">Next.js 14 + Tailwind</div>
          </div>
          <div className="bg-black/30 border border-white/5 rounded-xl p-2.5 space-y-0.5">
            <span className="text-[9px] text-gray-500 uppercase">Backend Microservicios</span>
            <div className="text-purple-300 font-bold">Node.js + NestJS</div>
          </div>
          <div className="bg-black/30 border border-white/5 rounded-xl p-2.5 space-y-0.5">
            <span className="text-[9px] text-gray-500 uppercase">Base de Datos</span>
            <div className="text-emerald-300 font-bold">PostgreSQL + IPFS CID</div>
          </div>
          <div className="bg-black/30 border border-white/5 rounded-xl p-2.5 space-y-0.5">
            <span className="text-[9px] text-gray-500 uppercase">Identidad & Auth</span>
            <div className="text-amber-300 font-bold">ZKP-DID (W3C Standard)</div>
          </div>
          <div className="bg-black/30 border border-white/5 rounded-xl p-2.5 space-y-0.5 col-span-2 sm:col-span-1">
            <span className="text-[9px] text-gray-500 uppercase">Despliegue</span>
            <div className="text-blue-300 font-bold">Kubernetes Multi-Region AWS</div>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-white/5 custom-scrollbar">
        {[
          { id: 'ai_predictions', label: '1. Motor de Predicción de Yacimientos (IA)', icon: Mountain, badge: `${deposits.length} Yacimientos` },
          { id: 'tokenized_assets', label: '2. Tokenización RWA & Oráculos Chainlink', icon: Box, badge: `${assets.length} Activos` },
          { id: 'contracts_governance', label: '3. Smart Contracts & Circuit Breakers', icon: Lock, badge: 'L1/L2 Activo' },
          { id: 'entity_audit', label: '4. Auditoría Inmutable Anti-Fraude (DID)', icon: ShieldCheck, badge: '100% Auditado' },
          { id: 'privacy_mirror', label: '5. Tablero de Privacidad Ética (Mirror)', icon: Eye },
          { id: 'roadmap_2030', label: '6. Hitos & Arquitectura 2030', icon: FileText },
        ].map(tab => {
          const Icon = tab.icon;
          const isCurrent = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
                isCurrent
                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/40 shadow-lg shadow-amber-500/5'
                  : 'bg-[#151619] hover:bg-[#1C1D22] text-gray-400 border border-[#2A2B2F] hover:text-gray-200'
              }`}
              id={`tab-luminaofsol-${tab.id}`}
            >
              <Icon className={`w-3.5 h-3.5 ${isCurrent ? 'text-amber-400' : 'text-gray-500'}`} />
              {tab.label}
              {tab.badge && (
                <span className="px-1.5 py-0.5 rounded bg-black/40 text-[9px] text-amber-300 border border-amber-500/20">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: AI MINERAL DEPOSIT PREDICTOR ENGINE */}
      {/* ========================================================================= */}
      {activeTab === 'ai_predictions' && (
        <div className="space-y-6">
          {/* Controls Bar */}
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 flex-wrap">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchDeposit}
                  onChange={e => setSearchDeposit(e.target.value)}
                  placeholder="Buscar por yacimiento, mineral, país o región..."
                  className="w-full bg-[#101114] border border-[#2A2B2F] rounded-xl pl-10 pr-4 py-2.5 text-xs font-mono text-white placeholder-gray-500 focus:outline-none focus:border-amber-500/50"
                />
              </div>

              {/* Mineral Filter */}
              <div className="flex items-center gap-1.5">
                {['ALL', 'Litio', 'Cobre', 'Tierras Raras', 'Níquel', 'Oro'].map(m => (
                  <button
                    key={m}
                    onClick={() => setMineralFilter(m)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-mono transition-all ${
                      mineralFilter === m
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : 'bg-black/30 text-gray-400 hover:text-gray-200 border border-white/5'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <button
              onClick={handleTriggerAIScan}
              disabled={isSimulatingAI}
              className="px-4 py-2.5 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600 hover:from-amber-400 hover:to-orange-400 text-black font-extrabold rounded-xl text-xs font-mono transition-all flex items-center justify-center gap-2 shadow-lg shadow-amber-500/10 disabled:opacity-50"
            >
              {isSimulatingAI ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>{isSimulatingAI ? 'Escaneando Tensores...' : 'Re-Escanear Satélite IA'}</span>
            </button>
          </div>

          {/* Grid of Deposits & Detailed Inspection */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Deposits List */}
            <div className="lg:col-span-2 space-y-3">
              {filteredDeposits.map(deposit => {
                const isSelected = selectedDeposit?.id === deposit.id;
                return (
                  <div
                    key={deposit.id}
                    onClick={() => setSelectedDeposit(deposit)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-r from-amber-950/20 to-black/40 border-amber-500/60 shadow-lg shadow-amber-500/5'
                        : 'bg-[#151619] hover:bg-[#181a1e] border-[#2A2B2F] text-gray-300'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-2">
                      <div className="flex items-center gap-2.5">
                        <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-300 text-[10px] font-mono border border-amber-500/20 font-bold">
                          {deposit.id}
                        </span>
                        <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                          <Mountain className="w-3.5 h-3.5 text-amber-400" />
                          {deposit.depositName}
                        </h4>
                      </div>

                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                        deposit.feasibilityStatus === 'ALTA_CERTEZA'
                          ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                      }`}>
                        {deposit.feasibilityStatus}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono pt-2 border-t border-white/5 text-gray-400">
                      <div>
                        Mineral: <strong className="text-white">{deposit.targetMineral}</strong>
                      </div>
                      <div>
                        País: <strong className="text-white">{deposit.country}</strong>
                      </div>
                      <div>
                        Probabilidad IA: <strong className="text-emerald-400">{deposit.aiProbabilityScore}%</strong>
                      </div>
                      <div>
                        Reserva Est.: <strong className="text-amber-300">{deposit.estimatedReserveTons.toLocaleString()} t</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Deposit Detail Card */}
            {selectedDeposit && (
              <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-white/5">
                  <h3 className="text-xs font-mono font-bold text-white uppercase flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-amber-400" /> Telemetría Espectral & Oráculo
                  </h3>
                  <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    <CheckCircle2 className="w-3 h-3" /> Oráculo Activo
                  </span>
                </div>

                <div className="space-y-3 text-xs font-mono">
                  <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-1">
                    <span className="text-[10px] text-gray-500 uppercase">Ubicación Geoespacial</span>
                    <div className="text-white font-bold">{selectedDeposit.region} ({selectedDeposit.country})</div>
                    <div className="text-[10px] text-cyan-400">
                      Lat: {selectedDeposit.coordinates.lat} | Lng: {selectedDeposit.coordinates.lng} (Profundidad: {selectedDeposit.depthMeters}m)
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="p-3 bg-black/40 rounded-xl border border-white/5">
                      <span className="text-[10px] text-gray-500 uppercase">Índice Espectral</span>
                      <div className="text-sm font-extrabold text-amber-300">
                        {(selectedDeposit.spectralAnomalyIndex * 100).toFixed(0)}% Anomaly
                      </div>
                    </div>

                    <div className="p-3 bg-black/40 rounded-xl border border-white/5">
                      <span className="text-[10px] text-gray-500 uppercase">Tensor Geológico</span>
                      <div className="text-sm font-extrabold text-purple-300">
                        Rango #{selectedDeposit.geologicalTensorRank}/5
                      </div>
                    </div>
                  </div>

                  <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-1.5">
                    <span className="text-[10px] text-gray-500 uppercase">Metadatos Inmutables IPFS CID</span>
                    <div className="text-[10px] text-amber-400 truncate bg-[#101114] p-2 rounded border border-white/5 font-mono">
                      ipfs://{selectedDeposit.ipfsMetadataCid}
                    </div>
                    <div className="text-[9px] text-gray-400">
                      Último pase satelital: {selectedDeposit.lastSatellitePass}
                    </div>
                  </div>

                  <div className="pt-2">
                    <button
                      onClick={() => {
                        setActiveTab('tokenized_assets');
                        notify(`Navegando a la tokenización del yacimiento ${selectedDeposit.depositName}`, 'info');
                      }}
                      className="w-full py-2.5 bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 rounded-xl text-xs font-mono font-bold flex items-center justify-center gap-2 transition-all"
                    >
                      <span>Ver Activo Tokenizado RWA</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: RWA TOKENIZATION & CHAINLINK ORACLES */}
      {/* ========================================================================= */}
      {activeTab === 'tokenized_assets' && (
        <div className="space-y-6">
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-white/5">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Box className="w-4 h-4 text-amber-400" /> Activos Minerales Tokenizados & Proof-of-Reserve
                </h3>
                <p className="text-xs text-gray-400">
                  Tokens respaldados 1:1 por reservas físicas en bóvedas certificadas, con verificación en tiempo real mediante oráculos de Chainlink y custodia auditada.
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 100% On-Chain Proof
                </span>
              </div>
            </div>

            {/* Assets Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {assets.map(asset => (
                <div
                  key={asset.id}
                  onClick={() => setSelectedAsset(asset)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer space-y-3 ${
                    selectedAsset?.id === asset.id
                      ? 'bg-gradient-to-b from-amber-950/20 to-black/60 border-amber-500/60 shadow-xl'
                      : 'bg-black/40 hover:bg-black/60 border-white/5 text-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                      {asset.tokenSymbol}
                    </span>
                    <span className="text-[10px] font-mono text-cyan-300 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                      {asset.standard}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-white leading-snug">{asset.name}</h4>

                  <div className="space-y-1 text-xs font-mono">
                    <div className="flex justify-between text-gray-400">
                      <span>Precio Token:</span>
                      <strong className="text-white">${asset.tokenPriceUsd.toFixed(2)} USD</strong>
                    </div>
                    <div className="flex justify-between text-gray-400">
                      <span>Market Cap:</span>
                      <strong className="text-amber-400">${asset.marketCapUsd.toLocaleString()} USD</strong>
                    </div>
                    <div className="flex justify-between text-gray-400">
                      <span>Rendimiento Estimado:</span>
                      <strong className="text-emerald-400">{asset.yieldApy}% APY</strong>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-white/5 text-[10px] font-mono text-gray-400 space-y-1">
                    <div className="flex items-center gap-1 text-emerald-400">
                      <ShieldCheck className="w-3 h-3" />
                      <span>{asset.proofOfReserveStatus}</span>
                    </div>
                    <div className="truncate text-gray-500">Auditor: {asset.custodyAuditor}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Selected Asset Detailed Ledger */}
            {selectedAsset && (
              <div className="bg-black/50 border border-amber-500/30 rounded-xl p-5 space-y-4 text-xs font-mono">
                <div className="flex items-center justify-between pb-2 border-b border-white/5">
                  <span className="text-amber-300 font-bold uppercase flex items-center gap-2">
                    <Radio className="w-3.5 h-3.5 text-amber-400" /> Trazabilidad de Oráculo & Certificado Legal IPFS ({selectedAsset.tokenSymbol})
                  </span>
                  <span className="text-gray-400 text-[10px]">Actualización en tiempo real</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div>
                      <span className="text-[10px] text-gray-500 uppercase">Dirección de Oráculo Chainlink:</span>
                      <div className="text-[11px] text-cyan-300 font-mono bg-[#101114] p-2 rounded border border-white/5 truncate">
                        {selectedAsset.chainlinkOracleAddress}
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] text-gray-500 uppercase">Hash de Verificación de Reserva (SHA-256):</span>
                      <div className="text-[11px] text-emerald-400 font-mono bg-[#101114] p-2 rounded border border-white/5 truncate">
                        {selectedAsset.reserveVerificationHash}
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div>
                      <span className="text-[10px] text-gray-500 uppercase">Ubicación de Bóveda Física:</span>
                      <div className="text-[11px] text-white bg-[#101114] p-2 rounded border border-white/5">
                        {selectedAsset.backingVaultLocation}
                      </div>
                    </div>

                    <div>
                      <span className="text-[10px] text-gray-500 uppercase">Certificado Notarial & Título IPFS:</span>
                      <div className="text-[11px] text-amber-400 font-mono bg-[#101114] p-2 rounded border border-white/5 truncate">
                        {selectedAsset.ipfsLegalDeedCid}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: SMART CONTRACTS & CIRCUIT BREAKERS */}
      {/* ========================================================================= */}
      {activeTab === 'contracts_governance' && (
        <div className="space-y-6">
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-white/5">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Lock className="w-4 h-4 text-amber-400" /> Gobernanza de Control Tradicional & 'Circuit Breakers'
                </h3>
                <p className="text-xs text-gray-400">
                  Arquitectura multinivel con interruptores de seguridad automáticos y manuales para mitigar riesgos de volatilidad anómala o brechas operativas.
                </p>
              </div>

              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono text-amber-400 bg-amber-500/10 border border-amber-500/20">
                L1/L2 Multi-Sig Guard
              </span>
            </div>

            {/* Smart Contracts List */}
            <div className="space-y-3">
              {contracts.map(contract => (
                <div
                  key={contract.contractAddress}
                  className="p-5 bg-black/40 border border-white/5 rounded-xl space-y-3"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-xs font-mono font-bold text-cyan-400">{contract.layer}</span>
                      <h4 className="text-xs font-bold text-white">{contract.name}</h4>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded text-[10px] font-mono font-bold border ${
                          contract.circuitBreakerStatus === 'NORMAL_OPERATION'
                            ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                            : 'bg-red-500/10 text-red-300 border-red-500/30'
                        }`}
                      >
                        {contract.circuitBreakerStatus}
                      </span>

                      <button
                        onClick={() => handleToggleCircuitBreaker(contract.contractAddress)}
                        disabled={isTogglingBreaker}
                        className={`px-3 py-1 rounded-lg text-[10px] font-mono font-bold transition-all ${
                          contract.circuitBreakerStatus === 'NORMAL_OPERATION'
                            ? 'bg-red-500/20 hover:bg-red-500/30 text-red-300 border border-red-500/30'
                            : 'bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30'
                        }`}
                      >
                        {contract.circuitBreakerStatus === 'NORMAL_OPERATION'
                          ? 'Pausar por Emergencia'
                          : 'Reanudar Operación'}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] font-mono text-gray-400 pt-1">
                    <div>
                      Dirección: <strong className="text-gray-200 truncate">{contract.contractAddress.substring(0, 18)}...</strong>
                    </div>
                    <div>
                      Gobernanza: <strong className="text-amber-300">{contract.governanceThreshold}</strong>
                    </div>
                    <div>
                      TVL Protegido: <strong className="text-emerald-400">${contract.totalVolumeLockedUsd.toLocaleString()} USD</strong>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-mono text-gray-500 pt-2 border-t border-white/5">
                    <span>Auditoría de Seguridad: {contract.lastEmergencyAudit}</span>
                    <span className="text-emerald-400 font-bold">{contract.antiScamRating}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: IMMUTABLE ENTITY AUDIT (ANTI-SCAM) */}
      {/* ========================================================================= */}
      {activeTab === 'entity_audit' && (
        <div className="space-y-6">
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-white/5">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" /> Auditoría Inmutable de Entidades & Eliminación de Riesgos de Estafa
                </h3>
                <p className="text-xs text-gray-400">
                  Verificación criptográfica de licencias mineras estatales, identidad descentralizada W3C (DID) y atestaciones ZKP para garantizar cero fraude.
                </p>
              </div>

              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
                100% Anti-Scam Shield
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {entities.map(entity => (
                <div
                  key={entity.entityId}
                  onClick={() => setSelectedEntity(entity)}
                  className={`p-5 rounded-xl border transition-all cursor-pointer space-y-3 ${
                    selectedEntity?.entityId === entity.entityId
                      ? 'bg-emerald-950/20 border-emerald-500/60 shadow-lg shadow-emerald-500/5'
                      : 'bg-black/40 hover:bg-black/60 border-white/5 text-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                      {entity.entityId}
                    </span>
                    <span className="text-[10px] font-mono text-cyan-300">
                      Score: {entity.reputationScore}%
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-white">{entity.companyName}</h4>

                  <div className="space-y-1 text-[11px] font-mono text-gray-400">
                    <div>Jurisdicción: <strong className="text-gray-200">{entity.jurisdiction}</strong></div>
                    <div>Licencia: <strong className="text-amber-300">{entity.miningLicenseId}</strong></div>
                  </div>

                  <div className="pt-2 border-t border-white/5 text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                    <Check className="w-3 h-3" />
                    <span>{entity.auditGrade}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Selected Entity Merkle Proof Inspector */}
            {selectedEntity && (
              <div className="bg-black/50 border border-emerald-500/30 rounded-xl p-5 space-y-3 text-xs font-mono">
                <div className="flex items-center justify-between pb-2 border-b border-white/5">
                  <span className="text-emerald-300 font-bold uppercase flex items-center gap-2">
                    <Fingerprint className="w-3.5 h-3.5 text-emerald-400" /> Atestación ZKP y Raíz Merkle de {selectedEntity.companyName}
                  </span>
                  <span className="text-gray-500 text-[10px]">Registrada el {selectedEntity.registeredAt}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px]">
                  <div>
                    <span className="text-[10px] text-gray-500 uppercase">Identificador DID W3C:</span>
                    <div className="text-cyan-300 bg-[#101114] p-2 rounded border border-white/5 truncate font-mono">
                      {selectedEntity.didIdentifier}
                    </div>
                  </div>

                  <div>
                    <span className="text-[10px] text-gray-500 uppercase">Raíz de Árbol Merkle (PostgreSQL/IPFS):</span>
                    <div className="text-amber-300 bg-[#101114] p-2 rounded border border-white/5 truncate font-mono">
                      {selectedEntity.merkleRootHash}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: ETHICAL PRIVACY CONTROL PANEL (ACTING AS A MIRROR) */}
      {/* ========================================================================= */}
      {activeTab === 'privacy_mirror' && (
        <div className="space-y-6">
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-white/5">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Eye className="w-4 h-4 text-purple-400" /> Tablero de Control de Privacidad Ética (*Acting as a Mirror*)
                </h3>
                <p className="text-xs text-gray-400">
                  Desacoplamiento absoluto de intenciones y datos personales. El usuario actúa como un espejo de datos sin persistencia de estado centralizado.
                </p>
              </div>

              <div className="flex items-center gap-2 text-xs font-mono">
                <span className="px-3 py-1 rounded-lg bg-purple-500/10 text-purple-300 border border-purple-500/30">
                  Zero Intention Storage
                </span>
              </div>
            </div>

            {/* Mirror Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-3">
                <h4 className="text-xs font-bold text-white uppercase font-mono flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-purple-400" /> Nivel de Aislamiento de Identidad (ZKP)
                </h4>
                <p className="text-xs text-gray-400 leading-relaxed font-sans">
                  Demuestra solvencia de capital para transaccionar activos de Litio/Cobre sin revelar montos exactos ni titulares finales.
                </p>

                <div className="flex gap-2">
                  <button
                    onClick={() => setMirrorAnonymityLevel('MAX_ZKP')}
                    className={`flex-1 py-2 rounded-lg text-xs font-mono font-bold transition-all ${
                      mirrorAnonymityLevel === 'MAX_ZKP'
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                        : 'bg-black/30 text-gray-400 border border-white/5'
                    }`}
                  >
                    Máximo ZKP (Groth16)
                  </button>
                  <button
                    onClick={() => setMirrorAnonymityLevel('INSTITUTIONAL_PROOF')}
                    className={`flex-1 py-2 rounded-lg text-xs font-mono font-bold transition-all ${
                      mirrorAnonymityLevel === 'INSTITUTIONAL_PROOF'
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                        : 'bg-black/30 text-gray-400 border border-white/5'
                    }`}
                  >
                    Prueba Institucional
                  </button>
                </div>
              </div>

              <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-3">
                <h4 className="text-xs font-bold text-white uppercase font-mono flex items-center gap-2">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Generador de Prueba Criptográfica de Solvencia
                </h4>
                <p className="text-xs text-gray-400 leading-relaxed font-sans">
                  Genera una credencial verificable efímera que expira automáticamente al finalizar la sesión.
                </p>

                <button
                  onClick={handleGenerateZkpProof}
                  disabled={zkpGenerationActive}
                  className="w-full py-2.5 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-extrabold rounded-xl text-xs font-mono transition-all flex items-center justify-center gap-2"
                >
                  {zkpGenerationActive ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Fingerprint className="w-3.5 h-3.5" />
                  )}
                  <span>{zkpGenerationActive ? 'Calculando zk-SNARK...' : 'Generar Prueba Efímera'}</span>
                </button>
              </div>
            </div>

            {/* Generated Proof Viewer */}
            {latestZkpProof && (
              <div className="p-4 bg-purple-950/20 border border-purple-500/30 rounded-xl space-y-2 text-xs font-mono">
                <div className="flex items-center justify-between text-purple-300 font-bold">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-purple-400" /> Prueba zk-SNARK Generada y Válida
                  </span>
                  <span className="text-[10px] text-gray-400">Efímera (No persistida)</span>
                </div>
                <div className="text-[11px] text-purple-200 bg-black/50 p-2.5 rounded border border-purple-500/20 break-all font-mono">
                  {latestZkpProof}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: ROADMAP & 2030 ARCHITECTURE */}
      {/* ========================================================================= */}
      {activeTab === 'roadmap_2030' && (
        <div className="space-y-6">
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-5">
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <FileText className="w-4 h-4 text-amber-400" /> Roadmap Estratégico & Arquitectura LuminaOfSol 2030
              </h3>
              <p className="text-xs text-gray-400">
                Plan de despliegue industrial por fases con hitos auditados criptográficamente para la gestión de recursos soberanos.
              </p>
            </div>

            <div className="space-y-3">
              {[
                {
                  step: '01',
                  title: 'Diseño de Ontología de Activos & Protocolo DID (W3C)',
                  desc: 'Mapeo semántico de reservas minerales con credenciales verificables descentralizadas.',
                  status: 'COMPLETADO',
                  color: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
                },
                {
                  step: '02',
                  title: 'Despliegue de Sidechain Privada para Yacimientos',
                  desc: 'Registro inmutable de hitos de exploración, tensores geológicos y pruebas satelitales.',
                  status: 'COMPLETADO',
                  color: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10'
                },
                {
                  step: '03',
                  title: 'Integración del Motor de IA Predictiva con Oráculos Chainlink',
                  desc: 'Conexión de feeds Proof-of-Reserve y validación de pureza química en tiempo real.',
                  status: 'EN_PROGRESO',
                  color: 'text-amber-400 border-amber-500/30 bg-amber-500/10'
                },
                {
                  step: '04',
                  title: 'Implementación de Circuit Breakers en Smart Contracts',
                  desc: 'Pausas automáticas de emergencia ante anomalías de mercado o fluctuaciones oraculares.',
                  status: 'OPERACIONAL',
                  color: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10'
                },
                {
                  step: '05',
                  title: 'Auditoría Externa de Smart Contracts & Infraestructura Resiliente',
                  desc: 'Verificación formal OpenZeppelin y despliegue Kubernetes Multi-Region en AWS.',
                  status: 'FINALIZACION_2026_2030',
                  color: 'text-purple-400 border-purple-500/30 bg-purple-500/10'
                }
              ].map(item => (
                <div key={item.step} className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-white flex items-center gap-2">
                      <span className="text-amber-400">Paso {item.step}:</span> {item.title}
                    </span>
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${item.color}`}>
                      {item.status}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 font-sans">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
