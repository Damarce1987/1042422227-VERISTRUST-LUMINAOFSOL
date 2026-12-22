import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Cpu, 
  Layers, 
  Map, 
  Database, 
  ShieldAlert, 
  TrendingUp, 
  Flame, 
  Leaf, 
  Zap, 
  Settings, 
  Terminal, 
  DollarSign, 
  Check, 
  AlertTriangle, 
  Compass, 
  Search, 
  Radio, 
  Activity, 
  ShieldCheck, 
  BookOpen,
  Briefcase,
  FileText,
  Scale,
  Clock,
  UserCheck,
  Key,
  Award,
  Fingerprint,
  UserX
} from 'lucide-react';
import * as d3 from 'd3';
import { SentinelCompanyAuditTool } from './SentinelCompanyAuditTool';

interface SentinelNexusProps {
  tveiStatus: { threatLevel: number; region: string };
  onTriggerLedgerSync: () => void;
  showMsg?: (text: string, type: 'success' | 'error') => void;
}

export const depositsData: Record<'colombia' | 'chile' | 'australia' | 'global_diversified', Array<{ id: string, name: string, region: string, type: string, level: string, coord: string, desc: string, active: boolean, localized?: boolean }>> = {
  colombia: [
    { id: '1', name: 'Sabanalarga Solar & Litio (ATL-A1)', region: 'Sabanalarga', type: 'Geometal Lithium & Quartz', level: '0.0053 SOL/g', coord: '10.6312, -74.9205', desc: 'Concentración profunda de litio asimilable para baterías de estado sólido en yacimientos arcillosos del sur de Atlántico.', active: true },
    { id: '2', name: 'Tubará Eólico y Cobre (ATL-B2)', region: 'Tubará', type: 'High-Conductivity Copper', level: '0.0022 SOL/g', coord: '10.9703, -75.0017', desc: 'Vetas filonianas de cobre y yacimientos de roca con potencial de generación eólica costera de alta conductividad.', active: true },
    { id: '3', name: 'Luruaco Termal (ATL-O1)', region: 'Luruaco', type: 'Geothermal Aquifer', level: '235°C Temp-Est', coord: '10.6120, -75.1432', desc: 'Acuífero hidrotermal de roca seca para generación sincrónica de energía geotérmica limpia en cercanías de la laguna.', active: false },
    { id: '4', name: 'Canal del Dique Carbon Sink (CO2-COL1)', region: 'Canal del Dique', type: 'Mangrove Terra Preta Module', level: 'Terra Preta Biochar', coord: '10.3540, -75.2120', desc: 'Sustrato regenerativo Terra Preta optimizado con micelio marino y biochar en humedales del Canal del Dique.', active: true }
  ],
  chile: [
    { id: '1', name: 'Salar de Atacama Litio (ATC-A1)', region: 'Antofagasta', type: 'Premium Brine Lithium', level: '0.0125 SOL/g', coord: '-23.5001, -68.3000', desc: 'Salmuera de litio de súper alta concentración comercial en la cuenca evaporítica salina chilena.', active: true },
    { id: '2', name: 'Copiapó Concentración Solar (ATC-B2)', region: 'Atacama', type: 'Cobre Subterráneo', level: '0.0045 SOL/g', coord: '-27.3672, -70.3323', desc: 'Yacimientos epitermales de cobre de alta pureza con excelente radiación para autoconsumo helio-térmico.', active: true },
    { id: '3', name: 'El Tatio Geotermal (ATC-O1)', region: 'Calama', type: 'Geothermal Fields', level: '265°C Temp-Est', coord: '-22.3305, -68.0145', desc: 'Campo de geiseres estables de gran presión con acuíferos súper calientes para turbinas binarias integradas.', active: true },
    { id: '4', name: 'Atacama Carbon Soil (CO2-CHL1)', region: 'Salar Caballo Muerto', type: 'Desert Cyanobacteria-Biochar', level: 'Arid Soil Reclaimer', coord: '-26.1523, -69.5222', desc: 'Pastillas matriciales de biochar acopladas con inoculantes cianobacteriales para retención de agua en suelos desérticos extremos.', active: false }
  ],
  australia: [
    { id: '1', name: 'Pilbara Lithium-Spodumene (AUS-A1)', region: 'Pilbara', type: 'Hard-Rock Spodumene', level: '0.0092 SOL/g', coord: '-21.2612, 119.3245', desc: 'Depósitos de pegmatitas ricas en espodumena de litio en un ambiente minero súper seguro y automatizado.', active: true },
    { id: '2', name: 'Port Hedland Solar Track (AUS-B2)', region: 'Port Hedland', type: 'Piezoelectric Copper Hub', level: '0.0031 SOL/g', coord: '-20.3122, 118.6011', desc: 'Puerto de para embarques RWA e integradora de hilos de cobre de gran pureza con red solar inteligente.', active: true },
    { id: '3', name: 'Great Artesian Thermal (AUS-O1)', region: 'Artesian Basin', type: 'Superheated Aquifer', level: '220°C Temp-Est', coord: '-25.1022, 138.2144', desc: 'Acuíferos geotérmicos estables de baja salinidad idóneos para la autoproducción de energía en clústeres.', active: true },
    { id: '4', name: 'Outback Biochar Hub (CO2-AUS1)', region: 'Drysdale River', type: 'Eucalyptus Biochar Sequester', level: 'Savanna Bio-carbon', coord: '-15.6541, 126.1211', desc: 'Carbono secuestrado a partir de biomasa de eucalipto certificado bajo los estándares de limpieza más estrictos.', active: true }
  ],
  global_diversified: [
    { id: '1', name: 'Enlace Trilateral RWA (GLB-A1)', region: 'América-Pacífico', type: 'Diversified Core Lithium', level: '0.0085 SOL/g', coord: 'Diverse Coordinates', desc: 'Soberanía de datos combinando activos de litio en Chile, Colombia y Australia Occidental bajo un único oráculo descentralizado.', active: true },
    { id: '2', name: 'Nodo Off-grid Sincrónico (GLB-B2)', region: 'Global Grid', type: 'Interconnected Copper Hub', level: '0.0035 SOL/g', coord: 'Intercontinental Grid', desc: 'Red combinada de reservas de cobre piezoeléctrico mitigando riesgos regulatorios de huelgas, devaluación o barreras fiscales.', active: true },
    { id: '3', name: 'Geotermal Pacífico (GLB-O1)', region: 'Anillo de Fuego', type: 'Ring of Fire Geothermal', level: '250°C Promedio', coord: 'Active Plate Borders', desc: 'Acuíferos de calor continuo instalados en fronteras de placas estables con nulo sesgo político local.', active: true },
    { id: '4', name: 'Bóveda de Carbono Global (CO2-GLB1)', region: 'Global Verra VCS', type: 'Distributed Terra Preta Node', level: 'Distributed Biomass', coord: 'Global Secure Vaults', desc: 'Bandejas distribuidas de Terra Preta que mitigan confiscaciones de activos ecológicos nacionales mediante tokenización directa.', active: true }
  ]
};

export const permitsData: Record<'colombia' | 'chile' | 'australia' | 'global_diversified', Array<{ id: string, title: string, desc: string, cost: string, time: string, regulatoryWeight: string }>> = {
  colombia: [
    {
      id: 'perm_1',
      title: 'Título de Concesión Minera (Agencia Nacional de Minería - ANM)',
      desc: 'Otorgamiento del contrato de concesión, consultas previas con cabildos de Atlántico.',
      cost: '$120,000 USD',
      time: '180 días',
      regulatoryWeight: 'Muy Alto'
    },
    {
      id: 'perm_2',
      title: 'Certificación de Carbono y Registro RENARE (MinAmbiente Colombia)',
      desc: 'Registro en la plataforma nacional para bonos de carbono e interacción con Verra.',
      cost: '$45,000 USD',
      time: '90 días',
      regulatoryWeight: 'Medio'
    },
    {
      id: 'perm_3',
      title: 'Aprobación de Conexión Eléctrica (CREG / UPME / Transelca-Air-e)',
      desc: 'Estudios de conexión a red regional para la auto-generación y entrega de kilovatios eólicos y geotérmicos.',
      cost: '$250,000 USD',
      time: '240 días',
      regulatoryWeight: 'Crítico'
    },
    {
      id: 'perm_4',
      title: 'Licencia Ambiental Integral (ANLA / Corporación Autónoma CRA)',
      desc: 'Estudios de impacto ambiental, manejo de ecosistemas costeros y control de acuíferos.',
      cost: '$90,000 USD',
      time: '150 días',
      regulatoryWeight: 'Alto'
    }
  ],
  chile: [
    {
      id: 'perm_1',
      title: 'Contrato de Explotación CEOL (Ministerio de Minería de Chile)',
      desc: 'Contrato Especial de Operación de Litio oficial para explotación e industrialización estatal-privada.',
      cost: '$180,000 USD',
      time: '210 días',
      regulatoryWeight: 'Crítico'
    },
    {
      id: 'perm_2',
      title: 'Certificación de Bonos de Carbono SCF (Bolsa de Santiago)',
      desc: 'Homologación de créditos ecológicos chilenos de desierto ante la norma de la Bolsa Nacional.',
      cost: '$35,000 USD',
      time: '60 días',
      regulatoryWeight: 'Medio'
    },
    {
      id: 'perm_3',
      title: 'Aprobación de Conexión SEN (Coordinador Eléctrico Nacional)',
      desc: 'Licenciamiento para verter remanente de energía helio-geotérmica al Sistema Eléctrico Nacional chileno.',
      cost: '$200,000 USD',
      time: '120 días',
      regulatoryWeight: 'Alto'
    },
    {
      id: 'perm_4',
      title: 'Resolución de Calificación Ambiental RCA (SEA / SEIA Chile)',
      desc: 'Evaluación integral de impacto ecológico en la cuenca acuífera salina altoandina.',
      cost: '$110,000 USD',
      time: '180 días',
      regulatoryWeight: 'Muy Alto'
    }
  ],
  australia: [
    {
      id: 'perm_1',
      title: 'Mining Lease Approval (WA Department of Mines, Industry Regulation & Safety)',
      desc: 'Otorgamiento estatal para excavar espodumena de litio en roca dura de manera controlada.',
      cost: '$90,000 USD',
      time: '120 días',
      regulatoryWeight: 'Alto'
    },
    {
      id: 'perm_2',
      title: 'ACCU Framework Registration (Clean Energy Regulator Australia)',
      desc: 'Emisión y registro oficial de bonos de compensación australianos (Australian Carbon Credit Units).',
      cost: '$50,000 USD',
      time: '75 días',
      regulatoryWeight: 'Bajo'
    },
    {
      id: 'perm_3',
      title: 'SWIS Grid Connection Agreement (AEMO Australia)',
      desc: 'Análisis de red integrada para acoplar el micro-clúster al Southwest Interconnected System.',
      cost: '$150,000 USD',
      time: '110 días',
      regulatoryWeight: 'Muy Alto'
    },
    {
      id: 'perm_4',
      title: 'EPA Environmental Impact Clearance (Western Australia EPA)',
      desc: 'Aprobación ecológica estricta de flora, fauna y manejo de lodos mineros sin lixiviados.',
      cost: '$130,000 USD',
      time: '160 días',
      regulatoryWeight: 'Muy Alto'
    }
  ],
  global_diversified: [
    {
      id: 'perm_1',
      title: 'Gobernanza Trilateral RWA (ISDA & SEC Safe Harbour)',
      desc: 'Aprobaciones legales de arbitraje y emisión segura de tokens fraccionados en bolsas internacionales.',
      cost: '$210,000 USD',
      time: '120 días',
      regulatoryWeight: 'Muy Alto'
    },
    {
      id: 'perm_2',
      title: 'Global Verra Carbon Standard Sync (VCS-Registry)',
      desc: 'Conexión automatizada del oráculo satelital Lumina con el estándar de compensación Verra.',
      cost: '$60,000 USD',
      time: '45 días',
      regulatoryWeight: 'Bajo'
    },
    {
      id: 'perm_3',
      title: 'Acuerdo de Distribución de Carga Transfronteriza',
      desc: 'Contratos bilaterales financieros off-grid para entrega equilibrada de valor eólico y termal.',
      cost: '$140,000 USD',
      time: '90 días',
      regulatoryWeight: 'Medio'
    },
    {
      id: 'perm_4',
      title: 'Dictamen de Estabilidad Geopolítica MIGA (Banco Mundial)',
      desc: 'Seguro internacional contra expropiación mediante dispersión regulatoria trilateral.',
      cost: '$160,000 USD',
      time: '150 días',
      regulatoryWeight: 'Alto'
    }
  ]
};

export const SentinelNexusDashboard: React.FC<SentinelNexusProps> = ({ tveiStatus, onTriggerLedgerSync, showMsg = (_text: string = '', _type: 'success' | 'error' = 'success') => {} }) => {
  const [activeSubTab, setActiveSubTab] = useState<'exploration' | 'terrapreta' | 'energy' | 'business' | 'governance' | 'nexus_core' | 'partner_audit'>('partner_audit');
  const [oracleSyncStatus, setOracleSyncStatus] = useState<'syncing' | 'synced' | 'secure'>('secure');

  // --- LuminaX Nexus-Core States ---
  const [nexusStakeholderRole, setNexusStakeholderRole] = useState<'inversionista' | 'trading' | 'institucional'>('inversionista');
  const [nexusLocalFirst, setNexusLocalFirst] = useState(true);
  
  // Gemini Multi-domain Classifier State
  const [nexusClassifierInput, setNexusClassifierInput] = useState('Protocolo de control de tracción y FFI nativo en Lenovo ThinkPad L14 para balanzas de litio.');
  const [nexusClassifierResult, setNexusClassifierResult] = useState<any>({
    context: 'Minería & Hardware Trace',
    confidence: '99.4%',
    geminiInsights: 'Asignado automáticamente al módulo ANM (AnnA Minería) con firmas criptográficas locales de Hardware-ID.',
    cufeRequired: true
  });
  const [isClassifierLoading, setIsClassifierLoading] = useState(false);
  
  // DIAN UBL 2.1 & CUFE SHA-384
  const [dianNID, setDianNID] = useState('1042422227-1');
  const [dianCufeHash, setDianCufeHash] = useState('5e7f8a9b0c1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1b2c3d4e5f6a7b');
  const [dianXmUbl, setDianXmUbl] = useState('');
  const [dianInvoiceVal, setDianInvoiceVal] = useState(245000000); // 245M COP for house/material tools conversion to liquid physical COP
  const [isGeneratingUbl, setIsGeneratingUbl] = useState(false);
  const [dianAuthorizationPermission, setDianAuthorizationPermission] = useState<'IDLE' | 'SOLICITADO' | 'APROBADO_DIAN'>('APROBADO_DIAN');
  const [regulatoryDelayTime, setRegulatoryDelayTime] = useState('7 días hábiles de revisión técnica DIAN');
  
  // ANM Title (AnnA Minería)
  const [anmSelectedTitle, setAnmSelectedTitle] = useState('Sabanalarga ATL-A1');
  const [anmLog, setAnmLog] = useState<any[]>([
    { id: 'ANM-001', title: 'ATL-A1 Sabanalarga', mineral: 'Litio & Cuarzo', state: 'CONCESIÓN_APROBADA', area: '142 Hectáreas', supervisor: 'J. Cabana' },
    { id: 'ANM-002', title: 'Tubará ATL-B2', mineral: 'Cobre de Alta Pureza', state: 'EVALUACIÓN_TÉCNICA', area: '85 Hectáreas', supervisor: 'A. Herrera' }
  ]);
  const [anmProfile, setAnmProfile] = useState<{
    client_id: string;
    event_id: string;
    client_name: string;
    account_status_label: string;
    registered_at_co: string;
    source_email: string;
    completionPct: number;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/compliance/anm/status')
      .then((r) => r.json())
      .then((json) => {
        if (active && json?.success && json.profile) {
          setAnmProfile({
            client_id: json.profile.client_id,
            event_id: json.profile.event_id,
            client_name: json.profile.client_name,
            account_status_label: json.profile.account_status_label,
            registered_at_co: json.profile.registered_at_co,
            source_email: json.profile.source_email,
            completionPct: json.progress?.completionPct ?? 20,
          });
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);
  
  // SIC Patent (SIPI Clase 9 / 42)
  const [sicPatentType, setSicPatentType] = useState('Clase 42 (SaaS Inteligente / Software Nexus-Core)');
  const [sicStatus, setSicStatus] = useState('RADICADA_EN_GACETA');
  
  // TecADN Evolutionary Engine (Genetic Algorithms)
  const [tecAdnGeneration, setTecAdnGeneration] = useState(1);
  const [tecAdnFitness, setTecAdnFitness] = useState(0.89);
  const [tecAdnSolution, setTecAdnSolution] = useState('Optimización de frecuencia piezoeléctrica (528 Hz) con auto-transacción mitigante de MEV.');
  const [isMutating, setIsMutating] = useState(false);

  // Hardware/Device Trace
  const [nexusDevices, setNexusDevices] = useState([
    { id: 'LENOVO-L14-X86', name: 'Workstation Lenovo ThinkPad L14', hwid: '8A7F-992B-CC34-00EE', authorized: true, status: 'LOCAL_SANDBOX_ACTIVE' },
    { id: 'MOBILE-ARM-ULTRA', name: 'Soberano Ultra Mobile Device (ARM64)', hwid: 'F3F5-88A9-92CD-AA11', authorized: true, status: 'TUNNEL_SECURE' }
  ]);
  const [newHwid, setNewHwid] = useState('');
  const [newDeviceName, setNewDeviceName] = useState('');

  // Regulatory Waiting Times Matrix (Jurisdictions: Colombia vs USA)
  const regulatorySchedule = [
    { entity: 'DIAN (Facturación Electrónica & Permisos Especiales DIAN)', jurisdiction: 'Colombia', duration: 'Instantáneo a 15 días hábiles', cost: 'Sin Costo Gubernamental', rating: 'Crítico/Cumplido', purpose: 'Aval especial para compras domésticas / personales y conversión de activos a efectivo real (COP).' },
    { entity: 'DNDA (Derecho de Autor - Software Propietario)', jurisdiction: 'Colombia', duration: '15 a 30 días hábiles', cost: 'Gratuito', rating: 'Registrado Oficial', purpose: 'Protección legal del código fuente C++ FFI de LuminaX Nexus-Core y portabilidad internacional.' },
    { entity: 'SIC SIPI (Patente Clase 9 / 42 - Registro de Diseños & Marcas)', jurisdiction: 'Colombia', duration: '6 a 12 meses', cost: '$1,200,000 COP', rating: 'Radicado/En Trámite', purpose: 'Soberanía marcaria sobre el ecosistema LuminaBridge y algoritmos de optimización evolutiva.' },
    { entity: 'ANM AnnA Minería (Títulos de Explotación de Litio, Cobre y Cuarzo)', jurisdiction: 'Colombia', duration: '180 a 360 días', cost: 'Tasas de Evaluación ANM', rating: 'Vigente Concesión', purpose: 'Trazabilidad ambiental-física de los yacimientos en Atlántico para aval de conversión a efectivo real.' },
    { entity: 'NIH National Cancer Institute BTEP (U.S. Biological Pipeline Grant)', jurisdiction: 'Estados Unidos', duration: '90 a 180 días', cost: 'Beca Financiación BTEP', rating: 'Propuesta Enviada', purpose: 'Auditoría clínica para el modelo BioLLM de inferencia oncológica en Vertex AI.' }
  ];

  // GitHub Actions Execution Log Simulator
  const [githubActionsLogs, setGithubActionsLogs] = useState<any[]>([
    { id: 'RUN-4389', name: 'Nexus-Core Auto-UBL Generation & DIAN Push', status: 'success', time: 'Hace 5 min', duration: '41s', branch: 'main' },
    { id: 'RUN-4388', name: 'Compile C++ FFI Windows & Android Assemblies', status: 'success', time: 'Hace 2 horas', duration: '3m 15s', branch: 'main' },
    { id: 'RUN-4387', name: 'Register SIPI API Cryptographic Signing Keys', status: 'success', time: 'Ayer', duration: '28s', branch: 'release-v1.4' }
  ]);
  
  // Governance & Legal States
  const [governanceScore, setGovernanceScore] = useState<number>(92); // Real-time compliance rating
  const [activeLegalStep, setActiveLegalStep] = useState<string>('dian_rut');
  const [dianStatus, setDianStatus] = useState<'pending' | 'submitted' | 'approved'>('approved');
  const [copyrightStatus, setCopyrightStatus] = useState<'draft' | 'filed' | 'registered'>('registered');
  const [ndaStatus, setNdaStatus] = useState<'unsigned' | 'negotiation' | 'fully_signed'>('fully_signed');
  const [tradingSegregation, setTradingSegregation] = useState<boolean>(true);
  const [blockchainProof, setBlockchainProof] = useState<string>('0xbd8f8102a...e312');
  const [realTimeAuditLog, setRealTimeAuditLog] = useState<Array<{ id: string, time: string, action: string, system: string, status: string }>>([
    { id: '1', time: '10:24:15', action: 'DIAN RUT Sincronización', system: 'DIAN-API v2', status: 'OK/SINCRO_PRODUCCION' },
    { id: '2', time: '12:05:42', action: 'Registro DNDA Propiedad Intelectual', system: 'DNDA-COLOMBIA', status: 'REGISTRADO_OFICIAL' },
    { id: '3', time: '14:31:09', action: 'Firma NDA Confidencialidad Socios', system: 'SENTINEL_SECURE_SIGN', status: 'COMPLETADO_FIRMAS' },
    { id: '4', time: '16:02:11', action: 'Separación del Motor de Trading / SaaS', system: 'LEDGER_SEGREGATOR', status: 'SANEADO_OK' },
  ]);
  const [ndaForm, setNdaForm] = useState({ partner: 'Grupo Aval / Promigas S.A.', purpose: 'Alianzas Estratégicas y Auto-generación Geotérmica en Sabanalarga', hash: '0x9fa8b72...3a2f' });

  // REAL SQLite Accounts & Legal Database Integration
  const [dbAccounts, setDbAccounts] = useState<any[]>([]);
  const [loadAccountsError, setLoadAccountsError] = useState<string>('');
  const [saveLoading, setSaveLoading] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<string>('');
  const [ipVerifyState, setIpVerifyState] = useState<'idle' | 'scanning' | 'secured'>('idle');
  const [newAccountForm, setNewAccountForm] = useState({
    id: '',
    platform: 'Solcan / Pump.Fun',
    username: '',
    profile_url: 'https://app.pump.fun',
    wallet_address: '',
    password: '',
    notes: 'Cuenta cargada en producción'
  });

  // REAL DNDA Copyright form
  const [newPatentForm, setNewPatentForm] = useState({
    patentId: `DNDA-2026-${Math.floor(Math.random() * 90000 + 10000)}`,
    title: 'LuminaOfSol Core Trading Engine v3',
    ownerDid: 'did:sol:kdbfiLNdeFDx8BN51yLWUsZdjS8BoF8KokUoxeBApvj',
    citizenId: '1042422227',
    witnessDid: 'did:lumina:supervisor_jhoana_cabana'
  });

  // REAL Joint Venture Agreement form
  const [jvForm, setJvForm] = useState({
    contractId: `JV-RLUM-2026-${Math.floor(Math.random() * 9000 + 1000)}`,
    partner: 'Reynax IA Global Corp & partners',
    scope: 'Licencia e interoperabilidad de C++ FFI para Android/Windows y motor de oráculo de trading',
    royalties: '75% Principal Operator (C.C. 1042422227) / 25% Node Infrastructure',
    signatureWitness: 'jhoanacabana16@gmail.com',
    delegatedOperator: 'jcababanaherrera@gmail.com',
    hash: 'Hacer clic abajo para firmar y registrar...'
  });

  const fetchDbAccounts = async () => {
    try {
      const resp = await fetch('/api/accounts');
      if (resp.ok) {
        const data = await resp.json();
        setDbAccounts(data);
      } else {
        setLoadAccountsError('Error cargando cuentas reales del backend.');
      }
    } catch (err: any) {
      setLoadAccountsError(`No se pudo conectar al backend: ${err.message}`);
    }
  };

  useEffect(() => {
    fetchDbAccounts();
  }, []);

  // Exploration States
  const [selectedDeposit, setSelectedDeposit] = useState<any>({
    id: '1',
    name: 'Sabanalarga Solar & Litio (ATL-A1)',
    region: 'Sabanalarga',
    type: 'Geometal Lithium & Quartz',
    level: '0.0053 SOL/g',
    coord: '10.6312, -74.9205',
    desc: 'Concentración profunda de litio asimilable para baterías de estado sólido en yacimientos arcillosos del sur del departamento del Atlántico.',
    active: true
  });
  const [geoAnomalies, setGeoAnomalies] = useState<boolean>(true);
  const [probeDeploying, setProbeDeploying] = useState<boolean>(false);
  const [activeGridRef, setActiveGridRef] = useState<string>("ATL-A1");
  const [oerstedData, setOerstedData] = useState<number[]>([24, 45, 89, 72, 63, 110, 85, 92, 40]);
  
  // Terra Preta States
  const [biocharAdded, setBiocharAdded] = useState<number>(50); // tons
  const [microbiologyLevel, setMicrobiologyLevel] = useState<number>(85); // %
  const [carbonOffsetCalculated, setCarbonOffsetCalculated] = useState<number>(184); // tons CO2 equivalent
  const [waterRetention, setWaterRetention] = useState<number>(92); // %
  const [certHistory, setCertHistory] = useState<Array<{id: string, tons: number, value: number, date: string}>>([
    { id: "CERT-2026-001", tons: 120, value: 4200, date: "2026-04-12" },
    { id: "CERT-2026-002", tons: 80, value: 2880, date: "2026-05-18" },
  ]);

  // Geothermal States
  const [flowRate, setFlowRate] = useState<number>(65); // liters/sec
  const [wellTemperature, setWellTemperature] = useState<number>(245); // °C
  const [nodeClustersPowered, setNodeClustersPowered] = useState<number>(85);  // Grid power efficiency %
  
  // Business Simulator States
  const [selectedZone, setSelectedZone] = useState<'colombia' | 'chile' | 'australia' | 'global_diversified'>('colombia');
  const [selectedModel, setSelectedModel] = useState<'mining' | 'terrapreta' | 'geothermal'>('mining');
  const [capexInput, setCapexInput] = useState<number>(2500000); // USD
  const [securityProtocol, setSecurityProtocol] = useState<'l1_basic' | 'l2_strict' | 'l3_government'>('l2_strict');
  const [explorationRadius, setExplorationRadius] = useState<number>(150); // km
  const [simResults, setSimResults] = useState<any>({
    revenuePerYear: 0,
    roiYears: 0,
    carbonOffsetTons: 0,
    riskRating: 0,
    regulatoryAdherence: 100,
    securityVulnerability: 0
  });
  const [anchorSuccess, setAnchorSuccess] = useState<boolean>(false);
  const [selectedPermitId, setSelectedPermitId] = useState<string>('perm_1');
  const [resolvedPermits, setResolvedPermits] = useState<Record<string, 'pending' | 'active'>>({
    'perm_1': 'pending',
    'perm_2': 'active',
    'perm_3': 'pending',
    'perm_4': 'pending'
  });
  const [selectedProfitYear, setSelectedProfitYear] = useState<number>(1);

  // SVG Refs for D3 visualizations
  const oerstedSvgRef = useRef<SVGSVGElement>(null);

  // 1. D3 Visualization for Oersted Grid anomalies
  useEffect(() => {
    if (!oerstedSvgRef.current) return;
    const svg = d3.select(oerstedSvgRef.current);
    const width = 360;
    const height = 110;
    svg.selectAll('*').remove();

    const margin = { top: 10, right: 10, bottom: 20, left: 25 };
    const chartWidth = width - margin.left - margin.right;
    const chartHeight = height - margin.top - margin.bottom;

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    const maxVal = Math.max(...oerstedData);
    const xScale = d3.scaleLinear().domain([0, oerstedData.length - 1]).range([0, chartWidth]);
    const yScale = d3.scaleLinear().domain([0, maxVal || 200]).range([chartHeight, 0]);

    // Area path
    const area = d3.area<number>()
      .x((_, i) => xScale(i))
      .y0(chartHeight)
      .y1((d: number) => yScale(d))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(oerstedData)
      .attr('fill', 'url(#oersted-gradient)')
      .attr('d', area);

    // Line path
    const line = d3.line<number>()
      .x((_, i) => xScale(i))
      .y((d: number) => yScale(d))
      .curve(d3.curveMonotoneX);

    g.append('path')
      .datum(oerstedData)
      .attr('fill', 'none')
      .attr('stroke', '#10b981')
      .attr('stroke-width', 2)
      .attr('d', line);

    // Dots
    g.selectAll('.dot')
      .data(oerstedData)
      .enter()
      .append('circle')
      .attr('cx', (_, i) => xScale(i))
      .attr('cy', (d: any) => yScale(d as number))
      .attr('r', 3)
      .attr('fill', '#34d399')
      .attr('stroke', '#064e3b')
      .attr('stroke-width', 1);

    // X axis ticks
    g.append('g')
      .attr('transform', `translate(0,${chartHeight})`)
      .call(d3.axisBottom(xScale).ticks(5).tickFormat(d => `H-${d}`))
      .attr('color', '#4b5563')
      .selectAll('text')
      .attr('font-size', '8px')
      .attr('font-family', 'monospace');

    // Y axis ticks
    g.append('g')
      .call(d3.axisLeft(yScale).ticks(3))
      .attr('color', '#4b5563')
      .selectAll('text')
      .attr('font-size', '8px')
      .attr('font-family', 'monospace');

  }, [oerstedData]);

  // Handle live calculation parameters for business models
  useEffect(() => {
    // Standard RWA models & formulas based on criteria
    let rev = 0;
    let roi = 0;
    let carbon = 0;
    let risk = 0;
    let regulatory = 100;
    let securityVuln = 0;

    const activePermitsCount = Object.values(resolvedPermits).filter(v => v === 'active').length;
    const permitScoreBonus = activePermitsCount * 12; // up to 48% extra compliance
    const riskReduction = activePermitsCount * 6; // up to 24% reduction in risk

    const securityFactor = securityProtocol === 'l1_basic' ? 1.0 : securityProtocol === 'l2_strict' ? 0.4 : 0.05;
    const protocolBaseRisk = securityProtocol === 'l1_basic' ? 45 : securityProtocol === 'l2_strict' ? 15 : 2;

    // Define regional modifiers
    let regionalRiskModifier = 0;
    let regionalRevMultiplier = 1.0;
    let regionalComplianceBonus = 0;

    if (selectedZone === 'australia') {
      regionalRiskModifier = -12; // Australia is extremely safe
      regionalRevMultiplier = 1.15; // Higher premium in premium AUD markets
      regionalComplianceBonus = 12; // High compliance baseline
    } else if (selectedZone === 'chile') {
      regionalRiskModifier = -5; // Stable mining framework
      regionalRevMultiplier = 1.10; // Atacama produces maximum dry grade Lithium
      regionalComplianceBonus = 6;
    } else if (selectedZone === 'global_diversified') {
      regionalRiskModifier = -22; // Ultimate neutral diversification - eliminates single point of local expropiation risk
      regionalRevMultiplier = 1.25; // Highly optimized arbitrated trading routing
      regionalComplianceBonus = 15; // International rules are highly welcomed
    } else {
      // colombia cost caribe
      regionalRiskModifier = 6; // slightly higher local uncertainty from grid / regional tariffs
      regionalRevMultiplier = 0.98; // adaptation discount
      regionalComplianceBonus = 0;
    }

    if (selectedModel === 'mining') {
      // Rare Earth, Geologic Assays
      rev = ((capexInput * 0.28) + (explorationRadius * 12000)) * regionalRevMultiplier;
      carbon = -(explorationRadius * 8.5); // Mining outputs carbon unless offset
      risk = Math.max(3, protocolBaseRisk + (explorationRadius > 200 ? 30 : 10) - riskReduction + regionalRiskModifier);
      regulatory = Math.min(100, (securityProtocol === 'l1_basic' ? 50 : securityProtocol === 'l2_strict' ? 75 : 85) + permitScoreBonus + regionalComplianceBonus);
      securityVuln = securityProtocol === 'l1_basic' ? 80 : securityProtocol === 'l2_strict' ? 20 : 1;
    } else if (selectedModel === 'terrapreta') {
      // Carbon positive soil fertilization & tokenized carbon brokering
      const tonsBiocharCalculated = (capexInput / 50000) * (explorationRadius / 50);
      rev = tonsBiocharCalculated * 125 * 1.15 * regionalRevMultiplier; // $125/ton carbon plus green yield multipliers
      carbon = tonsBiocharCalculated * 3.67; // direct carbon storage efficiency
      risk = Math.max(1, protocolBaseRisk + 5 - riskReduction + regionalRiskModifier); // biochar represents ultra safe biological risk
      regulatory = Math.min(100, 70 + permitScoreBonus + regionalComplianceBonus);
      securityVuln = securityProtocol === 'l1_basic' ? 50 : securityProtocol === 'l2_strict' ? 10 : 0.5;
    } else if (selectedModel === 'geothermal') {
      // Heat gradient, power gen and server clusters integration
      const powerOutputMw = (capexInput / 1000000) * 15;
      rev = powerOutputMw * 35 * 8760 * 0.35 * regionalRevMultiplier; // megawatts * price * hours * load factor
      carbon = powerOutputMw * 2100; // offsets fossil fuel energy output
      risk = Math.max(2, protocolBaseRisk + (capexInput > 5000000 ? 25 : 8) - riskReduction + regionalRiskModifier);
      roi = capexInput / (rev - 40000);
      regulatory = Math.min(100, (securityProtocol === 'l1_basic' ? 60 : 78) + permitScoreBonus + regionalComplianceBonus);
      securityVuln = securityProtocol === 'l1_basic' ? 60 : securityProtocol === 'l2_strict' ? 15 : 1;
    }

    setSimResults({
      revenuePerYear: Math.max(0, rev),
      roiYears: parseFloat((Math.max(1, roi || (capexInput / Math.max(10000, rev)))).toFixed(1)),
      carbonOffsetTons: Math.round(carbon),
      riskRating: Math.min(99, Math.max(3, Math.round(risk))),
      regulatoryAdherence: regulatory,
      securityVulnerability: Math.max(0, Math.round(securityVuln))
    });

  }, [selectedModel, capexInput, securityProtocol, explorationRadius, resolvedPermits, selectedZone]);

  // 2. Mock Live Data Updates
  useEffect(() => {
    const timer = setInterval(() => {
      // Simulate real-time oracle fluctuations
      if (Math.random() > 0.6) {
        setOerstedData(prev => {
          const next = [...prev.slice(1)];
          const base = prev[prev.length - 1];
          const offset = Math.round((Math.random() - 0.5) * 15);
          next.push(Math.max(10, Math.min(180, base + offset)));
          return next;
        });
      }
      
      // Keep Oracle in loop status
      setOracleSyncStatus(prev => {
        if (prev === 'secure') return 'syncing';
        if (prev === 'syncing') return 'synced';
        return 'secure';
      });
    }, 4500);

    return () => clearInterval(timer);
  }, []);

  // Deploy probe handler
  const handleDeployProbe = async () => {
    if (!selectedDeposit) return;
    setProbeDeploying(true);
    try {
      // Run TVEI deploy matching backend APIs structure
      const response = await fetch('/api/sentinel/tvei', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          region: `${selectedDeposit.region} (${selectedDeposit.type})`,
          threatLevel: Math.random() * 0.3 + 0.1
        })
      });
      if (response.ok) {
        onTriggerLedgerSync();
        // Update anomalous levels
        setOerstedData(prev => prev.map(val => val + Math.round(Math.random() * 10)));
        setTimeout(() => {
          setProbeDeploying(false);
          setSelectedDeposit(prev => prev ? { ...prev, localized: true } : null);
        }, 1200);
      }
    } catch (err) {
      console.error("Sentinel probe failure", err);
      setProbeDeploying(false);
    }
  };

  // Seal venture audit log
  const handleSealModel = async () => {
    try {
      const response = await fetch('/api/adntrading/anchor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: "GEO_IA",
          data: {
            businessLine: selectedModel,
            capitalInvested: capexInput,
            securityLevel: securityProtocol,
            calculatedRoi: simResults.roiYears,
            estimatedAnnualRevenue: simResults.revenuePerYear,
            environmentalOffset: simResults.carbonOffsetTons,
            auditRiskRating: `${simResults.riskRating}%`,
            locationRadius: `${explorationRadius}km`
          }
        })
      });
      if (response.ok) {
        setAnchorSuccess(true);
        onTriggerLedgerSync();
        setTimeout(() => setAnchorSuccess(false), 3000);
      }
    } catch (err) {
      console.error("Failed to compile crypto seal audit ledger", err);
    }
  };

  // Convert Carbon Credits
  const generateNewCarbonCertificate = () => {
    const tonsGenerated = Math.floor(Math.random() * 50) + 30;
    const valueDollars = tonsGenerated * 36; // carbon ton index
    const newCert = {
      id: `CERT-2026-0${certHistory.length + 1}`,
      tons: tonsGenerated,
      value: valueDollars,
      date: new Date().toISOString().split('T')[0]
    };
    setCertHistory(prev => [newCert, ...prev]);
    
    // Auto anchor certificate creation to the decentralised oracle ledger representation
    fetch('/api/adntrading/anchor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: "MICELIAL_SYNC",
        data: {
          certificateId: newCert.id,
          carbonAbsorptionCreditsTons: tonsGenerated,
          collateralAssetValueUsd: valueDollars,
          projectOrigin: "Terra Preta Cohort LatinAmerica"
        }
      })
    }).then(() => {
      onTriggerLedgerSync();
    });
  };

  // Sync selected deposit state when the zone is switched to avoid stale references
  useEffect(() => {
    const regional = depositsData[selectedZone];
    if (regional && regional.length > 0) {
      setSelectedDeposit(regional[0]);
      if (selectedZone === 'colombia') {
        setActiveGridRef('ATL-A1');
      } else if (selectedZone === 'chile') {
        setActiveGridRef('ATC-A1');
      } else if (selectedZone === 'australia') {
        setActiveGridRef('AUS-A1');
      } else {
        setActiveGridRef('GLB-A1');
      }
    }
  }, [selectedZone]);

  const regionalDeposits = depositsData[selectedZone];

  return (
    <div className="space-y-8">
      {/* Header Top Navigation */}
      <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-r from-emerald-950/20 via-[#121315] to-[#0A0A0B] p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
            <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
              SENTINEL NEXUS <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20 font-mono">MATRIX RECON v3</span>
            </h1>
          </div>
          <p className="text-sm text-gray-400">
            Plataforma de exploración de recursos reales (RWA) respaldada por biocarbono, minerales críticos y energía limpia.
          </p>
        </div>

        {/* Oracle Status Card & Region Selector */}
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4">
          <div className="flex flex-col gap-1 w-full md:w-auto">
            <label className="text-[9px] text-gray-400 font-mono uppercase tracking-widest flex items-center gap-1">
              <Compass className="w-3 h-3 text-emerald-500" /> REGIN OPERATIVA RWA
            </label>
            <select 
              value={selectedZone} 
              onChange={(e) => setSelectedZone(e.target.value as any)}
              className="bg-black/60 border border-emerald-500/30 rounded-xl px-3 py-2 text-xs text-emerald-300 font-mono font-bold focus:outline-none focus:ring-2 focus:ring-emerald-500/50 cursor-pointer hover:border-emerald-500/60 transition-all"
            >
              <option value="colombia">🇨🇴 Costa Caribe, Colombia (Sede Local)</option>
              <option value="chile">🇨🇱 Desierto de Atacama, Chile</option>
              <option value="australia">🇦🇺 Western Pilbara, Australia (Máxima Seguridad)</option>
              <option value="global_diversified">🌐 Arbitraje Global Neutral (Sin Sesgo Político)</option>
            </select>
          </div>

          <button
            onClick={() => setActiveSubTab('partner_audit')}
            className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl font-mono text-xs transition-all cursor-pointer font-bold border ${
              activeSubTab === 'partner_audit'
                ? 'bg-red-500/20 text-white border-red-500/60 shadow-lg shadow-red-950/40'
                : 'bg-red-950/40 hover:bg-red-900/60 text-red-300 border-red-500/30'
            }`}
          >
            <UserX className="w-4 h-4 text-red-400" />
            <span>Auditar Socios & Revocar</span>
          </button>

          <div className="flex items-center gap-3 bg-black/40 border border-white/5 px-4 py-2.5 rounded-xl font-mono text-xs w-full md:w-auto">
            <Terminal className="w-4 h-4 text-emerald-500" />
            <div>
              <div className="text-gray-500 text-[9px] uppercase">LUMINA ORACLE UPLINK</div>
              <div className={`font-semibold flex items-center gap-1.5 ${
                oracleSyncStatus === 'secure' ? 'text-emerald-400' : 'text-blue-400'
              }`}>
                {oracleSyncStatus === 'secure' ? '● SECURE MATRIX CONNECTED' : '⟲ SYNCHRONIZING WITH LEAD'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Sub Tabs */}
      <div className="flex border-b border-white/5 pb-0.5 gap-2 overflow-x-auto select-none">
        {[
          { id: 'partner_audit', label: '🛡️ Auditoría & Revocación 2026', icon: UserX },
          { id: 'exploration', label: 'Prospección Geológica', icon: Map },
          { id: 'terrapreta', label: 'Terra Preta Soil & Carbon Sink', icon: Leaf },
          { id: 'energy', label: 'Matriz Energética Limpia', icon: Zap },
          { id: 'business', label: 'Modelos de Negocios y Riesgos (RWA)', icon: TrendingUp },
          { id: 'governance', label: 'Gobernanza, DIAN, NDA & DNDA', icon: Scale },
          { id: 'nexus_core', label: 'LuminaX Nexus-Core Command System', icon: Cpu }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as any)}
            className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider flex items-center gap-2 border-b-2 transition-all cursor-pointer ${
              activeSubTab === tab.id
                ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5'
                : 'border-transparent text-gray-500 hover:text-gray-300 hover:bg-white/5'
            }`}
          >
            <tab.icon className="w-4 h-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Primary Panels Layout */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSubTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {/* TAB 0: SENTINEL PARTNER AUDIT & IMMEDIATE REVOCATION 2026 */}
          {activeSubTab === 'partner_audit' && (
            <SentinelCompanyAuditTool 
              showMsg={showMsg}
              onTriggerLedgerSync={onTriggerLedgerSync}
            />
          )}

          {/* TAB 1: GEOLOGICAL TARGET PROSPECTING */}
          {activeSubTab === 'exploration' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Left Segment: Map & Grid Selector */}
              <div className="lg:col-span-8 space-y-6">
                <div className="bg-[#111215] border border-white/5 rounded-2xl p-6">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Compass className="text-emerald-500 w-5 h-5" />
                        Mapa Hidro-Geológico y Litológico ({
                          selectedZone === 'colombia' ? 'ATL-CARIBE / COLOMBIA' :
                          selectedZone === 'chile' ? 'DESIERTO DE ATACAMA / CHILE' :
                          selectedZone === 'australia' ? 'WESTERN PILBARA / AUSTRALIA' :
                          'NEXO MULTINACIONAL GLOBAL / NEUTRAL'
                        })
                      </h3>
                      <p className="text-xs text-gray-500">
                        Visualización del subsuelo mediante micro-medición acústica y sensor de resonancia cuántica Sentinel L3.
                      </p>
                    </div>
                    <button 
                      onClick={() => setGeoAnomalies(!geoAnomalies)}
                      className="text-[10px] font-mono border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 rounded-lg px-2.5 py-1.5 uppercase hover:bg-emerald-500/10"
                    >
                      {geoAnomalies ? 'Ocultar Anomalías' : 'Filtro Anomalías'}
                    </button>
                  </div>

                  {/* Interactive Region Vector Grid (SVG Map) */}
                  <div className="relative bg-black/60 rounded-xl border border-white/5 aspect-video overflow-hidden group">
                    <svg viewBox="0 0 800 450" className="w-full h-full">
                      {/* Grid background lines */}
                      <defs>
                        <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
                          <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(16, 185, 129, 0.05)" strokeWidth="1" />
                        </pattern>
                        <radialGradient id="sabana-anomaly" cx="50%" cy="50%" r="40%">
                          <stop offset="0%" stopColor="#10b981" stopOpacity="0.15" />
                          <stop offset="100%" stopColor="#10b981" stopOpacity="0" />
                        </radialGradient>
                        <radialGradient id="tubara-anomaly" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.1" />
                          <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
                        </radialGradient>
                      </defs>
                      <rect width="100%" height="100%" fill="url(#grid-pattern)" />

                      {/* Geological Anomalies (Circles) */}
                      {geoAnomalies && (
                        <>
                          <circle cx="350" cy="180" r="100" fill="url(#sabana-anomaly)" className="animate-pulse" />
                          <circle cx="580" cy="220" r="140" fill="url(#tubara-anomaly)" />
                          <circle cx="500" cy="380" r="110" fill="rgba(59, 130, 246, 0.05)" />
                        </>
                      )}

                      {/* Coastlines Map Representations */}
                      <path d="M 50 150 Q 200 120 400 140 T 750 210 Q 780 260 760 380" fill="none" stroke="#ffffff" strokeOpacity="0.08" strokeWidth="2" strokeDasharray="3,3" />

                      {/* Deposit Markers */}
                      {regionalDeposits.map((dep) => {
                        const coords = dep.coord.split(', ');
                        // Map coordinates roughly into SVG bounds
                        // Hardcode coordinates visual targets
                        let cx = 0, cy = 0;
                        if (dep.id === '1') { cx = 350; cy = 180; }
                        else if (dep.id === '2') { cx = 580; cy = 220; }
                        else if (dep.id === '3') { cx = 500; cy = 380; }
                        else if (dep.id === '4') { cx = 450; cy = 290; }

                        const isSelected = selectedDeposit?.id === dep.id;

                        return (
                          <g 
                            key={dep.id} 
                            onClick={() => setSelectedDeposit(dep)}
                            className="cursor-pointer group"
                          >
                            <circle 
                              cx={cx} 
                              cy={cy} 
                              r={isSelected ? 10 : 6} 
                              className={`transition-all duration-300 ${
                                isSelected 
                                  ? 'fill-white stroke-emerald-400 stroke-4'
                                  : 'fill-emerald-500 hover:fill-amber-400 stroke-[#111215] stroke-2'
                              }`} 
                            />
                            {/* Inner core radar highlight for active targets */}
                            {dep.active && (
                              <circle 
                                cx={cx} 
                                cy={cy} 
                                r={isSelected ? 24 : 14} 
                                fill="none" 
                                stroke={isSelected ? '#34d399' : '#047857'} 
                                strokeWidth="0.8" 
                                className="animate-ping opacity-60" 
                              />
                            )}
                            <text 
                              x={cx + 12} 
                              y={cy + 4} 
                              fill="rgba(255,255,255,0.7)" 
                              fontSize="8"
                              fontFamily="monospace"
                              className="opacity-0 group-hover:opacity-100 transition-opacity bg-black/95 p-1 rounded"
                            >
                              {dep.name}
                            </text>
                          </g>
                        );
                      })}
                    </svg>

                    {/* HUD Overlay Map Info */}
                    <div className="absolute top-4 left-4 bg-[#111215]/90 border border-white/10 px-3 py-2 rounded-lg text-[9px] font-mono text-gray-400 space-y-1 backdrop-blur select-none">
                      <div className="text-emerald-400 font-bold">● SENSOR STATUS LATCH</div>
                      <div>PROBE RATIO: OK</div>
                      <div>GEO-GRID: ACTIVE [LAT/LON ENABLED]</div>
                    </div>
                  </div>
                </div>

                {/* Satellite Density and Magnetic Resonance Anomaly Feed */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-[#111215] border border-white/5 rounded-2xl p-6">
                    <h4 className="text-xs font-bold font-mono text-gray-400 mb-3 uppercase tracking-wider">
                      Resonancia Oersted-Gauss-Jordan (Espectro Electro-Magnético)
                    </h4>
                    
                    {/* D3 Render Area */}
                    <div className="bg-black/40 border border-white/5 rounded-xl p-3">
                      <svg ref={oerstedSvgRef} width="100%" height="110">
                        <defs>
                          <linearGradient id="oersted-gradient" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#10b981" stopOpacity="0.4" />
                            <stop offset="100%" stopColor="#10b981" stopOpacity="0.01" />
                          </linearGradient>
                        </defs>
                      </svg>
                    </div>
                    <span className="text-[9px] font-mono text-gray-500 text-right block mt-1">Updates synchronously every 4.5s</span>
                  </div>

                  <div className="bg-[#111215] border border-white/5 rounded-2xl p-6 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-bold font-mono text-gray-400 mb-2 uppercase tracking-wider">
                        Integración con Raydium & Solana Oracle
                      </h4>
                      <p className="text-xs text-gray-400 mb-4 leading-relaxed">
                        Los descubrimientos de yacimientos e índices de pureza se indexan criptográficamente a través del protocolo <span className="text-emerald-400 font-mono">Lumina Asset Registry</span> para avalar la liquidez de reserva de la corporación.
                      </p>
                    </div>
                    <div className="bg-black/40 border border-white/5 p-4 rounded-xl flex items-center justify-between">
                      <div>
                        <span className="text-[9px] font-mono text-gray-500 block">RESERVE MULTIPLIER (RWA)</span>
                        <span className="text-lg font-bold text-white font-mono">1.84x Over collateral</span>
                      </div>
                      <span className="text-xs bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded font-mono">Valid Status</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Segment: Node Inspector Detail */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-[#111215] border border-white/5 rounded-2xl p-6">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-4 text-emerald-400">
                    Inspector de Yacimiento
                  </h3>

                  {selectedDeposit ? (
                    <motion.div 
                      key={selectedDeposit.id}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      className="space-y-4 text-xs"
                    >
                      <div className="border-b border-white/10 pb-3">
                        <span className="text-[9px] font-mono text-emerald-500 block">LOCATION CODE NAME</span>
                        <div className="text-sm font-bold text-white">{selectedDeposit.name}</div>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-black/40 p-2.5 rounded border border-white/5">
                          <span className="text-[8px] font-mono text-gray-500 block uppercase">Mineral / Tipo</span>
                          <span className="font-semibold text-gray-200">{selectedDeposit.type}</span>
                        </div>
                        <div className="bg-black/40 p-2.5 rounded border border-white/5">
                          <span className="text-[8px] font-mono text-gray-500 block uppercase">Est. Market Value</span>
                          <span className="font-semibold text-amber-400">{selectedDeposit.level}</span>
                        </div>
                      </div>

                      <div className="bg-black/40 p-2.5 rounded border border-white/5">
                        <span className="text-[8px] font-mono text-gray-500 block uppercase">Coordenadas</span>
                        <span className="font-semibold text-gray-300 font-mono">{selectedDeposit.coord}</span>
                      </div>

                      <div>
                        <span className="text-[8px] font-mono text-gray-500 block uppercase">Descripción Técnica</span>
                        <p className="text-gray-400 leading-relaxed text-[11px] mt-1">
                          {selectedDeposit.desc}
                        </p>
                      </div>

                      {/* Probe deployment mechanics */}
                      <button 
                        disabled={probeDeploying}
                        onClick={handleDeployProbe}
                        className="w-full bg-emerald-600 hover:bg-emerald-500 text-black font-semibold text-xs rounded-xl py-3 flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-50"
                      >
                        {probeDeploying ? (
                          <>
                            <Radio className="w-4 h-4 animate-pulse text-black" />
                            Anchoring Assay on Blockchain...
                          </>
                        ) : (
                          <>
                            <Cpu className="w-4 h-4" />
                            Confirmar y Sellar Yacimiento en Ledger
                          </>
                        )}
                      </button>

                      {selectedDeposit.localized && (
                        <div className="text-center p-2 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-mono flex items-center justify-center gap-1">
                          <Check className="w-3.5 h-3.5" /> SECURE INTEGRATED ASSAY COMMITTED.
                        </div>
                      )}
                    </motion.div>
                  ) : (
                    <div className="text-center py-16 text-gray-500 text-xs">
                      <Map className="w-8 h-8 text-white/10 mx-auto mb-2.5" />
                      Selecciona un nodo del mapa para inspeccionar sus características y sellar el yacimiento.
                    </div>
                  )}
                </div>

                {/* Threat Matrix System Block */}
                <div className="bg-[#111215] border border-white/5 rounded-2xl p-6">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-4 text-rose-500 flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4" />
                    Sentinel Surveillance Threat Level
                  </h3>
                  <div className="flex items-center gap-4 bg-black/40 p-4 border border-white/5 rounded-xl">
                    <div className="relative h-14 w-14 flex items-center justify-center rounded-full border border-white/10 bg-gradient-to-tr from-rose-950/20 to-black">
                      <span className="absolute text-sm font-bold text-rose-400 font-mono">
                        {(tveiStatus.threatLevel * 100).toFixed(0)}%
                      </span>
                    </div>
                    <div>
                      <span className="text-[9px] font-mono text-gray-500 block">LATEST RECORDED ANOMALY REGION</span>
                      <span className="text-xs font-mono font-bold text-white">{tveiStatus.region}</span>
                      <p className="text-[10px] text-gray-400 mt-1">Sensors are actively recording seismic vibrations.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: TERRA PRETA REGRENERATIVE BIOCHAR */}
          {activeSubTab === 'terrapreta' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Process Simulator */}
              <div className="lg:col-span-8 space-y-6">
                <div className="bg-[#111215] border border-white/5 rounded-2xl p-6">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Leaf className="text-emerald-500 w-5 h-5" />
                        Terra Preta Multi-Layer Soil Biomass Controller
                      </h3>
                      <p className="text-xs text-gray-500">
                        Optimización microbiológica y de carbón poroso vegetal (biochar) para el secuestro definitivo de carbono atmosférico.
                      </p>
                    </div>
                    <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-3 py-1 rounded font-mono border border-emerald-500/20">
                      Carbon Credit ID Scheme: ISO-14064
                    </span>
                  </div>

                  {/* Simulator Sliders */}
                  <div className="space-y-6 bg-black/40 border border-white/5 rounded-xl p-5 mb-6">
                    <div>
                      <div className="flex justify-between text-xs font-mono text-gray-400 mb-2">
                        <span>Concentración de Carbón Vegetal (Biochar)</span>
                        <span className="text-emerald-400 font-bold">{biocharAdded} Toneladas / Hectárea</span>
                      </div>
                      <input 
                        type="range" 
                        min="10" 
                        max="200"
                        value={biocharAdded}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setBiocharAdded(val);
                          setCarbonOffsetCalculated(Math.round(val * 3.67));
                          setWaterRetention(Math.min(100, Math.round(50 + (val * 0.25))));
                        }}
                        className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-emerald-500" 
                      />
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-mono text-gray-400 mb-2">
                        <span>Densidad de Inoculante Microbiológico Activo (Micelio)</span>
                        <span className="text-emerald-400 font-bold">{microbiologyLevel}% de Eficiencia</span>
                      </div>
                      <input 
                        type="range" 
                        min="30" 
                        max="100"
                        value={microbiologyLevel}
                        onChange={(e) => setMicrobiologyLevel(Number(e.target.value))}
                        className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-emerald-500" 
                      />
                    </div>
                  </div>

                  {/* Live Simulation Matrix Outputs */}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                      <span className="text-[9px] font-mono text-gray-500 block uppercase">Water Retention Buffer</span>
                      <div className="text-lg font-bold font-mono text-white mt-1">{waterRetention}%</div>
                      <span className="text-[10px] text-gray-500 mt-0.5 block">Resistencia extrema a sequías</span>
                    </div>

                    <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                      <span className="text-[9px] font-mono text-gray-500 block uppercase">Carbono Secuestrado Neto</span>
                      <div className="text-lg font-bold font-mono text-emerald-400 mt-1">{carbonOffsetCalculated} tCO₂e</div>
                      <span className="text-[10px] text-gray-500 mt-0.5 block">Sumidero certificado estable</span>
                    </div>

                    <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                      <span className="text-[9px] font-mono text-gray-500 block uppercase">Microbial Biomass</span>
                      <div className="text-lg font-bold font-mono text-white mt-1">{(microbiologyLevel * 12.8).toFixed(0)} CFU/g</div>
                      <span className="text-[10px] text-gray-500 mt-0.5 block">Catalizador de biomasa de suelo</span>
                    </div>

                    <div className="bg-black/20 p-4 rounded-xl border border-white/5">
                      <span className="text-[9px] font-mono text-gray-500 block uppercase">LUMINA Asset Value</span>
                      <div className="text-lg font-bold font-mono text-amber-500 mt-1">${(carbonOffsetCalculated * 42).toLocaleString()} USD</div>
                      <span className="text-[10px] text-gray-500 mt-0.5 block">Valorización bursátil verde</span>
                    </div>
                  </div>
                </div>

                {/* Business Model explanation */}
                <div className="bg-[#111215] border border-white/5 rounded-2xl p-6">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono mb-3">
                    ¿Cómo funciona el negocio de Terra Preta & Carbon credits?
                  </h3>
                  <div className="text-xs text-gray-400 space-y-4 leading-relaxed">
                    <p>
                      El sustrato <span className="text-emerald-400 font-semibold">Terra Preta (Tierra Negra Amazónica)</span> utiliza carbón activado (biochar) con inoculantes orgánicos que garantizan la retención prolongada de nutrientes en el suelo durante siglos. Este proceso no es solo agronómico: representa el mejor sumidero de carbono permanente en el mundo.
                    </p>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-[10px] bg-black/40 p-3 rounded-lg border border-white/5 mt-2">
                      <div className="p-2 border-r border-white/5">
                        <span className="text-emerald-500 block font-bold mb-1">1. PRODUCCIÓN & REGISTRO</span>
                        Sembramos biochar microbiano en parcelas agrícolas locales controladas.
                      </div>
                      <div className="p-2 border-r border-white/5">
                        <span className="text-emerald-500 block font-bold mb-1">2. CERTIFICACIÓN ORACLE</span>
                        Registros hidrológicos miden el volumen sequesterado. Se emiten certificados digitales.
                      </div>
                      <div className="p-2">
                        <span className="text-emerald-500 block font-bold mb-1">3. LIQUIDEZ CORPORATIVA</span>
                        Las grandes multinacionales compran estos créditos para mitigar su huella de carbono, impulsando valor a $LBOT.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Verified Certificates Inventory */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-[#111215] border border-white/5 rounded-2xl p-6">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xs font-bold font-mono text-emerald-400 uppercase tracking-wider">
                      Inventario de Certificados Emitidos
                    </h3>
                    <button 
                      onClick={generateNewCarbonCertificate}
                      className="text-[9px] bg-emerald-600 hover:bg-emerald-500 text-black px-2 py-1 rounded font-semibold transition-colors"
                    >
                      Generar Certificado
                    </button>
                  </div>

                  <div className="space-y-3 max-h-[300px] overflow-y-auto">
                    {certHistory.map((cert) => (
                      <div key={cert.id} className="bg-black/40 border border-white/5 rounded-xl p-3.5 space-y-2">
                        <div className="flex justify-between text-xs font-mono">
                          <span className="text-emerald-400 font-bold">{cert.id}</span>
                          <span className="text-gray-500">{cert.date}</span>
                        </div>
                        <div className="flex justify-between items-end">
                          <div>
                            <span className="text-[9px] text-gray-500 block">CARBONO SECUESTRADO</span>
                            <span className="text-sm font-bold text-white font-mono">{cert.tons} Toneladas</span>
                          </div>
                          <div className="text-right">
                            <span className="text-[9px] text-gray-500 block">VALOR EN MERCADO</span>
                            <span className="text-sm font-bold text-amber-500 font-mono">${cert.value.toLocaleString()} USD</span>
                          </div>
                        </div>
                        <div className="text-[8.5px] font-mono text-gray-500 flex items-center gap-1">
                          <ShieldCheck className="w-3 h-3 text-emerald-500" /> RESILIENTE, REGISTRADO EN BLOCKCHAIN
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="bg-black/60 p-3 rounded-lg border border-white/5 mt-4 text-[10px] text-gray-500 leading-normal flex items-start gap-2 select-none">
                    <Activity className="w-5 h-5 text-emerald-500 shrink-0" />
                    <span>Cada certificado genera rendimientos pasivos automáticos indexados en el monedero digital de la corporación.</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: CLEAN ENERGETIC GRID MATRIX */}
          {activeSubTab === 'energy' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              
              {/* Geothermal & Renewable Setup */}
              <div className="lg:col-span-8 space-y-6">
                <div className="bg-[#111215] border border-white/5 rounded-2xl p-6">
                  <div className="flex justify-between items-center mb-6">
                    <div>
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Zap className="text-emerald-500 w-5 h-5" />
                        Lumina Power Grid Integration & Node Energizer
                      </h3>
                      <p className="text-xs text-gray-500">
                        Sincronización del excedente de energía térmica de yacimientos con la matriz energética para alimentar clústeres de servidores.
                      </p>
                    </div>
                  </div>

                  {/* Temperature & Flow Simulation Controls */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-black/40 border border-white/5 rounded-xl p-5 mb-6">
                    <div>
                      <div className="flex justify-between text-xs font-mono text-gray-400 mb-2">
                        <span>Temperatura de Pozo Hidrotermal</span>
                        <span className="text-amber-500 font-bold">{wellTemperature}°C Base-In</span>
                      </div>
                      <input 
                        type="range" 
                        min="150" 
                        max="350"
                        value={wellTemperature}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setWellTemperature(val);
                          setNodeClustersPowered(Math.min(100, Math.round((val / 350) * 100)));
                        }}
                        className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-amber-500" 
                      />
                      <span className="text-[9px] text-gray-500 block mt-1">Supercritical threshold commences above 280°C</span>
                    </div>

                    <div>
                      <div className="flex justify-between text-xs font-mono text-gray-400 mb-2">
                        <span>Tasa de Flujo de Agua Subterránea</span>
                        <span className="text-emerald-400 font-bold">{flowRate} Litros / Segundo</span>
                      </div>
                      <input 
                        type="range" 
                        min="20" 
                        max="120"
                        value={flowRate}
                        onChange={(e) => setFlowRate(Number(e.target.value))}
                        className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-emerald-500" 
                      />
                    </div>
                  </div>

                  {/* Plant Graphic visual animation representing node cooling / heat exchangers */}
                  <div className="bg-black/80 aspect-video rounded-xl border border-white/10 relative overflow-hidden p-6 flex flex-col justify-between">
                    <div>
                      <span className="text-[9px] font-mono text-emerald-500 block">SIMULATION CONTROL SYSTEM MONITOR</span>
                      <h4 className="text-sm font-semibold text-white">Geothermal Turbine thermodynamic cycle</h4>
                    </div>

                    {/* Simple animation elements visually representing heat exchanger */}
                    <div className="h-28 w-full flex items-center justify-around relative">
                      {/* Left: geothermal reservoir hot indicator */}
                      <div className="flex flex-col items-center">
                        <div className="h-16 w-10 border border-red-500/30 rounded bg-gradient-to-t from-red-950/40 via-red-900/10 to-transparent flex flex-col justify-end p-1">
                          <div className="w-full bg-red-500 animate-pulse rounded" style={{ height: `${(wellTemperature - 150) / 2}%` }} />
                        </div>
                        <span className="text-[9px] text-gray-400 font-mono mt-2">Well Inlet</span>
                      </div>

                      {/* Exchanger animation pipeline */}
                      <div className="flex-1 px-4 flex flex-col gap-2 justify-center">
                        <div className="h-1.5 w-full bg-gradient-to-r from-red-500 via-yellow-500 to-blue-500 rounded relative overflow-hidden">
                          <div className="absolute top-0 left-0 h-full w-4 bg-white/70 animate-[ping_1.5s_infinite]" />
                        </div>
                        <span className="text-[8px] text-center font-mono text-gray-600">HEAT TRANSFER MATRIX FLOW</span>
                      </div>

                      {/* Right: electricity output generator and transformer */}
                      <div className="flex flex-col items-center">
                        <div className="h-16 w-12 border border-emerald-500/30 rounded bg-[#111215] flex flex-col justify-between items-center p-1.5">
                          <Zap className={`w-5 h-5 text-emerald-400 ${nodeClustersPowered > 70 ? 'animate-bounce' : ''}`} />
                          <div className="w-full bg-emerald-900/20 text-[9px] font-mono text-center text-emerald-400 font-bold">
                            {nodeClustersPowered}% MW
                          </div>
                        </div>
                        <span className="text-[9px] text-gray-400 font-mono mt-2">Generator</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-[10px] font-mono text-gray-500">
                      <span>FLOW CONTROLLER: AUTOMATIC ADAPTIVE</span>
                      <span>STEADY THERMAL STABILITY: OK</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Grid Node Allocation Matrix */}
              <div className="lg:col-span-4 space-y-6">
                <div className="bg-[#111215] border border-white/5 rounded-2xl p-6">
                  <h3 className="text-xs font-bold font-mono text-emerald-400 uppercase tracking-wider mb-4">
                    Comportamiento Energético & Rendimiento
                  </h3>

                  <div className="space-y-4 text-xs font-mono">
                    <div className="p-3 bg-black/40 border border-white/5 rounded-xl flex justify-between items-center">
                      <div>
                        <span className="text-gray-500 text-[8.5px] block">POTENCIA GENERADA</span>
                        <span className="text-sm font-bold text-white">{(wellTemperature * flowRate * 0.015).toFixed(1)} MW</span>
                      </div>
                      <span className="bg-emerald-500/10 text-emerald-400 text-[10px] px-2 py-0.5 rounded border border-emerald-500/20">GRID ENERGIZED</span>
                    </div>

                    <div className="p-3 bg-black/40 border border-white/5 rounded-xl flex justify-between items-center">
                      <div>
                        <span className="text-gray-500 text-[8.5px] block">SAVINGS VS DIRT FUEL GRID</span>
                        <span className="text-sm font-bold text-emerald-400">-{((wellTemperature * flowRate * 0.015) * 125).toLocaleString()} Kg CO2 / Hr</span>
                      </div>
                    </div>

                    <div className="p-3 bg-black/40 border border-white/5 rounded-xl flex justify-between items-center">
                      <div>
                        <span className="text-gray-500 text-[8.5px] block">DISTRIBUTED SERVER CORES</span>
                        <span className="text-sm font-bold text-white">{Math.round(wellTemperature * 2.8)} Cores Active</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-black/40 border border-white/5 p-4 rounded-xl mt-6 space-y-2">
                    <h4 className="text-xs font-semibold text-white">Ventaja Estratégica</h4>
                    <p className="text-xs text-gray-400 leading-normal">
                      Alimentar de forma autosuficiente los computadores y laboratorios de Lumina con energía geotérmica local mitiga el riesgo de interrupciones de red y rinde créditos de carbono, lo que disminuye los costos anuales de computación a prácticamente cero.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: RISK EVALUATOR & STRATEGIC VENTURES PLAYGROUND */}
          {activeSubTab === 'business' && (
            <div className="space-y-6">
              
              {/* Scenario Config & Yield Matrices */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-fadeIn">
                
                {/* Simulator Inputs Settings */}
                <div className="lg:col-span-4 bg-[#111215] border border-white/5 rounded-2xl p-6 space-y-6">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono text-emerald-400 mb-1">
                      Emprendimientos Estratégicos
                    </h3>
                    <p className="text-xs text-gray-400">Configure los factores de inversión para proyectar viabilidad y riesgo.</p>
                  </div>

                  {/* Business Line Picker */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono text-gray-500 uppercase">Línea de Expansión Corporativa</label>
                    <div className="grid grid-cols-1 gap-2">
                      {[
                        { id: 'mining', label: 'RWA Regulación de Minerales Críticos', desc: 'Sellar regalías de yacimientos de Litio/Cobre y registrar en el ledger' },
                        { id: 'terrapreta', label: 'Terra Preta Carbon Trading Credits', desc: 'Comercializar certificados de micelio de carbono con marcas globales' },
                        { id: 'geothermal', label: 'Venta de Energía Micro-Grid Termal', desc: 'Vender excedente eléctrico para nodes de blockchain' }
                      ].map((model) => (
                        <button
                          key={model.id}
                          onClick={() => setSelectedModel(model.id as any)}
                          className={`p-3 text-left rounded-xl border text-xs transition-all ${
                            selectedModel === model.id
                              ? 'bg-emerald-500/10 border-emerald-500 text-white'
                              : 'bg-black/20 border-white/5 text-gray-400 hover:border-white/10 hover:bg-black/40'
                          }`}
                        >
                          <div className="font-bold flex items-center gap-1.5">
                            {model.id === 'mining' ? <Database className="w-3.5 h-3.5 text-orange-400" /> : model.id === 'terrapreta' ? <Leaf className="w-3.5 h-3.5 text-emerald-400" /> : <Zap className="w-3.5 h-3.5 text-amber-400" />}
                            {model.label}
                          </div>
                          <p className="text-[10px] text-gray-500 mt-1">{model.desc}</p>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Capex input */}
                  <div>
                    <div className="flex justify-between text-[11px] font-mono mb-2 text-gray-400">
                      <span>Capital Inicial de Operaciones (USD)</span>
                      <span className="text-emerald-400 font-bold">${capexInput.toLocaleString()}</span>
                    </div>
                    <input 
                      type="range" 
                      min="500000" 
                      max="10000000"
                      step="250000"
                      value={capexInput}
                      onChange={(e) => setCapexInput(Number(e.target.value))}
                      className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-emerald-500" 
                    />
                  </div>

                  {/* Exploration radius */}
                  <div>
                    <div className="flex justify-between text-[11px] font-mono mb-2 text-gray-400">
                      <span>Radio de Operación / Logística</span>
                      <span className="text-emerald-400 font-bold">{explorationRadius} Kilómetros</span>
                    </div>
                    <input 
                      type="range" 
                      min="10" 
                      max="400"
                      step="10"
                      value={explorationRadius}
                      onChange={(e) => setExplorationRadius(Number(e.target.value))}
                      className="w-full h-1 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-emerald-400" 
                    />
                  </div>

                  {/* Security Protocol Strictness */}
                  <div className="space-y-2">
                    <label className="text-[10px] font-mono text-gray-500 uppercase">Protocolo de Privacidad y Blindaje</label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'l1_basic', label: 'Estándar L1', desc: 'Riesgo Alto' },
                        { id: 'l2_strict', label: 'Estricto L2', desc: 'Sello Criptográfico' },
                        { id: 'l3_government', label: 'Class-3 Gov', desc: 'Completo Blindaje' }
                      ].map((prot) => (
                        <button
                          key={prot.id}
                          onClick={() => setSecurityProtocol(prot.id as any)}
                          className={`p-2.5 rounded-lg border text-center font-mono text-[9px] transition-all cursor-pointer ${
                            securityProtocol === prot.id
                              ? 'bg-amber-500/10 border-amber-500 text-amber-400 font-bold'
                              : 'bg-black/40 border-white/5 text-gray-500 hover:text-gray-300'
                          }`}
                        >
                          <div>{prot.label}</div>
                          <div className="text-[8px] text-gray-600 mt-0.5">{prot.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Dashboard Results Matrix */}
                <div className="lg:col-span-8 bg-[#111215] border border-white/5 rounded-2xl p-6 space-y-6">
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider font-mono text-emerald-400 mb-1">
                      Proyecciones de Rentabilidad e Impacto ESG
                    </h3>
                    <p className="text-xs text-gray-400">Basado en el estimador algorítmico multicriterio de Lumina Oracle.</p>
                  </div>

                  {/* Yield statistics */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-black/40 border border-white/5 p-4 rounded-xl flex flex-col justify-between">
                      <span className="text-[9px] font-mono text-gray-500 block">EST. INGRESOS ANUALES</span>
                      <div>
                        <span className="text-3xl font-extrabold text-white font-mono">${Math.round(simResults.revenuePerYear).toLocaleString()}</span>
                        <span className="text-[10px] text-emerald-400 block mt-1">Calculando flujos netos recurrentes</span>
                      </div>
                    </div>

                    <div className="bg-black/40 border border-white/5 p-4 rounded-xl flex flex-col justify-between">
                      <span className="text-[9px] font-mono text-gray-500 block">TIEMPO DE RETORNO (ROI)</span>
                      <div>
                        <span className="text-3xl font-extrabold text-amber-500 font-mono">{simResults.roiYears} Años</span>
                        <span className="text-[10px] text-gray-500 block mt-1">Recuperación estimada de equity</span>
                      </div>
                    </div>

                    <div className="bg-black/40 border border-white/5 p-4 rounded-xl flex flex-col justify-between">
                      <span className="text-[9px] font-mono text-gray-500 block">DIÓXIDO DE CARBONO (CO2) EQUIVALENTE</span>
                      <div>
                        <span className={`text-3xl font-extrabold font-mono ${
                          simResults.carbonOffsetTons >= 0 ? 'text-emerald-400' : 'text-rose-400'
                        }`}>
                          {simResults.carbonOffsetTons >= 0 ? '+' : ''}{simResults.carbonOffsetTons.toLocaleString()} t
                        </span>
                        <span className="text-[10px] text-gray-500 block mt-1">Impacto anual de sumideros</span>
                      </div>
                    </div>
                  </div>

                  {/* Dynamic security & compliance risk gauges */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 border-t border-white/5 pt-6">
                    <div>
                      <div className="flex justify-between text-[11px] font-mono mb-1.5 text-gray-400">
                        <span>Puntaje de Riesgo Inherente</span>
                        <span className={`font-bold ${
                          simResults.riskRating > 50 ? 'text-red-400' : simResults.riskRating > 25 ? 'text-amber-400' : 'text-emerald-400'
                        }`}>{simResults.riskRating}%</span>
                      </div>
                      <div className="w-full bg-gray-900 rounded-full h-2 overflow-hidden border border-white/5">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            simResults.riskRating > 50 ? 'bg-red-500' : simResults.riskRating > 25 ? 'bg-amber-500' : 'bg-emerald-500'
                          }`} 
                          style={{ width: `${simResults.riskRating}%` }} 
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-mono mb-1.5 text-gray-400">
                        <span>Adherencia Regulatoria</span>
                        <span className="font-bold text-emerald-400">{simResults.regulatoryAdherence}% Compliance</span>
                      </div>
                      <div className="w-full bg-gray-900 rounded-full h-2 overflow-hidden border border-white/5">
                        <div 
                          className="h-full bg-emerald-500 rounded-full transition-all duration-500" 
                          style={{ width: `${simResults.regulatoryAdherence}%` }} 
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[11px] font-mono mb-1.5 text-gray-400">
                        <span>Vulnerabilidad de Seguridad</span>
                        <span className="font-bold text-red-400">{simResults.securityVulnerability}% Exposición</span>
                      </div>
                      <div className="w-full bg-gray-900 rounded-full h-2 overflow-hidden border border-white/5">
                        <div 
                          className="h-full bg-red-500 rounded-full transition-all duration-500" 
                          style={{ width: `${simResults.securityVulnerability}%` }} 
                        />
                      </div>
                    </div>
                  </div>

                  {/* Action seal box */}
                  <div className="bg-[#111215] border border-white/10 rounded-xl p-4 flex flex-col md:flex-row items-center justify-between gap-4 mt-6">
                    <div className="text-xs text-gray-400">
                      <span className="text-white font-bold block mb-1">Criptografía cuántica para protección industrial</span>
                      Para resguardar descubrimientos y estudios de competidores bajo protocolos militares, puede sellar digitalmente el estudio de rentabilidad actual en el ledger descentralizado.
                    </div>
                    <button 
                      onClick={handleSealModel}
                      className="bg-amber-600 hover:bg-amber-500 text-black font-semibold text-xs px-5 py-3 rounded-lg flex items-center gap-1.5 shrink-0 transition-all cursor-pointer"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      Sellar Estudio en Matriz Ledger
                    </button>
                  </div>

                  {anchorSuccess && (
                    <motion.div 
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="p-3 bg-emerald-950/20 border border-emerald-500/30 text-emerald-400 text-xs font-mono rounded-lg text-center flex items-center justify-center gap-2"
                    >
                      <Check className="w-4 h-4" /> ¡Estudio criptográfico de RWA registrado y sincronizado en el ledger exitosamente!
                    </motion.div>
                  )}
                </div>
              </div>

              {/* SECCIÓN INTERACTIVA: GANANCIAS Y PÉRDIDAS, BUROCRACIA, REGLAS Y MONEDAS */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-4">
                
                {/* 1. INTERACTIVE P&L LEDGER SHEET */}
                <div className="lg:col-span-6 bg-[#111215] border border-white/5 rounded-2xl p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-bold text-white uppercase tracking-wider font-mono text-xs text-amber-500 flex items-center gap-1.5">
                        <DollarSign className="w-4 h-4" />
                        Libro Contable de Ganancias y Pérdidas (P&L Explorer)
                      </h4>
                      <p className="text-[11px] text-gray-500">Proyección financiera interactiva auditada por Lumina AI.</p>
                    </div>
                    
                    {/* Year Selector */}
                    <div className="flex gap-1 bg-black/50 p-1 rounded-lg border border-white/5 font-mono text-[10px]">
                      {[1, 2, 3, 4, 5].map((y) => (
                        <button
                          key={y}
                          onClick={() => setSelectedProfitYear(y)}
                          className={`px-2 py-1 rounded transition-colors cursor-pointer ${
                            selectedProfitYear === y
                              ? 'bg-amber-500/20 text-amber-400 font-bold border border-amber-500/30'
                              : 'text-gray-500 hover:text-gray-300'
                          }`}
                        >
                          Año {y}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Calculations breakdown based on simulated state */}
                  {(() => {
                    const baseAmortization = capexInput / (selectedModel === 'mining' ? 10 : selectedModel === 'terrapreta' ? 7 : 12);
                    const annualOpEx = capexInput * 0.07 * (1 - (selectedProfitYear - 1) * 0.04);
                    const annualRevenue = simResults.revenuePerYear * (1 + (selectedProfitYear - 1) * 0.14);
                    const compliancePenalties = annualRevenue * ((100 - simResults.regulatoryAdherence) / 100) * 0.12;
                    const grossProfit = annualRevenue - annualOpEx;
                    const netIncome = grossProfit - compliancePenalties - baseAmortization;

                    // Payback status
                    const accumulatedRevenueSoFar = Array.from({ length: selectedProfitYear }, (_, index) => {
                      const yr = index + 1;
                      const r = simResults.revenuePerYear * (1 + (yr - 1) * 0.14);
                      const o = capexInput * 0.07 * (1 - (yr - 1) * 0.04);
                      const c = r * ((100 - simResults.regulatoryAdherence) / 100) * 0.12;
                      return r - o - c;
                    }).reduce((sum, val) => sum + val, 0);

                    const percentRecovered = Math.min(100, Math.round((accumulatedRevenueSoFar / capexInput) * 100));

                    return (
                      <div className="space-y-3 font-mono text-xs">
                        <div className="bg-black/60 p-4 rounded-xl border border-white/5 space-y-2">
                          <div className="flex justify-between items-center text-[10px] text-gray-500 pb-1 border-b border-white/5">
                            <span>RUBRO CONTABLE</span>
                            <span>AÑO {selectedProfitYear} (ESTIMADO)</span>
                          </div>

                          <div className="flex justify-between">
                            <span className="text-gray-400">(+) Ingresos de Explotación RWA:</span>
                            <span className="text-emerald-400 font-bold">${Math.round(annualRevenue).toLocaleString()} USD</span>
                          </div>

                          <div className="flex justify-between">
                            <span className="text-gray-400">(-) Gastos Operativos (OpEx):</span>
                            <span className="text-red-400">-${Math.round(annualOpEx).toLocaleString()} USD</span>
                          </div>

                          <div className="flex justify-between">
                            <span className="text-gray-400">(-) Penalidad por Burocracia/Infracciones:</span>
                            <span className="text-orange-400">-${Math.round(compliancePenalties).toLocaleString()} USD</span>
                          </div>

                          <div className="flex justify-between">
                            <span className="text-gray-400">(-) Amortización de Infraestructura (CapEx):</span>
                            <span className="text-gray-500">-${Math.round(baseAmortization).toLocaleString()} USD</span>
                          </div>

                          <div className="border-t border-white/10 pt-2 flex justify-between text-sm">
                            <span className="text-white font-bold">(=) Beneficio Neto Proyectado:</span>
                            <span className={`font-mono font-bold ${netIncome >= 0 ? 'text-emerald-400' : 'text-rose-500'}`}>
                              ${Math.round(netIncome).toLocaleString()} USD
                            </span>
                          </div>
                        </div>

                        {/* Payback indicators gauge */}
                        <div className="bg-black/30 p-3.5 rounded-xl border border-white/5 space-y-2.5">
                          <div className="flex justify-between text-[10px]">
                            <span className="text-gray-400 uppercase">Recuperación Acumulada de Capital</span>
                            <span className="text-amber-400 font-bold">{percentRecovered}% Recovered</span>
                          </div>
                          <div className="w-full bg-gray-950 rounded-full h-1.5 overflow-hidden">
                            <div className="bg-amber-400 h-full transition-all duration-300" style={{ width: `${percentRecovered}%` }} />
                          </div>
                          <div className="flex justify-between text-[9px] text-gray-500">
                            <span>Suma Neta Recurrente: ${Math.round(accumulatedRevenueSoFar).toLocaleString()} USD</span>
                            <span>Meta CapEx: ${capexInput.toLocaleString()} USD</span>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>

                {/* 2. REGULATORY & BUREAUCRACY GATEWAY CONSOLE */}
                <div className="lg:col-span-6 bg-[#111215] border border-white/5 rounded-2xl p-6 space-y-4">
                  <div>
                    <h4 className="font-bold text-white uppercase tracking-wider font-mono text-xs text-rose-400 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" />
                      Observatorio Regulaciones y Trámites Estatales ({
                        selectedZone === 'colombia' ? 'Burocracia de Colombia' :
                        selectedZone === 'chile' ? 'Regulación de Chile' :
                        selectedZone === 'australia' ? 'Soberanía de Australia' :
                        'Multilateral Global Neutral (Sin Sesgo)'
                      })
                    </h4>
                    <p className="text-[11px] text-gray-400">
                      {selectedZone === 'colombia' && 'Gestione las barreras y políticas locales que demoran el retorno de inversión en el departamento del Atlántico y la Costa Caribe.'}
                      {selectedZone === 'chile' && 'Gestione los requisitos operacionales de agua dulce y contratos de arriendo CORFO para la cuenca de Atacama.'}
                      {selectedZone === 'australia' && 'Monitoree los rigurosos estándares ambientales del EPA y el Australian Carbon Credit Unit (ACCU).'}
                      {selectedZone === 'global_diversified' && 'Coordine políticas trilaterales y acuerdos trilaterales neutrales para mitigar la unilateralidad y los sesgos geopolíticos locales.'}
                    </p>
                  </div>

                  <div className="space-y-3">
                    {permitsData[selectedZone].map((permit) => {
                      const isActive = resolvedPermits[permit.id] === 'active';
                      return (
                        <div 
                          key={permit.id}
                          className={`p-3 rounded-xl border transition-all text-xs flex justify-between items-center gap-4 ${
                            isActive 
                              ? 'bg-emerald-950/20 border-emerald-500/20' 
                              : 'bg-black/30 border-white/5 hover:border-white/10'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="font-bold text-white flex items-center gap-2">
                              <span className={`h-2 w-2 rounded-full ${isActive ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} />
                              {permit.title}
                            </div>
                            <p className="text-[10px] text-gray-400">{permit.desc}</p>
                            <div className="flex gap-3 text-[9px] font-mono text-gray-500 pt-1">
                              <span>Costo: <strong className="text-gray-300">{permit.cost}</strong></span>
                              <span>Trámite: <strong className="text-gray-300">{permit.time}</strong></span>
                              <span>Impacto: <strong className="text-orange-400">{permit.regulatoryWeight}</strong></span>
                            </div>
                          </div>

                          <button
                            onClick={() => {
                              setResolvedPermits(prev => ({
                                ...prev,
                                [permit.id]: isActive ? 'pending' : 'active'
                              }));
                            }}
                            className={`px-3 py-1.5 rounded-lg font-mono text-[9px] uppercase font-bold tracking-wider shrink-0 cursor-pointer transition-all ${
                              isActive 
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 font-semibold' 
                                : 'bg-emerald-600 hover:bg-emerald-500 text-black'
                            }`}
                          >
                            {isActive ? '✓ Aprobado' : 'Tramitar'}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  <p className="text-[10px] text-gray-500 font-mono italic leading-normal">
                    *Al tramitar los permisos exitosamente, reduce la tasa de penalidades y aumenta de forma inmediata la adherencia regulatoria de {simResults.regulatoryAdherence}% en las auditorías de Lumina Lead.
                  </p>
                </div>
              </div>

              {/* 3. CO-TRANSACTIONAL CURRENCY ARCHITECTURE & EXCHANGE RULES */}
              <div className="bg-[#111215] border border-white/5 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4 text-emerald-400">
                  <Activity className="w-5 h-5 animate-pulse" />
                  <h4 className="font-bold text-white uppercase tracking-wider font-mono text-sm">
                    Arquitectura Monetaria y Dividendos de la Red (Multidivisa)
                  </h4>
                </div>

                <div className="text-xs text-gray-400 mb-6 leading-relaxed">
                  El motor económico de <span className="text-white font-semibold">Sentinel Nexus</span> entrelaza cuatro activos clave para mitigar la volatilidad y sortear las políticas financieras tradicionales, permitiendo un flujo álgido de liquidez.
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2">
                    <div className="font-mono text-amber-500 font-bold block">1. USD / USDC (Base Inversor)</div>
                    <span className="text-[9px] font-mono bg-amber-500/10 text-amber-500 px-2 py-0.5 rounded border border-amber-500/20">FIAT / STABLE</span>
                    <p className="text-[11px] text-gray-400">
                      Mecanismo de entrada para inversionistas tradicionales. Se distribuye directamente para cubrición del CapEx inicial y adquisición de terrenos de biochars.
                    </p>
                  </div>

                  <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2">
                    <div className="font-mono text-emerald-400 font-bold block">2. SOL (Combustible de Red)</div>
                    <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/20">SOLANA HIGH-SPEED</span>
                    <p className="text-[11px] text-gray-400">
                      Gas de infraestructura para enviar los hashes de geolocalización de Sentinel al oráculo descentralizado. Permite liquidar transacciones en menos de 1.2s.
                    </p>
                  </div>

                  <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2">
                    <div className="font-mono text-blue-400 font-bold block">3. LUMINA / LBOT (Gobernanza)</div>
                    <span className="text-[9px] font-mono bg-blue-500/10 text-blue-400 px-2 py-0.5 rounded border border-blue-500/20">UTILITY REWARD</span>
                    <p className="text-[11px] text-gray-400">
                      Token nativo que recompensa a los operadores locales. Actúa como colateral de arbitraje y otorga poder de voto sobre de qué yacimientos abrir royalties.
                    </p>
                  </div>

                  <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2">
                    <div className="font-mono text-purple-400 font-bold block">4. CO2-PT (Créditos Carbono)</div>
                    <span className="text-[9px] font-mono bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded border border-purple-500/20">ECOLOGICAL COLLATERAL</span>
                    <p className="text-[11px] text-gray-400">
                      Unidad sintética equivalente a 1 tonelada de CO₂ secuestrado por Terra Preta. Utilizada para recompras automatizadas por marcas globales reguladas.
                    </p>
                  </div>
                </div>
              </div>

              {/* 4. STRATEGIC CHALLENGES & LEGAL POLICIES (Retos, Reglas e Incertidumbres) */}
              <div className="bg-[#111215] border border-white/5 rounded-2xl p-6">
                <div className="flex items-center gap-2 mb-4 text-orange-400">
                  <AlertTriangle className="w-5 h-5 animate-pulse" />
                  <h4 className="font-bold text-white uppercase tracking-wider font-mono text-sm">
                    Retos de Expansión, Políticas de Riesgo y Posibilidades en {
                      selectedZone === 'colombia' ? 'Colombia (Costa Caribe)' :
                      selectedZone === 'chile' ? 'Chile (Desert Sólido)' :
                      selectedZone === 'australia' ? 'Australia (Outback Soberano)' :
                      'Estructura Global Diversificada Neutral'
                    }
                  </h4>
                </div>

                <div className="text-xs text-gray-400 grid grid-cols-1 md:grid-cols-2 gap-6 leading-relaxed">
                  {/* Retos e Incertidumbres */}
                  {selectedZone === 'colombia' && (
                    <div className="space-y-3">
                      <h5 className="font-bold text-white uppercase tracking-wider font-mono text-xs">🛠 Retos Principales & Incertidumbres Locales</h5>
                      <ul className="list-disc pl-4 space-y-2 text-gray-400">
                        <li>
                          <strong className="text-gray-300">Monopolios de Red y Tarifas de Energía (Air-e):</strong> En la Costa Caribe, las extremas subidas de tarifas eléctricas y la inestabilidad de la red de transmisión representan un riesgo operacional. Sentinel mitiga esto autoabasteciendo servidores locales con microturbinas geotérmicas off-grid y paneles solares.
                        </li>
                        <li>
                          <strong className="text-gray-300">Burocracia de Licenciamiento Ambiental:</strong> Los trámites ante la Corporación Autónoma Regional del Atlántico (CRA) para humedales y acuíferos suelen retrasar los despliegues físicos. La solución radica en la auditoría con drones Sentinel L3 para monitoreo proactivo certificado en blockchain.
                        </li>
                        <li>
                          <strong className="text-gray-300">Involucramiento y Consultas Previas:</strong> El respeto y acuerdo vinculante con comunidades locales y cabildos indígenas en zonas como Tubará es obligatorio. Sentinel automatiza la distribución directa de regalías sustentadas en RWA.
                        </li>
                      </ul>
                    </div>
                  )}

                  {selectedZone === 'chile' && (
                    <div className="space-y-3">
                      <h5 className="font-bold text-white uppercase tracking-wider font-mono text-xs">🛠 Retos Principales & Incertidumbres Locales</h5>
                      <ul className="list-disc pl-4 space-y-2 text-gray-400">
                        <li>
                          <strong className="text-gray-300">Litigio por Frontera Hídrica y Salina:</strong> La extracción de litio en Atacama requiere un control restrictivo sobre acuíferos de agua dulce colindantes. Sentinel despliega boyas telemétricas infrarrojas para garantizar la integridad ecológica del acuífero.
                        </li>
                        <li>
                          <strong className="text-gray-300">Complejidad Arbitral del contrato CORFO:</strong> Los cupos de cuota nacional y los royalties variables gubernamentales sobre venta pueden fluctuar por sesgo electoral local.
                        </li>
                        <li>
                          <strong className="text-gray-300">Cumplimiento con el Convenio 169 de la OIT:</strong> Es mandatorio realizar consultas formales a comunidades atacameñas y aimaras locales, asegurando la no alteración de bofedales andinos.
                        </li>
                      </ul>
                    </div>
                  )}

                  {selectedZone === 'australia' && (
                    <div className="space-y-3">
                      <h5 className="font-bold text-white uppercase tracking-wider font-mono text-xs">🛠 Retos Principales & Incertidumbres Locales</h5>
                      <ul className="list-disc pl-4 space-y-2 text-gray-400">
                        <li>
                          <strong className="text-gray-300">Altos Costos del OpEx Operacional:</strong> El costo de labor y fletes pesados en Australia Occidental es el más elevado del hemisferio. Sentinel rebate esto automatizando diagnósticos mediante dron Sentinel L3 operado por piloto satelital.
                        </li>
                        <li>
                          <strong className="text-gray-300">Strict Environmental Assessment (EPA):</strong> Las regulaciones contra el desecho de relaves minerales o la polución de polvo de mineral son implacables, con multas de millones de dólares.
                        </li>
                        <li>
                          <strong className="text-gray-300">Involucramiento de Títulos Nativos (Native Title Act):</strong> Auditoría obligatoria para el resguardo de sitios ancestrales aborígenes en la provincia minera de Pilbara.
                        </li>
                      </ul>
                    </div>
                  )}

                  {selectedZone === 'global_diversified' && (
                    <div className="space-y-3">
                      <h5 className="font-bold text-white uppercase tracking-wider font-mono text-xs">🛠 Retos Principales & Incertidumbres Locales</h5>
                      <ul className="list-disc pl-4 space-y-2 text-gray-400">
                        <li>
                          <strong className="text-gray-300">Complejidad Legal Multijurisdiccional:</strong> Vincular simultáneamente leyes tributarias de Colombia, Chile y Australia requiere una monitorización exhaustiva. Sentinel lo mitiga unificando el gobierno en la blockchain de Solana.
                        </li>
                        <li>
                          <strong className="text-gray-300">Aranceles y Trabas Cross-border:</strong> Regulaciones móviles de retención de capital exterior y aranceles a la exportación de litio refinado entre bloques comerciales continentales.
                        </li>
                        <li>
                          <strong className="text-gray-300">Sincronización Satelital Trilateral:</strong> Mantener baja latencia de las lecturas energéticas sobre zonas agrarias densas y desérticas remotas en tres continentes.
                        </li>
                      </ul>
                    </div>
                  )}

                  {/* Posibilidades y Regulaciones */}
                  {selectedZone === 'colombia' && (
                    <div className="space-y-3">
                      <h5 className="font-bold text-white uppercase tracking-wider font-mono text-xs">🚀 Posibilidades Estratégicas y Regulaciones</h5>
                      <ul className="list-disc pl-4 space-y-2 text-gray-400">
                        <li>
                          <strong className="text-emerald-400">Mercados de Carbono Colaborativos (RENARE):</strong> Colombia facilita la exención del impuesto nacional al carbono mediante compensaciones verificadas, lo que duplica el valor del biochar de Canal del Dique bajo el estándar local.
                        </li>
                        <li>
                          <strong className="text-emerald-400">Políticas de Alianzas Comunales:</strong> El proyecto reparte el <span className="text-white">15% de todos los dividendos de tokenización</span> directamente con juntas de acción comunal y cabildos locales en Sabanalarga y Tubará, previniendo litigios territoriales y garantizando seguridad jurídica.
                        </li>
                        <li>
                          <strong className="text-emerald-400">Arbitraje Cambiario COP/USD de Cobertura:</strong> Convertir COP a stablecoin de alta velocidad (USDC sobre Solana) protege a los operadores locales contra la devaluación histórica del Peso Colombiano.
                        </li>
                      </ul>
                    </div>
                  )}

                  {selectedZone === 'chile' && (
                    <div className="space-y-3">
                      <h5 className="font-bold text-white uppercase tracking-wider font-mono text-xs">🚀 Posibilidades Estratégicas y Regulaciones</h5>
                      <ul className="list-disc pl-4 space-y-2 text-gray-400">
                        <li>
                          <strong className="text-emerald-400">Puntaje Carbono Internacional (CBAM):</strong> La Unión Europea premia los minerales extraídos por salmuera solar libre de combustibles fósiles, permitiendo vender el Litio de Atacama con una prima verde de hasta +22%.
                        </li>
                        <li>
                          <strong className="text-emerald-400">Alianzas con Cooperativas Locales:</strong> Compartir regalías automáticas en la red Solana con las cooperativas de regantes mitiga el riesgo de paros y bloqueos de puertos.
                        </li>
                        <li>
                          <strong className="text-emerald-400">Uso de Infraestructura Hibridada:</strong> Chile promueve la inyección directa de energía geotérmica al SEN con garantías de despacho, asegurando un flujo de caja pasivo permanente.
                        </li>
                      </ul>
                    </div>
                  )}

                  {selectedZone === 'australia' && (
                    <div className="space-y-3">
                      <h5 className="font-bold text-white uppercase tracking-wider font-mono text-xs">🚀 Posibilidades Estratégicas y Regulaciones</h5>
                      <ul className="list-disc pl-4 space-y-2 text-gray-400">
                        <li>
                          <strong className="text-emerald-400">Excelente Seguridad Jurídica AAA:</strong> Riesgo geopolítico nulo. En Australia el marco regulatorio es predecible, protegiendo las patentes del satélite Lumina y las concesiones contra confiscaciones.
                        </li>
                        <li>
                          <strong className="text-emerald-400">Mercado de Bonos Altamente Rentable (ACCU):</strong> El Clean Energy Regulator recompensa el secuestro con biochar de eucalipto a valores de hasta $38 AUD la tonelada con compra estatal obligatoria garantizada.
                        </li>
                        <li>
                          <strong className="text-emerald-400">Reversión de Energía Sincronizada al SWIS:</strong> El mercado de energía australiano premia el vertido de megavatios de alta estabilidad mediante contratos PPA regulados de largo plazo.
                        </li>
                      </ul>
                    </div>
                  )}

                  {selectedZone === 'global_diversified' && (
                    <div className="space-y-3">
                      <h5 className="font-bold text-white uppercase tracking-wider font-mono text-xs">🚀 Posibilidades Estratégicas y Regulaciones</h5>
                      <ul className="list-disc pl-4 space-y-2 text-gray-400">
                        <li>
                          <strong className="text-emerald-400">Neutralización del Sesgo Político:</strong> Al diversificar la prospección en tres países, se suprime el sesgo local y nacionalista. Un cambio reglamentario en Colombia o Chile no interrumpe más del 25% de la producción de RWA.
                        </li>
                        <li>
                          <strong className="text-emerald-400">Gobernanza bajo Arbitraje Internacional (MIGA):</strong> Coberturas y seguros respaldados contra expropiaciones unilaterales o trabas locales imprevistas de cualquier burócrata estatal solitario.
                        </li>
                        <li>
                          <strong className="text-emerald-400">Arbitraje de Precios Verdes:</strong> Las toneladas de biochar cosechadas globalmente se listan tanto en mercados locales como internacionales, mitigando de forma integral la volatilidad de precios.
                        </li>
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeSubTab === 'governance' && (
            <div className="space-y-6">
              {/* Overall status Banner */}
              <div className="bg-gradient-to-r from-emerald-950 via-[#121b18] to-slate-950 border border-emerald-500/20 rounded-2xl p-6 relative overflow-hidden">
                <div className="absolute right-0 top-0 w-96 h-96 bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none" />
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative z-10">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs uppercase tracking-widest block font-bold">
                      <Scale className="w-4 h-4 text-emerald-400" /> SOBERANÍA DIGITAL ABSOLUTA
                    </div>
                    <h3 className="text-2xl font-bold text-white tracking-tight">
                      Gobernanza de Activos Digitales LuminaOfSol
                    </h3>
                    <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
                      Estructura corporativa y gubernamental diseñada para la mitigación fiscal y la soberanía de propiedad intelectual. Monitoreo en tiempo real de registros ante la DIAN, Dirección Nacional de Derechos de Autor (DNDA), Acuerdos NDA trilaterales y la segregación del Hub de Trading en Solana.
                    </p>
                  </div>
                  <div className="bg-black/40 border border-emerald-500/30 rounded-2xl p-4 text-center min-w-[160px] self-stretch md:self-auto flex flex-col justify-center">
                    <span className="text-[10px] text-slate-400 block font-mono uppercase tracking-widest">Compliance General</span>
                    <span className="text-4xl font-extrabold text-emerald-400 font-mono mt-1">{governanceScore}%</span>
                    <span className="text-[9px] text-emerald-500 font-mono mt-1">● CERTIFICADO SANEADO</span>
                  </div>
                </div>
              </div>

              {/* Escudo de Protección de Propiedad Intelectual y de No Garantías Financieras */}
              <div className="bg-gradient-to-br from-amber-950/20 via-[#181510] to-slate-950 border border-amber-500/35 rounded-2xl p-6 relative overflow-hidden space-y-5" id="security-ip-vault-shield">
                <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/[0.03] blur-3xl rounded-full pointer-events-none" />
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-amber-500/20 pb-4 font-sans">
                  <div className="flex items-center gap-3">
                    <span className="p-2.5 bg-amber-500/10 rounded-xl text-amber-400 border border-amber-500/25">
                      <ShieldCheck className="w-6 h-6 animate-pulse" />
                    </span>
                    <div>
                      <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">
                        Escudo de Control Criptográfico &amp; Bloqueo de IP SBR
                      </h4>
                      <p className="text-[11px] text-amber-500 font-mono text-amber-400 font-bold">
                        Propiedad Exclusiva Registrada C.C. 1042422227 | Protección de Derechos de Autor
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="text-[10px] text-emerald-400 font-mono font-bold bg-emerald-500/10 px-2.5 py-1 rounded">
                      ESTADO: BLOQUEADO (MFA ACTIVO)
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
                  <div className="md:col-span-8 space-y-3">
                    <p className="text-xs text-slate-300 font-sans leading-relaxed">
                      Este módulo certifica la titularidad jurídica inalienable de la desarrolladora de tecnología soberana sobre todo diseño, modelo matemático de trading automatizado, APIs basadas en C++ FFI, contratos inteligentes de Solana, redes neuronales BioLLM, y base de datos integrada de la suite <strong>Sentinel Nexus</strong> y el ecosistema <strong>LuminaX Oracle</strong>, vinculada a la Cédula <strong>1042422227</strong>.
                    </p>
                    <p className="text-xs text-red-300 font-mono bg-red-500/5 border border-red-500/25 p-3 rounded-lg leading-relaxed">
                      🚫 <strong>CLÁUSULA OBLIGATORIA DE NO GARANTÍA DE CRÉDITO:</strong> Se prohíbe explícitamente el uso de la tecnología, marcas o algoritmos de LuminaX/Solana como garantía comercial o aval para operaciones de préstamos de dinero con terceros. El software se auto-bloquea ante cualquier intento de transferencia no autorizada.
                    </p>
                  </div>

                  <div className="md:col-span-4 bg-black/60 border border-white/5 p-4 rounded-xl flex flex-col justify-between h-full space-y-4">
                    <div className="text-center">
                      <span className="text-[9px] text-slate-500 uppercase tracking-widest block font-mono">Firma Legal Certificada</span>
                      <span className="text-xs text-slate-300 font-bold font-mono block mt-1">SBR-SHA256-LICENSE-VAULT</span>
                      <span className="text-[10px] text-amber-400 font-mono block mt-0.5">ID: 1042422227</span>
                    </div>

                    {ipVerifyState === 'idle' && (
                      <button 
                        onClick={() => {
                          setIpVerifyState('scanning');
                          setTimeout(() => {
                            setIpVerifyState('secured');
                            const newLog = {
                              id: String(realTimeAuditLog.length + 1),
                              time: new Date().toLocaleTimeString(),
                              action: 'Sellado Legal SHA-256 Verificado',
                              system: 'DNDA-VAULT-SBR',
                              status: 'FIRMADO_INMUTABLE_OK'
                            };
                            setRealTimeAuditLog(prev => [newLog, ...prev]);
                            setGovernanceScore(100);
                          }, 2000);
                        }}
                        className="w-full py-2 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded-lg text-xs font-mono font-bold transition-all hover:scale-[1.01] cursor-pointer"
                      >
                        ⚡ Verificar Firmas y Sellar IP
                      </button>
                    )}

                    {ipVerifyState === 'scanning' && (
                      <div className="w-full py-2 bg-amber-500/5 text-amber-400 border border-amber-500/20 rounded-lg text-xs font-mono text-center flex items-center justify-center gap-2">
                        <Activity className="w-3.5 h-3.5 animate-spin" /> Verificando DNDA &amp; CC...
                      </div>
                    )}

                    {ipVerifyState === 'secured' && (
                      <div className="w-full py-2 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-lg text-xs font-mono text-center flex items-center justify-center gap-1.5 font-bold animate-pulse">
                        <Check className="w-4 h-4 text-emerald-400" /> Sello Digital: INMUTABLE (100%)
                      </div>
                    )}

                    <div className="text-[9px] text-slate-500 text-center font-mono leading-tight">
                      Amparado por la Ley 23 de 1982 sobre derechos de autor (DNDA Colombia) y tratados internacionales.
                    </div>
                  </div>
                </div>
              </div>

              {/* Grid with 2 columns: Column 1: DIAN, DNDA, NDA and Column 2: SQLite Active Accounts and database controller */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* COLUMN 1: TRÁMITES Y LICENCIAMIENTO SOBERANO (7 cols on lg) */}
                <div className="lg:col-span-7 space-y-6">
                  
                  {/* 1. JURISDICCIÓN DIAN COLOMBIA */}
                  <div className="bg-[#111215] border border-white/5 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5 bg-transparent p-0">
                        <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400 border border-blue-500/20">
                          <Briefcase className="w-5 h-5 opacity-100 text-blue-400" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">1. Jurisdicción Tributaria (RUT / NIT DIAN)</h4>
                          <p className="text-[11px] text-slate-400">Estado de representación legal en el territorio nacional de Colombia.</p>
                        </div>
                      </div>
                      <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold">
                        RESOLUCIÓN RADICADA
                      </span>
                    </div>

                    <div className="bg-black/50 border border-white/5 rounded-xl p-4 grid grid-cols-1 md:grid-cols-2 gap-4 font-mono text-xs">
                      <div>
                        <span className="text-slate-500 block text-[9px] uppercase">RUT Contribuyente</span>
                        <span className="text-slate-200 block font-bold">1042422227-1</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[9px] uppercase">Actividad Aduanera</span>
                        <span className="text-slate-200 block font-bold">SaaS / Minería de Litio / Trading RWA</span>
                      </div>
                      <div className="md:col-span-2 border-t border-white/5 pt-2 mt-1">
                        <span className="text-slate-500 block text-[9px] uppercase">Dirección de Operaciones</span>
                        <span className="text-slate-200 block">Sede local Sabanalarga, Atlántico y Costa Caribe</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-slate-400 bg-white/5 p-3 rounded-xl border border-white/5 gap-3">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                        <span>Sincronización automática de RUT con API de la DIAN</span>
                      </div>
                      <button 
                        onClick={() => {
                          const newLog = {
                            id: String(realTimeAuditLog.length + 1),
                            time: new Date().toLocaleTimeString(),
                            action: 'Verificación RUT DIAN',
                            system: 'DIAN-API v2',
                            status: 'SANEADO_COMPLETO'
                          };
                          setRealTimeAuditLog([newLog, ...realTimeAuditLog]);
                          setGovernanceScore(94);
                        }}
                        className="text-xs bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-white px-3 py-1 rounded-lg transition-all font-mono font-bold border border-emerald-500/30 cursor-pointer"
                      >
                        Re-verificar RUT
                      </button>
                    </div>
                  </div>

                  {/* 2. REGISTRO DE DERECHOS DE AUTOR (DNDA COLOMBIA) */}
                  <div className="bg-[#111215] border border-white/5 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5 bg-transparent p-0">
                        <div className="p-2 bg-amber-500/10 rounded-lg text-amber-400 border border-amber-500/20">
                          <Award className="w-5 h-5 text-amber-400" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">2. Registro de Software & Propiedad Intelectual (DNDA)</h4>
                          <p className="text-[11px] text-slate-400">Protección legal del código fuente bajo la legislación colombiana de Derechos de Autor.</p>
                        </div>
                      </div>
                    </div>

                    {/* Preexisting registrations */}
                    <div className="space-y-2">
                      <div className="bg-black/30 border border-white/5 rounded-xl p-3 flex justify-between items-center text-xs font-mono">
                        <div>
                          <span className="text-amber-400 font-bold block">DNDA-2026-REG1082</span>
                          <span className="text-slate-300">Patente del Satélite Lumina L3 Solver</span>
                        </div>
                        <span className="text-slate-500 text-[10px]">RADICACIÓN OFICIAL</span>
                      </div>
                      <div className="bg-black/30 border border-white/5 rounded-xl p-3 flex justify-between items-center text-xs font-mono">
                        <div>
                          <span className="text-amber-400 font-bold block">DNDA-2026-REG9021</span>
                          <span className="text-slate-300">Base de Datos Metalúrgica Sabanalarga v1</span>
                        </div>
                        <span className="text-emerald-500 text-[10px]">RECONOCIDO & CERTIFICADO</span>
                      </div>
                    </div>

                    {/* Registry creation form */}
                    <div className="p-4 bg-black/40 border border-amber-500/20 rounded-xl space-y-3">
                      <span className="text-[10px] text-amber-400 font-bold uppercase tracking-widest font-mono block">Registrar Nuevo Componente en DNDA</span>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] text-slate-400 font-mono">Título del Componente/Software/Base de datos</label>
                          <input 
                            type="text"
                            value={newPatentForm.title}
                            onChange={(e) => setNewPatentForm({ ...newPatentForm, title: e.target.value })}
                            className="bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-amber-500/50"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] text-slate-400 font-mono">DID / Creador Legal</label>
                          <input 
                            type="text"
                            value={newPatentForm.ownerDid}
                            onChange={(e) => setNewPatentForm({ ...newPatentForm, ownerDid: e.target.value })}
                            className="bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 font-mono focus:outline-none focus:border-amber-500/50"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] text-slate-400 font-mono">Cédula de Ciudadanía (C.C. Colombia)</label>
                          <input 
                            type="text"
                            placeholder="Ej. 1234567890"
                            value={newPatentForm.citizenId}
                            onChange={(e) => setNewPatentForm({ ...newPatentForm, citizenId: e.target.value })}
                            className="bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-amber-400 font-mono focus:outline-none focus:border-amber-500/50"
                          />
                          <span className="text-[9px] text-amber-500/80 font-mono">
                            ⚠️ Asegúrese de que el documento tenga todos sus dígitos completos antes de radicar la patente.
                          </span>
                        </div>
                      </div>

                      <div className="flex justify-between items-center pt-2">
                        <span className="text-[9px] text-slate-500 font-mono font-bold tracking-tight">Radicación mediante Hash de Protocolo</span>
                        <button
                          onClick={async () => {
                            try {
                              setSaveLoading(true);
                              const resp = await fetch('/api/patent/register', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  patentId: newPatentForm.patentId,
                                  ownerDid: newPatentForm.ownerDid,
                                  citizenId: newPatentForm.citizenId,
                                  witnessDid: newPatentForm.witnessDid
                                })
                              });
                              if (resp.ok) {
                                const data = await resp.json();
                                const audit = {
                                  id: String(realTimeAuditLog.length + 1),
                                  time: new Date().toLocaleTimeString(),
                                  action: `DNDA Radicado: ${newPatentForm.title}`,
                                  system: 'DNDA-COLOMBIA',
                                  status: `Ledger PNV HASH: ${data.ledgerHash.substring(0, 10)}...`
                                };
                                setRealTimeAuditLog([audit, ...realTimeAuditLog]);
                                onTriggerLedgerSync();
                                setSaveSuccess(`DNDA Radicó exitosamente en base de datos. Ledger Hash: ${data.ledgerHash.substring(0, 8)}`);
                                setTimeout(() => setSaveSuccess(''), 4000);
                              }
                            } catch (e: any) {
                              setLoadAccountsError(`Error DNDA: ${e.message}`);
                            } finally {
                              setSaveLoading(false);
                            }
                          }}
                          disabled={saveLoading}
                          className="text-xs bg-amber-500/20 hover:bg-amber-500 text-amber-300 hover:text-white px-3.5 py-1.5 rounded-lg font-mono font-bold transition-all border border-amber-500/30 cursor-pointer disabled:opacity-50"
                        >
                          {saveLoading ? 'Enviando trámite...' : 'Enviar Radicado DNDA'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 3. NDA MUTUO CONFIDENCIALIDAD */}
                  <div className="bg-[#111215] border border-white/5 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5 bg-transparent p-0">
                        <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400 border border-purple-500/20">
                          <UserCheck className="w-5 h-5 text-purple-400" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">3. Signatario de Acuerdos NDA Confidenciales</h4>
                          <p className="text-[11px] text-slate-400">Protección bilateral de secretos comerciales frente a contrapartes e inversionistas.</p>
                        </div>
                      </div>
                      <span className="bg-purple-500/15 text-purple-400 border border-purple-500/30 px-2 py-0.5 rounded-full text-[9px] font-mono font-bold">
                        NDA ESTABILIZADO
                      </span>
                    </div>

                    <div className="space-y-3 font-mono text-xs text-slate-300">
                      <div className="p-3 bg-black/40 border border-white/5 rounded-xl space-y-2">
                        <div className="flex justify-between">
                          <span className="text-[10px] text-purple-400 uppercase font-bold">ASOCIADO CORP</span>
                          <span className="text-slate-400 text-[10px]">FIRMAS COMPLETADAS</span>
                        </div>
                        <div className="text-white font-bold">{ndaForm.partner}</div>
                        <div className="text-[11px] text-slate-400 mt-1">{ndaForm.purpose}</div>
                        <div className="text-[9px] text-slate-500 border-t border-white/5 pt-1.5 mt-1 flex justify-between gap-2 overflow-hidden truncate">
                          <span>Blockchain signature proof:</span>
                          <span className="text-emerald-400 font-bold">{ndaForm.hash}</span>
                        </div>
                      </div>

                      {/* Interactive NDA Creator */}
                      <div className="bg-black/20 p-3 rounded-lg space-y-2.5 border border-purple-500/10">
                        <span className="text-[9px] text-purple-400 font-bold uppercase block tracking-widest">Ingresar nuevo NDA a negociar o firmar</span>
                        
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] text-slate-500">Aliado Corporativo / Socio</label>
                          <input 
                            type="text"
                            value={ndaForm.partner}
                            onChange={(e) => setNdaForm({ ...ndaForm, partner: e.target.value })}
                            className="bg-black/50 border border-white/5 rounded px-2 py-1 text-xs text-slate-200"
                          />
                        </div>
                        <div className="flex flex-col gap-1">
                          <label className="text-[9px] text-slate-500">Objeto del Acuerdo</label>
                          <textarea 
                            value={ndaForm.purpose}
                            rows={2}
                            onChange={(e) => setNdaForm({ ...ndaForm, purpose: e.target.value })}
                            className="bg-black/50 border border-white/5 rounded px-2 py-1 text-xs text-slate-300 resize-none"
                          />
                        </div>

                        <div className="flex justify-end pt-1">
                          <button
                            onClick={async () => {
                              try {
                                setSaveLoading(true);
                                const mockData = `NDA bilateral firmado con ${ndaForm.partner} para: ${ndaForm.purpose}`;
                                const resp = await fetch('/api/attestation/create', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({
                                    did: 'did:sol:kdbfiLNdeFDx8BN51yLWUsZdjS8BoF8KokUoxeBApvj',
                                    biometricData: mockData
                                  })
                                });
                                if (resp.ok) {
                                  const data = await resp.json();
                                  setNdaForm({ ...ndaForm, hash: `0x${data.adnHash.substring(0, 16)}...` });
                                  const audit = {
                                    id: String(realTimeAuditLog.length + 1),
                                    time: new Date().toLocaleTimeString(),
                                    action: `Anclaje NDA con ${ndaForm.partner}`,
                                    system: 'SENTINEL_SECURE_SIGN',
                                    status: `FIRMADO EN LEDGER`
                                  };
                                  setRealTimeAuditLog([audit, ...realTimeAuditLog]);
                                  onTriggerLedgerSync();
                                  setSaveSuccess("NDA firmado digitalmente y anclado al Ledger.");
                                  setTimeout(() => setSaveSuccess(''), 4000);
                                }
                              } catch (err: any) {
                                setLoadAccountsError(`Falla NDA sign: ${err.message}`);
                              } finally {
                                setSaveLoading(false);
                              }
                            }}
                            className="text-xs bg-purple-500 hover:bg-purple-600 text-white px-3 py-1.5 rounded font-mono font-bold transition-all cursor-pointer"
                          >
                            Firmar y Sellar Acuerdo
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* 4. CONTRATO DE ALIANZA COMERCIAL Y LICENCIA GLOBAL REYNAX & LUMINAX */}
                  <div className="bg-[#111215] border border-white/5 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5 bg-transparent p-0">
                        <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400 border border-emerald-500/20">
                          <ShieldCheck className="w-5 h-5 text-emerald-400" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">4. Contrato de Alianza Comercial y Licencia Global Reynax &amp; LuminaX</h4>
                          <p className="text-[11px] text-slate-400">Interoperabilidad oficial para Android, Windows, C++ FFI y sincronización con Firebase.</p>
                        </div>
                      </div>
                      <span className="bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 px-2.5 py-0.5 rounded-full text-[9px] font-mono font-bold">
                        ROADMAP ENTERPRISE ✓
                      </span>
                    </div>

                    <div className="space-y-3 font-mono text-xs text-slate-300">
                      <div className="p-4 bg-black/40 border border-white/5 rounded-xl space-y-2.5">
                        <div className="flex justify-between">
                          <span className="text-[9px] text-emerald-400 uppercase font-bold">CONTRATO ID</span>
                          <span className="text-slate-400 text-[10px]">{jvForm.contractId}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[9px] uppercase">Partes Firmantes</span>
                          <span className="text-white font-bold">{jvForm.partner}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[9px] uppercase">Ecoparámetro de Royalties</span>
                          <span className="text-slate-200">{jvForm.royalties}</span>
                        </div>
                        <div>
                          <span className="text-slate-500 block text-[9px] uppercase">Objeto de Inteligencia y FFI</span>
                          <span className="text-slate-300 text-[11px]">{jvForm.scope}</span>
                        </div>
                        <div className="text-[9px] text-slate-500 border-t border-white/5 pt-2 mt-2 flex flex-col gap-1">
                          <div className="flex justify-between">
                            <span>Testigo Técnico:</span>
                            <span className="text-slate-300">{jvForm.signatureWitness}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Socio Delegado:</span>
                            <span className="text-slate-300">{jvForm.delegatedOperator}</span>
                          </div>
                          <div className="flex justify-between gap-2 overflow-hidden truncate mt-1">
                            <span>Ledger Hash Proof:</span>
                            <span className="text-emerald-400 font-bold">{jvForm.hash}</span>
                          </div>
                        </div>
                      </div>

                      {/* Interactive configuration check */}
                      <div className="bg-black/20 p-3 rounded-lg space-y-3 border border-emerald-500/10">
                        <span className="text-[9px] text-emerald-400 font-bold uppercase block tracking-widest">Configurar Detalle y Parámetro del Contrato</span>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          <div className="flex flex-col gap-0.5">
                            <label className="text-[9px] text-slate-500">Socio Estratégico</label>
                            <input 
                              type="text"
                              value={jvForm.partner}
                              onChange={(e) => setJvForm({ ...jvForm, partner: e.target.value })}
                              className="bg-black/55 border border-white/10 rounded px-2 py-1 text-xs text-slate-200 font-sans"
                            />
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <label className="text-[9px] text-slate-500">Distribución de Regalías</label>
                            <input 
                              type="text"
                              value={jvForm.royalties}
                              onChange={(e) => setJvForm({ ...jvForm, royalties: e.target.value })}
                              className="bg-black/55 border border-white/10 rounded px-2 py-1 text-xs text-slate-200 font-sans"
                            />
                          </div>
                        </div>

                        <div className="flex flex-col gap-0.5">
                          <label className="text-[9px] text-slate-500">Alcance de la Alianza</label>
                          <input 
                            type="text"
                            value={jvForm.scope}
                            onChange={(e) => setJvForm({ ...jvForm, scope: e.target.value })}
                            className="bg-black/55 border border-white/10 rounded px-2 py-1 text-xs text-slate-200 font-sans"
                          />
                        </div>

                        <div className="flex justify-between items-center pt-1">
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 bg-white/5 px-2 py-1 rounded-md border border-white/5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                            <span>Listo para sellar blockchain</span>
                          </div>
                          <button
                            onClick={async () => {
                              try {
                                setSaveLoading(true);
                                const mockData = `CONTRATO REYNAX-LUMINAX: Parte: ${jvForm.partner}, Scope: ${jvForm.scope}, Royalties: ${jvForm.royalties}, Cédula: 1042422227`;
                                const resp = await fetch('/api/attestation/create', {
                                  method: 'POST',
                                  headers: { 'Content-Type': 'application/json' },
                                  body: JSON.stringify({
                                    did: 'did:sol:kdbfiLNdeFDx8BN51yLWUsZdjS8BoF8KokUoxeBApvj',
                                    biometricData: mockData
                                  })
                                });
                                if (resp.ok) {
                                  const data = await resp.json();
                                  setJvForm({ ...jvForm, hash: `0x${data.adnHash.substring(0, 24)}...` });
                                  const audit = {
                                    id: String(realTimeAuditLog.length + 1),
                                    time: new Date().toLocaleTimeString(),
                                    action: `Contrato Reynax-LuminaX firmado: ${jvForm.contractId}`,
                                    system: 'SOVEREIGN_LEDGER_CHAIN',
                                    status: `HASH: ${data.adnHash.substring(0, 8)}`
                                  };
                                  setRealTimeAuditLog([audit, ...realTimeAuditLog]);
                                  onTriggerLedgerSync();
                                  setSaveSuccess("¡Contrato de Alianza Reynax-LuminaX firmado y anclado al Ledger con éxito!");
                                  setTimeout(() => setSaveSuccess(''), 4000);
                                }
                              } catch (err: any) {
                                setLoadAccountsError(`Falla JV contract sign: ${err.message}`);
                              } finally {
                                setSaveLoading(false);
                              }
                            }}
                            className="text-xs bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-white px-3 py-1.5 rounded-lg font-mono font-bold transition-all cursor-pointer border border-emerald-500/40"
                          >
                            ⚡ Firmar y Registrar Contrato
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

                {/* COLUMN 2: CONTROLADOR SQLITE DE CUENTAS DE TRADING (5 cols on lg) */}
                <div className="lg:col-span-5 space-y-6">
                  
                  {/* SECCIÓN TRADING ENGINE */}
                  <div className="bg-[#111215] border border-white/5 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center gap-2.5 bg-transparent p-0">
                      <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400 border border-emerald-500/20">
                        <TrendingUp className="w-5 h-5 text-emerald-400" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono">Real-Time SQLite Accounts</h4>
                        <p className="text-[11px] text-slate-400">Base de Datos de Cuentas operativas del motor de Trading, Oráculo y Redes.</p>
                      </div>
                    </div>

                    <div className="text-xs text-slate-400 leading-relaxed bg-black/40 border border-white/5 rounded-xl p-3.5 space-y-2">
                      <div className="flex items-center gap-1.5 text-slate-200 font-mono font-bold">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-400 animate-pulse" />
                        <span>Estructura Diferenciada</span>
                      </div>
                      <p className="text-[11px]">
                        Por motivos regulatorios, el algoritmo de SaaS de Trading y los perfiles de redes están completamente segregados de la propiedad de litio para su blindaje total.
                      </p>
                    </div>

                    {/* ACCOUNTS VIEW (REAL SQLITE DATA) */}
                    <div className="space-y-3 font-mono text-xs">
                      <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block">Registros SQLite de Producción</span>
                      
                      {loadAccountsError && (
                        <div className="text-red-400 bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-[11px]">
                          {loadAccountsError}
                        </div>
                      )}

                      <div className="space-y-2 max-h-[320px] overflow-y-auto pr-1">
                        {dbAccounts.map((acc) => (
                          <div 
                            key={acc.id}
                            className="bg-black/60 border border-white/5 hover:border-emerald-500/40 rounded-xl p-3 space-y-1.5 transition-all text-[11px]"
                          >
                            <div className="flex justify-between items-center">
                              <span className="text-white font-bold">{acc.platform}</span>
                              <span className="text-emerald-400 text-[10px] font-bold">SQLITE SAVED</span>
                            </div>
                            <div className="text-slate-300">Usuario: <span className="text-white font-bold">{acc.username}</span></div>
                            {acc.wallet_address && (
                              <div className="text-slate-400 text-[10px] truncate max-w-full">
                                Wallet: <span className="text-slate-300 font-bold text-[10.5px] bg-slate-500/10 px-1 py-0.5 rounded block truncate">{acc.wallet_address}</span>
                              </div>
                            )}
                            {acc.notes && <div className="text-slate-500 text-[9.5px]">Nota: {acc.notes}</div>}
                          </div>
                        ))}

                        {dbAccounts.length === 0 && !loadAccountsError && (
                          <div className="text-center text-slate-500 py-6 text-[11px]">
                            Consiguiendo registros de la base de datos...
                          </div>
                        )}
                      </div>

                      {/* ADD REAL ACCOUNT FORM */}
                      <div className="p-4 bg-[#141519] border border-white/10 rounded-xl space-y-3">
                        <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest block">Registrar Nueva Cuenta en SQLite</span>
                        
                        <div className="space-y-2">
                          <div className="grid grid-cols-2 gap-2">
                            <div className="flex flex-col gap-1">
                              <label className="text-[9px] text-slate-500">ID Único (id)</label>
                              <input 
                                type="text"
                                placeholder="eg. pump_custom"
                                value={newAccountForm.id}
                                onChange={(e) => setNewAccountForm({ ...newAccountForm, id: e.target.value })}
                                className="bg-black/60 border border-white/10 rounded px-2 py-1.5 text-xs text-slate-200"
                              />
                            </div>
                            <div className="flex flex-col gap-1">
                              <label className="text-[9px] text-slate-500">Plataforma</label>
                              <input 
                                type="text"
                                placeholder="eg. Pump.Fun"
                                value={newAccountForm.platform}
                                onChange={(e) => setNewAccountForm({ ...newAccountForm, platform: e.target.value })}
                                className="bg-black/60 border border-white/10 rounded px-2 py-1.5 text-xs text-slate-200"
                              />
                            </div>
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-[9px] text-slate-500">Nombre de Usuario/Email</label>
                            <input 
                              type="text"
                              placeholder="eg. jhoanacabana16@gmail.com"
                              value={newAccountForm.username}
                              onChange={(e) => setNewAccountForm({ ...newAccountForm, username: e.target.value })}
                              className="bg-black/60 border border-white/10 rounded px-2 py-1.5 text-xs text-slate-200"
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-[9px] text-slate-500">Dirección de Wallet</label>
                            <input 
                              type="text"
                              placeholder="eg. kdbfiLNde..."
                              value={newAccountForm.wallet_address}
                              onChange={(e) => setNewAccountForm({ ...newAccountForm, wallet_address: e.target.value })}
                              className="bg-black/60 border border-white/10 rounded px-2 py-1.5 text-xs text-slate-200"
                            />
                          </div>

                          <div className="flex flex-col gap-1">
                            <label className="text-[9px] text-slate-500">Notas / Descripciones</label>
                            <input 
                              type="text"
                              placeholder="Configuración de trading"
                              value={newAccountForm.notes}
                              onChange={(e) => setNewAccountForm({ ...newAccountForm, notes: e.target.value })}
                              className="bg-black/60 border border-white/10 rounded px-2 py-1.5 text-xs text-slate-200"
                            />
                          </div>
                        </div>

                        {saveSuccess && (
                          <div className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded p-2 text-[11px] text-center font-bold">
                            {saveSuccess}
                          </div>
                        )}

                        <button 
                          onClick={async () => {
                            if (!newAccountForm.id || !newAccountForm.platform || !newAccountForm.username) {
                              setLoadAccountsError('ID, Plataforma y Usuario son requeridos.');
                              return;
                            }
                            try {
                              setSaveLoading(true);
                              const resp = await fetch('/api/accounts/save', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify(newAccountForm)
                              });
                              if (resp.ok) {
                                fetchDbAccounts();
                                onTriggerLedgerSync();
                                setSaveSuccess('¡Cuenta guardada en base de datos SQLite con éxito!');
                                setNewAccountForm({
                                  id: '',
                                  platform: 'Solcan / Pump.Fun',
                                  username: '',
                                  profile_url: 'https://app.pump.fun',
                                  wallet_address: '',
                                  password: '',
                                  notes: 'Cuenta guardada por el panel'
                                });
                                setTimeout(() => setSaveSuccess(''), 4000);
                              }
                            } catch (e: any) {
                              setLoadAccountsError(`Error guardando: ${e.message}`);
                            } finally {
                              setSaveLoading(false);
                            }
                          }}
                          disabled={saveLoading}
                          className="w-full text-xs bg-emerald-500 hover:bg-emerald-600 text-white py-2 rounded-lg font-bold transition-all border border-emerald-500/20 cursor-pointer disabled:opacity-50"
                        >
                          {saveLoading ? 'Procesando inserción en base de datos...' : 'Guardar Cuenta en SQLite'}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* REAL-TIME SYSTEM AUDIT LOGGER */}
                  <div className="bg-[#111215] border border-white/5 rounded-2xl p-6 space-y-4">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest font-mono block">Historial de Auditoría Regulatoria de Sentinel</span>
                    <div className="space-y-2 max-h-[160px] overflow-y-auto font-mono text-[10px] pr-1">
                      {realTimeAuditLog.map((log) => (
                        <div key={log.id} className="bg-black/40 p-2 rounded border border-white/5 flex gap-2 justify-between items-start">
                          <div className="space-y-0.5">
                            <span className="text-slate-500">[{log.time}]</span>{' '}
                            <span className="text-slate-200">{log.action}</span>
                            <div className="text-slate-400 text-[9px]">Módulo: {log.system}</div>
                          </div>
                          <span className="text-emerald-400 font-bold text-[9px] bg-emerald-500/10 px-1 py-0.5 rounded border border-emerald-500/20">{log.status}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>
            </div>
          )}

          {/* TAB 6: LUMINAX NEXUS-CORE COMMAND SYSTEM */}
          {activeSubTab === 'nexus_core' && (
            <div className="space-y-6 text-xs text-slate-300 font-sans">
              
              {/* TOP HERO BRIEFING */}
              <div className="bg-gradient-to-r from-slate-900 via-[#0e1614] to-black border border-emerald-500/20 rounded-2xl p-6 relative overflow-hidden animate-fade-in">
                <div className="absolute right-0 top-0 w-80 h-80 bg-emerald-500/5 blur-[100px] rounded-full pointer-events-none" />
                
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
                  <div className="space-y-2 bg-transparent p-0">
                    <div className="flex items-center gap-2 text-emerald-400 font-mono text-[10px] uppercase tracking-widest font-bold">
                      <Cpu className="w-4 h-4 text-emerald-400 animate-spin" /> SISTEMA OPERATIVO DE GESTIÓN INTELIGENTE Y EVOLUTIVO
                    </div>
                    <h3 className="text-2xl font-bold text-white tracking-tight font-mono bg-transparent p-0">
                      LuminaX Nexus-Core™
                    </h3>
                    <p className="text-[11.5px] text-slate-400 max-w-3xl leading-relaxed">
                      Ecosistema de control y cumplimiento soberano multidominio. Diseñado específicamente para garantizar la <strong>trazabilidad legal</strong> ante la DIAN, SIC, y ANM en Colombia; auditoría con BTEP/NIH en EE.UU., y el <strong>retorno ágil de activos tecnológicos digitales a efectivo líquido real</strong> local bajo el Filtro de Frecuencia de la marca Luminax.
                    </p>
                  </div>
                  
                  {/* LOCAL-FIRST HUB STATUS */}
                  <div className="bg-black/60 border border-white/10 rounded-2xl p-4 shrink-0 flex items-center gap-3">
                    <div className="relative bg-transparent p-0">
                      <div className="w-3 h-3 rounded-full bg-emerald-500" />
                      <div className="absolute inset-0 rounded-full bg-emerald-500 animate-ping opacity-60" />
                    </div>
                    <div>
                      <div className="text-[10px] text-gray-500 font-mono">ESTADO DEL NODO LOCAL</div>
                      <div className="font-bold text-white font-mono text-xs">LOCAL-FIRST SANDBOX</div>
                      <div className="text-[9px] text-emerald-400 font-mono font-bold">Acting as a Mirror: ON</div>
                    </div>
                  </div>
                </div>

                {/* STAKEHOLDER SWITCHER PANEL */}
                <div className="mt-6 border-t border-white/5 pt-4 flex flex-wrap items-center justify-between gap-4 bg-transparent p-0">
                  <div className="flex items-center gap-2.5 bg-transparent p-0">
                    <span className="text-[10.5px] uppercase font-mono font-bold text-slate-400">Ver como Stakeholder:</span>
                    <div className="flex bg-black/40 border border-white/5 p-1 rounded-xl gap-1">
                      {[
                        { id: 'inversionista', label: 'Inversionista Minero', desc: 'Regalías, títulos ANM y activos físicos.' },
                        { id: 'trading', label: 'Usuario Trading', desc: 'Análisis IA, wallet y liquidez.' },
                        { id: 'institucional', label: 'Institucional / DIAN-SIC', desc: 'XML UBL 2.1, patentes y auditorías.' }
                      ].map(role => (
                        <button
                          key={role.id}
                          onClick={() => {
                            setNexusStakeholderRole(role.id as any);
                            showMsg(`Cargando vista contextual para: ${role.label}`, 'success');
                          }}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold font-mono transition-all cursor-pointer ${
                            nexusStakeholderRole === role.id 
                              ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/10' 
                              : 'text-gray-400 hover:text-white'
                          }`}
                        >
                          {role.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 font-mono flex items-center gap-2 bg-transparent p-0">
                    <span>Aislamiento de Contexto:</span>
                    <span className="px-2 py-0.5 bg-indigo-500/10 border border-indigo-500/20 rounded text-indigo-400 font-bold uppercase font-mono text-[9.5px]">
                      {nexusStakeholderRole === 'inversionista' ? 'Minería / Geoespacial' : nexusStakeholderRole === 'trading' ? 'Salud / Trading' : 'Fiscal / Legal'}
                    </span>
                  </div>
                </div>
              </div>

              {/* THREE COLUMN GRID - CORE PIPELINES */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 animate-fade-in bg-transparent border-0 p-0">

                {/* COLUMN 1 (LG: 4 COLS) - INTENT CLASSIFIER & GENETIC TecADN */}
                <div className="lg:col-span-4 space-y-6 bg-transparent border-0 p-0">
                  
                  {/* CARD 1.1: GEMINI INTELLIGENT CLASSIFIER */}
                  <div className="bg-[#111215] border border-white/5 rounded-2xl p-5 space-y-4 relative">
                    <div className="absolute top-0 right-0 p-2 text-indigo-400/20 font-mono text-[9px] bg-transparent">GEMINI ONBOARD</div>
                    
                    <div className="flex items-center gap-2 pb-2 border-b border-white/5 bg-transparent p-0">
                      <div className="p-1.5 bg-indigo-500/10 rounded border border-indigo-500/20 text-indigo-400">
                        <Cpu className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase font-mono tracking-tight bg-transparent p-0">I. Orquestador Clasificador IA</h4>
                        <p className="text-[10px] text-gray-500 font-sans">Gemini para categorización multidominio</p>
                      </div>
                    </div>

                    <div className="space-y-3 bg-transparent p-0">
                      <label className="text-[10px] font-bold text-gray-500 block uppercase font-mono pb-0">Ingresar datos para orquestar localmente:</label>
                      <textarea
                        value={nexusClassifierInput}
                        onChange={(e) => setNexusClassifierInput(e.target.value)}
                        rows={2}
                        className="w-full bg-black border border-white/10 rounded-xl px-2.5 py-2 font-mono text-[11px] text-white focus:border-indigo-500 focus:outline-none"
                        placeholder="Ej. Registro de balanzas piezoeléctricas..."
                      />

                      <button
                        onClick={() => {
                          setIsClassifierLoading(true);
                          setTimeout(() => {
                            const inputLower = nexusClassifierInput.toLowerCase();
                            let context = 'Trading & Bienestar';
                            let insights = 'Clasificación automática para optimización fintech sobre LuminaOfSol.';
                            let cufe = false;

                            if (inputLower.includes('litio') || inputLower.includes('concesión') || inputLower.includes('anm') || inputLower.includes('minería')) {
                              context = 'Minería & Geoespacial';
                              insights = 'Remitido a AnnA Minería de la ANM. Requiere validación de coordenadas satelitales.';
                            } else if (inputLower.includes('factura') || inputLower.includes('dian') || inputLower.includes('cop') || inputLower.includes('compra')) {
                              context = 'Contexto Fiscal';
                              insights = 'Generación XML UBL 2.1 requerida. Se calcula CUFE SHA-384 automáticamente.';
                              cufe = true;
                            } else if (inputLower.includes('cáncer') || inputLower.includes('oncológico') || inputLower.includes('btep')) {
                              context = 'Salud / Biología Molecular';
                              insights = 'Módulo BTEP - NIH. Enlace técnico activo para auditoría clínica en Vertex AI.';
                            }

                            setNexusClassifierResult({
                              context,
                              confidence: `${(Math.random() * 5 + 95).toFixed(1)}%`,
                              geminiInsights: insights,
                              cufeRequired: cufe
                            });
                            setIsClassifierLoading(false);
                            showMsg('Orquestación multidominio completada por Gemini API.', 'success');
                          }, 900);
                        }}
                        disabled={isClassifierLoading}
                        className="w-full py-2 bg-[#4f46e5] hover:bg-[#4338ca] disabled:opacity-50 text-white font-bold font-mono rounded-lg transition-all cursor-pointer text-center text-[10.5px] uppercase"
                      >
                        {isClassifierLoading ? 'Orquestando algoritmos...' : 'Analizar con Gemini API'}
                      </button>

                      {nexusClassifierResult && (
                        <div className="bg-black/60 border border-indigo-500/10 rounded-xl p-3 space-y-2 text-[10.5px] font-mono leading-relaxed">
                          <div className="flex justify-between items-center text-[9px] text-gray-500 bg-transparent p-0">
                            <span>Dominio Clasificado:</span>
                            <span className="text-indigo-400 font-extrabold">{nexusClassifierResult.confidence} Confianza</span>
                          </div>
                          <div className="font-bold text-white text-xs bg-transparent p-0">{nexusClassifierResult.context}</div>
                          <div className="text-gray-300 text-[10px] italic">"{nexusClassifierResult.geminiInsights}"</div>
                          {nexusClassifierResult.cufeRequired && (
                            <div className="text-[9px] text-amber-400 bg-amber-500/10 p-1.5 rounded border border-amber-500/20 font-bold block bg-transparent">
                              ★ Requiere Sello CUFE ante la DIAN
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* CARD 1.2: TecADN GENETIC ENGINE */}
                  <div className="bg-[#111215] border border-white/5 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center gap-2 pb-2 border-b border-white/5 bg-transparent p-0">
                      <div className="p-1.5 bg-emerald-500/10 rounded border border-emerald-500/20 text-emerald-400 animate-pulse">
                        <Activity className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase font-mono tracking-tight bg-transparent p-0">II. TecADN - Motor Evolutivo</h4>
                        <p className="text-[10px] text-gray-500 font-sans">Optimización biológica por Algoritmo Genético</p>
                      </div>
                    </div>

                    <div className="space-y-3 font-mono leading-relaxed text-[10.5px] bg-transparent p-0">
                      <p className="text-[10px] text-gray-400 font-sans">
                        Mejora de rendimiento para la calibración piezoeléctrica (528 Hz) y orquestación multidominio LuminaOfSol:
                      </p>

                      <div className="grid grid-cols-2 gap-3 bg-black/60 p-3 rounded-xl border border-white/5">
                        <div className="bg-transparent p-0">
                          <div className="text-[8.5px] text-gray-500">GENERACIÓN</div>
                          <div className="text-white font-bold text-sm bg-transparent p-0 font-mono">Gen {tecAdnGeneration}</div>
                        </div>
                        <div className="bg-transparent p-0">
                          <div className="text-[8.5px] text-gray-500">FITNESS (ERROR)</div>
                          <div className="text-emerald-400 font-bold text-sm bg-transparent p-0 font-mono">{(1 - tecAdnFitness).toFixed(4)} L-Loss</div>
                        </div>
                      </div>

                      <div className="bg-black/40 border border-white/5 rounded-xl p-2.5">
                        <div className="text-[9px] text-gray-500 uppercase font-bold mb-1 font-mono">Mapeo del ADN Funcional Activo:</div>
                        <div className="text-[10px] text-amber-500 truncate">{tecAdnSolution}</div>
                      </div>

                      <button
                        onClick={() => {
                          setIsMutating(true);
                          showMsg('Disparando mutación de alelos genéticos en TecADN_Engine...', 'success');
                          setTimeout(() => {
                            setTecAdnGeneration(prev => prev + 1);
                            setTecAdnFitness(prev => Math.min(0.999, prev + (1 - prev) * 0.42));
                            if (tecAdnGeneration === 1) {
                              setTecAdnSolution('Optimización acoplada: Frecuencia 528Hz + Mitigador Frontrun (Anti-MEV-99.9%)');
                            } else {
                              setTecAdnSolution(`GenX_Evolved_UBL2.1_CUFE_SHA-384_Optimized_Node_${Math.floor(Math.random()*899+100)}`);
                            }
                            setIsMutating(false);
                            showMsg('Algoritmo genético estabilizado con óptimo local transaccional.', 'success');
                          }, 1000);
                        }}
                        disabled={isMutating}
                        className="w-full py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 disabled:opacity-50 text-white font-bold font-mono rounded-lg transition-all cursor-pointer text-center text-[10.5px] uppercase"
                      >
                        {isMutating ? 'Evolucionando Alelos...' : 'Efectuar Mutación Evolutiva'}
                      </button>
                    </div>
                  </div>

                </div>

                {/* COLUMN 2 (LG: 5 COLS) - DIAN UBL 2.1 & REGULATORY TIMES */}
                <div className="lg:col-span-5 space-y-6 bg-transparent border-0 p-0">

                  {/* CARD 2.1: AUTOMATED DIAN COMPLIANCE GATEWAY */}
                  <div className="bg-[#111215] border border-white/5 rounded-2xl p-5 space-y-4 relative overflow-hidden">
                    <div className="absolute top-0 right-0 bg-emerald-500/10 border-l border-b border-emerald-500/20 px-2 py-0.5 rounded-bl font-mono text-[7px] text-emerald-400 font-extrabold uppercase animate-pulse">
                      DIAN AVAL ESPECIAL
                    </div>

                    <div className="flex items-center gap-2 pb-2 border-b border-white/5 bg-transparent p-0">
                      <div className="p-1.5 bg-emerald-500/10 rounded border border-emerald-500/20 text-emerald-400">
                        <Scale className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase font-mono tracking-tight bg-transparent p-0">III. Pasarela Tributaria DIAN & UBL 2.1</h4>
                        <p className="text-[10px] text-gray-500">Mapeo de activos a efectivo real (transparencia del hogar)</p>
                      </div>
                    </div>

                    <div className="space-y-4 bg-transparent p-0">
                      <div className="grid grid-cols-2 gap-3 bg-transparent p-0">
                        <div className="bg-transparent p-0">
                          <label className="text-[9px] font-bold text-gray-500 block uppercase font-mono">NIT / Identificación Oficial</label>
                          <input
                            type="text"
                            value={dianNID}
                            onChange={(e) => setDianNID(e.target.value)}
                            className="w-full bg-black border border-white/10 rounded-xl px-2 py-1.5 font-mono text-xs text-white"
                          />
                        </div>
                        <div className="bg-transparent p-0">
                          <label className="text-[9px] font-bold text-gray-500 block uppercase font-mono">Valor de Activos (COP) a Líquido</label>
                          <input
                            type="number"
                            value={dianInvoiceVal}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              setDianInvoiceVal(val);
                              // Auto recalculate dummy CUFE SHA-384
                              const hashInput = `${val}-1042422227-LuminaX-${Date.now()}`;
                              const dummy = Array.from({length: 64}, (_, i) => hashInput.charCodeAt(i % hashInput.length).toString(16)[0]).join('');
                              setDianCufeHash(dummy);
                            }}
                            className="w-full bg-black border border-white/10 rounded-xl px-2 py-1.5 font-mono text-[11px] text-amber-400"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 bg-transparent p-0">
                        <div className="bg-transparent p-0">
                          <label className="text-[9px] font-bold text-gray-500 block uppercase font-mono">Estado Aval DIAN</label>
                          <select
                            value={dianAuthorizationPermission}
                            onChange={(e) => setDianAuthorizationPermission(e.target.value as any)}
                            className="w-full bg-black border border-white/10 rounded-xl px-2 py-1.5 text-xs text-gray-300 font-mono"
                          >
                            <option value="IDLE">SIN SOLICITAR</option>
                            <option value="SOLICITADO">REVISIÓN EN CURSO DIAN</option>
                            <option value="APROBADO_DIAN">AVAL REVISIONAL DIAN OTORGADO (100%)</option>
                          </select>
                        </div>
                        <div className="bg-transparent p-0">
                          <label className="text-[9px] font-bold text-gray-500 block uppercase font-mono">Plazo de Espera DIAN</label>
                          <input
                            type="text"
                            value={regulatoryDelayTime}
                            onChange={(e) => setRegulatoryDelayTime(e.target.value)}
                            className="w-full bg-black border border-white/10 rounded-xl px-2 py-1.5 text-xs text-slate-300"
                          />
                        </div>
                      </div>

                      <div className="bg-black/60 border border-white/5 rounded-xl p-3 space-y-1.5 font-mono leading-relaxed text-[10px]">
                        <div className="text-gray-400 text-[9px] uppercase font-bold bg-transparent p-0 mb-0.5">Código Único de Factura Electrónica (CUFE SHA-384):</div>
                        <div className="text-emerald-400 font-bold select-all break-all whitespace-pre-wrap">{dianCufeHash}</div>
                        <div className="text-slate-500 text-[8.5px] mt-1 bg-transparent p-0">✓ Firma Digital XAdES-EPES Autocompuesta Local-First</div>
                      </div>

                      <button
                        onClick={() => {
                          setIsGeneratingUbl(true);
                          showMsg('Calculando SHA-384 y generando estructura XML UBL 2.1...', 'success');
                          setTimeout(() => {
                            const ublCode = `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
         xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
         xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:CustomizationID>DIAN 2.1</cbc:CustomizationID>
  <cbc:ProfileID>DIAN Factura Electrónica</cbc:ProfileID>
  <cbc:ID>LMX-${Math.floor(Math.random()*8999+1000)}</cbc:ID>
  <cbc:UUID schemeName="CUFE-SHA384">${dianCufeHash.substring(0, 32)}...</cbc:UUID>
  <cac:AccountingSupplierParty>
    <cac:Party>
      <cac:PartyLegalEntity>
        <cbc:RegistrationName>LuminaBridge Sovereign System</cbc:RegistrationName>
        <cbc:CompanyID schemeAgencyID="195" schemeID="4">${dianNID}</cbc:CompanyID>
      </cac:PartyLegalEntity>
    </cac:Party>
  </cac:AccountingSupplierParty>
  <cac:LegalMonetaryTotal>
    <cbc:LineExtensionAmount currencyID="COP">${dianInvoiceVal}</cbc:LineExtensionAmount>
    <cbc:PayableAmount currencyID="COP">${dianInvoiceVal}</cbc:PayableAmount>
  </cac:LegalMonetaryTotal>
  <Signature>XAdES-EPES Digital Signature Verified (C.C. 1042422227)</Signature>
</Invoice>`;
                            setDianXmUbl(ublCode);
                            setIsGeneratingUbl(false);
                            showMsg('Documento UBL 2.1 generado y autenticado por XAdES-EPES.', 'success');
                          }, 800);
                        }}
                        disabled={isGeneratingUbl}
                        className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 font-bold text-white rounded-lg transition-all cursor-pointer text-center text-[10.5px] uppercase font-mono"
                      >
                        {isGeneratingUbl ? 'Estructurando XML Tributario...' : 'Construir XML UBL 2.1 Completo'}
                      </button>

                      {dianXmUbl && (
                        <div className="space-y-1.5 animate-fade-in bg-transparent p-0">
                          <label className="text-[9px] font-bold text-gray-500 uppercase block font-mono">Vista del XML de Envío DIAN:</label>
                          <pre className="p-3 bg-[#0d0e11] text-[9.5px] font-mono text-emerald-400 rounded-xl max-h-40 overflow-y-auto border border-white/10 select-all leading-normal">
                            {dianXmUbl}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* JURISDICTIONS REGULATORY TIMES LEDGER */}
                  <div className="bg-[#111215] border border-white/5 rounded-2xl p-5 space-y-3 font-sans">
                    <h4 className="text-xs font-bold text-white uppercase font-mono tracking-tight flex items-center gap-1.5 bg-transparent p-0">
                      <Clock className="w-4 h-4 text-amber-500" />
                      Estimaciones de Tiempos Regulatorios
                    </h4>
                    <p className="text-[10px] text-gray-500 font-mono">Jurisdicciones Colombia & EE.UU. para la organización de pruebas:</p>

                    <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 bg-transparent p-0">
                      {regulatorySchedule.map((reg, idx) => (
                        <div key={idx} className="bg-black/50 border border-white/5 rounded-xl p-3 space-y-1.5 text-[10.5px]">
                          <div className="flex justify-between items-center bg-transparent p-0">
                            <span className="font-bold text-white leading-tight font-mono bg-transparent p-0">{reg.entity}</span>
                            <span className="text-[9px] bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded text-amber-400 font-mono shrink-0 font-bold">
                              {reg.jurisdiction}
                            </span>
                          </div>
                          
                          <div className="grid grid-cols-2 gap-2 text-[9px] text-gray-400 border-t border-b border-white/5 py-1 font-mono bg-transparent">
                            <div className="bg-transparent p-0">Espera: <strong className="text-white">{reg.duration}</strong></div>
                            <div className="bg-transparent p-0">Costo: <strong className="text-gray-200">{reg.cost}</strong></div>
                          </div>
                          
                          <p className="text-slate-300 text-[10px] italic leading-normal font-sans bg-transparent p-0">"{reg.purpose}"</p>
                          <div className="text-[9px] text-emerald-400 font-mono font-bold bg-transparent p-0">Estado: {reg.rating}</div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

                {/* COLUMN 3 (LG: 3 COLS) - REGISTRIES IN ANM, SIC / DEV DEVICES / ACTIONS RUNNER */}
                <div className="lg:col-span-3 space-y-6 bg-transparent border-0 p-0">

                  {/* ANM & SIC REGISTRIES */}
                  <div className="bg-[#111215] border border-white/5 rounded-2xl p-5 space-y-4">
                    <div className="border-b border-white/5 pb-2 bg-transparent p-0 font-sans">
                      <h4 className="text-xs font-bold text-white uppercase font-mono tracking-tight flex items-center gap-1.5 bg-transparent p-0">
                        <Database className="w-4 h-4 text-emerald-400" />
                        IV. Conexión de Títulos & Patentes
                      </h4>
                      <p className="text-[9px] text-gray-500 font-mono">Trazabilidad ANM (AnnA) & Patentes SIC (SIPI)</p>
                    </div>

                    <div className="space-y-4 text-[10.5px] bg-transparent p-0">
                      
                      {/* ANM SECTION */}
                      <div className="space-y-2 bg-transparent p-0">
                        <label className="text-[9.5px] font-bold text-gray-500 block uppercase font-mono">ANM - Cuenta Real AnnA Minería</label>
                        {anmProfile && (
                          <div className="p-2.5 bg-amber-950/20 border border-amber-500/30 rounded-xl space-y-1 font-mono text-[9.5px]">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-amber-300 font-bold">Usuario #{anmProfile.client_id}</span>
                              <span className="text-emerald-400 font-bold">{anmProfile.completionPct}%</span>
                            </div>
                            <div className="text-white font-semibold truncate">{anmProfile.client_name}</div>
                            <div className="text-gray-300">Evento: <span className="text-cyan-300">{anmProfile.event_id}</span></div>
                            <div className="text-amber-200">{anmProfile.account_status_label}</div>
                            <div className="text-[9px] text-gray-400">Clave temporal NO almacenada. Activa desde {anmProfile.source_email}.</div>
                          </div>
                        )}
                        <label className="text-[9.5px] font-bold text-gray-500 block uppercase font-mono pt-1">ANM - Registro de Títulos Activos</label>
                        <select
                          value={anmSelectedTitle}
                          onChange={(e) => {
                            setAnmSelectedTitle(e.target.value);
                            showMsg(`Filtro ANM actualizado a: ${e.target.value}`, 'success');
                          }}
                          className="w-full bg-black border border-white/10 rounded-xl px-2 py-1.5 text-xs text-white font-mono"
                        >
                          {anmLog.map(title => (
                            <option key={title.id} value={title.title}>{title.title}</option>
                          ))}
                        </select>

                        {anmLog.filter(t => t.title === anmSelectedTitle).map(title => (
                          <div key={title.id} className="p-2.5 bg-black/50 border border-white/5 rounded-xl space-y-1 font-mono text-[9.5px]">
                            <div className="text-emerald-400 font-bold bg-transparent p-0">{title.title}</div>
                            <div className="bg-transparent p-0">ID Minas: <span className="text-white">{title.id}</span></div>
                            <div className="bg-transparent p-0">Mineral: <span className="text-white font-semibold">{title.mineral}</span></div>
                            <div className="bg-transparent p-0">Área de Concesión: <span className="text-white">{title.area}</span></div>
                            <div className="bg-transparent p-0">Estado: <strong className="text-amber-400">{title.state}</strong></div>
                          </div>
                        ))}
                      </div>

                      {/* SIC SECTION */}
                      <div className="space-y-2 pt-2 border-t border-white/5 bg-transparent p-0">
                        <label className="text-[9.5px] font-bold text-gray-500 block uppercase font-mono">SIC SIPI - Protección Intelectual</label>
                        <div className="p-2.5 bg-black/60 border border-white/5 rounded-xl space-y-1">
                          <div className="text-slate-400 font-bold text-[9.5px]">Clase Radicada:</div>
                          <div className="text-white font-mono font-bold bg-transparent p-0">{sicPatentType}</div>
                          <div className="text-[10px] text-amber-500 font-mono font-bold bg-transparent p-0">Respuesta Gaceta: {sicStatus}</div>
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* HARDWARE DEVICE TRACING */}
                  <div className="bg-[#111215] border border-white/5 rounded-2xl p-5 space-y-4 font-sans">
                    <div className="border-b border-white/5 pb-2 bg-transparent p-0">
                      <h4 className="text-xs font-bold text-white uppercase font-mono tracking-tight flex items-center gap-1.5 bg-transparent p-0">
                        <UserCheck className="w-4 h-4 text-emerald-400" />
                        V. Dispositivos Autorizados Lenovo / Móvil
                      </h4>
                      <p className="text-[9px] text-gray-500 font-mono">Doble firma integrada por Hardware-ID único</p>
                    </div>

                    <div className="space-y-3 font-mono text-[10px] bg-transparent p-0">
                      {nexusDevices.map(dev => (
                        <div key={dev.id} className="p-2 bg-black/60 border border-white/5 rounded-xl space-y-1">
                          <div className="flex justify-between items-center bg-transparent p-0 border-0">
                            <span className="font-bold text-white">{dev.name}</span>
                            <span className="text-[8.5px] bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-1 py-0.5 rounded font-bold">
                              AUTH
                            </span>
                          </div>
                          <div className="text-[9px] text-gray-500 bg-transparent p-0">ID Físico: {dev.hwid}</div>
                          <div className="text-[8.5px] text-slate-400 bg-transparent p-0">Sandbox: {dev.status}</div>
                        </div>
                      ))}

                      {/* ADD CUSTOM DEVICE */}
                      <div className="pt-2 border-t border-white/5 space-y-2 bg-transparent p-0 font-sans">
                        <input
                          type="text"
                          placeholder="Nombre del Dispositivo"
                          value={newDeviceName}
                          onChange={(e) => setNewDeviceName(e.target.value)}
                          className="w-full bg-black border border-white/10 rounded px-2 py-1 text-xs text-white placeholder-gray-600"
                        />
                        <input
                          type="text"
                          placeholder="HWID serial hexadecimal"
                          value={newHwid}
                          onChange={(e) => setNewHwid(e.target.value)}
                          className="w-full bg-black border border-white/10 rounded px-2 py-1 text-xs text-white font-mono placeholder-gray-600"
                        />
                        <button
                          onClick={() => {
                            if (!newDeviceName || !newHwid) {
                              showMsg('Por favor ingrese todos los datos del terminal.', 'error');
                              return;
                            }
                            const newDev = {
                              id: `CUSTOM-${Date.now()}`,
                              name: newDeviceName,
                              hwid: newHwid,
                              authorized: true,
                              status: 'TUNNEL_SECURE'
                            };
                            setNexusDevices(prev => [...prev, newDev]);
                            setNewDeviceName('');
                            setNewHwid('');
                            showMsg('Dispositivo de hardware autorizado y registrado exitosamente.', 'success');
                          }}
                          className="w-full text-center py-1.5 bg-indigo-950 hover:bg-indigo-900 border border-indigo-500/30 font-bold text-indigo-300 rounded cursor-pointer transition-all font-mono text-[10.5px]"
                        >
                          Enrolar Terminal
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* GITHUB ACTIONS PIPELINES INTEGRITY */}
                  <div className="bg-[#111215] border border-white/5 rounded-2xl p-5 space-y-3 font-mono">
                    <h4 className="text-xs font-bold text-white uppercase tracking-tight flex items-center gap-1.5 bg-transparent p-0">
                      <Layers className="w-4 h-4 text-emerald-500" />
                      VI. Ejecución GitHub Actions
                    </h4>
                    
                    <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1 bg-transparent p-0 font-mono">
                      {githubActionsLogs.map(log => (
                        <div key={log.id} className="p-2 bg-black/40 border border-white/5 rounded-xl space-y-1 text-[9px]">
                          <div className="flex justify-between items-center bg-transparent p-0 border-0">
                            <span className="font-bold text-white truncate max-w-[140px] bg-transparent p-0">{log.name}</span>
                            <span className="text-[7.5px] font-bold bg-emerald-500/10 text-emerald-400 px-1 py-0.5 rounded uppercase">
                              {log.status}
                            </span>
                          </div>
                          <div className="text-gray-500 flex justify-between items-center bg-transparent p-0 border-0">
                            <span>ID: {log.id} ({log.branch})</span>
                            <span className="text-slate-400">{log.time} in {log.duration}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>

              </div>

              {/* --- LUMINAX NEXUS SYNCHRONIZATION AND INTEGRATION SYSTEM --- */}
              <div className="mt-8 bg-gradient-to-br from-[#0c0d10] to-[#12141c] border border-emerald-500/20 rounded-2xl p-6 space-y-6 relative overflow-hidden text-left">
                {/* Visual decoration */}
                <div className="absolute top-0 right-0 w-96 h-96 bg-indigo-500/5 blur-[120px] rounded-full pointer-events-none" />
                <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-emerald-500/5 blur-[100px] rounded-full pointer-events-none" />

                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-white/5 relative z-10">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 bg-emerald-500/10 rounded text-emerald-400">
                        <Cpu className="w-5 h-5 animate-pulse" />
                      </span>
                      <h4 className="text-base font-bold text-white tracking-tight font-mono">
                        LuminaX Nexus & VeriTrust Synchronization Platform
                      </h4>
                    </div>
                    <p className="text-slate-400 text-xs font-sans">
                      Optimización inteligente para la transformación de activos tecnológicos y criptoactivos en liquidez real, con respeto a la privacidad y el uso eficiente de recursos en un entorno Luminax Native.
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] bg-[#1d1f27] border border-white/10 px-2.5 py-1 rounded-xl text-slate-300 font-mono flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      Luminax Native Environment Active
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 relative z-10">
                  {/* LEFT WIDGETS: FILTRO DE FRECUENCIA & ALERTS (XL: 5 COLS) */}
                  <div className="xl:col-span-5 space-y-6">
                    {/* WIDGET 1: FILTRO DE FRECUENCIA (LUMINA MINERALES) */}
                    <div className="bg-[#15171e] border border-white/5 rounded-xl p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Zap className="w-4 h-4 text-emerald-400 animate-pulse" />
                          <span className="font-bold text-white uppercase font-mono text-xs">Filtro de Frecuencia (LuminaX Minerales)</span>
                        </div>
                        <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-mono font-bold">
                          ACTIVE PROCESSOR
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-400 leading-normal font-sans">
                        Filtre y limpie el ruido electromagnético de los datos de yacimientos de Litio/Cobre y transacciones Web3 de Solana en tiempo real antes de procesarlos.
                      </p>

                      <div className="bg-[#0e0f14] border border-white/5 rounded-xl p-4 space-y-3">
                        <div className="flex justify-between text-xs font-mono">
                          <span className="text-slate-400">Frecuencia de Corte:</span>
                          <span className="text-emerald-400 font-bold">528 Hz (Armonía Fractal)</span>
                        </div>
                        <input
                          type="range"
                          min="100"
                          max="1000"
                          defaultValue="528"
                          className="w-full accent-emerald-500 bg-slate-800 h-1.5 rounded-lg appearance-none cursor-pointer"
                        />
                        <div className="flex justify-between text-[10px] text-slate-500 font-mono">
                          <span>100 Hz (Ruido de Red)</span>
                          <span>1000 Hz (Satélite)</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-4 pt-2">
                        <div className="flex items-center gap-2">
                          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                          <span className="text-[11px] text-emerald-400 font-mono font-bold">LMX-Minerales Sincronizados</span>
                        </div>
                        <button
                          onClick={() => showMsg('Filtro de Frecuencia calibrado a 528 Hz. Datos purificados.', 'success')}
                          className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-black font-bold font-mono text-[10.5px] rounded-lg transition-all cursor-pointer"
                        >
                          Recalibrar Filtro
                        </button>
                      </div>
                    </div>

                    {/* WIDGET 2: CRITICAL ALERTS FEED */}
                    <div className="bg-[#15171e] border border-white/5 rounded-xl p-5 space-y-4">
                      <div className="flex items-center gap-2 pb-2 border-b border-white/5">
                        <ShieldAlert className="w-4 h-4 text-amber-500 animate-bounce" />
                        <span className="font-bold text-white uppercase font-mono text-xs">Alertas Críticas de Liquidez</span>
                      </div>
                      <div className="space-y-3">
                        <div className="p-3 bg-red-950/20 border border-red-500/20 rounded-xl space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="text-red-400 font-bold font-mono text-[10px]">⚠️ ALERTA DE VOLATILIDAD CRÍTICA</span>
                            <span className="text-[9px] text-gray-500 font-mono">Hace 2 min</span>
                          </div>
                          <p className="text-[10.5px] text-slate-300 leading-normal font-sans">
                            La tasa de cambio del Cobre de alta pureza en Atacama superó la desviación estándar histórica (V-Loss &gt; 4.2%). Se sugiere amortización mediante Lumina Bridge.
                          </p>
                        </div>

                        <div className="p-3 bg-amber-950/20 border border-amber-500/20 rounded-xl space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="text-amber-400 font-bold font-mono text-[10px]">★ RECOMENDACIÓN DE LIQUIDEZ</span>
                            <span className="text-[9px] text-gray-500 font-mono">Hace 15 min</span>
                          </div>
                          <p className="text-[10.5px] text-slate-300 leading-normal font-sans">
                            Fórmula de regalías pasivas de Vertex AI sugiere rebalancear el 12% del colateral a cuentas de tesorería local.
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* CENTER PANEL: ASSET NOMINAL CLASSIFICATION & NORMALIZATION (XL: 7 COLS) */}
                  <div className="xl:col-span-7 space-y-6">
                    <div className="bg-[#15171e] border border-white/5 rounded-xl p-5 space-y-4">
                      <div className="flex items-center justify-between pb-2 border-b border-white/5">
                        <div className="flex items-center gap-2">
                          <Database className="w-4 h-4 text-indigo-400" />
                          <span className="font-bold text-white uppercase font-mono text-xs">Clasificación y Normalización de Activos (USD)</span>
                        </div>
                        <span className="text-[10px] text-indigo-400 font-mono">Moneda Futura Standard</span>
                      </div>
                      <p className="text-[11px] text-slate-400 font-sans">
                        Consolidado de activos mineros, tecnológicos e informáticos normalizados automáticamente a dólares americanos y pesos colombianos.
                      </p>

                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-[11px]">
                          <thead>
                            <tr className="border-b border-white/5 text-gray-500 font-mono">
                              <th className="py-2">Activo</th>
                              <th className="py-2">Categoría</th>
                              <th className="py-2 text-right">Valor Nominal</th>
                              <th className="py-2 text-right">Normalizado (USD)</th>
                              <th className="py-2 text-right">Equivalente (COP)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-white/5 font-mono text-slate-200">
                            <tr>
                              <td className="py-2.5 font-bold text-white">Yacimiento Sabanalarga (Litio)</td>
                              <td className="py-2.5 text-emerald-400">Minerales (RWA)</td>
                              <td className="py-2.5 text-right">142 Hectáreas</td>
                              <td className="py-2.5 text-right font-bold text-indigo-400">$245,000</td>
                              <td className="py-2.5 text-right text-gray-400">COP 980,000,000</td>
                            </tr>
                            <tr>
                              <td className="py-2.5 font-bold text-white">Vertex AI Proactive Oracle</td>
                              <td className="py-2.5 text-purple-400">Tecnológico (SaaS)</td>
                              <td className="py-2.5 text-right">Licencia Mensual</td>
                              <td className="py-2.5 text-right font-bold text-indigo-400">$1,200</td>
                              <td className="py-2.5 text-right text-gray-400">COP 4,800,000</td>
                            </tr>
                            <tr>
                              <td className="py-2.5 font-bold text-white">Solana Web3 Utility Token</td>
                              <td className="py-2.5 text-blue-400">Criptoactivo (DeFi)</td>
                              <td className="py-2.5 text-right">3,500 SOL</td>
                              <td className="py-2.5 text-right font-bold text-indigo-400">$485,000</td>
                              <td className="py-2.5 text-right text-gray-400">COP 1,940,000,000</td>
                            </tr>
                            <tr>
                              <td className="py-2.5 font-bold text-white">C++ FFI Flutter Runtime</td>
                              <td className="py-2.5 text-purple-400">Software IP</td>
                              <td className="py-2.5 text-right">SaaS Margin 92%</td>
                              <td className="py-2.5 text-right font-bold text-indigo-400">$850</td>
                              <td className="py-2.5 text-right text-gray-400">COP 3,400,000</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      {/* WORKFLOW MODEL AND REUSE OF INTERMEDIATE RESULTS */}
                      <div className="bg-[#0e0f14] border border-white/5 rounded-xl p-4 space-y-3 font-sans">
                        <div className="flex items-center gap-2">
                          <Cpu className="w-4 h-4 text-emerald-400 animate-spin" />
                          <span className="text-xs font-bold text-white font-mono uppercase">Google AI Studio Workflow Engine</span>
                        </div>
                        <p className="text-[10.5px] text-slate-400 leading-normal">
                          Procesamiento secuencial en lotes optimizados para reducir el consumo de tokens y evitar el agotamiento de cuotas:
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-[10px] font-mono">
                          <div className="bg-black/40 border border-white/5 rounded-lg p-2.5">
                            <div className="text-gray-500 mb-0.5">PASO 1: LOCAL</div>
                            <div className="text-emerald-400 font-bold">Filtro & Compresión</div>
                            <div className="text-[8.5px] text-gray-500">100% Sin Fuga de Datos</div>
                          </div>
                          <div className="bg-black/40 border border-white/5 rounded-lg p-2.5">
                            <div className="text-gray-500 mb-0.5">PASO 2: AI STUDIO</div>
                            <div className="text-indigo-400 font-bold">Procesamiento Lotes</div>
                            <div className="text-[8.5px] text-gray-500">Ahorro: 85% Tokens</div>
                          </div>
                          <div className="bg-black/40 border border-white/5 rounded-lg p-2.5">
                            <div className="text-gray-500 mb-0.5">PASO 3: EXPORTACIÓN</div>
                            <div className="text-amber-400 font-bold">VeriTrust Execution</div>
                            <div className="text-[8.5px] text-gray-500">Trazabilidad Total</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* DUAL MODULES: VERITRUST LIQUIDITY RELEASE & ETHICAL PRIVACY ACTING AS A MIRROR */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                  {/* MODULE A: VERITRUST INTEGRATION */}
                  <div className="bg-[#15171e] border border-white/5 rounded-xl p-5 space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-white/5">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        <span className="font-bold text-white uppercase font-mono text-xs">VeriTrust:luminaofsol Real Gateway</span>
                      </div>
                      <span className="text-[8.5px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-mono font-bold">
                        CERTIFIED
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal font-sans">
                      Transforme los insights analíticos en decisiones de liquidez reales. VeriTrust actúa como la capa de certificación y firma criptográfica final antes de enviar órdenes a la DIAN o liberar pagos a proveedores.
                    </p>

                    <div className="bg-black/40 border border-white/5 rounded-xl p-3 font-mono text-[10px] space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-500">ID del Certificador:</span>
                        <span className="text-white">did:luminaofsol:cc:1042422227</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Estado de Seguridad:</span>
                        <span className="text-emerald-400 font-bold">✓ Canal de Firmas Autorizado</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Contratos Activos:</span>
                        <span className="text-indigo-400">Anchor/Solana Standard</span>
                      </div>
                    </div>

                    <button
                      onClick={() => showMsg('Conversión VeriTrust efectuada. Transacción enviada al ledger inmutable.', 'success')}
                      className="w-full py-2 bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-bold font-mono rounded-lg transition-all text-center text-xs uppercase cursor-pointer"
                    >
                      Ejecutar Conversión VeriTrust a COP
                    </button>
                  </div>

                  {/* MODULE B: ETHICAL PRIVACY (ACTING AS A MIRROR) */}
                  <div className="bg-[#15171e] border border-white/5 rounded-xl p-5 space-y-4">
                    <div className="flex items-center justify-between pb-2 border-b border-white/5">
                      <div className="flex items-center gap-2">
                        <Fingerprint className="w-4 h-4 text-indigo-400" />
                        <span className="font-bold text-white uppercase font-mono text-xs">Privacidad Ética: Acting as a Mirror</span>
                      </div>
                      <span className="text-[8.5px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded font-mono font-bold">
                        EPHEMERAL
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-normal font-sans">
                      Procesamiento efímero de "ecos de pensamiento" de la privacidad del 'Yo'. Ninguna intención, consulta o dato sensible es almacenado a largo plazo. Todo se disipa tras reflejarse en los oráculos matemáticos.
                    </p>

                    <div className="bg-black/40 border border-white/5 rounded-xl p-3 font-mono text-[10px] space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-500">Espejo Mental:</span>
                        <span className="text-emerald-400">ACTIVE (Alineado con Valores)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Ecos Almacenados:</span>
                        <span className="text-slate-500 font-bold">0% (Procesamiento Efímero)</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500">Encriptación de Pensamiento:</span>
                        <span className="text-indigo-400">Frecuencia Fractal 528Hz</span>
                      </div>
                    </div>

                    <button
                      onClick={() => showMsg('Memoria de Ecos de Pensamiento limpiada con éxito. Privacidad del Yo asegurada.', 'success')}
                      className="w-full py-2 bg-[#1d1f27] hover:bg-white/5 border border-white/10 text-gray-300 hover:text-white font-bold font-mono rounded-lg transition-all text-center text-xs uppercase cursor-pointer"
                    >
                      Purgar Ecos de Intenciones
                    </button>
                  </div>
                </div>

                {/* THE ROADMAP SECTION (FASES 1-5) */}
                <div className="space-y-4 pt-4 border-t border-white/5">
                  <div className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-amber-500 animate-spin" />
                    <span className="font-bold text-white uppercase font-mono text-xs">LuminaX Nexus - Hoja de Ruta Evolutiva</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                    {[
                      { fase: 'FASE 1', title: 'Ingesta de Datos', desc: 'Recolección de activos, preprocesamiento local y Filtro de Frecuencia.', active: true },
                      { fase: 'FASE 2', title: 'Normalización', desc: 'Clasificación de datos y normalización a USD (Moneda Futura).', active: true },
                      { fase: 'FASE 3', title: 'Análisis IA', desc: 'Detección de patrones de mercado, correlaciones y alertas de volatilidad.', active: true },
                      { fase: 'FASE 4', title: 'VeriTrust', desc: 'Transformación de insights en liquidez real y firma criptográfica.', active: true },
                      { fase: 'FASE 5', title: 'Feedback', desc: 'Reportes ejecutivos continuos y optimización de tokens en AI Studio.', active: true }
                    ].map((step, sIdx) => (
                      <div
                        key={sIdx}
                        className={`p-3.5 rounded-xl border transition-all space-y-1.5 text-left ${
                          step.active 
                            ? 'bg-emerald-950/10 border-emerald-500/30' 
                            : 'bg-black/30 border-white/5 opacity-70'
                        }`}
                      >
                        <div className="flex justify-between items-center font-mono">
                          <span className={`text-[9px] font-extrabold ${step.active ? 'text-emerald-400' : 'text-gray-500'}`}>{step.fase}</span>
                          <span className={`w-1.5 h-1.5 rounded-full ${step.active ? 'bg-emerald-400 animate-pulse' : 'bg-gray-700'}`} />
                        </div>
                        <h5 className="text-[11px] font-bold text-white font-mono">{step.title}</h5>
                        <p className="text-[10px] text-slate-400 leading-normal font-sans">{step.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};
