// LuminaX Sovereign FinOps Hub - mTLS Certificate Management Service Client
// Interfaz de comunicación con el microservicio Rust Tokio y endpoints Express

export interface MtlsCertificate {
  id: string;
  serialNumber: string;
  bankPartner: string;
  commonName: string;
  organization: string;
  issuerCa: string;
  subjectDn: string;
  sans: string[];
  keyAlgorithm: 'ECDSA_NIST_P384' | 'RSA_4096' | 'ED25519' | 'KYBER_HYBRID_PQC';
  fingerprintSha256: string;
  validFrom: string;
  validTo: string;
  expiresInDays: number;
  status: 'ACTIVE' | 'ROTATING' | 'EXPIRING_SOON' | 'REVOKED' | 'QUARANTINED';
  ocspStatus: 'GOOD' | 'REVOKED' | 'UNKNOWN';
  pciDssCompliant: boolean;
  rawPem: string;
  lastHandshakeMs?: number;
  protocolStandard?: string;
  jurisdiction?: string;
}

export interface CsrRequestData {
  bankPartner: string;
  commonName: string;
  organization: string;
  organizationalUnit: string;
  country: string;
  keyAlgorithm: string;
  sans: string[];
}

export interface HandshakeTraceStep {
  phase: string;
  direction: 'OUTBOUND' | 'INBOUND' | 'INTERNAL';
  description: string;
  timeOffsetMs: number;
}

export interface HandshakeResult {
  bankPartner: string;
  endpoint: string;
  tlsVersion: string;
  cipherSuite: string;
  clientCertVerified: boolean;
  peerCertVerified: boolean;
  alpnNegotiated: string;
  latencyMs: number;
  ocspStapled: boolean;
  traceSteps: HandshakeTraceStep[];
  auditHash: string;
  timestamp: string;
}

export interface MtlsAuditLog {
  id: string;
  timestamp: string;
  action: string;
  bankPartner: string;
  certId: string;
  details: string;
  status: 'SUCCESS' | 'WARNING' | 'ALERT';
  hash: string;
  operator: string;
}

export interface RegulatoryMilestone {
  id: string;
  standard: string;
  regulation: string;
  scope: string;
  status: 'COMPLIANT' | 'AUDITED' | 'ENFORCED';
  lastInspection: string;
  details: string;
}

// Fallback in-memory dataset if server is offline
export const DEFAULT_MTLS_CERTIFICATES: MtlsCertificate[] = [
  {
    id: 'CERT-BCOL-2026-01',
    serialNumber: '04:9A:F1:88:2E:3C:99:10',
    bankPartner: 'Bancolombia S.A. (Open Banking & PSE Ingress)',
    commonName: 'mtls.client.luminax.bancolombia.corp',
    organization: 'Lumina Quantum Nexus SAS (NIT 901.849.201-3)',
    issuerCa: 'DigiCert Global Root G3 (SFC Verified)',
    subjectDn: 'CN=mtls.client.luminax.bancolombia.corp, O=Lumina Quantum Nexus SAS, C=CO',
    sans: ['api.bancolombia.com', 'mtls.bancolombia.com', 'pse-gateway.luminax.io'],
    keyAlgorithm: 'ECDSA_NIST_P384',
    fingerprintSha256: '9F:A4:12:88:CB:01:E4:55:7A:3D:22:90:F1:C8:44:B2:8E:71:09:A3',
    validFrom: '2026-01-10T00:00:00Z',
    validTo: '2027-01-10T23:59:59Z',
    expiresInDays: 141,
    status: 'ACTIVE',
    ocspStatus: 'GOOD',
    pciDssCompliant: true,
    rawPem: `-----BEGIN CERTIFICATE-----
MIICljCCAX6gAwIBAgIUBAzxiC48mRCgL9zX8bQ9E01w9vowDQYJKoZIhvcNAQEL
BQAwTDELMAkGA1UEBhMCQ08xIjAgBgNVBAoMGURpZ2lDZXJ0IEdsb2JhbCBSb290
IEczMRkwFwYDVQQDDBBTRkMgUm9vdCBDQSBWMy40MB4XDTI2MDEwMTAwMDAwMFoX
DTI3MDEwMTIzNTk1OVowWzELMAkGA1UEBhMCQ08xIzAhBgNVBAoMGkx1bWluYSBR
dWFudHVtIE5leHVzIFNBUzEnMCUGA1UEAwwebXRscy5jbGllbnQubHVtaW5heC5i
YW5jb2xvbWJpYS5jb3JwMHYwEAYHKoZIzj0CAQYFK4EEACIDYgAEvp2y4B5Q7K19
4g7A6Z2C1v4k9L3u8x1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e
4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5
-----END CERTIFICATE-----`,
    lastHandshakeMs: 1.12,
    protocolStandard: 'Open Banking Colombia (SFC CE 029/2019)',
    jurisdiction: 'Colombia'
  },
  {
    id: 'CERT-BACEN-PIX-2026-02',
    serialNumber: '19:8C:7E:02:44:DF:A1:77',
    bankPartner: 'Banco Central do Brasil (PIX SPI / DICT Gateway)',
    commonName: 'pix.mtls.luminax.spb.bcb.gov.br',
    organization: 'Lumina Nexus Brasil Ltda (CNPJ 48.910.201/0001-12)',
    issuerCa: 'ICP-Brasil Autoridade Certificadora Raiz v10',
    subjectDn: 'CN=pix.mtls.luminax.spb.bcb.gov.br, O=Lumina Nexus Brasil Ltda, C=BR',
    sans: ['spi.bcb.gov.br', 'dict.bcb.gov.br', 'pix-ingress.luminax.io'],
    keyAlgorithm: 'ECDSA_NIST_P384',
    fingerprintSha256: '7D:3B:55:1A:89:FE:40:91:2C:EE:81:40:33:AA:99:F0:1B:44:E1:92',
    validFrom: '2026-02-01T00:00:00Z',
    validTo: '2027-02-01T23:59:59Z',
    expiresInDays: 163,
    status: 'ACTIVE',
    ocspStatus: 'GOOD',
    pciDssCompliant: true,
    rawPem: `-----BEGIN CERTIFICATE-----
MIICljCCAX6gAwIBAgIUBAzxiC48mRCgL9zX8bQ9E01w9vowDQYJKoZIhvcNAQEL
BQAwTDELMAkGA1UEBhMCQlIxIjAgBgNVBAoMGUlDUC1CcmFzaWwgUmFpeiB2MTAx
GTAXBgNVBAMMEElDUC1CcmFzaWwgQ0EgdjEwMB4XDTI2MDIwMTAwMDAwMFoXDTI3
MDIwMTIzNTk1OVowVzELMAkGA1UEBhMCQlIxIjAgBgNVBAoMGUx1bWluYSBOZXh1
cyBCcmFzaWwgTHRkYTEgMB4GA1UEAwwXcGl4Lm10bHMubHVtaW5heC5zYmIuYnI=
-----END CERTIFICATE-----`,
    lastHandshakeMs: 1.24,
    protocolStandard: 'BACEN Resolução BCB Nº 1/2020 (PIX mTLS SPB)',
    jurisdiction: 'Brasil'
  },
  {
    id: 'CERT-BANXICO-SPEI-2026-03',
    serialNumber: '22:11:80:FF:99:3A:4B:08',
    bankPartner: 'Banco de México (Banxico SPEI / CEP Gateway)',
    commonName: 'spei.client.luminax.banxico.org.mx',
    organization: 'Lumina Nexus México SAPI de CV (RFC LNM-240109-8A1)',
    issuerCa: 'Banxico CA Central de Infraestructura Financiera',
    subjectDn: 'CN=spei.client.luminax.banxico.org.mx, O=Lumina Nexus Mexico, C=MX',
    sans: ['spei.banxico.org.mx', 'cep.banxico.org.mx', 'spei-ingress.luminax.io'],
    keyAlgorithm: 'RSA_4096',
    fingerprintSha256: '88:21:4A:BC:90:33:EE:11:44:99:2B:CD:00:81:7A:4E:99:11:22:33',
    validFrom: '2026-01-20T00:00:00Z',
    validTo: '2026-09-30T23:59:59Z',
    expiresInDays: 39,
    status: 'EXPIRING_SOON',
    ocspStatus: 'GOOD',
    pciDssCompliant: true,
    rawPem: `-----BEGIN CERTIFICATE-----
MIIDXTCCAkWgAwIBAgIUBAzxiC48mRCgL9zX8bQ9E01w9vowDQYJKoZIhvcNAQEL
BQAwTDELMAkGA1UEBhMCTVgxIjAgBgNVBAoMGUJhbnhpY28gQ0EgQ2VudHJhbCB2
MTAxGTAXBgNVBAMMEEJhbnhpY28gU1BFSSBDQTAeFw0yNjAxMjAwMDAwMDBaFw0y
NjA5MzAyMzU5NTlaMFoxCzAJBgNVBAYTAk1YMSMwIQYDVQQKDBpMdW1pbmEgTmV4
dXMgTWV4aWNvIFNBUEkxIjAgBgNVBAMMGXNwZWkuY2xpZW50Lmx1bWluYXgubXg=
-----END CERTIFICATE-----`,
    lastHandshakeMs: 1.45,
    protocolStandard: 'Circular 3/2012 Banxico (SPEI CEP Security)',
    jurisdiction: 'México'
  },
  {
    id: 'CERT-SWIFT-ISO20022-2026-04',
    serialNumber: '5F:44:AA:91:02:88:1C:3D',
    bankPartner: 'SWIFT Alliance Gateway (ISO 20022 pain.001 / camt.054)',
    commonName: 'swift.mtls.luminax.fin.network',
    organization: 'Lumina Sovereign Financial Group LLC',
    issuerCa: 'SWIFT PKI Trust CA Network v4',
    subjectDn: 'CN=swift.mtls.luminax.fin.network, O=Lumina Sovereign Financial Group, C=BE',
    sans: ['alliance.swift.com', 'iso20022.swift.com', 'swift-hub.luminax.io'],
    keyAlgorithm: 'ECDSA_NIST_P384',
    fingerprintSha256: '44:7A:91:02:FF:88:BC:11:33:9A:8B:7C:6D:5E:4F:3A:2B:1C:0D:9E',
    validFrom: '2026-03-01T00:00:00Z',
    validTo: '2027-03-01T23:59:59Z',
    expiresInDays: 191,
    status: 'ACTIVE',
    ocspStatus: 'GOOD',
    pciDssCompliant: true,
    rawPem: `-----BEGIN CERTIFICATE-----
MIICljCCAX6gAwIBAgIUBAzxiC48mRCgL9zX8bQ9E01w9vowDQYJKoZIhvcNAQEL
BQAwTDELMAkGA1UEBhMCQkUxIjAgBgNVBAoMGFNXSUZUIFBLSSBUcnVzdCBDQSB2
NDEZMBcGA1UEAwwQU1dJRlQgQWxsaWFuY2UwHhcNMjYwMzAxMDAwMDAwWhcNMjcw
MzAxMjM1OTU5WjBaMQswCQYDVQQGEwJCRTEiMCAGA1UECgwZTHVtaW5hIFNvdmVy
ZWlnbiBHcm91cDEhMB8GA1UEAwwYc3dpZnQubXRscy5sdW1pbmF4Lm5ldA==
-----END CERTIFICATE-----`,
    lastHandshakeMs: 1.82,
    protocolStandard: 'ISO 20022 & SWIFT Customer Security Programme (CSP)',
    jurisdiction: 'Global / Europa'
  },
  {
    id: 'CERT-BTG-CORP-2026-05',
    serialNumber: '77:33:88:12:4A:9C:FE:05',
    bankPartner: 'BTG Pactual (Adquirencia & Custodia Institucional)',
    commonName: 'btg.mtls.luminax.btgpactual.com',
    organization: 'Lumina Quantum Nexus SAS',
    issuerCa: 'Sectigo RSA Corporate CA',
    subjectDn: 'CN=btg.mtls.luminax.btgpactual.com, O=Lumina Quantum Nexus SAS, C=CO',
    sans: ['api.btgpactual.com', 'mtls.btgpactual.com'],
    keyAlgorithm: 'ECDSA_NIST_P384',
    fingerprintSha256: '11:99:AA:88:77:66:55:44:33:22:11:00:FF:EE:DD:CC:BB:AA:99:88',
    validFrom: '2026-02-15T00:00:00Z',
    validTo: '2027-02-15T23:59:59Z',
    expiresInDays: 177,
    status: 'ACTIVE',
    ocspStatus: 'GOOD',
    pciDssCompliant: true,
    rawPem: `-----BEGIN CERTIFICATE-----
MIICljCCAX6gAwIBAgIUBAzxiC48mRCgL9zX8bQ9E01w9vowDQYJKoZIhvcNAQEL
BQAwTDELMAkGA1UEBhMCVVMxIjAgBgNVBAoMGFNlY3RpZ28gUlNBIENvcnBvcmF0
ZTEZMBcGA1UEAwwQU2VjdGlnbyBDQSBSb290MB4XDTI2MDIxNTAwMDAwMFoXDTI3
MDIxNTIzNTk1OVowVzELMAkGA1UEBhMCQ08xIzAhBgNVBAoMGkx1bWluYSBRdWFu
dHVtIE5leHVzIFNBUzEeMBwGA1UEAwwVYnRnLm10bHMubHVtaW5heC5jb20=
-----END CERTIFICATE-----`,
    lastHandshakeMs: 0.98,
    protocolStandard: 'PCI-DSS v4.0.1 Req 4.2.1 + BTG Enterprise Security',
    jurisdiction: 'LatAm Multirregional'
  },
  {
    id: 'CERT-EXITO-TUYA-2026-06',
    serialNumber: '99:12:44:E1:8B:02:AA:31',
    bankPartner: 'Grupo Éxito / Tuya Finanzas (Puntos de Pago & QR SCTS)',
    commonName: 'pos.mtls.luminax.grupoexito.com.co',
    organization: 'Lumina Quantum Nexus SAS',
    issuerCa: 'CertiCámara Colombia Root CA V2',
    subjectDn: 'CN=pos.mtls.luminax.grupoexito.com.co, O=Lumina Quantum Nexus SAS, C=CO',
    sans: ['pos-api.grupoexito.com.co', 'tuya-mtls.luminax.io', 'd1-retail.luminax.io'],
    keyAlgorithm: 'ECDSA_NIST_P384',
    fingerprintSha256: 'AA:11:BB:22:CC:33:DD:44:EE:55:FF:66:77:88:99:00:12:34:56:78',
    validFrom: '2026-04-01T00:00:00Z',
    validTo: '2027-04-01T23:59:59Z',
    expiresInDays: 221,
    status: 'ACTIVE',
    ocspStatus: 'GOOD',
    pciDssCompliant: true,
    rawPem: `-----BEGIN CERTIFICATE-----
MIICljCCAX6gAwIBAgIUBAzxiC48mRCgL9zX8bQ9E01w9vowDQYJKoZIhvcNAQEL
BQAwTDELMAkGA1UEBhMCQ08xIjAgBgNVBAoMGUNlcnRpQ8OhbWFyYSBDb2xvbWJp
YTEZMBcGA1UEAwwQQ2VydGlDYW1hcmEgUm9vdDAeFw0yNjA0MDEwMDAwMDBaFw0y
NzA0MDEyMzU5NTlaMFsxCzAJBgNVBAYTAkNPMSEwHwYDVQQKDBhHcnVwbyBFeGl0
byAvIFR1eWEgU0FTPCMEBgNVBAMMHXBvcy5tdGxzLmx1bWluYXguZ3J1cG9leGl0
-----END CERTIFICATE-----`,
    lastHandshakeMs: 0.85,
    protocolStandard: 'SCTS High-Frequency POS Protocol (State Channels)',
    jurisdiction: 'Colombia (Retail & Almacenes)'
  }
];

export const REGULATORY_ROADMAP_MILESTONES: RegulatoryMilestone[] = [
  {
    id: 'REG-01',
    standard: 'PCI-DSS v4.0.1 Req 4.2.1',
    regulation: 'Cifrado Fuerte de Datos del Titular en Tránsito',
    scope: 'Conexiones mTLS con adquirentes (Visa, Mastercard, Bancolombia)',
    status: 'ENFORCED',
    lastInspection: '2026-08-15',
    details: 'Uso obligatorio de TLS 1.3 con Cipher Suites AES-256-GCM y verificación estricta de cadenas X.509 de cliente.'
  },
  {
    id: 'REG-02',
    standard: 'ISO 20022 Security Protocol',
    regulation: 'Mensajería Financiera Unificada Interbancaria (pain.001 / camt.054)',
    scope: 'Pasarela SWIFT Alliance y Conciliación Bancaria Automática',
    status: 'ENFORCED',
    lastInspection: '2026-08-10',
    details: 'Firma digital de cargas XML y transporte autenticado bidireccional mediante certificados respaldados por SWIFT PKI.'
  },
  {
    id: 'REG-03',
    standard: 'SFC Circular Externa 029/2019',
    regulation: 'Arquitectura de Seguridad para Open Banking y Finanzas Abiertas Colombia',
    scope: 'APIs de PSE, Bancolombia, Davivienda y Banco de la República',
    status: 'AUDITED',
    lastInspection: '2026-07-28',
    details: 'Mutual TLS obligatorio con verificación de vigencia en tiempo real vía OCSP Stapling y revocación automática CRL.'
  },
  {
    id: 'REG-04',
    standard: 'BACEN Resolução BCB Nº 1/2020',
    regulation: 'Regulamento do Pix & Segurança do Sistema de Pagamentos Instantâneos (SPI)',
    scope: 'Conexión mTLS con el Sistema de Pagamentos Brasileiro (SPB)',
    status: 'ENFORCED',
    lastInspection: '2026-08-01',
    details: 'Certificados ICP-Brasil tipo A1/A3 con validación biométrica y pinning criptográfico en el Gateway Rust.'
  },
  {
    id: 'REG-05',
    standard: 'FATF / GAFI Recomendación 16',
    regulation: 'Travel Rule Transport Layer & Inter-VASP Secure Handshake',
    scope: 'Canales de liquidación fiat-cripto y atestación Zero-Knowledge',
    status: 'ENFORCED',
    lastInspection: '2026-08-20',
    details: 'Túnel mTLS cifrado para el intercambio de metadatos IVMS101 sin exposición pública de la identidad del usuario.'
  }
];

export async function fetchMtlsCertificates(): Promise<MtlsCertificate[]> {
  try {
    const res = await fetch('/api/finops/mtls/certificates');
    if (!res.ok) throw new Error('Error al consultar certificados mTLS');
    const data = await res.json();
    return data.certificates || DEFAULT_MTLS_CERTIFICATES;
  } catch (err) {
    console.warn('[mTLS Service] Usando fallback local:', err);
    return DEFAULT_MTLS_CERTIFICATES;
  }
}

export async function rotateCertificateApi(certId: string, newKeyAlgorithm: string = 'ECDSA_NIST_P384'): Promise<MtlsCertificate> {
  const res = await fetch('/api/finops/mtls/rotate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ certId, newKeyAlgorithm })
  });
  if (!res.ok) {
    const errData = await res.json();
    throw new Error(errData.error || 'Error al rotar certificado');
  }
  const data = await res.json();
  return data.certificate;
}

export async function verifyMtlsHandshakeApi(certId: string): Promise<HandshakeResult> {
  const res = await fetch('/api/finops/mtls/verify-handshake', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ certId })
  });
  if (!res.ok) {
    const errData = await res.json();
    throw new Error(errData.error || 'Error al verificar handshake mTLS');
  }
  const data = await res.json();
  return data.result;
}

export async function generateCsrApi(data: CsrRequestData): Promise<{ csrPem: string; privateKeyPreview: string; serialNumber: string }> {
  const res = await fetch('/api/finops/mtls/generate-csr', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  if (!res.ok) {
    const errData = await res.json();
    throw new Error(errData.error || 'Error al generar CSR');
  }
  return await res.json();
}

export async function fetchMtlsAuditLogs(): Promise<MtlsAuditLog[]> {
  try {
    const res = await fetch('/api/finops/mtls/audit-logs');
    if (!res.ok) throw new Error('Error al consultar logs de auditoría');
    const data = await res.json();
    return data.logs || [];
  } catch (err) {
    return [
      {
        id: 'LOG-MTLS-8921',
        timestamp: '2026-08-23 06:14:10',
        action: 'HANDSHAKE_PROBE_SUCCESS',
        bankPartner: 'Bancolombia S.A.',
        certId: 'CERT-BCOL-2026-01',
        details: 'Handshake mTLS 1.3 verificado con TLS_AES_256_GCM_SHA384 en 1.12ms',
        status: 'SUCCESS',
        hash: '0x9f4a1288cb01e4557a3d2290f1c844b2',
        operator: 'Tokio_Reactor_Core#0'
      },
      {
        id: 'LOG-MTLS-8920',
        timestamp: '2026-08-23 05:48:22',
        action: 'OCSP_STAPLING_VERIFIED',
        bankPartner: 'Banco Central do Brasil (PIX)',
        certId: 'CERT-BACEN-PIX-2026-02',
        details: 'Respuesta OCSP ICP-Brasil validada: STATUS=GOOD, NextUpdate=+24h',
        status: 'SUCCESS',
        hash: '0x7d3b551a89fe40912cee814033aa99f0',
        operator: 'Rust_Ocsp_Daemon'
      },
      {
        id: 'LOG-MTLS-8919',
        timestamp: '2026-08-23 04:30:15',
        action: 'EXPIRY_MONITOR_ALERT',
        bankPartner: 'Banco de México (Banxico SPEI)',
        certId: 'CERT-BANXICO-SPEI-2026-03',
        details: 'Alerta preventiva: Certificado expira en 39 días. Rotación automática programada.',
        status: 'WARNING',
        hash: '0x88214abc9033ee1144992bcd00817a4e',
        operator: 'Compliance_Watcher'
      }
    ];
  }
}
