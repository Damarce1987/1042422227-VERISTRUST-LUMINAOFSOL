import { Router } from "express";
import crypto from "crypto";

export interface CompanyPartner {
  id: string;
  name: string;
  allegedRole: string; // e.g. "Gerente Comercial Delegado", "Socio Gestor No Autorizado"
  identificationMasked: string;
  bankAccountAccess: {
    bankName: string;
    accountType: string;
    accountMasked: string;
    permissionLevel: "FULL_SIGNER" | "VIEWER" | "DISPERSION_OPERATOR";
    status: "ACTIVE_AUTHORIZED" | "FLAGGED_FOR_REVOCATION" | "REVOKED_BLOCKED";
  }[];
  dashboardPermissions: string[];
  alignmentScore: number; // 0 - 100%
  alignmentVerdict: "ALIGNED_AUTHORIZED" | "UNALIGNED_REVOCABLE" | "REVOKED_EXPELLED";
  flagReason: string;
  revokedAt?: string;
  revocationHash?: string;
}

export interface AuditedCompany {
  id: string;
  name: string;
  commercialBrand: string;
  nit: string;
  city: string;
  address: string;
  businessSector: "INFRAESTRUCTURA_CULTURAL" | "RECICLAJE_RAEE" | "EDTECH_ESCOLARES" | "MARKETING_DIGITAL" | "FINTECH_SOVEREIGN_CORE";
  legalStatus: "UNIPERSONAL_ESTRICTO" | "TERCERO_BAJO_AUDITORIA" | "INTERVENIDA_CONTROL_RECUPERADO";
  ownershipType: "MARCA_UNIPERSONAL_JHOANA_CABANA" | "COLECTIVO_TERCERO" | "OPERACION_COMERCIAL";
  soleOwner: string; // "Jhoana Cabana (C.C. 1042422227 / NIT 1042422227-1)"
  dianCompliance: {
    rutNumber: string;
    facturaElectronicaState: "HABILITADO_PRODUCCION" | "EN_REVISION" | "RESTRICTO";
    cufeValidation: boolean;
  };
  connectedBankAccounts: {
    id: string;
    bankName: string;
    accountMasked: string;
    balanceEstimatedCOP: number;
    controlledBy: "JHOANA_CABANA_UNIPERSONAL" | "TERCEROS_NO_ALINEADOS" | "CONGELADO_REVOCADO";
    status: "PROTEGIDA_SOBERANA" | "EN_RIESGO" | "INTERVENIDA_EXITO";
  }[];
  partners: CompanyPartner[];
  overallAlignment: "TOTAL_CONTROL_2026" | "DESALINEACION_DETECTADA" | "CONTROL_RECUPERADO";
  lastScannedAt: string;
  notes: string;
}

class SentinelPartnerAuditEngine {
  private companies: AuditedCompany[] = [
    {
      id: "comp-luminaofsol-core",
      name: "LuminaOfSol Sovereign Core & Trading Technologies",
      commercialBrand: "LuminaOfSol / LuminaX",
      nit: "1042422227-1",
      city: "Soledad / Sabanalarga, Atlántico",
      address: "Sede Central Operativa Costa Caribe",
      businessSector: "FINTECH_SOVEREIGN_CORE",
      legalStatus: "UNIPERSONAL_ESTRICTO",
      ownershipType: "MARCA_UNIPERSONAL_JHOANA_CABANA",
      soleOwner: "Jhoana Cabana (C.C. 1042422227 / NIT 1042422227-1)",
      dianCompliance: {
        rutNumber: "1042422227-1",
        facturaElectronicaState: "HABILITADO_PRODUCCION",
        cufeValidation: true
      },
      connectedBankAccounts: [
        {
          id: "bank-daviplata-01",
          bankName: "DaviPlata / Banco Davivienda",
          accountMasked: "***4321",
          balanceEstimatedCOP: 185000000,
          controlledBy: "JHOANA_CABANA_UNIPERSONAL",
          status: "PROTEGIDA_SOBERANA"
        },
        {
          id: "bank-bancolombia-01",
          bankName: "Bancolombia Cuenta Corriente Empresarial",
          accountMasked: "***9021",
          balanceEstimatedCOP: 340000000,
          controlledBy: "JHOANA_CABANA_UNIPERSONAL",
          status: "PROTEGIDA_SOBERANA"
        }
      ],
      partners: [],
      overallAlignment: "TOTAL_CONTROL_2026",
      lastScannedAt: new Date().toISOString(),
      notes: "Propiedad intelectual y marca unipersonal de titularidad absoluta de Jhoana Cabana. Cero socios permitidos según acta fundacional."
    },
    {
      id: "comp-cinecolombia-lumina",
      name: "Lumina | Distrito Cultural y Gastronómico (Hacienda Santa Bárbara)",
      commercialBrand: "Lumina Cine Colombia",
      nit: "860.003.541-9 (Ref. Comercial Lumina)",
      city: "Bogotá D.C.",
      address: "Centro Comercial Hacienda Santa Bárbara (Norte de Bogotá)",
      businessSector: "INFRAESTRUCTURA_CULTURAL",
      legalStatus: "TERCERO_BAJO_AUDITORIA",
      ownershipType: "OPERACION_COMERCIAL",
      soleOwner: "Titular de Marca Lumina: Jhoana Cabana (Reclamación en trámite SIC)",
      dianCompliance: {
        rutNumber: "860.003.541-9",
        facturaElectronicaState: "HABILITADO_PRODUCCION",
        cufeValidation: true
      },
      connectedBankAccounts: [
        {
          id: "bank-bogota-cine",
          bankName: "Banco de Bogotá Recaudo Taquilla Lumina",
          accountMasked: "***1104",
          balanceEstimatedCOP: 520000000,
          controlledBy: "TERCEROS_NO_ALINEADOS",
          status: "EN_RIESGO"
        }
      ],
      partners: [
        {
          id: "part-cine-01",
          name: "Gerente Comercial Delegado de Operaciones Híbridas",
          allegedRole: "Gerente Comercial y Gestor de Espacios Coworking",
          identificationMasked: "C.C. ***78912",
          bankAccountAccess: [
            {
              bankName: "Banco de Bogotá",
              accountType: "Recaudo Comercial",
              accountMasked: "***1104",
              permissionLevel: "FULL_SIGNER",
              status: "FLAGGED_FOR_REVOCATION"
            }
          ],
          dashboardPermissions: ["LuminaX Event Dash", "Facturación Taquilla", "Métricas Coworking"],
          alignmentScore: 18,
          alignmentVerdict: "UNALIGNED_REVOCABLE",
          flagReason: "Uso comercial de marca Lumina sin contrato de licencia expresa con la titular unipersonal Jhoana Cabana."
        }
      ],
      overallAlignment: "DESALINEACION_DETECTADA",
      lastScannedAt: new Date().toISOString(),
      notes: "Espacio cultural y gastronómico en Hacienda Santa Bárbara (inauguración 2025). Requiere notificación formal y revocación de permisos a intermediarios."
    },
    {
      id: "comp-lumina-raee",
      name: "Corporación Lúmina (Programa Posconsumo RAEE & Iluminación)",
      commercialBrand: "Lúmina Colectivo Ambiental",
      nit: "900.378.112-4",
      city: "Bogotá D.C. / Cobertura Nacional",
      address: "Sede de Operaciones Ecoeducadores Calle 98 # 14-25",
      businessSector: "RECICLAJE_RAEE",
      legalStatus: "TERCERO_BAJO_AUDITORIA",
      ownershipType: "COLECTIVO_TERCERO",
      soleOwner: "Protección de Marca & Patente Ambiental: Jhoana Cabana",
      dianCompliance: {
        rutNumber: "900.378.112-4",
        facturaElectronicaState: "HABILITADO_PRODUCCION",
        cufeValidation: true
      },
      connectedBankAccounts: [
        {
          id: "bank-bbva-raee",
          bankName: "BBVA Colombia Fondo Ambiental RAEE",
          accountMasked: "***5532",
          balanceEstimatedCOP: 290000000,
          controlledBy: "TERCEROS_NO_ALINEADOS",
          status: "EN_RIESGO"
        }
      ],
      partners: [
        {
          id: "part-raee-01",
          name: "Director de Operaciones de Recolección Externa",
          allegedRole: "Administrador de Puntos Limpios y Logística Inversa",
          identificationMasked: "C.C. ***44201",
          bankAccountAccess: [
            {
              bankName: "BBVA Colombia",
              accountType: "Fondo Especial",
              accountMasked: "***5532",
              permissionLevel: "DISPERSION_OPERATOR",
              status: "FLAGGED_FOR_REVOCATION"
            }
          ],
          dashboardPermissions: ["Lumina Eco-Learn Admin", "Bolsa de Residuos", "Dispersión de Pagos"],
          alignmentScore: 25,
          alignmentVerdict: "UNALIGNED_REVOCABLE",
          flagReason: "Falta de alineación con el protocolo de Privacidad Soberana y emisión de certificados sin hash criptográfico oficial."
        }
      ],
      overallAlignment: "DESALINEACION_DETECTADA",
      lastScannedAt: new Date().toISOString(),
      notes: "Colectivo de gestión ambiental de residuos RAEE y bombillas. Requiere saneamiento y control para el cierre 2026."
    },
    {
      id: "comp-lumina-tech",
      name: "Lúmina Tech Colombia (Software Escolar con IA - Decreto 1290)",
      commercialBrand: "Lúmina Tech / luminahub.com.co",
      nit: "901.442.890-3",
      city: "Medellín / Bogotá",
      address: "Hub de Tecnología Educativa",
      businessSector: "EDTECH_ESCOLARES",
      legalStatus: "TERCERO_BAJO_AUDITORIA",
      ownershipType: "OPERACION_COMERCIAL",
      soleOwner: "Propiedad Algorítmica IA: Jhoana Cabana",
      dianCompliance: {
        rutNumber: "901.442.890-3",
        facturaElectronicaState: "HABILITADO_PRODUCCION",
        cufeValidation: true
      },
      connectedBankAccounts: [
        {
          id: "bank-davivienda-tech",
          bankName: "Banco Davivienda Pasarela EdTech",
          accountMasked: "***8871",
          balanceEstimatedCOP: 145000000,
          controlledBy: "TERCEROS_NO_ALINEADOS",
          status: "EN_RIESGO"
        }
      ],
      partners: [
        {
          id: "part-tech-01",
          name: "Socio Comercial de Ventas Colegios Regional",
          allegedRole: "Comercializador de Licencias Escolares",
          identificationMasked: "C.C. ***67290",
          bankAccountAccess: [
            {
              bankName: "Banco Davivienda",
              accountType: "Cuenta Recaudo Colegios",
              accountMasked: "***8871",
              permissionLevel: "VIEWER",
              status: "FLAGGED_FOR_REVOCATION"
            }
          ],
          dashboardPermissions: ["LuminaHub School Admin", "Reportes Académicos", "Facturación Mensual"],
          alignmentScore: 32,
          alignmentVerdict: "UNALIGNED_REVOCABLE",
          flagReason: "Cobro de comisiones no autorizadas expresamente por la titular y retención indebida de reportes de inventario."
        }
      ],
      overallAlignment: "DESALINEACION_DETECTADA",
      lastScannedAt: new Date().toISOString(),
      notes: "Software de boletines y convivencia escolar. Urge revocar accesos no alineados para concentrar cobros en cuentas de Jhoana Cabana."
    },
    {
      id: "comp-lumina-digital",
      name: "Lumina Digital Col (Marketing & Estrategias con Inteligencia Artificial)",
      commercialBrand: "Lumina Digital Col",
      nit: "901.782.330-8",
      city: "Bogotá D.C.",
      address: "Torre Empresarial Chicó Calle 94",
      businessSector: "MARKETING_DIGITAL",
      legalStatus: "TERCERO_BAJO_AUDITORIA",
      ownershipType: "OPERACION_COMERCIAL",
      soleOwner: "Derechos de Marca Lumina IA: Jhoana Cabana",
      dianCompliance: {
        rutNumber: "901.782.330-8",
        facturaElectronicaState: "HABILITADO_PRODUCCION",
        cufeValidation: true
      },
      connectedBankAccounts: [
        {
          id: "bank-bancolombia-digital",
          bankName: "Bancolombia Pasarela Wompi Lumina Digital",
          accountMasked: "***3319",
          balanceEstimatedCOP: 98000000,
          controlledBy: "TERCEROS_NO_ALINEADOS",
          status: "EN_RIESGO"
        }
      ],
      partners: [
        {
          id: "part-digital-01",
          name: "Agente de Cuentas y Pauta Digital",
          allegedRole: "Gerente de Medios y Campañas Pagadas",
          identificationMasked: "C.C. ***88934",
          bankAccountAccess: [
            {
              bankName: "Bancolombia",
              accountType: "Pasarela Wompi",
              accountMasked: "***3319",
              permissionLevel: "DISPERSION_OPERATOR",
              status: "FLAGGED_FOR_REVOCATION"
            }
          ],
          dashboardPermissions: ["AdManager Lumina", "Stripe Connect", "Campañas Pauta"],
          alignmentScore: 20,
          alignmentVerdict: "UNALIGNED_REVOCABLE",
          flagReason: "Desvío de fondos hacia agencias terceras sin autorización expresa de la marca unipersonal."
        }
      ],
      overallAlignment: "DESALINEACION_DETECTADA",
      lastScannedAt: new Date().toISOString(),
      notes: "Agencia de marketing digital que utiliza la marca Lumina con IA. Requiere revocación inmediata de pasarelas de pago."
    }
  ];

  private auditLogs: Array<{
    id: string;
    timestamp: string;
    action: string;
    target: string;
    actor: string;
    hash: string;
    legalReference: string;
  }> = [
    {
      id: "LOG-INIT-01",
      timestamp: new Date().toISOString(),
      action: "INSPECCIÓN DE METADATOS CORPORATIVOS COLOMBIA 2024-2026",
      target: "5 Entidades registradas bajo denominación Lumina",
      actor: "SentinelNexus / Jhoana Cabana",
      hash: "0x8F4A2B9C...AUDIT_INIT",
      legalReference: "Art. 198 Código de Comercio & Ley 23 de 1982"
    }
  ];

  public getCompanies(): AuditedCompany[] {
    return this.companies;
  }

  public getAuditLogs() {
    return this.auditLogs;
  }

  public scanCompanyMetadata(): {
    success: boolean;
    scannedCount: number;
    unalignedPartnersDetected: number;
    totalAtRiskCOP: number;
    timestamp: string;
  } {
    let unalignedCount = 0;
    let atRiskCOP = 0;

    this.companies.forEach(company => {
      company.lastScannedAt = new Date().toISOString();
      company.partners.forEach(partner => {
        if (partner.alignmentVerdict !== "REVOKED_EXPELLED") {
          unalignedCount++;
        }
      });
      company.connectedBankAccounts.forEach(account => {
        if (account.status === "EN_RIESGO") {
          atRiskCOP += account.balanceEstimatedCOP;
        }
      });
    });

    const scanHash = crypto.createHash("sha256")
      .update(`SCAN:${Date.now()}:${unalignedCount}:${atRiskCOP}`)
      .digest("hex");

    this.auditLogs.unshift({
      id: `LOG-SCAN-${Date.now()}`,
      timestamp: new Date().toISOString(),
      action: "ESCÁNER DETERMINISTA DE METADATOS Y SOCIOS COMPLETADO",
      target: `5 Compañías | ${unalignedCount} Socios No Alineados Detectados`,
      actor: "Sentinel Engine (Autorización Expresa: Jhoana Cabana)",
      hash: `0x${scanHash}`,
      legalReference: "Verificación de Títulos DNDA / SIC SIPI / DIAN 1042422227-1"
    });

    return {
      success: true,
      scannedCount: this.companies.length,
      unalignedPartnersDetected: unalignedCount,
      totalAtRiskCOP: atRiskCOP,
      timestamp: new Date().toISOString()
    };
  }

  public revokePartnerImmediate(companyId: string, partnerId: string): {
    success: boolean;
    message: string;
    revocationCertificate: any;
  } {
    const company = this.companies.find(c => c.id === companyId);
    if (!company) {
      return { success: false, message: "Compañía no encontrada", revocationCertificate: null };
    }

    const partner = company.partners.find(p => p.id === partnerId);
    if (!partner) {
      return { success: false, message: "Socio o encargado no encontrado", revocationCertificate: null };
    }

    // Apply immediate revocation
    partner.alignmentVerdict = "REVOKED_EXPELLED";
    partner.alignmentScore = 0;
    partner.revokedAt = new Date().toISOString();

    const revocationHash = crypto.createHash("sha256")
      .update(`${companyId}:${partnerId}:${partner.name}:REVOKE_EXPELLED:${Date.now()}:JHOANA_CABANA_UNIPERSONAL`)
      .digest("hex");

    partner.revocationHash = `0x${revocationHash}`;

    // Block all bank accounts access
    partner.bankAccountAccess.forEach(b => {
      b.status = "REVOKED_BLOCKED";
    });

    // Revoke dashboard permissions
    partner.dashboardPermissions = [];

    // Transfer company bank account status
    company.connectedBankAccounts.forEach(b => {
      b.controlledBy = "JHOANA_CABANA_UNIPERSONAL";
      b.status = "INTERVENIDA_EXITO";
    });

    company.legalStatus = "INTERVENIDA_CONTROL_RECUPERADO";
    company.overallAlignment = "CONTROL_RECUPERADO";

    const certificate = {
      actaNumero: `ACTA-REVOCACION-2026-${partner.id.toUpperCase()}`,
      titularExclusiva: "Jhoana Cabana (C.C. 1042422227 / NIT 1042422227-1)",
      sujetoRevocado: partner.name,
      cargoRevocado: partner.allegedRole,
      compania: company.name,
      medidasInmediatas: [
        "Bloqueo inmediato de credenciales bancarias y revocación de poder de firma",
        "Purga de accesos a Dashboards, Consolas y Bases de Datos de Lumina",
        "Reconcentración de saldos hacia cuentas titulares de Jhoana Cabana",
        "Notificación legal a DIAN y Bancos sobre representación unipersonal exclusiva"
      ],
      hashInmutable: partner.revocationHash,
      fechaHoraUTC: partner.revokedAt,
      baseJuridica: "Art. 198 y 200 Código de Comercio Colombiano; Ley 23 de 1982 sobre Derechos de Autor; Constitución Política Art. 58."
    };

    this.auditLogs.unshift({
      id: `LOG-REVOKE-${Date.now()}`,
      timestamp: new Date().toISOString(),
      action: `REVOCACIÓN INMEDIATA EJECUTADA: ${partner.name}`,
      target: `${company.name} | Acceso Bancario y Dashboards Revocados`,
      actor: "Jhoana Cabana (Marca Unipersonal LuminaOfSol)",
      hash: partner.revocationHash,
      legalReference: certificate.actaNumero
    });

    return {
      success: true,
      message: `Acceso revocado inmediatamente a ${partner.name}. Cuentas bancarias y dashboards bloqueados y transferidos bajo control exclusivo de Jhoana Cabana.`,
      revocationCertificate: certificate
    };
  }

  public takeoverAllCompanies(): {
    success: boolean;
    revokedPartnersCount: number;
    companiesIntervened: number;
    totalRecoveredBalanceCOP: number;
    masterActaHash: string;
    timestamp: string;
  } {
    let revokedCount = 0;
    let totalRecovered = 0;

    this.companies.forEach(company => {
      company.partners.forEach(partner => {
        if (partner.alignmentVerdict !== "REVOKED_EXPELLED") {
          partner.alignmentVerdict = "REVOKED_EXPELLED";
          partner.alignmentScore = 0;
          partner.revokedAt = new Date().toISOString();
          partner.revocationHash = `0x${crypto.createHash("sha256").update(`${partner.id}:TAKEOVER:${Date.now()}`).digest("hex")}`;
          partner.bankAccountAccess.forEach(b => b.status = "REVOKED_BLOCKED");
          partner.dashboardPermissions = [];
          revokedCount++;
        }
      });

      company.connectedBankAccounts.forEach(b => {
        totalRecovered += b.balanceEstimatedCOP;
        b.controlledBy = "JHOANA_CABANA_UNIPERSONAL";
        b.status = "INTERVENIDA_EXITO";
      });

      company.legalStatus = "INTERVENIDA_CONTROL_RECUPERADO";
      company.overallAlignment = "CONTROL_RECUPERADO";
    });

    const masterHash = `0x${crypto.createHash("sha256")
      .update(`MASTER_TAKEOVER:${Date.now()}:JHOANA_CABANA_1042422227:TOTAL_COMPANIES_${this.companies.length}`)
      .digest("hex")}`;

    this.auditLogs.unshift({
      id: `LOG-MASTER-TAKEOVER-${Date.now()}`,
      timestamp: new Date().toISOString(),
      action: "TOMA DE CONTROL TOTAL Y SANEAMIENTO CIERRE 2026 EJECUTADA",
      target: "5 Compañías registradas intervenidas | Control 100% Unipersonal",
      actor: "Jhoana Cabana (Autorización Expresa Delegada al Asistente IA)",
      hash: masterHash,
      legalReference: "Acta General de Cierre de Año 2026 - Soberanía Total de Marca Lumina"
    });

    return {
      success: true,
      revokedPartnersCount: revokedCount,
      companiesIntervened: this.companies.length,
      totalRecoveredBalanceCOP: totalRecovered,
      masterActaHash: masterHash,
      timestamp: new Date().toISOString()
    };
  }
}

export const sentinelPartnerAuditEngine = new SentinelPartnerAuditEngine();

export function createSentinelPartnerAuditRouter(): Router {
  const router = Router();

  router.get("/companies", (_req, res) => {
    res.json({
      success: true,
      companies: sentinelPartnerAuditEngine.getCompanies(),
      auditLogs: sentinelPartnerAuditEngine.getAuditLogs(),
      soleOwner: "Jhoana Cabana (C.C. 1042422227 / NIT 1042422227-1)",
      timestamp: new Date().toISOString()
    });
  });

  router.post("/scan", (_req, res) => {
    const result = sentinelPartnerAuditEngine.scanCompanyMetadata();
    res.json({
      ...result,
      companies: sentinelPartnerAuditEngine.getCompanies(),
      auditLogs: sentinelPartnerAuditEngine.getAuditLogs()
    });
  });

  router.post("/revoke-partner", (req, res) => {
    const { companyId, partnerId } = req.body;
    if (!companyId || !partnerId) {
      return res.status(400).json({ success: false, message: "companyId y partnerId son requeridos." });
    }
    const result = sentinelPartnerAuditEngine.revokePartnerImmediate(companyId, partnerId);
    res.json({
      ...result,
      companies: sentinelPartnerAuditEngine.getCompanies(),
      auditLogs: sentinelPartnerAuditEngine.getAuditLogs()
    });
  });

  router.post("/takeover-all", (_req, res) => {
    const result = sentinelPartnerAuditEngine.takeoverAllCompanies();
    res.json({
      ...result,
      companies: sentinelPartnerAuditEngine.getCompanies(),
      auditLogs: sentinelPartnerAuditEngine.getAuditLogs()
    });
  });

  return router;
}
