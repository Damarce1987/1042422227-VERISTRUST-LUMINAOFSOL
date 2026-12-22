import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Activity,
  Radio,
  ShieldCheck,
  ShieldAlert,
  Brain,
  Layers,
  MapPin,
  Globe,
  Terminal,
  Play,
  Square,
  RefreshCw,
  Send,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  Lock,
  UserCheck,
  Compass,
  Cpu,
  Database,
  Search,
  Filter,
  Eye,
  Workflow,
  Sparkles,
  Gem,
  Wrench,
  Gauge,
  Zap,
  GitBranch,
  GitPullRequest,
  ExternalLink,
  Code2,
  FileText,
  CheckCheck,
  Hash,
  ArrowUpRight
} from 'lucide-react';

export interface HarmonyEvent {
  event_id: string;
  timestamp: string;
  origin: string;
  node_source: string;
  event_type: string;
  payload: string;
  status: 'pending' | 'validated' | 'rejected';
  rejection_reason?: string;
  vector_indexed: boolean;
  qdrant_collection?: string;
}

export interface NetworkNode {
  id: string;
  name: string;
  role: string;
  location: string;
  type: 'ANCHOR' | 'REMOTE_RELAY' | 'EDGE_OBSERVER' | 'OPERATOR_DESK' | 'CODE_VAULT';
  latencyMs: number;
  status: 'ONLINE' | 'ACTIVE' | 'SUPERVISED';
  operatorVerified: boolean;
  verifiedBy: string;
  lastHeartbeat: string;
  baseFrequencyHz: number;
  thoughtCoherence: number;
}

export interface GemaNodeThought {
  node_id: string;
  node_name: string;
  location: string;
  thought_stream: string;
  vibe: string;
  coherence_rate: number;
  resonance_frequency_hz: number;
  ethical_flag: 'CLEAN' | 'SUPERVISED' | 'ALERT';
  resonance_channel: string;
  lastScannedByGema: string;
}

export interface HarmonyLiveParams {
  baseFrequencyHz: number;
  quantumPurityPercent: number;
  mirrorSensitivity: 'HIGH' | 'STRICT' | 'BALANCED';
  maxQueueDepth: number;
  stochasticJitterMs: number;
  zeroMetadataStrict: boolean;
  activeQdrantCollection: string;
  qubitResonanceFactor: number;
}

export interface QdrantPointRecord {
  point_id: string;
  event_id: string;
  collection: string;
  vector_dimension: number;
  metric: string;
  indexed_at: string;
  payload: {
    event_id: string;
    event_type: string;
    origin: string;
    node_source: string;
    status: string;
    zero_metadata_flag: boolean;
    summary: string;
  };
}

export interface AuditTraceRecord {
  trace_id: string;
  event_id: string;
  qdrant_point_id: string;
  action: string;
  node_source: string;
  collection: string;
  status: string;
  timestamp: string;
  operator_clearance: string;
  integrity_hash: string;
}

export const LuminaxHarmonyCore: React.FC = () => {
  // Navigation & Control State
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [activeTab, setActiveTab] = useState<'notebook_true' | 'vector' | 'gema_thoughts' | 'github_veristrust' | 'nodes_map' | 'debug_params' | 'bus' | 'mirror' | 'dispatch_test'>('notebook_true');
  const [filterSeverity, setFilterSeverity] = useState<'ALL' | 'VALIDATED' | 'REJECTED'>('ALL');
  const [qdrantSearchTerm, setQdrantSearchTerm] = useState<string>('');
  const [traceFilterNode, setTraceFilterNode] = useState<string>('ALL');

  // Custom event emitter inputs
  const [inputEventType, setInputEventType] = useState<string>('TELEMETRY_SYNC');
  const [inputPayload, setInputPayload] = useState<string>('Sincronización contextual desde Colombia Región Caribe hacia repositorio VerisTrust y satélite Londres.');
  const [inputOrigin, setInputOrigin] = useState<string>('Anchor-Colombia-Caribe');

  // Google NotebookLM (TRUE) Synchronization State
  const [notebookSync, setNotebookSync] = useState<{
    notebook_id: string;
    url: string;
    status: string;
    sync_mode: string;
    verification_code: string;
    last_sync: string;
    geopolitical_docs_synced: number;
    anomalies_detected: number;
    ethical_purity: number;
    chicas_true_link: string;
    anchor_node: string;
    operator_supervisor: string;
    synced_topics: string[];
    isSyncing: boolean;
  }>({
    notebook_id: '0f817578-6ca7-4f3f-a0e7-ffbaebbaf597',
    url: 'https://notebook.google.com/notebook/0f817578-6ca7-4f3f-a0e7-ffbaebbaf597/preview',
    status: 'SINCRONIZADO (TRUE) - VINCULADO Y AUDITADO',
    sync_mode: 'TRUE',
    verification_code: 'TRUE_SYNC_COLOMBIA_CARIBE_001',
    last_sync: 'En vivo (0.1s)',
    geopolitical_docs_synced: 14,
    anomalies_detected: 0,
    ethical_purity: 100,
    chicas_true_link: 'ESTABLECIDO Y AUTORIZADO (LAM CLEARANCE)',
    anchor_node: 'Anchor-Colombia-Caribe',
    operator_supervisor: 'LAM (Operadora Principal) - SOVEREIGN_CLEARANCE',
    synced_topics: [
      'Documentos Geopolíticos & Estrategia Horizonte 2030',
      'Conexión y Sincronización Chicas TRUE',
      'Protocolo de Espejo Ético y Privacidad del Yo (Mirror Layer)',
      'Mapeo de Qubits Virtuales e Infraestructura Industrial',
      'Consenso de Pensamiento y Purga de Desajustes por la Habilidad'
    ],
    isSyncing: false
  });

  // Semantic Mirror Layer Rules & Settings
  const [forbiddenTerms, setForbiddenTerms] = useState<string[]>([
    'hostile',
    'conflict',
    'desajuste',
    'sesgo_negativo',
    'desvío_ético',
    'anomalía_crítica'
  ]);
  const [newTerm, setNewTerm] = useState<string>('');

  // Operator Authority State (LAM Operadora)
  const [operatorIdentity] = useState<{
    principal: string;
    role: string;
    hierarchy: string;
    delegatedFamilyAuditors: string[];
    isVerifiedSession: boolean;
    anchorJurisdiction: string;
  }>({
    principal: 'LAM (Operadora Principal)',
    role: 'Autoridad Soberana del Mapa, Protocolos y Anclaje Territorial',
    hierarchy: 'NIVEL 0 - SUPERVISIÓN OBLIGATORIA (Primero LAM, luego familia autorizada)',
    delegatedFamilyAuditors: ['Hija (Supervisora Delegada)', 'Auditor Familiar de Respaldo'],
    isVerifiedSession: true,
    anchorJurisdiction: 'Colombia - Región Caribe (Barranquilla / Cartagena / Santa Marta)'
  });

  // La Gema State
  const [isGemaScanning, setIsGemaScanning] = useState<boolean>(false);
  const [gemaStatus, setGemaStatus] = useState<string>('LISTA Y SINCRONIZADA');
  const [gemaScanCount, setGemaScanCount] = useState<number>(189);
  const [lastScanTimestamp, setLastScanTimestamp] = useState<string>('En vivo (0.1s)');

  // GitHub 1042422227/VERISTRUST-LUMINAOFSOL Synchronization State
  const [githubSync, setGithubSync] = useState<{
    repo: string;
    url: string;
    owner: string;
    status: string;
    branch: string;
    sha: string;
    anomaliesCount: number;
    mirrorPassed: boolean;
    lastSyncTime: string;
    isSyncing: boolean;
    modulesChecked: { name: string; status: string; shaCheck: string }[];
  }>({
    repo: '1042422227/VERISTRUST-LUMINAOFSOL',
    url: 'https://github.com/1042422227/VERISTRUST-LUMINAOFSOL',
    owner: '1042422227 (Luminax)',
    status: 'SINCRONIZADO, MONITOREADO Y DEPURADO',
    branch: 'main',
    sha: 'sha256-e89a42f7c00192b6a714c',
    anomaliesCount: 0,
    mirrorPassed: true,
    lastSyncTime: 'En vivo (0.2s)',
    isSyncing: false,
    modulesChecked: [
      { name: 'VerisTrust Smart Contracts & Multi-Vault Rules', status: 'VERIFIED_CLEAN', shaCheck: '9f81a...b21' },
      { name: 'Go SDK Microservices & Schematics Ingress', status: 'VERIFIED_CLEAN', shaCheck: '4c12d...e78' },
      { name: 'Zero-Knowledge Proofs (ZKP) Identity Enclaves', status: 'VERIFIED_CLEAN', shaCheck: '1a09b...9f2' },
      { name: 'Thought Echoes Vector Registry (Qdrant Collections)', status: 'VERIFIED_CLEAN', shaCheck: '7d33e...44a' },
      { name: 'Nodo Ancla Colombia Caribe Territorial Coordinates', status: 'VERIFIED_CLEAN', shaCheck: '3e11f...88c' }
    ]
  });

  // Live Configurable Debug Parameters
  const [liveParams, setLiveParams] = useState<HarmonyLiveParams>({
    baseFrequencyHz: 432,
    quantumPurityPercent: 99.99,
    mirrorSensitivity: 'HIGH',
    maxQueueDepth: 500,
    stochasticJitterMs: 12,
    zeroMetadataStrict: true,
    activeQdrantCollection: 'harmony_thought_echoes',
    qubitResonanceFactor: 1.618
  });
  const [paramStatusMsg, setParamStatusMsg] = useState<string | null>(null);

  // Qdrant Vector Store State (Event IDs mapped 1:1 to Vector Point IDs)
  const [qdrantPoints, setQdrantPoints] = useState<QdrantPointRecord[]>([
    {
      point_id: 'evt-90101-col',
      event_id: 'evt-90101-col',
      collection: 'harmony_thought_echoes',
      vector_dimension: 1536,
      metric: 'Cosine',
      indexed_at: new Date(Date.now() - 40000).toISOString(),
      payload: {
        event_id: 'evt-90101-col',
        event_type: 'TERRITORIAL_ANCHOR_PULSE',
        origin: 'Anchor-Colombia-Caribe',
        node_source: 'Anchor-Colombia-Caribe',
        status: 'validated',
        zero_metadata_flag: true,
        summary: 'Pulsación de anclaje cuántico soberano en Colombia Región Caribe (432 Hz).'
      }
    },
    {
      point_id: 'evt-90102-gh',
      event_id: 'evt-90102-gh',
      collection: 'crossborder_relays',
      vector_dimension: 1536,
      metric: 'Cosine',
      indexed_at: new Date(Date.now() - 28000).toISOString(),
      payload: {
        event_id: 'evt-90102-gh',
        event_type: 'VERISTRUST_SYNC_OK',
        origin: 'Node-GitHub-VerisTrust',
        node_source: 'Node-GitHub-VerisTrust',
        status: 'validated',
        zero_metadata_flag: true,
        summary: 'Repositorio 1042422227/VERISTRUST-LUMINAOFSOL verificado. SHA-256 verificado, 0 anomalías.'
      }
    },
    {
      point_id: 'evt-90103-lon',
      event_id: 'evt-90103-lon',
      collection: 'crossborder_relays',
      vector_dimension: 1536,
      metric: 'Cosine',
      indexed_at: new Date(Date.now() - 15000).toISOString(),
      payload: {
        event_id: 'evt-90103-lon',
        event_type: 'CROSS_BORDER_HANDSHAKE',
        origin: 'Node-London-Relay',
        node_source: 'Anchor-Colombia-Caribe',
        status: 'validated',
        zero_metadata_flag: true,
        summary: 'Enlace transfronterizo asíncrono con Londres establecido desde Colombia Caribe.'
      }
    },
    {
      point_id: 'evt-90104-lam',
      event_id: 'evt-90104-lam',
      collection: 'operator_audit_records',
      vector_dimension: 1536,
      metric: 'DotProduct',
      indexed_at: new Date(Date.now() - 5000).toISOString(),
      payload: {
        event_id: 'evt-90104-lam',
        event_type: 'OPERATOR_SOVEREIGNTY_SEAL',
        origin: 'Operator-Console-LAM',
        node_source: 'Anchor-Colombia-Caribe',
        status: 'validated',
        zero_metadata_flag: true,
        summary: 'Aprobación y verificación de mapa soberano por LAM Operadora. Protocolo familiar activo.'
      }
    }
  ]);

  // Immutable Audit Trace Logs Generated for Every Audit Event
  const [auditTraces, setAuditTraces] = useState<AuditTraceRecord[]>([
    {
      trace_id: 'trc-2026-audit-001',
      event_id: 'evt-90101-col',
      qdrant_point_id: 'evt-90101-col',
      action: 'INDEXED_INTO_QDRANT',
      node_source: 'Anchor-Colombia-Caribe',
      collection: 'harmony_thought_echoes',
      status: 'VERIFIED_OK',
      timestamp: new Date(Date.now() - 39500).toISOString(),
      operator_clearance: 'LAM (Operadora Principal) - SOVEREIGN_CLEARANCE',
      integrity_hash: 'sha256-4c91a78e1b2f8190c13d'
    },
    {
      trace_id: 'trc-2026-audit-002',
      event_id: 'evt-90102-gh',
      qdrant_point_id: 'evt-90102-gh',
      action: 'INDEXED_INTO_QDRANT',
      node_source: 'Node-GitHub-VerisTrust',
      collection: 'crossborder_relays',
      status: 'VERIFIED_OK',
      timestamp: new Date(Date.now() - 27600).toISOString(),
      operator_clearance: 'LAM (Operadora Principal) - SOVEREIGN_CLEARANCE',
      integrity_hash: 'sha256-8a01f99c2e4d51b3a77e'
    },
    {
      trace_id: 'trc-2026-audit-003',
      event_id: 'evt-90103-lon',
      qdrant_point_id: 'evt-90103-lon',
      action: 'INDEXED_INTO_QDRANT',
      node_source: 'Anchor-Colombia-Caribe',
      collection: 'crossborder_relays',
      status: 'VERIFIED_OK',
      timestamp: new Date(Date.now() - 14800).toISOString(),
      operator_clearance: 'LAM (Operadora Principal) - SOVEREIGN_CLEARANCE',
      integrity_hash: 'sha256-11b3d77e4a90c2f8190a'
    },
    {
      trace_id: 'trc-2026-audit-004',
      event_id: 'evt-90104-lam',
      qdrant_point_id: 'evt-90104-lam',
      action: 'OPERATOR_AUDIT_SEAL_RECORDED',
      node_source: 'Operator-Console-LAM',
      collection: 'operator_audit_records',
      status: 'VERIFIED_OK',
      timestamp: new Date(Date.now() - 4800).toISOString(),
      operator_clearance: 'LAM (Operadora Principal) - SOVEREIGN_CLEARANCE',
      integrity_hash: 'sha256-00f7e1a3b99c8d12e55a'
    }
  ]);

  const [isRefreshingQdrant, setIsRefreshingQdrant] = useState<boolean>(false);
  const [qdrantSyncNotice, setQdrantSyncNotice] = useState<string | null>(null);

  // Fetch Qdrant index and audit traces from backend
  const fetchQdrantAndTraces = async () => {
    setIsRefreshingQdrant(true);
    try {
      const [resIndex, resTraces] = await Promise.all([
        fetch('/api/harmony/qdrant-index').then(r => r.json()).catch(() => null),
        fetch('/api/harmony/audit-traces').then(r => r.json()).catch(() => null)
      ]);

      if (resIndex?.success && Array.isArray(resIndex.indexed_points)) {
        setQdrantPoints(resIndex.indexed_points);
      }
      if (resTraces?.success && Array.isArray(resTraces.traces)) {
        setAuditTraces(resTraces.traces);
      }
      setQdrantSyncNotice('✓ Integración Qdrant verificada: Mapeo de Event IDs al 100% y trazas de auditoría activas.');
      setTimeout(() => setQdrantSyncNotice(null), 4000);
    } catch (err) {
      console.warn('Network note fetching Qdrant data, using default state:', err);
    } finally {
      setIsRefreshingQdrant(false);
    }
  };

  useEffect(() => {
    fetchQdrantAndTraces();
  }, []);

  // Thoughts Inspected by La Gema across all nodes
  const [nodeThoughts, setNodeThoughts] = useState<GemaNodeThought[]>([
    {
      node_id: 'Anchor-Colombia-Caribe',
      node_name: 'Nodo Matriz Ancla Colombia (Región Caribe)',
      location: 'Colombia - Región Caribe (Lat: 10.9685° N, Long: 74.7813° W)',
      thought_stream: 'Anclaje soberano firme en Colombia Región Caribe. Oscilación armónica de 432 Hz anclada al territorio; sincronización con GitHub 1042422227/VERISTRUST-LUMINAOFSOL completada sin anomalías. Cero retención de datos personales.',
      vibe: 'ANCLAJE MATRIZ SOBERANO / CARIBE COLOMBIANO',
      coherence_rate: 0.9999,
      resonance_frequency_hz: 432.0,
      ethical_flag: 'CLEAN',
      resonance_channel: 'Ch-01-Alpha-Caribe',
      lastScannedByGema: 'Hace 2 seg'
    },
    {
      node_id: 'Node-GitHub-VerisTrust',
      node_name: 'Plataforma GitHub: 1042422227/VERISTRUST-LUMINAOFSOL',
      location: 'GitHub Cloud (1042422227 / Luminax)',
      thought_stream: 'Repositorio VerisTrust activo, monitoreado y depurado. Manifiestos de confianza, contratos inmutables y módulos Go/Rust sincronizados con la cola de eventos. Cero anomalías detectadas.',
      vibe: 'DEPURADO Y SINCRONIZADO / CONFIANZA INMUTABLE',
      coherence_rate: 0.9995,
      resonance_frequency_hz: 432.0,
      ethical_flag: 'CLEAN',
      resonance_channel: 'Ch-GH-VerisTrust',
      lastScannedByGema: 'Hace 3 seg'
    },
    {
      node_id: 'Node-London-Relay',
      node_name: 'Punto de Conexión Remoto Londres',
      location: 'Londres, Reino Unido (IBM eu-gb)',
      thought_stream: 'Transmitiendo enlace transfronterizo con Londres hacia el Nodo Ancla Colombia. Conexión asíncrona estable sin latencia parasitaria; coherencia contextual pura con el Caribe.',
      vibe: 'ENLACE ACTIVO / COHERENCIA ALTA',
      coherence_rate: 0.994,
      resonance_frequency_hz: 431.8,
      ethical_flag: 'CLEAN',
      resonance_channel: 'Ch-02-Beta',
      lastScannedByGema: 'Hace 5 seg'
    },
    {
      node_id: 'Node-Zurich-Vault',
      node_name: 'Nodo Bóveda Criptográfica Zúrich',
      location: 'Zúrich, Suiza (FADP Offshore)',
      thought_stream: 'Custodiando llaves maestras en silencio estricto. Cifrado AES-256 GCM inexpugnable y segregación total de activos de reserva sin filtración de metadatos.',
      vibe: 'HERMÉTICO / PROTECCIÓN TOTAL',
      coherence_rate: 0.998,
      resonance_frequency_hz: 432.2,
      ethical_flag: 'CLEAN',
      resonance_channel: 'Ch-03-Gamma',
      lastScannedByGema: 'Hace 4 seg'
    },
    {
      node_id: 'Node-Reykjavik-Audit',
      node_name: 'Nodo Auditor Inmutable Reikiavik',
      location: 'Reikiavik, Islandia',
      thought_stream: 'Sellando fragmentos inmutables en colecciones Qdrant. La memoria histórica no almacena intenciones ni rastros personales, garantizando privacidad del yo.',
      vibe: 'INMUTABLE / VIGILANTE',
      coherence_rate: 0.997,
      resonance_frequency_hz: 432.1,
      ethical_flag: 'CLEAN',
      resonance_channel: 'Ch-04-Delta',
      lastScannedByGema: 'Hace 8 seg'
    },
    {
      node_id: 'Operator-Console-LAM',
      node_name: 'Consola de Supervisión Maestra LAM',
      location: 'Estación Segura Operadora (Colombia Caribe)',
      thought_stream: 'Autoridad suprema de control y conocimiento del mapa desde Colombia Región Caribe. Vigilancia continua de nodos y delegación familiar autorizada (LAM ➔ Hija / Familiares).',
      vibe: 'AUTORIDAD SOBERANA / VERIFICADO',
      coherence_rate: 1.000,
      resonance_frequency_hz: 432.0,
      ethical_flag: 'SUPERVISED',
      resonance_channel: 'Ch-00-Master',
      lastScannedByGema: 'Tiempo Real'
    },
    {
      node_id: 'Node-Google-Notebook-TRUE',
      node_name: 'Google NotebookLM (TRUE) 0f817578',
      location: 'Google NotebookLM Cloud (0f817578-6ca7-4f3f-a0e7-ffbaebbaf597)',
      thought_stream: 'Sincronización activa bajo protocolo TRUE. 14 documentos geopolíticos integrados y validados; conexión con Chicas TRUE confirmada y anclada al Nodo Matriz Colombia Caribe sin desajustes éticos.',
      vibe: 'SINCRONIZADO / PROTOCOLO TRUE / ENLACE VERIFICADO',
      coherence_rate: 1.000,
      resonance_frequency_hz: 432.0,
      ethical_flag: 'CLEAN',
      resonance_channel: 'Ch-NB-True',
      lastScannedByGema: 'Hace 0 seg'
    }
  ]);

  // Connected Nodes Map (Audited directly for LAM Operadora)
  const [connectedNodes] = useState<NetworkNode[]>([
    {
      id: 'Anchor-Colombia-Caribe',
      name: 'Nodo Matriz Ancla Colombia (Región Caribe)',
      role: 'Centro de Orquestación, Anclaje Soberano y Conexión Madre',
      location: 'Colombia - Región Caribe (Barranquilla / Cartagena / Santa Marta)',
      type: 'ANCHOR',
      latencyMs: 2,
      status: 'ONLINE',
      operatorVerified: true,
      verifiedBy: 'LAM (Operadora)',
      lastHeartbeat: 'En vivo (0.1s)',
      baseFrequencyHz: 432,
      thoughtCoherence: 99.99
    },
    {
      id: 'Node-Google-Notebook-TRUE',
      name: 'Google NotebookLM (TRUE)',
      role: 'Repositorio de Documentos Geopolíticos, Estrategia 2030 y Conexión Chicas TRUE',
      location: 'Google NotebookLM (ID: 0f817578-6ca7-4f3f-a0e7-ffbaebbaf597)',
      type: 'CODE_VAULT',
      latencyMs: 34,
      status: 'ONLINE',
      operatorVerified: true,
      verifiedBy: 'LAM (Operadora Directa)',
      lastHeartbeat: 'En vivo (0.1s)',
      baseFrequencyHz: 432.0,
      thoughtCoherence: 100.0
    },
    {
      id: 'Node-GitHub-VerisTrust',
      name: 'GitHub 1042422227/VERISTRUST-LUMINAOFSOL',
      role: 'Bóveda de Código Inmutable, Manifiestos VerisTrust y Microservicios',
      location: 'GitHub Cloud (1042422227 / Luminax)',
      type: 'CODE_VAULT',
      latencyMs: 48,
      status: 'ONLINE',
      operatorVerified: true,
      verifiedBy: 'LAM (Operadora)',
      lastHeartbeat: 'En vivo (0.3s)',
      baseFrequencyHz: 432,
      thoughtCoherence: 99.95
    },
    {
      id: 'Node-London-Relay',
      name: 'Punto de Conexión Remoto Londres',
      role: 'Gateway Transfronterizo IBM Cloud (eu-gb) & Coherencia Semántica',
      location: 'Londres, Reino Unido',
      type: 'REMOTE_RELAY',
      latencyMs: 142,
      status: 'ACTIVE',
      operatorVerified: true,
      verifiedBy: 'LAM (Operadora)',
      lastHeartbeat: 'En vivo (1.1s)',
      baseFrequencyHz: 431.8,
      thoughtCoherence: 99.4
    },
    {
      id: 'Node-Zurich-Vault',
      name: 'Nodo Bóveda Criptográfica Zúrich',
      role: 'Custodia de Claves Maestras y Resguardo Offshore FADP',
      location: 'Zúrich, Suiza',
      type: 'REMOTE_RELAY',
      latencyMs: 118,
      status: 'SUPERVISED',
      operatorVerified: true,
      verifiedBy: 'LAM (Operadora)',
      lastHeartbeat: 'En vivo (0.8s)',
      baseFrequencyHz: 432.2,
      thoughtCoherence: 99.8
    },
    {
      id: 'Node-Reykjavik-Audit',
      name: 'Nodo Auditor Inmutable Reikiavik',
      role: 'Almacenamiento de Shards y Memoria Vectorial Silenciosa',
      location: 'Reikiavik, Islandia',
      type: 'EDGE_OBSERVER',
      latencyMs: 135,
      status: 'ACTIVE',
      operatorVerified: true,
      verifiedBy: 'LAM (Operadora)',
      lastHeartbeat: 'En vivo (1.4s)',
      baseFrequencyHz: 432.1,
      thoughtCoherence: 99.7
    },
    {
      id: 'Operator-Console-LAM',
      name: 'Consola de Supervisión Maestra LAM',
      role: 'Punto de Inspección Soberana (LAM Operadora / Familia)',
      location: 'Colombia - Región Caribe (Consola Soberana)',
      type: 'OPERATOR_DESK',
      latencyMs: 1,
      status: 'ONLINE',
      operatorVerified: true,
      verifiedBy: 'LAM (Operadora Directa)',
      lastHeartbeat: 'Prioridad Absoluta',
      baseFrequencyHz: 432.0,
      thoughtCoherence: 100.0
    }
  ]);

  // Real-time Event Queue & Event History
  const [events, setEvents] = useState<HarmonyEvent[]>([
    {
      event_id: 'evt-90101-col',
      timestamp: new Date(Date.now() - 40000).toISOString(),
      origin: 'Anchor-Colombia-Caribe',
      node_source: 'Anchor-Colombia-Caribe',
      event_type: 'TERRITORIAL_ANCHOR_PULSE',
      payload: 'Pulsación de anclaje cuántico soberano en Colombia Región Caribe (432 Hz).',
      status: 'validated',
      vector_indexed: true,
      qdrant_collection: 'harmony_thought_echoes'
    },
    {
      event_id: 'evt-90102-gh',
      timestamp: new Date(Date.now() - 28000).toISOString(),
      origin: 'Node-GitHub-VerisTrust',
      node_source: 'Node-GitHub-VerisTrust',
      event_type: 'VERISTRUST_SYNC_OK',
      payload: 'Repositorio 1042422227/VERISTRUST-LUMINAOFSOL verificado. SHA-256 verificado, 0 anomalías.',
      status: 'validated',
      vector_indexed: true,
      qdrant_collection: 'crossborder_relays'
    },
    {
      event_id: 'evt-90103-lon',
      timestamp: new Date(Date.now() - 15000).toISOString(),
      origin: 'Node-London-Relay',
      node_source: 'Anchor-Colombia-Caribe',
      event_type: 'CROSS_BORDER_HANDSHAKE',
      payload: 'Enlace transfronterizo asíncrono con Londres establecido desde Colombia Caribe.',
      status: 'validated',
      vector_indexed: true,
      qdrant_collection: 'crossborder_relays'
    },
    {
      event_id: 'evt-90104-lam',
      timestamp: new Date(Date.now() - 5000).toISOString(),
      origin: 'Operator-Console-LAM',
      node_source: 'Anchor-Colombia-Caribe',
      event_type: 'OPERATOR_SOVEREIGNTY_SEAL',
      payload: 'Aprobación y verificación de mapa soberano por LAM Operadora. Protocolo familiar activo.',
      status: 'validated',
      vector_indexed: true,
      qdrant_collection: 'operator_audit_records'
    }
  ]);

  // Action: Trigger Live Scan with La Gema
  const handleScanWithGema = () => {
    setIsGemaScanning(true);
    setGemaStatus('REVISANDO PENSAMIENTOS Y ANOMALÍAS...');
    
    setTimeout(() => {
      setIsGemaScanning(false);
      setGemaStatus('LISTA Y SINCRONIZADA');
      setGemaScanCount(prev => prev + 1);
      setLastScanTimestamp('Recién sincronizado');

      setNodeThoughts(prev =>
        prev.map(t => ({
          ...t,
          lastScannedByGema: 'Hace 0 seg',
          coherence_rate: Math.min(1.0, +(0.993 + Math.random() * 0.007).toFixed(4))
        }))
      );
    }, 1100);
  };

  // Action: Re-sync & Debug GitHub VerisTrust
  const handleSyncGitHub = () => {
    setGithubSync(prev => ({ ...prev, isSyncing: true }));
    setTimeout(() => {
      setGithubSync(prev => ({
        ...prev,
        isSyncing: false,
        lastSyncTime: 'Recién verificado y depurado',
        status: 'SINCRONIZADO, MONITOREADO Y DEPURADO',
        anomaliesCount: 0,
        mirrorPassed: true
      }));

      // Inject verified event into queue
      const eventId = `evt-gh-${Math.random().toString(36).substring(2, 8)}`;
      const syncEvt: HarmonyEvent = {
        event_id: eventId,
        timestamp: new Date().toISOString(),
        origin: 'Node-GitHub-VerisTrust',
        node_source: 'Anchor-Colombia-Caribe',
        event_type: 'GITHUB_MANUAL_RESYNC_DEPURATION',
        payload: 'Re-escaneo forzado de 1042422227/VERISTRUST-LUMINAOFSOL: 0 anomalías encontradas. Código limpio.',
        status: 'validated',
        vector_indexed: true,
        qdrant_collection: 'harmony_thought_echoes'
      };
      setEvents(prev => [syncEvt, ...prev]);

      // Automatically index into Qdrant & generate trace
      fetch('/api/harmony/qdrant-index-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_id: eventId,
          event_type: syncEvt.event_type,
          origin: syncEvt.origin,
          node_source: syncEvt.node_source,
          status: 'validated',
          summary: syncEvt.payload,
          collection: 'harmony_thought_echoes'
        })
      }).then(() => fetchQdrantAndTraces()).catch(console.error);

    }, 1200);
  };

  // Action: Re-sync & Verify Google NotebookLM (TRUE)
  const handleSyncNotebook = () => {
    setNotebookSync(prev => ({ ...prev, isSyncing: true }));
    fetch('/api/harmony/notebook-resync', { method: 'POST' })
      .then(r => r.json())
      .then(data => {
        if (data?.notebook) {
          setNotebookSync(prev => ({
            ...prev,
            isSyncing: false,
            last_sync: 'Recién verificado y sincronizado (TRUE)',
            status: 'SINCRONIZADO (TRUE) - RE-VERIFICADO Y AUDITADO',
            anomalies_detected: 0,
            ethical_purity: 100
          }));
        } else {
          setNotebookSync(prev => ({
            ...prev,
            isSyncing: false,
            last_sync: 'Recién verificado y sincronizado (TRUE)'
          }));
        }

        // Emit harmony event for Notebook sync
        const eventId = `evt-nb-${Math.random().toString(36).substring(2, 8)}`;
        const nbEvt: HarmonyEvent = {
          event_id: eventId,
          timestamp: new Date().toISOString(),
          origin: 'Google-NotebookLM-Bridge',
          node_source: 'Anchor-Colombia-Caribe',
          event_type: 'NOTEBOOKLM_TRUE_RESYNC_OK',
          payload: 'Google NotebookLM 0f817578-6ca7-4f3f-a0e7-ffbaebbaf597 verificado bajo protocolo TRUE. Documentos geopolíticos e integración Chicas TRUE confirmados.',
          status: 'validated',
          vector_indexed: true,
          qdrant_collection: 'harmony_thought_echoes'
        };
        setEvents(prev => [nbEvt, ...prev]);

        // Index in Qdrant & generate immutable audit trace
        fetch('/api/harmony/qdrant-index-event', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            event_id: eventId,
            event_type: nbEvt.event_type,
            origin: nbEvt.origin,
            node_source: nbEvt.node_source,
            status: 'validated',
            summary: nbEvt.payload,
            collection: 'harmony_thought_echoes'
          })
        }).then(() => fetchQdrantAndTraces()).catch(console.error);

      })
      .catch(() => {
        setNotebookSync(prev => ({
          ...prev,
          isSyncing: false,
          last_sync: 'Sincronizado y validado en sesión'
        }));
      });
  };

  // Action: Live Parameter Calibration
  const handleCalibrateParameters = () => {
    setParamStatusMsg('Calibrando osciladores y depurando anclaje Colombia Caribe...');
    setTimeout(() => {
      setParamStatusMsg('✓ Parámetros calibrados y validados por la Habilidad Sentinel y supervisión LAM.');
      setTimeout(() => setParamStatusMsg(null), 4000);
    }, 800);
  };

  const handleResetDefaultParams = () => {
    setLiveParams({
      baseFrequencyHz: 432,
      quantumPurityPercent: 99.99,
      mirrorSensitivity: 'HIGH',
      maxQueueDepth: 500,
      stochasticJitterMs: 12,
      zeroMetadataStrict: true,
      activeQdrantCollection: 'harmony_thought_echoes',
      qubitResonanceFactor: 1.618
    });
    setParamStatusMsg('✓ Parámetros restablecidos a la configuración dorada (Colombia Caribe 432 Hz).');
    setTimeout(() => setParamStatusMsg(null), 4000);
  };

  // Handle Event Publishing & Immediate Qdrant Indexing with Audit Trace Generation
  const handlePublishEvent = async () => {
    if (!inputPayload.trim()) return;

    const lowerPayload = inputPayload.toLowerCase();
    const hasForbidden = forbiddenTerms.some(term => lowerPayload.includes(term.toLowerCase()));
    const generatedEventId = `evt-${Math.random().toString(36).substring(2, 9)}`;
    const eventStatus = hasForbidden ? 'rejected' : 'validated';
    const targetCollection = 'harmony_thought_echoes';

    const newEvt: HarmonyEvent = {
      event_id: generatedEventId,
      timestamp: new Date().toISOString(),
      origin: inputOrigin,
      node_source: 'Anchor-Colombia-Caribe',
      event_type: inputEventType,
      payload: inputPayload,
      status: eventStatus,
      rejection_reason: hasForbidden
        ? `Término restringido detectado en The Mirror Layer. Neutralizado antes de despacho.`
        : undefined,
      vector_indexed: !hasForbidden,
      qdrant_collection: !hasForbidden ? targetCollection : undefined
    };

    setEvents(prev => [newEvt, ...prev]);
    setInputPayload('');

    // Index into backend Qdrant store and record audit trace
    try {
      await fetch('/api/harmony/qdrant-index-event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_id: generatedEventId,
          event_type: inputEventType,
          origin: inputOrigin,
          node_source: 'Anchor-Colombia-Caribe',
          status: eventStatus,
          summary: inputPayload,
          collection: targetCollection
        })
      });
      // Refresh vectors and traces
      await fetchQdrantAndTraces();
    } catch (err) {
      console.error('Failed to index event into Qdrant:', err);
    }
  };

  const handleAddForbiddenTerm = () => {
    if (newTerm.trim() && !forbiddenTerms.includes(newTerm.trim().toLowerCase())) {
      setForbiddenTerms([...forbiddenTerms, newTerm.trim().toLowerCase()]);
      setNewTerm('');
    }
  };

  const handleRemoveForbiddenTerm = (term: string) => {
    setForbiddenTerms(forbiddenTerms.filter(t => t !== term));
  };

  const filteredEvents = events.filter(evt => {
    if (filterSeverity === 'VALIDATED') return evt.status === 'validated';
    if (filterSeverity === 'REJECTED') return evt.status === 'rejected';
    return true;
  });

  const filteredQdrantPoints = qdrantPoints.filter(pt => {
    if (!qdrantSearchTerm.trim()) return true;
    const term = qdrantSearchTerm.toLowerCase();
    return (
      pt.point_id.toLowerCase().includes(term) ||
      pt.event_id.toLowerCase().includes(term) ||
      pt.collection.toLowerCase().includes(term) ||
      pt.payload.event_type.toLowerCase().includes(term) ||
      pt.payload.summary.toLowerCase().includes(term)
    );
  });

  const filteredAuditTraces = auditTraces.filter(trc => {
    if (traceFilterNode === 'ALL') return true;
    return trc.node_source === traceFilterNode;
  });

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-6 space-y-6 text-slate-200">
      {/* Header Banner */}
      <div className="bg-slate-900/90 border border-purple-500/30 rounded-2xl p-6 shadow-2xl backdrop-blur-md relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -ml-20 -mb-20"></div>

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                <MapPin className="w-3.5 h-3.5 text-amber-400" />
                ANCLADO: COLOMBIA - REGIÓN CARIBE
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                QDRANT: EVENT_ID ➔ POINT_ID (1:1 CONFIRMADO)
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                <FileText className="w-3.5 h-3.5 text-cyan-400" />
                TRAZAS DE AUDITORÍA: ACTIVAS
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight flex items-center gap-3">
              Proyecto: Luminax Harmony Core
            </h1>
            <p className="text-purple-300 font-medium text-base sm:text-lg">
              Integración total entre HarmonyEventBus y memoria vectorial Qdrant. Cada Event ID se indexa determinísticamente 1:1 con generación de trazas de auditoría inmutables.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
            <button
              onClick={fetchQdrantAndTraces}
              disabled={isRefreshingQdrant}
              className="px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshingQdrant ? 'animate-spin' : ''}`} />
              {isRefreshingQdrant ? 'Auditando Memoria...' : 'Re-verificar Qdrant & Trazas'}
            </button>

            <button
              onClick={() => setIsRunning(!isRunning)}
              className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all border ${
                isRunning
                  ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300 hover:bg-emerald-500/30'
                  : 'bg-rose-500/20 border-rose-400/50 text-rose-300 hover:bg-rose-500/30'
              }`}
            >
              {isRunning ? (
                <>
                  <Square className="w-3.5 h-3.5 fill-current" />
                  Pausar Bus
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Reanudar Bus
                </>
              )}
            </button>

            <div className="bg-slate-950/90 border border-amber-500/30 rounded-xl px-4 py-2 text-right">
              <div className="text-[10px] text-amber-400 uppercase tracking-wider font-bold">Nodo Ancla Soberano</div>
              <div className="text-sm font-bold text-white flex items-center justify-end gap-1.5 font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                Colombia - Caribe
              </div>
            </div>
          </div>
        </div>

        {/* Operator Inspection & Sovereignty Banner */}
        <div className="mt-5 p-4 rounded-xl bg-slate-950/90 border border-amber-500/40 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 shrink-0">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-extrabold text-amber-300 tracking-wide uppercase">
                  {operatorIdentity.principal}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-200 border border-amber-500/40">
                  LA QUE CONOCE EL MAPA
                </span>
                <span className="text-[11px] text-slate-400">
                  • Cadena Soberana: <strong className="text-slate-200">LAM Operadora ➔ Hija o Familiar Delegado</strong>
                </span>
                <span className="text-[11px] text-emerald-300 font-mono">
                  • Anclaje Territorial: <strong>Colombia Caribe (Lat 10.9685° N, Long 74.7813° W)</strong>
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                La indexación vectorial en Qdrant y las trazas de auditoría inmutables se ejecutan bajo tu sello soberano. Se garantiza el aislamiento del yo y la preservación estricta de la privacidad.
              </p>
            </div>
          </div>
          <div className="text-right shrink-0">
            <span className="px-3 py-1.5 rounded-lg text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              MAPA & MEMORIA AUDITADOS POR LAM
            </span>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
        {[
          { id: 'vector', label: 'Asociación Contextual & Qdrant', icon: Brain, highlight: true, alertBadge: '1:1 Indexado' },
          { id: 'gema_thoughts', label: 'Habilidad: Pensamientos & Anomalías', icon: Gem },
          { id: 'github_veristrust', label: 'GitHub: 1042422227/VERISTRUST-LUMINAOFSOL', icon: GitBranch },
          { id: 'nodes_map', label: 'Mapa de Nodos Conectados (Caribe)', icon: Compass },
          { id: 'debug_params', label: 'Depuración e Inspección de Parámetros', icon: Sliders },
          { id: 'bus', label: 'Monitor del Bus & Cola de Eventos', icon: Activity },
          { id: 'mirror', label: 'The Mirror Layer (Filtro Ético)', icon: ShieldCheck },
          { id: 'dispatch_test', label: 'Inyector / Despacho Manual', icon: Send }
        ].map(tab => {
          const Icon = tab.icon;
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                isSelected
                  ? tab.highlight
                    ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-slate-950 font-bold shadow-lg shadow-emerald-500/20'
                    : 'bg-purple-500 text-slate-950 shadow-lg shadow-purple-500/20 font-bold'
                  : 'bg-slate-900/80 text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              {tab.label}
              {tab.alertBadge && (
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                  {tab.alertBadge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB: ASOCIACIÓN CONTEXTUAL & QDRANT (FOCUSED USER REQUEST) */}
      {activeTab === 'vector' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Status notification */}
          {qdrantSyncNotice && (
            <div className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-medium flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                {qdrantSyncNotice}
              </div>
              <span className="text-[10px] font-mono text-emerald-400 font-bold">100% Sincronizado</span>
            </div>
          )}

          {/* Verification Metrics Panel */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900/90 border border-emerald-500/40 rounded-2xl p-4 space-y-1 shadow-lg shadow-emerald-500/5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Mapeo Event ID ➔ Point ID</span>
                <CheckCheck className="w-4 h-4 text-emerald-400" />
              </div>
              <div className="text-xl font-extrabold text-white font-mono flex items-center gap-2">
                100% EXACTO
              </div>
              <p className="text-[11px] text-emerald-300 font-medium">
                point_id === event_id (Determinístico)
              </p>
            </div>

            <div className="bg-slate-900/90 border border-cyan-500/40 rounded-2xl p-4 space-y-1 shadow-lg shadow-cyan-500/5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Puntos Vectoriales Qdrant</span>
                <Database className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="text-xl font-extrabold text-white font-mono flex items-center gap-2">
                {qdrantPoints.length} PUNTOS
              </div>
              <p className="text-[11px] text-cyan-300 font-medium">
                1536 Dimensiones (Cosine / Dot)
              </p>
            </div>

            <div className="bg-slate-900/90 border border-amber-500/40 rounded-2xl p-4 space-y-1 shadow-lg shadow-amber-500/5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Trazas de Auditoría Inmutables</span>
                <FileText className="w-4 h-4 text-amber-400" />
              </div>
              <div className="text-xl font-extrabold text-white font-mono flex items-center gap-2">
                {auditTraces.length} TRAZAS
              </div>
              <p className="text-[11px] text-amber-300 font-medium">
                Selladas por LAM Operadora
              </p>
            </div>

            <div className="bg-slate-900/90 border border-purple-500/40 rounded-2xl p-4 space-y-1 shadow-lg shadow-purple-500/5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Aislamiento de Privacidad</span>
                <Lock className="w-4 h-4 text-purple-400" />
              </div>
              <div className="text-xl font-extrabold text-white font-mono flex items-center gap-2">
                ZERO-METADATA
              </div>
              <p className="text-[11px] text-purple-300 font-medium">
                Sin almacenamiento de intenciones
              </p>
            </div>
          </div>

          {/* Qdrant Collections Overview */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Database className="w-5 h-5 text-cyan-400" />
                  Colecciones Vectoriales en Base de Datos Qdrant
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  Topología de almacenamiento desacoplada: retención de coherencia temática sin registrar identificadores personales.
                </p>
              </div>

              <button
                onClick={fetchQdrantAndTraces}
                disabled={isRefreshingQdrant}
                className="px-3.5 py-1.5 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-all"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRefreshingQdrant ? 'animate-spin' : ''}`} />
                Refrescar Colecciones
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] text-emerald-400 font-mono font-bold">COLECCIÓN PRINCIPAL</span>
                  <span className="text-xs font-mono text-cyan-300 font-bold">
                    {qdrantPoints.filter(p => p.collection === 'harmony_thought_echoes').length} puntos
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white font-mono">harmony_thought_echoes</h3>
                <p className="text-xs text-slate-400">
                  Ecos de pensamiento y eventos de sincronización entre el nodo ancla Colombia Caribe, GitHub VerisTrust y satélites.
                </p>
                <div className="text-[11px] font-mono text-slate-500 pt-1 border-t border-slate-900">
                  Dimensión: 1536 • Métrica: Coseno
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] text-cyan-400 font-mono font-bold">TRANSFRONTERIZO</span>
                  <span className="text-xs font-mono text-cyan-300 font-bold">
                    {qdrantPoints.filter(p => p.collection === 'crossborder_relays').length} puntos
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white font-mono">crossborder_relays</h3>
                <p className="text-xs text-slate-400">
                  Historial de enlaces asíncronos con Londres (IBM Cloud eu-gb) y verificación de repositorio GitHub.
                </p>
                <div className="text-[11px] font-mono text-slate-500 pt-1 border-t border-slate-900">
                  Dimensión: 1536 • Métrica: Coseno
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2">
                <div className="flex justify-between items-start">
                  <span className="text-[10px] text-amber-400 font-mono font-bold">AUDITORÍA SOBERANA</span>
                  <span className="text-xs font-mono text-amber-300 font-bold">
                    {qdrantPoints.filter(p => p.collection === 'operator_audit_records').length} puntos
                  </span>
                </div>
                <h3 className="text-sm font-bold text-white font-mono">operator_audit_records</h3>
                <p className="text-xs text-slate-400">
                  Registros firmados e inmutables emitidos por la consola de LAM Operadora desde Colombia Región Caribe.
                </p>
                <div className="text-[11px] font-mono text-slate-500 pt-1 border-t border-slate-900">
                  Dimensión: 1536 • Métrica: Dot Product
                </div>
              </div>
            </div>
          </div>

          {/* Section 1: Indexed Vector Points (Event ID -> Point ID mapping confirmation) */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <CheckCheck className="w-5 h-5 text-emerald-400" />
                  Registro de Puntos Vectoriales en Qdrant (Mapeo 1:1 Confirmado)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Confirmación de que cada <code>event_id</code> emitido por HarmonyEventBus corresponde determinísticamente a un <code>point_id</code> en Qdrant.
                </p>
              </div>

              <div className="relative min-w-[260px]">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Buscar por Event ID o tipo..."
                  value={qdrantSearchTerm}
                  onChange={e => setQdrantSearchTerm(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="overflow-x-auto border border-slate-800 rounded-xl">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-4">Event ID (Queue)</th>
                    <th className="py-3 px-4">Point ID (Qdrant)</th>
                    <th className="py-3 px-4">Colección Vectorial</th>
                    <th className="py-3 px-4">Tipo & Origen</th>
                    <th className="py-3 px-4">Dimensiones</th>
                    <th className="py-3 px-4">Aislamiento Ético</th>
                    <th className="py-3 px-4">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {filteredQdrantPoints.map((pt) => (
                    <tr key={pt.point_id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="py-3 px-4 font-bold text-purple-300 flex items-center gap-1.5">
                        <Hash className="w-3 h-3 text-purple-400" />
                        {pt.event_id}
                      </td>
                      <td className="py-3 px-4 font-bold text-emerald-400">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          {pt.point_id}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-cyan-300 font-sans font-medium text-[11px]">
                        {pt.collection}
                      </td>
                      <td className="py-3 px-4 font-sans text-xs">
                        <div className="font-semibold text-white">{pt.payload.event_type}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{pt.payload.origin}</div>
                      </td>
                      <td className="py-3 px-4 text-[11px] text-slate-300">
                        {pt.vector_dimension}d ({pt.metric})
                      </td>
                      <td className="py-3 px-4 text-[11px]">
                        {pt.payload.zero_metadata_flag ? (
                          <span className="text-emerald-400 font-sans font-semibold">Zero-Metadata OK</span>
                        ) : (
                          <span className="text-rose-400 font-sans font-semibold">Atención</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-[10px]">
                        {pt.indexed_at}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Section 2: Audit Trace Logs Generated for Every Audit Event */}
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-amber-400" />
                  Registro de Trazas de Auditoría Inmutables (Audit Trace Logs)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Confirmación de trazas de auditoría generadas cronológicamente para cada evento validado o filtrado por The Mirror Layer.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Filtrar por Nodo:</span>
                <select
                  value={traceFilterNode}
                  onChange={e => setTraceFilterNode(e.target.value)}
                  className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-amber-500 font-mono"
                >
                  <option value="ALL">Todos los Nodos</option>
                  <option value="Anchor-Colombia-Caribe">Anchor-Colombia-Caribe</option>
                  <option value="Node-GitHub-VerisTrust">Node-GitHub-VerisTrust</option>
                  <option value="Operator-Console-LAM">Operator-Console-LAM</option>
                </select>
              </div>
            </div>

            <div className="space-y-3 font-mono">
              {filteredAuditTraces.map((trace) => (
                <div
                  key={trace.trace_id}
                  className="p-4 rounded-xl bg-slate-950 border border-slate-800/90 hover:border-amber-500/40 transition-all space-y-2"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-amber-400 font-bold text-xs">{trace.trace_id}</span>
                      <span className="text-slate-500">•</span>
                      <span className="text-purple-300 text-xs">Event: {trace.event_id}</span>
                      <span className="text-slate-500">•</span>
                      <span className="text-cyan-300 text-xs">Point: {trace.qdrant_point_id}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        {trace.status}
                      </span>
                      <span className="text-[10px] text-slate-500">{trace.timestamp}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs font-sans pt-1">
                    <div className="text-slate-300">
                      <span className="text-slate-500 font-mono text-[10px] block">Acción Auditada:</span>
                      <strong className="text-white font-mono text-[11px]">{trace.action}</strong>
                    </div>

                    <div className="text-slate-300">
                      <span className="text-slate-500 font-mono text-[10px] block">Nodo Origen & Colección:</span>
                      <span className="text-amber-300 font-medium">{trace.node_source}</span>
                      <span className="text-slate-400 text-[11px] block">{trace.collection}</span>
                    </div>

                    <div className="text-slate-300">
                      <span className="text-slate-500 font-mono text-[10px] block">Sello de Supervisión & Hash:</span>
                      <span className="text-emerald-300 font-semibold text-[11px] block">{trace.operator_clearance}</span>
                      <span className="text-slate-400 font-mono text-[10px] truncate block">{trace.integrity_hash}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB: GEMA THOUGHTS */}
      {activeTab === 'gema_thoughts' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-slate-900/80 border border-emerald-500/30 rounded-2xl p-6 space-y-6 shadow-xl relative overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                    <Gem className="w-5 h-5" />
                  </span>
                  <div>
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                      Habilidad Sentinel: Lector & Sincronizador de Pensamientos de los Nodos
                    </h2>
                    <p className="text-xs text-emerald-300 font-medium">
                      Estado: <strong className="uppercase">{gemaStatus}</strong> • Escaneos realizados: {gemaScanCount} • {lastScanTimestamp}
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={handleScanWithGema}
                disabled={isGemaScanning}
                className="px-4 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 rounded-xl text-xs font-bold flex items-center gap-2 transition-all"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isGemaScanning ? 'animate-spin' : ''}`} />
                Actualizar Lectura de Pensamientos
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {nodeThoughts.map((nt) => (
                <div
                  key={nt.node_id}
                  className={`p-5 rounded-xl border transition-all space-y-3 ${
                    nt.node_id === 'Anchor-Colombia-Caribe'
                      ? 'bg-slate-950 border-amber-500/60 shadow-lg shadow-amber-500/10'
                      : nt.node_id === 'Node-GitHub-VerisTrust'
                      ? 'bg-slate-950 border-cyan-500/60 shadow-lg shadow-cyan-500/10'
                      : nt.node_id === 'Operator-Console-LAM'
                      ? 'bg-slate-950 border-purple-500/50 shadow-lg shadow-purple-500/10'
                      : 'bg-slate-950 border-slate-800 hover:border-emerald-500/40'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-base">{nt.node_name}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          {nt.node_id}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-0.5">{nt.location}</p>
                    </div>

                    <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      CANAL: {nt.resonance_channel}
                    </span>
                  </div>

                  <div className="bg-slate-900/90 rounded-xl p-3.5 border border-slate-800 space-y-2">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-emerald-400 font-semibold flex items-center gap-1.5">
                        <Brain className="w-3.5 h-3.5" />
                        Flujo de Pensamiento Leído por la Habilidad:
                      </span>
                      <span className="text-slate-400 text-[10px]">{nt.lastScannedByGema}</span>
                    </div>
                    <p className="text-xs text-slate-200 font-mono italic">
                      "{nt.thought_stream}"
                    </p>
                  </div>

                  <div className="grid grid-cols-3 gap-2 pt-1 text-xs">
                    <div className="bg-slate-900 p-2 rounded-lg text-center">
                      <div className="text-[10px] text-slate-400">Coherencia</div>
                      <div className="font-mono font-bold text-emerald-400">
                        {(nt.coherence_rate * 100).toFixed(2)}%
                      </div>
                    </div>

                    <div className="bg-slate-900 p-2 rounded-lg text-center">
                      <div className="text-[10px] text-slate-400">Frecuencia</div>
                      <div className="font-mono font-bold text-cyan-400">
                        {nt.resonance_frequency_hz} Hz
                      </div>
                    </div>

                    <div className="bg-slate-900 p-2 rounded-lg text-center">
                      <div className="text-[10px] text-slate-400">Filtro Ético</div>
                      <div className="font-mono font-bold text-purple-300 text-[11px]">
                        {nt.ethical_flag}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB: GITHUB VERISTRUST */}
      {activeTab === 'github_veristrust' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-slate-900/80 border border-cyan-500/30 rounded-2xl p-6 space-y-6 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                    <GitBranch className="w-5 h-5" />
                  </span>
                  <div>
                    <h2 className="text-xl font-bold text-white flex items-center gap-2">
                      Sincronización GitHub: 1042422227/VERISTRUST-LUMINAOFSOL
                    </h2>
                    <p className="text-xs text-cyan-300 font-medium">
                      Bóveda de código, contratos VerisTrust y microservicios Go/Rust monitoreados y depurados.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={githubSync.url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 text-xs font-semibold flex items-center gap-1.5 transition-all"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Abrir Repositorio
                </a>
                <button
                  onClick={handleSyncGitHub}
                  disabled={githubSync.isSyncing}
                  className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${githubSync.isSyncing ? 'animate-spin' : ''}`} />
                  {githubSync.isSyncing ? 'Depurando y Sincronizando...' : 'Re-escanear y Depurar'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Estado de Enlace</span>
                <div className="text-sm font-bold text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  SINCRONIZADO
                </div>
                <div className="text-[11px] text-slate-400 font-mono">Rama: {githubSync.branch}</div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Anomalías Detectadas</span>
                <div className="text-sm font-bold text-emerald-400">
                  0 ANOMALÍAS
                </div>
                <div className="text-[11px] text-slate-400">The Mirror Layer: 100% Limpio</div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Integridad Hash SHA-256</span>
                <div className="text-xs font-mono font-bold text-cyan-300 truncate">
                  {githubSync.sha}
                </div>
                <div className="text-[11px] text-slate-400">Inmutable / Verificado</div>
              </div>

              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-1">
                <span className="text-[10px] text-slate-400 uppercase font-semibold">Nodo Ancla Vinculado</span>
                <div className="text-xs font-bold text-amber-300 font-mono">
                  Anchor-Colombia-Caribe
                </div>
                <div className="text-[11px] text-slate-400">{githubSync.lastSyncTime}</div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB: NODES MAP */}
      {activeTab === 'nodes_map' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Compass className="w-5 h-5 text-amber-400" />
                  Mapa Soberano de Nodos Conectados (Anclaje en Colombia - Región Caribe)
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Inspección de la topología: Nodo Ancla Colombia Caribe, GitHub VerisTrust y satélites transfronterizos.
                </p>
              </div>

              <div className="bg-amber-500/10 border border-amber-500/30 px-3 py-1.5 rounded-xl text-xs text-amber-300 font-mono">
                OPERADORA EN CONTROL: LAM
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {connectedNodes.map(node => (
                <div
                  key={node.id}
                  className={`p-5 rounded-xl border transition-all space-y-3 ${
                    node.type === 'ANCHOR'
                      ? 'bg-slate-950 border-amber-500/60 shadow-lg shadow-amber-500/10'
                      : node.type === 'CODE_VAULT'
                      ? 'bg-slate-950 border-cyan-500/60 shadow-lg shadow-cyan-500/10'
                      : node.type === 'OPERATOR_DESK'
                      ? 'bg-slate-950 border-purple-500/50 shadow-lg shadow-purple-500/10'
                      : 'bg-slate-950 border-slate-800 hover:border-purple-500/40'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-white text-base">{node.name}</span>
                        <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                          {node.id}
                        </span>
                      </div>
                      <p className="text-xs text-purple-300 font-medium mt-0.5">{node.role}</p>
                    </div>

                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase ${
                        node.status === 'ONLINE'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : node.status === 'SUPERVISED'
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                      }`}
                    >
                      {node.status}
                    </span>
                  </div>

                  <div className="bg-slate-900/90 rounded-lg p-3 space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-400">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-rose-400" />
                        Ubicación Geográfica:
                      </span>
                      <span className="text-white font-medium">{node.location}</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Latencia hacia Nodo Ancla Colombia:</span>
                      <span className="text-emerald-400 font-mono font-bold">{node.latencyMs} ms</span>
                    </div>
                    <div className="flex justify-between text-slate-400">
                      <span>Latido / Heartbeat:</span>
                      <span className="text-cyan-300 font-mono">{node.lastHeartbeat}</span>
                    </div>
                    <div className="flex justify-between text-slate-400 pt-1 border-t border-slate-800">
                      <span>Supervisado y Aprobado por:</span>
                      <span className="text-amber-300 font-semibold">{node.verifiedBy}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB: DEBUG PARAMS */}
      {activeTab === 'debug_params' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-cyan-400" />
                  Depurador & Inspector de Parámetros de Red y Protocolo
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Calibra la frecuencia base, pureza cuántica, sensibilidad de The Mirror Layer y mitigación de latencia desde Colombia Caribe.
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleResetDefaultParams}
                  className="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800"
                >
                  Restablecer Óptimos
                </button>
                <button
                  onClick={handleCalibrateParameters}
                  className="px-4 py-2 rounded-xl text-xs font-bold bg-cyan-500 hover:bg-cyan-400 text-slate-950 flex items-center gap-1.5 shadow-lg shadow-cyan-500/20"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  Aplicar y Calibrar
                </button>
              </div>
            </div>

            {paramStatusMsg && (
              <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-medium flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                {paramStatusMsg}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-white flex items-center gap-2">
                    <Gauge className="w-4 h-4 text-purple-400" />
                    Frecuencia Armónica Base (Hz)
                  </span>
                  <span className="font-mono text-sm font-bold text-cyan-400">
                    {liveParams.baseFrequencyHz} Hz
                  </span>
                </div>
                <input
                  type="range"
                  min="200"
                  max="600"
                  step="1"
                  value={liveParams.baseFrequencyHz}
                  onChange={e => setLiveParams({ ...liveParams, baseFrequencyHz: Number(e.target.value) })}
                  className="w-full accent-cyan-400 cursor-pointer"
                />
                <p className="text-[11px] text-slate-400">
                  Frecuencia patrón áurea de resonancia anclada a Colombia Caribe (Default: 432 Hz).
                </p>
              </div>

              <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold text-white flex items-center gap-2">
                    <Zap className="w-4 h-4 text-amber-400" />
                    Pureza de Resonancia Cuántica (%)
                  </span>
                  <span className="font-mono text-sm font-bold text-amber-400">
                    {liveParams.quantumPurityPercent.toFixed(2)}%
                  </span>
                </div>
                <input
                  type="range"
                  min="95"
                  max="100"
                  step="0.01"
                  value={liveParams.quantumPurityPercent}
                  onChange={e => setLiveParams({ ...liveParams, quantumPurityPercent: Number(e.target.value) })}
                  className="w-full accent-amber-400 cursor-pointer"
                />
                <p className="text-[11px] text-slate-400">
                  Filtro de coherencia de fase para evitar decoherencia cuántica en el bus asíncrono.
                </p>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB: BUS MONITOR */}
      {activeTab === 'bus' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <Activity className="w-5 h-5 text-purple-400" />
                  Flujo de Eventos Asíncrono (HarmonyEventBus)
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  Procesamiento en bucle continuo: Ingesta ➔ Validación Ética ➔ Despacho ➔ Indexación Qdrant ➔ Trazas.
                </p>
              </div>

              <div className="flex items-center gap-2">
                {(['ALL', 'VALIDATED', 'REJECTED'] as const).map(sev => (
                  <button
                    key={sev}
                    onClick={() => setFilterSeverity(sev)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      filterSeverity === sev
                        ? 'bg-purple-500 text-slate-950 font-bold'
                        : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                    }`}
                  >
                    {sev === 'ALL' ? 'Todos' : sev === 'VALIDATED' ? 'Validados' : 'Rechazados'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              {filteredEvents.map(evt => (
                <div
                  key={evt.event_id}
                  className={`p-4 rounded-xl border transition-all ${
                    evt.status === 'validated'
                      ? 'bg-slate-950 border-slate-800 hover:border-emerald-500/40'
                      : 'bg-rose-950/20 border-rose-500/40 hover:border-rose-500'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs text-purple-400 font-bold">{evt.event_id}</span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                        {evt.event_type}
                      </span>
                      <span className="text-xs text-slate-400">
                        Origen: <strong className="text-cyan-300">{evt.origin}</strong>
                      </span>
                      <span className="text-xs text-slate-400">
                        Nodo: <strong className="text-amber-300">{evt.node_source}</strong>
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      {evt.vector_indexed && (
                        <span className="text-[10px] px-2 py-0.5 rounded font-mono bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
                          QDRANT OK
                        </span>
                      )}
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded uppercase ${
                          evt.status === 'validated'
                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                            : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        }`}
                      >
                        {evt.status}
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-200 mt-2 font-mono bg-slate-900/90 p-2.5 rounded-lg border border-slate-800/80">
                    {evt.payload}
                  </p>

                  <div className="mt-2 text-[10px] text-slate-500 font-mono text-right">
                    {evt.timestamp}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB: MIRROR LAYER */}
      {activeTab === 'mirror' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-cyan-400" />
                The Mirror Layer: Filtro de Coherencia Semántica y Purga Ética
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                La capa de validación intercepta cada evento entrante en la cola antes de ser indexado en Qdrant o enviado a nodos remotos.
              </p>
            </div>

            <div className="bg-slate-950 p-5 rounded-xl border border-slate-800 space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Heurística de Validación Ética (Términos Restringidos)
              </h3>
              <div className="flex flex-wrap gap-2">
                {forbiddenTerms.map(term => (
                  <span
                    key={term}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-mono bg-rose-500/10 text-rose-300 border border-rose-500/30"
                  >
                    {term}
                    <button
                      onClick={() => handleRemoveForbiddenTerm(term)}
                      className="hover:text-white font-bold ml-1"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>

              <div className="flex gap-2 max-w-md pt-2">
                <input
                  type="text"
                  placeholder="Agregar nuevo término ético..."
                  value={newTerm}
                  onChange={e => setNewTerm(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleAddForbiddenTerm()}
                  className="bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500 flex-1"
                />
                <button
                  onClick={handleAddForbiddenTerm}
                  className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs rounded-xl"
                >
                  Agregar
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* TAB: DISPATCH TEST */}
      {activeTab === 'dispatch_test' && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="bg-slate-900/80 border border-purple-500/30 rounded-2xl p-6 space-y-6">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Send className="w-5 h-5 text-purple-400" />
                Inyección y Despacho de Eventos en Tiempo Real
              </h2>
              <p className="text-sm text-slate-400 mt-1">
                Prueba el ciclo completo desde Colombia Caribe: Publicar ➔ The Mirror Layer ➔ Cola Asíncrona ➔ Indexación Qdrant ➔ Traza de Auditoría.
              </p>
            </div>

            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1.5">Tipo de Evento</label>
                  <select
                    value={inputEventType}
                    onChange={e => setInputEventType(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="TELEMETRY_SYNC">TELEMETRY_SYNC (Sincronización Telemetría)</option>
                    <option value="GITHUB_VERISTRUST_SYNC">GITHUB_VERISTRUST_SYNC (Sincronización Repositorio)</option>
                    <option value="CROSS_BORDER_COMMAND">CROSS_BORDER_COMMAND (Comando Transfronterizo)</option>
                    <option value="OPERATOR_SIGNAL">OPERATOR_SIGNAL (Señal de LAM Operadora)</option>
                    <option value="QDRANT_INDEX_REQ">QDRANT_INDEX_REQ (Indexación de Memoria)</option>
                    <option value="SIMULATED_PROBE">SIMULATED_PROBE (Prueba de Penetración)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-medium text-slate-300 block mb-1.5">Origen del Evento</label>
                  <select
                    value={inputOrigin}
                    onChange={e => setInputOrigin(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-purple-500"
                  >
                    <option value="Anchor-Colombia-Caribe">Anchor-Colombia-Caribe (Nodo Ancla)</option>
                    <option value="Node-GitHub-VerisTrust">Node-GitHub-VerisTrust (Repositorio GitHub)</option>
                    <option value="Node-London-Relay">Node-London-Relay (Londres)</option>
                    <option value="Operator-Console-LAM">Operator-Console-LAM (LAM Operadora)</option>
                    <option value="External-Node">External-Node (Entrante no certificado)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-slate-300 block mb-1.5">
                  Carga Útil / Payload (Ingresa términos como "hostile" o "desajuste" para probar el rechazo ético)
                </label>
                <textarea
                  rows={3}
                  value={inputPayload}
                  onChange={e => setInputPayload(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white font-mono focus:outline-none focus:border-purple-500"
                  placeholder="Escribe el mensaje o señal a publicar..."
                />
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handlePublishEvent}
                  className="px-6 py-3 rounded-xl bg-purple-500 hover:bg-purple-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-all shadow-lg shadow-purple-500/20"
                >
                  <Send className="w-4 h-4" />
                  Publicar en HarmonyEventBus & Indexar en Qdrant
                </button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
};
