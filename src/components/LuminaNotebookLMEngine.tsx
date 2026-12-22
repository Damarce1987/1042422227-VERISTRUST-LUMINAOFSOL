import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  ExternalLink,
  Sparkles,
  CheckCircle2,
  Circle,
  Clock,
  ArrowRight,
  Play,
  Pause,
  Volume2,
  Headphones,
  FileText,
  Search,
  Plus,
  Trash2,
  Edit3,
  Share2,
  Download,
  Copy,
  Bookmark,
  Tag,
  Layers,
  RefreshCw,
  Cpu,
  ShieldCheck,
  Database,
  Sliders,
  MessageSquare,
  AlertCircle,
  Info,
  Radio,
  Globe,
  Terminal,
  ChevronRight,
  ChevronDown,
  Check,
  FileCode,
  Zap,
  Flame,
  Key,
  FolderOpen
} from 'lucide-react';

export interface StepMilestone {
  id: string;
  phaseId: number;
  title: string;
  description: string;
  category: 'ARQUITECTURA' | 'ORACULOS_RWA' | 'PRIVACIDAD_ETICA' | 'RAG_ANTIALUCINACION' | '2030_DEPLOY';
  deliverables: string[];
  status: 'COMPLETADO' | 'EN_PROGRESO' | 'PENDIENTE';
  priority: 'CRITICA' | 'ALTA' | 'ESTRATEGICA';
  estimatedEffort: string;
  completedAt?: string;
  notes?: string;
}

export interface NotebookNote {
  id: string;
  title: string;
  content: string;
  tags: string[];
  sourceReference?: string;
  category: 'INVESTIGACION' | 'ARQUITECTURA' | 'HITOS_PASO_A_PASO' | 'SINTESIS_COGNITIVA';
  createdAt: string;
  updatedAt: string;
  isPinned?: boolean;
}

export interface SourceDocument {
  id: string;
  title: string;
  type: 'PDF' | 'PAPER_CIENTIFICO' | 'CONTRATO_SMART' | 'TRANSCRIPCION_AUDIO' | 'ESPECIFICACION_W3C';
  size: string;
  chunksCount: number;
  sha256Hash: string;
  ipfsCid: string;
  summary: string;
  status: 'INDEXADO_LISTO' | 'PROCESANDO' | 'SINCRONIZADO';
  addedDate: string;
}

export interface AudioDialogueSegment {
  speaker: 'Anfitrión 1 (Dr. Alex Quantum)' | 'Anfitrión 2 (Ing. Elena Morales)';
  text: string;
  timestamp: string;
  topic: string;
}

export const LuminaNotebookLMEngine: React.FC = () => {
  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<
    'paso_a_paso' | 'notebook_studio' | 'fuentes_documentos' | 'audio_overview' | 'google_link'
  >('paso_a_paso');

  // Notebook URL info
  const notebookUrl = 'https://notebook.google.com/notebook/08098a65-7e32-42c6-afa1-fc9829c16d4a/preview';
  const notebookId = '08098a65-7e32-42c6-afa1-fc9829c16d4a';

  // Step-by-Step State
  const [milestones, setMilestones] = useState<StepMilestone[]>([]);
  const [filterCategory, setFilterCategory] = useState<string>('ALL');
  const [filterPhase, setFilterPhase] = useState<number | 'ALL'>('ALL');
  const [searchStep, setSearchStep] = useState('');
  const [expandedStepId, setExpandedStepId] = useState<string | null>('STEP-01');

  // Notes State
  const [notes, setNotes] = useState<NotebookNote[]>([]);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');
  const [newNoteTags, setNewNoteTags] = useState('');
  const [searchNote, setSearchNote] = useState('');

  // Sources State
  const [sources, setSources] = useState<SourceDocument[]>([]);
  const [selectedSource, setSelectedSource] = useState<SourceDocument | null>(null);

  // Audio Player State
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioPlaybackProgress, setAudioPlaybackProgress] = useState(24); // 0 - 100%
  const [activeSegmentIndex, setActiveSegmentIndex] = useState(0);

  // Toast
  const [toast, setToast] = useState<{ text: string; type: 'success' | 'info' | 'warn' } | null>(null);

  const notify = (text: string, type: 'success' | 'info' | 'warn' = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Initial Seed
  useEffect(() => {
    // 1. Milestones Seed
    const initialMilestones: StepMilestone[] = [
      {
        id: 'STEP-01',
        phaseId: 1,
        title: 'Mapeo de Ontología Cuántica & Protocolo DID (W3C)',
        description:
          'Definir los tensores de mapeo entre V-Qubits industriales y arquitecturas estándar. Configurar la capa de identidad descentralizada sin almacenamiento de estado personal (Privacidad Ética Mirroring).',
        category: 'ARQUITECTURA',
        deliverables: [
          'Esquema JSON-LD de credenciales DID para nodos de computación híbrida',
          'Aislamiento estricto de intenciones del usuario en memoria efímera',
          'Pruebas unitarias de descarte de sesión en backend Actix-web / Rust'
        ],
        status: 'COMPLETADO',
        priority: 'CRITICA',
        estimatedEffort: '2 Semanas',
        completedAt: '2026-08-15'
      },
      {
        id: 'STEP-02',
        phaseId: 1,
        title: 'Despliegue de Sidechain Privada & Registro Inmutable LGRL',
        description:
          'Implementación de la cadena lateral de alto rendimiento para el registro de hitos de yacimientos minerales y balances de reserva soberanos.',
        category: 'ORACULOS_RWA',
        deliverables: [
          'Consenso PBFT con umbral de 4 de 7 firmas soberanas',
          'Módulo de sincronización con árbol de Merkle Veritrust Root',
          'Auditoría de seguridad OpenZeppelin Defender en L2'
        ],
        status: 'COMPLETADO',
        priority: 'CRITICA',
        estimatedEffort: '3 Semanas',
        completedAt: '2026-08-28'
      },
      {
        id: 'STEP-03',
        phaseId: 2,
        title: 'Integración del Motor de IA Predictiva con Oráculos Chainlink',
        description:
          'Conectar los modelos de inferencia de telemetría espectral (Sentinel-2, SAR, Landsat 9) con oráculos Proof-of-Reserve verificables en tiempo real.',
        category: 'ORACULOS_RWA',
        deliverables: [
          'Heartbeat automatizado cada 600 segundos con atestación criptográfica',
          'Contrato inteligente ERC-3643 para Litio, Cobre y Tierras Raras',
          'Almacenamiento descentralizado de certificados y escrituras notariales en IPFS CID'
        ],
        status: 'COMPLETADO',
        priority: 'CRITICA',
        estimatedEffort: '2 Semanas',
        completedAt: '2026-08-31'
      },
      {
        id: 'STEP-04',
        phaseId: 2,
        title: 'Implementación de Circuit Breakers en Smart Contracts L1/L2',
        description:
          'Mecanismos de parada de emergencia y mitigación automática ante desvíos de precios, retrasos oraculares o anomalías de liquidez.',
        category: 'ARQUITECTURA',
        deliverables: [
          'Función pauseEmergency() con control multi-firma DID',
          'Límites de tolerancia de deslizamiento en oráculos (Slippage guard ±2.5%)',
          'Simulación de ataque Sybil repelida con éxito en testnet'
        ],
        status: 'COMPLETADO',
        priority: 'ALTA',
        estimatedEffort: '1.5 Semanas',
        completedAt: '2026-09-02'
      },
      {
        id: 'STEP-05',
        phaseId: 3,
        title: 'Motor BioLLM Antialucinaciones & RAG de Verdad Garantizada',
        description:
          'Control estricto de temperatura determinista (0.1), trazabilidad de citas con [Source: ID], validación cruzada de tripletes y embeddings con ChromaDB.',
        category: 'RAG_ANTIALUCINACION',
        deliverables: [
          'Pipeline de fragmentación semántica con jerarquía Markdown y metadatos DOI',
          'CoT desacoplado del mensaje visible al usuario (Mirroring ético)',
          'Algoritmo de rechazo determinista ante consultas fuera de contexto verificado'
        ],
        status: 'COMPLETADO',
        priority: 'CRITICA',
        estimatedEffort: '2 Semanas',
        completedAt: '2026-09-03'
      },
      {
        id: 'STEP-06',
        phaseId: 3,
        title: 'Sincronización de Libreta Cognitiva & NotebookLM Hub',
        description:
          'Centralización del conocimiento del proyecto en la libreta operativa interactiva, enlazando notas, fuentes estructuradas y el generador de Audio Overview sintético.',
        category: 'PRIVACIDAD_ETICA',
        deliverables: [
          'Enlace canónico con la libreta de investigación 08098a65-7e32-42c6-afa1-fc9829c16d4a',
          'Sistema interactivo de checklists para avance sistemático de hitos',
          'Exportación de informes ejecutivos en formato Markdown / JSON'
        ],
        status: 'EN_PROGRESO',
        priority: 'CRITICA',
        estimatedEffort: '1 Semana'
      },
      {
        id: 'STEP-07',
        phaseId: 4,
        title: 'Auditoría Inmutable de Entidades & Erradicación de Fraude',
        description:
          'Verificación de licencias mineras estatales oficiales, validación cruzada de registros mercantiles y atestaciones ZKP sin revelar datos comerciales sensibles.',
        category: 'PRIVACIDAD_ETICA',
        deliverables: [
          'Integración con registros mineros de Chile (SERNAGEOMIN) y Colombia (ANM)',
          'Puntaje de reputación algorítmica on-chain (Score > 98%)',
          'Sello criptográfico Zero-Scam Trustmark'
        ],
        status: 'EN_PROGRESO',
        priority: 'ALTA',
        estimatedEffort: '2 Semanas'
      },
      {
        id: 'STEP-08',
        phaseId: 4,
        title: 'Despliegue Multi-Región en Kubernetes & Hardened Nodes',
        description:
          'Arquitectura resiliente en AWS con nodos distribuidos en 3 regiones geográficas y aceleración por hardware seguro (TPM 2.0 / Enclaves SGX).',
        category: '2030_DEPLOY',
        deliverables: [
          'Clusters de EKS con auto-escalado horizontal basado en carga cuántica',
          'Redundancia geográfica con latencia intra-nodo inferior a 45ms',
          'Túneles mTLS con criptografía post-cuántica Kyber-768'
        ],
        status: 'PENDIENTE',
        priority: 'ESTRATEGICA',
        estimatedEffort: '3 Semanas'
      },
      {
        id: 'STEP-09',
        phaseId: 5,
        title: 'Auditoría Externa de Seguridad Integral & Stress Test Post-RSA',
        description:
          'Evaluación formal de código de contratos inteligentes por firmas independientes y simulación de ataques cuánticos contra algoritmos clásicos.',
        category: '2030_DEPLOY',
        deliverables: [
          'Reporte de verificación formal con cero vulnerabilidades críticas',
          'Pruebas de resistencia ante derivación cuántica de claves Shor',
          'Certificación de conformidad regulatoria Suiza / FATF Travel Rule'
        ],
        status: 'PENDIENTE',
        priority: 'CRITICA',
        estimatedEffort: '4 Semanas'
      },
      {
        id: 'STEP-10',
        phaseId: 5,
        title: 'Activación del Mercado Global de Activos Estratégicos 2030',
        description:
          'Apertura del pool de liquidez descentralizada para activos tokenizados con liquidación atómica en stablecoins reguladas y custodia física auditada.',
        category: 'ORACULOS_RWA',
        deliverables: [
          'Conexión con pasarelas bancarias internacionales y DIAN fiscal',
          'Bóvedas aduaneras conectadas con sensores IoT de peso y pureza',
          'Hito histórico de maduración del Proyecto LuminaOfSol'
        ],
        status: 'PENDIENTE',
        priority: 'ESTRATEGICA',
        estimatedEffort: '3 Semanas'
      }
    ];

    // 2. Initial Notes Seed
    const initialNotes: NotebookNote[] = [
      {
        id: 'NOTE-01',
        title: 'Directriz de Privacidad: Espejo de Datos (Mirroring)',
        content: `### Principio Rector del Proyecto Lumina
El usuario debe actuar exclusivamente como un **espejo de datos** sin persistencia de estado personal ni almacenamiento de intenciones en bases de datos relacionales.

#### Puntos Clave:
1. Las consultas del usuario se procesan en tensores en memoria volátil.
2. Al finalizar la interacción, los buffers se sobreescriben con ceros criptográficos.
3. Se utilizan **Zero-Knowledge Proofs (ZKP)** para validar autorizaciones sin transferir identidades personales.
4. Cumplimiento absoluto con la soberanía digital hacia el horizonte 2030.`,
        tags: ['Privacidad', 'Mirroring', 'ZKP', 'Etica'],
        category: 'ARQUITECTURA',
        createdAt: '2026-08-20 14:30',
        updatedAt: '2026-09-02 11:15',
        isPinned: true
      },
      {
        id: 'NOTE-02',
        title: 'LuminaOfSol: Arquitectura de Predictibilidad Mineral',
        content: `### Protocolo Industrial LuminaOfSol
Puente entre la exploración satelital de alta resolución y los mercados de capitales descentralizados:

- **IA Geoespacial:** Redes convolucionales 3D analizan anomalías espectrales en longitudes de onda SWIR/TIR de Sentinel-2.
- **RWA Tokenizados:** Respaldados 1:1 en bóvedas de zona franca (Antofagasta, Callao, Georgetown).
- **Proof-of-Reserve:** Oráculos de Chainlink transmiten lecturas auditadas con tolerancia a fallas bizantinas.
- **Circuit Breakers:** Detienen el trading automático si la desviación excede los límites programados.`,
        tags: ['LuminaOfSol', 'Minerales', 'Chainlink', 'RWA'],
        category: 'INVESTIGACION',
        createdAt: '2026-08-29 09:40',
        updatedAt: '2026-09-01 16:50',
        isPinned: true
      },
      {
        id: 'NOTE-03',
        title: 'BioLLM: Protocolo de Rechazo Determinista',
        content: `### Mitigación de Alucinaciones en IA
Cuando una pregunta médica, geológica o jurídica no tiene sustento directo en los fragmentos recuperados del contexto:

- **Acción Obligatoria:** El modelo debe emitir la respuesta canónica:
  *"No dispongo de evidencia documental suficiente en las fuentes indexadas para responder esta consulta con certeza factual garantizada."*
- **Cero Especulación:** Se prohíbe inferir datos numéricos no presentes en los chunks.
- **Validación:** Comprobación del hash SHA-256 de cada fuente citada mediante \`[Source: CHUNK-ID]\`.`,
        tags: ['BioLLM', 'AntiAlucinacion', 'RAG', 'Citas'],
        category: 'SINTESIS_COGNITIVA',
        createdAt: '2026-09-03 08:20',
        updatedAt: '2026-09-03 10:10',
        isPinned: false
      }
    ];

    // 3. Initial Sources Seed
    const initialSources: SourceDocument[] = [
      {
        id: 'SRC-01',
        title: 'Lumina-Quantum Nexus: Architectural Specification v2.4',
        type: 'PAPER_CIENTIFICO',
        size: '4.8 MB (PDF)',
        chunksCount: 148,
        sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        ipfsCid: 'bafybeigdyrzt5sfp7udm7hu76uh7y26nf3efuylqabf3oclgtqy55fbzdi',
        summary: 'Especificación técnica completa del desacoplamiento entre V-Qubits, tensores de inferencia y la capa de privacidad ética.',
        status: 'INDEXADO_LISTO',
        addedDate: '2026-08-10'
      },
      {
        id: 'SRC-02',
        title: 'Chainlink Proof-of-Reserve & Circuit Breaker Smart Contracts',
        type: 'CONTRATO_SMART',
        size: '1.2 MB (Solidity)',
        chunksCount: 64,
        sha256Hash: 'a89c0d1e2f9fa1c4e7b8a2c3d4e5f60718293a4b5c6d7e8f901a2b3c4d5e6f7a',
        ipfsCid: 'bafybeihdwdcefgh4dqj3pf7udm7hu76uh7y26nf3efuylqabf3oclgtqy55',
        summary: 'Implementación formal de oráculos de reservas físicas en tiempo real con disparadores de seguridad y multi-firma W3C DID.',
        status: 'INDEXADO_LISTO',
        addedDate: '2026-08-25'
      },
      {
        id: 'SRC-03',
        title: 'BioLLM Hybrid RAG Framework: Truth-Grounding Protocol',
        type: 'PAPER_CIENTIFICO',
        size: '3.1 MB (PDF)',
        chunksCount: 92,
        sha256Hash: '7a8b9c0d1e2f9fa1c4e7b8a2c3d4e5f60718293a4b5c6d7e8f901a2b3c4d5e6f',
        ipfsCid: 'bafybeicb7q3y26nf3efuylqabf3oclgtqy55fbzdidyz5sfp7udm7hu76uh',
        summary: 'Metodología matemática para eliminación de alucinaciones en modelos de lenguaje aplicados a industrias críticas.',
        status: 'INDEXADO_LISTO',
        addedDate: '2026-09-02'
      }
    ];

    setMilestones(initialMilestones);
    setNotes(initialNotes);
    setActiveNoteId(initialNotes[0].id);
    setSources(initialSources);
    setSelectedSource(initialSources[0]);
  }, []);

  // Audio Podcast Script Mock
  const audioSegments: AudioDialogueSegment[] = [
    {
      speaker: 'Anfitrión 1 (Dr. Alex Quantum)',
      text: '¡Bienvenidos al resumen ejecutivo de la Libreta Cognitiva Lumina! Hoy analizamos cómo el protocolo LuminaOfSol está transformando la exploración de minerales estratégicos hacia el 2030.',
      timestamp: '00:00 - 00:25',
      topic: 'Introducción & Visión General'
    },
    {
      speaker: 'Anfitrión 2 (Ing. Elena Morales)',
      text: 'Exacto, Alex. Lo fascinante aquí no es solo la detección por IA de yacimientos de Litio o Tierras Raras, sino cómo se conectan directamente con oráculos de Chainlink y contratos con Circuit Breakers automáticos.',
      timestamp: '00:25 - 00:54',
      topic: 'Oráculos & Tokens RWA'
    },
    {
      speaker: 'Anfitrión 1 (Dr. Alex Quantum)',
      text: 'Y un pilar no negociable que resalta en todas las notas de investigación es la Privacidad Ética: el usuario como espejo de datos, sin persistencia de intenciones personales.',
      timestamp: '00:54 - 01:25',
      topic: 'Privacidad Ética & ZKP'
    },
    {
      speaker: 'Anfitrión 2 (Ing. Elena Morales)',
      text: 'Totalmente. Con el marco BioLLM y la temperatura anclada a 0.1, cada afirmación está respaldada por una cita verificable con hash SHA-256. Estamos listos para avanzar paso a paso.',
      timestamp: '01:25 - 02:00',
      topic: 'Conclusión & Siguientes Pasos'
    }
  ];

  // Calculated Progress Stats
  const stats = useMemo(() => {
    const total = milestones.length;
    const completed = milestones.filter(m => m.status === 'COMPLETADO').length;
    const inProgress = milestones.filter(m => m.status === 'EN_PROGRESO').length;
    const pending = milestones.filter(m => m.status === 'PENDIENTE').length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, inProgress, pending, percentage };
  }, [milestones]);

  // Filtered Milestones
  const filteredMilestones = useMemo(() => {
    return milestones.filter(m => {
      const matchCat = filterCategory === 'ALL' || m.category === filterCategory;
      const matchPhase = filterPhase === 'ALL' || m.phaseId === filterPhase;
      const matchSearch =
        m.title.toLowerCase().includes(searchStep.toLowerCase()) ||
        m.description.toLowerCase().includes(searchStep.toLowerCase()) ||
        m.deliverables.some(d => d.toLowerCase().includes(searchStep.toLowerCase()));
      return matchCat && matchPhase && matchSearch;
    });
  }, [milestones, filterCategory, filterPhase, searchStep]);

  // Toggle milestone status
  const handleToggleMilestoneStatus = (id: string) => {
    setMilestones(prev =>
      prev.map(m => {
        if (m.id === id) {
          const nextStatus: StepMilestone['status'] =
            m.status === 'COMPLETADO'
              ? 'EN_PROGRESO'
              : m.status === 'EN_PROGRESO'
              ? 'PENDIENTE'
              : 'COMPLETADO';
          notify(
            `Hito ${m.id} actualizado a: ${nextStatus}`,
            nextStatus === 'COMPLETADO' ? 'success' : 'info'
          );
          return {
            ...m,
            status: nextStatus,
            completedAt: nextStatus === 'COMPLETADO' ? new Date().toISOString().split('T')[0] : undefined
          };
        }
        return m;
      })
    );
  };

  // Create Note
  const handleCreateNote = () => {
    if (!newNoteTitle.trim()) {
      notify('Por favor ingresa un título para la nota', 'warn');
      return;
    }
    const tagsArray = newNoteTags
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    const newNote: NotebookNote = {
      id: `NOTE-${String(notes.length + 1).padStart(2, '0')}`,
      title: newNoteTitle,
      content: newNoteContent || 'Redacta aquí los hallazgos y directrices del paso a paso...',
      tags: tagsArray.length > 0 ? tagsArray : ['Lumina', 'Avance'],
      category: 'HITOS_PASO_A_PASO',
      createdAt: new Date().toLocaleString(),
      updatedAt: new Date().toLocaleString()
    };

    setNotes([newNote, ...notes]);
    setActiveNoteId(newNote.id);
    setIsEditingNote(false);
    setNewNoteTitle('');
    setNewNoteContent('');
    setNewNoteTags('');
    notify(`Nota "${newNote.title}" creada en la libreta`, 'success');
  };

  // Delete Note
  const handleDeleteNote = (id: string) => {
    setNotes(prev => prev.filter(n => n.id !== id));
    if (activeNoteId === id) {
      setActiveNoteId(notes.length > 1 ? notes.find(n => n.id !== id)!.id : null);
    }
    notify('Nota eliminada de la libreta', 'info');
  };

  // Export Notes
  const handleExportNotebook = () => {
    const data = {
      notebookMetadata: {
        notebookId,
        sourceUrl: notebookUrl,
        exportedAt: new Date().toISOString(),
        overallProgress: `${stats.percentage}%`,
        totalMilestones: stats.total,
        completedMilestones: stats.completed
      },
      milestones,
      notes,
      sources
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Lumina_NotebookLM_Export_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    notify('Libreta exportada exitosamente como archivo JSON', 'success');
  };

  const activeNote = notes.find(n => n.id === activeNoteId);

  return (
    <div className="space-y-8 font-sans text-gray-100 max-w-7xl mx-auto pb-16" id="lumina-notebooklm-suite">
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
                : toast.type === 'warn'
                ? 'bg-amber-950/90 border-amber-500/40 text-amber-300 shadow-amber-500/10'
                : 'bg-cyan-950/90 border-cyan-500/40 text-cyan-300 shadow-cyan-500/10'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : toast.type === 'warn' ? (
              <AlertCircle className="w-4 h-4 text-amber-400" />
            ) : (
              <Sparkles className="w-4 h-4 text-cyan-400" />
            )}
            <span>{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#10141e] via-[#141926] to-[#0c1018] border border-cyan-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/[0.06] blur-3xl rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-purple-600/[0.05] blur-3xl rounded-full pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 uppercase tracking-widest flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-cyan-400" /> Google NotebookLM Cognitive Hub
              </span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Libreta Mejorada & Actualizada
              </span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono text-purple-400 bg-purple-500/10 border border-purple-500/20 flex items-center gap-1">
                <Headphones className="w-3 h-3" /> Audio Studio 2.0
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
              Libreta de Investigación & Hoja de Ruta Paso a Paso para Avanzar
            </h1>
            <p className="text-xs sm:text-sm text-gray-400 max-w-3xl leading-relaxed">
              Plataforma cognitiva integrada basada en la libreta oficial de Google NotebookLM (<code className="text-cyan-300 font-mono text-[11px]">{notebookId}</code>). Organiza tus hitos, fuentes documentales, notas de investigación y síntesis de audio para la maduración del Proyecto Lumina-Quantum Nexus y LuminaOfSol hacia el horizonte 2030.
            </p>
          </div>

          {/* Quick Action & Link */}
          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2.5">
            <a
              href={notebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2.5 bg-gradient-to-r from-cyan-500 via-blue-500 to-cyan-600 hover:from-cyan-400 hover:to-blue-400 text-black font-extrabold rounded-xl text-xs font-mono transition-all flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/10"
            >
              <span>Abrir en Google NotebookLM</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            <button
              onClick={handleExportNotebook}
              className="px-4 py-2.5 bg-black/40 hover:bg-black/60 border border-white/10 text-gray-300 hover:text-white rounded-xl text-xs font-mono font-medium flex items-center justify-center gap-2 transition-all"
            >
              <Download className="w-3.5 h-3.5 text-cyan-400" />
              <span>Exportar Libreta (JSON)</span>
            </button>
          </div>
        </div>

        {/* Progress Bar Header */}
        <div className="mt-6 pt-6 border-t border-white/5 grid grid-cols-1 sm:grid-cols-4 gap-4 items-center">
          <div className="sm:col-span-2 space-y-1.5">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-gray-400 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-400" /> Avance Global del Paso a Paso
              </span>
              <strong className="text-cyan-300 font-bold">{stats.percentage}% Completado</strong>
            </div>
            <div className="h-2 w-full bg-black/50 rounded-full overflow-hidden border border-white/5">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 via-emerald-500 to-purple-500 transition-all duration-500 rounded-full"
                style={{ width: `${stats.percentage}%` }}
              />
            </div>
          </div>

          <div className="bg-black/30 border border-white/5 rounded-xl p-2.5 flex items-center justify-between text-xs font-mono">
            <span className="text-gray-400">Hitos Listos:</span>
            <span className="text-emerald-400 font-bold">{stats.completed} / {stats.total}</span>
          </div>

          <div className="bg-black/30 border border-white/5 rounded-xl p-2.5 flex items-center justify-between text-xs font-mono">
            <span className="text-gray-400">En Ejecución:</span>
            <span className="text-amber-300 font-bold">{stats.inProgress} activos</span>
          </div>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-white/5 custom-scrollbar">
        {[
          { id: 'paso_a_paso', label: '1. Plan de Acción Paso a Paso', icon: CheckCircle2, badge: `${stats.completed}/${stats.total}` },
          { id: 'notebook_studio', label: '2. Cuaderno de Notas & Síntesis', icon: Edit3, badge: `${notes.length} Notas` },
          { id: 'fuentes_documentos', label: '3. Biblioteca de Fuentes & Citas', icon: FileText, badge: `${sources.length} Fuentes` },
          { id: 'audio_overview', label: '4. Audio Overview (Podcast IA)', icon: Headphones, badge: 'Studio 2.0' },
          { id: 'google_link', label: '5. Enlace Directo & Sincronización', icon: ExternalLink, badge: 'Preview' },
        ].map(tab => {
          const Icon = tab.icon;
          const isCurrent = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl text-xs font-mono font-bold whitespace-nowrap transition-all flex items-center gap-2 ${
                isCurrent
                  ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/40 shadow-lg shadow-cyan-500/5'
                  : 'bg-[#151619] hover:bg-[#1C1D22] text-gray-400 border border-[#2A2B2F] hover:text-gray-200'
              }`}
              id={`tab-notebook-${tab.id}`}
            >
              <Icon className={`w-3.5 h-3.5 ${isCurrent ? 'text-cyan-400' : 'text-gray-500'}`} />
              {tab.label}
              {tab.badge && (
                <span className="px-1.5 py-0.5 rounded bg-black/40 text-[9px] text-cyan-300 border border-cyan-500/20">
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: STEP-BY-STEP ACTION ROADMAP ("PASO A PASO PARA AVANZAR") */}
      {/* ========================================================================= */}
      {activeTab === 'paso_a_paso' && (
        <div className="space-y-6">
          {/* Filters & Controls */}
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 flex-wrap">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchStep}
                  onChange={e => setSearchStep(e.target.value)}
                  placeholder="Buscar hito, entregable o palabra clave..."
                  className="w-full bg-[#101114] border border-[#2A2B2F] rounded-xl pl-10 pr-4 py-2.5 text-xs font-mono text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50"
                />
              </div>

              {/* Phase Filter */}
              <div className="flex items-center gap-1.5">
                {[
                  { id: 'ALL', label: 'Todas las Fases' },
                  { id: 1, label: 'Fase 1: Fundamentos' },
                  { id: 2, label: 'Fase 2: Oráculos & L2' },
                  { id: 3, label: 'Fase 3: RAG & Libreta' },
                  { id: 4, label: 'Fase 4: Auditoría & K8s' },
                  { id: 5, label: 'Fase 5: Maduración 2030' },
                ].map(p => (
                  <button
                    key={String(p.id)}
                    onClick={() => setFilterPhase(p.id as any)}
                    className={`px-3 py-1.5 rounded-lg text-[11px] font-mono whitespace-nowrap transition-all ${
                      filterPhase === p.id
                        ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                        : 'bg-black/30 text-gray-400 hover:text-gray-200 border border-white/5'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => {
                  const pendingCount = milestones.filter(m => m.status !== 'COMPLETADO').length;
                  notify(`Quedan ${pendingCount} hitos para completar el despliegue 2030`, 'info');
                }}
                className="px-3 py-2 bg-black/40 border border-white/5 hover:border-white/20 rounded-xl text-xs font-mono text-gray-300 flex items-center gap-1.5 transition-all"
              >
                <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                <span>Auditoría de Estado</span>
              </button>
            </div>
          </div>

          {/* Stepper Timeline List */}
          <div className="space-y-4">
            {filteredMilestones.map((step, idx) => {
              const isExpanded = expandedStepId === step.id;
              const isDone = step.status === 'COMPLETADO';
              const isInProgress = step.status === 'EN_PROGRESO';

              return (
                <div
                  key={step.id}
                  className={`rounded-2xl border transition-all ${
                    isDone
                      ? 'bg-gradient-to-r from-emerald-950/15 via-[#151619] to-black/40 border-emerald-500/30'
                      : isInProgress
                      ? 'bg-gradient-to-r from-cyan-950/20 via-[#151619] to-black/40 border-cyan-500/50 shadow-lg shadow-cyan-500/5'
                      : 'bg-[#151619] border-[#2A2B2F] opacity-80'
                  }`}
                >
                  <div className="p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-start sm:items-center gap-3.5">
                      <button
                        onClick={() => handleToggleMilestoneStatus(step.id)}
                        title="Click para cambiar estado"
                        className={`w-7 h-7 rounded-lg border flex items-center justify-center transition-all ${
                          isDone
                            ? 'bg-emerald-500 text-black border-emerald-400 shadow-md shadow-emerald-500/20'
                            : isInProgress
                            ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300 animate-pulse'
                            : 'bg-black/40 border-gray-600 text-gray-500 hover:border-gray-400'
                        }`}
                      >
                        {isDone ? (
                          <Check className="w-4 h-4 stroke-[3]" />
                        ) : isInProgress ? (
                          <Clock className="w-3.5 h-3.5" />
                        ) : (
                          <Circle className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="px-2 py-0.5 rounded bg-black/40 text-cyan-300 text-[10px] font-mono border border-cyan-500/20 font-bold">
                            Fase {step.phaseId} · {step.id}
                          </span>
                          <span className="text-[10px] font-mono text-gray-400 bg-white/5 px-2 py-0.5 rounded border border-white/5">
                            {step.category}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border ${
                              step.priority === 'CRITICA'
                                ? 'bg-red-500/10 text-red-300 border-red-500/20'
                                : 'bg-amber-500/10 text-amber-300 border-amber-500/20'
                            }`}
                          >
                            {step.priority}
                          </span>
                        </div>

                        <h3 className="text-sm font-bold text-white flex items-center gap-2">
                          {step.title}
                        </h3>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 self-end sm:self-center">
                      <div className="text-right text-[11px] font-mono">
                        <span
                          className={`font-bold ${
                            isDone
                              ? 'text-emerald-400'
                              : isInProgress
                              ? 'text-cyan-300'
                              : 'text-gray-500'
                          }`}
                        >
                          {step.status}
                        </span>
                        {step.completedAt && (
                          <div className="text-[10px] text-gray-500">Listo: {step.completedAt}</div>
                        )}
                      </div>

                      <button
                        onClick={() => setExpandedStepId(isExpanded ? null : step.id)}
                        className="p-2 bg-black/30 hover:bg-black/50 border border-white/5 rounded-xl text-gray-400 hover:text-white transition-all"
                      >
                        {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Expanded Deliverables & Details */}
                  {isExpanded && (
                    <div className="px-5 pb-5 pt-2 border-t border-white/5 space-y-4 text-xs font-mono">
                      <p className="text-gray-300 leading-relaxed">{step.description}</p>

                      <div className="space-y-2">
                        <span className="text-[10px] text-gray-400 uppercase tracking-wider flex items-center gap-1.5 font-bold">
                          <Layers className="w-3.5 h-3.5 text-cyan-400" /> Entregables Críticos Verificados:
                        </span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {step.deliverables.map((item, dIdx) => (
                            <div
                              key={dIdx}
                              className="p-2.5 bg-black/40 border border-white/5 rounded-xl flex items-start gap-2 text-[11px] text-gray-300"
                            >
                              <CheckCircle2 className={`w-3.5 h-3.5 mt-0.5 shrink-0 ${isDone ? 'text-emerald-400' : 'text-cyan-400'}`} />
                              <span>{item}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 text-[10px] text-gray-500 border-t border-white/5">
                        <span>Esfuerzo Estimado: <strong className="text-gray-300">{step.estimatedEffort}</strong></span>
                        <button
                          onClick={() => handleToggleMilestoneStatus(step.id)}
                          className="px-3 py-1 bg-white/5 hover:bg-white/10 text-cyan-300 rounded-lg border border-white/10 transition-all"
                        >
                          {isDone ? 'Marcar como En Progreso' : 'Marcar como Completado'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: NOTEBOOK STUDIO & SYNTHESIS NOTES */}
      {/* ========================================================================= */}
      {activeTab === 'notebook_studio' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Notes Sidebar */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-bold text-white uppercase flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-cyan-400" /> Apuntes de la Libreta ({notes.length})
              </h3>

              <button
                onClick={() => setIsEditingNote(true)}
                className="px-2.5 py-1.5 bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 border border-cyan-500/30 rounded-xl text-xs font-mono font-bold flex items-center gap-1 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Nueva Nota</span>
              </button>
            </div>

            <div className="space-y-2">
              {notes.map(note => {
                const isCurrent = activeNoteId === note.id;
                return (
                  <div
                    key={note.id}
                    onClick={() => {
                      setActiveNoteId(note.id);
                      setIsEditingNote(false);
                    }}
                    className={`p-4 rounded-xl border transition-all cursor-pointer space-y-2 ${
                      isCurrent
                        ? 'bg-gradient-to-r from-cyan-950/30 to-black/50 border-cyan-500/60 shadow-lg shadow-cyan-500/5'
                        : 'bg-[#151619] hover:bg-[#181a1e] border-[#2A2B2F] text-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                        {note.id}
                      </span>
                      {note.isPinned && (
                        <Bookmark className="w-3.5 h-3.5 text-amber-400 fill-amber-400/20" />
                      )}
                    </div>

                    <h4 className="text-xs font-bold text-white line-clamp-1">{note.title}</h4>

                    <p className="text-[11px] text-gray-400 line-clamp-2 leading-relaxed">
                      {note.content.replace(/#/g, '')}
                    </p>

                    <div className="flex items-center justify-between pt-1 border-t border-white/5 text-[9px] font-mono text-gray-500">
                      <span>{note.updatedAt}</span>
                      <div className="flex gap-1">
                        {note.tags.slice(0, 2).map((t, idx) => (
                          <span key={idx} className="bg-black/40 px-1.5 py-0.5 rounded text-gray-400">
                            #{t}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Note Reader or Form */}
          <div className="lg:col-span-2">
            {isEditingNote ? (
              <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-white/5">
                  <h3 className="text-xs font-mono font-bold text-white uppercase flex items-center gap-2">
                    <Plus className="w-4 h-4 text-cyan-400" /> Crear Nueva Nota en Libreta
                  </h3>
                  <button
                    onClick={() => setIsEditingNote(false)}
                    className="text-xs text-gray-400 hover:text-white"
                  >
                    Cancelar
                  </button>
                </div>

                <div className="space-y-3 font-mono text-xs">
                  <div>
                    <label className="block text-[10px] text-gray-400 uppercase mb-1">Título de la Nota</label>
                    <input
                      type="text"
                      value={newNoteTitle}
                      onChange={e => setNewNoteTitle(e.target.value)}
                      placeholder="Ej: Análisis de Resiliencia ante Ataques Sybil en L2"
                      className="w-full bg-[#101114] border border-[#2A2B2F] rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-400 uppercase mb-1">Etiquetas (separadas por comas)</label>
                    <input
                      type="text"
                      value={newNoteTags}
                      onChange={e => setNewNoteTags(e.target.value)}
                      placeholder="Lumina, Criptografia, 2030, Auditoria"
                      className="w-full bg-[#101114] border border-[#2A2B2F] rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] text-gray-400 uppercase mb-1">Contenido de la Nota (Markdown)</label>
                    <textarea
                      rows={10}
                      value={newNoteContent}
                      onChange={e => setNewNoteContent(e.target.value)}
                      placeholder="Escribe aquí los hallazgos, directrices técnicas, notas de reuniones o citas de fuentes..."
                      className="w-full bg-[#101114] border border-[#2A2B2F] rounded-xl p-4 text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50 leading-relaxed font-sans text-xs"
                    />
                  </div>

                  <div className="pt-2 flex justify-end gap-2">
                    <button
                      onClick={() => setIsEditingNote(false)}
                      className="px-4 py-2 bg-black/40 hover:bg-black/60 border border-white/10 rounded-xl text-gray-400 text-xs font-mono"
                    >
                      Cancelar
                    </button>
                    <button
                      onClick={handleCreateNote}
                      className="px-5 py-2 bg-cyan-500 hover:bg-cyan-400 text-black font-bold rounded-xl text-xs font-mono transition-all shadow-lg shadow-cyan-500/20"
                    >
                      Guardar en Libreta
                    </button>
                  </div>
                </div>
              </div>
            ) : activeNote ? (
              <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-white/5">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] font-mono text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20 font-bold">
                        {activeNote.id}
                      </span>
                      <span className="text-[10px] font-mono text-gray-400 bg-white/5 px-2 py-0.5 rounded">
                        {activeNote.category}
                      </span>
                    </div>
                    <h2 className="text-lg font-bold text-white">{activeNote.title}</h2>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(activeNote.content);
                        notify('Contenido copiado al portapapeles', 'info');
                      }}
                      className="p-2 bg-black/40 hover:bg-black/60 border border-white/5 rounded-xl text-gray-400 hover:text-white transition-all"
                      title="Copiar texto"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteNote(activeNote.id)}
                      className="p-2 bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 rounded-xl text-red-400 transition-all"
                      title="Eliminar nota"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Content Render */}
                <div className="prose prose-invert max-w-none text-xs text-gray-300 font-sans leading-relaxed whitespace-pre-line bg-black/30 p-5 rounded-xl border border-white/5">
                  {activeNote.content}
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-white/5 text-[11px] font-mono text-gray-500">
                  <div className="flex items-center gap-2">
                    <Tag className="w-3.5 h-3.5 text-cyan-400" />
                    <div className="flex gap-1.5 flex-wrap">
                      {activeNote.tags.map((t, idx) => (
                        <span key={idx} className="bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 px-2 py-0.5 rounded text-[10px]">
                          #{t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <span>Creado: {activeNote.createdAt}</span>
                </div>
              </div>
            ) : (
              <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-12 text-center text-gray-500 font-mono text-xs">
                Selecciona una nota o crea una nueva para comenzar.
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: SOURCES & CITATIONS LIBRARY */}
      {/* ========================================================================= */}
      {activeTab === 'fuentes_documentos' && (
        <div className="space-y-6">
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-white/5">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <FileText className="w-4 h-4 text-cyan-400" /> Biblioteca de Fuentes Primarias & Citas Grounded
                </h3>
                <p className="text-xs text-gray-400">
                  Documentos oficiales indexados para el anclaje determinista de la libreta, con cálculo de hashes criptográficos e identificadores IPFS.
                </p>
              </div>

              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
                100% Citas Verificadas
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {sources.map(src => (
                <div
                  key={src.id}
                  onClick={() => setSelectedSource(src)}
                  className={`p-5 rounded-xl border transition-all cursor-pointer space-y-3 ${
                    selectedSource?.id === src.id
                      ? 'bg-cyan-950/20 border-cyan-500/60 shadow-lg shadow-cyan-500/5'
                      : 'bg-black/40 hover:bg-black/60 border-white/5 text-gray-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded border border-cyan-500/20">
                      {src.id}
                    </span>
                    <span className="text-[10px] font-mono text-gray-400">{src.size}</span>
                  </div>

                  <h4 className="text-xs font-bold text-white line-clamp-2">{src.title}</h4>

                  <p className="text-[11px] text-gray-400 line-clamp-3 leading-relaxed">{src.summary}</p>

                  <div className="pt-2 border-t border-white/5 text-[10px] font-mono text-gray-500 flex justify-between">
                    <span>{src.chunksCount} Chunks</span>
                    <span className="text-emerald-400">{src.status}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Selected Source Inspection */}
            {selectedSource && (
              <div className="bg-black/50 border border-cyan-500/30 rounded-xl p-5 space-y-3 text-xs font-mono">
                <div className="flex items-center justify-between pb-2 border-b border-white/5">
                  <span className="text-cyan-300 font-bold uppercase flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" /> Trazabilidad de Integridad ({selectedSource.id})
                  </span>
                  <span className="text-gray-400 text-[10px]">Agregado: {selectedSource.addedDate}</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-500 uppercase">Hash Criptográfico SHA-256:</span>
                    <div className="text-[11px] text-emerald-400 font-mono bg-[#101114] p-2 rounded border border-white/5 truncate">
                      {selectedSource.sha256Hash}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-gray-500 uppercase">Identificador IPFS CID:</span>
                    <div className="text-[11px] text-cyan-300 font-mono bg-[#101114] p-2 rounded border border-white/5 truncate">
                      ipfs://{selectedSource.ipfsCid}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: AUDIO OVERVIEW (NOTEBOOKLM PODCAST STUDIO) */}
      {/* ========================================================================= */}
      {activeTab === 'audio_overview' && (
        <div className="space-y-6">
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-white/5">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Headphones className="w-4 h-4 text-purple-400" /> Audio Overview Sintético (Simulador NotebookLM Studio)
                </h3>
                <p className="text-xs text-gray-400">
                  Conversación explicativa profunda generada a partir de los documentos indexados de la libreta, debatiendo los hitos de Lumina y LuminaOfSol.
                </p>
              </div>

              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono text-purple-400 bg-purple-500/10 border border-purple-500/20 flex items-center gap-1.5">
                <Radio className="w-3 h-3 text-purple-400 animate-pulse" /> 2 Hosts IA Sincronizados
              </span>
            </div>

            {/* Audio Player Component */}
            <div className="p-5 bg-gradient-to-r from-purple-950/20 via-black/50 to-blue-950/20 border border-purple-500/30 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      setIsPlayingAudio(!isPlayingAudio);
                      notify(
                        isPlayingAudio ? 'Audio pausado' : 'Reproduciendo conversación de la Libreta...',
                        'info'
                      );
                    }}
                    className="w-12 h-12 rounded-xl bg-purple-500 hover:bg-purple-400 text-black flex items-center justify-center transition-all shadow-lg shadow-purple-500/20"
                  >
                    {isPlayingAudio ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
                  </button>

                  <div>
                    <h4 className="text-xs font-bold text-white">Lumina-Quantum & LuminaOfSol: Resumen Estratégico 2030</h4>
                    <span className="text-[10px] font-mono text-gray-400">Episodio 01 · 2:00 min · Análisis Profundo</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs font-mono text-purple-300">
                  <Volume2 className="w-4 h-4 text-purple-400" />
                  <span>Audio Sintético 48kHz</span>
                </div>
              </div>

              {/* Progress Slider Bar */}
              <div className="space-y-1">
                <div className="h-2 w-full bg-black/60 rounded-full overflow-hidden border border-white/5 cursor-pointer">
                  <div
                    className="h-full bg-gradient-to-r from-purple-500 to-cyan-500 rounded-full transition-all"
                    style={{ width: `${audioPlaybackProgress}%` }}
                  />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-gray-500">
                  <span>00:28</span>
                  <span>02:00</span>
                </div>
              </div>
            </div>

            {/* Synchronized Transcript Dialogue */}
            <div className="space-y-3">
              <h4 className="text-xs font-mono font-bold text-white uppercase flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-cyan-400" /> Transcripción Conversacional Sincronizada:
              </h4>

              <div className="space-y-3">
                {audioSegments.map((seg, idx) => (
                  <div
                    key={idx}
                    onClick={() => setActiveSegmentIndex(idx)}
                    className={`p-4 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                      activeSegmentIndex === idx
                        ? 'bg-purple-950/20 border-purple-500/60 shadow-lg shadow-purple-500/5'
                        : 'bg-black/30 hover:bg-black/50 border-white/5 text-gray-300'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono">
                      <span className={`font-bold ${seg.speaker.includes('Dr. Alex') ? 'text-cyan-400' : 'text-purple-400'}`}>
                        {seg.speaker}
                      </span>
                      <span className="text-gray-500">{seg.timestamp}</span>
                    </div>

                    <p className="text-xs text-gray-200 leading-relaxed font-sans">{seg.text}</p>

                    <div className="text-[9px] font-mono text-gray-500">
                      Tópico: <span className="text-gray-400">{seg.topic}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: GOOGLE NOTEBOOKLM DIRECT EMBED / LINK INFO */}
      {/* ========================================================================= */}
      {activeTab === 'google_link' && (
        <div className="space-y-6">
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-white/5">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <ExternalLink className="w-4 h-4 text-cyan-400" /> Enlace Canónico & Acceso a la Libreta de Google
                </h3>
                <p className="text-xs text-gray-400">
                  Acceso directo a la libreta privada en Google NotebookLM mediante tu sesión autenticada de Google Workspace / Gmail.
                </p>
              </div>

              <a
                href={notebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 bg-cyan-500 hover:bg-cyan-400 text-black font-extrabold rounded-xl text-xs font-mono flex items-center gap-1.5 transition-all"
              >
                <span>Abrir Libreta en Nueva Pestaña</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Info Box */}
            <div className="p-4 bg-black/40 border border-cyan-500/20 rounded-xl space-y-2 text-xs font-mono text-gray-300">
              <div className="flex items-center gap-2 text-cyan-400 font-bold">
                <Info className="w-4 h-4" />
                <span>¿Por qué Google NotebookLM requiere abrirse con tu cuenta?</span>
              </div>
              <p className="text-[11px] text-gray-400 leading-relaxed">
                Google NotebookLM protege tus notas y fuentes mediante autenticación segura de cuenta Google (OAuth/Google Identity). Los servidores y contenedores de backend no almacenan tus credenciales privadas. Al hacer clic en el botón superior, accederás con tu sesión de Google para ver las fuentes originales y generar nuevas notas interactivas.
              </p>
            </div>

            {/* Technical Metadata */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
              <div className="p-4 bg-black/30 border border-white/5 rounded-xl space-y-1">
                <span className="text-[10px] text-gray-500 uppercase">Identificador de Libreta (UUID)</span>
                <div className="text-cyan-300 font-bold break-all">{notebookId}</div>
              </div>

              <div className="p-4 bg-black/30 border border-white/5 rounded-xl space-y-1">
                <span className="text-[10px] text-gray-500 uppercase">URL de Previsualización</span>
                <div className="text-emerald-400 font-bold break-all">{notebookUrl}</div>
              </div>
            </div>

            {/* Action Recommendations */}
            <div className="space-y-2 text-xs font-mono">
              <span className="text-[10px] text-gray-400 uppercase font-bold">Instrucciones Paso a Paso para Avanzar:</span>
              <div className="space-y-1.5 text-gray-300 text-[11px]">
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 flex items-center justify-center font-bold text-[10px]">1</span>
                  <span>Abre tu libreta de Google NotebookLM con el botón superior y copia las conclusiones clave.</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 flex items-center justify-center font-bold text-[10px]">2</span>
                  <span>Pega tus notas en la pestaña <strong>2. Cuaderno de Notas</strong> para persistirlas en el ecosistema Lumina.</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-cyan-500/10 text-cyan-300 border border-cyan-500/20 flex items-center justify-center font-bold text-[10px]">3</span>
                  <span>Marca como completados los hitos en <strong>1. Plan de Acción Paso a Paso</strong> conforme verifiques entregables.</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
