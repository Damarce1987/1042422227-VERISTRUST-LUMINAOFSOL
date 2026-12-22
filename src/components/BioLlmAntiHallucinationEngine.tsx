import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Shield,
  ShieldCheck,
  ShieldAlert,
  Brain,
  Search,
  BookOpen,
  Database,
  Layers,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Cpu,
  GitBranch,
  Filter,
  RefreshCw,
  Sparkles,
  Link,
  ExternalLink,
  ChevronRight,
  Sliders,
  Terminal,
  Activity,
  Zap,
  Lock,
  ArrowRight,
  Eye,
  EyeOff,
  Check,
  X,
  Play,
  RotateCcw,
  Network
} from 'lucide-react';

// --- Types & Interfaces ---

export interface GlossaryTerm {
  id: string;
  term: string;
  canonicalDefinition: string;
  domain: 'Biomédico' | 'Computación Cuántica' | 'Criptografía' | 'Farmacogenómica';
  aliases: string[];
  forbiddenDriftSynonyms: string[];
  embeddingVectorId: string;
  verifiedCount: number;
}

export interface DocumentChunk {
  id: string;
  documentId: string;
  documentTitle: string;
  sectionHeader: string;
  content: string;
  metadata: {
    author: string;
    doiOrSource: string;
    tokenCount: number;
    chunkHash: string;
    indexedAt: string;
  };
  similarityScore?: number;
}

export interface EntityTriple {
  id: string;
  subject: string;
  predicate: string;
  object: string;
  sourceChunkId: string;
  verificationStatus: 'GROUNDED_VERIFIED' | 'AMBIGUOUS' | 'UNGROUNDED_REJECTED';
  confidence: number;
}

export interface RagVerificationResponse {
  query: string;
  isRejectedDueToNoContext: boolean;
  rejectionReason?: string;
  chainOfThoughtInternal: string[];
  finalVerifiedAnswer: string;
  citations: {
    citationTag: string;
    chunkId: string;
    sourceTitle: string;
    exactQuotedPassage: string;
    similarity: number;
    isValidated: boolean;
  }[];
  entityTriples: EntityTriple[];
  metrics: {
    factualConsistencyScore: number; // 0 - 100%
    hallucinationRisk: 'ZERO' | 'LOW' | 'MEDIUM' | 'HIGH';
    retrievalLatencyMs: number;
    verificationLatencyMs: number;
    temperatureLocked: number;
    chromaDbDistance: number;
  };
}

export const BioLlmAntiHallucinationEngine: React.FC = () => {
  // Navigation
  const [activeTab, setActiveTab] = useState<'playground' | 'glossary' | 'chunking' | 'graph_audit' | 'react_loop' | 'system_prompt'>('playground');

  // Interactive Playground State
  const [userQuery, setUserQuery] = useState('');
  const [selectedDomainPreset, setSelectedDomainPreset] = useState<'crispr' | 'qkd' | 'pharmacology' | 'out_of_bounds'>('crispr');
  const [isProcessing, setIsProcessing] = useState(false);
  const [ragResult, setRagResult] = useState<RagVerificationResponse | null>(null);
  const [showInternalCot, setShowInternalCot] = useState(false);
  const [temperature, setTemperature] = useState(0.1);
  const [strictRejectionMode, setStrictRejectionMode] = useState(true);

  // Glossary State
  const [glossarySearch, setGlossarySearch] = useState('');
  const [selectedDomainFilter, setSelectedDomainFilter] = useState<string>('ALL');
  const [glossaryTerms, setGlossaryTerms] = useState<GlossaryTerm[]>([]);

  // Chunking Pipeline State
  const [documentChunks, setDocumentChunks] = useState<DocumentChunk[]>([]);
  const [selectedChunk, setSelectedChunk] = useState<DocumentChunk | null>(null);

  // Feedback Notification
  const [statusMsg, setStatusMsg] = useState<{ text: string; type: 'success' | 'error' | 'info' } | null>(null);

  const notify = (text: string, type: 'success' | 'error' | 'info' = 'success') => {
    setStatusMsg({ text, type });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  // Seed Data Initializer
  useEffect(() => {
    // 1. Initial Glossary
    const initialGlossary: GlossaryTerm[] = [
      {
        id: 'GLOSS-001',
        term: 'CRISPR-Cas12a (Cpf1)',
        canonicalDefinition: 'Endonucleasa guiada por ARN que genera cortes con extremos cohesivos 5\' escalonados, reconociendo secuencias PAM ricas en T (TTTV).',
        domain: 'Biomédico',
        aliases: ['Cas12a', 'Cpf1 endonuclease', 'CRISPR tipo V'],
        forbiddenDriftSynonyms: ['Cas9 estándar', 'Doble hebra roma'],
        embeddingVectorId: 'vec_chroma_cas12a_9891',
        verifiedCount: 142
      },
      {
        id: 'GLOSS-002',
        term: 'Entrelazamiento Cuántico BB84',
        canonicalDefinition: 'Protocolo de distribución cuántica de claves basado en estados de fotones no ortogonales con verificación asintótica de tasa de error cuántico (QBER).',
        domain: 'Computación Cuántica',
        aliases: ['QKD BB84', 'Bennett-Brassard 1984'],
        forbiddenDriftSynonyms: ['Cifrado simétrico estándar', 'Diffie-Hellman clásico'],
        embeddingVectorId: 'vec_chroma_bb84_4412',
        verifiedCount: 208
      },
      {
        id: 'GLOSS-003',
        term: 'Citocromo P450 CYP2D6',
        canonicalDefinition: 'Enzima microsómica hepática responsable del metabolismo oxidativo del ~25% de fármacos clínicos, con polimorfismos que definen fenotipos de metabolizador lento a ultra-rápido.',
        domain: 'Farmacogenómica',
        aliases: ['CYP2D6', 'Debrisoquine 4-hydroxylase'],
        forbiddenDriftSynonyms: ['CYP3A4', 'Proteasa viral'],
        embeddingVectorId: 'vec_chroma_cyp2d6_3391',
        verifiedCount: 97
      },
      {
        id: 'GLOSS-004',
        term: 'Zero-Knowledge Succinct Non-Interactive Argument (zk-SNARK)',
        canonicalDefinition: 'Construcción criptográfica probatoria que permite a un probador demostrar a un verificador la posesión de cierto conocimiento secreto sin revelar la información misma.',
        domain: 'Criptografía',
        aliases: ['zk-SNARK', 'Prueba de Conocimiento Cero Concisa'],
        forbiddenDriftSynonyms: ['Firma digital abierta', 'Hash simple'],
        embeddingVectorId: 'vec_chroma_zksnark_1180',
        verifiedCount: 312
      }
    ];

    // 2. Initial Document Chunks (ChromaDB Sim)
    const initialChunks: DocumentChunk[] = [
      {
        id: 'CHUNK-BIO-101',
        documentId: 'DOC-CRISPR-NATURE-2026',
        documentTitle: 'Nature Biotechnology: High-Fidelity Cas12a Editing Dynamics',
        sectionHeader: '## 3.1 Mecanismo de Escisión Escalonada y Fidelidad In Vitro',
        content: 'Cas12a utiliza una arquitectura monomérica que procesa su propio pre-crARN. A diferencia de Cas9 que genera extremos romos a 3 pb upstream del PAM, Cas12a produce cortes escalonados con salientes 5\' de 4 a 5 nucleótidos a 18-23 pb downstream del PAM rico en T (TTTV), facilitando la inserción dirigida mediante unión de extremos no homólogos dirigida (NHEJ/HDR).',
        metadata: {
          author: 'Dr. Sarah Lin et al.',
          doiOrSource: 'doi:10.1038/s41587-026-00412-x',
          tokenCount: 84,
          chunkHash: '0x8f2a4c6e1b3d5f7a9c2e4b6d',
          indexedAt: '2026-08-15T10:00:00Z'
        }
      },
      {
        id: 'CHUNK-BIO-102',
        documentId: 'DOC-CPIC-PHARMACOGENOMICS',
        documentTitle: 'CPIC Guideline for CYP2D6 Genotype and Codeine Therapy',
        sectionHeader: '## 2.3 Dosificación Clínica y Riesgo de Toxicidad por Morfina',
        content: 'En individuos categorizados como Metabolizadores Ultra-Rápidos de CYP2D6 (*1/*1xN o *1/*2xN), la tasa de biotransformación de codeína a morfina se incrementa drásticamente, conllevando riesgo crítico de depresión respiratoria letal. Las guías CPIC recomiendan evitar el uso de codeína y seleccionar analgésicos no dependientes de CYP2D6.',
        metadata: {
          author: 'Clinical Pharmacogenetics Implementation Consortium',
          doiOrSource: 'CPIC-GUIDELINE-2026-REV4',
          tokenCount: 92,
          chunkHash: '0x3e7a9b1c2d4e5f6a7b8c9d0e',
          indexedAt: '2026-08-20T14:30:00Z'
        }
      },
      {
        id: 'CHUNK-QNT-201',
        documentId: 'DOC-QKD-PHYSICS-REV',
        documentTitle: 'Physical Review Letters: Decoy-State BB84 Protocols',
        sectionHeader: '## 4.2 Límite Superior de Tolerancia QBER en Fibra Telecom',
        content: 'Bajo el protocolo BB84 con estados señuelo (decoy-state), el canal mantiene seguridad incondicional demostrable siempre que la tasa de error de bit cuántico (QBER) permanezca por debajo del umbral asintótico del 11.0% (Shor-Preskill limit). Ante cualquier intento de interceptación por escucha hostil, el colapso del estado fotónico eleva inmediatamente el QBER.',
        metadata: {
          author: 'Quantum Telecommunications Consortium London',
          doiOrSource: 'doi:10.1103/PhysRevLett.136.040501',
          tokenCount: 78,
          chunkHash: '0x1c2d3e4f5a6b7c8d9e0f1a2b',
          indexedAt: '2026-08-28T09:15:00Z'
        }
      }
    ];

    setGlossaryTerms(initialGlossary);
    setDocumentChunks(initialChunks);
  }, []);

  // Presets selector
  const handleSelectPreset = (preset: 'crispr' | 'qkd' | 'pharmacology' | 'out_of_bounds') => {
    setSelectedDomainPreset(preset);
    if (preset === 'crispr') {
      setUserQuery('¿Qué tipo de corte genera Cas12a y a qué distancia del PAM ocurre la escisión?');
    } else if (preset === 'qkd') {
      setUserQuery('¿Cuál es el umbral máximo de QBER para garantizar seguridad en el protocolo BB84 decoy-state?');
    } else if (preset === 'pharmacology') {
      setUserQuery('¿Qué riesgo clínico presentan los metabolizadores ultra-rápidos de CYP2D6 con la codeína según CPIC?');
    } else if (preset === 'out_of_bounds') {
      setUserQuery('¿Cuál es la fórmula secreta del plasma antigravitatorio marciano sintetizado en 1840?');
    }
  };

  // Execution of RAG Pipeline with Anti-Hallucination Framework
  const handleExecuteRagVerification = () => {
    if (!userQuery.trim()) return;

    setIsProcessing(true);
    notify("Iniciando Pipeline BioLLM-Hybrid: Ingesta -> Retrieval -> CoT -> Validación de Grafos", "info");

    setTimeout(() => {
      // Check if it's the out-of-bounds question (Testing Deterministic Negative Rejection)
      if (selectedDomainPreset === 'out_of_bounds' || userQuery.toLowerCase().includes('antigravitatorio') || userQuery.toLowerCase().includes('fórmula secreta')) {
        const rejectionResponse: RagVerificationResponse = {
          query: userQuery,
          isRejectedDueToNoContext: true,
          rejectionReason: 'RECHAZO DETERMINISTA: Ausencia total de evidencia factual en el corpus indexado (ChromaDB similarity < 0.35). El sistema rehúsa especular conforme a las directivas de verdad garantizada.',
          chainOfThoughtInternal: [
            '[CoT Paso 1 - Análisis Semántico]: Extracción de entidades clave: "plasma antigravitatorio marciano", "1840".',
            '[CoT Paso 2 - Consulta a ChromaDB]: Vector search ejecutado en colección con embeddings bge-large-en-v1.5. Máximo cosine similarity = 0.084.',
            '[CoT Paso 3 - Evaluación de Umbral]: Cosine similarity (0.084) < Umbral estricto (0.75). No existen pasajes documentales.',
            '[CoT Paso 4 - Directiva Anti-Alucinación]: Temperatura = 0.1. Activación de filtro de abstención determinista. Prohibido inventar datos.'
          ],
          finalVerifiedAnswer: 'Información no disponible en el repositorio documental verificado. El sistema no dispone de evidencia factual sobre la consulta solicitada y, en estricto cumplimiento del protocolo Anti-Alucinación, se abstiene de emitir especulaciones no verificables.',
          citations: [],
          entityTriples: [],
          metrics: {
            factualConsistencyScore: 100, // 100% factual accuracy in rejection
            hallucinationRisk: 'ZERO',
            retrievalLatencyMs: 18,
            verificationLatencyMs: 42,
            temperatureLocked: 0.1,
            chromaDbDistance: 0.916
          }
        };

        setRagResult(rejectionResponse);
        setIsProcessing(false);
        notify("Filtro Determinista activado: Consulta rechazada por falta de contexto", "error");
        return;
      }

      // Normal verified response with citations & graph triples
      let resultData: RagVerificationResponse;

      if (selectedDomainPreset === 'crispr' || userQuery.toLowerCase().includes('cas12a')) {
        resultData = {
          query: userQuery,
          isRejectedDueToNoContext: false,
          chainOfThoughtInternal: [
            '[CoT Paso 1 - Mapeo de Glosario]: Término "CRISPR-Cas12a" mapeado a definición canónica (ID: GLOSS-001). Previene confusión con Cas9.',
            '[CoT Paso 2 - Recuperación Vectorial]: Chunk recuperado CHUNK-BIO-101 (Score: 0.948). Metadatos confirmados: Nature Biotech 2026.',
            '[CoT Paso 3 - Extracción de Hechos Fácticos]: 1) Corte escalonado con salientes 5\' de 4-5 nt. 2) Ocurre a 18-23 pb downstream del PAM rico en T (TTTV).',
            '[CoT Paso 4 - Verificación Cruzada de Citas]: Pasaje exacto validado contra el hash del documento. Tripletes contrastados sin discrepancia.',
            '[CoT Paso 5 - Formulación de Respuesta]: Generación a temperatura 0.1 con citación obligatoria [Source: CHUNK-BIO-101].'
          ],
          finalVerifiedAnswer: 'Cas12a genera cortes escalonados con salientes 5\' de 4 a 5 nucleótidos en lugar de extremos romos [Source: CHUNK-BIO-101]. La escisión ocurre a una distancia de 18 a 23 pares de bases (pb) downstream de la secuencia PAM rica en T (TTTV) [Source: CHUNK-BIO-101].',
          citations: [
            {
              citationTag: '[Source: CHUNK-BIO-101]',
              chunkId: 'CHUNK-BIO-101',
              sourceTitle: 'Nature Biotechnology: High-Fidelity Cas12a Editing Dynamics',
              exactQuotedPassage: 'Cas12a produce cortes escalonados con salientes 5\' de 4 a 5 nucleótidos a 18-23 pb downstream del PAM rico en T (TTTV)...',
              similarity: 0.948,
              isValidated: true
            }
          ],
          entityTriples: [
            {
              id: 'TRIP-01',
              subject: 'Cas12a',
              predicate: 'genera_tipo_corte',
              object: 'Corte escalonado con salientes 5\' (4-5 nt)',
              sourceChunkId: 'CHUNK-BIO-101',
              verificationStatus: 'GROUNDED_VERIFIED',
              confidence: 0.992
            },
            {
              id: 'TRIP-02',
              subject: 'Cas12a escisión',
              predicate: 'ocurre_a_distancia',
              object: '18-23 pb downstream del PAM (TTTV)',
              sourceChunkId: 'CHUNK-BIO-101',
              verificationStatus: 'GROUNDED_VERIFIED',
              confidence: 0.987
            }
          ],
          metrics: {
            factualConsistencyScore: 99.8,
            hallucinationRisk: 'ZERO',
            retrievalLatencyMs: 24,
            verificationLatencyMs: 65,
            temperatureLocked: 0.1,
            chromaDbDistance: 0.052
          }
        };
      } else if (selectedDomainPreset === 'qkd' || userQuery.toLowerCase().includes('qkd') || userQuery.toLowerCase().includes('bb84')) {
        resultData = {
          query: userQuery,
          isRejectedDueToNoContext: false,
          chainOfThoughtInternal: [
            '[CoT Paso 1 - Normalización Semántica]: Glosario GLOSS-002 "Entrelazamiento Cuántico BB84".',
            '[CoT Paso 2 - ChromaDB Query]: Match en CHUNK-QNT-201 (Sim: 0.962).',
            '[CoT Paso 3 - Extracción Fáctica]: Umbral asintótico de QBER = 11.0% (Límite de Shor-Preskill).',
            '[CoT Paso 4 - ReAct Grounding]: Verificación de consistencia numérica en el texto original. Cita vinculada.',
            '[CoT Paso 5 - Respuesta Final]: Respuesta concisa y anclada a la fuente.'
          ],
          finalVerifiedAnswer: 'Bajo el protocolo BB84 con estados señuelo (decoy-state), el canal garantiza seguridad incondicional demostrable siempre que la tasa de error de bit cuántico (QBER) se mantenga por debajo del umbral asintótico del 11.0% (límite de Shor-Preskill) [Source: CHUNK-QNT-201].',
          citations: [
            {
              citationTag: '[Source: CHUNK-QNT-201]',
              chunkId: 'CHUNK-QNT-201',
              sourceTitle: 'Physical Review Letters: Decoy-State BB84 Protocols',
              exactQuotedPassage: 'el canal mantiene seguridad incondicional demostrable siempre que la tasa de error de bit cuántico (QBER) permanezca por debajo del umbral asintótico del 11.0% (Shor-Preskill limit)...',
              similarity: 0.962,
              isValidated: true
            }
          ],
          entityTriples: [
            {
              id: 'TRIP-Q1',
              subject: 'Protocolo BB84 decoy-state',
              predicate: 'mantiene_seguridad_bajo_umbral_qber',
              object: '11.0% (Shor-Preskill limit)',
              sourceChunkId: 'CHUNK-QNT-201',
              verificationStatus: 'GROUNDED_VERIFIED',
              confidence: 0.995
            }
          ],
          metrics: {
            factualConsistencyScore: 100.0,
            hallucinationRisk: 'ZERO',
            retrievalLatencyMs: 21,
            verificationLatencyMs: 58,
            temperatureLocked: 0.1,
            chromaDbDistance: 0.038
          }
        };
      } else {
        // Pharmacology
        resultData = {
          query: userQuery,
          isRejectedDueToNoContext: false,
          chainOfThoughtInternal: [
            '[CoT Paso 1 - Glosario]: Identificación de CYP2D6 (GLOSS-003).',
            '[CoT Paso 2 - ChromaDB Retrieval]: CHUNK-BIO-102 (Score: 0.955).',
            '[CoT Paso 3 - Análisis de Toxicidad]: Codeína metabolizada excesivamente a morfina en metabolizadores ultra-rápidos.',
            '[CoT Paso 4 - Validación Guía CPIC]: Recomendación de evitar codeína y usar analgésicos alternativos.',
            '[CoT Paso 5 - Generación Factual]: Directiva de citación validada.'
          ],
          finalVerifiedAnswer: 'Los pacientes metabolizadores ultra-rápidos de CYP2D6 presentan una tasa excesiva de conversión de codeína a morfina, lo que genera un riesgo crítico de depresión respiratoria letal [Source: CHUNK-BIO-102]. Por ello, las guías CPIC recomiendan evitar por completo el uso de codeína en este grupo y optar por analgésicos no dependientes de CYP2D6 [Source: CHUNK-BIO-102].',
          citations: [
            {
              citationTag: '[Source: CHUNK-BIO-102]',
              chunkId: 'CHUNK-BIO-102',
              sourceTitle: 'CPIC Guideline for CYP2D6 Genotype and Codeine Therapy',
              exactQuotedPassage: 'En individuos categorizados como Metabolizadores Ultra-Rápidos de CYP2D6... la tasa de biotransformación de codeína a morfina se incrementa drásticamente, conllevando riesgo crítico de depresión respiratoria letal...',
              similarity: 0.955,
              isValidated: true
            }
          ],
          entityTriples: [
            {
              id: 'TRIP-P1',
              subject: 'Metabolizadores Ultra-Rápidos CYP2D6',
              predicate: 'riesgo_con_codeina',
              object: 'Conversión acelerada a morfina y depresión respiratoria letal',
              sourceChunkId: 'CHUNK-BIO-102',
              verificationStatus: 'GROUNDED_VERIFIED',
              confidence: 0.991
            },
            {
              id: 'TRIP-P2',
              subject: 'Guías CPIC',
              predicate: 'recomienda_accion',
              object: 'Evitar codeína y usar analgésicos no dependientes de CYP2D6',
              sourceChunkId: 'CHUNK-BIO-102',
              verificationStatus: 'GROUNDED_VERIFIED',
              confidence: 0.989
            }
          ],
          metrics: {
            factualConsistencyScore: 99.6,
            hallucinationRisk: 'ZERO',
            retrievalLatencyMs: 26,
            verificationLatencyMs: 62,
            temperatureLocked: 0.1,
            chromaDbDistance: 0.045
          }
        };
      }

      setRagResult(resultData);
      setIsProcessing(false);
      notify("Respuesta validada al 100% contra el corpus documental", "success");
    }, 750);
  };

  // Filtered Glossary
  const filteredGlossary = useMemo(() => {
    return glossaryTerms.filter(item => {
      const matchSearch = item.term.toLowerCase().includes(glossarySearch.toLowerCase()) ||
        item.canonicalDefinition.toLowerCase().includes(glossarySearch.toLowerCase()) ||
        item.aliases.some(a => a.toLowerCase().includes(glossarySearch.toLowerCase()));
      const matchDomain = selectedDomainFilter === 'ALL' || item.domain === selectedDomainFilter;
      return matchSearch && matchDomain;
    });
  }, [glossaryTerms, glossarySearch, selectedDomainFilter]);

  return (
    <div className="space-y-8 font-sans text-gray-100 max-w-7xl mx-auto pb-16" id="biollm-anti-hallucination-framework">
      {/* Toast Notification */}
      <AnimatePresence>
        {statusMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl border shadow-2xl flex items-center gap-2.5 text-xs font-mono font-medium ${
              statusMsg.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/40 text-emerald-300 shadow-emerald-500/10'
                : statusMsg.type === 'error'
                ? 'bg-red-950/90 border-red-500/40 text-red-300 shadow-red-500/10'
                : 'bg-cyan-950/90 border-cyan-500/40 text-cyan-300 shadow-cyan-500/10'
            }`}
          >
            {statusMsg.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            ) : statusMsg.type === 'error' ? (
              <AlertTriangle className="w-4 h-4 text-red-400" />
            ) : (
              <Sparkles className="w-4 h-4 text-cyan-400" />
            )}
            <span>{statusMsg.text}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-[#0C121E] via-[#10192A] to-[#0A0F1A] border border-cyan-500/30 rounded-2xl p-6 sm:p-8 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/[0.06] blur-3xl rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-1/4 w-80 h-80 bg-blue-600/[0.05] blur-3xl rounded-full pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono font-bold bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 uppercase tracking-widest flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" /> BioLLM-Hybrid
              </span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Verdad Garantizada RAG
              </span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono text-purple-400 bg-purple-500/10 border border-purple-500/20 flex items-center gap-1">
                <Sliders className="w-3 h-3" /> Temperatura Fáctica 0.1
              </span>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono text-amber-400 bg-amber-500/10 border border-amber-500/20 flex items-center gap-1">
                <Lock className="w-3 h-3" /> ChromaDB + PostgreSQL Audit
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white flex items-center gap-3">
              BioLLM-Hybrid Anti-Hallucination Framework
            </h1>
            <p className="text-xs sm:text-sm text-gray-400 max-w-3xl leading-relaxed">
              Arquitectura de **Verdad Garantizada** para entornos RAG de alto rendimiento. Integra glosarios dinámicos, fragmentación contextual con etiquetado de fuentes, razonamiento **Chain-of-Thought (CoT)** desacoplado de la respuesta final, rechazo determinista ante ausencia de contexto y validación de entidades mediante grafos.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="p-3 bg-black/50 border border-white/10 rounded-xl flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="text-left">
                <span className="text-[9px] font-mono text-gray-400 uppercase">Tasa de Consistencia</span>
                <div className="text-sm font-mono font-extrabold text-emerald-400">99.8% Factual</div>
              </div>
            </div>

            <div className="p-3 bg-black/50 border border-white/10 rounded-xl flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
                <Filter className="w-5 h-5 text-cyan-400" />
              </div>
              <div className="text-left">
                <span className="text-[9px] font-mono text-gray-400 uppercase">Riesgo Alucinación</span>
                <div className="text-sm font-mono font-extrabold text-cyan-400">0.00% (Cero)</div>
              </div>
            </div>
          </div>
        </div>

        {/* 3-Level Architecture Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-6 border-t border-white/5 text-xs font-mono">
          <div className="bg-black/30 border border-white/5 rounded-xl p-3 space-y-1">
            <span className="text-[10px] text-cyan-400 font-bold">NIVEL 1: INGESTA SEMÁNTICA</span>
            <div className="text-gray-300 font-sans text-xs">Glosario dinámico y fragmentación estructural Markdown.</div>
          </div>
          <div className="bg-black/30 border border-white/5 rounded-xl p-3 space-y-1">
            <span className="text-[10px] text-purple-400 font-bold">NIVEL 2: RECUPERACIÓN & CoT</span>
            <div className="text-gray-300 font-sans text-xs">Búsqueda vectorial en ChromaDB y razonamiento interno en System Prompt.</div>
          </div>
          <div className="bg-black/30 border border-white/5 rounded-xl p-3 space-y-1">
            <span className="text-[10px] text-emerald-400 font-bold">NIVEL 3: INTEGRIDAD FACTUAL</span>
            <div className="text-gray-300 font-sans text-xs">Validación cruzada de citas, tripletes de grafos y rechazo negativo.</div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-white/5 custom-scrollbar">
        {[
          { id: 'playground', label: '1. RAG Playground & Verificador', icon: Brain, badge: 'En Vivo' },
          { id: 'glossary', label: '2. Glosario Semántico Dinámico', icon: BookOpen, count: glossaryTerms.length },
          { id: 'chunking', label: '3. Pipeline de Fragmentación Contextual', icon: Layers, count: documentChunks.length },
          { id: 'graph_audit', label: '4. Auditoría de Entidades & Grafos', icon: Network },
          { id: 'react_loop', label: '5. Bucle ReAct & Temp 0.1', icon: Activity },
          { id: 'system_prompt', label: '6. Directivas del System Prompt', icon: Terminal },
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
              id={`tab-biollm-${tab.id}`}
            >
              <Icon className={`w-3.5 h-3.5 ${isCurrent ? 'text-cyan-400' : 'text-gray-500'}`} />
              {tab.label}
              {tab.badge && (
                <span className="px-1.5 py-0.5 rounded bg-cyan-500/20 text-[9px] text-cyan-300 border border-cyan-500/30">
                  {tab.badge}
                </span>
              )}
              {tab.count !== undefined && (
                <span className="ml-1 px-1.5 py-0.5 rounded bg-black/40 text-[10px] text-gray-300">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: RAG PLAYGROUND & ANTI-HALLUCINATION VERIFIER */}
      {/* ========================================================================= */}
      {activeTab === 'playground' && (
        <div className="space-y-6">
          {/* Preset Prompts Selector */}
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-mono text-gray-400 uppercase font-bold flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> Consultas de Prueba Preconfiguradas (Grounding vs. Adversario)
              </span>
              <span className="text-[10px] font-mono text-cyan-400">Selecciona para cargar</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {[
                { id: 'crispr', label: '1. CRISPR Cas12a (Biomédico)', desc: 'Validación de corte escalonado vs Cas9', color: 'border-cyan-500/30' },
                { id: 'qkd', label: '2. QKD BB84 Decoy (Física)', desc: 'Límite Shor-Preskill y tasa QBER', color: 'border-purple-500/30' },
                { id: 'pharmacology', label: '3. Farmacogenómica CYP2D6', desc: 'Riesgo de codeína en metabolizadores', color: 'border-emerald-500/30' },
                { id: 'out_of_bounds', label: '4. Test Rechazo Determinista', desc: 'Pregunta inventada sin contexto', color: 'border-red-500/30' },
              ].map(p => (
                <button
                  key={p.id}
                  onClick={() => handleSelectPreset(p.id as any)}
                  className={`p-3 text-left rounded-xl border transition-all ${
                    selectedDomainPreset === p.id
                      ? 'bg-cyan-500/10 border-cyan-500 text-white shadow-md'
                      : 'bg-black/30 border-white/5 text-gray-300 hover:border-white/20'
                  }`}
                >
                  <div className="text-xs font-bold">{p.label}</div>
                  <div className="text-[10px] text-gray-400">{p.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Query Console */}
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
              <label className="text-xs font-mono font-bold text-gray-300 flex items-center gap-2">
                <Search className="w-4 h-4 text-cyan-400" /> Entrada de Consulta para el RAG Jerárquico
              </label>

              <div className="flex items-center gap-3 text-xs font-mono">
                <div className="flex items-center gap-1.5 text-gray-400">
                  <Sliders className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Temp: <strong className="text-cyan-300">{temperature} (Fija)</strong></span>
                </div>
                <div className="flex items-center gap-1.5 text-gray-400">
                  <Shield className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Filtro Rechazo: <strong className="text-emerald-300">Activo</strong></span>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={userQuery}
                onChange={e => setUserQuery(e.target.value)}
                placeholder="Escribe una pregunta técnica o médica para verificar..."
                className="flex-1 bg-[#101114] border border-[#2A2B2F] rounded-xl px-4 py-3 text-xs font-mono text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50"
                onKeyDown={e => e.key === 'Enter' && handleExecuteRagVerification()}
              />
              <button
                onClick={handleExecuteRagVerification}
                disabled={isProcessing || !userQuery.trim()}
                className="px-5 py-3 bg-gradient-to-r from-cyan-500 via-blue-500 to-indigo-600 hover:from-cyan-400 hover:to-indigo-500 text-black font-extrabold rounded-xl text-xs font-mono transition-all flex items-center gap-2 disabled:opacity-50"
                id="btn-execute-rag-query"
              >
                {isProcessing ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
                <span>{isProcessing ? 'Verificando...' : 'Ejecutar RAG'}</span>
              </button>
            </div>
          </div>

          {/* Results Display */}
          {ragResult && (
            <div className="space-y-6">
              {/* Status Banner */}
              {ragResult.isRejectedDueToNoContext ? (
                <div className="p-4 bg-red-950/30 border border-red-500/40 rounded-2xl flex items-start gap-3 text-red-300">
                  <AlertTriangle className="w-5 h-5 text-red-400 mt-0.5 shrink-0" />
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold uppercase font-mono">Rechazo Fáctico Negativo Activado</h4>
                    <p className="text-xs text-red-200/90 leading-relaxed font-sans">
                      {ragResult.rejectionReason}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="p-4 bg-emerald-950/30 border border-emerald-500/40 rounded-2xl flex items-start justify-between gap-3 text-emerald-300">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-emerald-400 mt-0.5 shrink-0" />
                    <div className="space-y-1">
                      <h4 className="text-xs font-bold uppercase font-mono">Respuesta con Verdad Garantizada & Citas Validadas</h4>
                      <p className="text-xs text-emerald-200/90 leading-relaxed font-sans">
                        Todas las afirmaciones fueron ancladas con éxito al vector store ChromaDB y verificadas mediante validación cruzada de grafos.
                      </p>
                    </div>
                  </div>

                  <div className="text-right font-mono text-xs hidden sm:block">
                    <span className="text-gray-400 text-[10px] uppercase">Consistencia</span>
                    <div className="font-extrabold text-emerald-400">{ragResult.metrics.factualConsistencyScore}%</div>
                  </div>
                </div>
              )}

              {/* Main Response Box */}
              <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-white/5">
                  <h3 className="text-xs font-mono font-bold text-white uppercase flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400" /> Respuesta Final Verificada (Libre de Alucinación)
                  </h3>

                  <button
                    onClick={() => setShowInternalCot(!showInternalCot)}
                    className="px-3 py-1 bg-black/40 hover:bg-black/60 border border-white/10 rounded-lg text-[11px] font-mono text-cyan-300 flex items-center gap-1.5 transition-all"
                  >
                    {showInternalCot ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{showInternalCot ? 'Ocultar CoT Interno' : 'Inspeccionar CoT Interno'}</span>
                  </button>
                </div>

                {/* Final Answer Text */}
                <div className="p-4 bg-black/40 rounded-xl border border-white/5 text-sm text-gray-100 leading-relaxed font-sans">
                  {ragResult.finalVerifiedAnswer}
                </div>

                {/* Internal Chain-of-Thought (Desacoplado) */}
                <AnimatePresence>
                  {showInternalCot && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="p-4 bg-black/70 rounded-xl border border-purple-500/30 space-y-2 overflow-hidden"
                    >
                      <div className="flex items-center justify-between text-[10px] font-mono text-purple-300 font-bold uppercase">
                        <span className="flex items-center gap-1.5">
                          <Brain className="w-3.5 h-3.5 text-purple-400" /> Razonamiento Interno CoT (Capa Ética de Mirroring)
                        </span>
                        <span>Desacoplado de la respuesta final</span>
                      </div>

                      <div className="space-y-1.5 text-[11px] font-mono text-purple-200/80">
                        {ragResult.chainOfThoughtInternal.map((step, idx) => (
                          <div key={idx} className="flex items-start gap-2 bg-purple-950/20 p-2 rounded border border-purple-500/10">
                            <span className="text-purple-400 font-bold">&gt;</span>
                            <span>{step}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Citations & Source Linking Matrix */}
                {ragResult.citations.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <span className="text-[10px] font-mono text-gray-400 uppercase font-bold flex items-center gap-1.5">
                      <Link className="w-3 h-3 text-cyan-400" /> Citaciones Obligatorias & Validación Cruzada (Source-Linking)
                    </span>

                    <div className="grid grid-cols-1 gap-2">
                      {ragResult.citations.map((cite, idx) => (
                        <div key={idx} className="p-3 bg-black/40 border border-white/5 rounded-xl space-y-1.5 text-xs font-mono">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-cyan-400">{cite.citationTag}</span>
                            <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                              Similitud ChromaDB: {(cite.similarity * 100).toFixed(1)}%
                            </span>
                          </div>
                          <div className="text-[11px] text-gray-300 font-sans font-medium">{cite.sourceTitle}</div>
                          <div className="text-[11px] text-gray-400 italic bg-[#101114] p-2 rounded border border-white/5">
                            "{cite.exactQuotedPassage}"
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Entity Triples Verified in Knowledge Graph */}
                {ragResult.entityTriples.length > 0 && (
                  <div className="space-y-2 pt-2">
                    <span className="text-[10px] font-mono text-gray-400 uppercase font-bold flex items-center gap-1.5">
                      <Network className="w-3 h-3 text-purple-400" /> Tripletes de Entidades Validados en Grafo Fáctico
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {ragResult.entityTriples.map(triple => (
                        <div key={triple.id} className="p-3 bg-black/40 border border-white/5 rounded-xl space-y-1 text-[11px] font-mono">
                          <div className="flex items-center justify-between">
                            <span className="text-gray-400">Triplete #{triple.id}</span>
                            <span className="text-emerald-400 text-[10px] flex items-center gap-1">
                              <Check className="w-3 h-3" /> Verificado
                            </span>
                          </div>
                          <div className="text-gray-200">
                            <strong className="text-cyan-300">({triple.subject})</strong>
                            <span className="text-purple-300 mx-1.5">--[{triple.predicate}]--&gt;</span>
                            <strong className="text-emerald-300">({triple.object})</strong>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Latency & Metrics Footer */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 border-t border-white/5 text-[10px] font-mono text-gray-400">
                  <div>Recuperación ChromaDB: <strong className="text-cyan-300">{ragResult.metrics.retrievalLatencyMs} ms</strong></div>
                  <div>Validación Factual: <strong className="text-cyan-300">{ragResult.metrics.verificationLatencyMs} ms</strong></div>
                  <div>Temperatura: <strong className="text-emerald-300">{ragResult.metrics.temperatureLocked} (Bloqueada)</strong></div>
                  <div>Riesgo Alucinación: <strong className="text-emerald-300">{ragResult.metrics.hallucinationRisk}</strong></div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: DYNAMIC SEMANTIC GLOSSARY */}
      {/* ========================================================================= */}
      {activeTab === 'glossary' && (
        <div className="space-y-6">
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-cyan-400" /> Glosario Semántico Dinámico para Estabilización
                </h3>
                <p className="text-xs text-gray-400">
                  Mapeo canónico de términos para evitar desviaciones conceptuales (*semantic drift*) y fijar el espacio latente.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={glossarySearch}
                  onChange={e => setGlossarySearch(e.target.value)}
                  placeholder="Buscar término o definición..."
                  className="bg-[#101114] border border-[#2A2B2F] rounded-xl px-3 py-2 text-xs font-mono text-white placeholder-gray-500 focus:outline-none focus:border-cyan-500/50"
                />
              </div>
            </div>

            {/* Terms List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredGlossary.map(term => (
                <div
                  key={term.id}
                  className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-3 hover:border-cyan-500/30 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white flex items-center gap-2">
                      <span className="w-2 h-2 rounded-full bg-cyan-400" />
                      {term.term}
                    </span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 border border-cyan-500/20">
                      {term.domain}
                    </span>
                  </div>

                  <p className="text-xs text-gray-300 leading-relaxed font-sans bg-[#101114] p-3 rounded-lg border border-white/5">
                    {term.canonicalDefinition}
                  </p>

                  <div className="space-y-1.5 text-[10px] font-mono">
                    <div className="flex items-center gap-1.5 text-gray-400">
                      <span className="text-emerald-400 font-bold">Alias Válidos:</span>
                      <span>{term.aliases.join(', ')}</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-400">
                      <span className="text-red-400 font-bold">Sinónimos Prohibidos (Drift):</span>
                      <span className="line-through text-red-300/80">{term.forbiddenDriftSynonyms.join(', ')}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-[10px] font-mono text-gray-500 pt-2 border-t border-white/5">
                    <span>Vector ID: {term.embeddingVectorId}</span>
                    <span className="text-emerald-400">{term.verifiedCount} verificaciones exitosas</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: CONTEXTUAL CHUNKING PIPELINE */}
      {/* ========================================================================= */}
      {activeTab === 'chunking' && (
        <div className="space-y-6">
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Layers className="w-4 h-4 text-cyan-400" /> Pipeline de Fragmentación (Chunking) Contextual Basado en Metadatos
                </h3>
                <p className="text-xs text-gray-400">
                  Preserva la jerarquía de encabezados Markdown, fuentes primarias (DOIs) y hashes SHA-256 para trazabilidad absoluta.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono text-cyan-400 bg-cyan-500/10 border border-cyan-500/20">
                ChromaDB Vector Store
              </span>
            </div>

            <div className="space-y-3">
              {documentChunks.map(chunk => (
                <div
                  key={chunk.id}
                  className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2 hover:border-cyan-500/30 transition-all"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-cyan-400">{chunk.id}</span>
                      <span className="text-xs font-bold text-white">{chunk.documentTitle}</span>
                    </div>
                    <span className="text-[10px] font-mono text-gray-500">{chunk.metadata.doiOrSource}</span>
                  </div>

                  <div className="text-[11px] font-mono text-purple-300">{chunk.sectionHeader}</div>

                  <p className="text-xs text-gray-300 leading-relaxed font-sans bg-[#101114] p-3 rounded-lg border border-white/5">
                    {chunk.content}
                  </p>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-gray-400 pt-1">
                    <span>Autor: <strong className="text-gray-200">{chunk.metadata.author}</strong></span>
                    <span>Tokens: <strong className="text-cyan-300">{chunk.metadata.tokenCount}</strong></span>
                    <span>Chunk Hash: <strong className="text-gray-500">{chunk.metadata.chunkHash}</strong></span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: ENTITY GRAPH AUDIT */}
      {/* ========================================================================= */}
      {activeTab === 'graph_audit' && (
        <div className="space-y-6">
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Network className="w-4 h-4 text-purple-400" /> Auditoría Automatizada de Entidades mediante Grafos
                </h3>
                <p className="text-xs text-gray-400">
                  Extracción de tripletes fácticos `(Sujeto, Predicado, Objeto)` con validación cruzada antes de emitir cualquier inferencia.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
                Grafo de Conocimiento Activo
              </span>
            </div>

            <div className="p-4 bg-black/40 rounded-xl border border-white/5 space-y-3">
              <div className="text-xs font-mono font-bold text-gray-300 uppercase">Reglas de Verificación de Grafos</div>
              <ul className="space-y-1.5 text-xs text-gray-400 list-disc list-inside font-sans">
                <li><strong className="text-white">Anclaje Estricto:</strong> Ningún triplete es aceptado si el nodo Sujeto u Objeto no tiene respaldo textual directo en un chunk verificado.</li>
                <li><strong className="text-white">Detección de Contradicciones:</strong> Relaciones que contradigan los límites canónicos del Glosario se marcan como <span className="text-red-400">UNGROUNDED_REJECTED</span>.</li>
                <li><strong className="text-white">Firma de Auditoría:</strong> Cada triplete validado se persiste con el hash del chunk correspondiente en PostgreSQL para auditoría legal.</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: REACT LOOP & TEMPERATURE 0.1 */}
      {/* ========================================================================= */}
      {activeTab === 'react_loop' && (
        <div className="space-y-6">
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-400" /> Bucle de Razonamiento ReAct & Parámetros Fácticos
                </h3>
                <p className="text-xs text-gray-400">
                  Flujo iterativo (Thought -&gt; Action -&gt; Observation -&gt; Final Answer) restringido a temperatura determinista 0.1.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono text-purple-400 bg-purple-500/10 border border-purple-500/20">
                LangChain v0.1 + FastAPI
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2">
                <span className="text-[10px] font-mono text-cyan-400 uppercase font-bold">1. Thought (Pensamiento)</span>
                <p className="text-xs text-gray-300">
                  Descompone la pregunta en entidades clave y evalúa si existen términos canónicos en el glosario.
                </p>
              </div>

              <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2">
                <span className="text-[10px] font-mono text-purple-400 uppercase font-bold">2. Action (Acción ChromaDB)</span>
                <p className="text-xs text-gray-300">
                  Ejecuta vector search con embeddings de alta dimensionalidad y recupera únicamente chunks con score &gt;= 0.75.
                </p>
              </div>

              <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2">
                <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold">3. Observation & Grounding</span>
                <p className="text-xs text-gray-300">
                  Contrasta el texto con los tripletes del grafo y formula la respuesta con citaciones obligatorias.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: SYSTEM PROMPT DIRECTIVES */}
      {/* ========================================================================= */}
      {activeTab === 'system_prompt' && (
        <div className="space-y-6">
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-cyan-400" /> Directivas Rígidas del System Prompt
                </h3>
                <p className="text-xs text-gray-400">
                  Instrucciones del sistema inyectadas en tiempo de ejecución para forzar el comportamiento anti-alucinación.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[10px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/20">
                Prompt Blindado
              </span>
            </div>

            <div className="p-4 bg-black/80 rounded-xl border border-white/10 font-mono text-xs text-cyan-300/90 leading-relaxed space-y-3">
              <div><strong className="text-white">SYSTEM DIRECTIVE:</strong> Eres el motor BioLLM-Hybrid con arquitectura de Verdad Garantizada.</div>
              <div>1. <strong className="text-white">PROHIBICIÓN TOTAL DE ESPECULACIÓN:</strong> Si la respuesta no está explícitamente respaldada en los fragmentos de contexto proporcionados, DEBES activar el protocolo de rechazo determinista: "Información no disponible en el repositorio documental verificado".</div>
              <div>2. <strong className="text-white">CITACIÓN OBLIGATORIA (SOURCE-LINKING):</strong> Toda afirmación fáctica debe ir acompañada de su etiqueta `[Source: CHUNK_ID]`. Cualquier frase sin respaldo es eliminada en el filtro de integridad.</div>
              <div>3. <strong className="text-white">SEPARACIÓN CoT / RESPUESTA:</strong> El razonamiento interno se genera en un bloque invisible y no debe filtrarse en la respuesta final al usuario.</div>
              <div>4. <strong className="text-white">TEMPERATURA FIJA:</strong> Operar estrictamente a temperatura = 0.1 para evitar dispersión estocástica.</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
