export type XmlCheckStatus = 'PASS' | 'FAIL' | 'WARN';

export type XmlCheckCategory = 'STRUCTURE' | 'DIAN_UBL' | 'SIGNATURE_XADES' | 'SECURITY';

export interface DianXmlCheckResult {
  code: string;
  category: XmlCheckCategory;
  label: string;
  status: XmlCheckStatus;
  blocking: boolean;
  detail: string;
  fixHint?: string;
}

export interface DianXmlMetadata {
  rootTag: string | null;
  documentId: string | null;
  ublVersion: string | null;
  customizationId: string | null;
  profileExecutionId: string | null;
  providerId: string | null;
  softwareId: string | null;
  softwareIdLength: number;
  cufeTotalCount: number;
  cufeValidCount: number;
  hasDsSignature: boolean;
  signatureAlgorithm: string | null;
  digestAlgorithm: string | null;
  signingTime: string | null;
  hasPolicyIdentifier: boolean;
  policyUri: string | null;
  hasX509Certificate: boolean;
  x509Base64Length: number;
  lineCount: number;
  byteLength: number;
}

export type DianXmlReadiness =
  | 'LISTO_PARA_ENVIO'
  | 'BORRADOR_SIN_FIRMA'
  | 'ERROR_ESTRUCTURAL'
  | 'BLOQUEO_SEGURIDAD';

export interface DianXmlValidationReport {
  validWellFormed: boolean;
  readiness: DianXmlReadiness;
  readinessLabel: string;
  complianceScore: number;
  summary: {
    totalChecks: number;
    passed: number;
    warnings: number;
    blockingFailures: number;
  };
  metadata: DianXmlMetadata;
  checks: DianXmlCheckResult[];
  xmlSha256: string | null;
  disclaimer: string;
}

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SHA384_REGEX = /^[0-9a-f]{96}$/i;
const ALLOWED_ROOTS = new Set(['AttachedDocument', 'Invoice', 'CreditNote', 'DebitNote']);

const MAX_XML_BYTES = 2 * 1024 * 1024; // 2 MB strict cap

function firstTagContent(xml: string, localName: string): string | null {
  const re = new RegExp(`<(?:[a-zA-Z0-9_-]+:)?${localName}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/(?:[a-zA-Z0-9_-]+:)?${localName}>`, 'i');
  const m = xml.match(re);
  if (!m) return null;
  return m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim();
}

function firstTagAttribute(xml: string, localName: string, attrName: string): string | null {
  const re = new RegExp(`<(?:[a-zA-Z0-9_-]+:)?${localName}(?:\\s[^>]*?)\\b${attrName}\\s*=\\s*["']([^"']+)["']`, 'i');
  const m = xml.match(re);
  return m ? m[1].trim() : null;
}

function hasTag(xml: string, localName: string): boolean {
  const re = new RegExp(`<(?:[a-zA-Z0-9_-]+:)?${localName}(?:\\s|>|\\/)`, 'i');
  return re.test(xml);
}

function getAllUuidValues(xml: string): Array<{ schemeName: string; value: string }> {
  const re = /<(?:[a-zA-Z0-9_-]+:)?UUID([^>]*)>([^<]+)<\/(?:[a-zA-Z0-9_-]+:)?UUID>/gi;
  const results: Array<{ schemeName: string; value: string }> = [];
  let match: RegExpExecArray | null;
  while ((match = re.exec(xml)) !== null) {
    const attrs = match[1] || '';
    const schemeMatch = attrs.match(/schemeName\s*=\s*["']([^"']+)["']/i);
    results.push({
      schemeName: schemeMatch ? schemeMatch[1].trim() : '',
      value: match[2].trim(),
    });
  }
  return results;
}

function checkWellFormedWithDomParserOrFallback(xml: string): { ok: boolean; error?: string } {
  const trimmed = xml.trim();
  if (!trimmed) {
    return { ok: false, error: 'El documento XML está vacío.' };
  }

  // Browser DOMParser check (safe against XXE in standard browsers)
  if (typeof DOMParser !== 'undefined') {
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(trimmed, 'application/xml');
      const parserError = doc.getElementsByTagName('parsererror');
      if (parserError.length > 0) {
        const msg = (parserError[0].textContent || 'Error de sintaxis XML.').trim().slice(0, 220);
        return { ok: false, error: msg };
      }
      return { ok: true };
    } catch (err: any) {
      return { ok: false, error: err?.message || 'Error analizando XML.' };
    }
  }

  // Lightweight Node structural fallback (balanced open/close root + no unclosed tags)
  const withoutDeclAndComments = trimmed
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<!\[CDATA\[[\s\S]*?\]\]>/g, '')
    .trim();

  if (!withoutDeclAndComments.startsWith('<')) {
    return { ok: false, error: 'El contenido no comienza con una etiqueta XML válida.' };
  }

  const stack: string[] = [];
  const tagRe = /<\/?([a-zA-Z_][\w:.-]*)(?:\s+(?:[^>"']|"[^"]*"|'[^']*')*)?(\/?)>/g;
  let m: RegExpExecArray | null;
  let matchedAny = false;
  let lastIndex = 0;

  while ((m = tagRe.exec(withoutDeclAndComments)) !== null) {
    const gap = withoutDeclAndComments.slice(lastIndex, m.index);
    if (gap.includes('<')) {
      return { ok: false, error: 'Se detectó una etiqueta XML mal formada o sin cerrar.' };
    }
    lastIndex = tagRe.lastIndex;
    matchedAny = true;
    const rawTag = m[0];
    const tagName = m[1];
    const selfClosing = rawTag.endsWith('/>');
    if (rawTag.startsWith('</')) {
      const popped = stack.pop();
      if (popped !== tagName) {
        return { ok: false, error: `Etiqueta de cierre </${tagName}> no coincide con <${popped || 'inicio'}>.` };
      }
    } else if (!selfClosing) {
      stack.push(tagName);
    }
  }

  if (!matchedAny) {
    return { ok: false, error: 'No se encontraron etiquetas XML válidas.' };
  }
  if (stack.length > 0) {
    return { ok: false, error: `Etiqueta(s) sin cerrar: ${stack.slice(-3).join(', ')}.` };
  }
  return { ok: true };
}

function detectRootTag(xml: string): string | null {
  const cleaned = xml
    .replace(/<\?xml[\s\S]*?\?>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .trim();
  const match = cleaned.match(/^<(?:[a-zA-Z0-9_-]+:)?([a-zA-Z_][\w.-]*)(?:\s|>|\/)/);
  return match ? match[1] : null;
}

export async function computeBrowserSha256Hex(text: string): Promise<string | null> {
  if (typeof globalThis.crypto?.subtle?.digest === 'function') {
    const bytes = new TextEncoder().encode(text);
    const digest = await globalThis.crypto.subtle.digest('SHA-256', bytes);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return null;
}

export function validateDianXml(
  rawXml: string,
  options: { xmlSha256?: string | null } = {}
): DianXmlValidationReport {
  const xml = String(rawXml || '');
  const byteLength = new TextEncoder().encode(xml).length;
  const lineCount = xml ? xml.split(/\r?\n/).length : 0;

  const checks: DianXmlCheckResult[] = [];

  if (byteLength > MAX_XML_BYTES) {
    return {
      validWellFormed: false,
      readiness: 'ERROR_ESTRUCTURAL',
      readinessLabel: 'Archivo demasiado grande (> 2 MB)',
      complianceScore: 0,
      summary: { totalChecks: 1, passed: 0, warnings: 0, blockingFailures: 1 },
      metadata: {
        rootTag: null,
        documentId: null,
        ublVersion: null,
        customizationId: null,
        profileExecutionId: null,
        providerId: null,
        softwareId: null,
        softwareIdLength: 0,
        cufeTotalCount: 0,
        cufeValidCount: 0,
        hasDsSignature: false,
        signatureAlgorithm: null,
        digestAlgorithm: null,
        signingTime: null,
        hasPolicyIdentifier: false,
        policyUri: null,
        hasX509Certificate: false,
        x509Base64Length: 0,
        lineCount,
        byteLength,
      },
      checks: [
        {
          code: 'XML_SIZE_LIMIT',
          category: 'SECURITY',
          label: 'Tamaño máximo de documento (2 MB)',
          status: 'FAIL',
          blocking: true,
          detail: `El archivo ocupa ${(byteLength / 1024 / 1024).toFixed(2)} MB (límite seguro: 2.00 MB).`,
        },
      ],
      xmlSha256: options.xmlSha256 || null,
      disclaimer:
        'Esta inspección valida estructura UBL 2.1 y presencia de bloques XAdES-EPES en el navegador. La verificación criptográfica final contra OCSP/CA y reglas de negocio ocurre en los servidores de la DIAN.',
    };
  }

  // Security check: detect accidental private key or DTD/XXE entity declarations
  const hasPrivateKeyLeak = /BEGIN\s+(?:RSA\s+|EC\s+|ENCRYPTED\s+)?PRIVATE\s+KEY/i.test(xml);
  const hasDtdOrEntity = /<!DOCTYPE\b|<!ENTITY\b/i.test(xml);
  if (hasPrivateKeyLeak || hasDtdOrEntity) {
    checks.push({
      code: hasPrivateKeyLeak ? 'SEC_PRIVATE_KEY_DETECTED' : 'SEC_UNSAFE_DTD_ENTITY',
      category: 'SECURITY',
      label: hasPrivateKeyLeak
        ? 'Bloqueo de seguridad: Llave privada detectada en el XML'
        : 'Bloqueo de seguridad: Declaración DOCTYPE/ENTITY no permitida',
      status: 'FAIL',
      blocking: true,
      detail: hasPrivateKeyLeak
        ? 'PELIGRO: Nunca pegues ni compartas una llave privada (.key/.pem) dentro de un XML ni en un navegador.'
        : 'Se detectaron directivas DTD/ENTITY inseguras. Usa XML plano sin entidades externas.',
      fixHint: hasPrivateKeyLeak
        ? 'Retira la llave privada inmediatamente y considera rotar el certificado si fue expuesto.'
        : 'Elimina las etiquetas <!DOCTYPE> o <!ENTITY> del XML.',
    });
  } else {
    checks.push({
      code: 'SEC_CLEAN_PAYLOAD',
      category: 'SECURITY',
      label: 'Sin llaves privadas expuestas ni directivas DTD/XXE',
      status: 'PASS',
      blocking: true,
      detail: 'El XML no contiene llaves privadas ni declaraciones de entidades externas.',
    });
  }

  // 1. Well-formed XML check
  const wf = checkWellFormedWithDomParserOrFallback(xml);
  checks.push({
    code: 'XML_WELL_FORMED',
    category: 'STRUCTURE',
    label: 'Sintaxis XML bien formada (UTF-8)',
    status: wf.ok ? 'PASS' : 'FAIL',
    blocking: true,
    detail: wf.ok
      ? `XML válido (${lineCount} líneas, ${(byteLength / 1024).toFixed(1)} KB).`
      : wf.error || 'El texto no es un XML válido.',
    fixHint: wf.ok ? undefined : 'Revisa etiquetas sin cerrar, caracteres "&" o "<" sin escapar.',
  });

  // Extract metadata safely
  const rootTag = detectRootTag(xml);
  const documentId = firstTagContent(xml, 'ID');
  const ublVersion = firstTagContent(xml, 'UBLVersionID');
  const customizationId = firstTagContent(xml, 'CustomizationID');
  const profileExecutionId = firstTagContent(xml, 'ProfileExecutionID');
  const providerId = firstTagContent(xml, 'ProviderID');
  const softwareId = firstTagContent(xml, 'SoftwareID');
  const softwareIdLength = softwareId ? softwareId.trim().length : 0;

  const uuids = getAllUuidValues(xml);
  const cufeEntries = uuids.filter((u) => !u.schemeName || /CUFE|CUDE/i.test(u.schemeName));
  const cufeValidCount = cufeEntries.filter((u) => SHA384_REGEX.test(u.value)).length;

  const hasDsSignature = hasTag(xml, 'Signature');
  const hasSignedInfo = hasTag(xml, 'SignedInfo') && hasTag(xml, 'DigestValue') && hasTag(xml, 'SignatureValue');
  const signatureAlgorithm = firstTagAttribute(xml, 'SignatureMethod', 'Algorithm');
  const digestAlgorithm = firstTagAttribute(xml, 'DigestMethod', 'Algorithm');
  const hasQualifyingProps = hasTag(xml, 'QualifyingProperties') && hasTag(xml, 'SignedProperties');
  const signingTime = firstTagContent(xml, 'SigningTime');
  const hasPolicyIdentifier = hasTag(xml, 'SignaturePolicyIdentifier');
  const policyUri = firstTagContent(xml, 'Identifier');
  const x509Raw = firstTagContent(xml, 'X509Certificate');
  const x509Clean = x509Raw ? x509Raw.replace(/\s+/g, '') : '';
  const hasX509Certificate = x509Clean.length >= 64 && /^[A-Za-z0-9+/=]+$/.test(x509Clean);

  // 2. Root UBL 2.1 namespace check
  const validRoot = Boolean(rootTag && ALLOWED_ROOTS.has(rootTag));
  checks.push({
    code: 'UBL_ROOT_NAMESPACE',
    category: 'DIAN_UBL',
    label: 'Etiqueta raíz oficial UBL 2.1 DIAN',
    status: validRoot ? 'PASS' : 'FAIL',
    blocking: true,
    detail: validRoot
      ? `Tipo de documento detectado: <${rootTag}>.`
      : `Etiqueta raíz "${rootTag || 'desconocida'}" no reconocida (esperada: AttachedDocument, Invoice, CreditNote o DebitNote).`,
    fixHint: validRoot ? undefined : 'Exporta un XML UBL 2.1 desde el Libro Mayor o Set de Pruebas.',
  });

  // 3. UBL Version & CustomizationID
  const versionOk = ublVersion === 'UBL 2.1' && Boolean(customizationId);
  checks.push({
    code: 'DIAN_UBL_VERSION',
    category: 'DIAN_UBL',
    label: 'Versión UBL 2.1 y CustomizationID presentes',
    status: versionOk ? 'PASS' : 'FAIL',
    blocking: true,
    detail: versionOk
      ? `UBLVersionID="${ublVersion}" · CustomizationID="${customizationId}".`
      : `UBLVersionID="${ublVersion || 'ausente'}" · CustomizationID="${customizationId || 'ausente'}".`,
  });

  // 4. ProfileExecutionID (1 = Prod, 2 = Habilitación)
  const envOk = profileExecutionId === '1' || profileExecutionId === '2';
  checks.push({
    code: 'DIAN_PROFILE_EXECUTION',
    category: 'DIAN_UBL',
    label: 'Ambiente DIAN declarado (1 = Producción, 2 = Habilitación)',
    status: envOk ? 'PASS' : 'WARN',
    blocking: false,
    detail: envOk
      ? `ProfileExecutionID=${profileExecutionId} (${profileExecutionId === '2' ? 'Habilitación / Pruebas' : 'Producción'}).`
      : 'No se encontró <cbc:ProfileExecutionID> (1 o 2).',
  });

  // 5. DianExtensions & ProviderID
  const hasDianExt = hasTag(xml, 'DianExtensions') && Boolean(providerId);
  checks.push({
    code: 'SOFTWARE_PROVIDER_EXT',
    category: 'DIAN_UBL',
    label: 'Bloque sts:DianExtensions y ProviderID (NIT emisor)',
    status: hasDianExt ? 'PASS' : 'FAIL',
    blocking: true,
    detail: hasDianExt
      ? `ProviderID detectado: ${providerId}.`
      : 'Falta <sts:DianExtensions> o <sts:ProviderID> con el NIT del emisor.',
  });

  // 6. Software ID 36-char UUID v4
  const swValid = Boolean(softwareId && UUID_REGEX.test(softwareId.trim()));
  checks.push({
    code: 'SOFTWARE_ID_UUID',
    category: 'DIAN_UBL',
    label: 'Software ID en formato UUID completo (36 caracteres)',
    status: swValid ? 'PASS' : 'FAIL',
    blocking: true,
    detail: swValid
      ? `Software ID válido: ${softwareId}.`
      : softwareId
      ? `Software ID "${softwareId}" tiene ${softwareIdLength} caracteres; la DIAN exige UUID de 36 (8-4-4-4-12).`
      : 'No se encontró <sts:SoftwareID>.',
    fixHint: swValid ? undefined : 'Copia el UUID exacto de 36 caracteres desde tu portal de Habilitación DIAN.',
  });

  // 7. CUFE/CUDE SHA-384
  const cufeOk = cufeEntries.length > 0 && cufeValidCount === cufeEntries.length;
  const cufePartial = cufeEntries.length > 0 && cufeValidCount > 0 && cufeValidCount < cufeEntries.length;
  checks.push({
    code: 'CUFE_SHA384_FORMAT',
    category: 'DIAN_UBL',
    label: 'Integridad CUFE / CUDE en formato SHA-384 (96 hex)',
    status: cufeOk ? 'PASS' : cufePartial ? 'WARN' : 'FAIL',
    blocking: cufeEntries.length === 0 || cufeValidCount === 0,
    detail:
      cufeEntries.length === 0
        ? 'No se encontraron etiquetas <cbc:UUID> con CUFE/CUDE.'
        : `${cufeValidCount}/${cufeEntries.length} códigos CUFE/CUDE tienen longitud válida SHA-384 (96 hex).`,
    fixHint: cufeOk ? undefined : 'Asegúrate de que cada factura tenga un CUFE SHA-384 válido de 96 caracteres hexadecimales.',
  });

  // 8. ds:Signature block (XAdES-EPES)
  checks.push({
    code: 'XADES_DS_SIGNATURE',
    category: 'SIGNATURE_XADES',
    label: 'Nodo de firma digital <ds:Signature> (XMLDSig)',
    status: hasDsSignature ? 'PASS' : 'FAIL',
    blocking: true,
    detail: hasDsSignature
      ? 'Nodo <ds:Signature> detectado en el documento.'
      : 'XML aún SIN FIRMAR: falta <ds:Signature> dentro de ext:UBLExtension.',
    fixHint: hasDsSignature
      ? undefined
      : 'Firma este XML externamente con tu certificado digital privado (.p12 / .pfx) antes de enviarlo a la DIAN.',
  });

  // 9. ds:SignedInfo / DigestValue / SignatureValue
  checks.push({
    code: 'XADES_SIGNED_INFO',
    category: 'SIGNATURE_XADES',
    label: 'Elementos ds:SignedInfo, DigestValue y SignatureValue',
    status: hasSignedInfo ? 'PASS' : 'FAIL',
    blocking: true,
    detail: hasSignedInfo
      ? `Algoritmo firma: ${signatureAlgorithm || 'declarado'} · Digest: ${digestAlgorithm || 'declarado'}.`
      : 'Faltan los resúmenes criptográficos <ds:SignedInfo>, <ds:DigestValue> o <ds:SignatureValue>.',
  });

  // 10. XAdES QualifyingProperties & SigningTime
  const xadesPropsOk = hasQualifyingProps && Boolean(signingTime);
  checks.push({
    code: 'XADES_QUALIFYING_PROPS',
    category: 'SIGNATURE_XADES',
    label: 'Propiedades XAdES-EPES (QualifyingProperties & SigningTime)',
    status: xadesPropsOk ? 'PASS' : 'FAIL',
    blocking: true,
    detail: xadesPropsOk
      ? `Timestamp de firma detectado: ${signingTime}.`
      : 'Falta <xades:QualifyingProperties>, <xades:SignedProperties> o <xades:SigningTime> (obligatorio en DIAN 2.1).',
  });

  // 11. DIAN Signature Policy Identifier
  const policyLooksDian = Boolean(
    hasPolicyIdentifier && policyUri && /dian\.gov\.co|politicafirma/i.test(policyUri)
  );
  checks.push({
    code: 'XADES_POLICY_ID',
    category: 'SIGNATURE_XADES',
    label: 'Política de firma DIAN (SignaturePolicyIdentifier)',
    status: policyLooksDian ? 'PASS' : hasPolicyIdentifier ? 'WARN' : 'WARN',
    blocking: false,
    detail: policyLooksDian
      ? `Política DIAN referenciada: ${policyUri}.`
      : hasPolicyIdentifier
      ? `SignaturePolicyIdentifier presente (${policyUri || 'sin URI DIAN reconocida'}).`
      : 'No se encontró <xades:SignaturePolicyIdentifier> (recomendado referenciar politicafirma de la DIAN).',
  });

  // 12. X.509 Certificate Base64 block
  checks.push({
    code: 'X509_CERT_PRESENT',
    category: 'SIGNATURE_XADES',
    label: 'Certificado público X.509 embebido (<ds:X509Certificate>)',
    status: hasX509Certificate ? 'PASS' : 'FAIL',
    blocking: true,
    detail: hasX509Certificate
      ? `Certificado público Base64 presente (${x509Clean.length} caracteres).`
      : 'Falta el bloque <ds:X509Certificate> en Base64 válido (solo llave pública, nunca privada).',
  });

  const passed = checks.filter((c) => c.status === 'PASS').length;
  const warnings = checks.filter((c) => c.status === 'WARN').length;
  const blockingFailures = checks.filter((c) => c.blocking && c.status === 'FAIL').length;
  const complianceScore = Math.round(((passed + warnings * 0.5) / checks.length) * 100);

  const structuralFailures = checks.filter(
    (c) => (c.category === 'STRUCTURE' || c.category === 'DIAN_UBL') && c.blocking && c.status === 'FAIL'
  ).length;
  const signatureFailures = checks.filter(
    (c) => c.category === 'SIGNATURE_XADES' && c.blocking && c.status === 'FAIL'
  ).length;

  let readiness: DianXmlReadiness = 'LISTO_PARA_ENVIO';
  let readinessLabel = 'Estructura y firma XAdES-EPES listas para envío DIAN';

  if (hasPrivateKeyLeak || hasDtdOrEntity) {
    readiness = 'BLOQUEO_SEGURIDAD';
    readinessLabel = 'Bloqueado por seguridad (llave privada o DTD detectado)';
  } else if (!wf.ok || structuralFailures > 0) {
    readiness = 'ERROR_ESTRUCTURAL';
    readinessLabel = 'Errores estructurales UBL 2.1 por corregir antes de firmar';
  } else if (signatureFailures > 0) {
    readiness = 'BORRADOR_SIN_FIRMA';
    readinessLabel = 'UBL 2.1 válido — pendiente firma digital XAdES-EPES (.p12/.pfx)';
  }

  return {
    validWellFormed: wf.ok,
    readiness,
    readinessLabel,
    complianceScore,
    summary: {
      totalChecks: checks.length,
      passed,
      warnings,
      blockingFailures,
    },
    metadata: {
      rootTag,
      documentId,
      ublVersion,
      customizationId,
      profileExecutionId,
      providerId,
      softwareId,
      softwareIdLength,
      cufeTotalCount: cufeEntries.length,
      cufeValidCount,
      hasDsSignature,
      signatureAlgorithm,
      digestAlgorithm,
      signingTime,
      hasPolicyIdentifier,
      policyUri,
      hasX509Certificate,
      x509Base64Length: x509Clean.length,
      lineCount,
      byteLength,
    },
    checks,
    xmlSha256: options.xmlSha256 || null,
    disclaimer:
      'Este previsualizador inspecciona estructura UBL 2.1 y presencia de nodos XAdES-EPES localmente en tiempo real sin enviar datos ni claves. La validación criptográfica de cadena CA/OCSP se ejecuta en los servidores de la DIAN.',
  };
}
