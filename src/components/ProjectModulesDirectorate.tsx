import React, { useState } from 'react';
import {
  Wallet,
  Receipt,
  Package,
  BookOpen,
  Building2,
  Archive,
  ChevronDown,
  ChevronUp,
  Heart,
  Cloud,
  Table,
  Calendar,
  ShieldCheck
} from 'lucide-react';

export interface ProjectCategoryGroup {
  id: string;
  name: string;
  code: string;
  tagline: string;
  color: string;
  borderColor: string;
  bgColor: string;
  accentBadge: string;
  modules: {
    id: string;
    name: string;
    shortDesc: string;
    icon: any;
    status: 'ACTIVE' | 'SYNCED' | 'OPERATIONAL' | 'SECURED';
    badgeText?: string;
  }[];
}

export const PROJECT_GROUPS: ProjectCategoryGroup[] = [
  {
    id: 'core_erp',
    name: 'Núcleo Financiero, Facturación & Inventario',
    code: 'ERP-2026',
    tagline: 'Pagos, facturas DIAN, proveedores, libro mayor, inventario y modelos de negocio',
    color: 'text-amber-400',
    borderColor: 'border-amber-500/30',
    bgColor: 'bg-amber-950/20',
    accentBadge: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
    modules: [
      {
        id: 'payments_treasury',
        name: 'Pagos y Tesorería',
        shortDesc: 'Cuentas empresa y personal, contratos, saldo Wallet, QR Solana Pay y pasarelas de pago',
        icon: Wallet,
        status: 'OPERATIONAL'
      },
      {
        id: 'invoices_providers',
        name: 'Facturas, Proveedores y DIAN',
        shortDesc: 'Facturas con CUFE, obligaciones tributarias, pago a proveedores y envíos oficiales HVE',
        icon: Receipt,
        status: 'OPERATIONAL'
      },
      {
        id: 'inventory_assets',
        name: 'Inventario y Activos',
        shortDesc: 'Kardex físico y licencias con costo promedio, alertas de stock y puente RWA Solana',
        icon: Package,
        status: 'OPERATIONAL'
      },
      {
        id: 'general_ledger',
        name: 'Libro Mayor y Contabilidad',
        shortDesc: 'Asientos de ingresos y egresos, aduanas DIAN, conciliación y exportación PDF/CSV',
        icon: BookOpen,
        status: 'SECURED'
      },
      {
        id: 'business_models',
        name: 'Modelos de Negocio y Finanzas',
        shortDesc: 'Proyectos, modelos de negocio, espejo financiero bancario y centrales de riesgo',
        icon: Building2,
        status: 'ACTIVE'
      }
    ]
  }
];

const ARCHIVE_MODULES = [
  { id: 'bienestar_digital', name: 'Claridad y Bienestar', desc: 'Diario privado cifrado y respiración guiada', icon: Heart },
  { id: 'drive', name: 'Google Drive', desc: 'Soportes y archivos de respaldo', icon: Cloud },
  { id: 'sheets', name: 'Google Sheets', desc: 'Hojas de cálculo conectadas', icon: Table },
  { id: 'calendar', name: 'Google Calendar', desc: 'Vencimientos y agenda operativa', icon: Calendar },
  { id: 'integrity_audit', name: 'Auditoría e Integridad', desc: 'Verificación de registros y cumplimiento', icon: ShieldCheck }
];

const LEGACY_EXPERIMENTAL = [
  { id: 'sovereign_core_apol', name: 'Sovereign Core APOL' },
  { id: 'institutional_agents', name: 'Agentes Institucionales' },
  { id: 'veritrust_engine', name: 'VeriTrust Engine' },
  { id: 'resilient_gateway', name: 'Resilient Gateway' },
  { id: 'oracles', name: 'Oráculos de Precios' },
  { id: 'royalty_trust', name: 'Royalty Trust' },
  { id: 'vault', name: 'Bóveda Fría' },
  { id: 'identidad_soberana', name: 'Identidad Soberana' },
  { id: 'luke_protocol', name: 'Luke Protocol' },
  { id: 'matrix', name: 'Matriz Trading' },
  { id: 'tradingbot', name: 'Lumina Bot' },
  { id: 'adntrading', name: 'ADN Trading' },
  { id: 'exchange_engine', name: 'Exchange Engine' },
  { id: 'gas_monitor', name: 'Solana Gas Monitor' },
  { id: 'solana_programs', name: 'Solana Program Loader' },
  { id: 'quantum_engine', name: 'Quantum Engine' },
  { id: 'iec', name: 'IEC Core' },
  { id: 'ada', name: 'Ada Health' },
  { id: 'earthviewer', name: 'EarthViewer' },
  { id: 'github_connector', name: 'GitHub Connector' },
  { id: 'projectmirror', name: 'Vercel Mirror' },
  { id: 'heroku', name: 'Heroku Sync' },
  { id: 'ibm', name: 'IBM APIs' }
];

interface ProjectModulesDirectorateProps {
  activeTab: string;
  onSelectTab: (tabId: string) => void;
  density?: 'compact' | 'balanced' | 'spacious';
}

export const ProjectModulesDirectorate: React.FC<ProjectModulesDirectorateProps> = ({
  activeTab,
  onSelectTab
}) => {
  const [showArchive, setShowArchive] = useState(false);
  const [showExperimental, setShowExperimental] = useState(false);

  const coreModules = PROJECT_GROUPS[0].modules;

  return (
    <section aria-label="Módulos principales del negocio" className="w-full mb-6">
      <div className="bg-[#101216] border border-white/10 rounded-xl p-4 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-white">
              Espacios de Trabajo Unificados
            </h2>
            <p className="text-xs text-slate-400">
              5 módulos esenciales para pagos, facturas, proveedores, inventario, libro mayor y modelos de negocio
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowArchive((prev) => !prev)}
            className="self-start sm:self-auto px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-300 flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <Archive className="w-3.5 h-3.5 text-slate-400" />
            <span>Utilidades y Archivo</span>
            {showArchive ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* 5 Core Business Pillars Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {coreModules.map((mod) => {
            const Icon = mod.icon;
            const isActive = activeTab === mod.id;
            return (
              <button
                key={mod.id}
                type="button"
                onClick={() => onSelectTab(mod.id)}
                className={`p-3.5 rounded-xl border text-left transition-colors flex flex-col justify-between gap-2.5 cursor-pointer ${
                  isActive
                    ? 'bg-amber-500/12 border-amber-500/45 text-white'
                    : 'bg-[#15181F] border-white/10 hover:border-white/20 text-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div
                    className={`p-2 rounded-lg ${
                      isActive ? 'bg-amber-500/20 text-amber-300' : 'bg-white/5 text-slate-400'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className={`text-[11px] font-medium ${isActive ? 'text-amber-300' : 'text-slate-500'}`}>
                    {isActive ? 'Activo' : 'Abrir'}
                  </span>
                </div>

                <div>
                  <h3 className={`text-xs font-semibold leading-snug ${isActive ? 'text-amber-200' : 'text-white'}`}>
                    {mod.name}
                  </h3>
                  <p className="text-[11px] text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                    {mod.shortDesc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Collapsible Utilities & Archive Drawer */}
        {showArchive && (
          <div className="pt-3 border-t border-white/10 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-300">
                Productividad, Bienestar y Auditoría
              </span>
              <button
                type="button"
                onClick={() => setShowExperimental((prev) => !prev)}
                className="text-xs text-slate-400 hover:text-white underline underline-offset-4 cursor-pointer"
              >
                {showExperimental ? 'Ocultar módulos técnicos archivados' : 'Ver archivo técnico legacy (23)'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
              {ARCHIVE_MODULES.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onSelectTab(item.id)}
                    className={`p-2.5 rounded-lg border text-left flex items-center gap-2.5 transition-colors cursor-pointer ${
                      isActive
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                        : 'bg-black/30 border-white/10 hover:border-white/20 text-slate-300'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0 text-slate-400" />
                    <div className="min-w-0">
                      <div className="text-xs font-medium truncate">{item.name}</div>
                      <div className="text-[11px] text-slate-500 truncate">{item.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>

            {showExperimental && (
              <div className="pt-2 border-t border-white/5">
                <p className="text-[11px] text-slate-500 mb-2">
                  Archivo de módulos experimentales y técnicos (fuera del flujo contable principal):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {LEGACY_EXPERIMENTAL.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onSelectTab(item.id)}
                      className={`px-2.5 py-1 rounded-md border text-[11px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        activeTab === item.id
                          ? 'bg-amber-500/15 border-amber-500/40 text-amber-300'
                          : 'bg-black/30 border-white/10 text-slate-400 hover:text-white'
                      }`}
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
};
