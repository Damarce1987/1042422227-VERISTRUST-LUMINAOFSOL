/**
 * LuminaX Sovereign Core & APOL Nexus Canonical Default State
 * Used as reliable immediate state and robust fallback during cold starts or network blips.
 */

export const DEFAULT_APOL_DATA = {
  peakTpsTested: 8500,
  currentTps: 3420,
  sub120MsLatencyGuaranteed: true,
  avgLatencyMs: 64.2,
  totalChannels: 4,
  totalCapacityUSD: 1650000,
  channels: [
    {
      id: "APOL-CHN-001",
      partyA: "did:w3c:lumina-bogota-anchor",
      partyB: "did:w3c:ibm-london-partner",
      capacityUSD: 500000,
      balanceA: 285400,
      balanceB: 214600,
      status: "OPEN" as const,
      txCount: 14920,
      avgLatencyMs: 64.2,
      lastRebalance: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: "APOL-CHN-002",
      partyA: "did:w3c:lumina-bogota-anchor",
      partyB: "did:w3c:siigo-colombia-gateway",
      capacityUSD: 250000,
      balanceA: 194000,
      balanceB: 56000,
      status: "OPEN" as const,
      txCount: 8430,
      avgLatencyMs: 82.5,
      lastRebalance: new Date(Date.now() - 7200000).toISOString()
    },
    {
      id: "APOL-CHN-003",
      partyA: "did:w3c:lumina-bogota-anchor",
      partyB: "did:w3c:neon-serverless-fintech",
      capacityUSD: 750000,
      balanceA: 412000,
      balanceB: 338000,
      status: "OPEN" as const,
      txCount: 32910,
      avgLatencyMs: 48.1,
      lastRebalance: new Date(Date.now() - 1800000).toISOString()
    },
    {
      id: "APOL-CHN-004",
      partyA: "did:w3c:lumina-bogota-anchor",
      partyB: "did:w3c:qdrant-vector-arbitrage",
      capacityUSD: 150000,
      balanceA: 95000,
      balanceB: 55000,
      status: "REBALANCING" as const,
      txCount: 4110,
      avgLatencyMs: 112.4,
      lastRebalance: new Date(Date.now() - 600000).toISOString()
    }
  ],
  reinforcementLearningPolicy: {
    agent: "Q-Learning APOL Actor-Critic v4",
    rebalanceThresholdPercent: 15,
    gasSavingsPercentage: 91.4,
    nextRebalanceEstimate: "18 mins"
  }
};

export const DEFAULT_PRIVACY_STATE = {
  activeSessions: 4,
  volatileBytesUsed: 14208,
  zeroBytesResidualTmp: true,
  lastPurgeTimestamp: new Date().toISOString(),
  telemetryEchosProcessed: 128490,
  operatorCognitiveStrain: 28,
  frequencyFilter: {
    alphaBandHz: 10.5,
    thetaBandHz: 6.2,
    gammaBandHz: 42.0,
    attenuationDb: -18,
    cognitiveLimitKEventsPerSec: 15.0,
    zenModeActive: false,
    autoThrottleEnabled: true,
    cognitiveHealthScore: 94
  }
};

export const DEFAULT_GOVERNANCE_DATA = {
  eyesOfTheAngel: {
    status: "ACTIVE_MONITORING",
    auditedKafkaTopics: [
      "apol.channels.transfers",
      "governance.w3c.did-verification",
      "mirror.privacy.zero-state",
      "dian.cufe.radian-events",
      "optimus.circuit-breaker.heartbeat"
    ],
    streamLogs: [
      {
        offset: 1014,
        topic: "apol.channels.transfers",
        key: "APOL-CHN-001",
        senderDid: "did:w3c:lumina-bogota-anchor",
        zkpProofValid: true,
        didSignatureValid: true,
        timestamp: new Date(Date.now() - 60000).toISOString(),
        payloadType: "OFF_CHAIN_ELASTIC_SETTLEMENT",
        hash: "e7c41b8a9201f8d4bb9801ac1192804f"
      },
      {
        offset: 1013,
        topic: "dian.cufe.radian-events",
        key: "SETP-9900143",
        senderDid: "did:w3c:siigo-colombia-gateway",
        zkpProofValid: true,
        didSignatureValid: true,
        timestamp: new Date(Date.now() - 120000).toISOString(),
        payloadType: "CUFE_SHA256_STAMP",
        hash: "a4901f4c3902eb8001cbfa9012389140"
      },
      {
        offset: 1012,
        topic: "governance.w3c.did-verification",
        key: "did:w3c:user-cmendoza-77a",
        senderDid: "did:w3c:tecnoandina-col",
        zkpProofValid: true,
        didSignatureValid: true,
        timestamp: new Date(Date.now() - 180000).toISOString(),
        payloadType: "ZKP_IDENTITY_ASSERTION",
        hash: "f10924be7601aa893901bde019283719"
      }
    ],
    zkpVerificationRate: "100.0%",
    didSignatureIntegrity: "VERIFIED"
  },
  optimusPrime: {
    circuitBreakerStatus: "SECURED_OPERATIONAL" as const,
    anomaliesMitigated24h: 17,
    activeQuarantines: [] as string[],
    autoContainmentPolicy: "ACTIVE_ZERO_TRUST",
    lastHeartbeat: new Date().toISOString()
  }
};

export const DEFAULT_DIAN_DATA = {
  resolucion: "Resolución 000240 de 2026 (DIAN Colombia)",
  soapConnector: "Aethelgard Nexus WSDL Client (Mutual TLS + Hardware Security Module)",
  totalInvoices: 4,
  uiafAlertsCount: 2,
  invoices: [
    {
      invoiceNumber: "SETP-9900140",
      nitEmisor: "900.542.891-3",
      nitAdquiriente: "830.119.450-2",
      valFactura: 149.50,
      valIva: 28.41,
      valOtroImp: 0,
      valTotal: 177.91,
      claveTecnica: "C1A9E-T3CN1C4-D14N-2026-R3S000240",
      fechaEmision: new Date().toISOString().replace('T', ' ').substring(0, 19),
      cufeSha256: "8e92a01948ba91c0e928f01b9a8471928e0192ab479201cb49019284102948bb",
      qrPayload: "NumFac=SETP-9900140&NitOfe=900.542.891-3&ValTot=177.91",
      estadoDian: "VALIDADA_PREVIO",
      resolucion: "000240_2026",
      alertaUiaf: {
        tipo: "UMBRAL_150_USD",
        montoUSD: 149.50,
        nivelRiesgo: "MEDIO",
        recomendacionRos: "Operación en umbral $150 USD: Requiere verificación biométrica de remitente y firma DID W3C."
      }
    },
    {
      invoiceNumber: "SETP-9900141",
      nitEmisor: "900.542.891-3",
      nitAdquiriente: "830.119.450-2",
      valFactura: 450.00,
      valIva: 85.50,
      valOtroImp: 0,
      valTotal: 535.50,
      claveTecnica: "C1A9E-T3CN1C4-D14N-2026-R3S000240",
      fechaEmision: new Date(Date.now() - 3600000).toISOString().replace('T', ' ').substring(0, 19),
      cufeSha256: "91bfa0192849ba820194ac10928bb81920acbb81920491028371982049182371",
      qrPayload: "NumFac=SETP-9900141&NitOfe=900.542.891-3&ValTot=535.50",
      estadoDian: "VALIDADA_PREVIO",
      resolucion: "000240_2026",
      alertaUiaf: {
        tipo: "UMBRAL_450_USD",
        montoUSD: 450.00,
        nivelRiesgo: "CRITICO",
        recomendacionRos: "Operación en umbral $450 USD: Detección preventiva de estructuración. Reporte ROS automático generado."
      }
    },
    {
      invoiceNumber: "SETP-9900142",
      nitEmisor: "900.542.891-3",
      nitAdquiriente: "830.119.450-2",
      valFactura: 1250.00,
      valIva: 237.50,
      valOtroImp: 0,
      valTotal: 1487.50,
      claveTecnica: "C1A9E-T3CN1C4-D14N-2026-R3S000240",
      fechaEmision: new Date(Date.now() - 7200000).toISOString().replace('T', ' ').substring(0, 19),
      cufeSha256: "10984ba019284719280491bfae019284bbac019284719284102948bb81920384",
      qrPayload: "NumFac=SETP-9900142&NitOfe=900.542.891-3&ValTot=1487.50",
      estadoDian: "VALIDADA_PREVIO",
      resolucion: "000240_2026",
      alertaUiaf: null
    },
    {
      invoiceNumber: "SETP-9900143",
      nitEmisor: "900.542.891-3",
      nitAdquiriente: "830.119.450-2",
      valFactura: 152.00,
      valIva: 28.88,
      valOtroImp: 0,
      valTotal: 180.88,
      claveTecnica: "C1A9E-T3CN1C4-D14N-2026-R3S000240",
      fechaEmision: new Date(Date.now() - 10800000).toISOString().replace('T', ' ').substring(0, 19),
      cufeSha256: "3901bfa8290192847192049102837198204918237191bfa0192849ba820194ac",
      qrPayload: "NumFac=SETP-9900143&NitOfe=900.542.891-3&ValTot=180.88",
      estadoDian: "VALIDADA_PREVIO",
      resolucion: "000240_2026",
      alertaUiaf: {
        tipo: "UMBRAL_150_USD",
        montoUSD: 152.00,
        nivelRiesgo: "MEDIO",
        recomendacionRos: "Operación en umbral $150 USD: Requiere verificación biométrica de remitente y firma DID W3C."
      }
    }
  ]
};

export const DEFAULT_B2B_DATA = {
  companies: [
    {
      id: "COMP-001",
      nit: "900.542.891-3",
      name: "TecnoAndina Logística S.A.S.",
      sector: "Fintech & Distribución",
      contactEmail: "operaciones@tecnoandina.co",
      phone: "+57 (601) 320-9400",
      apolStatus: "INTEGRADO_RL" as const,
      dianCompliance: "AL_DIA" as const,
      monthlyVolumeUSD: 184500,
      did: "did:w3c:tecnoandina-col",
      createdAt: "2026-01-15T08:00:00Z"
    },
    {
      id: "COMP-002",
      nit: "830.119.450-2",
      name: "BioQuantum Labs Colombia",
      sector: "Biotecnología & Análisis Molecular",
      contactEmail: "compliance@bioquantum.org",
      phone: "+57 (604) 448-2121",
      apolStatus: "INTEGRADO_RL" as const,
      dianCompliance: "AL_DIA" as const,
      monthlyVolumeUSD: 340000,
      did: "did:w3c:bioquantum-medellin",
      createdAt: "2026-02-01T10:30:00Z"
    },
    {
      id: "COMP-003",
      nit: "901.884.210-9",
      name: "Aethelgard Nexus Trade Corp",
      sector: "Custodia HSM & Infraestructura",
      contactEmail: "hsm-support@aethelgard.io",
      phone: "+57 (601) 745-8890",
      apolStatus: "INTEGRADO_RL" as const,
      dianCompliance: "ALERTA_UIAF" as const,
      monthlyVolumeUSD: 890000,
      did: "did:w3c:aethelgard-nexus-latam",
      createdAt: "2026-02-20T14:15:00Z"
    },
    {
      id: "COMP-004",
      nit: "900.993.441-1",
      name: "Superconductores & Chips del Caribe S.A.S.",
      sector: "Superconductores, Chips & Reciclaje Tecnológico",
      contactEmail: "chips@superconductorescaribe.com",
      phone: "+57 (605) 385-1122",
      apolStatus: "EN_ONBOARDING" as const,
      dianCompliance: "AL_DIA" as const,
      monthlyVolumeUSD: 45000,
      did: "did:w3c:chips-caribe-baq",
      createdAt: "2026-03-05T09:00:00Z"
    }
  ],
  contacts: [
    {
      id: "CNT-001",
      companyId: "COMP-001",
      companyName: "TecnoAndina Logística S.A.S.",
      name: "Dra. Carolina Mendoza",
      role: "VP de Tesorería & Pagos APOL",
      email: "cmendoza@tecnoandina.co",
      w3cDid: "did:w3c:user-cmendoza-77a",
      zkpVerified: true,
      lastSeen: new Date().toISOString()
    },
    {
      id: "CNT-002",
      companyId: "COMP-002",
      companyName: "BioQuantum Labs Colombia",
      name: "Ing. Alejandro Restrepo",
      role: "Director de Cumplimiento ZKP",
      email: "arestrepo@bioquantum.org",
      w3cDid: "did:w3c:user-arestrepo-44b",
      zkpVerified: true,
      lastSeen: new Date().toISOString()
    },
    {
      id: "CNT-003",
      companyId: "COMP-003",
      companyName: "Aethelgard Nexus Trade Corp",
      name: "Valeria Santamaría",
      role: "Oficial de Cumplimiento UIAF / DIAN",
      email: "valeria@aethelgard.io",
      w3cDid: "did:w3c:user-valeria-89c",
      zkpVerified: true,
      lastSeen: new Date().toISOString()
    }
  ],
  calendarEvents: [
    {
      id: "EVT-001",
      companyId: "COMP-003",
      title: "Auditoría Automática DIAN Res. 000240 / CUFE",
      category: "DIAN_CIERRE" as const,
      date: "2026-09-20",
      time: "09:00 COT",
      location: "Aethelgard Nexus Virtual HSM Room",
      status: "PROGRAMADO" as const
    },
    {
      id: "EVT-002",
      title: "Inspección Ojos del Ángel sobre Tópicos Kafka APOL",
      category: "AUDITORIA_KAFKA" as const,
      date: "2026-09-22",
      time: "14:30 COT",
      location: "Cluster Kafka Partition 0..7",
      status: "PROGRAMADO" as const
    },
    {
      id: "EVT-003",
      companyId: "COMP-001",
      title: "Rebalanceo Elástico de Canales APOL Off-Chain (8,500 TPS)",
      category: "APOL_REBALANCE" as const,
      date: "2026-09-25",
      time: "18:00 COT",
      location: "Rust Microservice Core Engine",
      status: "PROGRAMADO" as const
    },
    {
      id: "EVT-004",
      companyId: "COMP-002",
      title: "Ceremonia de Pruebas ZKP & Descarte Volátil de Memoria",
      category: "ZKP_CEREMONY" as const,
      date: "2026-09-28",
      time: "11:00 COT",
      location: "Zero-Knowledge Enclave",
      status: "PROGRAMADO" as const
    }
  ],
  databaseEngine: "Neon PostgreSQL Serverless",
  orm: "Prisma ORM Client v5.19",
  activeConnections: 12,
  lastSync: new Date().toISOString()
};

/**
 * Resilient fetching helper with cached state & fallback support
 */
export async function resilientFetchJson<T>(
  url: string,
  storageKey: string,
  fallbackData: T,
  retries = 2
): Promise<T> {
  // Check local storage for existing valid state
  let cached: T = fallbackData;
  try {
    const raw = localStorage.getItem(storageKey);
    if (raw) {
      cached = JSON.parse(raw);
    }
  } catch (_) {}

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        if (json && (json.success === undefined || json.success === true)) {
          const payload = json.data !== undefined ? json.data : json;
          try {
            localStorage.setItem(storageKey, JSON.stringify(payload));
          } catch (_) {}
          return payload;
        }
      }
    } catch (err) {
      // Avoid printing console.error for expected transient server starts
      if (attempt === retries) {
        console.warn(`[APOL Nexus Resilient Fetch] Network unavailable for ${url}, retaining canonical state.`);
      } else {
        await new Promise(r => setTimeout(r, 400 * (attempt + 1)));
      }
    }
  }

  return cached;
}
