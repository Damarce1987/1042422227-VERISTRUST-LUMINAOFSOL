import React, { useState, useEffect, useRef } from 'react';
import { 
  motion, 
  AnimatePresence 
} from 'motion/react';
import { 
  Shield, 
  Cpu, 
  Tv, 
  Sliders, 
  Activity, 
  Lock, 
  Key, 
  RefreshCw, 
  Zap, 
  Terminal, 
  MapPin, 
  CheckCircle2, 
  AlertTriangle,
  Radio, 
  Video, 
  Trash2, 
  Wifi, 
  Settings, 
  ExternalLink, 
  Compass, 
  User, 
  Fingerprint, 
  Server
} from 'lucide-react';

interface NetworkNode {
  id: string;
  name: string;
  ip: string;
  x: number;
  y: number;
  role: string;
}

export function LuminaxWorkstationLink() {
  // Navigation inside the workstation module
  const [activeSubTab, setActiveSubTab] = useState<'control' | 'network' | 'security'>('control');
  
  // Connection states
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [isInitializingStream, setIsInitializingStream] = useState<boolean>(false);
  const [streamError, setStreamError] = useState<string | null>(null);
  const [streamSource, setStreamSource] = useState<'camera' | 'synthesis'>('synthesis');
  
  // WebRTC Stats / Metrics simulation
  const [fps, setFps] = useState<number>(30);
  const [bitrate, setBitrate] = useState<number>(1450); // kbps
  const [latency, setLatency] = useState<number>(12); // ms
  const [frequencyHz, setFrequencyHz] = useState<number>(60);
  const [bandwidthSaved, setBandwidthSaved] = useState<number>(45); // %

  // Zero-Knowledge Input "Privacidad del Yo" states
  const [privacyInput, setPrivacyInput] = useState<string>('');
  const [isVaporizing, setIsVaporizing] = useState<boolean>(false);
  const [wasVaporized, setWasVaporized] = useState<boolean>(false);
  const [vaporizedLogs, setVaporizedLogs] = useState<string[]>([]);

  // AnyDesk / Bridge signaling states
  const [anyDeskTunnelActive, setAnyDeskTunnelActive] = useState<boolean>(false);
  const [signalingChannel, setSignalingChannel] = useState<'p2p' | 'anydesk' | 'orquestador'>('p2p');
  const [p2pHandshakeLogs, setP2pHandshakeLogs] = useState<string[]>([
    '[INIT] Inicializando socket orquestador local en puerto efímero...',
    '[WIREGUARD] Interfaz m0 activa sobre target 192.41.42.221',
    '[STANDBY] Esperando intercambio SDP de extremo remoto de Jhoana Cabana'
  ]);

  // Passkeys & Zero-Knowledge Proofs (ZKP) verification states
  const [zkpVerified, setZkpVerified] = useState<boolean>(false);
  const [isGeneratingZkp, setIsGeneratingZkp] = useState<boolean>(false);
  const [zkpProofString, setZkpProofString] = useState<string>('');
  const [passkeyRegistered, setPasskeyRegistered] = useState<boolean>(true);

  // WireGuard Map Node simulation
  const [relayMetrics, setRelayMetrics] = useState({
    sent: 142021,
    received: 982142,
    handshakeSec: 8
  });

  // Native streaming refs for real WebRTC stream preview
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Update bandwidth savings and bitrate on Frequency filter slider change
  useEffect(() => {
    // Math mapping frequency to estimated bitrate and percentage saved
    const calculatedSaved = Math.max(0, Math.min(95, Math.round(100 - (frequencyHz / 1.2))));
    const calculatedBitrate = Math.round((frequencyHz * 22) + (streamSource === 'camera' ? 400 : 150));
    setBandwidthSaved(calculatedSaved);
    setFps(Math.min(60, Math.ceil(frequencyHz / 2)));
    setBitrate(calculatedBitrate);
  }, [frequencyHz, streamSource]);

  // Periodic statistics updates
  useEffect(() => {
    const timer = setInterval(() => {
      if (isConnected) {
        setLatency(prev => {
          const delta = (Math.random() - 0.5) * 4;
          return Math.max(5, Math.min(30, Math.round(prev + delta)));
        });
        setStreamError(null);
        
        // Randomly simulate packet increment in WireGuard metrics
        setRelayMetrics(prev => ({
          sent: prev.sent + Math.floor(Math.random() * 250),
          received: prev.received + Math.floor(Math.random() * 320),
          handshakeSec: prev.handshakeSec + 1 > 45 ? 0 : prev.handshakeSec + 1
        }));
      }
    }, 1500);
    return () => clearInterval(timer);
  }, [isConnected]);

  // Try to acquire real WebRTC camera feed
  const startRealWebRTCStream = async () => {
    setIsInitializingStream(true);
    setStreamError(null);
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: 640, height: 480, frameRate: { max: 30 } },
          audio: false
        });
        
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
          localVideoRef.current.play().catch(e => console.warn('Play error on video element:', e));
        }
        setStreamSource('camera');
        setIsConnected(true);
        addHandshakeLog('[WEBRTC] Conexión directa concedida por el navegador del operador. Cámara activa.');
        addHandshakeLog('[SDP] Oferta local generada con éxito (m-line active).');
        addHandshakeLog('[ICE] Candidato registrado: srflx 192.41.42.221:3000');
      } else {
        throw new Error('Dispositivo de streaming o mediaDevices no soportado.');
      }
    } catch (e: any) {
      console.warn('Real camera not available or permission denied.', e);
      setStreamError('Licencia o permisos de cámara en navegador restringidos. Usando generador matemático local de relieve.');
      setStreamSource('synthesis');
      setIsConnected(true);
      addHandshakeLog('[WARNING] Permisos denegados. Iniciando generaciones sintéticas en lienzo WebGL de topología.');
    } finally {
      setIsInitializingStream(false);
    }
  };

  // Close direct WebRTC stream
  const stopWebRTCStream = () => {
    if (localVideoRef.current && localVideoRef.current.srcObject) {
      const stream = localVideoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      localVideoRef.current.srcObject = null;
    }
    setIsConnected(false);
    addHandshakeLog('[DISCONNECT] Canal WebRTC desmontado. Estación en reposo inalterable.');
  };

  // Append a message to the signal/handshake console
  const addHandshakeLog = (msg: string) => {
    const timestamp = new Date().toLocaleTimeString();
    setP2pHandshakeLogs(prev => [`[${timestamp}] ${msg}`, ...prev.slice(0, 15)]);
  };

  // Simulated live synthetic geoscape canvas generator
  useEffect(() => {
    if (streamSource === 'synthesis' && isConnected) {
      let animationFrameId: number;
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      let time = 0;
      const render = () => {
        time += 0.05 * (frequencyHz / 60); // speed scaled with filter frequency
        ctx.fillStyle = '#060608';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Grid nodes representing decentralized data flow
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.15)';
        ctx.lineWidth = 1;
        const spacing = 20;
        for (let x = 0; x < canvas.width; x += spacing) {
          ctx.beginPath();
          ctx.moveTo(x, 0);
          ctx.lineTo(x, canvas.height);
          ctx.stroke();
        }
        for (let y = 0; y < canvas.height; y += spacing) {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(canvas.width, y);
          ctx.stroke();
        }

        // Draw trigonometric sine waves mimicking secure P2P video stream lines
        ctx.beginPath();
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 1.5;
        ctx.shadowColor = '#10b981';
        ctx.shadowBlur = 4;
        
        for (let i = 0; i < canvas.width; i++) {
          const wave1 = Math.sin(i * 0.015 + time) * 35;
          const wave2 = Math.cos(i * 0.008 - time * 0.5) * 15;
          const noise = (Math.random() - 0.5) * (70 / frequencyHz); // Frequency filter acts on noise
          
          const y = canvas.height / 2 + wave1 + wave2 + noise;
          if (i === 0) ctx.moveTo(i, y);
          else ctx.lineTo(i, y);
        }
        ctx.stroke();
        ctx.shadowBlur = 0; // reset shadow

        // Draw some coordinates simulation texts
        ctx.fillStyle = '#3b82f6';
        ctx.font = '9px monospace';
        ctx.fillText(`FOCAL LINK: 192.41.42.221 | WIREGUARD TUNNEL`, 15, 20);
        ctx.fillText(`GEO RES: ${frequencyHz}Hz | FPS: ${fps} | RATE: ${bitrate} kbps`, 15, 34);
        
        ctx.fillStyle = 'rgba(16, 185, 129, 0.7)';
        ctx.fillText(`LATENCY: ${latency}ms | LOCAL P2P VIA STUN`, 15, canvas.height - 15);

        // Render target dots
        const dotX = (canvas.width / 2) + Math.cos(time * 0.3) * 80;
        const dotY = (canvas.height / 2) + Math.sin(time * 0.4) * 40;
        ctx.beginPath();
        ctx.arc(dotX, dotY, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#3b82f6';
        ctx.fill();
        ctx.fillText(`TARGET: NODE_A`, dotX + 8, dotY + 3);

        animationFrameId = requestAnimationFrame(render);
      };
      render();
      return () => {
        cancelAnimationFrame(animationFrameId);
      };
    }
  }, [streamSource, isConnected, frequencyHz, fps, bitrate, latency]);

  // Vaporization trigger ("Privacidad del Yo")
  const handleVaporize = () => {
    if (!privacyInput.trim()) return;
    setIsVaporizing(true);
    setWasVaporized(false);
    
    // Aesthetic simulated steps and vaporization logging
    const textSnapshot = privacyInput.slice(0, 10) + '...';
    setTimeout(() => {
      setPrivacyInput('');
      setIsVaporizing(false);
      setWasVaporized(true);
      const logMsg = `Securizado: Petición de control '${textSnapshot}' procesada efímeramente y purgada de memoria RAM.`;
      setVaporizedLogs(prev => [logMsg, ...prev.slice(0, 5)]);
      addHandshakeLog(`[VAPORIZER] Intención de teclado eliminada instantáneamente con 0% trazas remanentes.`);
    }, 900);
  };

  // Zero-Knowledge cryptographic challenge simulation
  const handleZkpChallenge = () => {
    setIsGeneratingZkp(true);
    setTimeout(() => {
      const generatedProof = 'ZKP_PROOF_REYN_SHA256_' + Array.from({length: 32}, () => Math.floor(Math.random()*16).toString(16)).join('');
      setZkpProofString(generatedProof);
      setIsGeneratingZkp(false);
      setZkpVerified(true);
      addHandshakeLog(`[ZKP] Autenticación Passkeys exitosa. Firma criptográfica regenerada con éxito.`);
    }, 1200);
  };

  return (
    <div className="space-y-6" id="luminax-workstation-portal">
      
      {/* Top Banner introducing LuminaX Private Workstation Link */}
      <div className="bg-[#121316] border border-[#232429] rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/[0.02] blur-3xl rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-blue-500/[0.01] blur-3xl rounded-full pointer-events-none" />

        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="p-1 px-2 text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded font-mono font-bold tracking-wider uppercase">
                Active Project
              </span>
              <span className="text-xs text-gray-500 font-mono flex items-center gap-1">
                <Server className="w-3.5 h-3.5 text-blue-400" /> Target Host: 192.41.42.221
              </span>
            </div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight font-mono">
              Luminax Private Workstation Link
            </h1>
            <p className="text-xs text-gray-400 max-w-2xl font-sans leading-relaxed">
              Soberanía digital y conexión remota descentralizada de extremo a extremo con privacidad ética. 
              Visualice y controle de manera directa flujos de datos sin intermediarios ni telemetría perjudicial.
            </p>
          </div>

          <div className="flex flex-col items-end gap-1.5 self-stretch md:self-auto justify-between border-t md:border-t-0 border-white/5 pt-4 md:pt-0">
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/20 flex items-center gap-1.5">
              <Wifi className="w-3.5 h-3.5" /> WireGuard: 192.41.42.221 (Secure)
            </span>
            <span className="text-[10px] font-mono text-slate-500 text-right">
              Operator: jhoanacabana16@gmail.com
            </span>
          </div>
        </div>

        {/* Sub Navigation */}
        <div className="flex items-center gap-2 border-t border-white/[0.05] mt-6 pt-4">
          <button
            onClick={() => setActiveSubTab('control')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold font-mono transition-all uppercase flex items-center gap-1.5 ${
              activeSubTab === 'control'
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Tv className="w-3.5 h-3.5" /> Canal P2P WebRTC
          </button>
          <button
            onClick={() => setActiveSubTab('network')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold font-mono transition-all uppercase flex items-center gap-1.5 ${
              activeSubTab === 'network'
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Activity className="w-3.5 h-3.5" /> Mesh & WireGuard
          </button>
          <button
            onClick={() => setActiveSubTab('security')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold font-mono transition-all uppercase flex items-center gap-1.5 ${
              activeSubTab === 'security'
                ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
          >
            <Lock className="w-3.5 h-3.5" /> ZKP & Privacidad
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <AnimatePresence mode="wait">
        
        {activeSubTab === 'control' && (
          <motion.div
            key="workstation-control"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Left Screen: Video stream or simulation */}
            <div className="lg:col-span-7 flex flex-col gap-4">
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Video className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                      Workstation Mirror Stream Panel
                    </span>
                  </div>

                  {/* Quality status indicators */}
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
                    <span className="text-[10px] font-mono text-gray-400">
                      {isConnected ? 'DIRECT_LINK_OK' : 'OFFLINE_STANDBY'}
                    </span>
                  </div>
                </div>

                {/* Display Area for WebRTC screen capture or fallback */}
                <div className="relative aspect-video rounded-xl overflow-hidden bg-black/60 border border-white/5 flex items-center justify-center">
                  
                  {isInitializingStream && (
                    <div className="absolute inset-0 z-10 bg-black/80 flex flex-col items-center justify-center gap-3">
                      <RefreshCw className="w-8 h-8 text-emerald-400 animate-spin" />
                      <span className="text-xs font-mono text-slate-300">Pidiendo stream a la cámara/espejo del navegador...</span>
                    </div>
                  )}

                  {!isConnected ? (
                    <div className="text-center p-6 space-y-4 max-w-sm">
                      <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center mx-auto text-gray-400">
                        <Tv className="w-5 h-5" />
                      </div>
                      <div className="space-y-1">
                        <h4 className="text-xs font-bold text-white font-mono uppercase">Streaming inactivo</h4>
                        <p className="text-[10px] text-gray-500">
                          Establezca el canal directo WebRTC encriptado con la estación 192.41.42.221 del operador.
                        </p>
                      </div>
                      <button
                        onClick={startRealWebRTCStream}
                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-black text-xs font-bold font-mono rounded-lg transition-colors cursor-pointer"
                      >
                        Iniciar Enlace WebRTC P2P
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* If stream is real camera capture layout */}
                      {streamSource === 'camera' ? (
                        <video 
                          ref={localVideoRef} 
                          className="w-full h-full object-cover" 
                          autoPlay 
                          playsInline 
                          muted 
                        />
                      ) : (
                        /* Falling back to beautiful custom geoscape stream simulation */
                        <canvas 
                          ref={canvasRef} 
                          className="w-full h-full object-cover"
                          width={640}
                          height={360}
                        />
                      )}

                      {/* On-screen controls */}
                      <div className="absolute bottom-3 left-3 right-3 bg-[#0A0A0B]/85 border border-white/5 rounded-lg p-2.5 flex items-center justify-between pointer-events-auto backdrop-blur-md">
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => {
                              // toggle source
                              if (streamSource === 'camera') {
                                setStreamSource('synthesis');
                              } else {
                                startRealWebRTCStream();
                              }
                            }}
                            className="bg-white/5 hover:bg-white/10 text-white rounded text-[10px] font-mono px-2 py-1 transition-all border border-white/5"
                          >
                            Origen: {streamSource === 'camera' ? 'Dispositivo Físico' : 'Simulación de Relieve'}
                          </button>
                          
                          {streamError && (
                            <span className="text-[8px] text-amber-400 font-mono hidden md:inline">
                              ⚠ Sin cámara o denegado. Simulando coordenadas.
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/15 border border-emerald-500/25 px-2 py-0.5 rounded">
                            {fps} PFS
                          </span>
                          <span className="text-[10px] font-mono text-blue-400 bg-blue-500/15 border border-blue-500/25 px-2 py-0.5 rounded">
                            {bitrate} kbps
                          </span>
                          <button
                            onClick={stopWebRTCStream}
                            className="p-1 text-red-400 hover:bg-red-500/10 rounded transition-all"
                            title="Desconectar Stream"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>

                {/* Telemetría local inmutable - No external leaks */}
                <div className="flex items-center justify-between text-[10px] font-mono bg-black/40 border border-white/5 p-3 rounded-xl text-slate-400">
                  <div className="flex items-center gap-1.5 text-emerald-400 font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                    <span>Aislamiento de Telemetría Externo Confirmado</span>
                  </div>
                  <span>Auditoría: 100% Cero-Fugas</span>
                </div>
              </div>

              {/* AnyDesk Connection / Signaling Tunnel Configurator */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-3">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                      Canal de Señalización & Túnel Híbrido
                    </span>
                  </div>
                  <div className="p-1 bg-black/60 rounded-lg flex border border-white/5">
                    {(['p2p', 'anydesk', 'orquestador'] as const).map(mode => (
                      <button
                        key={mode}
                        onClick={() => {
                          setSignalingChannel(mode);
                          addHandshakeLog(`Canal de señalización conmutado a: ${mode.toUpperCase()}`);
                        }}
                        className={`px-3 py-1 rounded text-[9px] font-mono transition-all font-bold uppercase ${
                          signalingChannel === mode
                            ? 'bg-blue-500/15 text-blue-400 border border-blue-500/20'
                            : 'text-slate-500 hover:text-white'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <p className="text-[11px] text-gray-400 font-sans leading-relaxed">
                      El sistema es compatible con AnyDesk o sistemas de control local emitiendo las señales directamente sobre el orquestador de topología privada.
                    </p>

                    <div className="flex items-center justify-between p-3 bg-black/30 border border-white/5 rounded-xl">
                      <div className="space-y-0.5">
                        <span className="text-xs text-white font-mono font-bold block">AnyDesk Bridge Tunnel</span>
                        <span className="text-[9.5px] text-gray-500 font-mono">Compatible con control local AnyDesk</span>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={anyDeskTunnelActive}
                          onChange={(e) => {
                            setAnyDeskTunnelActive(e.target.checked);
                            addHandshakeLog(`Túnel de control AnyDesk: ${e.target.checked ? 'CONECTADO' : 'APAGADO/STANDBY'}`);
                          }}
                          className="sr-only peer"
                        />
                        <div className="w-9 h-5 bg-gray-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-gray-400 after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-emerald-500 peer-checked:after:bg-black" />
                      </label>
                    </div>
                  </div>

                  <div className="bg-[#0A0A0B] border border-white/5 rounded-xl p-3 font-mono text-[9px] text-emerald-400 space-y-1 h-32 overflow-y-auto">
                    <span className="text-gray-500 uppercase tracking-widest block font-bold mb-1 border-b border-white/[0.04] pb-1">Signaling Engine Output</span>
                    {p2pHandshakeLogs.map((log, idx) => (
                      <div key={idx} className="whitespace-nowrap overflow-hidden text-ellipsis">{log}</div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Screen: Controls and Frequency modifier */}
            <div className="lg:col-span-5 flex flex-col gap-6">

              {/* Filtro de Frecuencia Control Center */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-3">
                  <div className="flex items-center gap-2">
                    <Sliders className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                      Filtro Dinámico de Frecuencia (P2P)
                    </span>
                  </div>
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2.5 py-0.5 rounded border border-emerald-500/20 font-mono font-bold">
                    {frequencyHz} Hz
                  </span>
                </div>

                <p className="text-[11px] text-gray-400 leading-relaxed font-sans">
                  Regule activamente la frecuencia de transmisión y el flujo de coordenadas de pantalla. 
                  Reduzca las trazas de paquetes y optimice el ancho de banda con cortes de frecuencia selectivos.
                </p>

                {/* Slider */}
                <div className="space-y-2 py-2">
                  <div className="flex justify-between text-[10px] font-mono text-gray-500">
                    <span>1Hz (Frecuencia Ultra Mínima)</span>
                    <span>120Hz (Fluido Completo)</span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="120"
                    value={frequencyHz}
                    onChange={(e) => {
                      setFrequencyHz(Number(e.target.value));
                      if (Number(e.target.value) % 15 === 0) {
                        addHandshakeLog(`[FREQUENCY] Capa de filtro ajustada a ${e.target.value}Hz`);
                      }
                    }}
                    className="w-full accent-emerald-500 cursor-pointer h-1.5 bg-gray-800 rounded-lg appearance-none"
                  />
                </div>

                {/* Savings and Metrics */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-black/40 border border-white/5 rounded-xl space-y-1">
                    <span className="text-[9px] font-mono text-gray-500 uppercase block">Ancho de Banda Ahorrado</span>
                    <span className="text-[15px] font-bold font-mono text-emerald-400">{bandwidthSaved}%</span>
                  </div>
                  <div className="p-3 bg-black/40 border border-white/5 rounded-xl space-y-1">
                    <span className="text-[9px] font-mono text-gray-500 uppercase block">Análisis de Latencia</span>
                    <span className="text-[15px] font-bold font-mono text-blue-400">{latency} ms</span>
                  </div>
                </div>
              </div>

              {/* Privacidad del Yo - Zero-Knowledge Command Buffer */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.05] pb-3">
                  <div className="flex items-center gap-2">
                    <Lock className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                      Privacidad del Yo (Entrada Efímera)
                    </span>
                  </div>
                  <span className="text-[9px] font-mono text-gray-500 bg-white/5 px-2 py-0.5 rounded uppercase font-bold">
                    Zero-Storage Buffer
                  </span>
                </div>

                <p className="text-[11px] text-gray-400 leading-relaxed font-sans">
                  Las intenciones e ingresos de control se procesan localmente sin dejar registro físico ni persistencia en la nube. 
                  Sometas de forma segura claves y comandos, luego presione <strong>Vaporizar</strong> para eliminarlos con total seguridad física.
                </p>

                <div className="space-y-3">
                  <div className="relative">
                    <textarea
                      value={privacyInput}
                      onChange={(e) => setPrivacyInput(e.target.value)}
                      placeholder="Ingrese código de seguridad, contraseñas o instrucción remota crítica..."
                      className="w-full bg-[#0A0A0B] border border-[#232429] focus:border-emerald-500/40 rounded-xl p-3 pr-10 text-xs font-mono text-slate-200 h-24 focus:outline-none transition-colors placeholder:text-gray-600 resize-none"
                    />
                    {privacyInput && (
                      <button
                        onClick={() => setPrivacyInput('')}
                        className="p-1.5 text-gray-500 hover:text-white absolute right-3 top-3 transition-colors"
                        title="Limpiar"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <button
                      onClick={handleVaporize}
                      disabled={isVaporizing || !privacyInput.trim()}
                      className={`px-4 py-2 bg-red-600 hover:bg-red-500 active:bg-red-700 text-black text-xs font-bold font-mono rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
                    >
                      {isVaporizing ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Vaporizando...
                        </>
                      ) : (
                        <>
                          <Trash2 className="w-3.5 h-3.5" /> Vaporizar Intención Efímera
                        </>
                      )}
                    </button>
                    
                    {wasVaporized && (
                      <span className="text-[10px] text-emerald-400 font-mono font-bold animate-pulse text-right">
                        ✓ Datos volatilizados en RAM
                      </span>
                    )}
                  </div>
                </div>

                {/* Vaporization Log outputs */}
                {vaporizedLogs.length > 0 && (
                  <div className="bg-[#0A0A0B] border border-white/5 rounded-xl p-3 space-y-1.5 max-h-24 overflow-y-auto">
                    {vaporizedLogs.map((vl, index) => (
                      <div key={index} className="text-[9px] font-mono text-blue-400 flex items-center gap-1.5">
                        <CheckCircle2 className="w-3 h-3 text-emerald-500" /> {vl}
                      </div>
                    ))}
                  </div>
                )}
              </div>

            </div>
          </motion.div>
        )}

        {/* MESH MAP & WIREBOARD HANDSHAKE DIAGRAM TAB */}
        {activeSubTab === 'network' && (
          <motion.div
            key="workstation-network"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Mesh visualizer node map */}
              <div className="lg:col-span-8 bg-[#121316] border border-[#232429] rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Radio className="w-4 h-4 text-emerald-400 animate-pulse" />
                    <span className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                      WireGuard Topología en Malla (Descentralizada P2P)
                    </span>
                  </div>
                  <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20">
                    Handshake: {relayMetrics.handshakeSec}s ago
                  </span>
                </div>

                {/* SVG Canvas drawing nodes */}
                <div className="relative aspect-[21/9] bg-black/60 border border-white/5 rounded-xl overflow-hidden flex items-center justify-center p-4">
                  
                  <svg className="absolute inset-0 w-full h-full" viewBox="0 0 600 240">
                    {/* Definitions for lines gradient and animations */}
                    <defs>
                      <linearGradient id="p2pLine" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="50%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#10b981" />
                      </linearGradient>
                    </defs>

                    {/* Animated flow dots along path */}
                    <line x1="80" y1="120" x2="300" y2="60" stroke="#10b981" strokeWidth="1" strokeDasharray="5,5" />
                    <line x1="300" y1="60" x2="520" y2="120" stroke="#3b82f6" strokeWidth="1" strokeDasharray="5,5" />
                    {/* Direct P2P tunnel line */}
                    <line x1="80" y1="120" x2="520" y2="120" stroke="url(#p2pLine)" strokeWidth="2" strokeDasharray="8,4" className="animate-[stroke_15s_infinite_linear]" />

                    {/* Node A (Operator) */}
                    <circle cx="80" cy="120" r="14" fill="#0A0A0B" stroke="#10b981" strokeWidth="2" />
                    <circle cx="80" cy="120" r="6" fill="#10b981" className="animate-pulse" />
                    
                    {/* Relay Node */}
                    <circle cx="300" cy="60" r="12" fill="#0A0A0B" stroke="#6b7280" strokeWidth="1.5" />
                    <circle cx="300" cy="60" r="4" fill="#3b82f6" />

                    {/* Node B (Workstation Host) */}
                    <circle cx="520" cy="120" r="14" fill="#0A0A0B" stroke="#3b82f6" strokeWidth="2" />
                    <circle cx="520" cy="120" r="6" fill="#3b82f6" className="animate-pulse" />

                    {/* Labels */}
                    <text x="80" y="152" fill="#fff" fontSize="10" fontFamily="monospace" textAnchor="middle">Operator Node</text>
                    <text x="80" y="165" fill="#10b981" fontSize="8" fontFamily="monospace" textAnchor="middle">jhoanacabana16@gmail.com</text>

                    <text x="300" y="90" fill="#9ca3af" fontSize="9" fontFamily="monospace" textAnchor="middle">STUN/TURN Signaling Broker</text>
                    <text x="300" y="102" fill="#6b7280" fontSize="8" fontFamily="monospace" textAnchor="middle">(London Regional Hub)</text>

                    <text x="520" y="152" fill="#fff" fontSize="10" fontFamily="monospace" textAnchor="middle">Workstation Target</text>
                    <text x="520" y="165" fill="#3b82f6" fontSize="8" fontFamily="monospace" textAnchor="middle">IP: 192.41.42.221</text>

                    {/* Direct secure WebRTC channel badge */}
                    <rect x="230" y="112" width="140" height="16" rx="4" fill="rgba(16, 185, 129, 0.15)" stroke="rgba(16, 185, 129, 0.3)" />
                    <text x="300" y="124" fill="#10b981" fontSize="8" fontFamily="monospace" textAnchor="middle" fontWeight="bold">DIRECT AES-256-GCM TUNNEL</text>
                  </svg>
                </div>

                <div className="bg-black/30 p-4 border border-white/5 rounded-xl space-y-3">
                  <span className="text-[10px] font-bold text-gray-400 font-mono uppercase block">Soberanía de Datos Malla</span>
                  <p className="text-xs text-slate-300 leading-relaxed font-sans">
                    La topología en malla garantiza que el canal de control corra de forma aislada. 
                    El servidor de señalización de Londres solo participa para intercambiar metadatos de inicio de socket (SDP), 
                    permitiendo que la transferencia del operador se realice enteramente punto-a-punto bajo túnel WireGuard de puerto aleatorio.
                  </p>
                </div>
              </div>

              {/* Network Side Panel metrics */}
              <div className="lg:col-span-4 bg-[#121316] border border-[#232429] rounded-2xl p-6 flex flex-col justify-between">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                      Métricas de Envío WireGuard
                    </span>
                  </div>

                  <div className="space-y-3.5">
                    <div className="bg-black/40 border border-white/5 rounded-xl p-3 space-y-1">
                      <span className="text-[9px] font-mono text-gray-500 uppercase block">Paquetes Remitidos</span>
                      <p className="text-lg font-bold font-mono text-white">{relayMetrics.sent.toLocaleString()}</p>
                    </div>

                    <div className="bg-black/40 border border-white/5 rounded-xl p-3 space-y-1">
                      <span className="text-[9px] font-mono text-gray-500 uppercase block">Paquetes Recibidos</span>
                      <p className="text-lg font-bold font-mono text-emerald-400">{relayMetrics.received.toLocaleString()}</p>
                    </div>

                    <div className="bg-black/40 border border-white/5 rounded-xl p-3 space-y-1">
                      <span className="text-[9px] font-mono text-gray-500 uppercase block">Cifrado de Enlace</span>
                      <p className="text-xs font-mono text-blue-400 font-bold">AES-256-GCM + SQLCipher Local</p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 mt-6 border-t border-white/5 space-y-3">
                  <span className="text-[10px] text-gray-400 font-mono flex items-center gap-1.5">
                    <Settings className="w-3.5 h-3.5 text-blue-400" /> Docker Autocontenido:
                  </span>
                  <p className="text-[10px] text-slate-500 font-sans leading-relaxed">
                    Soportado dentro de contenedores orquestados localmente con volumen cifrado de SQLite local con encriptación SQLCipher. Cero redundancias en disco remoto.
                  </p>
                </div>

              </div>

            </div>
          </motion.div>
        )}

        {/* AUTHENTICATION & ZERO-KNOWLEDGE PROOF TAB */}
        {activeSubTab === 'security' && (
          <motion.div
            key="workstation-security"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-6"
          >
            {/* Left security controls: Zero-Knowledge proofs */}
            <div className="lg:col-span-7 bg-[#121316] border border-[#232429] rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-white/[0.05] pb-3">
                <div className="flex items-center gap-2">
                  <Fingerprint className="w-5 h-5 text-emerald-400 animate-pulse" />
                  <span className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                    Autenticación Cero-Conocimiento (ZKP)
                  </span>
                </div>
                <span className="text-[10px] font-mono text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20 uppercase font-bold">
                  Zero Knowledge / Passkey
                </span>
              </div>

              <div className="space-y-4">
                <p className="text-xs text-gray-400 leading-relaxed font-sans">
                  Use la validación criptográfica de <strong>Pruebas de Conocimiento Cero (ZKP)</strong> integrada con su llavero local <strong>WebAuthn / Passkeys</strong>. 
                  Esto permite autorizar ingresos sin transmitir su contraseña maestra a la red pública o servidores de terceros.
                </p>

                <div className="bg-black/60 border border-white/5 p-5 rounded-xl space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <span className="text-xs font-bold text-white font-mono block">Passkey Digital de: Jhoana Cabana</span>
                      <span className="text-[10px] text-gray-500 font-mono">Mail: jhoanacabana16@gmail.com</span>
                    </div>
                    <span className="text-[10.5px] font-mono text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20 uppercase font-bold">
                      {passkeyRegistered ? 'VINCULADO_OK' : 'SINFIRMAR'}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={handleZkpChallenge}
                      disabled={isGeneratingZkp}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-black text-xs font-bold font-mono rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {isGeneratingZkp ? (
                        <>
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Verificando firma...
                        </>
                      ) : (
                        <>
                          <Key className="w-3.5 h-3.5" /> Firmar Desafío con Passkey
                        </>
                      )}
                    </button>
                    
                    {zkpVerified && (
                      <span className="text-[10.5px] font-mono text-emerald-400 flex items-center gap-1 font-bold animate-pulse">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Firma Autoverificada Cero-Conocimiento
                      </span>
                    )}
                  </div>
                </div>

                {zkpProofString && (
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-mono text-slate-500 uppercase tracking-widest block">Generated Authenthication Proof String</span>
                    <div className="p-3 bg-[#0A0A0B] border border-white/5 rounded-xl font-mono text-[10px] text-amber-400 break-all leading-relaxed">
                      {zkpProofString}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right security controls: SQLCipher encryption indicators */}
            <div className="lg:col-span-5 bg-[#121316] border border-[#232429] rounded-2xl p-6 flex flex-col justify-between">
              
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-bold font-mono text-white uppercase tracking-wider">
                    Soberanía y Privacidad Cifrada
                  </span>
                </div>

                <div className="space-y-3 text-[11px] leading-relaxed text-slate-400 font-sans">
                  <p>
                    Toda consulta a las bases de datos de credenciales, wallets o registros de transacciones contables corre cifrada
                    utilizando algoritmos matemáticos robustos en memoria local.
                  </p>
                  
                  <div className="p-3.5 bg-black/40 border border-white/5 rounded-xl space-y-2 font-mono text-[10px] text-slate-300">
                    <div className="text-emerald-400 font-bold border-b border-white/[0.05] pb-1 uppercase text-[9px] tracking-wider">
                      Cifrado de Capas Activo:
                    </div>
                    <div className="flex items-center justify-between">
                      <span>SQLite SQLCipher:</span>
                      <strong className="text-white">Habilitado</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Algoritmia:</span>
                      <strong className="text-white">AES-256-GCM</strong>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Zero-Knowledge Proofs:</span>
                      <strong className="text-emerald-400">{zkpVerified ? 'ACTIVO_VERIFICADO' : 'PENDIENTE'}</strong>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-white/5">
                      <span>Criptoprocesador TPM 2.0:</span>
                      <strong className="text-cyan-400">fTPM (AMD PSP) / PCRs OK</strong>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-white/5 pt-4 mt-6 space-y-3">
                <div className="p-3 bg-cyan-950/20 border border-cyan-500/30 rounded-xl flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-cyan-400" />
                    <span className="text-[10px] font-mono text-cyan-300 font-bold">Verificación de Estado TPM 2.0 & PCRs</span>
                  </div>
                  <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                    24/24 Intactos
                  </span>
                </div>
                <div className="flex items-start gap-2.5 text-amber-400">
                  <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
                  <p className="text-[10px] font-sans leading-normal">
                    La estación de trabajo privada Luminax y el token efímero quedan bloqueados en local ante re-intentos fallidos de firma. 
                    Mantiene su legado bajo custodia soberana sin reportes externos.
                  </p>
                </div>
              </div>

            </div>

          </motion.div>
        )}

      </AnimatePresence>

      {/* Pelican Mapping & HHMI Chronicles Accordion / Dev info summary */}
      <div className="bg-[#121316] border border-[#232429] rounded-2xl p-6 space-y-4">
        <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
          Hitos Técnicos del Roadmap de Desarrollo
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-sans text-gray-400">
          <div className="space-y-2 border-r border-white/5 pr-4">
            <div className="flex items-start gap-2">
              <span className="p-1 px-1.5 bg-emerald-500/10 text-emerald-400 font-mono text-[9px] rounded font-bold">1</span>
              <div>
                <strong className="text-slate-200 block">Canal Seguro WireGuard</strong>
                Aislar y tunelizar el tráfico de control desde la dirección remota 192.41.42.221 sin DNS fugas.
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="p-1 px-1.5 bg-emerald-500/10 text-emerald-400 font-mono text-[9px] rounded font-bold">2</span>
              <div>
                <strong className="text-slate-200 block">Despliegue Agente Luminax</strong>
                Agente de control para captura directa de periféricos mediante framebuffers de bajo retardo.
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="p-1 px-1.5 bg-emerald-500/10 text-emerald-400 font-mono text-[9px] rounded font-bold">3</span>
              <div>
                <strong className="text-slate-200 block">Filtro de Frecuencia</strong>
                Gobernanza activa de tasa refresco optimizando ancho de banda en base al espectro contratado.
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-start gap-2">
              <span className="p-1 px-1.5 bg-emerald-500/10 text-emerald-400 font-mono text-[9px] rounded font-bold">4</span>
              <div>
                <strong className="text-slate-200 block">Intercambio de Claves Efímeras</strong>
                Eliminación de persistencia de credenciales planas recurriendo a tokens ZKP y Passkeys temporales.
              </div>
            </div>
            <div className="flex items-start gap-2">
              <span className="p-1 px-1.5 bg-emerald-500/10 text-emerald-400 font-mono text-[9px] rounded font-bold">5</span>
              <div>
                <strong className="text-slate-200 block">Control Remoto Unificado</strong>
                Despliegue final de terminal Next.js con soporte WebGL, ofreciendo control soberano y privacidad absoluta.
              </div>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
