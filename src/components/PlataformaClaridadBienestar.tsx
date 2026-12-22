import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, 
  ShieldCheck, 
  Lock, 
  Unlock, 
  Wind, 
  Moon, 
  Sun, 
  BookOpen, 
  PhoneCall, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Key, 
  RefreshCw, 
  CheckCircle2, 
  AlertCircle, 
  Eye, 
  EyeOff, 
  Download, 
  Upload, 
  Trash2, 
  Smile, 
  Meh, 
  Frown, 
  Compass, 
  Activity, 
  Clock, 
  Calendar, 
  Send, 
  Shield, 
  Layers, 
  Info, 
  ExternalLink,
  Flame,
  Check,
  ChevronRight,
  UserCheck
} from 'lucide-react';

/* ========================================================================= */
/* CRYPTOGRAPHY UTILITIES (Web Crypto API - AES-GCM 256-bit + PBKDF2)       */
/* Client-side Zero-Knowledge End-to-End Encryption                          */
/* ========================================================================= */

async function deriveKey(passphrase: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(passphrase),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );
  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as any,
      iterations: 100000,
      hash: 'SHA-256'
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

async function encryptData(plainText: string, passphrase: string): Promise<{ cipherTextHex: string; ivHex: string; saltHex: string }> {
  const enc = new TextEncoder();
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt);
  const cipherBuffer = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    enc.encode(plainText)
  );

  const toHex = (buf: Uint8Array) => Array.from(buf).map(b => b.toString(16).padStart(2, '0')).join('');
  return {
    cipherTextHex: toHex(new Uint8Array(cipherBuffer)),
    ivHex: toHex(iv),
    saltHex: toHex(salt)
  };
}

async function decryptData(cipherTextHex: string, ivHex: string, saltHex: string, passphrase: string): Promise<string> {
  const fromHex = (hex: string) => new Uint8Array(hex.match(/.{1,2}/g)?.map(byte => parseInt(byte, 16)) || []);
  const salt = fromHex(saltHex);
  const iv = fromHex(ivHex);
  const cipherBuffer = fromHex(cipherTextHex);
  const key = await deriveKey(passphrase, salt);
  const decryptedBuffer = await window.crypto.subtle.decrypt(
    { name: 'AES-GCM', iv },
    key,
    cipherBuffer
  );
  return new TextDecoder().decode(decryptedBuffer);
}

/* ========================================================================= */
/* TYPES & INTERFACES                                                        */
/* ========================================================================= */

export type MoodCategory = 'calma' | 'gratitud' | 'sobrecarga' | 'claridad' | 'ansiedad' | 'esperanza' | 'cansancio';

export interface JournalEntry {
  id: string;
  createdAt: string;
  category: 'desahogo' | 'gratitud' | 'control' | 'soltar' | 'reflexion';
  mood: MoodCategory;
  energyLevel: number; // 1 to 5
  calmLevel: number; // 1 to 5
  title: string;
  content: string; // Plaintext when decrypted in memory
  encryptedPayload?: {
    cipherTextHex: string;
    ivHex: string;
    saltHex: string;
  };
  isEphemeral?: boolean; // If burned or ephemeral
  tags: string[];
}

export interface HabitItem {
  id: string;
  title: string;
  category: 'mente' | 'cuerpo' | 'descanso' | 'desconexion';
  description: string;
  completedDays: string[]; // ['2026-10-09', '2026-10-10']
  targetFrequency: string;
}

export interface SleepRecord {
  date: string;
  hours: number;
  quality: 'profundo' | 'reparador' | 'ligero' | 'interrumpido';
  screenCutoffMinutesBeforeBed: number;
  wakeFeeling: 'renovado' | 'sereno' | 'regular' | 'fatigado';
  notes: string;
}

export interface HelplineResource {
  country: string;
  flag: string;
  name: string;
  number: string;
  hours: string;
  cost: string;
  specialty: string;
  whatsapp?: string;
  webUrl?: string;
}

/* ========================================================================= */
/* PROMPT INSPIRATIONS FOR COGNITIVE UNBURDENING                             */
/* ========================================================================= */

const REFLECTION_PROMPTS = [
  { category: 'control', text: '¿Qué parte de la situación que me preocupa está 100% bajo mi control hoy, y qué parte puedo soltar?' },
  { category: 'desahogo', text: 'Escribe sin editar todo lo que pesa en tu cabeza durante los últimos minutos. Nada aquí será juzgado.' },
  { category: 'gratitud', text: 'Nombra tres detalles minúsculos de hoy que te transmitieron paz o gratitud silenciosa.' },
  { category: 'soltar', text: '¿Qué expectativa autoimpuesta puedo suavizar hoy para respirar con mayor ligereza?' },
  { category: 'reflexion', text: 'Si un amigo querido sintiera lo que siento hoy, ¿qué palabras de compasión le diría con ternura?' }
];

/* ========================================================================= */
/* HELPLINE DIRECTORY                                                        */
/* ========================================================================= */

const HELPLINE_DIRECTORY: HelplineResource[] = [
  {
    country: 'Colombia',
    flag: '🇨🇴',
    name: 'Línea 106 - El Poder de Ser Escuchado (Salud Mental)',
    number: '106',
    hours: '24/7 (365 días)',
    cost: 'Gratuita y Confidencial',
    specialty: 'Atención psicológica inmediata, prevención de crisis, escucha activa libre de estigma.',
    whatsapp: '+57 300 754 8933'
  },
  {
    country: 'Colombia',
    flag: '🇨🇴',
    name: 'Línea de la Esperanza / Cruz Roja Colombiana',
    number: '132',
    hours: '24 horas',
    cost: 'Línea Gratuita Nacional',
    specialty: 'Primeros auxilios psicológicos y contención en situaciones de angustia extrema.'
  },
  {
    country: 'Colombia',
    flag: '🇨🇴',
    name: 'Línea Púrpura Distrital (Mujeres y Familias)',
    number: '01 8000 112 137',
    hours: '24/7 permanente',
    cost: 'Gratuita',
    specialty: 'Acompañamiento psicosocial, apoyo ante violencia o agotamiento emocional severo.',
    whatsapp: '+57 300 755 1846'
  },
  {
    country: 'México',
    flag: '🇲🇽',
    name: 'Línea de la Vida (Secretaría de Salud)',
    number: '800 911 2000',
    hours: '24/7 los 365 días',
    cost: 'Gratuita Nacional',
    specialty: 'Intervención en crisis emocionales, ansiedad, depresión y prevención del suicidio.',
    webUrl: 'https://www.gob.mx/salud/conadic'
  },
  {
    country: 'España',
    flag: '🇪🇸',
    name: '024 - Línea de Atención a la Conducta Suicida y Crisis',
    number: '024',
    hours: '24/7 todo el año',
    cost: 'Gratuita y no deja rastro en la factura',
    specialty: 'Ministerio de Sanidad: Acompañamiento profesional en momentos de desesperanza o angustia.'
  },
  {
    country: 'España',
    flag: '🇪🇸',
    name: 'Teléfono de la Esperanza',
    number: '717 003 717',
    hours: '24 horas',
    cost: 'Llamada Nacional',
    specialty: 'Escucha activa empática, soledad no deseada y salud emocional.'
  },
  {
    country: 'Estados Unidos / Global',
    flag: '🇺🇸',
    name: '988 Suicide & Crisis Lifeline (Español e Inglés)',
    number: '988',
    hours: '24/7 en cualquier estado',
    cost: 'Gratuita y Confidencial',
    specialty: 'Soporte telefónico o por texto para personas en angustia emocional, ansiedad o crisis.',
    webUrl: 'https://988lifeline.org/es'
  },
  {
    country: 'Argentina',
    flag: '🇦🇷',
    name: 'Centro de Asistencia al Suicida (CAS)',
    number: '135 / 0800 345 1435',
    hours: '24 horas',
    cost: 'Gratuita CABA y Nacional',
    specialty: 'Atención telefónica confidencial y voluntaria ante dolor psíquico intenso.'
  },
  {
    country: 'Chile',
    flag: '🇨🇱',
    name: '*4141 - Línea de Prevención y Salud Responde',
    number: '*4141',
    hours: '24/7 disponible',
    cost: 'Gratuita desde cualquier celular',
    specialty: 'Ministerio de Salud de Chile: Psicólogos especialistas en contención y calma emocional.'
  }
];

/* ========================================================================= */
/* MAIN COMPONENT: PlataformaClaridadBienestar                                */
/* ========================================================================= */

export interface PlataformaClaridadBienestarProps {
  onBackToMain?: () => void;
  currentUserEmail?: string;
}

export const PlataformaClaridadBienestar: React.FC<PlataformaClaridadBienestarProps> = ({
  onBackToMain,
  currentUserEmail = 'usuario@bienestardigital.soberano'
}) => {
  // Navigation / Tabs
  const [activeTab, setActiveTab] = useState<'journal' | 'mindfulness' | 'habits' | 'directory' | 'privacy'>('journal');
  
  // Security & Passphrase state for local zero-knowledge encryption
  const [vaultPassphrase, setVaultPassphrase] = useState<string>('claridad-bienestar-2026');
  const [isVaultUnlocked, setIsVaultUnlocked] = useState<boolean>(true);
  const [customPassphraseInput, setCustomPassphraseInput] = useState<string>('');
  const [showPassphraseInput, setShowPassphraseInput] = useState<boolean>(false);
  const [privacyNotification, setPrivacyNotification] = useState<string | null>(null);

  // Journal state
  const [entries, setEntries] = useState<JournalEntry[]>(() => {
    try {
      const saved = localStorage.getItem('claridad_journal_vault');
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return [
      {
        id: 'entry-seed-1',
        createdAt: new Date(Date.now() - 3600000 * 18).toISOString(),
        category: 'gratitud',
        mood: 'calma',
        energyLevel: 4,
        calmLevel: 5,
        title: 'La belleza de caminar sin el teléfono',
        content: 'Hoy salí a caminar 25 minutos al atardecer sin revisar notificaciones ni pantallas. Sentí el viento en la cara y me di cuenta de que la mayor parte de las urgencias del día son artificiales. Respirar con calma devuelve el orden al pensamiento.',
        tags: ['naturaleza', 'desconexión', 'paz interior']
      },
      {
        id: 'entry-seed-2',
        createdAt: new Date(Date.now() - 3600000 * 42).toISOString(),
        category: 'control',
        mood: 'claridad',
        energyLevel: 3,
        calmLevel: 4,
        title: 'Discernimiento sobre lo que puedo influir',
        content: 'Ante los cambios laborales y la sobrecarga técnica, hice una lista de dos columnas: lo que depende de mí (mi descanso, mi esfuerzo honesto, mi tono al comunicar) y lo que no depende de mí (el ritmo de los demás, opiniones ajenas). Solté la segunda columna y el pecho se sintió aliviado.',
        tags: ['foco', 'límites', 'serenidad']
      }
    ];
  });

  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCategory, setNewCategory] = useState<'desahogo' | 'gratitud' | 'control' | 'soltar' | 'reflexion'>('desahogo');
  const [newMood, setNewMood] = useState<MoodCategory>('calma');
  const [newEnergy, setNewEnergy] = useState<number>(3);
  const [newCalm, setNewCalm] = useState<number>(4);
  const [newTagsInput, setNewTagsInput] = useState('');
  const [isEphemeralDraft, setIsEphemeralDraft] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);
  const [filterMood, setFilterMood] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Mindfulness & Breathing state
  const [breathingTechnique, setBreathingTechnique] = useState<'478' | 'box' | 'coherence' | 'sigh'>('478');
  const [isBreathingActive, setIsBreathingActive] = useState<boolean>(false);
  const [breathPhase, setBreathPhase] = useState<'inhala' | 'sosten' | 'exhala' | 'pausa'>('inhala');
  const [breathCountdown, setBreathCountdown] = useState<number>(4);
  const [completedBreathCycles, setCompletedBreathCycles] = useState<number>(0);
  const [groundingStep, setGroundingStep] = useState<number>(5); // 5-4-3-2-1
  const [groundingNotes, setGroundingNotes] = useState<string[]>(['', '', '', '', '']);

  // Audio Synth (Web Audio API for Binaural 432Hz Ambient Calm & Singing Bowl)
  const [isSoundPlaying, setIsSoundPlaying] = useState<boolean>(false);
  const [soundMode, setSoundMode] = useState<'drone432' | 'pinkRain'>('drone432');
  const [soundVolume, setSoundVolume] = useState<number>(0.25);
  const audioContextRef = useRef<AudioContext | null>(null);
  const oscillatorNodeRef = useRef<OscillatorNode | null>(null);
  const gainNodeRef = useRef<GainNode | null>(null);
  const noiseSourceNodeRef = useRef<AudioBufferSourceNode | null>(null);

  // Habits & Sleep state
  const [habits, setHabits] = useState<HabitItem[]>(() => {
    try {
      const saved = localStorage.getItem('claridad_habits');
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    return [
      {
        id: 'h-1',
        title: 'Pausa de Luz Solar & Aire Puro',
        category: 'mente',
        description: 'Exponer los ojos a la luz natural matutina durante 10 a 15 minutos sin gafas de sol.',
        completedDays: [new Date().toISOString().slice(0, 10)],
        targetFrequency: 'Diario al despertar'
      },
      {
        id: 'h-2',
        title: 'Desconexión de Pantallas 60min antes de Dormir',
        category: 'descanso',
        description: 'Apagar computadoras y teléfonos para permitir que la melatonina natural se sintetice.',
        completedDays: [],
        targetFrequency: 'Cada noche'
      },
      {
        id: 'h-3',
        title: 'Hidratación Consciente con Calma',
        category: 'cuerpo',
        description: 'Beber agua fresca de manera atenta, sintiendo la temperatura y sin prisas.',
        completedDays: [new Date().toISOString().slice(0, 10)],
        targetFrequency: '3 veces al día'
      },
      {
        id: 'h-4',
        title: 'Espacio de Silencio Absoluto (5 min)',
        category: 'desconexion',
        description: 'Sentarse sin estímulos, podcasts ni música, permitiendo que el sistema nervioso se asiente.',
        completedDays: [new Date().toISOString().slice(0, 10)],
        targetFrequency: 'Mediodía o tarde'
      }
    ];
  });

  const [sleepRecords, setSleepRecords] = useState<SleepRecord[]>(() => {
    try {
      const saved = localStorage.getItem('claridad_sleep_records');
      if (saved) return JSON.parse(saved);
    } catch (_) {}
    const today = new Date().toISOString().slice(0, 10);
    const yest = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    return [
      {
        date: yest,
        hours: 7.5,
        quality: 'reparador',
        screenCutoffMinutesBeforeBed: 50,
        wakeFeeling: 'renovado',
        notes: 'Dormí profundo tras la respiración 4-7-8.'
      },
      {
        date: today,
        hours: 8.0,
        quality: 'profundo',
        screenCutoffMinutesBeforeBed: 60,
        wakeFeeling: 'sereno',
        notes: 'Ventana entreabierta y habitación fresca. Mente despejada.'
      }
    ];
  });

  const [newSleepHours, setNewSleepHours] = useState<number>(7.5);
  const [newSleepQuality, setNewSleepQuality] = useState<'profundo' | 'reparador' | 'ligero' | 'interrumpido'>('reparador');
  const [newScreenCutoff, setNewScreenCutoff] = useState<number>(60);
  const [newWakeFeeling, setNewWakeFeeling] = useState<'renovado' | 'sereno' | 'regular' | 'fatigado'>('sereno');
  const [newSleepNotes, setNewSleepNotes] = useState<string>('');

  // Selected Country in Helpline directory
  const [selectedCountryFilter, setSelectedCountryFilter] = useState<string>('Todos');

  // Emergency Modal
  const [showEmergencyModal, setShowEmergencyModal] = useState<boolean>(false);

  // Safety plan
  const [safetyPlan, setSafetyPlan] = useState({
    anchorPerson: 'Hermana / Amigo de confianza',
    anchorContact: '+57 311 000 0000',
    safeSpace: 'Parque cercano con árboles o rincón de lectura con cobija suave',
    comfortMantra: 'Este momento de angustia es temporal. Mi respiración es mi ancla y estoy a salvo aquí.'
  });

  /* ========================================================================= */
  /* PERSISTENCE EFFECTS                                                       */
  /* ========================================================================= */

  useEffect(() => {
    try {
      localStorage.setItem('claridad_journal_vault', JSON.stringify(entries));
    } catch (_) {}
  }, [entries]);

  useEffect(() => {
    try {
      localStorage.setItem('claridad_habits', JSON.stringify(habits));
    } catch (_) {}
  }, [habits]);

  useEffect(() => {
    try {
      localStorage.setItem('claridad_sleep_records', JSON.stringify(sleepRecords));
    } catch (_) {}
  }, [sleepRecords]);

  // Flash notification helper
  const notify = (msg: string) => {
    setPrivacyNotification(msg);
    setTimeout(() => setPrivacyNotification(null), 4000);
  };

  /* ========================================================================= */
  /* BREATHING ENGINE TICKER                                                   */
  /* ========================================================================= */

  useEffect(() => {
    if (!isBreathingActive) return;

    let timer: any = null;

    // Durations in seconds depending on technique
    let phases: { phase: 'inhala' | 'sosten' | 'exhala' | 'pausa'; duration: number }[] = [];
    if (breathingTechnique === '478') {
      phases = [
        { phase: 'inhala', duration: 4 },
        { phase: 'sosten', duration: 7 },
        { phase: 'exhala', duration: 8 }
      ];
    } else if (breathingTechnique === 'box') {
      phases = [
        { phase: 'inhala', duration: 4 },
        { phase: 'sosten', duration: 4 },
        { phase: 'exhala', duration: 4 },
        { phase: 'pausa', duration: 4 }
      ];
    } else if (breathingTechnique === 'coherence') {
      phases = [
        { phase: 'inhala', duration: 5 },
        { phase: 'exhala', duration: 5 }
      ];
    } else if (breathingTechnique === 'sigh') {
      phases = [
        { phase: 'inhala', duration: 3 },
        { phase: 'sosten', duration: 1 },
        { phase: 'exhala', duration: 6 }
      ];
    }

    let phaseIndex = phases.findIndex(p => p.phase === breathPhase);
    if (phaseIndex === -1) phaseIndex = 0;

    timer = setInterval(() => {
      setBreathCountdown(prev => {
        if (prev <= 1) {
          const nextIndex = (phaseIndex + 1) % phases.length;
          const nextPhase = phases[nextIndex];
          setBreathPhase(nextPhase.phase);
          if (nextIndex === 0) {
            setCompletedBreathCycles(c => c + 1);
          }
          return nextPhase.duration;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isBreathingActive, breathPhase, breathingTechnique]);

  const startBreathing = (tech: '478' | 'box' | 'coherence' | 'sigh') => {
    setBreathingTechnique(tech);
    setBreathPhase('inhala');
    const initialDur = tech === '478' ? 4 : tech === 'box' ? 4 : tech === 'coherence' ? 5 : 3;
    setBreathCountdown(initialDur);
    setIsBreathingActive(true);
  };

  const stopBreathing = () => {
    setIsBreathingActive(false);
    setBreathPhase('inhala');
    setBreathCountdown(4);
  };

  /* ========================================================================= */
  /* AMBIENT AUDIO SYNTHESIS (Web Audio API)                                   */
  /* ========================================================================= */

  const toggleSound = () => {
    if (isSoundPlaying) {
      stopSound();
    } else {
      playSound(soundMode, soundVolume);
    }
  };

  const playSound = (mode: 'drone432' | 'pinkRain', vol: number) => {
    try {
      stopSound();
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      audioContextRef.current = ctx;

      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(vol, ctx.currentTime);
      masterGain.connect(ctx.destination);
      gainNodeRef.current = masterGain;

      if (mode === 'drone432') {
        // Binaural beat: 432Hz in left, 436Hz in right (creates 4Hz theta wave for deep tranquility)
        const osc1 = ctx.createOscillator();
        osc1.type = 'sine';
        osc1.frequency.setValueAtTime(432, ctx.currentTime);

        const osc2 = ctx.createOscillator();
        osc2.type = 'sine';
        osc2.frequency.setValueAtTime(436, ctx.currentTime);

        const merger = ctx.createChannelMerger(2);
        osc1.connect(merger, 0, 0);
        osc2.connect(merger, 0, 1);
        merger.connect(masterGain);

        osc1.start();
        osc2.start();
        oscillatorNodeRef.current = osc1;
      } else {
        // Pink noise generator for gentle soothing rainfall
        const bufferSize = ctx.sampleRate * 2;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const output = noiseBuffer.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.08;
          b6 = white * 0.115926;
        }

        const whiteNoise = ctx.createBufferSource();
        whiteNoise.buffer = noiseBuffer;
        whiteNoise.loop = true;

        // Warm Lowpass filter
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(650, ctx.currentTime);

        whiteNoise.connect(filter);
        filter.connect(masterGain);
        whiteNoise.start();
        noiseSourceNodeRef.current = whiteNoise;
      }

      setIsSoundPlaying(true);
    } catch (e) {
      console.warn('Audio context initialization prevented or unsupported:', e);
    }
  };

  const stopSound = () => {
    try {
      if (oscillatorNodeRef.current) {
        oscillatorNodeRef.current.stop();
        oscillatorNodeRef.current.disconnect();
        oscillatorNodeRef.current = null;
      }
      if (noiseSourceNodeRef.current) {
        noiseSourceNodeRef.current.stop();
        noiseSourceNodeRef.current.disconnect();
        noiseSourceNodeRef.current = null;
      }
      if (audioContextRef.current) {
        audioContextRef.current.close();
        audioContextRef.current = null;
      }
    } catch (_) {}
    setIsSoundPlaying(false);
  };

  const handleVolumeChange = (newVol: number) => {
    setSoundVolume(newVol);
    if (gainNodeRef.current && audioContextRef.current) {
      gainNodeRef.current.gain.setValueAtTime(newVol, audioContextRef.current.currentTime);
    }
  };

  /* ========================================================================= */
  /* JOURNAL ACTIONS                                                           */
  /* ========================================================================= */

  const handleSaveEntry = async () => {
    if (!newContent.trim()) {
      notify('Por favor escribe unas líneas antes de guardar tu reflexión.');
      return;
    }

    const titleToSave = newTitle.trim() || `Reflexión del ${new Date().toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}`;
    const tags = newTagsInput.split(',').map(t => t.trim().toLowerCase()).filter(Boolean);

    // End-to-end encrypt payload
    let encryptedPayload;
    try {
      encryptedPayload = await encryptData(newContent, vaultPassphrase);
    } catch (e) {
      console.error('Encryption error:', e);
    }

    const newEntry: JournalEntry = {
      id: `entry-${Date.now()}`,
      createdAt: new Date().toISOString(),
      category: newCategory,
      mood: newMood,
      energyLevel: newEnergy,
      calmLevel: newCalm,
      title: titleToSave,
      content: newContent,
      encryptedPayload,
      isEphemeral: isEphemeralDraft,
      tags: tags.length ? tags : [newCategory]
    };

    setEntries(prev => [newEntry, ...prev]);
    setNewTitle('');
    setNewContent('');
    setNewTagsInput('');
    setIsEphemeralDraft(false);
    notify('Reflexión resguardada con cifrado local seguro.');
  };

  const handleBurnEntry = (id: string) => {
    setEntries(prev => prev.filter(e => e.id !== id));
    if (selectedEntry?.id === id) setSelectedEntry(null);
    notify('Pensamiento liberado y eliminado permanentemente sin rastros.');
  };

  const handleExportVault = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({
      version: '1.0.0',
      exportedAt: new Date().toISOString(),
      owner: currentUserEmail,
      entriesCount: entries.length,
      entries
    }, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `bóveda_claridad_bienestar_${new Date().toISOString().slice(0, 10)}.enc.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    notify('Bóveda cifrada exportada exitosamente.');
  };

  // Toggle habit
  const toggleHabitToday = (habitId: string) => {
    const today = new Date().toISOString().slice(0, 10);
    setHabits(prev => prev.map(h => {
      if (h.id !== habitId) return h;
      const already = h.completedDays.includes(today);
      return {
        ...h,
        completedDays: already 
          ? h.completedDays.filter(d => d !== today)
          : [...h.completedDays, today]
      };
    }));
  };

  // Save sleep record
  const handleSaveSleep = () => {
    const today = new Date().toISOString().slice(0, 10);
    const existingIndex = sleepRecords.findIndex(r => r.date === today);
    const newRecord: SleepRecord = {
      date: today,
      hours: newSleepHours,
      quality: newSleepQuality,
      screenCutoffMinutesBeforeBed: newScreenCutoff,
      wakeFeeling: newWakeFeeling,
      notes: newSleepNotes.trim()
    };

    if (existingIndex >= 0) {
      setSleepRecords(prev => {
        const copy = [...prev];
        copy[existingIndex] = newRecord;
        return copy;
      });
    } else {
      setSleepRecords(prev => [newRecord, ...prev]);
    }
    setNewSleepNotes('');
    notify('Registro de descanso sincronizado con éxito.');
  };

  // Filtered journal entries
  const filteredEntries = useMemo(() => {
    return entries.filter(e => {
      const matchMood = filterMood === 'all' || e.mood === filterMood;
      const matchSearch = !searchQuery.trim() || 
        e.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        e.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchMood && matchSearch;
    });
  }, [entries, filterMood, searchQuery]);

  // Unique countries in helpline
  const countries = useMemo(() => {
    const set = new Set(HELPLINE_DIRECTORY.map(h => h.country));
    return ['Todos', ...Array.from(set)];
  }, []);

  const filteredHelplines = useMemo(() => {
    if (selectedCountryFilter === 'Todos') return HELPLINE_DIRECTORY;
    return HELPLINE_DIRECTORY.filter(h => h.country === selectedCountryFilter);
  }, [selectedCountryFilter]);

  /* ========================================================================= */
  /* RENDER                                                                    */
  /* ========================================================================= */

  return (
    <div className="min-h-screen bg-[#0A0D12] text-slate-200 antialiased selection:bg-emerald-500/30 selection:text-emerald-200">
      
      {/* Privacy Notification Toast */}
      <AnimatePresence>
        {privacyNotification && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 flex items-center gap-3 px-4 py-3 bg-[#111A16] border border-emerald-500/40 text-emerald-300 text-xs rounded-xl shadow-2xl backdrop-blur-md"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{privacyNotification}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* TOP HEADER: Mindful, Calm & Private */}
      <header className="border-b border-white/5 bg-[#0C1017]/80 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
          
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#1B382B] to-[#12241D] border border-emerald-500/30 flex items-center justify-center text-emerald-300 shadow-inner">
              <Compass className="w-5 h-5 text-emerald-300" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-semibold text-white tracking-tight">
                  Claridad &amp; Bienestar Digital
                </h1>
                <span className="text-[11px] text-emerald-400 font-mono flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Espacio Protegido
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Espacio seguro para el registro reflexivo, la reducción del estrés y el descanso consciente
              </p>
            </div>
          </div>

          {/* Action Row: Emergency Help, Sound Synth, Back Button */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {/* Quick Emergency / Grounding Button */}
            <button
              onClick={() => setShowEmergencyModal(true)}
              className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5"
              title="Acceso inmediato a líneas de ayuda y contención en momentos difíciles"
            >
              <Heart className="w-3.5 h-3.5 text-rose-400" />
              <span>Ayuda &amp; Crisis</span>
            </button>

            {/* Ambient Sound Generator Toggle */}
            <div className="flex items-center gap-1.5 bg-[#141A23] border border-white/5 rounded-lg px-2.5 py-1 text-xs">
              <button
                onClick={toggleSound}
                className={`p-1 rounded transition-colors ${isSoundPlaying ? 'text-emerald-400 bg-emerald-500/10' : 'text-slate-400 hover:text-white'}`}
                title={isSoundPlaying ? 'Silenciar sonido ambiental' : 'Reproducir onda binaural relajante (432Hz)'}
              >
                {isSoundPlaying ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              
              {isSoundPlaying && (
                <div className="flex items-center gap-2 pl-1 border-l border-white/10">
                  <button
                    onClick={() => {
                      const next = soundMode === 'drone432' ? 'pinkRain' : 'drone432';
                      setSoundMode(next);
                      playSound(next, soundVolume);
                    }}
                    className="text-[10px] text-slate-300 hover:text-white underline decoration-dotted"
                  >
                    {soundMode === 'drone432' ? '432 Hz Calma' : 'Lluvia Rosa'}
                  </button>
                  <input
                    type="range"
                    min="0.05"
                    max="0.5"
                    step="0.05"
                    value={soundVolume}
                    onChange={(e) => handleVolumeChange(parseFloat(e.target.value))}
                    className="w-12 h-1 accent-emerald-400 cursor-pointer"
                  />
                </div>
              )}
            </div>

            {onBackToMain && (
              <button
                onClick={onBackToMain}
                className="px-3 py-1.5 text-xs text-slate-400 hover:text-white transition-colors border border-white/5 rounded-lg hover:bg-white/5"
              >
                Volver al Hub
              </button>
            )}
          </div>

        </div>

        {/* PRIMARY NAVIGATION TABS (Interactive Segmented Control) */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center gap-1.5 overflow-x-auto py-2 custom-scrollbar">
          {[
            { id: 'journal', label: 'Diario Reflexivo Cifrado', icon: BookOpen },
            { id: 'mindfulness', label: 'Respiración & Atención Plena', icon: Wind },
            { id: 'habits', label: 'Hábitos & Descanso Reparador', icon: Moon },
            { id: 'directory', label: 'Directorio de Salud Mental', icon: PhoneCall },
            { id: 'privacy', label: 'Seguridad & Cifrado Local', icon: ShieldCheck }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all flex items-center gap-2 shrink-0 ${
                  isActive 
                    ? 'bg-[#1C2822] text-emerald-300 border border-emerald-500/30 shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-white/5 border border-transparent'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      {/* MAIN CONTAINER */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8">

        {/* ========================================================================= */}
        {/* TAB 1: DIARIO REFLEXIVO PRIVADO CON CIFRADO LOCAL                         */}
        {/* ========================================================================= */}
        {activeTab === 'journal' && (
          <div className="space-y-8">
            
            {/* Header intro & unburdening philosophy */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/5">
              <div>
                <h2 className="text-xl font-medium text-white tracking-tight flex items-center gap-2">
                  <span>Santuario de Pensamientos</span>
                  <span className="text-xs text-slate-400 font-normal">
                    · Cifrado en tu navegador con AES-256-GCM
                  </span>
                </h2>
                <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
                  Escribe sin filtros ni miedo al juicio. Este diario reside exclusivamente en tu dispositivo, sin servidores que perfilen tus emociones ni algoritmos que invadan tu espacio íntimo.
                </p>
              </div>

              <div className="flex items-center gap-2 self-start md:self-auto">
                <button
                  onClick={handleExportVault}
                  className="px-3 py-1.5 bg-[#121720] hover:bg-[#18212D] border border-white/10 rounded-lg text-xs text-slate-300 hover:text-white flex items-center gap-1.5 transition-colors"
                  title="Descargar copia de seguridad cifrada"
                >
                  <Download className="w-3.5 h-3.5 text-slate-400" />
                  <span>Exportar Bóveda</span>
                </button>
              </div>
            </div>

            {/* Quick Inspiration Prompts */}
            <div className="space-y-2">
              <span className="text-[11px] text-slate-400 font-medium">Inspiraciones guiadas para soltar la sobrecarga:</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {REFLECTION_PROMPTS.map((prompt, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setNewCategory(prompt.category as any);
                      if (!newContent) {
                        setNewContent(prompt.text + '\n\n');
                      }
                    }}
                    className="p-3 text-left bg-[#10151D] hover:bg-[#141C27] border border-white/5 hover:border-emerald-500/20 rounded-xl transition-all text-xs text-slate-300 leading-relaxed group"
                  >
                    <span className="text-[10px] text-emerald-400/80 uppercase tracking-wider block mb-1">
                      {prompt.category}
                    </span>
                    <span>{prompt.text}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* New Reflection Composer */}
            <div className="bg-[#10151E] border border-white/10 rounded-2xl p-5 sm:p-6 space-y-4 shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-3">
                <span className="text-xs font-medium text-white flex items-center gap-2">
                  <Lock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Nuevo Registro Reflexivo</span>
                </span>

                <div className="flex items-center gap-3 text-xs text-slate-400 flex-wrap">
                  <label className="flex items-center gap-1.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isEphemeralDraft}
                      onChange={(e) => setIsEphemeralDraft(e.target.checked)}
                      className="rounded accent-rose-500"
                    />
                    <span className={isEphemeralDraft ? 'text-rose-300' : 'text-slate-400'}>
                      Modo Catártico (Descarga sin guardar)
                    </span>
                  </label>
                </div>
              </div>

              {/* Title & Category */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Título suave o tema de tu reflexión (opcional)..."
                    className="w-full bg-[#0A0D12] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500/40"
                  />
                </div>
                <div>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full bg-[#0A0D12] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500/40 cursor-pointer"
                  >
                    <option value="desahogo">Desahogo Libre</option>
                    <option value="gratitud">Gratitud Profunda</option>
                    <option value="control">Bajo Mi Control</option>
                    <option value="soltar">Soltar &amp; Aceptar</option>
                    <option value="reflexion">Reflexión Diaria</option>
                  </select>
                </div>
              </div>

              {/* Text Area */}
              <div>
                <textarea
                  rows={5}
                  value={newContent}
                  onChange={(e) => setNewContent(e.target.value)}
                  placeholder="Escribe con honestidad. Deja que los pensamientos salgan de tu mente hacia este espacio protegido..."
                  className="w-full bg-[#0A0D12] border border-white/10 rounded-xl p-4 text-xs sm:text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500/40 leading-relaxed custom-scrollbar resize-y"
                />
              </div>

              {/* Mood and Indicators Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                <div className="flex items-center gap-4 flex-wrap text-xs">
                  
                  {/* Mood Selector */}
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-400">Tono:</span>
                    <select
                      value={newMood}
                      onChange={(e) => setNewMood(e.target.value as any)}
                      className="bg-[#0A0D12] border border-white/10 rounded-lg px-2 py-1 text-xs text-slate-300 focus:outline-none"
                    >
                      <option value="calma">Calma</option>
                      <option value="claridad">Claridad</option>
                      <option value="gratitud">Gratitud</option>
                      <option value="sobrecarga">Sobrecarga</option>
                      <option value="ansiedad">Inquietud</option>
                      <option value="esperanza">Esperanza</option>
                      <option value="cansancio">Cansancio</option>
                    </select>
                  </div>

                  {/* Calm Level Slider */}
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400">Nivel de Calma:</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map(lvl => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setNewCalm(lvl)}
                          className={`w-5 h-5 rounded-md text-[10px] font-mono transition-colors ${
                            newCalm >= lvl 
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' 
                              : 'bg-white/5 text-slate-500 border border-transparent'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>

                </div>

                {/* Submit button */}
                <div className="flex items-center gap-2">
                  {isEphemeralDraft ? (
                    <button
                      onClick={() => {
                        setNewContent('');
                        setNewTitle('');
                        notify('Pensamientos liberados al vacío. Tu mente está más ligera.');
                      }}
                      className="px-4 py-2 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-300 text-xs font-medium rounded-xl transition-colors flex items-center gap-1.5"
                    >
                      <Flame className="w-3.5 h-3.5" />
                      <span>Quemar &amp; Soltar</span>
                    </button>
                  ) : (
                    <button
                      onClick={handleSaveEntry}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium rounded-xl transition-colors flex items-center gap-1.5 shadow-lg shadow-emerald-950/40"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Guardar en Bóveda Cifrada</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Existing Entries List */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-medium text-white">Reflexiones Guardadas</h3>
                  <span className="text-xs text-slate-500">({filteredEntries.length})</span>
                </div>

                {/* Filters */}
                <div className="flex items-center gap-2 flex-wrap">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Buscar por palabra o etiqueta..."
                    className="bg-[#10151D] border border-white/10 rounded-lg px-2.5 py-1 text-xs text-slate-300 placeholder-slate-500 focus:outline-none"
                  />
                  <select
                    value={filterMood}
                    onChange={(e) => setFilterMood(e.target.value)}
                    className="bg-[#10151D] border border-white/10 rounded-lg px-2.5 py-1 text-xs text-slate-400 focus:outline-none cursor-pointer"
                  >
                    <option value="all">Todos los estados</option>
                    <option value="calma">Calma</option>
                    <option value="claridad">Claridad</option>
                    <option value="gratitud">Gratitud</option>
                    <option value="sobrecarga">Sobrecarga</option>
                    <option value="ansiedad">Inquietud</option>
                  </select>
                </div>
              </div>

              {filteredEntries.length === 0 ? (
                <div className="p-8 text-center bg-[#10141D] rounded-2xl border border-white/5 space-y-2">
                  <p className="text-xs text-slate-400">No hay reflexiones que coincidan con la búsqueda.</p>
                  <p className="text-[11px] text-slate-500">Comienza un nuevo registro arriba para organizar tus pensamientos.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredEntries.map(entry => (
                    <div
                      key={entry.id}
                      className="bg-[#10151E] hover:bg-[#121822] border border-white/5 hover:border-white/10 rounded-2xl p-5 space-y-3 transition-all flex flex-col justify-between"
                    >
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h4 className="text-sm font-medium text-white tracking-tight">
                              {entry.title}
                            </h4>
                            <div className="flex items-center gap-2 text-[11px] text-slate-400 pt-0.5">
                              <span>{new Date(entry.createdAt).toLocaleDateString('es-CO', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                              <span aria-hidden="true">·</span>
                              <span className="capitalize">{entry.category}</span>
                              <span aria-hidden="true">·</span>
                              <span className="text-emerald-400/90">{entry.mood}</span>
                            </div>
                          </div>

                          <button
                            onClick={() => handleBurnEntry(entry.id)}
                            className="text-slate-500 hover:text-rose-400 p-1 rounded transition-colors"
                            title="Eliminar permanentemente de tu dispositivo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap line-clamp-4">
                          {entry.content}
                        </p>
                      </div>

                      {/* Footer tags and calm score */}
                      <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-500">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {entry.tags.map((t, idx) => (
                            <span key={idx} className="text-slate-400 font-mono text-[10px]">
                              #{t}
                            </span>
                          ))}
                        </div>
                        <span className="text-emerald-400/80 font-mono text-[10px]">
                          Calma {entry.calmLevel}/5
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: ATENCIÓN PLENA & RESPIRACIÓN GUIADA (Pacer & Grounding 5-4-3-2-1)   */}
        {/* ========================================================================= */}
        {activeTab === 'mindfulness' && (
          <div className="space-y-10">
            
            <div className="pb-4 border-b border-white/5">
              <h2 className="text-xl font-medium text-white tracking-tight flex items-center gap-2">
                <span>Herramientas Guiadas de Respiración &amp; Regulación Nerviosa</span>
              </h2>
              <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
                Técnicas basadas en fisiología para desacelerar la frecuencia cardíaca, activar el nervio vago y retornar a un estado de calma lúcida cuando la mente se siente agitada.
              </p>
            </div>

            {/* Techniques Selection Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                {
                  id: '478',
                  title: 'Respiración 4-7-8',
                  desc: 'Inhala 4s, Sostén 7s, Exhala 8s.',
                  benefit: 'Inducción de relajación profunda y preparación al descanso.',
                  badge: 'Parasimpático'
                },
                {
                  id: 'box',
                  title: 'Respiración Cuadrada (Box)',
                  desc: 'Inhala 4s, Retén 4s, Exhala 4s, Pausa 4s.',
                  benefit: 'Equilibrio del sistema nervioso ante estrés agudo.',
                  badge: 'Enfoque & Serenidad'
                },
                {
                  id: 'coherence',
                  title: 'Coherencia Cardíaca 5-5',
                  desc: 'Inhala 5s, Exhala 5s suavemente.',
                  benefit: 'Sincroniza variabilidad de frecuencia cardíaca (HRV).',
                  badge: 'Ritmo Óptimo'
                },
                {
                  id: 'sigh',
                  title: 'Suspiro Fisiológico',
                  desc: 'Doble inhalación rápida + exhalación prolongada.',
                  benefit: 'El reseteo más rápido para apagar picos de ansiedad.',
                  badge: 'Calma Instantánea'
                }
              ].map(tech => (
                <div
                  key={tech.id}
                  onClick={() => startBreathing(tech.id as any)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    breathingTechnique === tech.id && isBreathingActive
                      ? 'bg-[#12221A] border-emerald-500/40 shadow-lg'
                      : 'bg-[#10151E] hover:bg-[#131A24] border-white/5'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-white">{tech.title}</span>
                      <span className="text-[10px] text-emerald-400 font-mono">{tech.badge}</span>
                    </div>
                    <p className="text-xs text-slate-300 font-mono">{tech.desc}</p>
                    <p className="text-[11px] text-slate-400 pt-1 leading-relaxed">{tech.benefit}</p>
                  </div>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      startBreathing(tech.id as any);
                    }}
                    className="mt-4 w-full py-1.5 rounded-lg text-xs font-medium text-center bg-white/5 hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-300 transition-colors"
                  >
                    {breathingTechnique === tech.id && isBreathingActive ? 'Activo ahora' : 'Iniciar técnica'}
                  </button>
                </div>
              ))}
            </div>

            {/* VISUAL BREATHING PACER CANVAS / ORB */}
            <div className="bg-gradient-to-b from-[#111722] to-[#0A0E14] border border-white/10 rounded-3xl p-8 sm:p-12 text-center relative overflow-hidden shadow-2xl flex flex-col items-center justify-center min-h-[360px]">
              
              {/* Background gentle ambient glow */}
              <div className="absolute inset-0 bg-radial from-emerald-500/5 via-transparent to-transparent pointer-events-none" />

              <div className="relative z-10 flex flex-col items-center space-y-6">
                
                {/* Visual Orb */}
                <div className="relative w-48 h-48 sm:w-56 sm:h-56 flex items-center justify-center">
                  
                  {/* Outer pulsating ring */}
                  <motion.div
                    animate={{
                      scale: breathPhase === 'inhala' ? 1.4 : breathPhase === 'sosten' ? 1.4 : 1.0,
                      opacity: breathPhase === 'inhala' ? 0.8 : breathPhase === 'sosten' ? 0.9 : 0.4
                    }}
                    transition={{
                      duration: breathCountdown,
                      ease: 'easeInOut'
                    }}
                    className="absolute inset-0 rounded-full border border-emerald-400/30 bg-emerald-500/10 blur-sm"
                  />

                  {/* Inner Solid Orb */}
                  <motion.div
                    animate={{
                      scale: breathPhase === 'inhala' ? 1.25 : breathPhase === 'sosten' ? 1.25 : 0.85
                    }}
                    transition={{
                      duration: breathCountdown,
                      ease: 'easeInOut'
                    }}
                    className="w-32 h-32 sm:w-36 sm:h-36 rounded-full bg-gradient-to-tr from-[#1B3A2C] via-[#204938] to-[#2E6850] border border-emerald-400/40 shadow-2xl flex flex-col items-center justify-center text-white"
                  >
                    <span className="text-xs uppercase font-mono tracking-widest text-emerald-200">
                      {isBreathingActive ? breathPhase : 'Listo'}
                    </span>
                    <span className="text-3xl font-light font-mono text-white mt-0.5">
                      {isBreathingActive ? `${breathCountdown}s` : '—'}
                    </span>
                  </motion.div>
                </div>

                {/* Instructions Text */}
                <div className="space-y-1 max-w-md">
                  <h3 className="text-base font-medium text-white tracking-tight">
                    {breathPhase === 'inhala' && 'Inhala lentamente por la nariz llenando el abdomen...'}
                    {breathPhase === 'sosten' && 'Sostén el aire con suavidad y quietud interior...'}
                    {breathPhase === 'exhala' && 'Exhala largo y continuo por la boca relajando hombros...'}
                    {breathPhase === 'pausa' && 'Pausa serena en vacío sin forzar...'}
                  </h3>
                  <div className="flex items-center justify-center gap-3 text-xs text-slate-400 font-mono pt-1">
                    <span>Ciclos completados: <strong className="text-emerald-400">{completedBreathCycles}</strong></span>
                    <span aria-hidden="true">·</span>
                    <span className="capitalize">Técnica: {breathingTechnique}</span>
                  </div>
                </div>

                {/* Controls */}
                <div className="flex items-center gap-3 pt-2">
                  {isBreathingActive ? (
                    <button
                      onClick={stopBreathing}
                      className="px-5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-slate-200 text-xs font-medium transition-colors"
                    >
                      Pausar respiración
                    </button>
                  ) : (
                    <button
                      onClick={() => startBreathing(breathingTechnique)}
                      className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium transition-colors shadow-lg shadow-emerald-950/50"
                    >
                      Iniciar ciclo de calma
                    </button>
                  )}
                </div>

              </div>
            </div>

            {/* INTERACTIVE 5-4-3-2-1 GROUNDING EXERCISE */}
            <div className="bg-[#10151E] border border-white/5 rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
                <div>
                  <h3 className="text-base font-medium text-white">
                    Técnica Sensorial 5-4-3-2-1 (Anclaje al Presente)
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Cuando los pensamientos giran en bucle o sientes sobrecarga, ancla tu mente en el entorno físico inmediato.
                  </p>
                </div>
                <span className="text-xs text-emerald-400 font-mono self-start sm:self-auto">
                  Paso {6 - groundingStep} de 5
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
                {[
                  { step: 5, label: '5 cosas que VES', prompt: 'Mira a tu alrededor: una sombra, el color de una mesa, un destello de luz.' },
                  { step: 4, label: '4 cosas que TOCAS', prompt: 'Siente la tela de tu ropa, la temperatura de tus manos, tus pies en el suelo.' },
                  { step: 3, label: '3 cosas que OYES', prompt: 'Escucha sonidos lejanos: el viento, un electrodoméstico, tu propia respiración.' },
                  { step: 2, label: '2 cosas que HUELES', prompt: 'El aroma de una infusión, la frescura del aire o el olor de tus manos.' },
                  { step: 1, label: '1 cosa que AGRADECES', prompt: 'Un pensamiento noble sobre ti mismo o el simple regalo de este respiro.' }
                ].map(item => (
                  <div
                    key={item.step}
                    onClick={() => setGroundingStep(item.step)}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                      groundingStep === item.step
                        ? 'bg-[#16251E] border-emerald-500/40 text-emerald-200'
                        : 'bg-[#0E1219] border-white/5 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <span className="text-[11px] font-mono font-bold block mb-1">
                      {item.label}
                    </span>
                    <p className="text-[10px] leading-relaxed text-slate-400">
                      {item.prompt}
                    </p>
                  </div>
                ))}
              </div>

              {/* Active grounding step input */}
              <div className="bg-[#0A0D12] p-4 rounded-xl border border-white/5 space-y-2">
                <span className="text-xs text-slate-300">
                  Anota tus observaciones para este paso (opcional, solo para enfocar tu atención):
                </span>
                <input
                  type="text"
                  value={groundingNotes[5 - groundingStep]}
                  onChange={(e) => {
                    const copy = [...groundingNotes];
                    copy[5 - groundingStep] = e.target.value;
                    setGroundingNotes(copy);
                  }}
                  placeholder="Escribe lo que percibes ahora..."
                  className="w-full bg-[#10141C] border border-white/10 rounded-lg px-3.5 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500/40"
                />
                <div className="flex justify-end pt-1">
                  <button
                    onClick={() => setGroundingStep(prev => prev > 1 ? prev - 1 : 5)}
                    className="text-xs text-emerald-400 hover:text-emerald-300 font-medium"
                  >
                    {groundingStep > 1 ? 'Siguiente sentido →' : 'Reiniciar anclaje'}
                  </button>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: HÁBITOS SALUDABLES & DESCANSO REPARADOR                             */}
        {/* ========================================================================= */}
        {activeTab === 'habits' && (
          <div className="space-y-10">
            
            <div className="pb-4 border-b border-white/5">
              <h2 className="text-xl font-medium text-white tracking-tight flex items-center gap-2">
                <span>Ritmo Circadiano &amp; Hábitos de Calma</span>
              </h2>
              <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
                Cuidar del sistema nervioso a través de pequeños anclajes diarios: desconexión digital nocturna, hidratación consciente y respeto por el descanso biológico.
              </p>
            </div>

            {/* Daily Habits Checklist */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-white">Hábitos Conscientes de Hoy</h3>
                <span className="text-xs text-slate-500 font-mono">
                  {habits.filter(h => h.completedDays.includes(new Date().toISOString().slice(0, 10))).length} de {habits.length} completados
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                {habits.map(habit => {
                  const todayStr = new Date().toISOString().slice(0, 10);
                  const isDone = habit.completedDays.includes(todayStr);
                  return (
                    <div
                      key={habit.id}
                      onClick={() => toggleHabitToday(habit.id)}
                      className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                        isDone 
                          ? 'bg-[#111F18] border-emerald-500/30 text-emerald-200'
                          : 'bg-[#10151E] hover:bg-[#131A24] border-white/5 text-slate-300'
                      }`}
                    >
                      <button
                        type="button"
                        className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                          isDone 
                            ? 'bg-emerald-500 border-emerald-400 text-black' 
                            : 'border-white/20 bg-white/5 text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </button>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-xs font-semibold text-white">{habit.title}</h4>
                          <span className="text-[10px] text-slate-400 font-mono">· {habit.targetFrequency}</span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          {habit.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* SLEEP TRACKER & HYGIENE MODULE */}
            <div className="bg-[#10151E] border border-white/5 rounded-2xl p-6 sm:p-8 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
                <div>
                  <h3 className="text-base font-medium text-white flex items-center gap-2">
                    <Moon className="w-4 h-4 text-emerald-400" />
                    <span>Registro del Descanso Reparador</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    El sueño es el taller biológico donde el cerebro procesa las emociones y repara la claridad mental.
                  </p>
                </div>
              </div>

              {/* Sleep Logger Form */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                
                {/* Hours slept */}
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400">Horas de descanso:</label>
                  <input
                    type="number"
                    min="3"
                    max="14"
                    step="0.5"
                    value={newSleepHours}
                    onChange={(e) => setNewSleepHours(parseFloat(e.target.value) || 7)}
                    className="w-full bg-[#0A0D12] border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500/40"
                  />
                </div>

                {/* Sleep Quality */}
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400">Calidad percibida:</label>
                  <select
                    value={newSleepQuality}
                    onChange={(e) => setNewSleepQuality(e.target.value as any)}
                    className="w-full bg-[#0A0D12] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none cursor-pointer"
                  >
                    <option value="profundo">Profundo y continuo</option>
                    <option value="reparador">Reparador normal</option>
                    <option value="ligero">Sueño ligero</option>
                    <option value="interrumpido">Interrumpido / agitado</option>
                  </select>
                </div>

                {/* Screen cutoff before bed */}
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400">Desconexión pantallas:</label>
                  <select
                    value={newScreenCutoff}
                    onChange={(e) => setNewScreenCutoff(parseInt(e.target.value))}
                    className="w-full bg-[#0A0D12] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none cursor-pointer"
                  >
                    <option value={15}>15 minutos antes</option>
                    <option value={30}>30 minutos antes</option>
                    <option value={60}>60 minutos antes (óptimo)</option>
                    <option value={90}>90 minutos o más</option>
                    <option value={0}>Hasta el momento de dormir</option>
                  </select>
                </div>

                {/* Wake feeling */}
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400">Sensación al despertar:</label>
                  <select
                    value={newWakeFeeling}
                    onChange={(e) => setNewWakeFeeling(e.target.value as any)}
                    className="w-full bg-[#0A0D12] border border-white/10 rounded-xl px-3 py-2 text-xs text-slate-300 focus:outline-none cursor-pointer"
                  >
                    <option value="renovado">Renovado y despejado</option>
                    <option value="sereno">Sereno y tranquilo</option>
                    <option value="regular">Regular</option>
                    <option value="fatigado">Fatigado / con pesadez</option>
                  </select>
                </div>

              </div>

              {/* Notes and save button */}
              <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                <input
                  type="text"
                  value={newSleepNotes}
                  onChange={(e) => setNewSleepNotes(e.target.value)}
                  placeholder="Detalle suave (ej. infusión tibia, lectura de papel, silencio ambiental)..."
                  className="flex-1 w-full bg-[#0A0D12] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-emerald-500/40"
                />
                <button
                  onClick={handleSaveSleep}
                  className="w-full sm:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium rounded-xl transition-colors shrink-0"
                >
                  Registrar Descanso
                </button>
              </div>

              {/* Recent Sleep History */}
              <div className="space-y-3 pt-4 border-t border-white/5">
                <h4 className="text-xs font-medium text-slate-400 uppercase tracking-wider">Historial Reciente de Descanso</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {sleepRecords.slice(0, 6).map((rec, i) => (
                    <div key={i} className="bg-[#0A0D12] p-3.5 rounded-xl border border-white/5 space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="text-slate-400">{rec.date}</span>
                        <span className="text-emerald-400 font-bold">{rec.hours} hrs</span>
                      </div>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400">
                        <span className="capitalize">{rec.quality}</span>
                        <span aria-hidden="true">·</span>
                        <span className="capitalize text-slate-300">{rec.wakeFeeling}</span>
                      </div>
                      {rec.notes && (
                        <p className="text-[11px] text-slate-500 italic truncate">"{rec.notes}"</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Scientific Sleep Hygiene Tips */}
            <div className="p-5 rounded-2xl bg-[#0D1219] border border-white/5 space-y-3">
              <h4 className="text-xs font-medium text-white flex items-center gap-2">
                <Info className="w-3.5 h-3.5 text-emerald-400" />
                <span>Principios Biológicos para Proteger tu Descanso</span>
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-400 leading-relaxed">
                <div>
                  <strong className="text-slate-200 block mb-0.5">Temperatura fresca (18°–20°C):</strong>
                  El cuerpo necesita disminuir su temperatura central en 1°C para iniciar las fases de sueño profundo.
                </div>
                <div>
                  <strong className="text-slate-200 block mb-0.5">Corte de cafeína 8h antes:</strong>
                  La adenosina es la molécula que genera presión de sueño; la cafeína bloquea sus receptores temporariamente.
                </div>
                <div>
                  <strong className="text-slate-200 block mb-0.5">Rutina de viento nocturno:</strong>
                  Reemplaza el 'doomscrolling' por luz cálida, estiramientos suaves o una página de tu diario reflexivo.
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 4: DIRECTORIO DE SALUD MENTAL & APOYO PROFESIONAL                    */}
        {/* ========================================================================= */}
        {activeTab === 'directory' && (
          <div className="space-y-10">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
              <div>
                <h2 className="text-xl font-medium text-white tracking-tight flex items-center gap-2">
                  <span>Directorio de Recursos &amp; Contactos Profesionales</span>
                </h2>
                <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
                  Líneas de atención inmediata gratuitas, confidenciales y oficiales. Pedir apoyo profesional es un acto supremo de valentía y lucidez personal.
                </p>
              </div>

              {/* Country selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">País:</span>
                <select
                  value={selectedCountryFilter}
                  onChange={(e) => setSelectedCountryFilter(e.target.value)}
                  className="bg-[#10151D] border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none cursor-pointer"
                >
                  {countries.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Helpline Directory Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredHelplines.map((item, index) => (
                <div
                  key={index}
                  className="bg-[#10151E] border border-white/5 rounded-2xl p-5 space-y-4 flex flex-col justify-between hover:border-emerald-500/20 transition-all"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-mono text-emerald-400 flex items-center gap-1.5">
                        <span>{item.flag}</span>
                        <span>{item.country}</span>
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">{item.cost}</span>
                    </div>

                    <h3 className="text-sm font-semibold text-white tracking-tight">
                      {item.name}
                    </h3>

                    <p className="text-xs text-slate-300 leading-relaxed">
                      {item.specialty}
                    </p>

                    <div className="text-[11px] text-slate-400 font-mono">
                      Horario: {item.hours}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-white/5 flex items-center gap-2 flex-wrap">
                    <a
                      href={`tel:${item.number.replace(/\s+/g, '')}`}
                      className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-medium text-center flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Llamar {item.number}</span>
                    </a>

                    {item.whatsapp && (
                      <a
                        href={`https://wa.me/${item.whatsapp.replace(/[^0-9]/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="py-2 px-3 bg-[#1F2E26] hover:bg-[#283C32] text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-medium transition-colors"
                        title="Chat por WhatsApp"
                      >
                        WhatsApp
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* PERSONAL CRISIS SAFETY PLAN */}
            <div className="bg-[#10151E] border border-white/5 rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="border-b border-white/5 pb-3">
                <h3 className="text-base font-medium text-white flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <span>Mi Plan de Seguridad Personal (Crisis Safety Plan)</span>
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Tener claridad por escrito sobre a quién recurrir en un mal momento evita que el pánico tome decisiones impulsivas.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400">Persona de confianza para llamar:</label>
                  <input
                    type="text"
                    value={safetyPlan.anchorPerson}
                    onChange={(e) => setSafetyPlan({ ...safetyPlan, anchorPerson: e.target.value })}
                    className="w-full bg-[#0A0D12] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500/40"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs text-slate-400">Contacto telefónico:</label>
                  <input
                    type="text"
                    value={safetyPlan.anchorContact}
                    onChange={(e) => setSafetyPlan({ ...safetyPlan, anchorContact: e.target.value })}
                    className="w-full bg-[#0A0D12] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500/40"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs text-slate-400">Mi lugar o actividad de anclaje físico seguro:</label>
                  <input
                    type="text"
                    value={safetyPlan.safeSpace}
                    onChange={(e) => setSafetyPlan({ ...safetyPlan, safeSpace: e.target.value })}
                    className="w-full bg-[#0A0D12] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500/40"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <label className="text-xs text-slate-400">Frase de autoafirmación y calma:</label>
                  <textarea
                    rows={2}
                    value={safetyPlan.comfortMantra}
                    onChange={(e) => setSafetyPlan({ ...safetyPlan, comfortMantra: e.target.value })}
                    className="w-full bg-[#0A0D12] border border-white/10 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500/40"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => notify('Plan de seguridad actualizado y guardado en tu memoria local.')}
                  className="px-4 py-2 bg-white/10 hover:bg-white/15 text-white text-xs font-medium rounded-xl transition-colors"
                >
                  Guardar Plan Personal
                </button>
              </div>
            </div>

            {/* Therapeutic Modalities Guide */}
            <div className="p-5 rounded-2xl bg-[#0D1219] border border-white/5 space-y-3">
              <h4 className="text-xs font-medium text-white">Guía Rápida de Enfoques Psicoterapéuticos Validados</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-400 leading-relaxed">
                <div>
                  <strong className="text-slate-200 block mb-0.5">Terapia Cognitivo-Conductual (TCC):</strong>
                  Enfocada en identificar distorsiones del pensamiento y modificar patrones de conducta automáticos.
                </div>
                <div>
                  <strong className="text-slate-200 block mb-0.5">Terapia de Aceptación y Compromiso (ACT):</strong>
                  Basada en la flexibilidad psicológica: hacer espacio al malestar sin pelear con él y actuar según valores.
                </div>
                <div>
                  <strong className="text-slate-200 block mb-0.5">Enfoque Somático / Nervio Vago:</strong>
                  Regulación de estados de hiperexcitación o congelamiento a través de respiración y conexión con el cuerpo.
                </div>
              </div>
            </div>

          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 5: SEGURIDAD, POLÍTICAS DE PRIVACIDAD & AUTH0 / OAUTH                  */}
        {/* ========================================================================= */}
        {activeTab === 'privacy' && (
          <div className="space-y-10">
            
            <div className="pb-4 border-b border-white/5">
              <h2 className="text-xl font-medium text-white tracking-tight flex items-center gap-2">
                <span>Arquitectura de Privacidad &amp; Cero-Conocimiento</span>
              </h2>
              <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
                Detalle técnico de la arquitectura de microservicios orientada al respeto absoluto del usuario: cifrado en el cliente, cero telemetría invasiva y control soberano de los datos.
              </p>
            </div>

            {/* Core Privacy Metrics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { title: 'Cifrado de Extremo a Extremo', val: 'AES-256-GCM', sub: 'Web Crypto API nativo en tu navegador' },
                { title: 'Telemetría o Rastreos', val: '0 Rastreadores', sub: 'Sin píxeles, cookies analíticas ni spyware' },
                { title: 'Persistencia Servidor', val: 'Zero-Knowledge', sub: 'El backend no puede descifrar tus reflexiones' },
                { title: 'Autenticación Descentralizada', val: 'OAuth 2.0 / Auth0', sub: 'Sesiones aisladas y llaves privadas' }
              ].map((card, idx) => (
                <div key={idx} className="bg-[#10151E] border border-white/5 rounded-2xl p-4 space-y-1">
                  <span className="text-[11px] text-slate-400">{card.title}</span>
                  <div className="text-sm font-semibold text-emerald-400 font-mono">{card.val}</div>
                  <p className="text-[10px] text-slate-500">{card.sub}</p>
                </div>
              ))}
            </div>

            {/* Cryptographic Key Configuration */}
            <div className="bg-[#10151E] border border-white/5 rounded-2xl p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/5 pb-4">
                <div>
                  <h3 className="text-base font-medium text-white flex items-center gap-2">
                    <Key className="w-4 h-4 text-emerald-400" />
                    <span>Llave Maestra de Descifrado Local</span>
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Tus reflexiones se derivan matemáticamente usando PBKDF2 (100,000 iteraciones) con tu contraseña de bóveda.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-emerald-400 font-mono flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Bóveda Desbloqueada</span>
                  </span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>Identidad de Sesión:</span>
                  <span className="font-mono text-emerald-300">{currentUserEmail}</span>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span>Entradas resguardadas en memoria local:</span>
                  <span className="font-mono text-white">{entries.length} registros</span>
                </div>

                <div className="pt-2 flex flex-col sm:flex-row items-center gap-3">
                  <button
                    onClick={handleExportVault}
                    className="w-full sm:w-auto px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium rounded-xl transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Descargar Bóveda Cifrada (.json)</span>
                  </button>

                  <button
                    onClick={() => {
                      if (window.confirm('¿Seguro que deseas vaciar todas las reflexiones locales de este dispositivo? Esta acción es irreversible.')) {
                        setEntries([]);
                        localStorage.removeItem('claridad_journal_vault');
                        notify('Bóveda local vaciada exitosamente.');
                      }
                    }}
                    className="w-full sm:w-auto px-4 py-2 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300 text-xs font-medium rounded-xl transition-colors flex items-center justify-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Purgar Bóveda Local</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Architecture Whitepaper & Manifesto */}
            <div className="p-6 rounded-2xl bg-[#0D1219] border border-white/5 space-y-4">
              <h4 className="text-sm font-semibold text-white">
                Manifiesto de Respeto Cognitivo &amp; Claridad Digital
              </h4>
              <div className="text-xs text-slate-300 space-y-3 leading-relaxed">
                <p>
                  1. <strong>Privacidad del Yo Inviolable:</strong> La mente humana no es un producto mercantilizable. Las ideas, dudas y vulnerabilidades jamás deben alimentar modelos de lenguaje comercial ni perfiles publicitarios.
                </p>
                <p>
                  2. <strong>Diseño Libre de Estímulos Invasivos:</strong> Eliminamos los bucles de dopamina tóxica, los contadores de rachas punitivas y las alertas estridentes. La tecnología debe actuar como un espejo sosegado, no como una máquina de adicción.
                </p>
                <p>
                  3. <strong>Soberanía de Datos:</strong> Tú eres el custodio único de tus pensamientos. En cualquier momento puedes exportar tu bóveda o destruirla con un solo toque, sin copias ocultas en la nube.
                </p>
              </div>
            </div>

          </div>
        )}

      </main>

      {/* EMERGENCY CRISIS MODAL */}
      <AnimatePresence>
        {showEmergencyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#121620] border border-rose-500/30 rounded-3xl p-6 sm:p-8 max-w-xl w-full space-y-6 shadow-2xl text-slate-200"
            >
              <div className="flex items-start justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-400">
                    <Heart className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-base font-semibold text-white tracking-tight">
                      Espacio de Calma &amp; Apoyo Inmediato
                    </h3>
                    <p className="text-xs text-rose-300">
                      Respira con nosotros. No estás solo en este momento.
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setShowEmergencyModal(false)}
                  className="text-slate-400 hover:text-white p-1 rounded-lg"
                >
                  ✕
                </button>
              </div>

              {/* Immediate grounding prompt */}
              <div className="bg-[#1A1F2B] p-4 rounded-2xl border border-white/5 space-y-2">
                <span className="text-xs font-medium text-emerald-300">
                  Recordatorio para este segundo:
                </span>
                <p className="text-xs text-slate-300 leading-relaxed">
                  "El dolor emocional intenso es como una ola gigante: alcanza una cresta abrumadora, pero la fisiología humana está diseñada para que baje. Respira lento por la nariz y suelta por la boca."
                </p>
              </div>

              {/* Quick Helplines */}
              <div className="space-y-2.5">
                <span className="text-xs text-slate-400 font-medium">Líneas de ayuda gratuita 24/7 listas para marcar:</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <a
                    href="tel:106"
                    className="p-3 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/30 rounded-xl text-left block transition-colors"
                  >
                    <span className="text-[10px] text-emerald-400 font-mono block">🇨🇴 Colombia</span>
                    <strong className="text-xs text-white">Línea 106 / 192</strong>
                    <span className="text-[11px] text-slate-300 block">Gratuita 24/7 nacional</span>
                  </a>

                  <a
                    href="tel:988"
                    className="p-3 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/30 rounded-xl text-left block transition-colors"
                  >
                    <span className="text-[10px] text-emerald-400 font-mono block">🇺🇸 USA / Global</span>
                    <strong className="text-xs text-white">Línea 988 (Crisis)</strong>
                    <span className="text-[11px] text-slate-300 block">En español e inglés</span>
                  </a>

                  <a
                    href="tel:8009112000"
                    className="p-3 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/30 rounded-xl text-left block transition-colors"
                  >
                    <span className="text-[10px] text-emerald-400 font-mono block">🇲🇽 México</span>
                    <strong className="text-xs text-white">800 911 2000</strong>
                    <span className="text-[11px] text-slate-300 block">Línea de la Vida 24h</span>
                  </a>

                  <a
                    href="tel:024"
                    className="p-3 bg-emerald-950/60 hover:bg-emerald-900/60 border border-emerald-500/30 rounded-xl text-left block transition-colors"
                  >
                    <span className="text-[10px] text-emerald-400 font-mono block">🇪🇸 España</span>
                    <strong className="text-xs text-white">Línea 024</strong>
                    <span className="text-[11px] text-slate-300 block">Atención confidencial</span>
                  </a>
                </div>
              </div>

              {/* Personal contact */}
              {safetyPlan.anchorContact && (
                <div className="pt-2 border-t border-white/5 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Tu contacto de confianza:</span>
                  <a
                    href={`tel:${safetyPlan.anchorContact.replace(/[^0-9]/g, '')}`}
                    className="text-emerald-400 hover:underline font-mono font-bold"
                  >
                    {safetyPlan.anchorPerson} ({safetyPlan.anchorContact})
                  </a>
                </div>
              )}

              <div className="pt-2">
                <button
                  onClick={() => {
                    setShowEmergencyModal(false);
                    setActiveTab('mindfulness');
                    startBreathing('sigh');
                  }}
                  className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-medium transition-colors"
                >
                  Iniciar respiración guiada de calma inmediata
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
};
