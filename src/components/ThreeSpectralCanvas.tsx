import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { SpectralBin } from '../server/resonanceOracleEngine';
import { Maximize2, Minimize2, Eye, RefreshCw, Palette } from 'lucide-react';

interface ThreeSpectralCanvasProps {
  bins: SpectralBin[];
  noiseFloorDbm: number;
  peakFreqHz: number;
  peakPowerDbm: number;
  isFilterEngaged: boolean;
  symmetryIndex: number;
}

export const ThreeSpectralCanvas: React.FC<ThreeSpectralCanvasProps> = ({
  bins,
  noiseFloorDbm,
  peakFreqHz,
  peakPowerDbm,
  isFilterEngaged,
  symmetryIndex
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [colorTheme, setColorTheme] = useState<'VIRIDIS' | 'PLASMA' | 'CYAN_GOLD'>('CYAN_GOLD');
  const [viewMode, setViewMode] = useState<'WATERFALL' | 'ORBITAL_TOROID'>('WATERFALL');
  const [isRotating, setIsRotating] = useState<boolean>(true);
  const [isExpanded, setIsExpanded] = useState<boolean>(false);

  // Keep references to Three.js objects
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const animationFrameId = useRef<number | null>(null);
  const meshGroupRef = useRef<THREE.Group | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth || 800;
    const height = containerRef.current.clientHeight || 340;

    // 1. Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;
    scene.background = new THREE.Color(0x0a0c10);
    scene.fog = new THREE.FogExp2(0x0a0c10, 0.015);

    // 2. Camera
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 24, 38);
    camera.lookAt(0, 0, 0);

    // 3. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;

    // Clear previous children
    while (containerRef.current.firstChild) {
      containerRef.current.removeChild(containerRef.current.firstChild);
    }
    containerRef.current.appendChild(renderer.domElement);

    // 4. Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x06b6d4, 1.5);
    dirLight1.position.set(20, 40, 20);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xf59e0b, 1.2);
    dirLight2.position.set(-20, 20, -20);
    scene.add(dirLight2);

    // 5. Grid Helper
    const grid = new THREE.GridHelper(40, 20, 0x06b6d4, 0x1e293b);
    grid.position.y = -6;
    scene.add(grid);

    // 6. Mesh Group
    const meshGroup = new THREE.Group();
    meshGroupRef.current = meshGroup;
    scene.add(meshGroup);

    // Resize observer
    const handleResize = () => {
      if (!containerRef.current || !rendererRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      rendererRef.current.setSize(w, h);
    };

    const resizeObserver = new ResizeObserver(() => handleResize());
    resizeObserver.observe(containerRef.current);

    // Render loop
    let angle = 0;
    const animate = () => {
      animationFrameId.current = requestAnimationFrame(animate);

      if (meshGroupRef.current && isRotating) {
        angle += 0.006;
        meshGroupRef.current.rotation.y = angle;
      }

      renderer.render(scene, camera);
    };
    animate();

    return () => {
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current);
      resizeObserver.disconnect();
      renderer.dispose();
    };
  }, [isExpanded]);

  // Update Geometry when bins or mode changes
  useEffect(() => {
    if (!meshGroupRef.current) return;
    const group = meshGroupRef.current;

    // Clean existing meshes
    while (group.children.length > 0) {
      const child = group.children[0] as THREE.Mesh;
      if (child.geometry) child.geometry.dispose();
      if (Array.isArray(child.material)) {
        child.material.forEach(m => m.dispose());
      } else if (child.material) {
        child.material.dispose();
      }
      group.remove(child);
    }

    if (!bins || bins.length === 0) return;

    if (viewMode === 'WATERFALL') {
      // Create Waterfall 3D Spectral Plane / Ribbons
      const rows = 16;
      const cols = bins.length;
      const geom = new THREE.PlaneGeometry(36, 24, cols - 1, rows - 1);
      geom.rotateX(-Math.PI / 2);

      const positions = geom.attributes.position;
      const colors = new Float32Array(positions.count * 3);

      for (let i = 0; i < positions.count; i++) {
        const colIdx = i % cols;
        const rowIdx = Math.floor(i / cols);
        const bin = bins[colIdx] || { amplitudeDbm: -90 };

        // Amplitude height displacement with row decay
        const rowDecay = Math.exp(-rowIdx * 0.15);
        const normalizedAmp = Math.max(0, (bin.amplitudeDbm - noiseFloorDbm) / 70);
        const height = normalizedAmp * 9 * rowDecay;

        positions.setY(i, height - 5);

        // Color mapping
        let r = 0, g = 0.5, b = 0.9;
        if (colorTheme === 'CYAN_GOLD') {
          // Cyan to Amber-Gold
          r = THREE.MathUtils.lerp(0.02, 0.96, normalizedAmp);
          g = THREE.MathUtils.lerp(0.71, 0.62, normalizedAmp);
          b = THREE.MathUtils.lerp(0.83, 0.07, normalizedAmp);
        } else if (colorTheme === 'VIRIDIS') {
          // Deep purple to yellow
          r = THREE.MathUtils.lerp(0.26, 0.99, normalizedAmp);
          g = THREE.MathUtils.lerp(0.01, 0.90, normalizedAmp);
          b = THREE.MathUtils.lerp(0.33, 0.14, normalizedAmp);
        } else {
          // Plasma
          r = THREE.MathUtils.lerp(0.05, 0.94, normalizedAmp);
          g = THREE.MathUtils.lerp(0.03, 0.51, normalizedAmp);
          b = THREE.MathUtils.lerp(0.53, 0.22, normalizedAmp);
        }

        colors[i * 3] = r;
        colors[i * 3 + 1] = g;
        colors[i * 3 + 2] = b;
      }

      geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geom.computeVertexNormals();

      const mat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        wireframe: false,
        roughness: 0.25,
        metalness: 0.8,
        side: THREE.DoubleSide
      });

      const mesh = new THREE.Mesh(geom, mat);
      group.add(mesh);

      // Wireframe overlay for high-tech precision
      const wireMat = new THREE.MeshBasicMaterial({
        color: 0x38bdf8,
        wireframe: true,
        transparent: true,
        opacity: 0.25
      });
      const wireMesh = new THREE.Mesh(geom.clone(), wireMat);
      wireMesh.position.y += 0.05;
      group.add(wireMesh);

    } else {
      // ORBITAL TOROID - Electromagnetic Resonance Standing Wave
      const geom = new THREE.TorusKnotGeometry(7.5, 2.2, 120, 24, 2, 3);
      const positions = geom.attributes.position;
      const colors = new Float32Array(positions.count * 3);

      for (let i = 0; i < positions.count; i++) {
        const bin = bins[i % bins.length] || { amplitudeDbm: -90 };
        const norm = Math.max(0, (bin.amplitudeDbm - noiseFloorDbm) / 70);

        let r = 0, g = 0.5, b = 0.9;
        if (colorTheme === 'CYAN_GOLD') {
          r = THREE.MathUtils.lerp(0.06, 0.98, norm);
          g = THREE.MathUtils.lerp(0.85, 0.75, norm);
          b = THREE.MathUtils.lerp(0.95, 0.12, norm);
        } else {
          r = THREE.MathUtils.lerp(0.1, 0.9, norm);
          g = THREE.MathUtils.lerp(0.3, 0.2, norm);
          b = THREE.MathUtils.lerp(0.9, 0.3, norm);
        }

        colors[i * 3] = r;
        colors[i * 3 + 1] = g;
        colors[i * 3 + 2] = b;
      }

      geom.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geom.computeVertexNormals();

      const mat = new THREE.MeshStandardMaterial({
        vertexColors: true,
        wireframe: true,
        roughness: 0.1,
        metalness: 0.9
      });

      const mesh = new THREE.Mesh(geom, mat);
      group.add(mesh);
    }
  }, [bins, colorTheme, viewMode, noiseFloorDbm, isFilterEngaged, symmetryIndex]);

  return (
    <div className={`relative rounded-2xl border border-slate-800 bg-slate-950 overflow-hidden shadow-2xl transition-all duration-300 ${isExpanded ? 'h-[540px]' : 'h-[360px]'}`}>
      {/* 3D Canvas Container */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Floating Header Badges */}
      <div className="absolute top-3 left-4 flex items-center gap-2 pointer-events-none">
        <span className="px-2.5 py-1 rounded-lg bg-slate-900/90 border border-cyan-500/40 text-[11px] font-mono text-cyan-300 font-semibold shadow-md flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          WebGL 3D Waterfall FFT ({bins.length} Bins)
        </span>
        <span className="px-2 py-1 rounded-lg bg-slate-900/90 border border-slate-700 text-[10px] font-mono text-slate-300">
          Peak: {peakFreqHz.toFixed(1)} Hz @ {peakPowerDbm.toFixed(1)} dBm
        </span>
        {isFilterEngaged && (
          <span className="px-2 py-1 rounded-lg bg-amber-500/10 border border-amber-500/40 text-[10px] font-mono text-amber-300 font-bold">
            Filtro Soberano ACTIVO
          </span>
        )}
      </div>

      {/* Floating Control Toolbar */}
      <div className="absolute top-3 right-4 flex items-center gap-1.5 bg-slate-900/90 border border-slate-800 p-1.5 rounded-xl shadow-lg">
        {/* Toggle Mode */}
        <button
          onClick={() => setViewMode(prev => prev === 'WATERFALL' ? 'ORBITAL_TOROID' : 'WATERFALL')}
          className={`px-2.5 py-1 rounded-lg text-[10px] font-mono font-semibold transition-all ${
            viewMode === 'WATERFALL' ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40' : 'text-slate-400 hover:text-white'
          }`}
          title="Alternar entre Espectrograma Cascada 3D y Toroide Orbital"
        >
          {viewMode === 'WATERFALL' ? 'Cascada 3D' : 'Toroide EM'}
        </button>

        {/* Color Theme Selector */}
        <button
          onClick={() => setColorTheme(prev => prev === 'CYAN_GOLD' ? 'VIRIDIS' : prev === 'VIRIDIS' ? 'PLASMA' : 'CYAN_GOLD')}
          className="p-1.5 rounded-lg text-slate-400 hover:text-amber-300 hover:bg-slate-800 transition-all text-xs"
          title={`Paleta de Color: ${colorTheme}`}
        >
          <Palette className="w-3.5 h-3.5" />
        </button>

        {/* Rotate Toggle */}
        <button
          onClick={() => setIsRotating(prev => !prev)}
          className={`p-1.5 rounded-lg transition-all ${isRotating ? 'text-emerald-400 bg-emerald-500/10' : 'text-slate-500 hover:text-white'}`}
          title={isRotating ? 'Pausar Rotación' : 'Reanudar Rotación'}
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isRotating ? 'animate-spin' : ''}`} />
        </button>

        {/* Expand / Minimize */}
        <button
          onClick={() => setIsExpanded(prev => !prev)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
          title={isExpanded ? 'Minimizar' : 'Expandir'}
        >
          {isExpanded ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Floating Bottom Telemetry Footer */}
      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-[11px] font-mono text-slate-400 bg-slate-900/85 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-800/80 pointer-events-none">
        <div className="flex items-center gap-4">
          <span>Piso de Ruido: <strong className="text-slate-200">{noiseFloorDbm.toFixed(1)} dBm</strong></span>
          <span>Simetría Espectral: <strong className="text-cyan-300">{(symmetryIndex * 100).toFixed(1)}%</strong></span>
          <span>Buffer: <strong className="text-emerald-400">TimescaleDB Hypertable + MinIO</strong></span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-amber-300">Acting as a Mirror</span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-400">Zero-Trust mTLS</span>
        </div>
      </div>
    </div>
  );
};
