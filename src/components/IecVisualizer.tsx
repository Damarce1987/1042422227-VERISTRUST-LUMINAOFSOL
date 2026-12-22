import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

interface IecVisualizerProps {
  frequency: number;
  magnetism: number;
  acceleration: number;
  curvature: number;
  visualizationType: 'grid' | 'tensor' | 'particles';
}

export default function IecVisualizer({
  frequency,
  magnetism,
  acceleration,
  curvature,
  visualizationType
}: IecVisualizerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvas2DRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const requestRef = useRef<number | null>(null);

  // States to display some info
  const [statusText, setStatusText] = useState('Initializing WebGL 2.0 Engine...');
  const [webglError, setWebglError] = useState(false);

  useEffect(() => {
    if (webglError || !containerRef.current) return;

    // 1. Setup Scene, Camera, and Renderer
    const width = containerRef.current.clientWidth || 500;
    const height = containerRef.current.clientHeight || 350;

    const scene = new THREE.Scene();
    // Warm, ambient dark atmosphere
    scene.background = null; // transparent to blend with dashboard cards
    scene.fog = new THREE.FogExp2(0x0a0a0b, 0.05);

    const camera = new THREE.PerspectiveCamera(60, width / height, 0.1, 100);
    camera.position.set(0, 5, 10);
    camera.lookAt(0, 0, 0);

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (e) {
      console.warn("WebGL renderer creation failed, falling back to 2D canvas:", e);
      setWebglError(true);
      setStatusText('Aceleración WebGL no disponible - Renderizador de Compatibilidad 2D');
      return;
    }

    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    
    // Clear initial children
    containerRef.current.innerHTML = '';
    containerRef.current.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    setStatusText('WebGL active - Rendering Space-Time Curvature');

    // 2. Add Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.2);
    scene.add(ambientLight);

    const pointLight1 = new THREE.PointLight(0x10b981, 2, 50); // Emerald Green
    pointLight1.position.set(5, 5, 5);
    scene.add(pointLight1);

    const pointLight2 = new THREE.PointLight(0x06b6d4, 2, 50); // Cyan Blue
    pointLight2.position.set(-5, -5, 5);
    scene.add(pointLight2);

    const pointLight3 = new THREE.PointLight(0xec4899, 1.5, 30); // Pink/Rose
    pointLight3.position.set(0, 8, -5);
    scene.add(pointLight3);

    // 3. Create objects representing different visualization styles
    
    // Visualization A: Dynamic grid representing deformed space-time
    const gridRows = 30;
    const gridCols = 30;
    const gridGeometry = new THREE.PlaneGeometry(16, 16, gridRows, gridCols);
    gridGeometry.rotateX(-Math.PI / 2); // Lay flat
    
    // Material representing the quantum éter
    const gridMaterial = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      wireframe: true,
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending
    });
    const spaceTimeGrid = new THREE.Mesh(gridGeometry, gridMaterial);
    scene.add(spaceTimeGrid);

    // Save initial vertex positions for grid wave animation
    const initialPositions = gridGeometry.attributes.position.clone();

    // Visualization B: Curvature Tensor Knot
    const knotGeo = new THREE.TorusKnotGeometry(2.5, 0.6, 120, 16);
    const knotMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      wireframe: true,
      transparent: true,
      opacity: 0.7,
      roughness: 0.1,
      metalness: 0.9,
    });
    const tensorKnot = new THREE.Mesh(knotGeo, knotMat);
    scene.add(tensorKnot);

    // Visualization C: Quantum Particle swarm
    const particleCount = 250;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const tempColor = new THREE.Color();

    for (let i = 0; i < particleCount; i++) {
      // Swarm distribution
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos((Math.random() * 2) - 1);
      const radius = 3 + Math.random() * 2;

      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);

      tempColor.setHSL(0.4 + Math.random() * 0.2, 0.9, 0.5); // green-cyan spectrum
      colors[i * 3] = tempColor.r;
      colors[i * 3 + 1] = tempColor.g;
      colors[i * 3 + 2] = tempColor.b;
    }

    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const pMaterial = new THREE.PointsMaterial({
      size: 0.15,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });
    const particleSwarm = new THREE.Points(particleGeo, pMaterial);
    scene.add(particleSwarm);

    // 4. Animation loop
    let clock = new THREE.Clock();

    const animate = () => {
      const elapsedTime = clock.getElapsedTime();
      const speedMultiplier = frequency / 50; // Higher frequency = faster animation
      
      // Toggle visibility based on active visual styles
      if (visualizationType === 'grid') {
        spaceTimeGrid.visible = true;
        tensorKnot.visible = false;
        particleSwarm.visible = false;

        // Apply deformation formula (Gauss-Jordan simulated curvature)
        const posAttribute = gridGeometry.attributes.position;
        const count = posAttribute.count;

        for (let i = 0; i < count; i++) {
          const x = initialPositions.getX(i);
          const z = initialPositions.getZ(i);

          // Curvature index creates a deep sink center, modified by magnetism waves
          const distFromCenter = Math.sqrt(x * x + z * z);
          const sink = -curvature * 3 * Math.exp(-distFromCenter * 0.2);
          
          // Ripple resonance from frequency
          const ripple = Math.sin(distFromCenter - elapsedTime * 5 * speedMultiplier) * (0.2 + magnetism * 0.1);
          
          posAttribute.setY(i, sink + ripple);
        }
        posAttribute.needsUpdate = true;
        spaceTimeGrid.rotation.y = elapsedTime * 0.05;
      } 
      else if (visualizationType === 'tensor') {
        spaceTimeGrid.visible = false;
        tensorKnot.visible = true;
        particleSwarm.visible = false;

        // Animate the knot curvature & rotation
        tensorKnot.rotation.x = elapsedTime * 0.4 * speedMultiplier;
        tensorKnot.rotation.y = elapsedTime * 0.6 * speedMultiplier;
        
        // Scale pulse according to acceleration factor
        const pulse = 1 + Math.sin(elapsedTime * 3) * (0.05 + acceleration * 0.03);
        tensorKnot.scale.set(pulse, pulse, pulse);

        // Adjust color tone dynamically based on magnetism
        const hueValue = (0.5 + (magnetism * 0.1)) % 1;
        knotMat.color.setHSL(hueValue, 0.9, 0.5);
      } 
      else {
        spaceTimeGrid.visible = false;
        tensorKnot.visible = false;
        particleSwarm.visible = true;

        // Rotate particles based on quantum acceleration
        particleSwarm.rotation.y = elapsedTime * 0.2 * (1 + acceleration);
        particleSwarm.rotation.z = elapsedTime * 0.1;

        // Modify particle distance based on gravity center
        const positionsArr = particleGeo.attributes.position.array as Float32Array;
        for (let i = 0; i < particleCount; i++) {
          const x = positionsArr[i * 3];
          const y = positionsArr[i * 3 + 1];
          const z = positionsArr[i * 3 + 2];
          
          // Subtle hover vibration based on frequency and magnetism
          const perturbation = Math.cos(elapsedTime * 2 + i) * (0.01 * frequency / 10);
          positionsArr[i * 3] += perturbation;
          positionsArr[i * 3 + 1] += perturbation;
          positionsArr[i * 3 + 2] += perturbation;
        }
        particleGeo.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
      requestRef.current = requestAnimationFrame(animate);
    };

    animate();

    // 5. Setup Resize Observer to make canvas fully responsive (standard constraint)
    const resizeObserver = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width: newWidth, height: newHeight } = entry.contentRect;
        if (rendererRef.current) {
          rendererRef.current.setSize(newWidth, newHeight);
          camera.aspect = newWidth / newHeight;
          camera.updateProjectionMatrix();
        }
      }
    });
    
    resizeObserver.observe(containerRef.current);

    // Cleanup
    return () => {
      if (requestRef.current) {
        cancelAnimationFrame(requestRef.current);
      }
      resizeObserver.disconnect();
      if (rendererRef.current) {
        rendererRef.current.dispose();
      }
      gridGeometry.dispose();
      gridMaterial.dispose();
      knotGeo.dispose();
      knotMat.dispose();
      particleGeo.dispose();
      pMaterial.dispose();
    };
  }, [frequency, magnetism, acceleration, curvature, visualizationType, webglError]);

  // 2D fallback rendering loop when WebGL is not supported
  useEffect(() => {
    if (!webglError || !canvas2DRef.current) return;
    const canvas = canvas2DRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let localTime = 0;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth || 400;
        canvas.height = 300;
      }
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    const render2D = () => {
      localTime += 0.03;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const speedMultiplier = frequency / 50;

      if (visualizationType === 'grid') {
        // Draw deforming 2D grid representing deformed space-time
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.4)';
        ctx.lineWidth = 1;
        
        const cols = 20;
        const rows = 12;
        const cx = w / 2;
        const cy = h / 2;

        // Draw horizontal grid lines deforming around a gravitational center
        for (let r = 0; r <= rows; r++) {
          ctx.beginPath();
          const yPos = (h / rows) * r;
          for (let c = 0; c <= cols; c++) {
            const xPos = (w / cols) * c;
            const dx = xPos - cx;
            const dy = yPos - cy;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            
            // Deformation sink from curvature
            const deformation = -curvature * 40 * Math.exp(-dist * 0.01);
            // Waves based on frequency/magnetism
            const wave = Math.sin(dist * 0.05 - localTime * 5 * speedMultiplier) * (3 + magnetism * 2);
            
            const renderY = yPos + (deformation + wave) * (1 - dist / (w * 0.8));
            if (c === 0) ctx.moveTo(xPos, renderY);
            else ctx.lineTo(xPos, renderY);
          }
          ctx.stroke();
        }

        // Draw vertical grid lines deforming
        for (let c = 0; c <= cols; c++) {
          ctx.beginPath();
          const xPos = (w / cols) * c;
          for (let r = 0; r <= rows; r++) {
            const yPos = (h / rows) * r;
            const dx = xPos - cx;
            const dy = yPos - cy;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;
            
            const deformation = -curvature * 40 * Math.exp(-dist * 0.01);
            const wave = Math.sin(dist * 0.05 - localTime * 5 * speedMultiplier) * (3 + magnetism * 2);
            
            const renderY = yPos + (deformation + wave) * (1 - dist / (w * 0.8));
            if (r === 0) ctx.moveTo(xPos, renderY);
            else ctx.lineTo(xPos, renderY);
          }
          ctx.stroke();
        }

        // Draw gravity sink core
        ctx.fillStyle = 'rgba(16, 185, 129, 0.15)';
        ctx.beginPath();
        ctx.arc(cx, cy, 30 + curvature * 10, 0, Math.PI * 2);
        ctx.fill();
      } 
      else if (visualizationType === 'tensor') {
        // Draw a gorgeous glowing vector torus-knot style spirograph
        const cx = w / 2;
        const cy = h / 2;
        const hue = (180 + magnetism * 36) % 360;
        ctx.strokeStyle = `hsla(${hue}, 90%, 55%, 0.65)`;
        ctx.lineWidth = 1.5;
        ctx.shadowColor = `hsla(${hue}, 90%, 55%, 0.5)`;
        ctx.shadowBlur = 10;

        ctx.beginPath();
        const numPoints = 250;
        const p = 3; 
        const q = 7; 
        const baseRadius = 60 + Math.sin(localTime * 2) * (5 + acceleration * 4);

        for (let i = 0; i <= numPoints; i++) {
          const theta = (i / numPoints) * Math.PI * 2 * p;
          const r = baseRadius * (1 + 0.3 * Math.sin(theta * q));
          const x = cx + r * Math.cos(theta) * Math.cos(localTime * 0.5 * speedMultiplier);
          const y = cy + r * Math.sin(theta) * (0.6 + 0.2 * Math.sin(localTime * speedMultiplier));
          
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      } 
      else {
        // Draw quantum particle swarm revolving around gravity center
        const cx = w / 2;
        const cy = h / 2;
        const count = 120;
        
        for (let i = 0; i < count; i++) {
          const orbitRadius = (20 + (i * 1.5) % 110);
          const speed = (0.02 + (1 / orbitRadius) * 2) * (1 + acceleration * 0.5);
          const angle = localTime * speed * 25 * speedMultiplier + (i * 13);
          
          // Add wiggle/vibration from frequency and magnetism
          const wiggleX = Math.cos(localTime * 8 + i) * (magnetism * 0.5 + frequency * 0.05);
          const wiggleY = Math.sin(localTime * 8 + i) * (magnetism * 0.5 + frequency * 0.05);

          const px = cx + orbitRadius * Math.cos(angle) + wiggleX;
          const py = cy + orbitRadius * Math.sin(angle) * 0.7 + wiggleY;

          // HSL spectrum
          const hue = (140 + (i % 60)) % 360;
          ctx.fillStyle = `hsla(${hue}, 85%, 60%, 0.8)`;
          
          ctx.beginPath();
          ctx.arc(px, py, 1.5 + (i % 3) * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animationFrameId = requestAnimationFrame(render2D);
    };

    render2D();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [webglError, frequency, magnetism, acceleration, curvature, visualizationType]);

  return (
    <div className="relative w-full h-full bg-black/30 rounded-lg flex flex-col justify-between overflow-hidden border border-white/5 p-3">
      {/* 3D Canvas element wrapper / 2D fallback */}
      {webglError ? (
        <div className="w-full h-64 md:h-72 lg:h-80 flex items-center justify-center bg-black/40 rounded-lg overflow-hidden relative">
          <canvas ref={canvas2DRef} className="w-full h-full block" />
        </div>
      ) : (
        <div ref={containerRef} className="w-full h-64 md:h-72 lg:h-80" />
      )}
      
      {/* Interactive overlays */}
      <div className="absolute top-3 left-3 bg-[#0A0A0B]/80 text-[10px] font-mono font-medium px-2 py-1 rounded border border-white/10 text-emerald-400 z-10 select-none">
        {visualizationType === 'grid' && "SPACE-TIME CURVATURE MATRIX"}
        {visualizationType === 'tensor' && "DYNAMIC METRIC TENSOR TORUS"}
        {visualizationType === 'particles' && "QUANTUM ELECTROMAGNETIC RESONANCE SWARM"}
      </div>

      <div className="flex justify-between items-center text-[9px] font-mono text-gray-500 bg-[#0A0A0B]/50 px-2 py-1 rounded border border-white/5 select-none mt-2">
        <span className="flex items-center gap-1">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          {statusText}
        </span>
        <span className="text-gray-400">FPS: 60 | TRIS: {webglError ? 'N/A (2D)' : (visualizationType === 'tensor' ? '3,840' : (visualizationType === 'grid' ? '1,800' : '250'))}</span>
      </div>
    </div>
  );
}
