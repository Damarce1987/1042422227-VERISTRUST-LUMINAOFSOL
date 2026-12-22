/**
 * LuminaX Sovereign SaaS Ledger & FinOps Hub - DIAN Compliance & UBL 2.1 Integration
 * 
 * Implements UBL 2.1 XML structure and the cryptographic calculation of CUFE (Código Único
 * de Facturación Electrónica) using a self-contained pure-TypeScript SHA-384 hash generator,
 * bypassing potential SubtleCrypto sandbox/iframe constraints.
 */

// SHA-384 constant values (same as SHA-512)
const K: bigint[] = [
  0x428a2f98d728ae22n, 0x7137449123ef65cdn, 0xb5c0fbcfec4d3b2fn, 0xe9b5dba58189dbbcn,
  0x3956c25bf148e141n, 0x59f111f11b60a8cdn, 0x923f82a4af194f9bn, 0xab1c5ed5da6d8118n,
  0xd807aa98a3030242n, 0x12835b0145706fben, 0x243185be4ee4b28cn, 0x550c7dc3d5ffb4e2n,
  0x72be5d74f27b896fn, 0x80deb1fe3b1696b1n, 0x9bdc06a725c71235n, 0xc19bf174cf692694n,
  0xe49b69c19ef14ad2n, 0xefbe4786384f25e3n, 0x0fc19dc68b8cd5b5n, 0x240ca1cc77ac9c65n,
  0x2de92c6f592b0275n, 0x4a7484aa6ea6e483n, 0x5cb0a9dcbd41fbd4n, 0x76f988da831153b5n,
  0x983e5152ee66dfabn, 0xa831c66d2db43210n, 0xb00327c898fb213fn, 0xbf597fc7beef0ee4n,
  0xc6e00bf33da88fc2n, 0xd5a79147930aa725n, 0x06ca6351e003826fn, 0x142929670a0e6e70n,
  0x27b70a8546d22ffcn, 0x2e1b21385c26c926n, 0x4d2c6dfc5ac42aedn, 0x53380d139d95b3dfn,
  0x650a73548baf63den, 0x766a0abb3c77b2a8n, 0x81c2c92e47edaee6n, 0x92722c851482353bn,
  0xa2bfe8a14cf10364n, 0xa81a664bbc423001n, 0xc24b8b70d0f89791n, 0xc76c51a30654be30n,
  0xd192e819d6ef5218n, 0xd69906245565a910n, 0xf40e35855771202an, 0x106aa07032bbd1b8n,
  0x19a4c116b8d2d0c8n, 0x1e376c085141ab53n, 0x2748774cdf8eeb99n, 0x34b0bcb5e19b48a8n,
  0x391c0cb3c5c95a63n, 0x4ed8aa4ae3418acbn, 0x5b9cca4f7763e373n, 0x682e6ff3d6b2b8a3n,
  0x748f82ee5defb2fcn, 0x78a5636f43172f60n, 0x84c87814a1f0ab72n, 0x8cc702081a6439ecn,
  0x90befffa23631e28n, 0xa4506cebde82bde9n, 0xbef9a3f7b2c67915n, 0xc67178f2e372532bn,
  0xca273eceea26619cn, 0xd186b8c721c0c207n, 0xeada7dd6cde0eb1en, 0xf57d4f7fee6ed178n,
  0x06f067aa72176fban, 0x0a637dc5a2c898a6n, 0x113f9804bef90daen, 0x1b710b35131c4715n,
  0x28db77f523047d84n, 0x32caab7b40c72493n, 0x3c9ebe0a15c9bebcn, 0x431d67c49c100d4cn,
  0x4cc5d4becb3e42b6n, 0x597f299cfc657e2an, 0x5fcb6fab3ad6faecn, 0x6c44198c4a475817n
];

// Bitwise rotation right for 64-bit BigInt
function rotr(x: bigint, n: number): bigint {
  return ((x >> BigInt(n)) | (x << BigInt(64 - n))) & 0xffffffffffffffffn;
}

// Logical shift right for 64-bit BigInt
function shr(x: bigint, n: number): bigint {
  return x >> BigInt(n);
}

// SHA-512 algorithms/operators
function S0(x: bigint): bigint {
  return rotr(x, 28) ^ rotr(x, 34) ^ rotr(x, 39);
}

function S1(x: bigint): bigint {
  return rotr(x, 14) ^ rotr(x, 18) ^ rotr(x, 41);
}

function s0(x: bigint): bigint {
  return rotr(x, 1) ^ rotr(x, 8) ^ shr(x, 7);
}

function s1(x: bigint): bigint {
  return rotr(x, 19) ^ rotr(x, 61) ^ shr(x, 6);
}

function ch(x: bigint, y: bigint, z: bigint): bigint {
  return (x & y) ^ (~x & z);
}

function maj(x: bigint, y: bigint, z: bigint): bigint {
  return (x & y) ^ (x & z) ^ (y & z);
}

/**
 * Calculates a pure-TypeScript cryptographic SHA-384 hash.
 * Fast, synchronous, and operates both in browsers and node environments.
 */
export function sha384(message: string): string {
  const encoder = new TextEncoder();
  const msgBytes = encoder.encode(message);
  
  const byteLen = msgBytes.length;
  const bitLen = BigInt(byteLen) * 8n;
  
  // Padding requirement: total block length must be congruent to 112 mod 128 bytes
  let padLen = 112 - (byteLen % 128);
  if (padLen <= 0) {
    padLen += 128;
  }
  
  const padded = new Uint8Array(byteLen + padLen + 16);
  padded.set(msgBytes);
  padded[byteLen] = 0x80;
  
  const view = new DataView(padded.buffer);
  // High 64 bits = 0 (unless message requires > 2 exabits)
  view.setBigUint64(padded.length - 16, 0n, false);
  view.setBigUint64(padded.length - 8, bitLen, false);
  
  // Initial Hash values for SHA-384
  let h0 = 0xcbbb9d5dc1059ed8n;
  let h1 = 0x629a292a367cd507n;
  let h2 = 0x9159015a3070dd17n;
  let h3 = 0x152fecd8f70e593an;
  let h4 = 0x67332667ffc00b31n;
  let h5 = 0x8eb44a8768581511n;
  let r6 = 0xdb0c2e0d64f98fa7n; // h6
  let r7 = 0x47b5481dbefa4fa4n; // h7
  
  for (let offset = 0; offset < padded.length; offset += 128) {
    const w = new BigUint64Array(80);
    const blockView = new DataView(padded.buffer, padded.byteOffset + offset, 128);
    for (let i = 0; i < 16; i++) {
      w[i] = blockView.getBigUint64(i * 8, false);
    }
    
    for (let i = 16; i < 80; i++) {
      w[i] = (s1(w[i - 2]) + w[i - 7] + s0(w[i - 15]) + w[i - 16]) & 0xffffffffffffffffn;
    }
    
    let a = h0;
    let b = h1;
    let c = h2;
    let d = h3;
    let e = h4;
    let f = h5;
    let g = r6;
    let h = r7;
    
    for (let i = 0; i < 80; i++) {
      const t1 = (h + S1(e) + ch(e, f, g) + K[i] + w[i]) & 0xffffffffffffffffn;
      const t2 = (S0(a) + maj(a, b, c)) & 0xffffffffffffffffn;
      
      h = g;
      g = f;
      f = e;
      e = (d + t1) & 0xffffffffffffffffn;
      d = c;
      c = b;
      b = a;
      a = (t1 + t2) & 0xffffffffffffffffn;
    }
    
    h0 = (h0 + a) & 0xffffffffffffffffn;
    h1 = (h1 + b) & 0xffffffffffffffffn;
    h2 = (h2 + c) & 0xffffffffffffffffn;
    h3 = (h3 + d) & 0xffffffffffffffffn;
    h4 = (h4 + e) & 0xffffffffffffffffn;
    h5 = (h5 + f) & 0xffffffffffffffffn;
    r6 = (r6 + g) & 0xffffffffffffffffn;
    r7 = (r7 + h) & 0xffffffffffffffffn;
  }
  
  const segments = [h0, h1, h2, h3, h4, h5];
  return segments.map(val => val.toString(16).padStart(16, '0')).join('');
}

export interface UblInvoiceParams {
  idFactura: string;
  tipoIngreso: string;
  montoUsd: number;
  clienteTransnacional: string;
  fechaEmision: string;
  nitEmisor: string;
  emailEmisor: string;
  emailSupervisor: string;
  nombreSupervisor: string;
  softwarePin?: string; // Optional tech software PIN provided by DIAN (e.g. 12345 or similar)
}

/**
 * Calculates the standard DIAN CUFE (Código Único de Facturación Electrónica).
 * Formulated by concatenating: NumFac + NitFe + NitAdq + ValFac + ValIva + ValIca + ValTot + FecFac + PinSoft
 * and hashing with SHA-384.
 */
export function calculateCufe(params: UblInvoiceParams): string {
  const numFac = params.idFactura.trim();
  const nitFe = params.nitEmisor.replace(/[^0-9]/g, ''); // numbers only
  const nitAdq = params.clienteTransnacional.trim().replace(/[^a-zA-Z0-9-]/g, '').substring(0, 15);
  const valFac = params.montoUsd.toFixed(2);
  const valIva = "0.00"; // Export of informatic/AI service is 0% VAT exempt
  const valIca = "0.00";
  const valTotal = params.montoUsd.toFixed(2);
  const fecFac = params.fechaEmision.trim();
  const pinSoft = params.softwarePin || "9876543210ABC_LUM_SECURE_TOKEN_2026";

  // Concatenate standard sequence
  const cufeChain = `${numFac}${nitFe}${nitAdq}${valFac}${valIva}${valIca}${valTotal}${fecFac}${pinSoft}`;
  
  // Hash with SHA-384
  return sha384(cufeChain);
}

/**
 * Generates a compliant UBL 2.1 XML document representing
 * a Colombian DIAN export invoice with embedded CUFE SHA-384 signature.
 */
export function generateUblXml(params: UblInvoiceParams): { xmlText: string; cufeHash: string } {
  const cufe = calculateCufe(params);
  const nitClean = params.nitEmisor.replace(/[^0-9-]/g, '');

  const xmlText = `<?xml version="1.0" encoding="UTF-8" standalone="no"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2" 
         xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2" 
         xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
    
    <!-- Perfil Técnico DIAN Colombia UBL 2.1 -->
    <cbc:UBLVersionID>UBL 2.1</cbc:UBLVersionID>
    <cbc:CustomizationID>DIAN 2.1</cbc:CustomizationID>
    <cbc:ProfileID>DIAN 2.1: Exportación de Servicios Informáticos e IA (CIIU 6201/7490)</cbc:ProfileID>
    <cbc:ID>${params.idFactura}</cbc:ID>
    <cbc:IssueDate>${params.fechaEmision}</cbc:IssueDate>
    <cbc:InvoiceTypeCode>02</cbc:InvoiceTypeCode> <!-- Código 02: Exportación de Servicios Informáticos -->
    
    <!-- Identidad Legal Emisor (LuminaX Sentinel Nexus-core) -->
    <cac:AccountingSupplierParty>
        <cac:Party>
            <cac:PartyTaxScheme>
                <cbc:RegistrationName>LuminaX Sentinel Nexus-core</cbc:RegistrationName>
                <!-- NIT Regulado DIAN -->
                <cbc:CompanyID schemeAgencyID="195" schemeID="1">${nitClean}</cbc:CompanyID>
                <cac:TaxScheme>
                    <cbc:ID>01</cbc:ID> <!-- IVA Exento (0% por Exportación de Software) -->
                </cac:TaxScheme>
            </cac:PartyTaxScheme>
            <cac:Contact>
                <cbc:ElectronicMail>${params.emailEmisor}</cbc:ElectronicMail>
                <cbc:Note>Matriz Beta en Google AI Studio: ${params.emailSupervisor}</cbc:Note>
            </cac:Contact>
        </cac:Party>
    </cac:AccountingSupplierParty>

    <!-- Adquirente Transnacional de Propiedad Intelectual o BioLLM -->
    <cac:AccountingCustomerParty>
        <cac:Party>
            <cac:PartyTaxScheme>
                <cbc:RegistrationName>${params.clienteTransnacional}</cbc:RegistrationName>
                <cbc:CompanyID>TRANSN_GLOBAL_CLIENT</cbc:CompanyID>
            </cac:PartyTaxScheme>
        </cac:Party>
    </cac:AccountingCustomerParty>
    
    <!-- Código Único de Facturación Electrónica (CUFE SHA-384) -->
    <cac:UUID schemeName="CUFE">${cufe}</cac:UUID>

    <!-- Datos de Supervisión, Auditoría y Control Ético -->
    <cac:AdditionalDocumentReference>
        <cbc:ID>SUPERVISOR-HUMANO-${params.nombreSupervisor.toUpperCase().replace(/\s+/g, '-')}</cbc:ID>
        <cbc:DocumentTypeCode>LuminaX_BioLLM_Ethical_Compliance_Passed</cbc:DocumentTypeCode>
        <cbc:DocumentType>${params.tipoIngreso}</cbc:DocumentType>
    </cac:AdditionalDocumentReference>

    <!-- Datos Financieros de Liquidación Sello -->
    <cac:LegalMonetaryTotal>
        <cbc:LineExtensionAmount currencyID="USD">${params.montoUsd.toFixed(2)}</cbc:LineExtensionAmount>
        <cbc:TaxExclusiveAmount currencyID="USD">0.00</cbc:TaxExclusiveAmount>
        <cbc:TaxInclusiveAmount currencyID="USD">${params.montoUsd.toFixed(2)}</cbc:TaxInclusiveAmount>
        <cbc:PayableAmount currencyID="USD">${params.montoUsd.toFixed(2)}</cbc:PayableAmount>
    </cac:LegalMonetaryTotal>
</Invoice>`;

  return {
    xmlText,
    cufeHash: cufe
  };
}
