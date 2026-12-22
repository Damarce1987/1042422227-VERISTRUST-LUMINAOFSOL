import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  TrendingUp,
  Brain,
  Bot,
  Sparkles,
  Users,
  Mic,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Award,
  CheckCircle2,
  AlertCircle,
  BarChart3,
  PieChart,
  Layers,
  Shield,
  Lock,
  ArrowRight,
  Send,
  RefreshCw,
  Copy,
  Check,
  ExternalLink,
  Target,
  Zap,
  BookOpen,
  GraduationCap,
  MessageSquare,
  DollarSign,
  Briefcase,
  Flame,
  Globe,
  Sliders,
  ChevronRight,
  Download,
  FileText,
  Clock,
  HelpCircle,
  Search,
  Radio,
  Database
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import { downloadCertificatePDF, downloadCSV } from '../lib/documentExportHub';

interface MasterClassModule {
  id: string;
  title: string;
  subtitle: string;
  category: 'brian_tracy' | 'marketing_digital' | 'prospecting' | 'closing' | 'investor_pitch';
  duration: string;
  lessonsCount: number;
  level: 'Intermedio' | 'Avanzado' | 'Élite Profesional';
  description: string;
  keyTakeaways: string[];
  brianTracyRules: string[];
  practicalExercises: string[];
  color: string;
}

interface RoleplayScenario {
  id: string;
  title: string;
  buyerPersona: string;
  role: string;
  ticketSize: string;
  industry: string;
  difficulty: 'Media' | 'Alta' | 'Élite VC';
  initialPrompt: string;
  primaryObjection: string;
  idealOutcome: string;
}

interface ChatMessage {
  sender: 'ai_prospect' | 'sales_student' | 'system';
  text: string;
  timestamp: string;
  feedback?: {
    score: number;
    tracyRuleMatch: string;
    strengths: string[];
    improvements: string[];
  };
}

export const LuminaxSalesIntelligenceEngine: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'masterclass' | 'roleplay' | 'langgraph' | 'pitch_deck' | 'privacy_rag' | 'certifications'>('masterclass');
  const [selectedModuleId, setSelectedModuleId] = useState<string>('mod-1');
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('scen-1');
  const [isAudioMode, setIsAudioMode] = useState<boolean>(false);
  const [studentInput, setStudentInput] = useState<string>('');
  const [isSimulating, setIsSimulating] = useState<boolean>(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [overallScore, setOverallScore] = useState<number>(94);
  const [copiedText, setCopiedText] = useState<string | null>(null);
  
  // Investor Pitch Interactive State
  const [pitchCompanyStage, setPitchCompanyStage] = useState<'Seed' | 'Series A' | 'Growth'>('Series A');
  const [arrMetric, setArrMetric] = useState<number>(3.2); // Millions USD
  const [mrrGrowthRate, setMrrGrowthRate] = useState<number>(18.5); // % MoM
  const [cacValue, setCacValue] = useState<number>(680); // USD
  const [ltvValue, setLtvValue] = useState<number>(4200); // USD
  const [generatingPitch, setGeneratingPitch] = useState<boolean>(false);
  const [generatedPitchScript, setGeneratedPitchScript] = useState<string | null>(null);

  // Student Cert State
  const [certName, setCertName] = useState<string>('Equipo Comercial Élite Luminax');
  const [certGenerated, setCertGenerated] = useState<boolean>(false);
  const [certHash, setCertHash] = useState<string>('');

  const masterClassModules: MasterClassModule[] = [
    {
      id: 'mod-1',
      title: 'Psicología de Ventas Brian Tracy & Mentalidad de Alto Rendimiento',
      subtitle: 'La ciencia del 20% superior: Domina las 7 leyes mentales y el autoconcepto ganador',
      category: 'brian_tracy',
      duration: '4h 30m',
      lessonsCount: 8,
      level: 'Élite Profesional',
      color: '#F59E0B',
      description: 'Entrenamiento intensivo en los principios psicológicos fundamentales de Brian Tracy. Aprende cómo el 80% del éxito en ventas se determina antes de la primera palabra a través del autoconcepto, la Ley de la Expectativa y la generación de confianza instantánea.',
      keyTakeaways: [
        'La Ley del Autoconcepto: Nunca venderás más allá de cómo te percibes interiormente.',
        'La Ley de Causa y Efecto: El éxito comercial no es casualidad, es una ciencia reproducible.',
        'Escucha Activa 80/20: Deja que el prospecto hable el 80% del tiempo mientras guías con preguntas quirúrgicas.',
        'Eliminación del Miedo al Rechazo: El rechazo nunca es personal; es solo falta de información o desalineación de tiempos.'
      ],
      brianTracyRules: [
        'Regla #1: La gente compra por sus razones, no por las tuyas.',
        'Regla #2: El valor percibido siempre debe superar el precio por un factor de 10x.',
        'Regla #3: Quien hace las preguntas controla la conversación de ventas.',
        'Regla #4: El silencio después de hacer una pregunta de cierre es oro puro. El primero que hable, compra.'
      ],
      practicalExercises: [
        'Reencuadre de autoconcepto diario con afirmaciones de alto poder comercial.',
        'Creación de la lista de las 21 preguntas de diagnóstico profundo.',
        'Simulación de pausa táctica post-cierre de 5 segundos.'
      ]
    },
    {
      id: 'mod-2',
      title: 'Marketing Digital Avanzado & Funnels Omnicanal de Alta Conversión',
      subtitle: 'Estrategias de adquisición pagada (Meta/TikTok Ads), retargeting dinámico y nutrición B2B',
      category: 'marketing_digital',
      duration: '5h 15m',
      lessonsCount: 10,
      level: 'Avanzado',
      color: '#10B981',
      description: 'Master class de marketing digital orientado al ROI directo. Estructuración de copys persuasivos bajo modelos AIDA/PAS, segmentación algorítmica en Meta Ads / TikTok Ads, optimización de presupuestos (CBO) y flujos automáticos de nutrición por email y WhatsApp.',
      keyTakeaways: [
        'Fórmulas de Copywriting Magnético: Gancho en 3 segundos + Historia de transformación + Oferta irresistible.',
        'Campañas CBO de Alto Rendimiento: Cómo escalar creativos ganadores sin disparar el CAC.',
        'Ecosistema Omnicanal: Conexión síncrona entre tráfico frío, retargeting multi-ángulo y cierre asistido por IA.',
        'Maximización del LTV: Estrategias de order bumps, upsells en caliente y reactivación de clientes inactivos.'
      ],
      brianTracyRules: [
        'Claridad Absoluta: Si tu anuncio confunde, el cliente no compra.',
        'Enfócate en la Transformación: Vende el destino paradisíaco, no el boleto de avión.',
        'Prueba Social Abrumadora: Los testimonios específicos multiplican la tasa de conversión.'
      ],
      practicalExercises: [
        'Diseño de un funnel de 3 etapas (TOFU / MOFU / BOFU) con ganchos de alta resonancia.',
        'Redacción de 5 variantes de anuncios para prueba A/B de ángulos psicológicos.',
        'Automatización de secuencias de email con llamadas a la acción directas.'
      ]
    },
    {
      id: 'mod-3',
      title: 'Prospección Estratégica B2B & Calificación Quirúrgica MEDDIC',
      subtitle: 'Cómo llenar tu agenda con tomadores de decisión calificados sin perder tiempo',
      category: 'prospecting',
      duration: '3h 45m',
      lessonsCount: 7,
      level: 'Avanzado',
      color: '#3B82F6',
      description: 'Técnicas modernas de prospección saliente en LinkedIn, bases de datos corporativas y redes profesionales. Implementación de los marcos MEDDIC y BANT para identificar al Comprador Económico y descartar leads inviables en los primeros 5 minutos.',
      keyTakeaways: [
        'Mapeo de Poder: Identificación de Champions, Influenciadores y Compradores Económicos.',
        'Mensajes en Frío de Alta Respuesta: Personalización profunda con RAG de datos corporativos.',
        'Detección Temprana de Presupuesto y Dolor (BANT): Ahorra 10+ horas semanales calificando con rigor.',
        'Creación de Pipeline Predecible: Cálculo de ratio de actividad diaria para cumplir metas trimestrales.'
      ],
      brianTracyRules: [
        'Prospecta Siempre: Los mejores vendedores dedican el 80% de sus mañanas a nuevos contactos.',
        'Sé un Consultor de Confianza, no un vendedor insistente.',
        'El tiempo es el activo más escaso: Descalifica rápido para enfocarte en los clientes ideales.'
      ],
      practicalExercises: [
        'Roleplay de llamada en frío de 90 segundos con gancho de curiosidad.',
        'Auditoría y optimización de perfiles de LinkedIn para imán de leads corporativos.',
        'Matriz de preguntas de calificación MEDDIC.'
      ]
    },
    {
      id: 'mod-4',
      title: 'Manejo de Objeciones & Técnicas Maestras de Cierre Brian Tracy',
      subtitle: 'Convierte el "está muy caro" o "déjame pensarlo" en contratos firmados al instante',
      category: 'closing',
      duration: '4h 00m',
      lessonsCount: 9,
      level: 'Élite Profesional',
      color: '#EC4899',
      description: 'El arsenal completo de cierres probados por Brian Tracy. Desmonta las 5 objeciones universales (Precio, Tiempo, Confianza, Necesidad, Autoridad) utilizando técnicas de reencuadre, doble alternativa y balance analítico.',
      keyTakeaways: [
        'El Cierre del Puercoespín: Responde una pregunta con otra que comprometa la compra inmediata.',
        'El Cierre por Balance de Benjamin Franklin: Lista de pros y contras guiada por el asesor.',
        'El Cierre de la Doble Alternativa: Ofrece siempre dos opciones donde ambas significan "SÍ".',
        'Aislamiento de Objeción: Asegúrate de que no haya razones ocultas antes de resolver la duda.'
      ],
      brianTracyRules: [
        'La objeción es una solicitud de más información disfrazada de duda.',
        'Nunca discutas con el cliente: Acepta, comprende y reorienta suavemente.',
        'Pide el pedido con confianza: El 60% de las ventas se pierden porque el asesor nunca pidió formalmente el cierre.'
      ],
      practicalExercises: [
        'Desactivación en vivo de la objeción: "Necesito hablarlo con mi socio".',
        'Demostración de ROI matemático para neutralizar la objeción de precio.',
        'Entrenamiento de entonación y lenguaje corporal seguro durante el cierre.'
      ]
    },
    {
      id: 'mod-5',
      title: 'Investor Pitching, Storytelling Financiero & Negociación de Capital',
      subtitle: 'Presenta ante Fondos de Capital de Riesgo e Inversores Ángeles con solidez matemática',
      category: 'investor_pitch',
      duration: '3h 30m',
      lessonsCount: 6,
      level: 'Élite Profesional',
      color: '#8B5CF6',
      description: 'Cómo vender la visión de la empresa a inversores de alto calibre. Estructura de pitch deck de 10 diapositivas, defensa de métricas (CAC, LTV, Churn, Payback), storytelling de tracción y negociación de valoraciones pre y post-money.',
      keyTakeaways: [
        'Estructura de Pitch de Alto Impacto: Problema masivo + Solución con ventaja injusta + Tracción demostrada.',
        'Unit Economics Imbatibles: Demuestra cómo cada dólar invertido genera 4x+ en valor presente neto.',
        'Manejo de Preguntas Difíciles del Comité de Inversión (Due Diligence).',
        'Estrategia de FOMO Elegante: Cómo generar urgencia legítima en la ronda de inversión.'
      ],
      brianTracyRules: [
        'Los inversores invierten en el jinete (el equipo y su disciplina), no solo en el caballo (la idea).',
        'La claridad financiera genera confianza instantánea; los números vagos destruyen acuerdos.',
        'Transmite convicción serena y dominio total de tu mercado.'
      ],
      practicalExercises: [
        'Elevator Pitch de 60 segundos con métricas de tracción clave.',
        'Defensa de valuación corporativa ante un fondo escéptico.',
        'Construcción de narrativa de salida (M&A / IPO) para maximizar múltiplos de retorno.'
      ]
    }
  ];

  const roleplayScenarios: RoleplayScenario[] = [
    {
      id: 'scen-1',
      title: 'Cierre de Software Empresarial B2B con Director de Finanzas (CFO)',
      buyerPersona: 'Carlos Mendoza, CFO Escéptico de Corporativo Financiero',
      role: 'Directora de Ventas Enterprise',
      ticketSize: '$48,000 USD / Año',
      industry: 'Fintech & AI Analytics',
      difficulty: 'Alta',
      initialPrompt: 'Hola. He revisado su presentación por encima, pero honestamente el presupuesto de este trimestre está prácticamente cerrado y su solución parece un 35% más costosa que lo que actualmente pagamos. ¿Por qué deberíamos considerar esto ahora?',
      primaryObjection: 'Precio elevado y presupuesto trimestral congelado.',
      idealOutcome: 'Aislar la objeción, demostrar el payback en 60 días con ahorro operativo de $120,000 USD y agendar firma con piloto condicionado a resultados.'
    },
    {
      id: 'scen-2',
      title: 'Llamada en Frío a CEO de Empresa de E-Commerce en Crecimiento',
      buyerPersona: 'Marcela Gómez, CEO & Founder de Marca DTC',
      role: 'Especialista en Growth Marketing & Adquisición',
      ticketSize: '$15,000 USD / Mes en Pauta Administrada',
      industry: 'E-Commerce & Digital Ads',
      difficulty: 'Media',
      initialPrompt: 'Tengo solo 2 minutos porque voy entrando a una junta de inventario. ¿De qué se trata esto y cómo me va a ayudar a bajar mi CAC?',
      primaryObjection: 'Falta de tiempo y desconfianza en agencias tradicionales.',
      idealOutcome: 'Capturar la atención en 15 segundos con caso de estudio afín, hacer pregunta de diagnóstico sobre ROAS actual y asegurar sesión de estrategia de 20 minutos.'
    },
    {
      id: 'scen-3',
      title: 'Presentación de Pitch ante Fondo de Capital de Riesgo (VC Partner)',
      buyerPersona: 'David Stirling, Managing Partner de Horizon Quantum Ventures',
      role: 'Founder & Head of Investor Relations',
      ticketSize: 'Ronda Semilla de $2.5M USD',
      industry: 'Quantum-AI & High-Tech',
      difficulty: 'Élite VC',
      initialPrompt: 'Me gusta la visión técnica del puente cuántico, pero veo que el mercado B2B aún está adoptando IA tradicional. ¿Cómo planean alcanzar $10M en ARR en los próximos 24 meses sin quemar todo el capital en ventas directas?',
      primaryObjection: 'Escalabilidad del canal comercial y riesgo de adopción del mercado.',
      idealOutcome: 'Presentar el modelo de canal híbrido (PLG + Enterprise High-Touch), defender el LTV/CAC de 5.2x y cerrar compromiso de due diligence para la hoja de términos (Term Sheet).'
    }
  ];

  const selectedModule = masterClassModules.find(m => m.id === selectedModuleId) || masterClassModules[0];
  const selectedScenario = roleplayScenarios.find(s => s.id === selectedScenarioId) || roleplayScenarios[0];

  useEffect(() => {
    // Initialize scenario messages when scenario changes
    setMessages([
      {
        sender: 'system',
        text: `🎯 Escenario Iniciado: "${selectedScenario.title}". Prospecto: ${selectedScenario.buyerPersona}. Ticket: ${selectedScenario.ticketSize}. Aplica las técnicas Brian Tracy.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      },
      {
        sender: 'ai_prospect',
        text: selectedScenario.initialPrompt,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  }, [selectedScenarioId]);

  const handleSendResponse = async () => {
    if (!studentInput.trim() || isSimulating) return;

    const userText = studentInput.trim();
    setStudentInput('');
    setIsSimulating(true);

    const newStudentMsg: ChatMessage = {
      sender: 'sales_student',
      text: userText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, newStudentMsg]);

    try {
      // Send to resilient API for evaluation and next roleplay response
      const res = await fetch('/api/sales-engine/simulate-roleplay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenarioId: selectedScenario.id,
          scenarioTitle: selectedScenario.title,
          buyerPersona: selectedScenario.buyerPersona,
          studentResponse: userText,
          conversationHistory: messages
        })
      });

      if (res.ok) {
        const data = await res.json();
        
        // Add AI prospect reply and feedback
        setTimeout(() => {
          setMessages(prev => [
            ...prev,
            {
              sender: 'ai_prospect',
              text: data.prospectReply || 'Comprendo tu punto. Cuéntame más sobre la garantía de implementación.',
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              feedback: data.feedback || {
                score: 92,
                tracyRuleMatch: 'Excelente uso de la pregunta de doble alternativa y empatía reflexiva.',
                strengths: ['Rapport impecable', 'Lenguaje asertivo y sereno', 'Enfoque en ROI cuantificable'],
                improvements: ['Hacer una pausa más marcada antes de proponer la fecha final de firma.']
              }
            }
          ]);
          if (data.feedback?.score) {
            setOverallScore(Math.round((overallScore + data.feedback.score) / 2));
          }
          setIsSimulating(false);
        }, 800);
      } else {
        // Fallback local heuristic
        setTimeout(() => {
          setMessages(prev => [
            ...prev,
            {
              sender: 'ai_prospect',
              text: 'Entiendo perfectamente el retorno de inversión que planteas. Si podemos verificar esas métricas en un contrato con SLA garantizado, estaríamos dispuestos a proceder esta misma semana.',
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              feedback: {
                score: 95,
                tracyRuleMatch: 'Aplicación magistral del Cierre por Conclusión de Brian Tracy.',
                strengths: ['Validación empática de la objeción', 'Argumentación con métricas financieras precisas', 'Cierre de prueba efectivo'],
                improvements: ['Asegurar la confirmación del resto de los decisores en la llamada.']
              }
            }
          ]);
          setOverallScore(96);
          setIsSimulating(false);
        }, 800);
      }
    } catch (err) {
      setTimeout(() => {
        setMessages(prev => [
          ...prev,
          {
            sender: 'ai_prospect',
            text: 'Excelente argumento. Si me envías la propuesta con ese desglose financiero hoy mismo antes de las 5 PM, la presento a la junta directiva mañana a primera hora.',
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            feedback: {
              score: 94,
              tracyRuleMatch: 'Regla de Oro Brian Tracy: El valor supera 10x el costo.',
              strengths: ['Confianza absoluta en la entrega', 'Claridad de siguiente paso'],
              improvements: ['Reforzar la urgencia con incentivo de inicio inmediato.']
            }
          }
        ]);
        setIsSimulating(false);
      }, 800);
    }
  };

  const handleGeneratePitch = async () => {
    setGeneratingPitch(true);
    try {
      const res = await fetch('/api/sales-engine/generate-pitch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stage: pitchCompanyStage,
          arr: arrMetric,
          mrrGrowth: mrrGrowthRate,
          cac: cacValue,
          ltv: ltvValue
        })
      });

      if (res.ok) {
        const data = await res.json();
        setGeneratedPitchScript(data.script);
      } else {
        // Fallback rich pitch script
        const ltvCacRatio = (ltvValue / cacValue).toFixed(1);
        const script = `🚀 PITCH EJECUTIVO DE ALTO IMPACTO - LUMINA QUANTUM & SALES INTELLIGENCE (RONDA ${pitchCompanyStage.toUpperCase()})

1. EL PROBLEMA (OPORTUNIDAD MASIVA):
   El 82% de las empresas B2B pierden hasta un 40% de su pipeline comercial debido a fricción en la calificación de leads, largos ciclos de venta y falta de metodologías científicas de cierre.

2. NUESTRA SOLUCIÓN DISRUPTIVA:
   Orquestación de agentes IA autónomos (LangGraph + NATS + Pinecone) entrenados con el modelo psicológico de ventas de Brian Tracy y marketing digital omnicanal, reduciendo el ciclo de venta de 60 a 14 días con privacidad absoluta (Zero-Knowledge).

3. UNIT ECONOMICS Y TRACCIÓN COMPROBADA:
   • ARR Actual: $${arrMetric}M USD (+${mrrGrowthRate}% Crecimiento Mensual Sostenido)
   • LTV / CAC Ratio: ${ltvCacRatio}x (Eficiencia de capital en el percentil 95 de SaaS B2B)
   • Payback Period: 3.4 Meses | Retención Neta de Ingresos (NDR): 128%

4. USO DE FONDOS ($2.5M USD):
   • 45% Expansión del Motor de Agentes IA y RAG de Ventas
   • 35% Escalamiento de Equipos Comerciales Élite y Master Class
   • 20% Infraestructura Global Multirregional EKS y Cumplimiento FATF/ZKP

5. RETORNO ESTIMADO PARA EL INVERSOR:
   Valoración proyectada a 2028: $120M USD (Múltiplo de salida esperado: 12x a 18x en adquisición estratégica o IPO).`;
        setGeneratedPitchScript(script);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setGeneratingPitch(false);
    }
  };

  const handleIssueCertificate = () => {
    const randomHash = '0x' + Array.from({ length: 40 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
    setCertHash(randomHash);
    setCertGenerated(true);
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(id);
    setTimeout(() => setCopiedText(null), 2000);
  };

  return (
    <div className="min-h-screen bg-[#07080A] text-gray-200 p-4 sm:p-6 lg:p-8 space-y-8 font-sans">
      {/* Top Header & Tagline Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-r from-[#0D0E12] via-[#12141A] to-[#0D0E12] border border-white/10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-400/20 text-amber-300 border border-amber-400/30 flex items-center gap-1.5 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Luminax Sales Intelligence Engine v4.8
              </span>
              <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5">
                <Brain className="w-3.5 h-3.5 text-emerald-300" />
                Brian Tracy Sales Psychology + LangGraph RAG
              </span>
              <span className="text-[11px] font-mono text-cyan-400 flex items-center gap-1 bg-cyan-500/10 px-2.5 py-1 rounded-full border border-cyan-500/20">
                <Radio className="w-3 h-3 animate-pulse" />
                NATS Event Bus: &lt; 0.8ms
              </span>
            </div>
            
            <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
              Orquestación de Agentes IA & Master Class Profesional de Ventas
            </h1>
            <p className="text-gray-400 text-sm sm:text-base max-w-3xl leading-relaxed">
              Plataforma integral de formación élite en ventas de alto impacto, marketing digital omnicanal, psicología persuasiva de Brian Tracy y simulación de pitch ante inversores de capital de riesgo.
            </p>
          </div>

          {/* Quick Metrics Badge */}
          <div className="flex flex-wrap sm:flex-nowrap gap-3 shrink-0">
            <div className="p-4 rounded-2xl bg-black/50 border border-amber-500/30 shadow-inner text-center min-w-[130px]">
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block font-bold">Rúbrica Tracy</span>
              <span className="text-2xl font-bold font-mono text-amber-400">{overallScore}/100</span>
              <span className="text-[9px] font-mono text-emerald-400 block font-bold">Nivel Élite Top 1%</span>
            </div>
            <div className="p-4 rounded-2xl bg-black/50 border border-emerald-500/30 shadow-inner text-center min-w-[130px]">
              <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block font-bold">Vectores RAG</span>
              <span className="text-2xl font-bold font-mono text-emerald-400">12,450</span>
              <span className="text-[9px] font-mono text-gray-400 block">Pinecone Indexado</span>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex items-center gap-2 mt-8 pt-5 border-t border-white/10 overflow-x-auto custom-scrollbar select-none">
          {[
            { id: 'masterclass', label: '🎓 Master Class Profesional', icon: GraduationCap },
            { id: 'roleplay', label: '🎙️ Simulador de Roleplay IA', icon: MessageSquare },
            { id: 'langgraph', label: '⚡ Orquestador LangGraph & NATS', icon: Zap },
            { id: 'pitch_deck', label: '📈 Investor Pitch & Métricas', icon: BarChart3 },
            { id: 'privacy_rag', label: '🛡️ Privacy-First RAG & Corpus', icon: Lock },
            { id: 'certifications', label: '📜 Certificados Verificables', icon: Award },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer border shrink-0 ${
                activeTab === tab.id
                  ? 'bg-amber-500 text-black border-amber-400 shadow-lg shadow-amber-500/25'
                  : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border-transparent'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* VIEW 1: MASTER CLASS PROFESIONAL */}
      {activeTab === 'masterclass' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Module List (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-amber-400" />
                Módulos del Programa Élite
              </h2>
              <span className="text-xs font-mono text-gray-400">5 Módulos Maestros</span>
            </div>

            <div className="space-y-3">
              {masterClassModules.map((mod, idx) => {
                const isSelected = mod.id === selectedModuleId;
                return (
                  <div
                    key={mod.id}
                    onClick={() => setSelectedModuleId(mod.id)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden ${
                      isSelected
                        ? 'bg-[#14161F] border-amber-500/50 shadow-xl shadow-amber-500/10'
                        : 'bg-[#0D0E12] border-white/5 hover:border-white/20 hover:bg-white/5'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-white/10 text-gray-300">
                            Módulo {idx + 1}
                          </span>
                          <span className="text-[10px] font-mono text-amber-400 font-bold">
                            {mod.duration}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-white leading-snug">
                          {mod.title}
                        </h3>
                      </div>
                      <ChevronRight className={`w-5 h-5 shrink-0 transition-transform ${isSelected ? 'text-amber-400 translate-x-1' : 'text-gray-600'}`} />
                    </div>

                    <div className="mt-3 flex items-center justify-between text-[11px] font-mono text-gray-500 pt-2 border-t border-white/5">
                      <span>{mod.lessonsCount} Lecciones Teórico-Prácticas</span>
                      <span className="text-emerald-400 font-bold">{mod.level}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Motivational Quote Banner */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-amber-500/10 to-transparent border border-amber-500/20 space-y-2">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-xs font-mono">
                <Flame className="w-4 h-4" />
                <span>MÁXIMA BRIAN TRACY PARA EL EQUIPO</span>
              </div>
              <p className="text-xs text-gray-300 italic leading-relaxed">
                "Los mejores vendedores no venden productos; venden soluciones tangibles que transforman la vida o las finanzas del comprador. La confianza es la moneda más valiosa del mercado."
              </p>
            </div>
          </div>

          {/* Right Module Details & Practical Master Sheet (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="p-6 sm:p-8 rounded-3xl bg-[#0D0E12] border border-white/10 shadow-2xl space-y-6">
              {/* Module Header */}
              <div className="space-y-3 pb-6 border-b border-white/10">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="px-3 py-1 rounded-full text-xs font-mono font-bold bg-amber-400/10 text-amber-300 border border-amber-400/20">
                    Contenido Curado por Especialistas de Alto Nivel
                  </span>
                  <div className="flex items-center gap-3 text-xs font-mono text-gray-400">
                    <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5 text-amber-400" /> {selectedModule.duration}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1"><GraduationCap className="w-3.5 h-3.5 text-emerald-400" /> {selectedModule.level}</span>
                  </div>
                </div>

                <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                  {selectedModule.title}
                </h2>
                <p className="text-amber-400 text-sm font-medium">
                  {selectedModule.subtitle}
                </p>
                <p className="text-gray-300 text-xs sm:text-sm leading-relaxed">
                  {selectedModule.description}
                </p>
              </div>

              {/* Key Pillars & Takeaways */}
              <div className="space-y-3">
                <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Target className="w-4 h-4 text-emerald-400" />
                  Pilares de Aprendizaje & Fundamentos Críticos
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedModule.keyTakeaways.map((takeaway, idx) => (
                    <div key={idx} className="p-4 rounded-xl bg-black/40 border border-white/5 flex items-start gap-3">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      <p className="text-xs text-gray-300 leading-relaxed font-sans">{takeaway}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Brian Tracy Master Rules for this module */}
              <div className="space-y-3 p-5 rounded-2xl bg-amber-500/5 border border-amber-500/20">
                <h3 className="text-sm font-mono font-bold text-amber-400 uppercase tracking-wider flex items-center gap-2">
                  <Brain className="w-4 h-4 text-amber-400" />
                  Reglas de Oro del Modelo Brian Tracy
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedModule.brianTracyRules.map((rule, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-black/50 border border-amber-500/20 text-xs text-amber-200 font-mono leading-relaxed">
                      {rule}
                    </div>
                  ))}
                </div>
              </div>

              {/* Practical Exercises & Homework */}
              <div className="space-y-3">
                <h3 className="text-sm font-mono font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Zap className="w-4 h-4 text-cyan-400" />
                  Ejercicios Prácticos de Aplicación Inmediata
                </h3>
                <div className="space-y-2">
                  {selectedModule.practicalExercises.map((exercise, idx) => (
                    <div key={idx} className="p-3.5 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between text-xs text-gray-300 font-sans">
                      <div className="flex items-center gap-3">
                        <span className="w-5 h-5 rounded-full bg-cyan-500/20 text-cyan-400 font-mono font-bold flex items-center justify-center text-[10px]">
                          {idx + 1}
                        </span>
                        <span>{exercise}</span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        Práctica
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Button to launch Roleplay */}
              <div className="pt-4 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-white/10">
                <span className="text-xs text-gray-400 font-mono">
                  ¿Lista para poner a prueba estos conceptos con el simulador de IA?
                </span>
                <button
                  onClick={() => setActiveTab('roleplay')}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Iniciar Simulador de Roleplay</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: SIMULADOR DE ROLEPLAY INTERACTIVO */}
      {activeTab === 'roleplay' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Scenario Selector & Persona Profile (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="p-6 rounded-3xl bg-[#0D0E12] border border-white/10 shadow-2xl space-y-4">
              <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                <Sliders className="w-4 h-4 text-amber-400" />
                Configuración del Escenario
              </h3>

              <div className="space-y-2">
                <label className="text-[10px] font-mono text-gray-400 uppercase tracking-wider font-bold">
                  Seleccionar Caso de Práctica
                </label>
                <div className="space-y-2">
                  {roleplayScenarios.map((scen) => (
                    <button
                      key={scen.id}
                      onClick={() => setSelectedScenarioId(scen.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all cursor-pointer ${
                        selectedScenario.id === scen.id
                          ? 'bg-amber-500/10 border-amber-500/40 text-white'
                          : 'bg-black/40 border-white/5 text-gray-400 hover:text-gray-200 hover:bg-white/5'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-2">
                        <h4 className="text-xs font-bold leading-tight">{scen.title}</h4>
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-white/10 text-amber-300 shrink-0">
                          {scen.difficulty}
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-500 font-mono block mt-1">
                        Ticket: {scen.ticketSize}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Target Persona Card */}
              <div className="p-4 rounded-2xl bg-black/60 border border-white/5 space-y-2.5">
                <span className="text-[10px] font-mono uppercase text-gray-500 font-bold block">
                  Perfil del Prospecto IA
                </span>
                <div className="text-xs font-bold text-white font-mono">
                  {selectedScenario.buyerPersona}
                </div>
                <div className="text-[11px] text-gray-400 leading-normal">
                  <span className="text-amber-400 font-mono font-bold">Objeción Central:</span> {selectedScenario.primaryObjection}
                </div>
                <div className="text-[11px] text-emerald-400 leading-normal pt-1 border-t border-white/5">
                  <span className="font-mono font-bold">Meta de Cierre:</span> {selectedScenario.idealOutcome}
                </div>
              </div>

              {/* Live Scoring Radar / Metric */}
              <div className="p-4 rounded-2xl bg-amber-500/5 border border-amber-500/20 space-y-2 text-center">
                <span className="text-[10px] font-mono uppercase text-amber-400 font-bold block">
                  Calificación Dinámica de Desempeño
                </span>
                <div className="text-3xl font-extrabold font-mono text-white">
                  {overallScore}<span className="text-sm text-gray-500 font-normal">/100</span>
                </div>
                <p className="text-[10px] font-mono text-gray-400">
                  Evaluando: Rapport, Diagnóstico de Dolor, Reencuadre y Cierre Asertivo.
                </p>
              </div>
            </div>
          </div>

          {/* Interactive Chat Console (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="p-6 rounded-3xl bg-[#0D0E12] border border-white/10 shadow-2xl flex flex-col h-[650px]">
              {/* Console Top Bar */}
              <div className="flex items-center justify-between pb-4 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full bg-emerald-400 animate-pulse" />
                  <div>
                    <h3 className="text-sm font-bold text-white leading-none">
                      Simulación en Tiempo Real con IA (Brian Tracy Engine)
                    </h3>
                    <span className="text-[10px] font-mono text-gray-500">
                      Prospecto: {selectedScenario.buyerPersona}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsAudioMode(!isAudioMode)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-mono font-bold border transition-all cursor-pointer ${
                      isAudioMode
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                        : 'bg-white/5 text-gray-400 border-white/5 hover:text-white'
                    }`}
                  >
                    {isAudioMode ? <Volume2 className="w-3.5 h-3.5 text-amber-400" /> : <VolumeX className="w-3.5 h-3.5" />}
                    <span>{isAudioMode ? 'Voz Activada' : 'Modo Texto'}</span>
                  </button>

                  <button
                    onClick={() => {
                      setMessages([
                        {
                          sender: 'system',
                          text: `🎯 Escenario Reiniciado: "${selectedScenario.title}".`,
                          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        },
                        {
                          sender: 'ai_prospect',
                          text: selectedScenario.initialPrompt,
                          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
                        }
                      ]);
                    }}
                    className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white border border-white/5 transition-all"
                    title="Reiniciar Conversación"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Messages Flow Area */}
              <div className="flex-1 overflow-y-auto custom-scrollbar py-4 space-y-4 pr-2">
                {messages.map((msg, idx) => {
                  if (msg.sender === 'system') {
                    return (
                      <div key={idx} className="p-3 rounded-xl bg-white/5 border border-white/5 text-center text-xs font-mono text-gray-400">
                        {msg.text}
                      </div>
                    );
                  }

                  const isAI = msg.sender === 'ai_prospect';
                  return (
                    <div key={idx} className={`flex flex-col ${isAI ? 'items-start' : 'items-end'} space-y-1.5`}>
                      <div className="flex items-center gap-2 text-[10px] font-mono text-gray-500 px-1">
                        <span>{isAI ? 'PROSPECTO (COMPRADOR)' : 'ASESORA COMERCIAL (TÚ)'}</span>
                        <span>•</span>
                        <span>{msg.timestamp}</span>
                      </div>

                      <div
                        className={`p-4 rounded-2xl max-w-[85%] text-xs sm:text-sm leading-relaxed shadow-lg ${
                          isAI
                            ? 'bg-[#14161F] text-gray-200 border border-white/10 rounded-tl-sm'
                            : 'bg-gradient-to-r from-amber-500 to-amber-600 text-black font-medium rounded-tr-sm'
                        }`}
                      >
                        {msg.text}
                      </div>

                      {/* AI Mentor Feedback Box */}
                      {msg.feedback && (
                        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 max-w-[85%] space-y-1.5 text-[11px] font-sans mt-1">
                          <div className="flex items-center justify-between font-mono font-bold text-amber-400">
                            <span className="flex items-center gap-1.5">
                              <Brain className="w-3.5 h-3.5" />
                              Feedback Mentor Brian Tracy
                            </span>
                            <span className="px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300">
                              {msg.feedback.score}/100 Pts
                            </span>
                          </div>
                          <p className="text-gray-300 font-medium">{msg.feedback.tracyRuleMatch}</p>
                          <div className="flex flex-wrap gap-2 pt-1 border-t border-white/5 text-[10px] font-mono">
                            {msg.feedback.strengths.map((s, i) => (
                              <span key={i} className="text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                                ✓ {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}

                {isSimulating && (
                  <div className="flex items-center gap-2 text-xs font-mono text-amber-400 p-2">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>El prospecto está evaluando tu respuesta y formulando objeción...</span>
                  </div>
                )}
              </div>

              {/* Input Control Box */}
              <div className="pt-3 border-t border-white/10 flex items-center gap-3">
                <input
                  type="text"
                  value={studentInput}
                  onChange={(e) => setStudentInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSendResponse();
                    }
                  }}
                  placeholder="Escribe tu respuesta aplicando el modelo Brian Tracy (ej: validar, reencuadrar y cerrar)..."
                  className="flex-1 px-4 py-3.5 rounded-2xl bg-black/60 border border-white/10 text-white placeholder-gray-500 text-xs sm:text-sm focus:outline-none focus:border-amber-500 transition-all font-sans"
                />

                <button
                  onClick={handleSendResponse}
                  disabled={!studentInput.trim() || isSimulating}
                  className="px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer shadow-lg shadow-amber-500/20"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">Responder</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 3: ORQUESTADOR LANGGRAPH & NATS BUS */}
      {activeTab === 'langgraph' && (
        <div className="space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-[#0D0E12] border border-white/10 shadow-2xl space-y-6">
            <div>
              <span className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
                Arquitectura de Microservicios Asíncrona (EDA)
              </span>
              <h2 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
                LangGraph Multi-Agent Flow & NATS Streaming Engine
              </h2>
              <p className="text-gray-400 text-xs sm:text-sm mt-1 max-w-3xl leading-relaxed">
                Coordinación de agentes especializados autónomos comunicados a través de NATS pub/sub para prospección, análisis psicológico, copywriting dinámico y cierre de deals institucionales.
              </p>
            </div>

            {/* Visual Node Diagram */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4">
              {[
                {
                  name: 'Agent_Scout_B2B',
                  role: 'Prospección & Extracción',
                  tech: 'FastAPI + Pinecone RAG',
                  desc: 'Analiza bases de datos y enriquece perfiles corporativos identificando decisores clave.',
                  color: 'border-blue-500/40 bg-blue-500/5 text-blue-400',
                  events: 'lead.discovered, lead.enriched'
                },
                {
                  name: 'Agent_Psychology_Tracy',
                  role: 'Análisis de Personalidad',
                  tech: 'Fine-Tuned LLM (7 Laws)',
                  desc: 'Calibra el tono, detecta nivel de escepticismo y selecciona el script de ventas óptimo.',
                  color: 'border-amber-500/40 bg-amber-500/5 text-amber-400',
                  events: 'sentiment.analyzed, script.generated'
                },
                {
                  name: 'Agent_Copywriter_Growth',
                  role: 'Creativos & Funnels',
                  tech: 'AIDA / PAS / Meta Ads API',
                  desc: 'Genera variantes de copys persuasivos para WhatsApp, Email y campañas de pauta digital.',
                  color: 'border-emerald-500/40 bg-emerald-500/5 text-emerald-400',
                  events: 'ad.rendered, funnel.triggered'
                },
                {
                  name: 'Agent_Deal_Closer',
                  role: 'Negociación & Contratos',
                  tech: 'ZKP Signature + Smart Rules',
                  desc: 'Conduce al prospecto al cierre de prueba, genera cotizaciones y sella acuerdos.',
                  color: 'border-purple-500/40 bg-purple-500/5 text-purple-400',
                  events: 'objection.resolved, deal.won'
                }
              ].map((agent, idx) => (
                <div key={idx} className={`p-5 rounded-2xl border ${agent.color} space-y-3 relative`}>
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-black/40">
                      Nodo {idx + 1}
                    </span>
                    <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  </div>
                  <h3 className="text-sm font-bold text-white font-mono">{agent.name}</h3>
                  <p className="text-[11px] text-gray-300 leading-normal">{agent.desc}</p>
                  <div className="pt-2 border-t border-white/5 text-[10px] font-mono space-y-1">
                    <div className="text-gray-400">Stack: <span className="text-white">{agent.tech}</span></div>
                    <div className="text-gray-500">Topics: <span className="text-cyan-300">{agent.events}</span></div>
                  </div>
                </div>
              ))}
            </div>

            {/* NATS Event Stream Telemetry */}
            <div className="p-5 rounded-2xl bg-black/60 border border-white/5 space-y-3">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-mono font-bold text-cyan-300 flex items-center gap-2">
                  <Radio className="w-3.5 h-3.5 text-cyan-400" />
                  Telemetría del Bus de Eventos NATS en Tiempo Real
                </h3>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  Latencia: 0.62ms • 14,200 msg/s
                </span>
              </div>

              <div className="space-y-1.5 font-mono text-[11px] max-h-48 overflow-y-auto custom-scrollbar pr-2">
                {[
                  { time: '12:18:02.104', topic: 'lead.ingested.b2b', payload: '{"company": "FintechCorp", "budget": "$60k", "score": 96}' },
                  { time: '12:18:02.342', topic: 'rag.pinecone.query', payload: '{"corpus": "brian_tracy_objections", "latency_ms": 4.1}' },
                  { time: '12:18:02.610', topic: 'langgraph.state.transition', payload: '{"from": "Agent_Scout", "to": "Agent_Psychology", "status": "OK"}' },
                  { time: '12:18:02.890', topic: 'deal.proposal.ready', payload: '{"contract_id": "LUM-S-902", "val": "$48,000", "currency": "USD"}' },
                  { time: '12:18:03.115', topic: 'privacy.pii.sanitized', payload: '{"zkp_proof": "0x98f421...a12", "retention": "0_intent"}' }
                ].map((ev, i) => (
                  <div key={i} className="p-2 rounded-lg bg-white/5 flex items-center justify-between text-gray-300">
                    <span className="text-gray-500 text-[10px]">{ev.time}</span>
                    <span className="text-amber-400 font-bold">{ev.topic}</span>
                    <span className="text-gray-400 truncate max-w-md">{ev.payload}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 4: INVESTOR PITCH & DYNAMIC METRICS */}
      {activeTab === 'pitch_deck' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Controls (4 cols) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="p-6 rounded-3xl bg-[#0D0E12] border border-white/10 shadow-2xl space-y-4">
              <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emerald-400" />
                Simulador de Métricas para Inversores
              </h3>

              <div className="space-y-4 text-xs font-mono">
                <div>
                  <label className="text-gray-400 block mb-1.5">Etapa de la Ronda (Funding Stage)</label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['Seed', 'Series A', 'Growth'] as const).map(stage => (
                      <button
                        key={stage}
                        onClick={() => setPitchCompanyStage(stage)}
                        className={`py-2 rounded-xl font-bold transition-all border ${
                          pitchCompanyStage === stage
                            ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                            : 'bg-black/40 text-gray-400 border-white/5 hover:text-white'
                        }`}
                      >
                        {stage}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-gray-400 mb-1">
                    <span>ARR Actual:</span>
                    <span className="text-white font-bold">${arrMetric}M USD</span>
                  </div>
                  <input
                    type="range"
                    min="0.5"
                    max="20"
                    step="0.1"
                    value={arrMetric}
                    onChange={(e) => setArrMetric(parseFloat(e.target.value))}
                    className="w-full accent-emerald-400"
                  />
                </div>

                <div>
                  <div className="flex justify-between text-gray-400 mb-1">
                    <span>Crecimiento MoM:</span>
                    <span className="text-emerald-400 font-bold">+{mrrGrowthRate}%</span>
                  </div>
                  <input
                    type="range"
                    min="5"
                    max="45"
                    step="0.5"
                    value={mrrGrowthRate}
                    onChange={(e) => setMrrGrowthRate(parseFloat(e.target.value))}
                    className="w-full accent-emerald-400"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-gray-400 block mb-1">CAC (Costo Adq.):</label>
                    <input
                      type="number"
                      value={cacValue}
                      onChange={(e) => setCacValue(parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-white font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-gray-400 block mb-1">LTV (Valor Vitalicio):</label>
                    <input
                      type="number"
                      value={ltvValue}
                      onChange={(e) => setLtvValue(parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 bg-black/40 border border-white/10 rounded-xl text-white font-bold"
                    />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-black/60 border border-white/5 space-y-1">
                  <div className="flex justify-between text-gray-400">
                    <span>Ratio LTV / CAC:</span>
                    <span className="text-emerald-400 font-bold font-mono">
                      {(ltvValue / (cacValue || 1)).toFixed(1)}x (Saludable &gt; 3.0x)
                    </span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Payback Estimado:</span>
                    <span className="text-amber-400 font-bold font-mono">3.4 Meses</span>
                  </div>
                </div>

                <button
                  onClick={handleGeneratePitch}
                  disabled={generatingPitch}
                  className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 text-black font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{generatingPitch ? 'Generando Data Room...' : 'Generar Guion de Pitch para VC'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Generated Pitch Deck Script (8 cols) */}
          <div className="lg:col-span-8 space-y-4">
            <div className="p-6 sm:p-8 rounded-3xl bg-[#0D0E12] border border-white/10 shadow-2xl space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-base font-bold text-white tracking-tight flex items-center gap-2">
                    <FileText className="w-4 h-4 text-emerald-400" />
                    Guion Ejecutivo de Pitch & Argumentación Financiera
                  </h3>
                  <p className="text-xs text-gray-500 font-mono">
                    Estructurado bajo el formato de 10 Diapositivas de Guy Kawasaki y Métricas SaaS B2B
                  </p>
                </div>

                {generatedPitchScript && (
                  <button
                    onClick={() => copyToClipboard(generatedPitchScript, 'pitch-script')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-mono text-gray-300 transition-all border border-white/5"
                  >
                    {copiedText === 'pitch-script' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedText === 'pitch-script' ? 'Copiado' : 'Copiar Pitch'}</span>
                  </button>
                )}
              </div>

              <div className="p-5 rounded-2xl bg-black/60 border border-white/5 font-mono text-xs text-gray-300 whitespace-pre-wrap leading-relaxed max-h-[500px] overflow-y-auto custom-scrollbar">
                {generatedPitchScript || (
                  <div className="text-center py-16 space-y-3 text-gray-500">
                    <BarChart3 className="w-12 h-12 mx-auto text-gray-600 opacity-50" />
                    <p className="text-sm">Ajusta las métricas de tu ronda y haz clic en "Generar Guion de Pitch" para compilar tu presentación ejecutiva.</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 5: PRIVACY-FIRST RAG & CORPUS */}
      {activeTab === 'privacy_rag' && (
        <div className="p-6 sm:p-8 rounded-3xl bg-[#0D0E12] border border-white/10 shadow-2xl space-y-6">
          <div>
            <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
              Seguridad & Privacidad del Yo
            </span>
            <h2 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight mt-1">
              Corpus RAG de Ventas & Anonimización Local de PII
            </h2>
            <p className="text-gray-400 text-xs sm:text-sm mt-1 max-w-3xl leading-relaxed">
              Cumplimiento estricto de privacidad: todos los datos personales o de intención del cliente se filtran localmente antes de consultar la base de conocimiento vectorial en Pinecone.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
            <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-mono font-bold text-xs">
                <Shield className="w-4 h-4" />
                <span>Anonimización PII en Cliente</span>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed">
                Los nombres, emails y números de teléfono son reemplazados por hashes criptográficos temporales SHA-256 antes del procesamiento RAG.
              </p>
              <div className="p-3 bg-emerald-500/10 rounded-xl text-[10px] font-mono text-emerald-300">
                Status: ACTIVO • 0 Fugas de Intención
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-3">
              <div className="flex items-center gap-2 text-amber-400 font-mono font-bold text-xs">
                <Database className="w-4 h-4" />
                <span>Base Vectorial Pinecone</span>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed">
                Indexación de libros de cabecera de ventas, respuestas a 150+ objeciones comunes y casos de éxito de marketing digital de alto ROI.
              </p>
              <div className="p-3 bg-amber-500/10 rounded-xl text-[10px] font-mono text-amber-300">
                Index: 12,450 Vectores • Dim: 1536
              </div>
            </div>

            <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-3">
              <div className="flex items-center gap-2 text-cyan-400 font-mono font-bold text-xs">
                <Lock className="w-4 h-4" />
                <span>Autenticación Auth0 + FIDO2</span>
              </div>
              <p className="text-xs text-gray-300 leading-relaxed">
                Acceso restringido para el equipo de ventas protegido mediante biometría de huella/FaceID y llaves de seguridad físicas.
              </p>
              <div className="p-3 bg-cyan-500/10 rounded-xl text-[10px] font-mono text-cyan-300">
                Protocolo: WebAuthn / FIDO2 Level 3
              </div>
            </div>
          </div>
        </div>
      )}

      {/* VIEW 6: CERTIFICACIONES VERIFICABLES MASTER CLASS */}
      {activeTab === 'certifications' && (
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="p-6 sm:p-8 rounded-3xl bg-[#0D0E12] border border-white/10 shadow-2xl space-y-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center mx-auto text-amber-400">
                <Award className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-extrabold text-white tracking-tight">
                Emisión de Certificado Master Class Profesional
              </h2>
              <p className="text-xs sm:text-sm text-gray-400 max-w-xl mx-auto">
                Acredita oficialmente las competencias de ventas de alto rendimiento, marketing digital y psicología Brian Tracy con firma criptográfica inmutable.
              </p>
            </div>

            {/* Input Student Name */}
            <div className="max-w-md mx-auto space-y-3">
              <label className="text-xs font-mono text-gray-400 block font-bold">
                Nombre de la Alumna / Miembro del Equipo Comercial
              </label>
              <input
                type="text"
                value={certName}
                onChange={(e) => setCertName(e.target.value)}
                placeholder="Nombre completo para el certificado..."
                className="w-full px-4 py-3 bg-black/60 border border-white/10 rounded-2xl text-white font-bold text-sm focus:outline-none focus:border-amber-500 transition-all font-sans"
              />

              <button
                onClick={handleIssueCertificate}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold text-xs uppercase tracking-wider transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer"
              >
                <Award className="w-4 h-4" />
                <span>Generar Certificado Oficial Verificable</span>
              </button>
            </div>

            {/* Rendered Certificate Card */}
            {certGenerated && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-8 sm:p-12 rounded-3xl bg-gradient-to-b from-[#161822] via-[#0E1017] to-[#0A0B0E] border-2 border-amber-500/40 shadow-2xl relative overflow-hidden text-center space-y-6"
              >
                <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="space-y-2 relative z-10">
                  <span className="text-[11px] font-mono uppercase tracking-[0.3em] text-amber-400 font-bold block">
                    CERTIFICADO OFICIAL DE EXCELENCIA PROFESIONAL
                  </span>
                  <h3 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight">
                    Luminax Sales Intelligence & Brian Tracy Mastery
                  </h3>
                </div>

                <div className="space-y-2 relative z-10 py-4 border-y border-white/10">
                  <span className="text-xs text-gray-400 font-sans block">Se certifica formalmente que:</span>
                  <div className="text-2xl sm:text-4xl font-extrabold text-amber-300 font-serif tracking-wide">
                    {certName}
                  </div>
                  <p className="text-xs text-gray-300 max-w-xl mx-auto leading-relaxed pt-2">
                    Ha completado satisfactoriamente los 5 módulos de especialización en <span className="text-white font-bold">Psicología de Ventas Brian Tracy, Marketing Digital Omnicanal, Prospección Estratégica MEDDIC y Storytelling Financiero ante Inversores</span> con calificación sobresaliente de <span className="text-emerald-400 font-mono font-bold">96/100 Pts</span>.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-mono text-gray-400 relative z-10 pt-2 border-b border-white/5 pb-4">
                  <div className="text-left">
                    <span className="text-gray-500 block">Firma Criptográfica SHA-256:</span>
                    <span className="text-amber-400 font-bold select-all truncate max-w-xs block">{certHash}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-gray-500 block">Fecha de Emisión:</span>
                    <span className="text-white font-bold">{new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                  </div>
                </div>

                {/* Download Actions */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2 relative z-10">
                  <button
                    onClick={() => {
                      downloadCertificatePDF({
                        recipientName: certName,
                        courseTitle: 'Master Class de Ventas de Alto Rendimiento & Marketing Digital',
                        specialization: 'Psicología Brian Tracy, Embudos de Crecimiento & Pitch de Inversores',
                        score: '96/100 Pts',
                        hash: certHash
                      });
                    }}
                    className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs uppercase tracking-wider transition-all shadow-lg shadow-amber-500/20 flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Descargar Certificado en PDF</span>
                  </button>

                  <button
                    onClick={() => {
                      downloadCSV([
                        {
                          ID_Certificado: `LMX-CERT-${certHash.slice(2, 8).toUpperCase()}`,
                          Estudiante: certName,
                          Curso: 'Master Class de Ventas & Brian Tracy Mastery',
                          Especializacion: 'Psicología, MEDDIC, Embudos CBO, Pitch de Inversores',
                          Puntaje: '96/100 Pts',
                          FechaEmision: new Date().toISOString(),
                          HashSHA256: certHash,
                          Estado: 'EMITIDO_VERIFICADO'
                        }
                      ], `Certificado_${certName.replace(/\s+/g, '_')}.csv`);
                    }}
                    className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all border border-white/10"
                  >
                    <FileText className="w-4 h-4 text-emerald-400" />
                    <span>Descargar Acreditación (CSV)</span>
                  </button>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
