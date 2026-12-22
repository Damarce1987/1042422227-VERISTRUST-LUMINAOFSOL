import { describe, it, expect } from 'vitest';
import { validateDianXml } from '../src/lib/dianXmlValidator';

const VALID_CUFE = 'a'.repeat(96);
const VALID_SW_ID = '34a7c250-6340-4f8c-b991-6aa65e2d801f';
const SAMPLE_PUBLIC_CERT_B64 = 'MIIB'.repeat(24);

describe('DIAN XML & XAdES-EPES Real-Time Validator', () => {
  it('flags malformed XML immediately', () => {
    const res = validateDianXml('<Invoice><cbc:ID>123</Invoice>');
    expect(res.validWellFormed).toBe(false);
    expect(res.readiness).toBe('ERROR_ESTRUCTURAL');
    expect(res.checks.find((c) => c.code === 'XML_WELL_FORMED')?.status).toBe('FAIL');
  });

  it('catches the 35-char Software ID typo and missing XAdES-EPES signature on unsigned XML', () => {
    const unsignedXml = `<?xml version="1.0" encoding="UTF-8"?>
<AttachedDocument xmlns="urn:oasis:names:specification:ubl:schema:xsd:AttachedDocument-2"
  xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"
  xmlns:sts="dian:gov:co:facturaelectronica:Structures-2-1">
  <sts:DianExtensions>
    <sts:SoftwareProvider>
      <sts:ProviderID schemeID="1">1042422227</sts:ProviderID>
      <sts:SoftwareID>34a7c250-6340-4f8c-b991-6aa65e2d801</sts:SoftwareID>
    </sts:SoftwareProvider>
  </sts:DianExtensions>
  <cbc:UBLVersionID>UBL 2.1</cbc:UBLVersionID>
  <cbc:CustomizationID>10</cbc:CustomizationID>
  <cbc:ProfileExecutionID>2</cbc:ProfileExecutionID>
  <cbc:ID>TEST-1</cbc:ID>
  <cbc:UUID schemeName="CUFE-SHA384">${VALID_CUFE}</cbc:UUID>
</AttachedDocument>`;

    const res = validateDianXml(unsignedXml);
    expect(res.validWellFormed).toBe(true);
    expect(res.readiness).toBe('ERROR_ESTRUCTURAL');
    expect(res.metadata.softwareIdLength).toBe(35);
    expect(res.checks.find((c) => c.code === 'SOFTWARE_ID_UUID')?.status).toBe('FAIL');
    expect(res.checks.find((c) => c.code === 'CUFE_SHA384_FORMAT')?.status).toBe('PASS');
    expect(res.checks.find((c) => c.code === 'XADES_DS_SIGNATURE')?.status).toBe('FAIL');
  });

  it('marks structurally valid unsigned XML as BORRADOR_SIN_FIRMA', () => {
    const validUnsigned = `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
  xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"
  xmlns:sts="dian:gov:co:facturaelectronica:Structures-2-1">
  <sts:DianExtensions>
    <sts:SoftwareProvider>
      <sts:ProviderID schemeID="1">1042422227</sts:ProviderID>
      <sts:SoftwareID>${VALID_SW_ID}</sts:SoftwareID>
    </sts:SoftwareProvider>
  </sts:DianExtensions>
  <cbc:UBLVersionID>UBL 2.1</cbc:UBLVersionID>
  <cbc:CustomizationID>10</cbc:CustomizationID>
  <cbc:ProfileExecutionID>2</cbc:ProfileExecutionID>
  <cbc:ID>SETP990000001</cbc:ID>
  <cbc:UUID schemeName="CUFE-SHA384">${VALID_CUFE}</cbc:UUID>
</Invoice>`;

    const res = validateDianXml(validUnsigned);
    expect(res.validWellFormed).toBe(true);
    expect(res.readiness).toBe('BORRADOR_SIN_FIRMA');
    expect(res.checks.find((c) => c.code === 'SOFTWARE_ID_UUID')?.status).toBe('PASS');
  });

  it('reports LISTO_PARA_ENVIO when full UBL 2.1 + XAdES-EPES signature tags are present', () => {
    const signedStructure = `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2"
  xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"
  xmlns:sts="dian:gov:co:facturaelectronica:Structures-2-1"
  xmlns:ds="http://www.w3.org/2000/09/xmldsig#"
  xmlns:xades="http://uri.etsi.org/01903/v1.3.2#">
  <sts:DianExtensions>
    <sts:SoftwareProvider>
      <sts:ProviderID schemeID="1">1042422227</sts:ProviderID>
      <sts:SoftwareID>${VALID_SW_ID}</sts:SoftwareID>
    </sts:SoftwareProvider>
  </sts:DianExtensions>
  <ds:Signature Id="sig-1">
    <ds:SignedInfo>
      <ds:CanonicalizationMethod Algorithm="http://www.w3.org/TR/2001/REC-xml-c14n-20010315"/>
      <ds:SignatureMethod Algorithm="http://www.w3.org/2001/04/xmldsig-more#rsa-sha256"/>
      <ds:Reference>
        <ds:DigestMethod Algorithm="http://www.w3.org/2001/04/xmlenc#sha256"/>
        <ds:DigestValue>abc123==</ds:DigestValue>
      </ds:Reference>
    </ds:SignedInfo>
    <ds:SignatureValue>sigval==</ds:SignatureValue>
    <ds:KeyInfo>
      <ds:X509Data>
        <ds:X509Certificate>${SAMPLE_PUBLIC_CERT_B64}</ds:X509Certificate>
      </ds:X509Data>
    </ds:KeyInfo>
    <ds:Object>
      <xades:QualifyingProperties>
        <xades:SignedProperties>
          <xades:SigningTime>2026-12-22T11:00:00-05:00</xades:SigningTime>
          <xades:SignaturePolicyIdentifier>
            <xades:SignaturePolicyId>
              <xades:SigPolicyId>
                <xades:Identifier>https://facturaelectronica.dian.gov.co/politicadefirma/v2/politicadefirmav2.pdf</xades:Identifier>
              </xades:SigPolicyId>
            </xades:SignaturePolicyId>
          </xades:SignaturePolicyIdentifier>
        </xades:SignedProperties>
      </xades:QualifyingProperties>
    </ds:Object>
  </ds:Signature>
  <cbc:UBLVersionID>UBL 2.1</cbc:UBLVersionID>
  <cbc:CustomizationID>10</cbc:CustomizationID>
  <cbc:ProfileExecutionID>2</cbc:ProfileExecutionID>
  <cbc:ID>SETP990000001</cbc:ID>
  <cbc:UUID schemeName="CUFE-SHA384">${VALID_CUFE}</cbc:UUID>
</Invoice>`;

    const res = validateDianXml(signedStructure);
    expect(res.validWellFormed).toBe(true);
    expect(res.readiness).toBe('LISTO_PARA_ENVIO');
    expect(res.complianceScore).toBe(100);
    expect(res.summary.blockingFailures).toBe(0);
    expect(res.metadata.hasPolicyIdentifier).toBe(true);
    expect(res.metadata.hasX509Certificate).toBe(true);
  });

  it('blocks XML containing an exposed private key or unsafe DTD declaration', () => {
    const leaked = `<Invoice>-----BEGIN RSA PRIVATE KEY-----ABC</Invoice>`;
    const res1 = validateDianXml(leaked);
    expect(res1.readiness).toBe('BLOQUEO_SEGURIDAD');
    expect(res1.checks[0].code).toBe('SEC_PRIVATE_KEY_DETECTED');

    const xxe = `<!DOCTYPE foo [<!ENTITY xxe SYSTEM "file:///etc/passwd">]><Invoice>&xxe;</Invoice>`;
    const res2 = validateDianXml(xxe);
    expect(res2.readiness).toBe('BLOQUEO_SEGURIDAD');
    expect(res2.checks[0].code).toBe('SEC_UNSAFE_DTD_ENTITY');
  });
});
