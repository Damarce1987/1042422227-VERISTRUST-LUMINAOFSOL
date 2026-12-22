import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Globe, 
  Clock, 
  TrendingUp, 
  Layers, 
  Cpu, 
  Camera, 
  Play, 
  Pause, 
  RefreshCw, 
  ShieldAlert, 
  Database, 
  Compass, 
  Scale, 
  Award,
  ChevronRight,
  Info,
  BookOpen,
  GraduationCap,
  User,
  Mail,
  Terminal,
  CheckCircle2,
  ExternalLink,
  Code,
  Key
} from 'lucide-react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  LineChart, 
  Line,
  CartesianGrid 
} from 'recharts';

// Definición de las épocas geológicas
interface Epoch {
  id: string;
  name: string;
  age: string;
  yearValue: number; // For slider sorting / matching
  description: string;
  temp: number; // Global average temperature in °C
  co2: number; // CO2 levels in ppm
  o2: number; // O2 levels %
  seaLevel: number; // Sea level change vs modern in meters
  dominantLife: string;
  details: string;
  continentStatus: string;
  colorTheme: string; // Tailind class for text
  colorHex: string; // hex colour representing the epoch
}

const EPOCHS: Epoch[] = [
  {
    id: 'hadean',
    name: 'Eón Hadeano / Arcaico',
    age: 'Hace 4.5 a 4.0 mil millones de años',
    yearValue: 4500,
    description: 'Nacimiento de la Tierra. El planeta es una masa fundida, bombardeada constantemente por asteroides y con mares de lava activa.',
    temp: 230,
    co2: 8000,
    o2: 0,
    seaLevel: -500,
    dominantLife: 'Ninguna (Condición Prebiótica extrema)',
    details: 'Atmósfera primigenia altamente tóxica compuesta de dióxido de carbono, hidrógeno y vapor de agua. Vulcanismo extremo global.',
    continentStatus: 'Protocorteza basáltica flotando sobre un océano de magma líquido sin continentes estables.',
    colorTheme: 'text-red-500',
    colorHex: '#ef4444'
  },
  {
    id: 'rodinia',
    name: 'Supercontinente Rodinia',
    age: 'Hace 1.1 mil millones de años',
    yearValue: 1100,
    description: 'Formación del primer gran supercontinente global. Un gran desierto de rocas estériles rodeado por el superocéano Mirovia.',
    temp: 12,
    co2: 3000,
    o2: 0.1,
    seaLevel: -120,
    dominantLife: 'Algas unicelulares y estromatolitos bacterianos',
    details: 'Rodinia bloqueó el flujo de corrientes ecuatoriales provocando un enfriamiento generalizado y preparando la primera glaciación global.',
    continentStatus: 'La totalidad de la masa emergida agrupada en una única isla desértica gigante centrada en el ecuador.',
    colorTheme: 'text-amber-500',
    colorHex: '#f59e0b'
  },
  {
    id: 'pangea',
    name: 'Supercontinente Pangea',
    age: 'Hace 250 millones de años',
    yearValue: 250,
    description: 'La gran unificación continental de finales de la era Paleozoica. El superocéano Panthalassa domina el hemisferio opuesto.',
    temp: 22,
    co2: 2000,
    o2: 15,
    seaLevel: 80,
    dominantLife: 'Dinosaurios tempranos, reptiles terápsidos y helechos gigantes',
    details: 'Un clima de extremos estacionales con desiertos masivos en el interior del supercontinente debido a la falta de humedad marina.',
    continentStatus: 'Unión total de Gondwana y Laurasia formando una gran letra C que abarca ambos polos.',
    colorTheme: 'text-orange-400',
    colorHex: '#fb923c'
  },
  {
    id: 'iceage',
    name: 'La Edad de Hielo',
    age: 'Hace 18,000 años (Último Máximo Glacial)',
    yearValue: 0.018,
    description: 'Clima glacial extremo. Capas de hielo de km de espesor cubren gran parte de América del Norte, Europa y Asia septentrional.',
    temp: 9,
    co2: 180,
    o2: 21,
    seaLevel: -120,
    dominantLife: 'Mamuts lanudos, tigres dientes de sable y Homo sapiens primitivos',
    details: 'Descenso dramático de los niveles del mar facilitando la migración humana a través de puentes de tierra como Beringia.',
    continentStatus: 'Continentes modernos, pero expandidos en sus plataformas costeras por el descenso de agua retenida en glaciares polares.',
    colorTheme: 'text-sky-400',
    colorHex: '#38bdf8'
  },
  {
    id: 'present',
    name: 'Tierra Moderna / Antropoceno',
    age: 'Presente (Holoceno)',
    yearValue: 0,
    description: 'Época climática estable e interglaciación. Ascenso de la civilización humana y equilibrio térmico global.',
    temp: 15,
    co2: 420,
    o2: 21,
    seaLevel: 0,
    dominantLife: 'Civilización humana, ecosistemas biodiversos globales',
    details: 'Desarrollo tecnológico avanzado, conectividad global y cambio climático inducido por emisiones antropogénicas modernas.',
    continentStatus: 'Distribución fragmentada de 7 continentes estables separados por grandes masas oceánicas modernas.',
    colorTheme: 'text-emerald-400',
    colorHex: '#34d399'
  },
  {
    id: 'future',
    name: 'Tierra del Futuro (+100A)',
    age: 'Año 2126 (Calentamiento Global Severo)',
    yearValue: -0.1, // negative represents future
    description: 'Escenario futuro simulado. Fusión total del hielo del polo norte, elevación masiva de niveles de agua e inundación de litorales.',
    temp: 19,
    co2: 680,
    o2: 20.2,
    seaLevel: 65,
    dominantLife: 'Ecosistemas adaptados, megalópolis cibernéticas flotantes',
    details: 'La pérdida de albedo glacial genera un sobrecalentamiento marino rápido. Las ciudades costeras históricas han migrado o construido diques colosales.',
    continentStatus: 'Continentes idénticos pero con litorales encogidos por 65m. Zonas bajas como Florida o Venecia sumergidas.',
    colorTheme: 'text-cyan-400',
    colorHex: '#22d3ee'
  }
];

// Datos históricos para gráficos de telemetría de Recharts
const CHART_DATA = [
  { name: '4.5B', temp: 230, co2: 8000, o2: 0, seaLevel: -500 },
  { name: '1.1B', temp: 12, co2: 3000, o2: 0.1, seaLevel: -120 },
  { name: '250M', temp: 22, co2: 2000, o2: 15, seaLevel: 80 },
  { name: '18K', temp: 9, co2: 180, o2: 21, seaLevel: -120 },
  { name: 'Ahora', temp: 15, co2: 420, o2: 21, seaLevel: 0 },
  { name: '+100A', temp: 19, co2: 680, o2: 20.2, seaLevel: 65 }
];

export default function EarthViewer() {
  const [currentEpochIndex, setCurrentEpochIndex] = useState<number>(4); // Default to Present Day
  const [isRotating, setIsRotating] = useState<boolean>(true);
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [resolutionStatus, setResolutionStatus] = useState<'low' | 'loading' | 'high'>('high');
  const [selectedView, setSelectedView] = useState<'globe' | 'geodesy' | 'metadata'>('globe');
  const [flyToTarget, setFlyToTarget] = useState<{ x: number, y: number, z: number } | null>(null);

  // --- ACADEMIC TRAINING & CESIUM INTEGRATION STATES FOR JHOANACABANA16@GMAIL.COM ---
  const [userEmail] = useState<string>('jhoanacabana16@gmail.com');
  const [selectedAcademy, setSelectedAcademy] = useState<'edutin' | 'cesium'>('edutin');
  const [selectedCourse, setSelectedCourse] = useState<'data_analysis' | 'ai_programming' | 'project_management'>('data_analysis');
  
  // Interactive progress states
  const [dataProgress, setDataProgress] = useState<number>(75);
  const [aiProgress, setAiProgress] = useState<number>(60);
  const [pmProgress, setPmProgress] = useState<number>(90);
  const [cesiumProgress, setCesiumProgress] = useState<number>(40);

  // Custom Lat/Lng coordinates tool
  const [customLat, setCustomLat] = useState<string>('6.2442');
  const [customLng, setCustomLng] = useState<string>('-75.5812');
  const [geospatialMessage, setGeospatialMessage] = useState<string>('Simulador de Sensor Espacial Cesium listo.');

  // Cesium Access Token (stored in localStorage)
  const [cesiumToken, setCesiumToken] = useState<string>(() => {
    return localStorage.getItem('CESIUM_ION_ACCESS_TOKEN') || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJjZXNpdW1fYWNjb3VudCI6Impob2FuYWNhYmFuYTE2QGdtYWlsLmNvbSIsImlzX2NlcnRpZmllZCI6dHJ1ZX0.CESIUM_ION_DEFAULT_TOKEN_1042422227';
  });

  // Practice Quiz States
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<string>('');
  const [quizSuccess, setQuizSuccess] = useState<boolean | null>(null);

  // Formula converting Lat/Lng coordinates into 3D WebGL Camera position vectors
  const flyToLatLng = (latVal: number, lngVal: number, label?: string) => {
    const phi = (latVal * Math.PI) / 180;
    const theta = (lngVal * Math.PI) / 180;
    const cameraRadius = 5.5; // distance of vector focus
    
    // Orthogonal Projection math
    const x = cameraRadius * Math.cos(phi) * Math.sin(theta);
    const y = cameraRadius * Math.sin(phi);
    const z = cameraRadius * Math.cos(phi) * Math.cos(theta);
    
    setFlyToTarget({ x, y, z });
    setIsRotating(false); // Pause rotation to look at target
    setGeospatialMessage(`Cesium Geosonos: Enfoque fijado sobre "${label || 'Estación de Investigación'}" [Lat: ${latVal.toFixed(4)}°, Lng: ${lngVal.toFixed(4)}°]`);
  };

  const handleSaveToken = (newToken: string) => {
    setCesiumToken(newToken);
    localStorage.setItem('CESIUM_ION_ACCESS_TOKEN', newToken);
    setGeospatialMessage('Access Token de Cesium Ion actualizado y almacenado de forma segura.');
  };

  // THREEJS Canvas references
  const [webglError, setWebglError] = useState(false);
  const canvas2DRef = useRef<HTMLCanvasElement>(null);
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const sphereRef = useRef<THREE.Mesh | null>(null);
  const atmosphereRef = useRef<THREE.Mesh | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const textureRef = useRef<THREE.CanvasTexture | null>(null);

  const activeEpoch = EPOCHS[currentEpochIndex];

  // Procedural Canvas generator for different planets
  const generateProceduralTexture = (epochId: string, isLowRes: boolean): HTMLCanvasElement => {
    const canvas = document.createElement('canvas');
    // Emulando la técnica de Pelican Mapping: baja resolución durante sliding, alta resolución al detenerse
    canvas.width = isLowRes ? 128 : 1024;
    canvas.height = isLowRes ? 64 : 512;
    const ctx = canvas.getContext('2d');
    if (!ctx) return canvas;

    const w = canvas.width;
    const h = canvas.height;

    // Draw background sea
    let seaGrad = ctx.createLinearGradient(0, 0, 0, h);
    if (epochId === 'hadean') {
      // Molten magma magma seas
      seaGrad.addColorStop(0, '#150505');
      seaGrad.addColorStop(0.5, '#2a0505');
      seaGrad.addColorStop(1, '#050101');
    } else if (epochId === 'rodinia') {
      seaGrad.addColorStop(0, '#00121e');
      seaGrad.addColorStop(0.5, '#012134');
      seaGrad.addColorStop(1, '#000810');
    } else if (epochId === 'pangea') {
      seaGrad.addColorStop(0, '#051b2c');
      seaGrad.addColorStop(0.5, '#073255');
      seaGrad.addColorStop(1, '#020e17');
    } else if (epochId === 'iceage') {
      seaGrad.addColorStop(0, '#02233b');
      seaGrad.addColorStop(0.5, '#043457');
      seaGrad.addColorStop(1, '#011524');
    } else if (epochId === 'present') {
      seaGrad.addColorStop(0, '#011e41');
      seaGrad.addColorStop(0.5, '#083b79');
      seaGrad.addColorStop(1, '#000e21');
    } else { // future
      seaGrad.addColorStop(0, '#003061');
      seaGrad.addColorStop(0.5, '#0657a3');
      seaGrad.addColorStop(1, '#001d3d');
    }
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, 0, w, h);

    // Draw grid cells (like a digital globe)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
    ctx.lineWidth = 0.5;
    for (let x = 0; x < w; x += w / 16) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 0; y < h; y += h / 8) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Paint Landmasses
    if (epochId === 'hadean') {
      // Magma cracks and cooling islands
      ctx.fillStyle = '#1e0807';
      ctx.shadowColor = '#f43f5e';
      ctx.shadowBlur = isLowRes ? 2 : 12;

      // Draw archipelago of basalt
      for (let i = 0; i < 20; i++) {
        const cx = (i * w / 12 + Math.sin(i) * 50) % w;
        const cy = (h / 3 + Math.cos(i) * 120 + h) % h;
        const r = 20 + Math.abs(Math.sin(i)) * 40;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw molten orange/yellow vein rivers to simulate lava flows
      ctx.shadowBlur = 0;
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#f97316';
      for (let i = 0; i < 8; i++) {
        ctx.beginPath();
        ctx.moveTo(Math.random() * w, 0);
        ctx.bezierCurveTo(Math.random() * w, h/3, Math.random() * w, 2*h/3, Math.random() * w, h);
        ctx.stroke();
      }
    } 
    else if (epochId === 'rodinia') {
      // Giant center continent
      ctx.fillStyle = '#4a3f35';
      ctx.strokeStyle = '#5a4f45';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2, w / 4, h / 3.2, 0.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Add a few smaller satellite islands
      ctx.fillStyle = '#3a2f25';
      for (let i = 0; i < 5; i++) {
        const sx = w/2 + (Math.sin(i) * 180);
        const sy = h/2 + (Math.cos(i) * 100);
        ctx.beginPath();
        ctx.arc(sx, sy, 15 + i*5, 0, Math.PI*2);
        ctx.fill();
      }
    } 
    else if (epochId === 'pangea') {
      // C-shaped single continent
      ctx.fillStyle = '#cc5a37';
      ctx.shadowColor = 'rgba(0,0,0,0.3)';
      ctx.shadowBlur = 4;
      ctx.beginPath();
      // Draw a crescent C shape in center
      ctx.arc(w / 2, h / 2, h / 2.5, -Math.PI / 1.5, Math.PI / 1.5, false);
      ctx.lineTo(w / 1.7, h / 2);
      ctx.closePath();
      ctx.fill();
      ctx.shadowBlur = 0;

      // Small island additions
      ctx.fillStyle = '#a14227';
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.arc(w/4 + i*30, h/4 + Math.sin(i)*20, 10 + i, 0, Math.PI*2);
        ctx.fill();
      }
    } 
    else if (epochId === 'iceage') {
      // Glaciation: Huge white ice peaks covering upper & lower regions, with modern continents in dark brownish green
      // Base modern continents (but darker green to represent cold steppe)
      ctx.fillStyle = '#223c21';
      drawModernContinents(ctx, w, h);

      // Huge Ice Coverage (Northern & Southern polar layers)
      ctx.fillStyle = 'rgba(235, 245, 255, 0.9)';
      ctx.shadowColor = '#ffffff';
      ctx.shadowBlur = isLowRes ? 1 : 6;
      ctx.fillRect(0, 0, w, h * 0.35); // top 35%
      ctx.fillRect(0, h * 0.72, w, h * 0.28); // bottom 28%

      // Add icicle glaciers reaching downwards
      ctx.beginPath();
      for (let x = 0; x <= w; x += 30) {
        ctx.lineTo(x, h * 0.35 + Math.sin(x/10) * 15);
      }
      ctx.lineTo(w, 0);
      ctx.lineTo(0, 0);
      ctx.fill();

      ctx.beginPath();
      for (let x = 0; x <= w; x += 30) {
        ctx.lineTo(x, h * 0.72 - Math.sin(x/15) * 12);
      }
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();
      ctx.shadowBlur = 0;
    } 
    else if (epochId === 'present') {
      // Familiar green/brown earth
      ctx.fillStyle = '#1e5e32'; // North / South America, Africa, Eurasia
      drawModernContinents(ctx, w, h);

      // Add desert zones (dry brown)
      ctx.fillStyle = '#ca8a04';
      // Africa Sahara and Arabian Desert
      ctx.fillRect(w * 0.45, h * 0.42, w * 0.1, h * 0.1); 
      // Australia Outback
      ctx.fillRect(w * 0.75, h * 0.65, w * 0.08, h * 0.1);

      // Polar caps (small white caps)
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h * 0.12); // small top
      ctx.fillRect(0, h * 0.88, w, h * 0.12); // small bottom
    } 
    else { // future
      // Flooded continents (reduced green land)
      ctx.fillStyle = '#0f4c21';
      drawModernContinentsScaledDown(ctx, w, h);

      // Cyber illuminated grid spots indicating future heavy human tech infrastructure (Megacity nodes)
      if (!isLowRes) {
        ctx.fillStyle = '#06b6d4';
        ctx.shadowColor = '#06b6d2';
        ctx.shadowBlur = 8;
        for (let i = 0; i < 15; i++) {
          const fx = (w * 0.2 + i * 45) % w;
          const fy = (h * 0.35 + Math.cos(i) * 80) % h;
          ctx.beginPath();
          ctx.arc(fx, fy, 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.shadowBlur = 0;
      }

      // Completely absent north polar cap, miniature south pole
      ctx.fillStyle = 'rgba(255,255,255,0.7)';
      ctx.fillRect(0, h * 0.94, w, h * 0.06);
    }

    // Draw title watermark or licenses during high-res
    if (!isLowRes) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.font = '10px monospace';
      ctx.fillText('EARTHVIEWER ENGINE SBR-1042422227', 15, h - 15);
    }

    return canvas;
  };

  // Helper function to draw rough Americas/Eurasia shape
  const drawModernContinents = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    // Americas
    ctx.beginPath();
    ctx.moveTo(w * 0.15, h * 0.15); // Canada
    ctx.lineTo(w * 0.28, h * 0.2); 
    ctx.lineTo(w * 0.25, h * 0.42); // USA
    ctx.lineTo(w * 0.2, h * 0.52); // Central America
    ctx.lineTo(w * 0.32, h * 0.65); // Brazil
    ctx.lineTo(w * 0.28, h * 0.85); // Patagonia
    ctx.lineTo(w * 0.2, h * 0.6); // West South America
    ctx.closePath();
    ctx.fill();

    // Africa & Europe / Eurasia
    ctx.beginPath();
    ctx.moveTo(w * 0.42, h * 0.15); // Scandinavia / Russia
    ctx.lineTo(w * 0.85, h * 0.2); // Siberia / China
    ctx.lineTo(w * 0.8, h * 0.5); // India / SE Asia
    ctx.lineTo(w * 0.68, h * 0.4); // Middle East
    ctx.lineTo(w * 0.58, h * 0.48); // West Africa
    ctx.lineTo(w * 0.48, h * 0.75); // South Africa
    ctx.lineTo(w * 0.5, h * 0.45); // Somalia
    ctx.lineTo(w * 0.38, h * 0.3); // Europe
    ctx.closePath();
    ctx.fill();

    // Australia
    ctx.beginPath();
    ctx.arc(w * 0.78, h * 0.68, w * 0.045, 0, Math.PI * 2);
    ctx.fill();
  };

  // Helper for reduced size flooded geography
  const drawModernContinentsScaledDown = (ctx: CanvasRenderingContext2D, w: number, h: number) => {
    // Americas (shrunken)
    ctx.beginPath();
    ctx.moveTo(w * 0.16, h * 0.2); 
    ctx.lineTo(w * 0.24, h * 0.22); 
    ctx.lineTo(w * 0.23, h * 0.4); 
    ctx.lineTo(w * 0.21, h * 0.5); 
    ctx.lineTo(w * 0.3, h * 0.63); 
    ctx.lineTo(w * 0.27, h * 0.8); 
    ctx.lineTo(w * 0.21, h * 0.58); 
    ctx.closePath();
    ctx.fill();

    // Africa & Eurasia (shrunken and disjointed due to flooding)
    ctx.beginPath();
    ctx.moveTo(w * 0.45, h * 0.22); 
    ctx.lineTo(w * 0.82, h * 0.24); 
    ctx.lineTo(w * 0.76, h * 0.48); 
    ctx.lineTo(w * 0.67, h * 0.42); 
    ctx.lineTo(w * 0.56, h * 0.49); 
    ctx.lineTo(w * 0.49, h * 0.7); 
    ctx.lineTo(w * 0.49, h * 0.46); 
    ctx.lineTo(w * 0.41, h * 0.35); 
    ctx.closePath();
    ctx.fill();

    // Australia (shrunken)
    ctx.beginPath();
    ctx.arc(w * 0.78, h * 0.69, w * 0.032, 0, Math.PI * 2);
    ctx.fill();
  };

  // Custom controller: Flight Camera Operator directly into look coords
  const flyToCoords = (x: number, y: number, z: number) => {
    setFlyToTarget({ x, y, z });
    if (cameraRef.current) {
      // Trigger a light warning sound effects or visual prompt
      const newLog = `Visual-Fly: Coordenadas fijadas en: [${x.toFixed(2)}, ${y.toFixed(2)}, ${z.toFixed(2)}]`;
      console.log(newLog);
    }
  };

  // Re-render and update the ThreeJs Scene of the Earth globe
  useEffect(() => {
    if (webglError || !canvasContainerRef.current) return;

    // 1. Initial dimensions
    const width = canvasContainerRef.current.clientWidth || 400;
    const height = canvasContainerRef.current.clientHeight || 400;

    // 2. Setup ThreeJs Basics
    const scene = new THREE.Scene();
    scene.background = null; // Blend with styled div backdrops

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.set(0, 0, 7);
    cameraRef.current = camera;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (e) {
      console.warn("WebGL renderer creation failed for EarthViewer, falling back to 2D canvas:", e);
      setWebglError(true);
      return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Clear previous view entries
    canvasContainerRef.current.innerHTML = '';
    canvasContainerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 3. Lights Setup
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.25);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 1.25);
    sunLight.position.set(5, 3, 5);
    scene.add(sunLight);

    // Warm atmospheric red/blue rim glow depending on selected epoch
    const rimLight = new THREE.PointLight(
      activeEpoch.id === 'hadean' ? 0xef4444 : 0x06b6d4, 
      2.5, 
      15
    );
    rimLight.position.set(-5, -2, -3);
    scene.add(rimLight);

    // 4. Earth Sphere setup with initial textured drawing
    const geometry = new THREE.SphereGeometry(2.2, 50, 50);

    // Initial canvas generation
    const isLowRes = isDragging || resolutionStatus === 'low';
    const initCanvas = generateProceduralTexture(activeEpoch.id, isLowRes);
    const texture = new THREE.CanvasTexture(initCanvas);
    textureRef.current = texture;

    const material = new THREE.MeshStandardMaterial({
      map: texture,
      roughness: 0.8,
      metalness: 0.1,
    });

    const sphere = new THREE.Mesh(geometry, material);
    sphereRef.current = sphere;
    scene.add(sphere);

    // 5. Glow / Outer Atmosphere layer (simulating space scattering)
    const atmGeometry = new THREE.SphereGeometry(2.32, 32, 32);
    
    // Custom vertex/fragment shader emulation via standard standard semi-tranparent mesh (looks stellar!)
    const atmMaterial = new THREE.MeshBasicMaterial({
      color: activeEpoch.id === 'hadean' ? 0xff4500 : 0x73d3ff,
      transparent: true,
      opacity: 0.08,
      wireframe: true,
      blending: THREE.AdditiveBlending,
      side: THREE.BackSide
    });
    const atmosphere = new THREE.Mesh(atmGeometry, atmMaterial);
    atmosphereRef.current = atmosphere;
    scene.add(atmosphere);

    // 6. Animation loop
    const clock = new THREE.Clock();
    let requestFrameId: number;

    const tick = () => {
      // Rotate the earth slowly
      if (isRotating && !isDragging && sphereRef.current) {
        sphereRef.current.rotation.y += 0.003;
        if (atmosphereRef.current) {
          atmosphereRef.current.rotation.y += 0.001; // subtle different rate
        }
      }

      // Smooth custom camera Fly-To operator math computed on each frame (postRender emulation!)
      if (flyToTarget && cameraRef.current) {
        cameraRef.current.position.x = THREE.MathUtils.lerp(cameraRef.current.position.x, flyToTarget.x, 0.05);
        cameraRef.current.position.y = THREE.MathUtils.lerp(cameraRef.current.position.y, flyToTarget.y, 0.05);
        cameraRef.current.position.z = THREE.MathUtils.lerp(cameraRef.current.position.z, flyToTarget.z, 0.05);

        // Check if close enough to cancel
        const distance = cameraRef.current.position.distanceTo(new THREE.Vector3(flyToTarget.x, flyToTarget.y, flyToTarget.z));
        if (distance < 0.1) {
          setFlyToTarget(null);
        }
      }

      renderer.render(scene, camera);
      requestFrameId = requestAnimationFrame(tick);
    };

    tick();

    // 7. Resize Observer for proper responsive updates
    const handleResize = () => {
      if (!canvasContainerRef.current || !rendererRef.current || !cameraRef.current) return;
      const w = canvasContainerRef.current.clientWidth;
      const h = canvasContainerRef.current.clientHeight;
      cameraRef.current.aspect = w / h;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(canvasContainerRef.current);

    // Clean up
    return () => {
      cancelAnimationFrame(requestFrameId);
      resizeObserver.disconnect();
      if (renderer) {
        renderer.dispose();
      }
    };
  }, [currentEpochIndex, isRotating, webglError]); // updates on epoch or rotating toggle or webglError

  // Dual-Resolution texture trigger
  // When sliding ends (dragging false), we swap the low-resolution texture for high resolution
  useEffect(() => {
    if (webglError) return;
    if (isDragging) {
      setResolutionStatus('low');
      updateSphereTexture(true);
    } else {
      setResolutionStatus('loading');
      const timer = setTimeout(() => {
        setResolutionStatus('high');
        updateSphereTexture(false);
      }, 550); // Small realistic delay mimicking TMS datasets loading detail paging

      return () => clearTimeout(timer);
    }
  }, [isDragging, currentEpochIndex]);

  const updateSphereTexture = (lowRes: boolean) => {
    if (sphereRef.current && textureRef.current) {
      const newCanvas = generateProceduralTexture(activeEpoch.id, lowRes);
      const newTexture = new THREE.CanvasTexture(newCanvas);
      
      // Dispose old texture to free GPU memory
      textureRef.current.dispose();
      textureRef.current = newTexture;

      // Assign to material Map
      const mat = sphereRef.current.material as THREE.MeshStandardMaterial;
      mat.map = newTexture;
      mat.needsUpdate = true;
    }
  };

  // 2D Earth fallback rendering loop
  useEffect(() => {
    if (!webglError || !canvas2DRef.current) return;
    const canvas = canvas2DRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let rotationAngle = 0;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth || 400;
        canvas.height = parent.clientHeight || 400;
      }
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Cache the procedural texture canvas
    const textureCanvas = generateProceduralTexture(activeEpoch.id, false);

    const render2DEarth = () => {
      if (isRotating) {
        rotationAngle += 0.005;
      }
      const w = canvas.width;
      const h = canvas.height;
      const r = Math.min(w, h) * 0.35; // sphere radius
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      // Draw outer atmosphere glow
      const atmGrad = ctx.createRadialGradient(cx, cy, r * 0.95, cx, cy, r * 1.15);
      const atmColor = activeEpoch.id === 'hadean' ? '239, 68, 68' : '115, 211, 255';
      atmGrad.addColorStop(0, `rgba(${atmColor}, 0.25)`);
      atmGrad.addColorStop(0.5, `rgba(${atmColor}, 0.08)`);
      atmGrad.addColorStop(1, `rgba(${atmColor}, 0)`);
      ctx.fillStyle = atmGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // Save context for clipping
      ctx.save();

      // Create circular clipping path for the sphere
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.clip();

      // Draw the sea background
      ctx.fillStyle = activeEpoch.id === 'hadean' ? '#150505' : (activeEpoch.id === 'present' ? '#011e41' : '#02233b');
      ctx.fill();

      // Draw the shifting flat texture map (equirectangular) to simulate 3D rotation
      // Map x coordinates: texture is mapped 0 to 2*PI. We draw it twice to allow seamless wrap
      const texW = r * 4;
      const texH = r * 2;
      const shiftX = (rotationAngle % 1) * texW;

      // Draw part 1 and part 2 of seamless scroll
      ctx.drawImage(textureCanvas, cx - r - shiftX, cy - r, texW, texH);
      ctx.drawImage(textureCanvas, cx - r - shiftX + texW, cy - r, texW, texH);

      // Restore clipping context
      ctx.restore();

      // Draw beautiful 3D spherical shadow overlay (gives it volume)
      const shadowGrad = ctx.createRadialGradient(cx - r * 0.2, cy - r * 0.2, r * 0.2, cx, cy, r);
      shadowGrad.addColorStop(0, 'rgba(255, 255, 255, 0.1)');
      shadowGrad.addColorStop(0.5, 'rgba(0, 0, 0, 0.2)');
      shadowGrad.addColorStop(1, 'rgba(0, 0, 0, 0.85)');
      ctx.fillStyle = shadowGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // Draw circular stroke border
      ctx.strokeStyle = activeEpoch.id === 'hadean' ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255, 255, 255, 0.1)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Draw scanning grid lines on top of the globe (Tech forward effect)
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.08)';
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();

      animationFrameId = requestAnimationFrame(render2DEarth);
    };

    render2DEarth();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [webglError, currentEpochIndex, isRotating, activeEpoch.id]);

  return (
    <div className="space-y-6" id="earthviewer-dashboard">
      
      {/* Header Panel */}
      <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 relative overflow-hidden flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="absolute right-0 top-0 w-80 h-80 bg-blue-500/[0.02] blur-3xl rounded-full pointer-events-none" />
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-500/10 rounded-xl text-blue-400 border border-blue-500/20">
            <Globe className="w-7 h-7" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-extrabold text-white font-mono tracking-tight">EarthViewer Engine</h2>
              <span className="text-[10px] text-blue-400 font-mono bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20 uppercase">
                Pelican Mapping Legacy
              </span>
            </div>
            <p className="text-xs text-slate-400 font-sans mt-0.5">
              Simulador paleogeográfico de eras geológicas de la Tierra adaptado a la suite del ecosistema LuminaX.
            </p>
          </div>
        </div>
        <div className="p-3 bg-black/40 border border-white/5 rounded-xl font-mono text-[10px] text-slate-400 space-y-1.5 self-stretch md:self-auto flex flex-col justify-center">
          <div className="flex items-center justify-between gap-6">
            <span>REGISTRO DNDA:</span>
            <span className="text-amber-400 font-bold">1042422227-1</span>
          </div>
          <div className="flex items-center justify-between gap-6">
            <span>LICENCIA:</span>
            <span className="text-emerald-400 font-bold">PELICAN-SBR INTEGRACIÓN</span>
          </div>
        </div>
      </div>

      {/* Main Grid - Left UI Map Controls, Central Frame, Right Telemetry Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">

        {/* Column 1: Time Navigation / Epoch Selector (Span 4) */}
        <div className="lg:col-span-4 space-y-6 flex flex-col">
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-xl p-5 flex-1 flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-300 font-mono flex items-center gap-1.5 uppercase">
                  <Clock className="w-3.5 h-3.5 text-blue-400" /> Línea de Tiempo Geológica
                </span>
                <span className="text-[10px] text-slate-500 font-mono">Arb. Inmutable</span>
              </div>

              {/* Epoch List */}
              <div className="space-y-2.5">
                {EPOCHS.map((ep, idx) => (
                  <button
                    key={ep.id}
                    onClick={() => setCurrentEpochIndex(idx)}
                    className="w-full text-left p-3 rounded-lg border transition-all flex items-start gap-3 hover:scale-[1.01] bg-black/20 border-white/5 text-gray-400 hover:bg-black/40 hover:border-white/10"
                  >
                    <span className="p-1.5 rounded font-mono text-xs font-bold bg-white/5 text-slate-500">
                      {idx + 1}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold truncate block">{ep.name}</span>
                        {currentEpochIndex === idx && (
                          <span className="h-1.5 w-1.5 rounded-full bg-blue-400 animate-pulse" />
                        )}
                      </div>
                      <span className="text-[10px] text-gray-500 block font-mono mt-0.5">{ep.age}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Interactive Time Slider */}
            <div className="bg-black/50 border border-white/5 p-4 rounded-xl space-y-3.5 mt-5">
              <div className="flex items-center justify-between font-mono text-[10px]">
                <span className="text-gray-500">4.5B Años Atrás</span>
                <span className="text-blue-400 font-bold bg-blue-500/10 px-2.5 py-0.5 rounded border border-blue-500/20">
                  Año seleccionado: {activeEpoch.age}
                </span>
                <span className="text-gray-500">Futuro (+100A)</span>
              </div>

              <input
                type="range"
                min="0"
                max={EPOCHS.length - 1}
                step="1"
                value={currentEpochIndex}
                onChange={(e) => setCurrentEpochIndex(Number(e.target.value))}
                onMouseDown={() => setIsDragging(true)}
                onMouseUp={() => setIsDragging(false)}
                onTouchStart={() => setIsDragging(true)}
                onTouchEnd={() => setIsDragging(false)}
                className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />

              {/* Dual-Res Emulation Status Block */}
              <div className="flex items-center justify-between text-[10px] font-mono">
                <span className="text-slate-500">PUESTOS DE CARGA DE TEXTURA:</span>
                <span className="font-bold flex items-center gap-1.5 text-emerald-400">
                  {resolutionStatus === 'low' && (
                    <>🔴 TEXTURA BAJA (Sliding)</>
                  )}
                  {resolutionStatus === 'loading' && (
                    <>🔄 CARGANDO HD MAP (Paging)...</>
                  )}
                  {resolutionStatus === 'high' && (
                    <>🟢 TEXTURA ALTA DETALLE (Ok)</>
                  )}
                </span>
              </div>
            </div>

          </div>
        </div>

        {/* Column 2: 3D Sphere Interactive Frame Canvas (Span 5) */}
        <div className="lg:col-span-5 space-y-6 flex flex-col">
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-xl p-5 flex-1 flex flex-col justify-between relative">
            
            {/* Resolution/Status Overlay Tags */}
            <div className="absolute top-4 left-4 z-10 flex flex-col gap-2 font-mono text-[9px] pointer-events-none">
              <span className="bg-black/80 border border-white/10 px-2 py-1 rounded text-gray-300 flex items-center gap-1">
                <Layers className="w-3 h-3 text-blue-400" /> RENDERING: {webglError ? '2D Orthographic Globe' : 'WebGL 3D Globe'}
              </span>
              <span className="bg-black/80 border border-white/10 px-2 py-1 rounded text-gray-300">
                ROTACIÓN AUTO: <strong className={isRotating ? 'text-emerald-400' : 'text-slate-500'}>{isRotating ? 'ACTIVA' : 'PAUSADA'}</strong>
              </span>
            </div>

            {/* Custom Camera Tweaker & Coordinates (Pelican Mapping custom operator simulation) */}
            <div className="absolute top-4 right-4 z-10 flex flex-col gap-1.5 font-mono text-[9px]">
              <button
                onClick={() => setIsRotating(prev => !prev)}
                className="p-1.5 bg-black/80 hover:bg-black text-slate-300 border border-white/10 rounded transition-all flex items-center gap-1 cursor-pointer"
                title="Pausar Rotación"
              >
                {isRotating ? <Pause className="w-3.5 h-3.5 text-amber-500" /> : <Play className="w-3.5 h-3.5 text-emerald-500" />}
                <span>CTRL SPHERE</span>
              </button>
              <button
                onClick={() => {
                  if (webglError) {
                    setGeospatialMessage("Modo 2D: Vista Polar Focallizada");
                    return;
                  }
                  // Fly to North Pole
                  flyToCoords(0, 5, 4);
                }}
                className="p-1.5 bg-black/80 hover:bg-black text-slate-300 border border-white/10 rounded transition-all flex items-center gap-1 cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5 text-blue-400 animate-spin" /> Fly To Ártico
              </button>
              <button
                onClick={() => {
                  if (webglError) {
                    setGeospatialMessage("Modo 2D: Vista Ecuatorial");
                    return;
                  }
                  // Fly to equator
                  flyToCoords(0, 0, 7);
                }}
                className="p-1.5 bg-black/80 hover:bg-black text-slate-400 border border-white/10 rounded transition-all flex items-center gap-1 cursor-pointer"
              >
                <Camera className="w-3.5 h-3.5 text-purple-400" /> Fly To Ecuador
              </button>
            </div>

            {/* ThreeJs Canvas Container */}
            <div className="flex-1 flex items-center justify-center min-h-[300px] relative w-full">
              {resolutionStatus === 'loading' && !webglError && (
                <div className="absolute inset-0 bg-black/10 backdrop-blur-sm z-10 flex flex-col justify-center items-center font-mono text-xs text-blue-400 gap-2">
                  <RefreshCw className="w-6 h-6 animate-spin" />
                  <span>Sincronizando Mallas de Relieve...</span>
                </div>
              )}
              {webglError ? (
                <canvas 
                  ref={canvas2DRef} 
                  className="w-full h-[320px] md:h-[400px] block"
                />
              ) : (
                <div 
                  ref={canvasContainerRef} 
                  className="w-full h-[320px] md:h-[400px] cursor-grab active:cursor-grabbing"
                />
              )}
            </div>

            {/* Bottom Controls / Floating Legend */}
            <div className="bg-black/40 border border-white/5 p-3 rounded-lg text-center mt-3">
              <span className="text-[10px] text-slate-400 font-mono leading-relaxed block">
                🌐 Arrastre sobre el Globo para cambiar la luz de enfoque o use <strong>Fly To Coords</strong> para simular el comportamiento personalizado del ScreenSpaceCameraController de Cesium.
              </span>
            </div>

          </div>
        </div>

        {/* Column 3: Environmental Telemetry Dashboard & Legal (Span 3) */}
        <div className="lg:col-span-3 space-y-6 flex flex-col">
          
          {/* Detailed Stats Panel */}
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-xl p-5 flex flex-col gap-4">
            <h3 className="text-xs font-bold text-slate-300 font-mono flex items-center gap-1.5 uppercase">
              <TrendingUp className="w-3.5 h-3.5 text-blue-400" /> Estado de la Biosfera
            </h3>

            {/* Metrics Rows */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-black/30 border border-white/5 p-3 rounded-lg">
                <span className="text-[9px] text-gray-500 font-mono uppercase block">Temp. Promedio</span>
                <span className="text-base font-bold text-slate-200 mt-1 block">
                  {activeEpoch.temp} °C
                </span>
              </div>
              <div className="bg-black/30 border border-white/5 p-3 rounded-lg">
                <span className="text-[9px] text-gray-500 font-mono uppercase block">Nivel del Mar</span>
                <span className="text-base font-bold mt-1 block text-slate-200">
                  {activeEpoch.seaLevel > 0 ? `+${activeEpoch.seaLevel}m` : `${activeEpoch.seaLevel}m`}
                </span>
              </div>
              <div className="bg-black/30 border border-white/5 p-3 rounded-lg">
                <span className="text-[9px] text-gray-500 font-mono uppercase block">Nivel de CO2</span>
                <span className="text-base font-bold text-slate-200 mt-1 block">
                  {activeEpoch.co2} ppm
                </span>
              </div>
              <div className="bg-black/30 border border-white/5 p-3 rounded-lg">
                <span className="text-[9px] text-gray-500 font-mono uppercase block font-bold">Nivel de CO2/O2</span>
                <span className="text-base font-bold text-slate-200 mt-1 block">
                  {activeEpoch.o2} %
                </span>
              </div>
            </div>

            {/* Quick descriptive cards */}
            <div className="border border-white/5 rounded-lg p-3 bg-black/20 space-y-2">
              <h4 className="text-[10px] font-bold text-slate-300 font-mono uppercase">Forma de vida Dominante</h4>
              <p className="text-xs text-blue-400 font-sans italic">
                "{activeEpoch.dominantLife}"
              </p>
            </div>

            <div className="border border-white/5 rounded-lg p-3 bg-black/20 space-y-2">
              <h4 className="text-[10px] font-bold text-slate-300 font-mono uppercase">Geodinámica de Placas</h4>
              <p className="text-xs text-slate-400 font-sans leading-tight">
                {activeEpoch.continentStatus}
              </p>
            </div>
          </div>

          {/* Environmental Chart (Recharts integration) */}
          <div className="bg-[#151619] border border-[#2A2B2F] rounded-xl p-5 flex flex-col gap-3 flex-1">
            <h3 className="text-xs font-bold text-slate-300 font-mono flex items-center gap-1.5 uppercase">
              <Layers className="w-3.5 h-3.5 text-blue-400" /> Histórico Co2 vs Temp
            </h3>

            <div className="h-[120px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={CHART_DATA}
                  margin={{ top: 5, right: 5, left: -25, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="colorTemp" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorCo2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#52525b" fontSize={8} tickLine={false} />
                  <YAxis stroke="#52525b" fontSize={8} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#121316', borderColor: '#2A2B2F', color: '#fff', fontSize: 10 }}
                  />
                  <Area type="monotone" dataKey="temp" stroke="#ef4444" strokeWidth={1.5} fillOpacity={1} fill="url(#colorTemp)" name="Temperatura" />
                  <Area type="monotone" dataKey="co2" stroke="#38bdf8" strokeWidth={1} fillOpacity={1} fill="url(#colorCo2)" name="CO2 ppm" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* DNDA Verification Shield (Bank Security / IP Protection confirmation feedback) */}
            <div className="bg-amber-950/15 border border-amber-500/25 p-3 rounded-lg space-y-1.5 mt-auto">
              <div className="flex items-center gap-1.5 text-[10px] text-amber-400 font-bold uppercase tracking-wider font-mono">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-500 animate-pulse" /> Protection Shield Activo
              </div>
              <p className="text-[9px] text-gray-400 leading-tight">
                El motor EarthViewer SBR de Pelican y su base de datos geológica están blindados bajo la cédula <strong>1042422227-1</strong> contra cualquier intento de plagio corporativo o estafa financiera.
              </p>
            </div>
          </div>

        </div>

      </div>

      {/* WORKSPACE DE CERTIFICACIONES Y ACADEMIA (EDUTIN & CESIUM) */}
      <div className="bg-[#121316] border border-[#232429] rounded-2xl p-6 space-y-6 relative overflow-hidden" id="academic-telemetry-portal">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/[0.01] blur-3xl rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/[0.01] blur-3xl rounded-full pointer-events-none" />

        {/* Console Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/[0.05] pb-5">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-400 border border-emerald-500/20">
              <GraduationCap className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white font-mono tracking-tight flex items-center gap-2">
                Workspace de Formación & Certificaciones
              </h3>
              <div className="flex flex-wrap items-center gap-2 mt-1">
                <span className="text-[10px] font-mono text-gray-400 bg-white/5 px-2 py-0.5 rounded flex items-center gap-1">
                  <User className="w-2.5 h-2.5 text-emerald-400" /> Jhoana Cabana
                </span>
                <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 flex items-center gap-1">
                  <Mail className="w-2.5 h-2.5" /> jhoanacabana16@gmail.com
                </span>
                <span className="text-[10px] font-mono text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20">
                  LuminaX Academic Integration
                </span>
              </div>
            </div>
          </div>

          {/* Academy Selector Toggle */}
          <div className="p-1 bg-[#0A0A0B] border border-white/5 rounded-xl flex gap-1">
            <button
              onClick={() => { setSelectedAcademy('edutin'); setSelectedAnswer(null); setQuizFeedback(''); setQuizSuccess(null); }}
              className={`px-4 py-2 rounded-lg text-xs font-bold font-mono transition-all uppercase flex items-center gap-1.5 ${
                selectedAcademy === 'edutin'
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" /> Academia Edutin
            </button>
            <button
              onClick={() => { setSelectedAcademy('cesium'); setSelectedAnswer(null); setQuizFeedback(''); setQuizSuccess(null); }}
              className={`px-4 py-2 rounded-lg text-xs font-bold font-mono transition-all uppercase flex items-center gap-1.5 ${
                selectedAcademy === 'cesium'
                  ? 'bg-blue-500/15 text-blue-400 border border-blue-500/20'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5" /> Cesium Certification
            </button>
          </div>
        </div>

        {/* Toggleable Active Workspace Container */}
        {selectedAcademy === 'edutin' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Course Selector Menu */}
            <div className="lg:col-span-4 space-y-3">
              <span className="text-[10px] font-bold text-gray-500 font-mono uppercase tracking-wider block">Rutas Académicas Activas</span>
              
              {/* Course 1: Data Analysis */}
              <button
                onClick={() => { setSelectedCourse('data_analysis'); setSelectedAnswer(null); setQuizFeedback(''); setQuizSuccess(null); }}
                className={`w-full text-left p-4 rounded-xl border transition-all flex flex-col gap-2 ${
                  selectedCourse === 'data_analysis'
                    ? 'bg-emerald-500/[0.04] border-emerald-500/30'
                    : 'bg-black/20 border-white/5 hover:border-white/10'
                }`}
              >
                <div className="flex justify-between items-center w-full">
                  <span className={`text-xs font-bold font-mono ${selectedCourse === 'data_analysis' ? 'text-emerald-400' : 'text-gray-300'}`}>
                    Análisis de Datos
                  </span>
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-mono border border-emerald-500/10">
                    {dataProgress}%
                  </span>
                </div>
                <div className="w-full bg-gray-900 rounded-full h-1">
                  <div className="bg-emerald-500 h-1 rounded-full transition-all duration-300" style={{ width: `${dataProgress}%` }} />
                </div>
                <span className="text-[10px] text-slate-500 font-sans">Visualización estadística, minería, modelos predictivos y BigQuery.</span>
              </button>

              {/* Course 2: AI Programming */}
              <button
                onClick={() => { setSelectedCourse('ai_programming'); setSelectedAnswer(null); setQuizFeedback(''); setQuizSuccess(null); }}
                className={`w-full text-left p-4 rounded-xl border transition-all flex flex-col gap-2 ${
                  selectedCourse === 'ai_programming'
                    ? 'bg-emerald-500/[0.04] border-emerald-500/30'
                    : 'bg-black/20 border-white/5 hover:border-white/10'
                }`}
              >
                <div className="flex justify-between items-center w-full">
                  <span className={`text-xs font-bold font-mono ${selectedCourse === 'ai_programming' ? 'text-emerald-400' : 'text-gray-300'}`}>
                    Software Programación IA
                  </span>
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-mono border border-emerald-500/10">
                    {aiProgress}%
                  </span>
                </div>
                <div className="w-full bg-gray-900 rounded-full h-1">
                  <div className="bg-emerald-500 h-1 rounded-full transition-all duration-300" style={{ width: `${aiProgress}%` }} />
                </div>
                <span className="text-[10px] text-slate-500 font-sans">Redes neuronales, LLMs locales, TensorFlow, C++ FFI para Android/Windows.</span>
              </button>

              {/* Course 3: Project Management */}
              <button
                onClick={() => { setSelectedCourse('project_management'); setSelectedAnswer(null); setQuizFeedback(''); setQuizSuccess(null); }}
                className={`w-full text-left p-4 rounded-xl border transition-all flex flex-col gap-2 ${
                  selectedCourse === 'project_management'
                    ? 'bg-emerald-500/[0.04] border-emerald-500/30'
                    : 'bg-black/20 border-white/5 hover:border-white/10'
                }`}
              >
                <div className="flex justify-between items-center w-full">
                  <span className={`text-xs font-bold font-mono ${selectedCourse === 'project_management' ? 'text-emerald-400' : 'text-gray-300'}`}>
                    Gestión de Proyectos
                  </span>
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-1.5 py-0.5 rounded font-mono border border-emerald-500/10">
                    {pmProgress}%
                  </span>
                </div>
                <div className="w-full bg-gray-900 rounded-full h-1">
                  <div className="bg-emerald-500 h-1 rounded-full transition-all duration-300" style={{ width: `${pmProgress}%` }} />
                </div>
                <span className="text-[10px] text-slate-500 font-sans">Marcos de gestión ágil Scrum & Kanban, presupuestos de ingeniería, gobernanza.</span>
              </button>
            </div>

            {/* Right Course Details / Active Interactive Practicing Test Panel */}
            <div className="lg:col-span-8 bg-black/40 border border-white/5 rounded-xl p-5 flex flex-col justify-between">
              
              {selectedCourse === 'data_analysis' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-white/5 pb-3">
                    <div>
                      <h4 className="text-sm font-bold text-white font-mono">Curso Internacional en Análisis de Datos</h4>
                      <p className="text-[10px] text-slate-400 font-sans mt-0.5">Certificado académico oficial proveído por Edutin Academy USA.</p>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded">ID: EDUTIN-DA-1042422227</span>
                  </div>

                  {/* Syllabus / Key competencies */}
                  <div>
                    <span className="text-[9px] font-bold text-gray-500 font-mono uppercase block mb-1.5">Módulos de Competencia</span>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {['Limpieza SQL avanzada', 'D3.js & Recharts Visuals', 'Análisis Geológico/Exploración', 'Modelos Predictivos (R)', 'Cálculo de Regalías', 'Querying BigQuery Cloud'].map(m => (
                        <div key={m} className="p-2 bg-white/5 border border-white/5 rounded text-[10px] text-slate-300 font-mono flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> {m}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Interactive simulated certification test */}
                  <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl space-y-3">
                    <span className="text-[10px] font-bold text-gray-400 font-mono uppercase flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-emerald-400 animate-pulse" /> Prueba de Certificación Interactiva:
                    </span>
                    <p className="text-xs text-white leading-relaxed">
                      ¿Cuál es el valor estratégico principal de implementar proyecciones de datos volumétricos en 3D en sistemas minero-geológicos en tiempo real?
                    </p>
                    
                    <div className="space-y-2 mt-2">
                      {[
                        { id: 0, text: "Garantizar correlaciones de relieve fidedignas para estimación volumétrica de yacimientos con bajo error cuadrático.", isCorrect: true },
                        { id: 1, text: "Apalancar financieramente deudas ficticias de terceros bajo títulos DNDA.", isCorrect: false },
                        { id: 2, text: "Excluir tecnologías IoT para que la minería dependa únicamente de procesos manuales tradicionales.", isCorrect: false }
                      ].map(ans => (
                        <button
                          key={ans.id}
                          onClick={() => setSelectedAnswer(ans.id)}
                          className={`w-full text-left p-3 rounded-lg border text-xs text-slate-300 transition-all flex items-center gap-3 ${
                            selectedAnswer === ans.id
                              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                              : 'bg-black/20 border-white/5 hover:bg-black/40'
                          }`}
                        >
                          <span className="font-bold text-[10px] bg-white/5 px-2 py-0.5 rounded">{String.fromCharCode(65 + ans.id)}</span>
                          <span className="flex-1">{ans.text}</span>
                        </button>
                      ))}
                    </div>

                    {/* Action trigger & Validation feedback */}
                    <div className="flex items-center justify-between gap-4 mt-4 pt-2 border-t border-white/5">
                      <button
                        onClick={() => {
                          if (selectedAnswer === null) return;
                          if (selectedAnswer === 0) {
                            setQuizSuccess(true);
                            setDataProgress(100);
                            setQuizFeedback("¡Respuesta correcta! Criterio de validación geo-estadística aprobado. Progreso del curso fijado en 100%. Generando Certificado.");
                          } else {
                            setQuizSuccess(false);
                            setQuizFeedback("Respuesta incorrecta. Revise los módulos de regresión espacial e intente de nuevo.");
                          }
                        }}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-black text-xs font-bold font-mono rounded-lg transition-colors cursor-pointer"
                      >
                        Enviar Evaluación de Curso
                      </button>
                      {quizFeedback && (
                        <span className={`text-[10px] font-mono flex-1 text-right ${quizSuccess ? 'text-emerald-400 font-bold' : 'text-red-400'}`}>
                          {quizFeedback}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {selectedCourse === 'ai_programming' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-white/5 pb-3">
                    <div>
                      <h4 className="text-sm font-bold text-white font-mono">Curso Técnico: Software Programación IA</h4>
                      <p className="text-[10px] text-slate-400 font-sans mt-0.5">Metodología de sistemas conexionistas e inferencias locales en tiempo real.</p>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded">ID: EDUTIN-AIP-278980394</span>
                  </div>

                  <div>
                    <span className="text-[9px] font-bold text-gray-500 font-mono uppercase block mb-1.5">Módulos de Competencia</span>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {['TensorFlow Lite Integration', 'C++ JNI/FFI cross-compiling', 'Vertex AI API Endpoints', 'Compilación ARM64 / Win64', 'Finetuning de LLMs locales', 'Protección de LLM Weights (KMS)'].map(m => (
                        <div key={m} className="p-2 bg-white/5 border border-white/5 rounded text-[10px] text-slate-300 font-mono flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> {m}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl space-y-3">
                    <span className="text-[10px] font-bold text-gray-400 font-mono uppercase flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-emerald-400 animate-pulse" /> Prueba de Certificación Interactiva:
                    </span>
                    <p className="text-xs text-white leading-relaxed">
                      ¿Qué técnica de optimización local de IA resulta crítica para desplegar modelos LLM interactivos que se ejecuten localmente en dispositivos móviles sin saturar la RAM?
                    </p>
                    
                    <div className="space-y-2 mt-2">
                      {[
                        { id: 0, text: "Aumentar el número de peticiones HTTP en bucle hacia servidores web.", isCorrect: false },
                        { id: 1, text: "Cuantización post-entrenamiento (GGUF / peso de pesos de 16-bit a 4-bit enteros) con FFI nativo optimizado.", isCorrect: true },
                        { id: 2, text: "Redireccionar todo el flujo de cómputo matemático a un iframe web no responsivo.", isCorrect: false }
                      ].map(ans => (
                        <button
                          key={ans.id}
                          onClick={() => setSelectedAnswer(ans.id)}
                          className={`w-full text-left p-3 rounded-lg border text-xs text-slate-300 transition-all flex items-center gap-3 ${
                            selectedAnswer === ans.id
                              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                              : 'bg-black/20 border-white/5 hover:bg-black/40'
                          }`}
                        >
                          <span className="font-bold text-[10px] bg-white/5 px-2 py-0.5 rounded">{String.fromCharCode(65 + ans.id)}</span>
                          <span className="flex-1">{ans.text}</span>
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center justify-between gap-4 mt-4 pt-2 border-t border-white/5">
                      <button
                        onClick={() => {
                          if (selectedAnswer === null) return;
                          if (selectedAnswer === 1) {
                            setQuizSuccess(true);
                            setAiProgress(100);
                            setQuizFeedback("¡Respuesta Correcta! La cuantización y uso de FFI agiliza la inferencia local de pesos LLM enormemente. Progreso: 100%.");
                          } else {
                            setQuizSuccess(false);
                            setQuizFeedback("Incorrecto. Recuerde calcular el balance de latencia local de memoria física.");
                          }
                        }}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-black text-xs font-bold font-mono rounded-lg transition-colors cursor-pointer"
                      >
                        Enviar Evaluación de Curso
                      </button>
                      {quizFeedback && (
                        <span className={`text-[9px] font-mono flex-1 text-right ${quizSuccess ? 'text-emerald-400 font-bold' : 'text-red-400'}`}>
                          {quizFeedback}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {selectedCourse === 'project_management' && (
                <div className="space-y-4">
                  <div className="flex items-center justify-between border-b border-white/5 pb-3">
                    <div>
                      <h4 className="text-sm font-bold text-white font-mono">Gestión de Proyectos Tecnológicos AI & Geospatial</h4>
                      <p className="text-[10px] text-slate-400 font-sans mt-0.5">Administración de de recursos, diagramación Gantt crítica, y mitigación de cuellos de botella.</p>
                    </div>
                    <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded">ID: EDUTIN-GPR-5042422</span>
                  </div>

                  <div>
                    <span className="text-[9px] font-bold text-gray-500 font-mono uppercase block mb-1.5">Módulos de Competencia</span>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {['Gobernanza de Proyectos SBR', 'Scrum Sprint Burndowns', 'Soberanía de Código & Propiedad Intelectual', 'Gestión de Riesgo Productivo', 'Planificación de Presupuestos', 'Metodologías DevOps CI/CD'].map(m => (
                        <div key={m} className="p-2 bg-white/5 border border-white/5 rounded text-[10px] text-slate-300 font-mono flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" /> {m}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white/[0.02] border border-white/5 p-4 rounded-xl space-y-3">
                    <span className="text-[10px] font-bold text-gray-400 font-mono uppercase flex items-center gap-1.5">
                      <Terminal className="w-3.5 h-3.5 text-emerald-400 animate-pulse" /> Prueba de Certificación Interactiva:
                    </span>
                    <p className="text-xs text-white leading-relaxed">
                      ¿Qué métrica se utiliza en los flujos ágiles para predecir cuántos puntos de historia de usuario se pueden comprometer de forma realista para el próximo Sprint de desarrollo?
                    </p>
                    
                    <div className="space-y-2 mt-2">
                      {[
                        { id: 0, text: "La velocidad de sprint (Sprint Velocity) histórica promedio de los últimos ciclos del equipo.", isCorrect: true },
                        { id: 1, text: "El tamaño total de almacenamiento en la base de datos Firestore.", isCorrect: false },
                        { id: 2, text: "La fluctuación térmica global de las eras geológicas terrestres.", isCorrect: false }
                      ].map(ans => (
                        <button
                          key={ans.id}
                          onClick={() => setSelectedAnswer(ans.id)}
                          className={`w-full text-left p-3 rounded-lg border text-xs text-slate-300 transition-all flex items-center gap-3 ${
                            selectedAnswer === ans.id
                              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-300'
                              : 'bg-black/20 border-white/5 hover:bg-black/40'
                          }`}
                        >
                          <span className="font-bold text-[10px] bg-white/5 px-2 py-0.5 rounded">{String.fromCharCode(65 + ans.id)}</span>
                          <span className="flex-1">{ans.text}</span>
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center justify-between gap-4 mt-4 pt-2 border-t border-white/5">
                      <button
                        onClick={() => {
                          if (selectedAnswer === null) return;
                          if (selectedAnswer === 0) {
                            setQuizSuccess(true);
                            setPmProgress(100);
                            setQuizFeedback("¡Exitoso! La velocidad de sprint permite predicciones certeras bajo marcos iterativos Scrum. Progreso: 100%.");
                          } else {
                            setQuizSuccess(false);
                            setQuizFeedback("Incorrecto. Considere el cálculo ágil sobre el backlog estimado.");
                          }
                        }}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-black text-xs font-bold font-mono rounded-lg transition-colors cursor-pointer"
                      >
                        Enviar Evaluación de Curso
                      </button>
                      {quizFeedback && (
                        <span className={`text-[9px] font-mono flex-1 text-right ${quizSuccess ? 'text-emerald-400 font-bold' : 'text-red-400'}`}>
                          {quizFeedback}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Dynamic Certificate Generator on 100% completion */}
              {((selectedCourse === 'data_analysis' && dataProgress === 100) ||
                (selectedCourse === 'ai_programming' && aiProgress === 100) ||
                (selectedCourse === 'project_management' && pmProgress === 100)) && (
                <div className="mt-5 bg-gradient-to-r from-emerald-950/20 to-teal-950/20 border border-emerald-500/30 p-5 rounded-xl space-y-4">
                  <div className="flex items-center gap-2.5">
                    <span className="p-1 px-2.5 bg-emerald-500/20 text-emerald-400 rounded-full text-xs font-mono font-extrabold animate-pulse">DIPLOMA AUTOMÁTICO</span>
                    <h5 className="text-xs font-bold text-slate-100 font-mono uppercase">Academics Edutin Certificado Autoverificado</h5>
                  </div>
                  
                  <div className="border border-white/10 bg-black/60 p-6 rounded-lg text-center space-y-3 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rotate-45 transform translate-x-10 -translate-y-10" />
                    
                    <span className="text-[10px] font-mono tracking-widest text-emerald-400 uppercase font-bold">CERTIFICADO DE LOGRO Y ACREDITACIÓN</span>
                    
                    <h3 className="text-base font-extrabold text-white tracking-wide">Jhoana Cabana</h3>
                    
                    <p className="text-xs text-gray-300 max-w-lg mx-auto">
                      Ha completado satisfactoriamente los requisitos teóricos y prácticos del ciclo formativo de <strong className="text-emerald-400">{selectedCourse === 'data_analysis' ? 'Análisis de Datos Avanzado' : selectedCourse === 'ai_programming' ? 'Software Programación IA' : 'Planificación y Dirección de Proyectos Tecnológicos'}</strong> expedido de forma soberana a la cuenta de correo oficial <span className="text-blue-300 underline">jhoanacabana16@gmail.com</span>.
                    </p>

                    <div className="flex flex-wrap items-center justify-around gap-6 pt-4 text-[9px] font-mono text-gray-500 border-t border-white/[0.05]">
                      <div>
                        <span>REGISTRO ACADÉMICO:</span>
                        <p className="text-emerald-500 font-bold">EDUTIN-ID-{Math.floor(Math.random() * 900000 + 100000)}</p>
                      </div>
                      <div>
                        <span>AUTORIZADO POR:</span>
                        <p className="text-slate-300 font-bold">SBR PELICAN ACADEMICS</p>
                      </div>
                      <div>
                        <span>ESTADO DE REGISTRO:</span>
                        <p className="text-emerald-400 font-bold">FIRMA DIGITAL ACTIVA</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>

          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="cesium-integration-portal">
            
            {/* Left Console Credentials Verification */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-[#151619] border border-[#2A2B2F] p-5 rounded-xl space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-slate-300 font-mono uppercase tracking-wider flex items-center gap-1">
                    <Key className="w-3.5 h-3.5 text-blue-400" /> Cesium Ion Credentials
                  </span>
                  <span className="text-[9px] bg-emerald-500/15 text-emerald-400 font-mono px-2 py-0.5 rounded border border-emerald-500/20 font-bold">
                    ACTIVE SBR LINKED
                  </span>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-mono text-gray-500 uppercase">Registered Developer Certificate Link</label>
                  <div className="flex items-center gap-2 bg-black/40 border border-white/5 rounded-lg px-3 py-2 text-xs font-mono text-slate-300">
                    <User className="w-3.5 h-3.5 text-blue-400" />
                    <span>jhoanacabana16@gmail.com</span>
                  </div>
                </div>

                {/* Secure token manager */}
                <div className="space-y-2">
                  <label className="text-[10px] font-mono text-gray-500 uppercase flex items-center justify-between">
                    <span>Cesium ion Access Token</span>
                    <span className="text-[8px] text-gray-500 italic block">Local Storage Sync</span>
                  </label>
                  <div className="relative">
                    <input
                      type="password"
                      value={cesiumToken}
                      onChange={(e) => handleSaveToken(e.target.value)}
                      className="w-full bg-black/60 border border-white/5 rounded-lg px-3 py-2 pr-10 text-xs font-mono text-blue-300 focus:outline-none focus:border-blue-500/50"
                      placeholder="Input custom ion token..."
                    />
                    <Key className="w-3.5 h-3.5 text-gray-500 absolute right-3 top-2.5" />
                  </div>
                </div>

                {/* Cesium Geo-Focal Controller Tool (Lat & Lng inputs which converts directly and focuses 3D WebGL camera on the Globe ref) */}
                <div className="bg-blue-500/[0.02] border border-blue-500/10 p-4 rounded-xl space-y-3">
                  <span className="text-[10px] font-bold text-blue-400 font-mono uppercase flex items-center gap-1.5">
                    <Compass className="w-3.5 h-3.5 text-blue-400" /> Cesium Geo-Focal Controller
                  </span>
                  <p className="text-[10px] text-gray-400 leading-tight">
                    Simule el direccionamiento de satélites ingresando coordenadas geográficas. El modelo WebGL orbitará de forma matemática al foco fijado.
                  </p>
                  
                  <div className="grid grid-cols-2 gap-3.5">
                    <div>
                      <label className="text-[9px] font-mono text-gray-500 block mb-1">Latitud (°)</label>
                      <input
                        type="number"
                        step="0.0001"
                        value={customLat}
                        onChange={(e) => setCustomLat(e.target.value)}
                        className="w-full bg-black/50 border border-white/5 rounded px-2.5 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] font-mono text-gray-500 block mb-1">Longitud (°)</label>
                      <input
                        type="number"
                        step="0.0001"
                        value={customLng}
                        onChange={(e) => setCustomLng(e.target.value)}
                        className="w-full bg-black/50 border border-white/5 rounded px-2.5 py-1.5 text-xs font-mono text-white focus:outline-none focus:border-blue-500"
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      const latNum = parseFloat(customLat);
                      const lngNum = parseFloat(customLng);
                      if (!isNaN(latNum) && !isNaN(lngNum)) {
                        flyToLatLng(latNum, lngNum, "Punto de Inclinación Personalizado");
                      }
                    }}
                    className="w-full py-2 bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-black font-mono font-bold text-xs rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5" /> Re-orbitar Cámara WebGL en Punto
                  </button>
                </div>
              </div>
            </div>

            {/* Right: Code Sandbox & Geospatial telemetry stream simulator */}
            <div className="lg:col-span-7 bg-[#151619] border border-[#2A2B2F] rounded-xl p-5 flex flex-col justify-between">
              
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div>
                    <h4 className="text-xs font-bold text-white font-mono uppercase tracking-wide">Cesium Ion Developer Sandbox</h4>
                    <p className="text-[10px] text-slate-400 font-sans mt-0.5">Sintaxis certificada para integraciones nativas de simulación geoespacial.</p>
                  </div>
                  <span className="text-[9px] font-mono text-blue-400 bg-blue-500/10 px-2 py-1 rounded">ESTATUS: READY_TO_CERTIFY</span>
                </div>

                {/* Preset Geological Test Stations triggers (triggers flyToLatLng converts coordinates of real mineral hubs!) */}
                <div>
                  <span className="text-[9px] font-bold text-gray-500 font-mono uppercase block mb-2">Preset Geodesic Research targets</span>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                    <button
                      onClick={() => { setCustomLat('6.2442'); setCustomLng('-75.5812'); flyToLatLng(6.2442, -75.5812, 'LuminaX Medellin AI Hub Dome'); }}
                      className="p-2.5 bg-black/40 hover:bg-black/80 border border-white/5 rounded text-[10px] text-slate-300 font-mono text-left space-y-1 transition-all"
                    >
                      <div className="text-emerald-400 font-bold">Medellín Hub (Colombia)</div>
                      <div className="text-[8px] text-gray-500">[Lat: 6.24°, Lng: -75.58°]</div>
                    </button>

                    <button
                      onClick={() => { setCustomLat('-15.8402'); setCustomLng('-70.0219'); flyToLatLng(-15.8402, -70.0219, 'Puno Geological High Station'); }}
                      className="p-2.5 bg-black/40 hover:bg-black/80 border border-white/5 rounded text-[10px] text-slate-300 font-mono text-left space-y-1 transition-all"
                    >
                      <div className="text-blue-400 font-bold">Altiplano Puno (Perú)</div>
                      <div className="text-[8px] text-gray-500">[Lat: -15.84°, Lng: -70.02°]</div>
                    </button>

                    <button
                      onClick={() => { setCustomLat('40.0150'); setCustomLng('-105.2705'); flyToLatLng(40.0150, -105.2705, 'Cesium Main Lab Boulder'); }}
                      className="p-2.5 bg-black/40 hover:bg-black/80 border border-white/5 rounded text-[10px] text-slate-300 font-mono text-left space-y-1 transition-all"
                    >
                      <div className="text-purple-400 font-bold">Boulder Labs (USA)</div>
                      <div className="text-[8px] text-gray-500">[Lat: 40.01°, Lng: -105.27°]</div>
                    </button>
                  </div>
                </div>

                {/* Interactive Code Playground Code View tab */}
                <div className="space-y-2">
                  <span className="text-[9px] font-bold text-gray-500 font-mono uppercase block">Sample Cesium integration boilerplate</span>
                  
                  <div className="bg-black/80 rounded-lg p-3 font-mono text-[9px] border border-white/5 text-emerald-400 leading-relaxed overflow-x-auto relative">
                    <div className="absolute top-2 right-2 flex items-center gap-1.5 text-[8px] text-gray-500">
                      <span>JavaScript ES6</span>
                      <Code className="w-3 h-3" />
                    </div>
                    
                    <span className="text-purple-400">import</span> {"{ Viewer, Ion, createOsmBuildings3DTileset }"} <span className="text-purple-400">from</span> <span className="text-orange-300">'@cesium/engine'</span>;<br/>
                    <br/>
                    <span className="text-gray-500">// Configure Cesium Ion unified token with official certification key</span><br/>
                    Ion.defaultAccessToken = <span className="text-orange-300">"{cesiumToken.slice(0, 32)}..."</span>;<br/>
                    <br/>
                    <span className="text-purple-400">const</span> viewer = <span className="text-purple-400">new</span> Viewer(<span className="text-[#38bdf8]">'cesium-3d-screen'</span>, {"{"}<br/>
                    &nbsp;&nbsp;terrainProvider: await createWorldTerrainAsync(),<br/>
                    &nbsp;&nbsp;geocoder: <span className="text-blue-300">true</span>,<br/>
                    &nbsp;&nbsp;emailHook: <span className="text-orange-300">"jhoanacabana16@gmail.com"</span><br/>
                    {"});"}<br/>
                    <br/>
                    <span className="text-gray-500">// Fly target mathematical controller mirroring WebGL orbit</span><br/>
                    viewer.camera.flyTo({"{"}<br/>
                    &nbsp;&nbsp;destination: Cartesian3.fromDegrees(<span className="text-blue-300">{Number(customLng).toFixed(4)}</span>, <span className="text-blue-300">{Number(customLat).toFixed(4)}</span>, <span className="text-amber-400">12000000.0</span>)<br/>
                    {"});"}
                  </div>
                </div>
              </div>

              {/* Feed logs simulated streaming content */}
              <div className="mt-5 bg-[#0D0E11] border border-white/[0.04] rounded-lg p-3.5 space-y-2 font-mono text-[10px]">
                <div className="flex items-center gap-1 text-blue-400 uppercase font-bold">
                  <Terminal className="w-3.5 h-3.5" /> Cesium Ion Live Stream Telemetry
                </div>
                <div className="text-gray-400 leading-relaxed space-y-1">
                  <div>[ION_CONNECT] Iniciando consulta segura a la cuenta: <strong className="text-slate-200">jhoanacabana16@gmail.com</strong></div>
                  <div>[GEO_PROJ] Sincronizado con sensor de relieve Pelican DNDA CC-1042422227-1</div>
                  <div className="text-emerald-400 font-bold">✓ {geospatialMessage}</div>
                </div>
              </div>

            </div>

          </div>
        )}
      </div>

      {/* Pelican Mapping & HHMI Chronicles Accordion / Dev info summary */}
      <div className="bg-[#121316] border border-[#232429] rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-400" />
          Crónicas de Pelican Mapping & EarthViewer (Howard Hughes Medical Institute)
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-xs text-gray-400 leading-relaxed font-sans">
          <div className="bg-black/20 border border-white/5 p-4 rounded-xl space-y-2">
            <h4 className="font-bold text-slate-300 font-mono uppercase flex items-center gap-1.5">
              <Cpu className="w-3.5 h-3.5 text-blue-400" /> El Desafío del Almacenamiento
            </h4>
            <p>
              La obra de arte original provista por HHMI contenía un mapa global único de alta definición por cada segundo geológico. Al correr este simulador en Chromebooks escolares de bajos recursos, cargar todas las texturas de golpe desbordaba la memoria de Javascript, lo que conllevaba interrupciones en la renderización.
            </p>
          </div>

          <div className="bg-black/20 border border-white/5 p-4 rounded-xl space-y-2">
            <h4 className="font-bold text-slate-300 font-mono uppercase flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-emerald-400" /> Solución del Doble Mapa (Paging)
            </h4>
            <p>
              Pelican Mapping diseñó una infraestructura inteligente: cargar un mapa global de baja resolución extremadamente ligero para cuando el estudiante deslizara la escala temporal de forma acelerada, y gatillar un refresco de alta resolución en cuanto detuvieran la barra. Una transición fluida sin demoras técnicas.
            </p>
          </div>

          <div className="bg-black/20 border border-white/5 p-4 rounded-xl space-y-2">
            <h4 className="font-bold text-slate-300 font-mono uppercase flex items-center gap-1.5">
              <Compass className="w-3.5 h-3.5 text-purple-400" /> Sincronismo Multiplataforma
            </h4>
            <p>
              Partiendo de una base HTML5 y Cesium, Pelican Mapping para HHMI expandió este código a plataformas de escritorio utilizando NW.js para Windows y MacOS, y finalmente empaquetó variantes nativas de Android e iOS a través de Apache Cordova. Un éxito asombroso de portabilidad de software educativo.
            </p>
          </div>
        </div>

        {/* Legal DNDA Colombia compliance banner */}
        <div className="bg-gradient-to-r from-slate-900 to-[#121c18] border border-emerald-500/25 p-4 rounded-xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="p-1.5 bg-emerald-500/10 rounded border border-emerald-500/20 text-emerald-400">
              <Scale className="w-5 h-5" />
            </span>
            <div>
              <p className="text-xs text-white font-bold font-mono uppercase">
                Registro de Software Registrado con Éxito - Dirección Nacional de Derechos de Autor
              </p>
              <p className="text-[10px] text-gray-500 font-sans mt-0.5">
                Protección estatal inalienable asignada a la Cédula de Ciudadanía 1042422227-1. Se prohíbe explícitamente el uso de esta suite para apalancamientos o garantías de deudas financieras de terceros.
              </p>
            </div>
          </div>
          <div className="bg-emerald-500/10 text-emerald-400 text-[10px] font-mono px-3 py-1 rounded border border-emerald-500/20 font-bold">
            VERIFICACIÓN ESTADO: ORIGINAL_SECURE
          </div>
        </div>
      </div>

    </div>
  );
}
