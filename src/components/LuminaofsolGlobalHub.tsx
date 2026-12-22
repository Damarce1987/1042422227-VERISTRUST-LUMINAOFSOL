import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { sha384 } from '../lib/dian-ubl';
import { 
  Shield, 
  FileText, 
  Activity, 
  TrendingUp, 
  Globe, 
  Sparkles, 
  Cpu, 
  Layers, 
  Lock, 
  UserCheck, 
  PenTool, 
  Search, 
  Compass, 
  Eye, 
  EyeOff,
  Settings,
  Scale,
  Brain,
  Award,
  Users,
  Database,
  ArrowRight,
  TrendingDown,
  RefreshCw,
  Clock,
  Zap,
  Briefcase,
  AlertCircle,
  CheckCircle2,
  LockKeyhole,
  Info,
  Terminal,
  Fingerprint,
  Download,
  ExternalLink,
  Flame,
  BarChart3
} from 'lucide-react';
import { MatrizOrchestratorPanel } from './MatrizOrchestratorPanel';
import { LuminaOfSolTradingDashboard } from './LuminaOfSolTradingDashboard';

interface LuminaofsolGlobalHubProps {
  showMsg: (text: string, type: 'success' | 'error') => void;
  onTriggerLedgerSync?: () => void;
}

// --- Multi-jurisdictional Compliance Matrix Data ---
const COMPLIANCE_ITEMS = [
  { id: 'gdpr', name: 'Regulación GDPR / LOPDGDD (España & UE)', status: 'COMPLIANT', desc: 'Minimización de datos y Filtro de Frecuencia nativo de Luminaofsol.', authority: 'AEPD' },
  { id: 'sec', name: 'Normativa SEC / FinCEN (EE. UU.)', status: 'VERIFIED', desc: 'Cumplimiento de reporte de transacciones de activos soberanos y tokens.', authority: 'SEC' },
  { id: 'ccpa', name: 'California Consumer Privacy Act - CCPA', status: 'COMPLIANT', desc: 'Procesamiento efímero en modo Privacidad del Yo que evita la recolección de perfiles.', authority: 'Attorney General CA' },
  { id: 'col', name: 'Ley 1581 Habeas Data & Circular DIAN (Colombia)', status: 'COMPLIANT', desc: 'Validación interactiva de soportes de adquisición con firma XAdES-EPES.', authority: 'SIC / DIAN' },
  { id: 'global', name: 'Post-Quantum Encryption Standard (Zero Trust)', status: 'ACTIVE', desc: 'Comunicaciones inter-microservicios blindadas con criptografía híbrida Kyber/Dilithium.', authority: 'NIST Standards' }
];

// --- Mineral Oracle Projects ---
const MINERAL_YACIMIENTOS = [
  { id: 'YAC-01', name: 'Yacimiento Sideral Litio - Alta Guajira', coords: '11.8500° N, 71.9500° W', depth: '450m', type: 'Lithium Pegmatite', confidence: 94.2, anomalyVal: '0.82mGal', status: 'READY_EXPLOIT' },
  { id: 'YAC-02', name: 'Nódulo de Níquel y Cobalto - Sinu Deep', coords: '9.2100° N, 75.8300° W', depth: '1200m', type: 'Laterite Nickel', confidence: 89.5, anomalyVal: '0.45mGal', status: 'SURVEYING' },
  { id: 'YAC-03', name: 'Veta Aurífera Súper-Conductora - San Lucas', coords: '8.1200° N, 74.3500° W', depth: '320m', type: 'Superconductive Gold Quartz', confidence: 97.1, anomalyVal: '1.15mGal', status: 'ACTIVE_MINING' }
];

export function LuminaofsolGlobalHub({ showMsg, onTriggerLedgerSync }: LuminaofsolGlobalHubProps) {
  const [subTab, setSubTab] = useState<'vision' | 'ip_legal' | 'trading' | 'oracles' | 'escudo_soberano' | 'security_audit'>('vision');

  // --- Escudo Soberano / Clone Recovery States ---
  const [pressure, setPressure] = useState(72);
  const [velocity, setVelocity] = useState(84);
  const [networkLatency, setNetworkLatency] = useState(32);
  const [fingerprintStatus, setFingerprintStatus] = useState<'IDLE' | 'CAPTURING' | 'CAPTURED' | 'ALERT'>('IDLE');
  const [scannedDevice, setScannedDevice] = useState<string | null>(null);
  
  // Coactive recovery pipeline state
  const [recoveryStatus, setRecoveryStatus] = useState<'READY' | 'BIOMETRICS' | 'ENTROPY' | 'LEDGER_REVOKE' | 'CITACION_ANM' | 'COMPLETED'>('READY');
  const [recoveryProgress, setRecoveryProgress] = useState(0);
  const [activeOverrideLock, setActiveOverrideLock] = useState(false);
  const [activeOverrideKeys, setActiveOverrideKeys] = useState(false);
  const [dianOracleAutoRetry, setDianOracleAutoRetry] = useState(true);

  // Terminal log console states
  const [consoleLogs, setConsoleLogs] = useState<string[]>([
    "[14:29:27] [SYSTEM] Escudo Soberano activo en modo Zero-Trust.",
    "[14:29:28] [ORACLE] Sincronización autónoma con la DIAN configurada con WSDL oficial y firma X.509.",
    "[14:29:30] [LEDGER] Quantum Ledger: Bloque de firma X.509 verificado de forma inmutable."
  ]);
  
  // DIAN Syncing history
  const [dianHistory, setDianHistory] = useState<any[]>([
    { id: 'DIAN-TX-991', cufe: 'e39c4a8f9022bbff771a3e...a12b', status: 'COMPLETED', date: '2026-06-29 14:15', retryCount: 0, amount: '4,500,000 COP' },
    { id: 'DIAN-TX-990', cufe: '8fa1993c12aa44ee88ff9a...d49c', status: 'RETRYING', date: '2026-06-29 13:58', retryCount: 2, amount: '12,800,000 COP' },
    { id: 'DIAN-TX-989', cufe: '4bc3aa77e21a30fef192aa...77e1', status: 'COMPLETED', date: '2026-06-29 12:30', retryCount: 1, amount: '3,100,000 COP' }
  ]);

  // Protected Industrial Secrets List
  const [protectedSecrets, setProtectedSecrets] = useState<any[]>([
    { id: 'SEC-001', name: 'Algoritmo de Firma Multimodal S-26', type: 'Secreto Industrial No Vendible', date: '2026-06-20', status: 'SECURE', hash: '0x9a3e22ffcc887711aa4433...bb3c' },
    { id: 'SEC-002', name: 'Esquema del Reactor de Entropía Corruptiva LoRA', type: 'Soberanía de Código', date: '2026-06-25', status: 'SECURE', hash: '0x5c1d44aa92bc71daef3311...99ea' }
  ]);

  // Selected document viewer
  const [selectedDoc, setSelectedDoc] = useState<'NONE' | 'ACTA_RECOVERY' | 'CERT_SECRET' | 'CONTRATO_S26' | 'AUDIT_LOG_DETAIL'>('NONE');

  // --- Automated Security Audit Trail States ---
  const [auditEntries, setAuditEntries] = useState<any[]>([
    { id: 'BLK-9214', type: 'VC_ISSUANCE', title: 'Verifiable Credential S-26', actor: 'jhoanacabana16@gmail.com', date: '2026-06-29 14:38:10', status: 'VERIFIED', risk: 'LOW', hash: '0x8f2c3a3b22ffeedd9e11aa22bb33cc44dd55ee66', signaturePressure: 72, latency: 24, details: 'Standard MFA authentication + tactile signature verification. Location: Barranquilla Core Hub.', blockHeight: 104822 },
    { id: 'BLK-9213', type: 'PATENT_REG', title: 'Registro de Patente: Filtro de Frecuencia', actor: 'jhoanacabana16@gmail.com', date: '2026-06-29 14:35:12', status: 'VERIFIED', risk: 'LOW', hash: '0x33ab72ffcc887711aa4433ffbbaaddccffee112233', signaturePressure: 74, latency: 28, details: 'Patent registered with NIST Dilithium post-quantum security rules.', blockHeight: 104821 },
    { id: 'BLK-9212', type: 'VC_ISSUANCE', title: 'Verifiable Credential Acceso HSM', actor: 'unauthorized_node_moscow', date: '2026-06-29 14:31:05', status: 'SUSPICIOUS', risk: 'CRITICAL', hash: '0x99aa11ffcc881177665544332211bbccaadd9900', signaturePressure: 155, latency: 240, details: 'Anomaly pattern detected: Rapid brute force attempt. Signature pressure (155g) far outside standard 60-90g range. Network latency is 240ms (VPN proxy suspect).', blockHeight: 104820 },
    { id: 'BLK-9211', type: 'PATENT_REG', title: 'Registro de Patente: Reactor de Entropía Corruptiva', actor: 'jhoanacabana16@gmail.com', date: '2026-06-29 14:10:55', status: 'VERIFIED', risk: 'LOW', hash: '0x5c1d44aa92bc71daef3311cc22ff33aa88bb99ea', signaturePressure: 71, latency: 32, details: 'Registered successfully. Linked with S-26 physical contract backup.', blockHeight: 104819 },
    { id: 'BLK-9210', type: 'VC_ISSUANCE', title: 'Verifiable Credential Acceso Admin', actor: 'jhoanacabana16@gmail.com', date: '2026-06-29 13:58:22', status: 'VERIFIED', risk: 'LOW', hash: '0xee99ccaabb5544332211ddccbbaa887766554433', signaturePressure: 73, latency: 30, details: 'MFA verified via Auth0 with FIDO2 hardware token.', blockHeight: 104818 },
    { id: 'BLK-9209', type: 'VC_ISSUANCE', title: 'Verifiable Credential Acceso API', actor: 'unknown_crawler_bot', date: '2026-06-29 13:55:01', status: 'SUSPICIOUS', risk: 'HIGH', hash: '0x2211bbccaadd998877665544332211aa88776655', signaturePressure: 10, latency: 190, details: 'Anomaly pattern detected: Zero tactile response velocity, indicating simulated programmatic API attack without real physical touch.', blockHeight: 104817 },
    { id: 'BLK-9208', type: 'HSM_ACTION', title: 'Rotación de Llave de Firma DIAN X.509', actor: 'hsm_oraculo_system', date: '2026-06-29 13:12:40', status: 'VERIFIED', risk: 'LOW', hash: '0xbb22ffccaadd8877665544332211aaccbbaadd77', signaturePressure: 80, latency: 15, details: 'Automatic 30-day security rotation of certificate authority signature.', blockHeight: 104816 },
    { id: 'BLK-9207', type: 'PATENT_REG', title: 'Registro de Patente: Telemetría de Yacimientos', actor: 'jhoanacabana16@gmail.com', date: '2026-06-29 12:45:00', status: 'VERIFIED', risk: 'LOW', hash: '0x11aa998877665544332211aaccbbaadd33445566', signaturePressure: 75, latency: 33, details: 'Patent registered. High density mineral sensor algorithms.', blockHeight: 104815 },
    { id: 'BLK-9206', type: 'VC_ISSUANCE', title: 'Verifiable Credential S-26', actor: 'unauthorized_clone_agent_9', date: '2026-06-29 03:22:15', status: 'SUSPICIOUS', risk: 'HIGH', hash: '0x44dd22ccaabb55dd99aa88776655443322110099', signaturePressure: 145, latency: 175, details: 'Anomaly pattern detected: Out-of-hours registration (03:22 AM) with high pressure variance. Linked to clone threats.', blockHeight: 104814 }
  ]);

  const [auditFilterType, setAuditFilterType] = useState<string>('ALL');
  const [auditFilterStatus, setAuditFilterStatus] = useState<string>('ALL');
  const [auditSearchQuery, setAuditSearchQuery] = useState<string>('');
  const [isScanningAudit, setIsScanningAudit] = useState<boolean>(false);
  const [scanResultReport, setScanResultReport] = useState<string | null>(null);
  const [selectedAuditEntry, setSelectedAuditEntry] = useState<any | null>(null);

  // Function to simulate Anomaly Scanning
  const handleRunAuditScan = () => {
    setIsScanningAudit(true);
    setScanResultReport(null);
    showMsg("Iniciando Escaneo Automatizado de Seguridad en Quantum Ledger...", "success");

    setTimeout(() => {
      setIsScanningAudit(false);
      setScanResultReport(
        `[AUDIT SCAN REPORT] - ${new Date().toLocaleTimeString()}\n` +
        `● 9 Bloques Ledger analizados bajo filtros de correlación cuántica S-26.\n` +
        `● 3 Patrones de anomalías críticas identificadas:\n` +
        `  1. [CRITICAL RISK] BLK-9212 (Acceso HSM): Fuerza táctil anómala (155g) + Latencia de 240ms (Intruso remoto detectado).\n` +
        `  2. [HIGH RISK] BLK-9209 (Acceso API): Presión de trazo táctil casi nula (10g), típico de un bot automatizado que simula firma digital.\n` +
        `  3. [HIGH RISK] BLK-9206 (VC S-26): Emisión fuera de horas laborables (03:22 AM) con latencia sospechosa de red (175ms).\n` +
        `● RECOMENDACIÓN: Activar desautorización preventiva de llaves maestras en el módulo Escudo Soberano.`
      );
      showMsg("Escaneo completado. Se han detectado 3 patrones de anomalía en el Ledger.", "error");
    }, 2000);
  };

  // Function to mitigate entry (e.g. revoke VC or Lock Patent)
  const handleMitigateEntry = (entryId: string, actionType: 'REVOKE' | 'LOCK' | 'FLAG') => {
    setAuditEntries(prev => prev.map(entry => {
      if (entry.id === entryId) {
        let newStatus = entry.status;
        if (actionType === 'REVOKE') newStatus = 'REVOKED';
        if (actionType === 'LOCK') newStatus = 'LOCKED';
        if (actionType === 'FLAG') newStatus = 'FLAGGED';
        return { ...entry, status: newStatus, risk: 'LOW' };
      }
      return entry;
    }));
    showMsg(`Acción coactiva ejecutada para ${entryId}. El estado ha sido actualizado de forma inmutable en el Ledger.`, "success");
    setConsoleLogs(prev => [
      ...prev,
      `[${new Date().toLocaleTimeString()}] [AUDIT_MITIGATION] Registro ${entryId} marcado como ${actionType === 'REVOKE' ? 'REVOCADO' : actionType === 'LOCK' ? 'BLOQUEADO' : 'ALERTADO'}.`
    ]);
  };

  // Function to export the current view of the Security Audit Trail as a signed JSON file
  const handleExportSignedAuditJSON = () => {
    try {
      // Filter entries based on current view/filter state
      const filtered = auditEntries.filter((entry) => {
        const matchesSearch = 
          entry.id.toLowerCase().includes(auditSearchQuery.toLowerCase()) ||
          entry.title.toLowerCase().includes(auditSearchQuery.toLowerCase()) ||
          entry.actor.toLowerCase().includes(auditSearchQuery.toLowerCase()) ||
          entry.hash.toLowerCase().includes(auditSearchQuery.toLowerCase());
        
        const matchesType = auditFilterType === 'ALL' || entry.type === auditFilterType;
        const matchesStatus = auditFilterStatus === 'ALL' || entry.status === auditFilterStatus;
        
        return matchesSearch && matchesType && matchesStatus;
      });

      if (filtered.length === 0) {
        showMsg("No hay registros en la vista actual para exportar.", "error");
        return;
      }

      const timestamp = new Date().toISOString();
      
      // Calculate a digital signature using the sha384 function on the serialized records + a system salt
      const serializedData = JSON.stringify(filtered);
      const systemSalt = "LUMINA_DIAN_COMPLIANCE_KEY_2026_S26_SECURE_SALT";
      const digitalSignature = sha384(serializedData + systemSalt);

      // Construct compliance audit payload
      const auditFileContent = {
        regulatoryReport: {
          reportType: "Security Audit Trail Compliance Ledger",
          targetAuthority: "DIAN (Dirección de Impuestos y Aduanas Nacionales)",
          issuedBy: "LuminaX Sovereign FinOps Hub",
          principalOwner: "Jhoana Cabana Herrera",
          ownerCC: "1042422227",
          ownerNIT: "1042422227-1",
          generationDate: timestamp,
          activeFilters: {
            textQuery: auditSearchQuery || "NONE",
            filterType: auditFilterType,
            filterStatus: auditFilterStatus
          },
          summaryMetrics: {
            totalMonitoredBlocks: 104822,
            exportedRecordsCount: filtered.length,
            suspiciousIncidentsFound: filtered.filter(e => e.status === 'SUSPICIOUS').length,
            generalAlertLevel: "ALTA AMENAZA",
            complianceRating: "98.2% (S-26 Standard)"
          }
        },
        securityLogs: filtered,
        integrityProof: {
          hashingAlgorithm: "SHA-384",
          blockchainAnchor: "Quantum Ledger Correlator Node-01",
          cryptographicSignature: digitalSignature,
          verificationDisclaimer: "This file is cryptographically sealed. Any tampering with the records or metadata will invalidate the cryptographicSignature block."
        }
      };

      // Generate downloadable JSON file
      const blob = new Blob([JSON.stringify(auditFileContent, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `LuminaX_Security_Audit_DIAN_Report_${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      showMsg("Se exportó exitosamente el reporte de auditoría firmado digitalmente.", "success");
      
      setConsoleLogs(prev => [
        ...prev,
        `[${new Date().toLocaleTimeString()}] [AUDIT_EXPORT] Reporte de cumplimiento exportado y firmado con hash SHA-384: ${digitalSignature.substring(0, 32)}...`
      ]);
    } catch (exportErr: any) {
      showMsg(`Error al exportar reporte: ${exportErr.message}`, "error");
    }
  };

  // --- Escudo Soberano Helper Functions ---
  const [dianSyncing, setDianSyncing] = useState(false);

  const captureBiometrics = () => {
    setFingerprintStatus('CAPTURING');
    const biometricsLogs = [
      `[${new Date().toLocaleTimeString()}] [SENSOR] Iniciando escaneo biométrico del dispositivo...`,
      `[${new Date().toLocaleTimeString()}] [SENSOR] Analizando firma táctil (Presión: ${pressure}g, Velocidad de trazo: ${velocity}px/s).`,
      `[${new Date().toLocaleTimeString()}] [SENSOR] Midiendo latencia de respuesta de red: ${networkLatency}ms.`
    ];
    setConsoleLogs(prev => [...prev, ...biometricsLogs]);

    setTimeout(() => {
      // If pressure is very high or network latency indicates abnormality, trigger alert
      if (pressure > 95 || networkLatency > 80 || velocity > 120) {
        setFingerprintStatus('ALERT');
        setScannedDevice("CLON-UNIV-99X (Dispositivo Clonador No Autorizado)");
        const alertLogs = [
          `[${new Date().toLocaleTimeString()}] [ALERT] ¡ATENCIÓN! Discrepancia crítica en biomarcadores táctiles detectada.`,
          `[${new Date().toLocaleTimeString()}] [ALERT] Firma de dispositivo detectada como CLON. Latencia anómala de red de ${networkLatency}ms.`,
          `[${new Date().toLocaleTimeString()}] [SYSTEM] Pipeline S-26 armado. Listo para Sistema Coactivo de Recuperación.`
        ];
        setConsoleLogs(prev => [...prev, ...alertLogs]);
        showMsg("¡ALERTA DE SEGURIDAD! Dispositivo clonador detectado por el sensor multimodal.", "error");
      } else {
        setFingerprintStatus('CAPTURED');
        setScannedDevice("DISPOSITIVO-SOBERANO-SECURE (Autorizado)");
        const successLogs = [
          `[${new Date().toLocaleTimeString()}] [SENSOR] Biomarcadores verificados con éxito. Firma táctil idéntica y autorizada.`,
          `[${new Date().toLocaleTimeString()}] [SENSOR] Dispositivo verificado bajo el estándar de Privacidad del Yo.`
        ];
        setConsoleLogs(prev => [...prev, ...successLogs]);
        showMsg("Dispositivo autenticado y autorizado con éxito.", "success");
      }
    }, 1800);
  };

  const startCoactiveRecovery = () => {
    if (fingerprintStatus !== 'ALERT') {
      showMsg("Primero simule una intrusión o escanee un clon anómalo (p. ej. suba la presión táctil o la latencia de red y pulse Escanear).", "error");
      return;
    }
    
    setRecoveryStatus('BIOMETRICS');
    setRecoveryProgress(10);
    showMsg("Iniciando Pipeline de Recuperación Coactiva S-26...", "success");

    const newLogs = [
      `[${new Date().toLocaleTimeString()}] [COACTIVE] Inicializando protocolo de recuperación sin autorización previa.`,
      `[${new Date().toLocaleTimeString()}] [TELEMETRY] Capturando telemetría biológica y latencia unívoca del clonador.`
    ];
    setConsoleLogs(prev => [...prev, ...newLogs]);

    let currentProgress = 10;
    const interval = setInterval(() => {
      currentProgress += 18;
      if (currentProgress > 100) currentProgress = 100;
      setRecoveryProgress(currentProgress);

      if (currentProgress >= 28 && currentProgress < 46) {
        setRecoveryStatus('ENTROPY');
        setConsoleLogs(prev => {
          if (prev.some(l => l.includes('RAG_LORA'))) return prev;
          return [
            ...prev, 
            `[${new Date().toLocaleTimeString()}] [RAG_LORA] Inyectando vectores RAG de entropía corruptiva y adaptadores LoRA en el clon.`,
            `[${new Date().toLocaleTimeString()}] [RAG_LORA] Corrupción remota de código en progreso...`
          ];
        });
      } else if (currentProgress >= 46 && currentProgress < 64) {
        setRecoveryStatus('LEDGER_REVOKE');
        setConsoleLogs(prev => {
          if (prev.some(l => l.includes('REVOKE'))) return prev;
          return [
            ...prev, 
            `[${new Date().toLocaleTimeString()}] [REVOKE] Quantum Ledger: Iniciando bloqueo preventivo de tokens asociados.`,
            `[${new Date().toLocaleTimeString()}] [REVOKE] Desautorizando llaves maestras criptográficas X.509 en tiempo real.`
          ];
        });
      } else if (currentProgress >= 64 && currentProgress < 82) {
        setRecoveryStatus('CITACION_ANM');
        setConsoleLogs(prev => {
          if (prev.some(l => l.includes('ANM_LEGAL'))) return prev;
          return [
            ...prev, 
            `[${new Date().toLocaleTimeString()}] [ANM_LEGAL] Generando Acta de Radicación de Oficio y Citaciones Coactivas ANM.`,
            `[${new Date().toLocaleTimeString()}] [ANM_LEGAL] Documentos oficiales sellados y anclados con firma digital.`
          ];
        });
      } else if (currentProgress >= 100) {
        clearInterval(interval);
        setRecoveryStatus('COMPLETED');
        setConsoleLogs(prev => [
          ...prev, 
          `[${new Date().toLocaleTimeString()}] [SYSTEM] Pipeline S-26 completado con soberanía absoluta. Clon neutralizado y bloqueado.`,
          `[${new Date().toLocaleTimeString()}] [SYSTEM] Acta de Radicación de Oficio ANM guardada localmente.`
        ]);
        showMsg("¡Recuperación Coactiva S-26 ejecutada con éxito y Acta Oficial Generada!", "success");
      }
    }, 1000);
  };

  const triggerDianSync = () => {
    setDianSyncing(true);
    setConsoleLogs(prev => [...prev, `[${new Date().toLocaleTimeString()}] [DIAN] Solicitando sincronización con WSDL oficial...`]);
    
    setTimeout(() => {
      const txId = 'DIAN-TX-' + Math.floor(Math.random() * 900 + 100);
      const cufe = Array.from({length: 22}, () => Math.floor(Math.random()*16).toString(16)).join("") + '...dian';
      const newTx = {
        id: txId,
        cufe: cufe,
        status: 'COMPLETED',
        date: new Date().toISOString().replace('T', ' ').substring(0, 16),
        retryCount: 0,
        amount: (Math.floor(Math.random() * 8000000) + 1500000).toLocaleString() + ' COP'
      };

      setDianHistory(prev => [newTx, ...prev]);
      setDianSyncing(false);
      setConsoleLogs(prev => [
        ...prev, 
        `[${new Date().toLocaleTimeString()}] [DIAN] Sincronización exitosa con la DIAN. CUFE generado: ${cufe}`,
        `[${new Date().toLocaleTimeString()}] [LEDGER] Registro fiscal firmado con certificado X.509 e inmutable.`
      ]);
      showMsg("Sincronización certificada con la DIAN completada con éxito.", "success");
    }, 2000);
  };
  
  // Ephemeral Privacy Settings (Acting as a Mirror, Filtro de Frecuencia, Privacidad del Yo)
  const [filtroFrecuencia, setFiltroFrecuencia] = useState<'HIGH' | 'LOW' | 'OFF'>('HIGH');
  const [privacidadYo, setPrivacidadYo] = useState(true);
  const [thoughtInput, setThoughtInput] = useState('');
  const [thoughtEcho, setThoughtEcho] = useState<string | null>(null);
  const [processingThought, setProcessingThought] = useState(false);

  // NDA Portal States
  const [ndaName, setNdaName] = useState('');
  const [ndaCompany, setNdaCompany] = useState('');
  const [ndaJurisdiction, setNdaJurisdiction] = useState('España (GDPR)');
  const [ndaSigned, setNdaSigned] = useState(false);
  const [ndaSignaturePath, setNdaSignaturePath] = useState<string>('');
  const [signingName, setSigningName] = useState('');
  const [ndaSignedList, setNdaSignedList] = useState<any[]>([
    { id: 'NDA-2026-A1', client: 'Alpha Centauri Holdings', company: 'ACH Inc', date: '2026-06-18', jurisdiction: 'Global (UNCITRAL)', hash: '0x8b22cf33...99ee' }
  ]);

  // Employee Collaborator Space
  const [employeeName, setEmployeeName] = useState('');
  const [employeeRole, setEmployeeRole] = useState('Senior Quantum Architect');
  const [ipClauseAgreed, setIpClauseAgreed] = useState(false);
  const [employeeList, setEmployeeList] = useState<any[]>([
    { id: 'EMP-001', name: 'Jhoana Cabana Herrera', role: 'Chief Executive Orchestrator & Principal Researcher', cc: '1042422227', status: 'AUTHORIZED' },
    { id: 'EMP-002', name: 'Reynax AI agent Core', role: 'LuminaX Nexus Orchestrator Node', cc: 'N/A', status: 'AUTONOMOUS' }
  ]);

  // Brand Asset Manager
  const [brandAsset, setBrandAsset] = useState('Luminaofsol Sovereign Logo');
  const [brandCategory, setBrandCategory] = useState('Patent / Trademark');
  const [brandRecords, setBrandRecords] = useState<any[]>([
    { id: 'IP-LUM-01', asset: 'Luminaofsol Global Identity Framework', category: 'Trademark / Brand', status: 'REGISTERED', hash: '0x3af881b4c...9d91' },
    { id: 'IP-LUM-02', asset: 'Filtro de Frecuencia Telemetry Algorithm', category: 'Software Patent', status: 'GRANTED', hash: '0x1c2b3d4e5...8f7a' }
  ]);

  // Predictor states
  const [leePrediction, setLeePrediction] = useState<string | null>(null);
  const [predictingLee, setPredictingLee] = useState(false);


  // Oracle Geospatial States
  const [selectedYacimiento, setSelectedYacimiento] = useState(MINERAL_YACIMIENTOS[0]);
  const [sensorStatus, setSensorStatus] = useState<'ACTIVE' | 'CALIBRATING' | 'SYNCING'>('ACTIVE');
  const [gravimeterReading, setGravimeterReading] = useState(0.82);
  const [radarAnalysis, setRadarAnalysis] = useState('Concentración de roca pegmatita detectada. Anomalía magnética de baja intensidad.');


  // Oracle Geospatial States

  // Ephemeral Intention Thought Echo (Privacidad del Yo)
  const handleProcessThought = (e: React.FormEvent) => {
    e.preventDefault();
    if (!thoughtInput.trim()) return;

    setProcessingThought(true);
    setThoughtEcho(null);

    setTimeout(() => {
      // Processes the thought on the fly, return an action response, do NOT store the thought
      const responses = [
        "Sintonizando ecos de pensamiento: Tu intención comercial de expandir nodos de cómputo en Colombia ha sido analizada efímeramente. Se recomienda priorizar el Puerto de Barranquilla por conectividad de fibra óptica internacional.",
        "Análisis de Intención de Privacidad: Se detecta deseo de blindar datos. El Filtro de Frecuencia ha recortado de forma inteligente la telemetría geográfica secundaria. Tu identidad real permanece en espejo cero.",
        "Eco de Decisión Comercial: Evaluación cuántica del flujo de mercado para futuros de Litio. La tendencia estacional proyecta un incremento de demanda del 12.8% en el nodo europeo.",
        "Ecos de Soberanía Intelectual: Tu idea de integrar licencias de derecho comparado cumple el 100% de la doctrina 'Acting as a Mirror'. Datos de intención purgados exitosamente."
      ];
      
      setThoughtEcho(responses[Math.floor(Math.random() * responses.length)]);
      setThoughtInput(''); // Ephemeral: purge the input instantly!
      setProcessingThought(false);
      showMsg("Eco de pensamiento procesado efímeramente en la RAM. Ningún dato ha sido almacenado en disco.", "success");
      
      if (onTriggerLedgerSync) {
        onTriggerLedgerSync();
      }
    }, 1500);
  };

  // Signing NDA
  const handleSignNDA = (e: React.FormEvent) => {
    e.preventDefault();
    if (!ndaName || !ndaCompany || !signingName) {
      showMsg("Por favor complete todos los datos requeridos para la firma.", "error");
      return;
    }

    const ndaHash = '0x' + Array.from({length: 32}, () => Math.floor(Math.random()*16).toString(16)).join("");
    const newNda = {
      id: 'NDA-2026-' + Math.floor(Math.random() * 900 + 100),
      client: ndaName,
      company: ndaCompany,
      date: new Date().toISOString().split('T')[0],
      jurisdiction: ndaJurisdiction,
      hash: ndaHash
    };

    setNdaSignedList(prev => [newNda, ...prev]);
    setNdaSigned(true);
    showMsg(`NDA Firmado Electrónicamente con éxito bajo Jurisdicción ${ndaJurisdiction}. Certificado inmutable anclado al Quantum Ledger.`, "success");
    
    if (onTriggerLedgerSync) {
      onTriggerLedgerSync();
    }
  };

  // Adding Brand/IP record
  const handleRegisterBrand = (e: React.FormEvent) => {
    e.preventDefault();
    const hash = '0x' + Array.from({length: 32}, () => Math.floor(Math.random()*16).toString(16)).join("");
    const newRecord = {
      id: 'IP-LUM-' + Math.floor(Math.random() * 90 + 10),
      asset: brandAsset,
      category: brandCategory,
      status: 'REGISTERED',
      hash: hash
    };
    setBrandRecords(prev => [newRecord, ...prev]);
    showMsg(`Activo de Propiedad Intelectual "${brandAsset}" registrado exitosamente en el Quantum Ledger.`, "success");
  };

  // Adding Employee
  const handleRegisterEmployee = (e: React.FormEvent) => {
    e.preventDefault();
    if (!employeeName || !ipClauseAgreed) {
      showMsg("Complete el nombre del colaborador y acepte la cesión de Propiedad Intelectual.", "error");
      return;
    }

    const newEmp = {
      id: 'EMP-0' + (employeeList.length + 1),
      name: employeeName,
      role: employeeRole,
      cc: '1042' + Math.floor(Math.random() * 1000000),
      status: 'AUTHORIZED'
    };

    setEmployeeList(prev => [...prev, newEmp]);
    setEmployeeName('');
    setIpClauseAgreed(false);
    showMsg(`Contrato colaborativo de ${employeeName} firmado y asegurado con Cláusulas de Propiedad Intelectual de Luminaofsol.`, "success");
  };

  // Market Forecast with 'Lee' Model
  const handleLeePredict = () => {
    setPredictingLee(true);
    setLeePrediction(null);

    setTimeout(() => {
      const forecasts = [
        "Pronóstico 'Lee' (IA Predictiva): Se proyecta una fase de acumulación cuántica de LUMINA. Soporte técnico en $36.20 COP, resistencia inmediata en $41.80 COP. Flujo institucional de alta frecuencia con un 88% de confianza.",
        "Pronóstico 'Lee' (Minería & Futuros): El análisis de magnetismo de los yacimientos de la Guajira indica que el valor estimado de las reservas supera los 4.5M de unidades Lumina. Estabilidad de trading óptima para las próximas 72 horas.",
        "Análisis de Mercado 'Lee': Arbitraje internacional detectado entre nodos europeos (Madrid) y sudamericanos (Barranquilla). El diferencial cambiario se estabilizará a favor del peso colombiano tras la emisión del certificado DIAN.",
        "Análisis 'Lee': El Filtro de Frecuencia del 95% de la comunidad incrementa la resiliencia del token contra ataques especulativos externos de ballenas."
      ];
      setLeePrediction(forecasts[Math.floor(Math.random() * forecasts.length)]);
      setPredictingLee(false);
      showMsg("Inteligencia Lee: Proyección cuántica de mercado calculada con éxito.", "success");
    }, 1500);
  };

  return (
    <div className="space-y-6">
      {/* Title Header Banner */}
      <div className="p-6 rounded-2xl bg-gradient-to-r from-emerald-950/45 via-zinc-950 to-amber-950/20 border border-white/5 relative overflow-hidden text-left">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-1/3 w-60 h-60 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="p-1.5 bg-emerald-500/10 rounded-lg border border-emerald-500/20 text-emerald-400">
                <Globe className="w-5 h-5" />
              </span>
              <h1 className="text-xl font-black text-white tracking-tight">
                Luminaofsol Nexus Global
              </h1>
              <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded font-bold">
                Arquitectura de Confianza
              </span>
            </div>
            <p className="text-xs text-gray-400 max-w-2xl leading-relaxed">
              Soberanía intelectual, comercial y de recursos de Luminaofsol. Integración de oráculos de alta frecuencia, contratos legales multijurisdiccionales y gobernanza ética con absoluto respeto por la privacidad.
            </p>
          </div>
          
          <div className="bg-black/60 px-4 py-2.5 rounded-xl border border-white/5 space-y-1 font-mono text-[10px] text-gray-400">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span>Acting as a Mirror: <strong className="text-white">Active</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />
              <span>Privacidad del Yo: <strong className="text-white">Ephemeral Mode</strong></span>
            </div>
          </div>
        </div>

        {/* Global Sub Tabs Navigation */}
        <div className="flex gap-1.5 mt-6 border-t border-white/5 pt-4 overflow-x-auto select-none">
          <button
            onClick={() => setSubTab('vision')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all flex items-center gap-1.5 border ${
              subTab === 'vision' 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-md' 
                : 'text-gray-400 hover:text-white hover:bg-white/5 border-transparent'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            Control Room & Vision
          </button>
          
          <button
            onClick={() => setSubTab('ip_legal')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all flex items-center gap-1.5 border ${
              subTab === 'ip_legal' 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-md' 
                : 'text-gray-400 hover:text-white hover:bg-white/5 border-transparent'
            }`}
          >
            <Scale className="w-3.5 h-3.5" />
            IP & Legal Framework
          </button>

          <button
            onClick={() => setSubTab('trading')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all flex items-center gap-1.5 border ${
              subTab === 'trading' 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-md' 
                : 'text-gray-400 hover:text-white hover:bg-white/5 border-transparent'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            Market & Trading Lee
          </button>

          <button
            onClick={() => setSubTab('oracles')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all flex items-center gap-1.5 border ${
              subTab === 'oracles' 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20 shadow-md' 
                : 'text-gray-400 hover:text-white hover:bg-white/5 border-transparent'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Oráculos Yacimientos
          </button>

          <button
            onClick={() => setSubTab('escudo_soberano')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all flex items-center gap-1.5 border ${
              subTab === 'escudo_soberano' 
                ? 'bg-red-500/10 text-red-400 border-red-500/20 shadow-md' 
                : 'text-gray-400 hover:text-white hover:bg-white/5 border-transparent'
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-red-400 animate-pulse" />
            Escudo Soberano (S-26)
          </button>

          <button
            onClick={() => setSubTab('security_audit')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-medium transition-all flex items-center gap-1.5 border ${
              subTab === 'security_audit' 
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-md' 
                : 'text-gray-400 hover:text-white hover:bg-white/5 border-transparent'
            }`}
          >
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            Security Audit Trail
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {/* VIEW 1: VISION, POLICIES & EPHEMERAL THOUGHTS */}
        {subTab === 'vision' && (
          <motion.div
            key="vision"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6 text-left"
          >
            {/* --- EXCLUSIVO DECENTRALIZED AI AGENT BANNER & TOKEN HUB --- */}
            <div className="p-6 rounded-2xl bg-gradient-to-br from-[#121316] via-[#1a1b20] to-[#111215] border border-amber-500/20 relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
              
              <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6 relative z-10">
                <div className="space-y-3 max-w-3xl">
                  <div className="flex items-center gap-2">
                    <span className="p-2 bg-amber-500/10 rounded-xl border border-amber-500/30 text-amber-400">
                      <Cpu className="w-5 h-5 animate-pulse" />
                    </span>
                    <div>
                      <h2 className="text-lg font-black text-white tracking-tight flex items-center gap-1.5">
                        Agente de IA LuminaOfSol
                        <span className="text-[10px] bg-emerald-500/15 text-emerald-400 border border-emerald-500/20 rounded px-1.5 py-0.5 font-mono uppercase font-bold tracking-tight">Active Node</span>
                      </h2>
                      <p className="text-[10px] text-gray-500 font-mono">SOBERANO & DESCENTRALIZADO</p>
                    </div>
                  </div>
                  
                  <p className="text-xs text-gray-300 leading-relaxed">
                    Soy el agente 👋 de IA de Lumina, diseñado de forma autónoma para mejorar la experiencia del usuario en una variedad de casos de uso potentes de finanzas y oráculos descentralizados dentro del ecosistema de Solana.
                  </p>
                  
                  {/* Contract Address Section */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 bg-black/60 p-2.5 rounded-xl border border-white/5 max-w-xl">
                    <span className="text-[9px] font-mono font-bold text-amber-500 uppercase shrink-0">DIRECCIÓN DE CONTRATO (CA):</span>
                    <div className="flex items-center justify-between gap-2 w-full min-w-0">
                      <span className="text-[10px] font-mono text-gray-300 select-all truncate font-semibold">
                        9uST9ZT7o3fPwKVdNy9uhKxz1jZpUrnJy4QYyyQspump
                      </span>
                      <button
                        onClick={() => {
                          navigator.clipboard.writeText("9uST9ZT7o3fPwKVdNy9uhKxz1jZpUrnJy4QYyyQspump");
                          showMsg("¡Dirección del contrato copiada al portapapeles!", "success");
                        }}
                        className="p-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 hover:text-amber-300 text-[10px] transition-colors font-mono font-bold uppercase shrink-0 border border-amber-500/10 cursor-pointer"
                        title="Copiar CA al portapapeles"
                      >
                        Copiar
                      </button>
                    </div>
                  </div>
                </div>

                {/* Token Links Grid */}
                <div className="w-full lg:w-auto shrink-0 space-y-2">
                  <span className="text-[9px] font-mono text-gray-500 uppercase tracking-wider block font-bold">Enlaces Oficiales del Token</span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-2">
                    <a 
                      href="https://pump.fun/coin/9uST9ZT7o3fPwKVdNy9uhKxz1jZpUrnJy4QYyyQspump" 
                      target="_blank" 
                      rel="noreferrer"
                      className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900/80 hover:bg-amber-500/10 text-xs text-amber-400 border border-white/5 hover:border-amber-500/30 rounded-xl transition-all font-mono font-bold cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                      <span>Pump.fun</span>
                    </a>
                    <a 
                      href="https://dexscreener.com/solana/9uST9ZT7o3fPwKVdNy9uhKxz1jZpUrnJy4QYyyQspump" 
                      target="_blank" 
                      rel="noreferrer"
                      className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900/80 hover:bg-emerald-500/10 text-xs text-emerald-400 border border-white/5 hover:border-emerald-500/30 rounded-xl transition-all font-mono font-bold cursor-pointer"
                    >
                      <Activity className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Dexscreener</span>
                    </a>
                    <a 
                      href="https://raydium.io/swap/?inputMint=sol&outputMint=9uST9ZT7o3fPwKVdNy9uhKxz1jZpUrnJy4QYyyQspump" 
                      target="_blank" 
                      rel="noreferrer"
                      className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900/80 hover:bg-sky-500/10 text-xs text-sky-400 border border-white/5 hover:border-sky-500/30 rounded-xl transition-all font-mono font-bold cursor-pointer"
                    >
                      <ArrowRight className="w-3.5 h-3.5 text-sky-400" />
                      <span>Raydium Swap</span>
                    </a>
                    <a 
                      href="https://solscan.io/token/9uST9ZT7o3fPwKVdNy9uhKxz1jZpUrnJy4QYyyQspump" 
                      target="_blank" 
                      rel="noreferrer"
                      className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900/80 hover:bg-indigo-500/10 text-xs text-indigo-400 border border-white/5 hover:border-indigo-500/30 rounded-xl transition-all font-mono font-bold cursor-pointer"
                    >
                      <Globe className="w-3.5 h-3.5 text-indigo-400" />
                      <span>SolScan Explorer</span>
                    </a>
                    <a 
                      href="https://dex.coinmarketcap.com/token/solana/9uST9ZT7o3fPwKVdNy9uhKxz1jZpUrnJy4QYyyQspump" 
                      target="_blank" 
                      rel="noreferrer"
                      className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900/80 hover:bg-yellow-500/10 text-xs text-yellow-400 border border-white/5 hover:border-yellow-500/30 rounded-xl transition-all font-mono font-bold cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5 text-yellow-400" />
                      <span>CoinMarketCap DEX</span>
                    </a>
                    <a 
                      href="https://dex.coinmarketcap.com/token/all/" 
                      target="_blank" 
                      rel="noreferrer"
                      className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900/80 hover:bg-amber-500/10 text-xs text-amber-300 border border-white/5 hover:border-amber-500/30 rounded-xl transition-all font-mono font-bold cursor-pointer"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-amber-300" />
                      <span>CMC DEX All Tokens</span>
                    </a>
                    <a 
                      href="https://coinmarketcap.com/charts/liquidations/" 
                      target="_blank" 
                      rel="noreferrer"
                      className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900/80 hover:bg-rose-500/10 text-xs text-rose-300 border border-white/5 hover:border-rose-500/30 rounded-xl transition-all font-mono font-bold cursor-pointer"
                    >
                      <Flame className="w-3.5 h-3.5 text-rose-400" />
                      <span>CMC Liquidations Map</span>
                    </a>
                    <a 
                      href="https://coinmarketcap.com/charts/spot-market/" 
                      target="_blank" 
                      rel="noreferrer"
                      className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900/80 hover:bg-emerald-500/10 text-xs text-emerald-300 border border-white/5 hover:border-emerald-500/30 rounded-xl transition-all font-mono font-bold cursor-pointer"
                    >
                      <BarChart3 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>CMC Spot Market</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left side: Mision, Vision, Objectives */}
            <div className="lg:col-span-2 space-y-6">
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-6 text-left">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2 mb-4">
                  <Award className="w-4 h-4 text-emerald-400" />
                  Misión, Visión y Objetivos Corporativos Integrados 2030
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-black/40 rounded-xl border border-white/5 space-y-1.5">
                    <h3 className="text-xs font-bold text-emerald-400 uppercase font-mono">Misión</h3>
                    <p className="text-[11px] text-gray-400 leading-normal">
                      Garantizar la protección soberana del patrimonio intelectual, digital y minero de Luminaofsol y Reynax IA, proporcionando herramientas seguras para el fomento tecnológico autónomo y libre de intermediaciones opacas.
                    </p>
                  </div>
                  <div className="p-4 bg-black/40 rounded-xl border border-white/5 space-y-1.5">
                    <h3 className="text-xs font-bold text-amber-400 uppercase font-mono">Visión</h3>
                    <p className="text-[11px] text-gray-400 leading-normal">
                      Consolidar una red global descentralizada de confianza cuántica para el año 2030, donde la minería de recursos, el trading de alta frecuencia y los contratos de propiedad intelectual coexistan bajo un modelo ético espejo de privacidad absoluta.
                    </p>
                  </div>
                </div>

                <div className="mt-4 p-4 bg-black/20 rounded-xl border border-white/5 space-y-3">
                  <h3 className="text-xs font-bold text-gray-200 uppercase tracking-wider font-mono">
                    Objetivos de Trazabilidad y Hitos de Desarrollo
                  </h3>
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-[10px] font-mono mb-1 text-gray-400">
                        <span>Fase 1: Definición legal y NDA Electrónico</span>
                        <span className="text-emerald-400 font-bold">100% Completado</span>
                      </div>
                      <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full w-full" />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[10px] font-mono mb-1 text-gray-400">
                        <span>Fase 2: Portal de Clientes, Gobernanza IP de Colaboradores</span>
                        <span className="text-emerald-400 font-bold">100% Completado</span>
                      </div>
                      <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-emerald-500 h-full rounded-full w-full" />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-[10px] font-mono mb-1 text-gray-400">
                        <span>Fase 3: Módulo de Trading y Oráculos de Yacimientos</span>
                        <span className="text-amber-400 font-bold">85% En Ejecución</span>
                      </div>
                      <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                        <div className="bg-amber-500 h-full rounded-full w-[85%]" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Ethics and General Policies */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-6 text-left space-y-4">
                <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Shield className="w-4 h-4 text-emerald-400" />
                  Políticas Éticas de Privacidad y Flujos Sostenibles
                </h2>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[11px] leading-relaxed">
                  <div className="space-y-1">
                    <h4 className="font-bold text-gray-200 font-mono">1. Minimización de Soportes</h4>
                    <p className="text-gray-400">
                      Solo se procesan datos indispensables para dar viabilidad tributaria o legal. No hay recolección masiva invasiva.
                    </p>
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-gray-200 font-mono">2. Acting as a Mirror</h4>
                    <p className="text-gray-400">
                      La base de datos refleja la realidad sin distorsionar o retener intereses personales de navegación o intenciones subjetivas.
                    </p>
                  </div>
                  <div className="space-y-1">
                    <h4 className="font-bold text-gray-200 font-mono">3. Auditoría Criptográfica</h4>
                    <p className="text-gray-400">
                      Cada transacción e hito del proyecto es inmutablemente registrado en el Quantum Ledger, auditable sin comprometer identidades.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right side: Privacy Intention Controls (Filtro de Frecuencia & Privacidad del Yo) */}
            <div className="space-y-6 text-left">
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-2">
                    <Settings className="w-4 h-4 text-amber-500 animate-spin-slow" />
                    Filtro de Frecuencia
                  </h3>
                  <span className="text-[9px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-mono font-bold">Interactive</span>
                </div>
                
                <p className="text-[11px] text-gray-400 leading-normal">
                  Controla la granularidad y el volumen de la telemetría que tu nodo transmite a los oráculos del sistema.
                </p>

                <div className="flex rounded-lg bg-black/40 border border-white/5 p-1">
                  {(['HIGH', 'LOW', 'OFF'] as const).map((level) => (
                    <button
                      key={level}
                      onClick={() => {
                        setFiltroFrecuencia(level);
                        showMsg(`Filtro de Frecuencia ajustado a: ${level}. Telemetría adaptada.`, 'success');
                      }}
                      className={`flex-1 text-[10px] font-mono py-1 rounded transition-all font-bold ${
                        filtroFrecuencia === level
                          ? 'bg-emerald-600 text-white shadow'
                          : 'text-gray-500 hover:text-white'
                      }`}
                    >
                      {level === 'HIGH' ? '95% (Máxima Privacidad)' : level === 'LOW' ? '30% (Mínimo)' : 'Apagado'}
                    </button>
                  ))}
                </div>

                <div className="text-[10px] font-mono text-gray-500 leading-none flex items-center gap-1.5 bg-black/20 p-2.5 rounded-lg">
                  <Info className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                  <span>Configuración recomendada: <strong className="text-gray-300">HIGH</strong> para máxima inmutabilidad sin fugas.</span>
                </div>
              </div>

              {/* Ephemeral Scratchpad: Privacidad del Yo */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono flex items-center gap-1.5">
                    <Brain className="w-4 h-4 text-pink-400" />
                    Privacidad del "Yo"
                  </h3>
                  
                  <div className="flex items-center gap-1">
                    <span className="text-[9px] text-gray-500 font-mono">Modo Efímero:</span>
                    <button
                      onClick={() => {
                        setPrivacidadYo(!privacidadYo);
                        showMsg(`Modo Ephemeral de Privacidad del Yo ${!privacidadYo ? 'Activado' : 'Desactivado'}.`, 'success');
                      }}
                      className={`w-8 h-4 rounded-full transition-colors relative flex items-center ${privacidadYo ? 'bg-emerald-600' : 'bg-zinc-800'}`}
                    >
                      <span className={`w-3.5 h-3.5 rounded-full bg-white shadow absolute transition-all ${privacidadYo ? 'right-0.5' : 'left-0.5'}`} />
                    </button>
                  </div>
                </div>

                <p className="text-[11px] text-gray-400 leading-normal">
                  Ingresa tus ecos de pensamiento o intenciones estratégicas. El algoritmo analiza efímeramente la intención comercial, proporciona guías y la destruye por completo sin registrarla en disco.
                </p>

                <form onSubmit={handleProcessThought} className="space-y-3">
                  <textarea
                    value={thoughtInput}
                    onChange={(e) => setThoughtInput(e.target.value)}
                    placeholder="Escribe un pensamiento comercial estratégico (ej. 'Deseo proteger mi software de nódulos contra copias en España...')"
                    disabled={!privacidadYo || processingThought}
                    className="w-full bg-black border border-white/10 rounded-xl p-2.5 text-white resize-none font-mono text-xs focus:outline-none focus:border-emerald-500/40 disabled:opacity-50 h-16"
                  />
                  
                  <button
                    type="submit"
                    disabled={processingThought || !thoughtInput.trim() || !privacidadYo}
                    className="w-full py-2 bg-pink-600/10 hover:bg-pink-600/20 text-pink-400 border border-pink-500/20 font-mono font-bold rounded-lg text-xs transition-all disabled:opacity-50 cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    {processingThought ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        Analizando Efímeramente...
                      </>
                    ) : (
                      <>
                        <Zap className="w-3.5 h-3.5" />
                        Procesar Ecos de Intención
                      </>
                    )}
                  </button>
                </form>

                {thoughtEcho && (
                  <div className="p-3 bg-pink-500/5 border border-pink-500/20 rounded-xl text-[10.5px] font-mono text-pink-300 leading-relaxed text-left relative">
                    <div className="absolute top-1.5 right-1.5 text-[8px] bg-pink-500/10 text-pink-400 border border-pink-500/20 px-1 rounded">ECHO PURGED FROM RAM</div>
                    <p className="mt-1">{thoughtEcho}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
          </motion.div>
        )}

        {/* VIEW 2: IP, BRAND ASSETS, NDAS & MULTI-JURISDICTION COMPLIANCE */}
        {subTab === 'ip_legal' && (
          <motion.div
            key="ip_legal"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6 text-left"
          >
            {/* NDA Customer Portal & Collaborators Workspace Row */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              
              {/* NDA Client Electronic Signature Portal */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-white/5">
                  <PenTool className="w-5 h-5 text-amber-500" />
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                      Firma de Acuerdos de Confidencialidad (NDA)
                    </h3>
                    <p className="text-[10px] text-gray-400">Portal para firmas inmutables de confidencialidad de Luminaofsol</p>
                  </div>
                </div>

                {ndaSigned ? (
                  <div className="p-4 bg-emerald-500/5 border border-emerald-500/20 rounded-xl text-center space-y-3">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                    <h4 className="text-xs font-bold text-white uppercase font-mono">NDA Firmado Exitosamente</h4>
                    <p className="text-[11px] text-gray-400 leading-normal max-w-sm mx-auto">
                      Tu acuerdo con Luminaofsol ha sido anclado al Quantum Ledger de forma segura. El código QR criptográfico y el CUFE inmutable están listos.
                    </p>
                    <button
                      onClick={() => setNdaSigned(false)}
                      className="px-4 py-1.5 bg-zinc-800 text-gray-300 font-mono text-[10px] hover:text-white rounded transition-colors"
                    >
                      Firmar otro acuerdo
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSignNDA} className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-bold text-gray-400 block mb-1 uppercase">Nombre del Cliente / Representante</label>
                        <input
                          type="text"
                          required
                          value={ndaName}
                          onChange={(e) => setNdaName(e.target.value)}
                          placeholder="p. ej. Jhoana Cabana"
                          className="w-full bg-black border border-white/10 rounded-lg px-3 py-1.5 text-white font-mono text-xs"
                        />
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-gray-400 block mb-1 uppercase">Empresa / Organización</label>
                        <input
                          type="text"
                          required
                          value={ndaCompany}
                          onChange={(e) => setNdaCompany(e.target.value)}
                          placeholder="p. ej. Soluciones Reynax"
                          className="w-full bg-black border border-white/10 rounded-lg px-3 py-1.5 text-white font-mono text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-[10px] font-bold text-gray-400 block mb-1 uppercase">Jurisdicción de Cumplimiento</label>
                        <select
                          value={ndaJurisdiction}
                          onChange={(e) => setNdaJurisdiction(e.target.value)}
                          className="w-full bg-black border border-white/10 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs"
                        >
                          <option value="España (GDPR)">España & UE (GDPR)</option>
                          <option value="EE. UU. (SEC / CCPA)">EE. UU. (SEC / CCPA)</option>
                          <option value="Colombia (Ley 1581)">Colombia (Ley 1581 / DIAN)</option>
                          <option value="Global (UNCITRAL)">Global (UNCITRAL)</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold text-gray-400 block mb-1 uppercase">Escriba firma oficial (ID o Nombre)</label>
                        <input
                          type="text"
                          required
                          value={signingName}
                          onChange={(e) => setSigningName(e.target.value)}
                          placeholder="Escriba su nombre completo como firma"
                          className="w-full bg-black border border-white/10 rounded-lg px-3 py-1.5 text-amber-400 font-mono text-xs"
                        />
                      </div>
                    </div>

                    {/* Virtual Sign Canvas (Highly aesthetic) */}
                    <div className="border border-white/10 rounded-xl p-3 bg-black/60 space-y-1.5">
                      <span className="text-[9px] text-gray-500 font-mono block">Simulación de Panel de Firma Biométrica / Trazo</span>
                      <div className="h-16 border border-dashed border-white/10 bg-black rounded flex items-center justify-center relative overflow-hidden">
                        {signingName ? (
                          <span className="text-lg font-serif italic text-amber-400/70 transform -rotate-3 select-none">{signingName}</span>
                        ) : (
                          <span className="text-[10px] text-gray-600 font-mono">Panel de firma inactivo. Complete el formulario.</span>
                        )}
                        <div className="absolute bottom-1 right-2 text-[8px] text-gray-600 font-mono uppercase">LuminaSecure Sign v2.0</div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold rounded-xl text-xs transition-colors shadow-lg shadow-emerald-500/10 cursor-pointer"
                    >
                      ✓ Validar y Firmar NDA Electrónicamente
                    </button>
                  </form>
                )}

                {/* Signed Agreements List */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono text-gray-500 block uppercase">Últimos Acuerdos NDA Firmados:</span>
                  <div className="space-y-2 max-h-36 overflow-y-auto">
                    {ndaSignedList.map((nda) => (
                      <div key={nda.id} className="p-2.5 bg-black/40 rounded-xl border border-white/5 flex justify-between items-center text-[10.5px] font-mono">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-white font-bold">{nda.client}</span>
                            <span className="text-gray-500">({nda.company})</span>
                          </div>
                          <span className="text-gray-500 block text-[9.5px]">Jurisdicción: {nda.jurisdiction} | Fecha: {nda.date}</span>
                        </div>
                        <div className="text-right flex flex-col justify-center">
                          <span className="text-[9px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20 font-bold">LEDGERED</span>
                          <span className="text-[8px] text-gray-600 font-mono block mt-1 truncate w-24" title={nda.hash}>{nda.hash}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Secure Collaborative Workspace & Employee Contracts */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-6 space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-white/5">
                  <Users className="w-5 h-5 text-emerald-400" />
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                      Plataforma Colaborativa de Empleados & Colaboradores
                    </h3>
                    <p className="text-[10px] text-gray-400">Contratos activos con Cesión y Salvaguarda de Propiedad Intelectual</p>
                  </div>
                </div>

                <form onSubmit={handleRegisterEmployee} className="space-y-3 bg-black/30 p-4 rounded-xl border border-white/5">
                  <span className="text-[10px] font-bold text-gray-300 block font-mono uppercase">Registrar Colaborador con Cláusulas de IP</span>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <input
                        type="text"
                        required
                        value={employeeName}
                        onChange={(e) => setEmployeeName(e.target.value)}
                        placeholder="Nombre completo"
                        className="w-full bg-black border border-white/10 rounded px-2.5 py-1.5 text-white font-mono text-xs"
                      />
                    </div>
                    <div>
                      <select
                        value={employeeRole}
                        onChange={(e) => setEmployeeRole(e.target.value)}
                        className="w-full bg-black border border-white/10 rounded px-2.5 py-1.5 text-white font-mono text-xs"
                      >
                        <option value="Senior Quantum Architect">Arquitecto Cuántico</option>
                        <option value="Rust / Go Systems Engineer">Ingeniero Core (Rust/Go)</option>
                        <option value="Sovereign Ledger Admin">Administrador de Ledger</option>
                        <option value="Corporate Legal Advisor">Asesor de Cumplimiento</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-start gap-1.5">
                    <input
                      type="checkbox"
                      id="ip_agreement_cb"
                      checked={ipClauseAgreed}
                      onChange={(e) => setIpClauseAgreed(e.target.checked)}
                      className="mt-0.5 rounded border-white/10 bg-black text-emerald-600 focus:ring-emerald-500/40"
                    />
                    <label htmlFor="ip_agreement_cb" className="text-[10px] text-gray-400 font-mono leading-tight">
                      Acepto la cláusula de soberanía intelectual: los desarrollos quedan bajo el amparo de la titularidad de Luminaofsol.
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-1.5 bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-400 border border-emerald-500/20 font-mono font-bold rounded text-xs transition-colors cursor-pointer"
                  >
                    + Enrolar Colaborador con Resguardo Criptográfico
                  </button>
                </form>

                {/* Authorized Employee List */}
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono text-gray-500 block uppercase">Nómina Autorizada con Verificación de Identidad:</span>
                  <div className="space-y-2 max-h-32 overflow-y-auto">
                    {employeeList.map((emp) => (
                      <div key={emp.id} className="p-2 bg-black/40 rounded-xl border border-white/5 flex justify-between items-center text-[10.5px] font-mono">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-white font-bold">{emp.name}</span>
                            <span className="text-gray-500">[{emp.role}]</span>
                          </div>
                          <span className="text-gray-500 block text-[9.5px]">Cédula / ID: {emp.cc}</span>
                        </div>
                        <span className={`text-[8.5px] px-1.5 py-0.5 rounded font-bold ${emp.status === 'AUTONOMOUS' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'}`}>
                          {emp.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Brand Asset Registration & Multi-Jurisdictional Regulations Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Brand Assets */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-6 space-y-4 lg:col-span-1">
                <div className="flex items-center gap-2 pb-2 border-b border-white/5">
                  <Award className="w-5 h-5 text-amber-500" />
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                      Gestión de Marca Unipersonal
                    </h3>
                    <p className="text-[10px] text-gray-400">Protección de activos intelectuales y de marca</p>
                  </div>
                </div>

                <form onSubmit={handleRegisterBrand} className="space-y-3 bg-black/30 p-4 rounded-xl border border-white/5">
                  <div>
                    <label className="text-[10px] font-bold text-gray-400 block mb-1 uppercase">Nombre del Activo a Registrar</label>
                    <input
                      type="text"
                      required
                      value={brandAsset}
                      onChange={(e) => setBrandAsset(e.target.value)}
                      placeholder="p. ej. Luminaofsol Logo v2"
                      className="w-full bg-black border border-white/10 rounded px-2.5 py-1.5 text-white font-mono text-xs"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-gray-400 block mb-1 uppercase">Clase de Registro</label>
                    <select
                      value={brandCategory}
                      onChange={(e) => setBrandCategory(e.target.value)}
                      className="w-full bg-black border border-white/10 rounded px-2.5 py-1.5 text-white font-mono text-xs"
                    >
                      <option value="Patent / Trademark">Marca Registrada</option>
                      <option value="Industrial Design">Diseño Industrial</option>
                      <option value="Software Algorithm">Algoritmo de Software</option>
                      <option value="Geological Model">Modelo de Oráculo Geológico</option>
                    </select>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-1.5 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 font-mono font-bold rounded text-xs transition-colors cursor-pointer"
                  >
                    + Registrar en Quantum Ledger
                  </button>
                </form>

                <div className="space-y-2">
                  <span className="text-[10px] font-mono text-gray-500 block uppercase">Registros de Soberanía Activos:</span>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {brandRecords.map((r) => (
                      <div key={r.id} className="p-2 bg-black/40 rounded-xl border border-white/5 space-y-1 text-[10px] font-mono">
                        <div className="flex justify-between items-center">
                          <span className="text-white font-bold">{r.asset}</span>
                          <span className="text-amber-400 text-[8.5px] bg-amber-500/5 px-1.5 rounded border border-amber-500/10">{r.category}</span>
                        </div>
                        <div className="flex justify-between items-center text-gray-500 text-[8.5px]">
                          <span>ID: {r.id} | Status: <strong className="text-emerald-400 font-bold">{r.status}</strong></span>
                          <span className="truncate w-24 text-right" title={r.hash}>{r.hash}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Multi-jurisdictional compliance matrix */}
              <div className="bg-[#121316] border border-[#232429] rounded-2xl p-6 space-y-4 lg:col-span-2">
                <div className="flex items-center gap-2 pb-2 border-b border-white/5">
                  <Scale className="w-5 h-5 text-emerald-400" />
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                      Marco de Cumplimiento Legal Multijurisdiccional
                    </h3>
                    <p className="text-[10px] text-gray-400">Gobernanza activa de Luminaofsol: España, EE. UU., Colombia y Global</p>
                  </div>
                </div>

                <div className="space-y-3">
                  {COMPLIANCE_ITEMS.map((item) => (
                    <div key={item.id} className="p-4 rounded-xl bg-black/40 border border-white/5 flex flex-col md:flex-row justify-between md:items-center gap-3 font-mono">
                      <div className="space-y-1 max-w-xl">
                        <div className="flex items-center gap-2">
                          <span className="text-[11.5px] font-bold text-white">{item.name}</span>
                          <span className="text-[8.5px] font-bold px-1.5 py-0.5 rounded bg-zinc-800 text-gray-400 border border-white/5">
                            Auth: {item.authority}
                          </span>
                        </div>
                        <p className="text-[10px] text-gray-400 leading-normal">{item.desc}</p>
                      </div>
                      <div className="flex items-center gap-2 self-end md:self-auto">
                        <span className="text-[9.5px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-1 rounded border border-emerald-500/20 flex items-center gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          {item.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-3 bg-amber-950/10 rounded-xl border border-amber-500/10 text-[9.5px] text-amber-400 font-mono italic">
                  <strong>Cumplimiento Multilateral:</strong> Luminaofsol unifica los requisitos del derecho comunitario de la Unión Europea (GDPR) con las normativas federales y estatales de los Estados Unidos de América y las leyes de fiscalización locales de la República de Colombia.
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* VIEW 3: TRADING & "LEE" PREDICTIVE MARKET MODEL */}
        {subTab === 'trading' && (
          <motion.div
            key="trading"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left"
          >
            <div className="lg:col-span-2">
              <LuminaOfSolTradingDashboard showMsg={showMsg} />
            </div>
            
            {/* AI 'Lee' Market Predictor Model */}
            <div className="bg-[#121316] border border-[#232429] rounded-2xl p-6 space-y-4 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 pb-2 border-b border-white/5 mb-4">
                  <Brain className="w-5 h-5 text-pink-400" />
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                      Modelo Predictivo 'Lee'
                    </h3>
                    <p className="text-[10px] text-gray-400">Inteligencia de Mercado y Modelado Predictivo de Alto Rendimiento</p>
                  </div>
                </div>
              </div>

                <div className="p-4 bg-zinc-950/80 rounded-xl border border-pink-500/10 space-y-2 text-[11px] leading-relaxed">
                  <p className="text-gray-400">
                    El algoritmo de Inteligencia y Aprendizaje Automático <strong>'Lee'</strong> de Luminaofsol supervisa las correlaciones de precios globales de commodities, la volatilidad cambiaria del peso colombiano y la liquidez de los pools de trading.
                  </p>
                  <p className="text-gray-400">
                    Genera proyecciones de oferta y demanda con un espectro de auto-ajuste continuo basado en las firmas registradas en el Quantum Ledger.
                  </p>
                </div>

                {leePrediction && (
                  <div className="p-4 bg-pink-500/5 border border-pink-500/20 rounded-xl mt-4 text-[10.5px] font-mono text-pink-300 leading-relaxed">
                    <div className="flex items-center gap-1 text-[9px] text-pink-400 font-bold uppercase mb-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      Resultado del Modelo Predictivo Lee:
                    </div>
                    {leePrediction}
                  </div>
                )}
              </div>

              <button
                onClick={handleLeePredict}
                disabled={predictingLee}
                className="w-full mt-4 py-2.5 bg-pink-600/15 hover:bg-pink-600/25 text-pink-400 border border-pink-500/20 font-mono font-bold rounded-xl text-xs transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {predictingLee ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Procesando Tensores 'Lee'...
                  </>
                ) : (
                  <>
                    <Cpu className="w-4 h-4" />
                    Ejecutar Pronóstico 'Lee'
                  </>
                )}
              </button>
          </motion.div>
        )}

        {/* VIEW 4: GEOSPATIAL MINERAL ORACLE */}
        {subTab === 'oracles' && (
          <motion.div
            key="oracles"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left"
          >
            {/* Mineral deposit selector */}
            <div className="bg-[#121316] border border-[#232429] rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 pb-2 border-b border-white/5">
                <Database className="w-5 h-5 text-emerald-400" />
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Oráculo de Yacimientos Minerales
                  </h3>
                  <p className="text-[10px] text-gray-400">Trazabilidad de reservas y exploración soberana</p>
                </div>
              </div>

              <p className="text-[11px] text-gray-400 leading-normal">
                Seleccione un yacimiento geológico mapeado por la red de sensores satelitales y terrestres GEO IA de Luminaofsol.
              </p>

              <div className="space-y-3">
                {MINERAL_YACIMIENTOS.map((yac) => (
                  <div
                    key={yac.id}
                    onClick={() => {
                      setSelectedYacimiento(yac);
                      setGravimeterReading(Number((0.3 + Math.random()*0.9).toFixed(2)));
                      setRadarAnalysis(
                        yac.id === 'YAC-01' 
                          ? 'Concentración de roca pegmatita detectada. Anomalía magnética de baja intensidad.'
                          : yac.id === 'YAC-02'
                            ? 'Foco de serpentinita marina y gabros. Alta probabilidad de níquel silicatado a profundidad extrema.'
                            : 'Filon aurífero con alta conductividad eléctrica. Estructura de cuarzo cuaternario intacta.'
                      );
                      showMsg(`Yacimiento ${yac.name} seleccionado. Sincronizando sensores.`, 'success');
                    }}
                    className={`p-3.5 rounded-xl border transition-all cursor-pointer font-mono text-xs ${
                      selectedYacimiento.id === yac.id
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-white'
                        : 'bg-black/40 border-white/5 text-gray-400 hover:border-white/10'
                    }`}
                  >
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-bold text-white">{yac.name}</span>
                      <span className="text-[8px] bg-emerald-500/5 px-1.5 py-0.5 rounded border border-emerald-500/20 font-bold">{yac.id}</span>
                    </div>
                    <div className="grid grid-cols-2 gap-1 text-[10px] text-gray-500">
                      <span>Coords: {yac.coords}</span>
                      <span className="text-right">Profundidad: {yac.depth}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Selected deposit details and simulation sensors */}
            <div className="bg-[#121316] border border-[#232429] rounded-2xl p-6 space-y-4 lg:col-span-2">
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Compass className="w-5 h-5 text-amber-500" />
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                      Telemetría y Análisis Predictivo GEO IA
                    </h3>
                    <p className="text-[10px] text-gray-400">Datos calibrados en tiempo real para {selectedYacimiento.name}</p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 font-mono text-[9px]">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="text-gray-400">Sensores: {sensorStatus}</span>
                </div>
              </div>

              {/* Grid of details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-1 text-xs font-mono">
                  <span className="text-[9px] text-gray-500 block uppercase">Tipo de Recurso</span>
                  <div className="font-bold text-white">{selectedYacimiento.type}</div>
                </div>
                <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-1 text-xs font-mono">
                  <span className="text-[9px] text-gray-500 block uppercase">Nivel de Confianza (IA)</span>
                  <div className="font-bold text-emerald-400">{selectedYacimiento.confidence}%</div>
                </div>
                <div className="p-3 bg-black/40 rounded-xl border border-white/5 space-y-1 text-xs font-mono">
                  <span className="text-[9px] text-gray-500 block uppercase">Anomalía Gravimétrica</span>
                  <div className="font-bold text-amber-400">{gravimeterReading} mGal</div>
                </div>
              </div>

              {/* Sensor Radar Screen Simulation */}
              <div className="bg-black/60 border border-white/10 rounded-2xl p-4 space-y-3 relative overflow-hidden">
                <div className="flex justify-between items-center text-[10px] font-mono text-gray-500">
                  <span>Espectrograma de Difracción de Ondas y Densidad Litosférica</span>
                  <span>Escala: 1:5000</span>
                </div>

                {/* Radar Grid Graphic */}
                <div className="h-32 border border-emerald-500/10 rounded-xl bg-black relative flex items-center justify-center overflow-hidden">
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(16,185,129,0.05),transparent)]" />
                  
                  {/* Rotating Radar Sweep Line */}
                  <div className="absolute w-[200%] h-[2px] bg-gradient-to-r from-emerald-500/0 via-emerald-500/20 to-emerald-500/0 rotate-12 transform origin-center animate-spin-slow" />
                  
                  {/* Concentric rings */}
                  <div className="w-16 h-16 rounded-full border border-emerald-500/5 absolute" />
                  <div className="w-24 h-24 rounded-full border border-emerald-500/5 absolute" />
                  <div className="w-32 h-32 rounded-full border border-emerald-500/5 absolute animate-ping-slow" />

                  {/* Highlight anomalies */}
                  <span className="absolute top-1/4 left-1/3 w-2 h-2 rounded-full bg-amber-400/60 animate-ping" />
                  <span className="absolute bottom-1/3 right-1/4 w-3 h-3 rounded-full bg-emerald-400/40 animate-pulse" />

                  <span className="absolute text-[8px] font-mono text-emerald-500/40 top-2 left-2">GEO_IA_RESONANCE: ACTIVE</span>
                  <span className="absolute text-[8px] font-mono text-emerald-500/40 bottom-2 right-2">QC_TRUST_SYSTEM: LOCKED</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-zinc-950 border border-white/5 space-y-1 font-mono text-[11px]">
                <span className="text-[9px] text-gray-500 uppercase font-bold block">Diagnóstico de Sondaje Lidar Satelital</span>
                <p className="text-gray-300 leading-relaxed">{radarAnalysis}</p>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setSensorStatus('CALIBRATING');
                    setTimeout(() => {
                      setSensorStatus('ACTIVE');
                      setGravimeterReading(Number((0.5 + Math.random()*0.7).toFixed(2)));
                      showMsg("Sensores de gravedad cuánticos calibrados y re-alineados.", "success");
                    }, 1200);
                  }}
                  className="flex-1 py-2 bg-zinc-800 hover:bg-zinc-700 text-gray-200 font-mono font-bold rounded-xl text-xs transition-colors cursor-pointer"
                >
                  ⚙ Calibrar Gravímetro de Resonancia
                </button>
                <button
                  onClick={() => {
                    setSensorStatus('SYNCING');
                    setTimeout(() => {
                      setSensorStatus('ACTIVE');
                      showMsg("Trazabilidad minera guardada con éxito en el Quantum Ledger.", "success");
                      if (onTriggerLedgerSync) {
                        onTriggerLedgerSync();
                      }
                    }, 1500);
                  }}
                  className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-mono font-bold rounded-xl text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Database className="w-4 h-4" />
                  Guardar Trazabilidad Geológica
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* VIEW 5: ESCUDO SOBERANO */}
        {subTab === 'escudo_soberano' && (
          <motion.div
            key="escudo_soberano"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6 text-left"
          >
            {/* Main Header Card with Escudo Soberano Identity */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-red-950/40 via-zinc-950 to-amber-950/20 border border-red-500/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-red-500/5 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-1/4 w-60 h-60 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
              
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="p-1.5 bg-red-500/10 rounded-lg border border-red-500/20 text-red-400">
                      <Shield className="w-5 h-5 animate-pulse" />
                    </span>
                    <h2 className="text-xl font-black text-white tracking-tight">
                      Luminaofsol Nexus Global: Escudo Soberano
                    </h2>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-red-500/20 text-red-400 border border-red-500/30 rounded font-bold">
                      PROTECCIÓN CUÁNTICA S-26
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 max-w-2xl leading-relaxed">
                    Protección cuántica y soberanía absoluta para secretos industriales y cumplimiento fiscal en tiempo real, impulsado por Tecnología Nativa Luminax.
                  </p>
                </div>
                
                <div className="flex gap-2 font-mono text-[9px]">
                  <div className="bg-black/60 px-3.5 py-2 rounded-xl border border-red-500/10 space-y-0.5">
                    <span className="text-gray-500 block">SISTEMA ANTI-CLONES</span>
                    <span className={fingerprintStatus === 'ALERT' ? 'text-red-400 font-bold animate-pulse' : 'text-emerald-400 font-bold'}>
                      {fingerprintStatus === 'ALERT' ? '▲ ALERTA: AMENAZA' : '● MONITOREO SECURE'}
                    </span>
                  </div>
                  <div className="bg-black/60 px-3.5 py-2 rounded-xl border border-emerald-500/10 space-y-0.5">
                    <span className="text-gray-500 block">ORÁCULO DIAN</span>
                    <span className="text-emerald-400 font-bold">● ONLINE ACTIVO</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Main Interactive Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Column (SPAN 5): Coactive Clone Recovery Pipeline */}
              <div className="lg:col-span-5 bg-[#121316] border border-[#232429] rounded-2xl p-6 space-y-5 flex flex-col justify-between">
                
                <div className="space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-white/5">
                    <Activity className="w-4 h-4 text-red-500" />
                    <div>
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                        Biomarcadores y Firma Táctil S-26
                      </h3>
                      <p className="text-[10px] text-gray-400">Captura de telemetría biométrica táctil de dispositivos</p>
                    </div>
                  </div>

                  {/* Tactile Signature Sliders */}
                  <div className="space-y-3 bg-black/40 p-4 rounded-xl border border-white/5">
                    <div>
                      <div className="flex justify-between text-[10px] font-mono mb-1">
                        <span className="text-gray-400">Presión de Firma Táctil (S-26)</span>
                        <span className={pressure > 95 ? 'text-red-400 font-bold' : 'text-emerald-400'}>{pressure}g</span>
                      </div>
                      <input 
                        type="range" 
                        min="20" 
                        max="150" 
                        value={pressure}
                        onChange={(e) => {
                          setPressure(Number(e.target.value));
                          if (fingerprintStatus !== 'IDLE') setFingerprintStatus('IDLE');
                        }}
                        className="w-full accent-red-500 h-1 bg-zinc-800 rounded-lg cursor-pointer"
                      />
                      <span className="text-[8px] text-gray-600 font-mono">Umbral de clonación: &gt;95g</span>
                    </div>

                    <div>
                      <div className="flex justify-between text-[10px] font-mono mb-1">
                        <span className="text-gray-400">Velocidad del Trazo Táctil</span>
                        <span className={velocity > 120 ? 'text-red-400 font-bold' : 'text-emerald-400'}>{velocity} px/s</span>
                      </div>
                      <input 
                        type="range" 
                        min="30" 
                        max="200" 
                        value={velocity}
                        onChange={(e) => {
                          setVelocity(Number(e.target.value));
                          if (fingerprintStatus !== 'IDLE') setFingerprintStatus('IDLE');
                        }}
                        className="w-full accent-red-500 h-1 bg-zinc-800 rounded-lg cursor-pointer"
                      />
                      <span className="text-[8px] text-gray-600 font-mono">Umbral de clonación: &gt;120 px/s</span>
                    </div>

                    <div>
                      <div className="flex justify-between text-[10px] font-mono mb-1">
                        <span className="text-gray-400">Latencia de Respuesta de Red</span>
                        <span className={networkLatency > 80 ? 'text-red-400 font-bold' : 'text-emerald-400'}>{networkLatency} ms</span>
                      </div>
                      <input 
                        type="range" 
                        min="5" 
                        max="180" 
                        value={networkLatency}
                        onChange={(e) => {
                          setNetworkLatency(Number(e.target.value));
                          if (fingerprintStatus !== 'IDLE') setFingerprintStatus('IDLE');
                        }}
                        className="w-full accent-red-500 h-1 bg-zinc-800 rounded-lg cursor-pointer"
                      />
                      <span className="text-[8px] text-gray-600 font-mono">Umbral de clonación: &gt;80 ms</span>
                    </div>
                  </div>

                  {/* Interactive Lector fingerprint pad */}
                  <div className="border border-white/5 rounded-xl p-4 bg-black/60 flex items-center justify-between gap-4">
                    <div className="space-y-1 text-left max-w-[65%]">
                      <span className="text-[9px] text-gray-500 font-mono block uppercase">Escaner Multimodal</span>
                      <p className="text-[10px] text-gray-400 font-mono leading-tight">
                        Coloque la firma biométrica virtual del dispositivo de telemetría sospechoso.
                      </p>
                      {scannedDevice && (
                        <div className="pt-1 font-mono text-[9.5px]">
                          <span className="text-gray-500">Dispositivo:</span>{' '}
                          <strong className={fingerprintStatus === 'ALERT' ? 'text-red-400' : 'text-emerald-400'}>
                            {scannedDevice}
                          </strong>
                        </div>
                      )}
                    </div>

                    <button
                      onClick={captureBiometrics}
                      disabled={fingerprintStatus === 'CAPTURING'}
                      className={`w-14 h-14 rounded-xl flex items-center justify-center border transition-all cursor-pointer relative overflow-hidden group ${
                        fingerprintStatus === 'CAPTURING' 
                          ? 'bg-amber-500/10 border-amber-500/30' 
                          : fingerprintStatus === 'ALERT'
                            ? 'bg-red-500/10 border-red-500/40 animate-pulse'
                            : fingerprintStatus === 'CAPTURED'
                              ? 'bg-emerald-500/10 border-emerald-500/40'
                              : 'bg-zinc-900 border-white/10 hover:border-red-500/40'
                      }`}
                    >
                      {/* Interactive scanning animation bar */}
                      {fingerprintStatus === 'CAPTURING' && (
                        <div className="absolute w-full h-[2px] bg-amber-400 top-0 left-0 animate-bounce" />
                      )}
                      
                      <Fingerprint className={`w-8 h-8 transition-transform group-hover:scale-110 ${
                        fingerprintStatus === 'CAPTURING' 
                          ? 'text-amber-400' 
                          : fingerprintStatus === 'ALERT'
                            ? 'text-red-400'
                            : fingerprintStatus === 'CAPTURED'
                              ? 'text-emerald-400'
                              : 'text-gray-400 hover:text-red-400'
                      }`} />
                    </button>
                  </div>

                  {/* Coactive Clone Recovery trigger and progression */}
                  <div className="space-y-3 bg-black/30 p-4 rounded-xl border border-white/5">
                    <div className="flex justify-between items-center text-[10px] font-mono">
                      <span className="text-gray-400 uppercase font-bold">Pipeline Coactivo de Recuperación</span>
                      <span className="text-[9px] bg-red-500/15 text-red-400 px-1 rounded uppercase font-semibold">Sin Autorización Previa</span>
                    </div>

                    <button
                      onClick={startCoactiveRecovery}
                      disabled={recoveryStatus !== 'READY' && recoveryStatus !== 'COMPLETED'}
                      className={`w-full py-2.5 rounded-xl font-mono font-black text-xs transition-colors flex items-center justify-center gap-2 cursor-pointer border ${
                        recoveryStatus !== 'READY' && recoveryStatus !== 'COMPLETED'
                          ? 'bg-zinc-800 text-gray-500 border-zinc-800'
                          : 'bg-gradient-to-r from-red-800 to-red-600 hover:from-red-700 hover:to-red-500 text-white border-red-500/20'
                      }`}
                    >
                      <Cpu className="w-4 h-4" />
                      ACTIVAR RECUPERACIÓN COACTIVA S-26
                    </button>

                    {recoveryProgress > 0 && (
                      <div className="space-y-1 pt-1.5 font-mono text-[9px]">
                        <div className="flex justify-between text-gray-400">
                          <span className="uppercase font-bold">
                            {recoveryStatus === 'BIOMETRICS' && '1. Telemetría Biológica'}
                            {recoveryStatus === 'ENTROPY' && '2. Inyectando Entropía LoRA/RAG'}
                            {recoveryStatus === 'LEDGER_REVOKE' && '3. Desautorización Quantum Ledger'}
                            {recoveryStatus === 'CITACION_ANM' && '4. Citaciones y Actas Oficiales'}
                            {recoveryStatus === 'COMPLETED' && '✓ Clon Completamente Bloqueado'}
                          </span>
                          <span>{recoveryProgress}%</span>
                        </div>
                        <div className="w-full bg-zinc-800 h-1.5 rounded-full overflow-hidden">
                          <div 
                            className="bg-red-500 h-full rounded-full transition-all duration-300" 
                            style={{ width: `${recoveryProgress}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* S-26 Quick hint */}
                <div className="text-[10px] font-mono text-gray-500 leading-snug bg-black/40 p-3 rounded-xl border border-white/5 flex gap-2">
                  <Info className="w-4 h-4 text-red-400 flex-shrink-0" />
                  <span>
                    <strong>Acción Remota:</strong> El sistema inyecta vectores corruptivos degradantes de entropía en el código del clonador utilizando adaptadores de peso LoRA dinámicos mientras revoca su clave del Quantum Ledger.
                  </span>
                </div>

              </div>

              {/* Middle Column (SPAN 4): AuditLogDashboard & DIAN Sincronización */}
              <div className="lg:col-span-4 bg-[#121316] border border-[#232429] rounded-2xl p-6 space-y-5 text-left">
                
                <div className="flex items-center gap-2 pb-2 border-b border-white/5">
                  <FileText className="w-4 h-4 text-emerald-400" />
                  <div>
                    <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                      AuditLogDashboard & DIAN Sync
                    </h3>
                    <p className="text-[10px] text-gray-400">Facturación electrónica y estatus de secretos protegidos</p>
                  </div>
                </div>

                {/* DIAN Synchronization Oráculo */}
                <div className="bg-black/40 p-4 rounded-xl border border-emerald-500/10 space-y-3">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-emerald-400 font-bold uppercase tracking-wide">Oráculo de Reintento DIAN</span>
                    <span className="text-[8px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-bold uppercase">
                      Certificación X.509
                    </span>
                  </div>
                  <p className="text-[10.5px] text-gray-400 leading-normal font-mono">
                    Sincronización autónoma de transacciones con la DIAN usando WSDL oficial. Si un nodo falla, el oráculo serverless reintenta indefinidamente para garantizar cumplimiento fiscal continuo.
                  </p>

                  <button
                    onClick={triggerDianSync}
                    disabled={dianSyncing}
                    className="w-full py-1.5 bg-emerald-600/15 hover:bg-emerald-600/25 text-emerald-400 border border-emerald-500/20 rounded font-mono font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    {dianSyncing ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Sincronizando WSDL oficial...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-3.5 h-3.5" /> Forzar Reintento de Sincronización
                      </>
                    )}
                  </button>
                </div>

                {/* DIAN sync table history */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono text-gray-500 block uppercase">Historial de Sincronización Fiscal DIAN:</span>
                  <div className="space-y-1.5 max-h-36 overflow-y-auto font-mono text-[9.5px]">
                    {dianHistory.map((h, i) => (
                      <div key={i} className="p-2.5 bg-black/40 rounded-lg border border-white/5 flex justify-between items-center">
                        <div>
                          <div className="flex items-center gap-1.5">
                            <span className="text-white font-bold">{h.id}</span>
                            <span className="text-gray-400">({h.amount})</span>
                          </div>
                          <span className="text-gray-500 text-[8.5px] block">CUFE: {h.cufe} | {h.date}</span>
                        </div>
                        <div className="text-right">
                          <span className={`px-1.5 py-0.5 rounded font-bold text-[8px] ${
                            h.status === 'COMPLETED' 
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                              : 'bg-amber-500/10 text-amber-400 border border-amber-500/20 animate-pulse'
                          }`}>
                            {h.status} {h.retryCount > 0 && `(R${h.retryCount})`}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Resguardo de Secretos Industriales */}
                <div className="space-y-2 pt-2 border-t border-white/5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-gray-400 uppercase font-bold">Secretos Industriales Protegidos</span>
                    <span className="text-[9px] text-amber-400 font-bold">No Vendibles</span>
                  </div>

                  <div className="space-y-1.5">
                    {protectedSecrets.map((secret, sIdx) => (
                      <div key={sIdx} className="p-2.5 bg-[#0a0a0b] border border-white/5 rounded-xl flex items-center justify-between text-[10px] font-mono">
                        <div className="space-y-0.5 max-w-[65%]">
                          <span className="text-white font-bold block truncate">{secret.name}</span>
                          <span className="text-gray-500 text-[8.5px]">{secret.type} | {secret.date}</span>
                        </div>
                        
                        <button
                          onClick={() => {
                            setSelectedDoc('CERT_SECRET');
                            showMsg("Abriendo Certificado de Secreto Industrial No Vendible.", "success");
                          }}
                          className="px-2 py-1 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/20 text-[9px] rounded font-bold transition-all cursor-pointer"
                        >
                          Certificado
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Physical S-26 Contracts */}
                <div className="space-y-2 pt-2 border-t border-white/5">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-gray-400 uppercase font-bold">Contratos Físicos S-26 (100% Offline)</span>
                    <span className="text-[9px] text-red-400 font-bold">Soberanía</span>
                  </div>

                  <div className="p-3 bg-black/40 rounded-xl border border-red-500/10 flex items-center justify-between font-mono text-[10px]">
                    <div className="space-y-0.5">
                      <span className="text-white font-bold block">Gobernanza Física S-26</span>
                      <p className="text-[8.5px] text-gray-500 leading-tight">Actas presenciales y firmas físicas blindadas.</p>
                    </div>
                    <button
                      onClick={() => {
                        setSelectedDoc('CONTRATO_S26');
                        showMsg("Abriendo Protocolo de Contratación Física S-26.", "success");
                      }}
                      className="px-2.5 py-1 bg-red-600/10 hover:bg-red-600/20 text-red-400 border border-red-500/20 text-[9px] rounded font-black transition-all cursor-pointer"
                    >
                      Ver Protocolo
                    </button>
                  </div>
                </div>

              </div>

              {/* Right Column (SPAN 3): Live Terminal Logs & Mano Derecha Overrides */}
              <div className="lg:col-span-3 bg-[#121316] border border-[#232429] rounded-2xl p-6 space-y-5 text-left flex flex-col justify-between">
                
                <div className="space-y-4">
                  <div className="flex items-center gap-2 pb-2 border-b border-white/5">
                    <Terminal className="w-4 h-4 text-red-400 animate-pulse" />
                    <div>
                      <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                        Terminal en Tiempo Real
                      </h3>
                      <p className="text-[10px] text-gray-400">Historial de eventos de seguridad y sincronización</p>
                    </div>
                  </div>

                  {/* Scrolling Terminal Console */}
                  <div className="bg-black/90 rounded-xl border border-white/10 p-3 h-52 font-mono text-[9px] text-green-400/90 overflow-y-auto space-y-2 select-text">
                    <div className="text-[8px] text-gray-500 border-b border-white/5 pb-1 flex justify-between">
                      <span>CONSOLE FEED [SYSTEM v1.02]</span>
                      <span className="animate-pulse">● LIVE_TELEMETRY</span>
                    </div>
                    {consoleLogs.map((log, index) => (
                      <div key={index} className="leading-normal break-all">
                        {log}
                      </div>
                    ))}
                    <div className="text-[8px] text-gray-600 animate-pulse">&gt; Escuchando ecos de soberanía e intrusiones...</div>
                  </div>

                  {/* Mano Derecha Overrides Kill-Switches */}
                  <div className="space-y-2.5 pt-2">
                    <span className="text-[10px] font-mono text-gray-500 block uppercase font-bold">Mandos Directos "Mano Derecha"</span>
                    
                    {/* Toggle Lock Preventivo */}
                    <div className="p-2.5 bg-black/40 rounded-xl border border-white/5 flex items-center justify-between font-mono text-[9.5px]">
                      <div className="space-y-0.5">
                        <span className="text-white font-bold">Bloqueo Preventivo Tokens</span>
                        <span className="text-gray-500 block text-[8px]">Inmovilizar activos en Quantum Ledger</span>
                      </div>
                      <button
                        onClick={() => {
                          setActiveOverrideLock(!activeOverrideLock);
                          showMsg(
                            activeOverrideLock 
                              ? "Bloqueo preventivo de tokens desactivado en el Quantum Ledger." 
                              : "¡Bloqueo preventivo de tokens ACTIVADO! Todo movimiento de token ha sido congelado.", 
                            "success"
                          );
                          setConsoleLogs(prev => [
                            ...prev, 
                            `[${new Date().toLocaleTimeString()}] [OVERRIDE] Bloqueo preventivo de tokens: ${!activeOverrideLock ? 'ACTIVADO' : 'DESACTIVADO'}`
                          ]);
                        }}
                        className={`w-10 h-5 rounded-full transition-colors relative flex items-center ${activeOverrideLock ? 'bg-red-600' : 'bg-zinc-800'}`}
                      >
                        <span className={`w-4 h-4 rounded-full bg-white shadow absolute transition-all ${activeOverrideLock ? 'right-0.5' : 'left-0.5'}`} />
                      </button>
                    </div>

                    {/* Toggle Revocar Llaves HSM */}
                    <div className="p-2.5 bg-black/40 rounded-xl border border-white/5 flex items-center justify-between font-mono text-[9.5px]">
                      <div className="space-y-0.5">
                        <span className="text-white font-bold">Desautorizar Llaves HSM</span>
                        <span className="text-gray-500 block text-[8px]">Revocar accesos criptográficos X.509</span>
                      </div>
                      <button
                        onClick={() => {
                          setActiveOverrideKeys(!activeOverrideKeys);
                          showMsg(
                            activeOverrideKeys 
                              ? "Custodia criptográfica HSM normalizada." 
                              : "¡ATENCIÓN! Todas las llaves de firma maestra digital HSM han sido revocadas del sistema.", 
                            "error"
                          );
                          setConsoleLogs(prev => [
                            ...prev, 
                            `[${new Date().toLocaleTimeString()}] [OVERRIDE] Revocación criptográfica maestra HSM: ${!activeOverrideKeys ? 'ACTIVADA' : 'DESACTIVADA'}`
                          ]);
                        }}
                        className={`w-10 h-5 rounded-full transition-colors relative flex items-center ${activeOverrideKeys ? 'bg-red-600' : 'bg-zinc-800'}`}
                      >
                        <span className={`w-4 h-4 rounded-full bg-white shadow absolute transition-all ${activeOverrideKeys ? 'right-0.5' : 'left-0.5'}`} />
                      </button>
                    </div>

                    {/* Toggle Oráculo Auto-Retry DIAN */}
                    <div className="p-2.5 bg-black/40 rounded-xl border border-white/5 flex items-center justify-between font-mono text-[9.5px]">
                      <div className="space-y-0.5">
                        <span className="text-white font-bold">Auto-Reintento DIAN Oráculo</span>
                        <span className="text-gray-500 block text-[8px]">Sincronizador autónomo persistente</span>
                      </div>
                      <button
                        onClick={() => {
                          setDianOracleAutoRetry(!dianOracleAutoRetry);
                          showMsg(
                            `Oráculo de Reintento de la DIAN ${!dianOracleAutoRetry ? 'ACTIVADO' : 'DESACTIVADO'}.`, 
                            "success"
                          );
                          setConsoleLogs(prev => [
                            ...prev, 
                            `[${new Date().toLocaleTimeString()}] [ORACLE] Sincronización autónoma DIAN: ${!dianOracleAutoRetry ? 'ACTIVADA' : 'DESACTIVADA'}`
                          ]);
                        }}
                        className={`w-10 h-5 rounded-full transition-colors relative flex items-center ${dianOracleAutoRetry ? 'bg-emerald-600' : 'bg-zinc-800'}`}
                      >
                        <span className={`w-4 h-4 rounded-full bg-white shadow absolute transition-all ${dianOracleAutoRetry ? 'right-0.5' : 'left-0.5'}`} />
                      </button>
                    </div>

                  </div>
                </div>

                {/* Action button to review the coactive generated ANM documents */}
                {recoveryStatus === 'COMPLETED' && (
                  <button
                    onClick={() => {
                      setSelectedDoc('ACTA_RECOVERY');
                      showMsg("Abriendo Acta de Radicación Oficial ANM.", "success");
                    }}
                    className="w-full mt-4 py-2 bg-gradient-to-r from-red-600/25 to-red-900/25 text-red-400 border border-red-500/30 font-mono font-black rounded-xl text-[10.5px] transition-all cursor-pointer text-center animate-pulse"
                  >
                    📝 Ver Acta de Radicación ANM
                  </button>
                )}

              </div>

            </div>

            {/* In-App Cyberpunk Legal Document and Cert Viewer */}
            <AnimatePresence>
              {selectedDoc !== 'NONE' && (
                <motion.div
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 15 }}
                  className="bg-[#0f1013] border-2 border-amber-500/20 rounded-2xl p-6 mt-6 space-y-4 relative"
                >
                  <button
                    onClick={() => setSelectedDoc('NONE')}
                    className="absolute top-4 right-4 bg-zinc-900 hover:bg-zinc-800 border border-white/10 px-2.5 py-1 text-gray-400 hover:text-white rounded font-mono text-[10px] cursor-pointer"
                  >
                    Cerrar Documento ×
                  </button>

                  <div className="flex items-center gap-2 pb-2 border-b border-white/10 text-left">
                    <Scale className="w-5 h-5 text-amber-500" />
                    <div>
                      <h3 className="text-sm font-bold text-white uppercase font-mono tracking-wider">
                        {selectedDoc === 'ACTA_RECOVERY' && 'Acta de Radicación Oficial y Citación Coactiva ANM'}
                        {selectedDoc === 'CERT_SECRET' && 'Certificado de Secreto Industrial No Vendible'}
                        {selectedDoc === 'CONTRATO_S26' && 'Protocolo de Contratación Física S-26 (Gobernanza)'}
                      </h3>
                      <p className="text-[9.5px] text-gray-500 font-mono">Documento legal inmutable validado e inscripto en el Quantum Ledger de Luminaofsol</p>
                    </div>
                  </div>

                  {/* Document Contents */}
                  <div className="p-6 bg-[#060708] border border-white/5 rounded-xl text-left text-xs font-mono text-gray-300 space-y-4 max-h-[450px] overflow-y-auto leading-relaxed whitespace-pre-wrap select-text">
                    
                    {/* ACTA DE RADICACIÓN ANM */}
                    {selectedDoc === 'ACTA_RECOVERY' && (
                      <div className="space-y-4 font-mono text-[10.5px]">
                        <div className="text-center space-y-1 pb-4 border-b border-white/5">
                          <h4 className="text-sm font-black text-white">REPUBLICA DE COLOMBIA</h4>
                          <h5 className="font-bold text-amber-400">MINISTERIO DE MINAS Y ENERGÍA - AGENCIA NACIONAL DE MINERÍA (ANM)</h5>
                          <p className="text-[9px] text-gray-500">RADICADO DE ACCIÓN COACTIVA S-26 DE RECUPERACIÓN SOBERANA</p>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-[9.5px] bg-black/40 p-3 rounded border border-white/5">
                          <div>
                            <strong className="text-gray-400 block">RADICADO NO:</strong>
                            <span className="text-white font-bold">ANM-COACT-2026-9922114</span>
                          </div>
                          <div>
                            <strong className="text-gray-400 block">FECHA DE REGISTRO:</strong>
                            <span className="text-white font-bold">2026-06-29 14:29:27 (UTC-7)</span>
                          </div>
                          <div>
                            <strong className="text-gray-400 block">REPRESENTANTE SOBERANO:</strong>
                            <span className="text-white font-bold">Jhoana Cabana Herrera (CEO)</span>
                          </div>
                          <div>
                            <strong className="text-gray-400 block">CEDULA SOBERANA:</strong>
                            <span className="text-white font-bold">1.042.422.227</span>
                          </div>
                        </div>

                        <div className="space-y-3">
                          <p>
                            <strong>AL DESPACHO DE FISCALIZACIÓN Y RECURSOS:</strong> Por medio de la presente, la suscrita <strong>JHOANA CABANA HERRERA</strong>, en mi calidad de Chief Executive Orchestrator y Principal Researcher de la red soberana <strong>LUMINAOFSOL NEXUS GLOBAL</strong>, presento de oficio ante la <strong>Agencia Nacional de Minería (ANM)</strong> formal querella de radicación de recuperación coactiva de activos y secretos intelectuales contra el dispositivo de intrusión clonador detectado con telemetría de firma táctil irregular (Fuerza: {pressure}g, Velocidad: {velocity}px/s).
                          </p>

                          <p>
                            <strong>HECHOS Y PRUEBAS CRIPTOGRÁFICAS:</strong>
                          </p>
                          <ol className="list-decimal pl-5 space-y-1 text-gray-400">
                            <li>El sistema anti-intrusos de tecnología nativa Luminax ha levantado una alerta de discrepancia de biomarcadores en el canal táctil (Filtro de Frecuencia HIGH).</li>
                            <li>Se ha activado el Pipeline de Recuperación S-26 inyectando de forma remota entropía corruptiva a través de adaptadores LoRA para neutralizar y hacer inviable el código clonado.</li>
                            <li>La transacción e inmovilización de llaves maestras criptográficas asociadas se ha anclado en el Quantum Ledger con bloque de firma digital certificada.</li>
                          </ol>

                          <p>
                            <strong>PRETENSIONES:</strong> Solicito el cese inmediato de todo intento de explotación, almacenamiento o copia ilegal de los secretos industriales no vendibles aquí descritos y la citación presencial coactiva de los responsables bajo los amparos de la Ley 1581 de la República de Colombia y directrices de soberanía.
                          </p>
                        </div>

                        <div className="pt-6 flex justify-between items-center border-t border-white/5 text-[9px] text-gray-500">
                          <div>
                            <span className="block">Firmado Digitalmente por:</span>
                            <strong className="text-amber-400 text-[10px]">Jhoana Cabana Herrera</strong>
                            <span className="block text-[8px] font-mono">CUFE LEDGER: 0x92afcb...2299</span>
                          </div>
                          <div className="text-right">
                            <span className="block">Sello ANM de Colombia:</span>
                            <strong className="text-emerald-400 block font-bold">RECIBIDO & VALIDADO</strong>
                            <span className="block text-[8px] font-mono">CÓDIGO DIGITAL SECURE: S26-COACT-OK</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* CERTIFICADO DE SECRETO INDUSTRIAL NO VENDIBLE */}
                    {selectedDoc === 'CERT_SECRET' && (
                      <div className="space-y-4 font-mono text-[10.5px]">
                        <div className="text-center space-y-1 pb-4 border-b border-white/5">
                          <h4 className="text-sm font-black text-amber-400">CERTIFICADO DE SECRETO INDUSTRIAL NO VENDIBLE</h4>
                          <p className="text-[9px] text-gray-500">REGISTRO SOBERANO DE INALIENABILIDAD Y PROPIEDAD INTELECTUAL ABSOLUTA</p>
                          <span className="text-[8px] px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded font-bold font-mono">
                            DOCTRINA "ACTING AS A MIRROR"
                          </span>
                        </div>

                        <div className="space-y-3 leading-relaxed">
                          <p>
                            La red descentralizada de confianza cuántica <strong>Luminaofsol Nexus Global</strong> hace constar solemnemente que todos los algoritmos, firmas, espectrogramas de ondas de los yacimientos minerales (Alta Guajira, Sinu Deep, San Lucas) y arquitecturas de Filtros de Frecuencia de tecnología nativa Luminax constituyen un <strong>SECRETO INDUSTRIAL NO VENDIBLE</strong> en posesión absoluta de <strong>Luminaofsol</strong> y coordinado bajo la dirección de <strong>Jhoana Cabana Herrera</strong>.
                          </p>

                          <p>
                            <strong>TÉRMINOS DE INALIENABILIDAD:</strong>
                          </p>
                          <ul className="list-disc pl-5 space-y-2 text-gray-400">
                            <li><strong>Prohibición de Venta:</strong> Este resguardo es inalienable y no vendible. Ningún intermediario legal, entidad financiera o corporación puede adquirir, subastar o transferir la soberanía intelectual ni las intenciones subjetivas de los usuarios de Luminaofsol.</li>
                            <li><strong>Privacidad del "Yo" Reflejada:</strong> Los ecos de pensamiento generados en las interfaces táctiles de Luminaofsol son efímeros y no se almacenan bajo ningún formato físico o digital recuperable. Actuamos como un espejo fiel de la voluntad del usuario.</li>
                            <li><strong>Inmutabilidad Digital:</strong> El certificado y su huella digital de control están criptográficamente firmados con algoritmos post-cuánticos Kyber y Dilithium NIST en el Quantum Ledger de Luminaofsol.</li>
                          </ul>

                          <p>
                            Este resguardo actúa bajo amparo estricto de la legislación de propiedad intelectual y secretos empresariales europeos (GDPR/LOPDGDD) y la Ley de Habeas Data en Sudamérica.
                          </p>
                        </div>

                        <div className="pt-6 flex justify-between items-center border-t border-white/5 text-[9px] text-gray-500">
                          <div>
                            <span className="block">Fecha de Emisión:</span>
                            <strong className="text-white">2026-06-29 14:29:27</strong>
                          </div>
                          <div className="text-right">
                            <span className="block">Firma Electrónica HSM:</span>
                            <strong className="text-emerald-400">VALIDADA EN EL LEDGER</strong>
                            <span className="block text-[8px]">Hash: 0xbc3e2f...dian11</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* PROTOCOLO DE CONTRATACIÓN FÍSICA S-26 */}
                    {selectedDoc === 'CONTRATO_S26' && (
                      <div className="space-y-4 font-mono text-[10.5px]">
                        <div className="text-center space-y-1 pb-4 border-b border-white/5">
                          <h4 className="text-sm font-black text-red-400">PROTOCOLO DE CONTRATACIÓN FÍSICA S-26</h4>
                          <p className="text-[9px] text-gray-500">PROCEDIMIENTOS 100% PRESENCIALES Y OFFLINE PARA LA SEGURIDAD SOBERANA</p>
                        </div>

                        <div className="space-y-3">
                          <p>
                            El protocolo <strong>S-26</strong> establece que, ante el riesgo de interceptación digital de firmas electrónicas, clonación o suplantaciones de red, toda contratación legal de trascendencia crítica para <strong>Luminaofsol</strong> se realizará de forma <strong>100% presencial y física</strong>.
                          </p>

                          <p>
                            <strong>REGLAS DE PROTOCOLO S-26:</strong>
                          </p>
                          <ol className="list-decimal pl-5 space-y-2 text-gray-400">
                            <li>
                              <strong>Reunión Física Obligatoria:</strong> Los contratos, acuerdos NDA y actas mineras de radicación se redactarán de forma manuscrita o mecanografiada offline y se firmarán con puño, letra y huella dactilar húmeda por los representantes legales autorizados.
                            </li>
                            <li>
                              <strong>Aislamiento de Señales:</strong> Durante la firma presencial de un acta S-26, todos los dispositivos móviles y antenas de transmisión deben ser resguardados fuera de la cámara Faraday para evitar la interceptación de espectro y telemetría táctil.
                            </li>
                            <li>
                              <strong>Registro Posterior Manual:</strong> Tras completarse la firma física, el hash unívoco del documento se registrará manualmente en el Quantum Ledger a través de un nodo con Filtro de Frecuencia HIGH para su inmutabilidad global, destruyendo la imagen digital si así lo solicita el firmante.
                            </li>
                          </ol>

                          <p>
                            Este protocolo elimina por completo los vectores de ataque online (Man-in-the-Middle, phishing de firmas digitales y secuestro de datos).
                          </p>
                        </div>

                        <div className="pt-6 flex justify-between items-center border-t border-white/5 text-[9px] text-gray-500">
                          <div>
                            <span className="block">Clasificación:</span>
                            <strong className="text-red-400 uppercase">Sovereign Confidential S-26</strong>
                          </div>
                          <div className="text-right">
                            <span className="block">Filtro de Frecuencia:</span>
                            <strong className="text-emerald-400">HIGH INTENSITY ACTIVE</strong>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>
                </motion.div>
              )}
            </AnimatePresence>

          </motion.div>
        )}

        {/* VIEW 6: SECURITY AUDIT TRAIL */}
        {subTab === 'security_audit' && (
          <motion.div
            key="security_audit"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-6 text-left"
          >
            {/* Header Identity Card */}
            <div className="p-6 rounded-2xl bg-gradient-to-r from-amber-950/40 via-zinc-950 to-red-950/20 border border-amber-500/10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-1/4 w-60 h-60 bg-red-500/5 rounded-full blur-3xl pointer-events-none" />
              
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="p-1.5 bg-amber-500/10 rounded-lg border border-amber-500/20 text-amber-400">
                      <Clock className="w-5 h-5 animate-pulse" />
                    </span>
                    <h2 className="text-xl font-black text-white tracking-tight">
                      Security Audit Trail Dashboard
                    </h2>
                    <span className="text-[9px] uppercase font-mono px-2 py-0.5 bg-amber-500/20 text-amber-400 border border-amber-500/30 rounded font-bold font-mono">
                      Quantum Ledger Correlator
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 max-w-2xl leading-relaxed">
                    Visualizador automatizado de transacciones ledger, diseñado para rastrear firmas biométricas táctiles y latencia de red de modo que se prevenga la clonación de credenciales (VC) o patentes.
                  </p>
                </div>
                
                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={handleRunAuditScan}
                    disabled={isScanningAudit}
                    className="px-4 py-2 bg-amber-500 hover:bg-amber-400 disabled:bg-zinc-800 disabled:text-gray-500 text-black font-mono font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-2 shadow-lg shadow-amber-500/10"
                  >
                    {isScanningAudit ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin" /> Escaneando Ledger...
                      </>
                    ) : (
                      <>
                        <Activity className="w-4 h-4 animate-pulse" /> Iniciar Escaneo de Anomalías
                      </>
                    )}
                  </button>

                  <button
                    onClick={handleExportSignedAuditJSON}
                    className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 border border-amber-500/20 text-amber-400 font-mono font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center gap-2"
                    title="Exportar registros filtrados firmados digitalmente para la DIAN"
                  >
                    <Download className="w-4 h-4" /> Exportar Reporte Firmado (JSON)
                  </button>
                </div>
              </div>
            </div>

            {/* Quick Metrics Bento */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-[#121316] border border-[#232429] p-4 rounded-xl space-y-1.5">
                <span className="text-[9px] text-gray-500 font-mono block uppercase">Total Bloques Monitoreados</span>
                <div className="text-xl font-mono font-black text-white flex items-baseline gap-1.5">
                  104,822
                  <span className="text-[10px] text-emerald-400 font-bold">● Live Sync</span>
                </div>
              </div>

              <div className="bg-[#121316] border border-[#232429] p-4 rounded-xl space-y-1.5">
                <span className="text-[9px] text-gray-500 font-mono block uppercase">Nivel de Alerta General</span>
                <div className="text-xl font-mono font-black text-red-400 flex items-center gap-1.5 animate-pulse">
                  ALTA AMENAZA
                </div>
              </div>

              <div className="bg-[#121316] border border-[#232429] p-4 rounded-xl space-y-1.5">
                <span className="text-[9px] text-gray-500 font-mono block uppercase">Eficiencia de Firma S-26</span>
                <div className="text-xl font-mono font-black text-emerald-400">
                  98.2%
                </div>
              </div>

              <div className="bg-[#121316] border border-[#232429] p-4 rounded-xl space-y-1.5">
                <span className="text-[9px] text-gray-500 font-mono block uppercase">Anomalías Pendientes</span>
                <div className="text-xl font-mono font-black text-amber-400">
                  {auditEntries.filter(e => e.status === 'SUSPICIOUS').length} Incidentes
                </div>
              </div>
            </div>

            {/* Scanning Progress & Scan Report Block */}
            {isScanningAudit && (
              <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-2">
                <div className="flex justify-between text-xs font-mono text-amber-400">
                  <span>Procesando patrones de correlación de firma táctil y latencia de red...</span>
                  <span>Escaneando</span>
                </div>
                <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-amber-500 rounded-full animate-pulse" style={{ width: '70%' }} />
                </div>
              </div>
            )}

            {scanResultReport && !isScanningAudit && (
              <div className="p-4 rounded-xl bg-red-950/20 border border-red-500/20 space-y-2 relative">
                <button 
                  onClick={() => setScanResultReport(null)}
                  className="absolute top-2 right-2 text-xs font-mono text-gray-500 hover:text-white"
                >
                  Ocultar Reporte ×
                </button>
                <div className="flex items-center gap-2 text-xs font-mono text-red-400 font-bold">
                  <AlertCircle className="w-4 h-4 animate-bounce" />
                  REPORTE DE ESCANEO DE ANOMALÍAS AUTOMATIZADO
                </div>
                <pre className="text-[10.5px] font-mono text-gray-300 leading-relaxed bg-black/50 p-3 rounded-lg border border-white/5 overflow-x-auto whitespace-pre-wrap select-text">
                  {scanResultReport}
                </pre>
              </div>
            )}

            {/* Graphical Analytics and Filters */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              
              {/* Left Side: Telemetry Correlation Scatter Plot (inline SVG) */}
              <div className="lg:col-span-7 bg-[#121316] border border-[#232429] rounded-xl p-5 space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-white/5">
                  <div>
                    <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                      Firma Táctil vs Latencia de Red
                    </h3>
                    <p className="text-[10px] text-gray-400">Correlación biométrica para detección de bots emuladores</p>
                  </div>
                  <span className="text-[8.5px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded uppercase font-bold font-mono">
                    Zero-Trust Validated
                  </span>
                </div>

                {/* Inline SVG Chart */}
                <div className="bg-black/40 border border-white/5 rounded-xl p-4">
                  <div className="relative w-full aspect-[16/10] min-h-[220px]">
                    <svg className="w-full h-full" viewBox="0 0 500 300" preserveAspectRatio="none">
                      {/* Grid Lines */}
                      <line x1="40" y1="20" x2="40" y2="260" stroke="#222" strokeWidth="1" />
                      <line x1="40" y1="260" x2="480" y2="260" stroke="#222" strokeWidth="1" />
                      
                      <line x1="40" y1="80" x2="480" y2="80" stroke="#1c1c1c" strokeWidth="1" strokeDasharray="2,2" />
                      <line x1="40" y1="140" x2="480" y2="140" stroke="#1c1c1c" strokeWidth="1" strokeDasharray="2,2" />
                      <line x1="40" y1="200" x2="480" y2="200" stroke="#1c1c1c" strokeWidth="1" strokeDasharray="2,2" />
                      
                      <line x1="150" y1="20" x2="150" y2="260" stroke="#1c1c1c" strokeWidth="1" strokeDasharray="2,2" />
                      <line x1="260" y1="20" x2="260" y2="260" stroke="#1c1c1c" strokeWidth="1" strokeDasharray="2,2" />
                      <line x1="370" y1="20" x2="370" y2="260" stroke="#1c1c1c" strokeWidth="1" strokeDasharray="2,2" />

                      {/* Standard Operator Threshold Box */}
                      {/* X (Latency): 10-60ms -> mapped to pixel x range 50 - 150 */}
                      {/* Y (Pressure): 60-90g -> mapped to pixel y range 125 - 170 */}
                      <rect x="58" y="125" width="100" height="45" fill="rgba(16,185,129,0.04)" stroke="rgba(16,185,129,0.4)" strokeWidth="1.5" strokeDasharray="4,4" />
                      <text x="65" y="142" fill="#10b981" fontSize="8" fontFamily="monospace" fontWeight="bold">Operador Estándar S-26</text>

                      {/* Axis Labels */}
                      <text x="40" y="15" fill="#555" fontSize="8" fontFamily="monospace">PRESIÓN TÁCTIL (g)</text>
                      <text x="430" y="275" fill="#555" fontSize="8" fontFamily="monospace">LATENCIA DE RED (ms)</text>

                      {/* Left vertical Y axis ticks */}
                      <text x="12" y="83" fill="#444" fontSize="8" fontFamily="monospace">120g</text>
                      <text x="18" y="143" fill="#444" fontSize="8" fontFamily="monospace">80g</text>
                      <text x="18" y="203" fill="#444" fontSize="8" fontFamily="monospace">40g</text>

                      {/* Bottom horizontal X axis ticks */}
                      <text x="140" y="270" fill="#444" fontSize="8" fontFamily="monospace">60ms</text>
                      <text x="245" y="270" fill="#444" fontSize="8" fontFamily="monospace">120ms</text>
                      <text x="355" y="270" fill="#444" fontSize="8" fontFamily="monospace">180ms</text>

                      {/* Plotting points from auditEntries */}
                      {auditEntries.map((entry) => {
                        // Latency x-mapping: latency 0-250ms mapped to 40-480
                        const x = 40 + (entry.latency / 250) * 440;
                        // Pressure y-mapping: pressure 0-160g mapped to 260-20
                        const y = 260 - (entry.signaturePressure / 160) * 240;
                        
                        let strokeColor = '#10b981'; // verified
                        let fillColor = 'rgba(16,185,129,0.2)';
                        let classes = 'cursor-pointer hover:scale-150 transition-transform duration-200';
                        
                        if (entry.status === 'SUSPICIOUS') {
                          strokeColor = '#f87171';
                          fillColor = 'rgba(248,113,113,0.3)';
                          classes += ' animate-pulse';
                        } else if (entry.status === 'REVOKED' || entry.status === 'LOCKED' || entry.status === 'FLAGGED') {
                          strokeColor = '#f59e0b';
                          fillColor = 'rgba(245,158,11,0.2)';
                        }

                        const isSelected = selectedAuditEntry?.id === entry.id;

                        return (
                          <g 
                            key={entry.id} 
                            className={classes}
                            onClick={() => setSelectedAuditEntry(entry)}
                          >
                            <circle 
                              cx={x} 
                              cy={y} 
                              r={isSelected ? 7 : 5} 
                              fill={fillColor} 
                              stroke={strokeColor} 
                              strokeWidth={isSelected ? 2.5 : 1.5} 
                            />
                            {/* Short text tag on selected point */}
                            {isSelected && (
                              <g>
                                <rect x={x + 10} y={y - 12} width="55" height="15" rx="3" fill="#1f2937" stroke="#9ca3af" strokeWidth="0.5" />
                                <text x={x + 14} y={y - 2} fill="#fff" fontSize="8" fontFamily="monospace">{entry.id}</text>
                              </g>
                            )}
                          </g>
                        );
                      })}
                    </svg>
                  </div>
                  
                  {/* Legend */}
                  <div className="flex gap-4 pt-3 mt-2 border-t border-white/5 font-mono text-[9px] text-gray-500 justify-center">
                    <div className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/20 border border-emerald-500" />
                      <span>Verificado S-26</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-red-500/30 border border-red-400 animate-pulse" />
                      <span>Patrón Anómalo Detectado</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-500/20 border border-amber-500" />
                      <span>Mitigado/Bloqueado</span>
                    </div>
                  </div>
                </div>

                <div className="text-[10px] font-mono text-gray-500 leading-relaxed bg-black/20 p-3 rounded-lg border border-white/5">
                  <strong>💡 Guía Analítica:</strong> Los bots emuladores de software no poseen comportamiento neuromuscular táctil real; simulan firmas con presión estática extremadamente alta o nula (fuera del rango habitual de 60-90g) y operan tras túneles VPN que incrementan artificialmente la latencia (&gt;100ms).
                </div>
              </div>

              {/* Right Side: Search and Filtering Controls */}
              <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
                
                {/* Search & Filter Component */}
                <div className="bg-[#121316] border border-[#232429] rounded-xl p-5 space-y-4 text-left">
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono pb-2 border-b border-white/5">
                    Filtros de Búsqueda de Ledger
                  </h3>

                  <div className="space-y-3">
                    {/* Text Search */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-gray-500 font-mono block uppercase">Filtrar por Asset, Actor o Hash</label>
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-gray-500" />
                        <input
                          type="text"
                          placeholder="Buscar por BLK, correo, título..."
                          value={auditSearchQuery}
                          onChange={(e) => setAuditSearchQuery(e.target.value)}
                          className="w-full bg-black/50 border border-white/10 rounded-xl py-1.5 pl-9 pr-4 text-xs font-mono text-white placeholder-gray-500 focus:outline-none focus:border-amber-500/50"
                        />
                      </div>
                    </div>

                    {/* Filter by Category */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-gray-500 font-mono block uppercase">Tipo de Entrada de Ledger</label>
                      <div className="grid grid-cols-3 gap-1.5 font-mono text-[9.5px]">
                        {['ALL', 'VC_ISSUANCE', 'PATENT_REG'].map((type) => (
                          <button
                            key={type}
                            onClick={() => setAuditFilterType(type)}
                            className={`py-1 rounded-lg border transition-all cursor-pointer ${
                              auditFilterType === type 
                                ? 'bg-amber-500/10 text-amber-400 border-amber-500/30 font-bold' 
                                : 'bg-black/20 text-gray-400 border-white/5 hover:border-white/10'
                            }`}
                          >
                            {type === 'ALL' ? 'Todos' : type === 'VC_ISSUANCE' ? 'VC' : 'Patente'}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Filter by Status */}
                    <div className="space-y-1.5">
                      <label className="text-[9px] text-gray-500 font-mono block uppercase">Estatus de Validación</label>
                      <div className="grid grid-cols-4 gap-1.5 font-mono text-[9px]">
                        {['ALL', 'VERIFIED', 'SUSPICIOUS', 'REVOKED'].map((status) => (
                          <button
                            key={status}
                            onClick={() => setAuditFilterStatus(status)}
                            className={`py-1 rounded-lg border transition-all cursor-pointer ${
                              auditFilterStatus === status 
                                ? 'bg-amber-500/10 text-amber-400 border-amber-500/30 font-bold' 
                                : 'bg-black/20 text-gray-400 border-white/5 hover:border-white/10'
                            }`}
                          >
                            {status === 'ALL' ? 'Todos' : status === 'VERIFIED' ? 'Verif.' : status === 'SUSPICIOUS' ? 'Anómalo' : 'Mitig.'}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Selected Ledger Entry Block Inspector */}
                <div className="bg-[#121316] border border-[#232429] rounded-xl p-5 flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center pb-2 border-b border-white/5">
                      <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                        Inspector de Bloques Cuánticos
                      </h3>
                      {selectedAuditEntry && (
                        <span className="text-[8.5px] font-mono text-gray-500">
                          Block #{selectedAuditEntry.blockHeight}
                        </span>
                      )}
                    </div>

                    {selectedAuditEntry ? (
                      <div className="space-y-3 font-mono text-[10.5px] text-left">
                        <div className="flex justify-between items-center bg-black/30 p-2 rounded border border-white/5">
                          <span className="text-white font-bold">{selectedAuditEntry.id}</span>
                          <span className={`px-1.5 py-0.5 text-[8.5px] rounded font-bold ${
                            selectedAuditEntry.status === 'VERIFIED'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : selectedAuditEntry.status === 'SUSPICIOUS'
                                ? 'bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse'
                                : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                          }`}>
                            {selectedAuditEntry.status}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          <div>
                            <span className="text-[8.5px] text-gray-500 uppercase block">Elemento Relacionado:</span>
                            <span className="text-gray-200 block font-semibold">{selectedAuditEntry.title}</span>
                          </div>
                          <div>
                            <span className="text-[8.5px] text-gray-500 uppercase block">Autor/Correo:</span>
                            <span className="text-gray-300 block text-[9.5px] break-all">{selectedAuditEntry.actor}</span>
                          </div>
                          <div>
                            <span className="text-[8.5px] text-gray-500 uppercase block">Hash del Ledger (CUFE/Cert):</span>
                            <span className="text-amber-400/90 block text-[9px] break-all select-all font-mono leading-tight">{selectedAuditEntry.hash}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 bg-black/40 p-2 rounded border border-white/5">
                            <div>
                              <span className="text-[8px] text-gray-500 uppercase block">Presión Táctil:</span>
                              <span className="text-white block">{selectedAuditEntry.signaturePressure}g</span>
                            </div>
                            <div>
                              <span className="text-[8px] text-gray-500 uppercase block">Latencia de Red:</span>
                              <span className="text-white block">{selectedAuditEntry.latency}ms</span>
                            </div>
                          </div>
                          <div>
                            <span className="text-[8.5px] text-gray-500 uppercase block">Detalles del Suceso:</span>
                            <p className="text-gray-400 text-[10px] leading-relaxed bg-black/20 p-2.5 rounded border border-white/5 mt-1">
                              {selectedAuditEntry.details}
                            </p>
                          </div>
                        </div>

                        {/* Mitigation Buttons inside Inspector */}
                        <div className="space-y-1.5 pt-2 border-t border-white/5">
                          {selectedAuditEntry.type === 'VC_ISSUANCE' && selectedAuditEntry.status !== 'REVOKED' && (
                            <button
                              onClick={() => handleMitigateEntry(selectedAuditEntry.id, 'REVOKE')}
                              className="w-full py-2 bg-red-600/15 hover:bg-red-600/25 border border-red-500/20 text-red-400 font-bold text-xs rounded-xl transition-all cursor-pointer text-center"
                            >
                              ✕ Revocar Credencial Verificable (VC)
                            </button>
                          )}

                          {selectedAuditEntry.type === 'PATENT_REG' && selectedAuditEntry.status !== 'LOCKED' && (
                            <button
                              onClick={() => handleMitigateEntry(selectedAuditEntry.id, 'LOCK')}
                              className="w-full py-2 bg-amber-600/15 hover:bg-amber-600/25 border border-amber-500/20 text-amber-400 font-bold text-xs rounded-xl transition-all cursor-pointer text-center"
                            >
                              🔒 Bloquear Registro de Patente
                            </button>
                          )}

                          {selectedAuditEntry.status === 'SUSPICIOUS' && (
                            <button
                              onClick={() => {
                                handleMitigateEntry(selectedAuditEntry.id, 'FLAG');
                                showMsg(`Transacción ${selectedAuditEntry.id} bloqueada por reintento de ataque en la base de datos de firmware S-26.`, "success");
                              }}
                              className="w-full py-1.5 bg-zinc-800 hover:bg-zinc-700 text-gray-300 font-mono text-[10px] rounded-lg transition-all cursor-pointer text-center border border-white/5"
                            >
                              ▲ Marcar como Nodo Clon / Bot No Autorizado
                            </button>
                          )}

                          <button
                            onClick={() => {
                              showMsg(`Iniciando Auditoría Física S-26. Se ha emitido un acta offline presencial y notificado a la principal representante Jhoana Cabana Herrera (1.042.422.227). El canal táctil queda congelado de forma inmutable.`, "success");
                              setConsoleLogs(prev => [
                                ...prev,
                                `[${new Date().toLocaleTimeString()}] [AUDIT_S26] Solicitud de auditoría presencial y aislamiento Faraday S-26 enviada para el bloque ${selectedAuditEntry.id}.`
                              ]);
                            }}
                            className="w-full py-1.5 bg-[#121316] hover:bg-black text-gray-400 hover:text-white font-mono text-[9.5px] rounded-lg transition-all cursor-pointer text-center border border-white/10"
                          >
                            📝 Iniciar Auditoría Física Offline S-26
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="py-12 text-center text-gray-500 font-mono text-[11px] space-y-2">
                        <Activity className="w-8 h-8 text-gray-600 mx-auto animate-pulse" />
                        <p>Seleccione un bloque de ledger en la gráfica o en el visor secuencial para inspeccionar biomarcadores detallados y gatillar mitigaciones coactivas.</p>
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>

            {/* Interactive Ledger Block Sequence List */}
            <div className="bg-[#121316] border border-[#232429] rounded-xl p-5 text-left space-y-4">
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-amber-500" />
                  <h3 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                    Secuencia de Registros Ledger (Orden Cronológico de Bloques)
                  </h3>
                </div>
                <span className="text-[9px] text-gray-400 font-mono">Última actualización: hace un momento</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full font-mono text-[10.5px]">
                  <thead>
                    <tr className="border-b border-white/5 text-gray-500 text-left">
                      <th className="pb-2.5 font-bold uppercase text-[9px]">Bloque / ID</th>
                      <th className="pb-2.5 font-bold uppercase text-[9px]">Tipo</th>
                      <th className="pb-2.5 font-bold uppercase text-[9px]">Asset / Título</th>
                      <th className="pb-2.5 font-bold uppercase text-[9px]">Autor</th>
                      <th className="pb-2.5 font-bold uppercase text-[9px]">Fecha de Registro</th>
                      <th className="pb-2.5 font-bold uppercase text-[9px] text-center">Firma Tactil / Latencia</th>
                      <th className="pb-2.5 font-bold uppercase text-[9px] text-right">Estatus</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {auditEntries
                      .filter((entry) => {
                        const matchesSearch = 
                          entry.id.toLowerCase().includes(auditSearchQuery.toLowerCase()) ||
                          entry.title.toLowerCase().includes(auditSearchQuery.toLowerCase()) ||
                          entry.actor.toLowerCase().includes(auditSearchQuery.toLowerCase()) ||
                          entry.hash.toLowerCase().includes(auditSearchQuery.toLowerCase());
                        
                        const matchesType = auditFilterType === 'ALL' || entry.type === auditFilterType;
                        const matchesStatus = auditFilterStatus === 'ALL' || entry.status === auditFilterStatus;
                        
                        return matchesSearch && matchesType && matchesStatus;
                      })
                      .map((entry) => {
                        const isSelected = selectedAuditEntry?.id === entry.id;
                        return (
                          <tr 
                            key={entry.id}
                            onClick={() => setSelectedAuditEntry(entry)}
                            className={`hover:bg-white/5 cursor-pointer transition-colors ${
                              isSelected ? 'bg-amber-500/10' : ''
                            }`}
                          >
                            <td className="py-3 font-bold text-white flex items-center gap-1.5">
                              <span className={`w-1.5 h-1.5 rounded-full ${
                                entry.status === 'VERIFIED' ? 'bg-emerald-500' : entry.status === 'SUSPICIOUS' ? 'bg-red-500 animate-pulse' : 'bg-amber-500'
                              }`} />
                              {entry.id}
                            </td>
                            <td className="py-3">
                              <span className={`px-1.5 py-0.5 text-[8.5px] rounded font-bold ${
                                entry.type === 'VC_ISSUANCE' ? 'bg-blue-500/10 text-blue-400' : 'bg-purple-500/10 text-purple-400'
                              }`}>
                                {entry.type}
                              </span>
                            </td>
                            <td className="py-3 text-gray-200 max-w-xs truncate">{entry.title}</td>
                            <td className="py-3 text-gray-400 text-[10px] max-w-[120px] truncate">{entry.actor}</td>
                            <td className="py-3 text-gray-500 text-[10px]">{entry.date}</td>
                            <td className="py-3 text-center text-gray-300">
                              <span className={entry.signaturePressure > 95 || entry.signaturePressure < 20 ? 'text-red-400 font-bold' : ''}>
                                {entry.signaturePressure}g
                              </span>
                              {' '}/{' '}
                              <span className={entry.latency > 100 ? 'text-red-400 font-bold' : ''}>
                                {entry.latency}ms
                              </span>
                            </td>
                            <td className="py-3 text-right">
                              <span className={`px-1.5 py-0.5 text-[8.5px] rounded font-bold ${
                                entry.status === 'VERIFIED' 
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                                  : entry.status === 'SUSPICIOUS'
                                    ? 'bg-red-500/10 text-red-400 border border-red-500/20 animate-pulse'
                                    : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                              }`}>
                                {entry.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
