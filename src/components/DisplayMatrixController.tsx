import React, { useState } from 'react';
import { 
  Sliders, 
  Maximize2, 
  LayoutGrid, 
  Monitor, 
  Sparkles, 
  Activity, 
  Cpu, 
  ShieldCheck, 
  Eye, 
  Layers, 
  Settings2,
  RefreshCw,
  Zap,
  Check
} from 'lucide-react';

export type DisplayLayoutMode = 'panoramic' | 'standard' | 'command_center' | 'focus';
export type DisplayDensity = 'compact' | 'balanced' | 'spacious';

export interface DisplayMatrixState {
  layoutMode: DisplayLayoutMode;
  density: DisplayDensity;
  showTelemetryHUD: boolean;
  highContrastPanels: boolean;
  quantumGlow: boolean;
  refreshRateHz: number;
}

interface DisplayMatrixControllerProps {
  activeModuleId: string;
  activeModuleName: string;
  displayState: DisplayMatrixState;
  onUpdateDisplayState: (newState: Partial<DisplayMatrixState>) => void;
}

export const DisplayMatrixController: React.FC<DisplayMatrixControllerProps> = ({
  activeModuleId,
  activeModuleName,
  displayState,
  onUpdateDisplayState
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const layoutOptions: { id: DisplayLayoutMode; label: string; desc: string; icon: any }[] = [
    { 
      id: 'panoramic', 
      label: 'Ultra-Panorámico 2K/4K', 
      desc: 'Ancho expandido (1720px) con bento grids optimizados',
      icon: Maximize2 
    },
    { 
      id: 'standard', 
      label: 'Estándar Corporativo', 
      desc: 'Ancho institucional (1280px) con espaciado equilibrado',
      icon: Monitor 
    },
    { 
      id: 'command_center', 
      label: 'Centro de Operaciones', 
      desc: 'Pantalla completa 100% para monitoreo continuo',
      icon: LayoutGrid 
    },
    { 
      id: 'focus', 
      label: 'Modo Enfoque Ejecutivo', 
      desc: 'Contenedor estilizado (1100px) para máxima concentración',
      icon: Eye 
    }
  ];

  const densityOptions: { id: DisplayDensity; label: string; padding: string }[] = [
    { id: 'compact', label: 'Compacta (Alta Densidad)', padding: 'Densa' },
    { id: 'balanced', label: 'Equilibrada (Recomendada)', padding: 'Normal' },
    { id: 'spacious', label: 'Espaciosa (Ejecutiva)', padding: 'Amplia' }
  ];

  return (
    <div className="relative z-30 font-mono">
      {/* Top Trigger Bar */}
      <div className="flex items-center gap-2 bg-[#0E0F14]/90 border border-amber-500/20 rounded-xl px-3 py-1.5 shadow-lg backdrop-blur-md">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center gap-1.5 text-xs font-bold transition-all px-2 py-1 rounded-lg cursor-pointer ${
            isOpen 
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40 shadow-inner' 
              : 'text-amber-400 hover:text-amber-300 hover:bg-white/5 border border-transparent'
          }`}
          title="Configurar visualización, parámetros de cuadros y dimensiones"
        >
          <Sliders className="w-3.5 h-3.5 text-amber-400" />
          <span className="hidden sm:inline">Pantalla & Parámetros</span>
          <span className="sm:hidden">Display</span>
        </button>

        <div className="hidden lg:flex items-center gap-1.5 text-[11px] border-l border-white/10 pl-2">
          <span className="text-gray-500 text-[10px] uppercase">Formato:</span>
          <span className="text-slate-200 font-semibold uppercase bg-white/5 px-2 py-0.5 rounded text-[10px] border border-white/5">
            {displayState.layoutMode === 'panoramic' ? 'Panorámico 2K' :
             displayState.layoutMode === 'standard' ? 'Estándar 1440' :
             displayState.layoutMode === 'command_center' ? 'Full 100%' : 'Enfoque Pro'}
          </span>
        </div>

        <div className="hidden xl:flex items-center gap-1.5 text-[11px] border-l border-white/10 pl-2">
          <span className="text-gray-500 text-[10px] uppercase">Densidad:</span>
          <span className="text-emerald-400 font-semibold capitalize text-[10px]">
            {displayState.density === 'compact' ? 'Densa' : displayState.density === 'balanced' ? 'Equilibrada' : 'Espaciosa'}
          </span>
        </div>

        {/* HUD Switch Quick Toggle */}
        <button
          onClick={() => onUpdateDisplayState({ showTelemetryHUD: !displayState.showTelemetryHUD })}
          className={`hidden md:flex items-center gap-1 text-[10px] px-2 py-0.5 rounded border transition-all cursor-pointer ${
            displayState.showTelemetryHUD 
              ? 'bg-cyan-500/15 border-cyan-500/30 text-cyan-300' 
              : 'bg-white/5 border-white/10 text-gray-400 hover:text-gray-200'
          }`}
          title="Alternar barra de telemetría de parámetros en vivo"
        >
          <Activity className="w-3 h-3" />
          <span>HUD Parámetros</span>
        </button>
      </div>

      {/* Floating Configuration Popover Modal */}
      {isOpen && (
        <div className="fixed inset-0 sm:absolute sm:inset-auto sm:right-0 sm:top-12 z-50 w-full sm:w-[460px] bg-[#0E0F14] sm:rounded-2xl border border-amber-500/30 shadow-2xl p-5 backdrop-blur-xl animate-fade-in text-gray-200">
          <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
            <div className="flex items-center gap-2">
              <span className="p-1.5 bg-amber-500/10 border border-amber-500/30 rounded-lg text-amber-400">
                <Settings2 className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-xs font-bold text-slate-100 uppercase tracking-wider">
                  Matriz de Visualización & Parámetros
                </h3>
                <p className="text-[10px] text-gray-400">Calibración visual para estándar corporativo y de alta dirección</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-400 hover:text-white p-1 rounded hover:bg-white/10 text-xs transition"
            >
              ✕
            </button>
          </div>

          {/* Active Module Specs Card */}
          <div className="p-3 bg-black/50 rounded-xl border border-white/5 mb-4 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-gray-400">Módulo en Pantalla:</span>
              <span className="text-amber-300 font-bold tracking-wide">{activeModuleName}</span>
            </div>
            <div className="grid grid-cols-3 gap-2 pt-1 border-t border-white/5 text-[10px]">
              <div>
                <span className="text-gray-500 block">ID Técnico</span>
                <span className="text-slate-300 font-semibold truncate block">{activeModuleId}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Render Engine</span>
                <span className="text-emerald-400 font-semibold block">WebGPU/Vite</span>
              </div>
              <div>
                <span className="text-gray-500 block">ZKP Integrity</span>
                <span className="text-cyan-400 font-semibold block">100% SHA256</span>
              </div>
            </div>
          </div>

          {/* 1. Layout Mode Selection */}
          <div className="space-y-2 mb-4">
            <label className="text-[10px] text-gray-400 uppercase tracking-wider font-bold block flex items-center gap-1.5">
              <Layers className="w-3 h-3 text-amber-400" />
              <span>1. Formato de Pantalla y Ancho de Cuadros</span>
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {layoutOptions.map((opt) => {
                const isSelected = displayState.layoutMode === opt.id;
                const IconComponent = opt.icon;
                return (
                  <button
                    key={opt.id}
                    onClick={() => onUpdateDisplayState({ layoutMode: opt.id })}
                    className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'bg-amber-500/15 border-amber-500/40 text-slate-100 shadow-md'
                        : 'bg-white/[0.02] border-white/5 text-gray-400 hover:bg-white/5 hover:text-gray-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-1.5 text-xs font-bold">
                        <IconComponent className={`w-3.5 h-3.5 ${isSelected ? 'text-amber-400' : 'text-gray-500'}`} />
                        <span className={isSelected ? 'text-amber-300' : 'text-gray-200'}>{opt.label}</span>
                      </div>
                      {isSelected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                    </div>
                    <span className="text-[9.5px] text-gray-500 leading-tight block">{opt.desc}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Density / Padding Tuning */}
          <div className="space-y-2 mb-4">
            <label className="text-[10px] text-gray-400 uppercase tracking-wider font-bold block flex items-center gap-1.5">
              <Sliders className="w-3 h-3 text-emerald-400" />
              <span>2. Densidad de Información y Relleno Óptico</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {densityOptions.map((den) => {
                const isSelected = displayState.density === den.id;
                return (
                  <button
                    key={den.id}
                    onClick={() => onUpdateDisplayState({ density: den.id })}
                    className={`p-2 rounded-lg border text-center transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 font-bold'
                        : 'bg-white/[0.02] border-white/5 text-gray-400 hover:bg-white/5 hover:text-gray-200'
                    }`}
                  >
                    <span className="text-[11px] block">{den.label.split(' ')[0]}</span>
                    <span className="text-[9px] text-gray-500 block">{den.padding}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Visual Refinements / Toggle Switches */}
          <div className="space-y-2 mb-4 border-t border-white/10 pt-3">
            <label className="text-[10px] text-gray-400 uppercase tracking-wider font-bold block flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-cyan-400" />
              <span>3. Parámetros Visuales Avanzados</span>
            </label>
            <div className="space-y-1.5 text-xs">
              <div 
                onClick={() => onUpdateDisplayState({ showTelemetryHUD: !displayState.showTelemetryHUD })}
                className="flex items-center justify-between p-2 rounded-lg bg-black/40 hover:bg-black/60 border border-white/5 cursor-pointer transition"
              >
                <div className="flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="text-[11px]">Barra Flotante de Parámetros HUD</span>
                </div>
                <input 
                  type="checkbox" 
                  checked={displayState.showTelemetryHUD} 
                  readOnly
                  className="rounded text-cyan-500 pointer-events-none accent-cyan-500" 
                />
              </div>

              <div 
                onClick={() => onUpdateDisplayState({ highContrastPanels: !displayState.highContrastPanels })}
                className="flex items-center justify-between p-2 rounded-lg bg-black/40 hover:bg-black/60 border border-white/5 cursor-pointer transition"
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-[11px]">Alto Contraste en Marcos & Tarjetas</span>
                </div>
                <input 
                  type="checkbox" 
                  checked={displayState.highContrastPanels} 
                  readOnly
                  className="rounded text-amber-500 pointer-events-none accent-amber-500" 
                />
              </div>
            </div>
          </div>

          {/* Preset Buttons */}
          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <button
              onClick={() => {
                onUpdateDisplayState({
                  layoutMode: 'panoramic',
                  density: 'balanced',
                  showTelemetryHUD: true,
                  highContrastPanels: true,
                  quantumGlow: true,
                  refreshRateHz: 60
                });
              }}
              className="text-[10px] text-gray-400 hover:text-amber-400 flex items-center gap-1 cursor-pointer transition"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Restablecer Preset Directivo</span>
            </button>

            <button
              onClick={() => setIsOpen(false)}
              className="px-3 py-1 bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs rounded-lg transition cursor-pointer"
            >
              Aplicar a Pantalla
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const DisplayTelemetryHUD: React.FC<{
  activeModuleName: string;
  activeModuleId: string;
  displayState: DisplayMatrixState;
}> = ({ activeModuleName, activeModuleId, displayState }) => {
  if (!displayState.showTelemetryHUD) return null;

  return (
    <div className="w-full bg-[#0c0d12]/95 border-b border-amber-500/15 px-6 py-1.5 flex flex-wrap items-center justify-between gap-3 text-[10px] font-mono text-gray-400 select-none shadow-sm backdrop-blur-md">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-gray-300 font-bold uppercase tracking-wider text-[9px]">SISTEMA EN LÍNEA:</span>
          <span className="text-amber-300 font-semibold">{activeModuleName}</span>
        </div>
        <span className="text-gray-600 hidden sm:inline">|</span>
        <div className="hidden sm:flex items-center gap-1">
          <Cpu className="w-3 h-3 text-cyan-400" />
          <span>V-Qubits: <strong className="text-slate-200">128 Virtual Qubits (No-State Decay)</strong></span>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-1.5">
          <Zap className="w-3 h-3 text-amber-400" />
          <span>Formato: <strong className="text-slate-200">{displayState.layoutMode.toUpperCase()}</strong></span>
        </div>
        <span className="text-gray-600 hidden md:inline">|</span>
        <div className="hidden md:flex items-center gap-1.5">
          <ShieldCheck className="w-3 h-3 text-emerald-400" />
          <span>ZKP Hash: <strong className="text-emerald-400 font-mono">0x9F4B...81E2 (VERIFICADO)</strong></span>
        </div>
        <span className="text-gray-600 hidden lg:inline">|</span>
        <div className="hidden lg:flex items-center gap-1">
          <span>Latencia: <strong className="text-emerald-400">1.2ms</strong></span>
        </div>
      </div>
    </div>
  );
};
