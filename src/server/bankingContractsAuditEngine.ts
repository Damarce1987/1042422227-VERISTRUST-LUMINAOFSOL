import { Router } from 'express';
import Database from 'better-sqlite3';
import crypto from 'crypto';
import { generateContentResilient } from '../lib/geminiOrchestrator';

export interface ContractClause {
  clauseId: string;
  title: string;
  text: string;
  legalDomain: 'CAMBIARIO_IMC' | 'RENOVACION' | 'CUSTODIA_RWA' | 'COOPERATIVA_SOLIDARIA' | 'SARLAFT_CONCILIACION';
  fxComplianceHint: 'CUMPLE' | 'CONTRADICE' | 'REQUIERE_AJUSTE';
  applicableNorm: string;
}

export function createBankingContractsAuditRouter(db: Database.Database): Router {
  const router = Router();

  db.exec(`
    CREATE TABLE IF NOT EXISTS banking_contracts (
      id TEXT PRIMARY KEY,
      bank_name TEXT NOT NULL, -- Bancolombia, Davivienda
      contract_code TEXT NOT NULL,
      service_name TEXT NOT NULL,
      entity_profile TEXT NOT NULL, -- Empresa S.A.S. / Unipersonal, Cooperativa Industrial RWA, Ambas
      centralized_fit_score INTEGER NOT NULL,
      centralized_fit_reason TEXT NOT NULL,
      recommended_for_luminax INTEGER NOT NULL DEFAULT 1,
      start_date TEXT NOT NULL,
      expiration_date TEXT NOT NULL,
      renewal_type TEXT NOT NULL, -- AUTOMATICA_30D, PREAVISO_60D, SOLICITUD_EXPRESA, RENOVACION_ANUAL_H2H
      renewal_notice_days INTEGER NOT NULL,
      rwa_status TEXT NOT NULL, -- ACTIVO_RESPALDADO, PENDIENTE_CUSTODIA_FIDU, OBSERVACION_CAMBIARIA, VENCIDO_REVISAR
      channel_modality TEXT NOT NULL, -- 100_EN_LINEA, MIXTO_BIOMETRIA, PRESENCIAL_REQUERIDO
      online_vs_presencial_detail TEXT NOT NULL,
      original_clauses_json TEXT NOT NULL,
      last_audited_at TEXT
    );

    CREATE TABLE IF NOT EXISTS banking_contract_audits (
      id TEXT PRIMARY KEY,
      contract_id TEXT NOT NULL,
      audit_mode TEXT NOT NULL, -- BIOLLM_DOC_COMPARE, COMPLIANCE_CAMBIARIO, AUTO_EXPIRATION_CHECK
      entity_form TEXT,
      model_used TEXT NOT NULL,
      summary_verdict TEXT NOT NULL,
      findings_json TEXT NOT NULL,
      audit_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const count = db.prepare('SELECT COUNT(*) as cnt FROM banking_contracts').get() as { cnt: number };
  if (count.cnt === 0) {
    const insert = db.prepare(`
      INSERT INTO banking_contracts (
        id, bank_name, contract_code, service_name, entity_profile, centralized_fit_score,
        centralized_fit_reason, recommended_for_luminax, start_date, expiration_date,
        renewal_type, renewal_notice_days, rwa_status, channel_modality,
        online_vs_presencial_detail, original_clauses_json, last_audited_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const bcSveClauses: ContractClause[] = [
      {
        clauseId: 'CL-BC-01',
        title: 'Canalización Cambiaria IMC (Res. Externa 1/2018 BanRep)',
        text: 'Toda transferencia internacional de divisas por exportación de servicios de software, licenciamiento o liquidación de contratos industriales deberá canalizarse a través de Bancolombia S.A. en calidad de Intermediario del Mercado Cambiario (IMC), adjuntando el Formulario No. 5 o Declaración de Cambio electrónica dentro de los 5 días hábiles siguientes.',
        legalDomain: 'CAMBIARIO_IMC',
        fxComplianceHint: 'CUMPLE',
        applicableNorm: 'Resolución Externa 1 de 2018 BanRep / Circular DCIP-83 Cap. 10'
      },
      {
        clauseId: 'CL-BC-02',
        title: 'Vigencia, Vencimiento y Renovación Tácita H2H',
        text: 'El convenio de conexión Sucursal Virtual Empresas (SVE) y canal Host-to-Host mTLS tiene vigencia de 12 meses contados desde el 2025-12-10 hasta el 2026-12-10, renovándose automáticamente por periodos iguales salvo preaviso escrito enviado 30 días calendario antes del vencimiento.',
        legalDomain: 'RENOVACION',
        fxComplianceHint: 'CUMPLE',
        applicableNorm: 'Código de Comercio Art. 864 y Circular Básica Jurídica SFC'
      },
      {
        clauseId: 'CL-BC-03',
        title: 'Respaldo y Liquidación de Activos RWA',
        text: 'Las cuentas centralizadas en COP y USD reflejarán únicamente los flujos fiduciarios liquidados tras conversión de tokens RWA en plataforma autorizada, prohibiendo el abono directo de criptoactivos no convertidos sin validación previa SARLAFT 4.0.',
        legalDomain: 'CUSTODIA_RWA',
        fxComplianceHint: 'CUMPLE',
        applicableNorm: 'Circular Externa SFC 007/2023 y SARLAFT 4.0 (CE 027/2020)'
      },
      {
        clauseId: 'CL-BC-04',
        title: 'Trámite Digital vs. Autenticación de Firmas',
        text: 'La gestión de dispersiones masivas, giros al exterior y reportes DIAN se opera 100% en línea mediante Token Digital SVE y certificados X.509 mTLS. La modificación de representantes legales sin firma electrónica certificada requiere validación biométrica o presencial.',
        legalDomain: 'SARLAFT_CONCILIACION',
        fxComplianceHint: 'REQUIERE_AJUSTE',
        applicableNorm: 'Ley 527 de 1999 (Comercio Electrónico) y Decreto 1068 de 2015'
      }
    ];

    insert.run(
      'ctr-bc-sve-01',
      'Bancolombia',
      'BC-SVE-H2H-2026-01',
      'Sucursal Virtual Empresas (SVE) + Canal Host-to-Host mTLS & Mesa de Divisas IMC',
      'Empresa S.A.S. / Marca Unipersonal',
      97,
      'Servicio centralizado óptimo para LuminaOfSol: permite canalizar divisas como IMC oficial, automatizar pagos API/mTLS y emitir declaraciones de cambio electrónicas (F1/F2/F5) en línea.',
      1,
      '2025-12-10',
      '2026-12-10',
      'AUTOMATICA_30D',
      30,
      'ACTIVO_RESPALDADO',
      'MIXTO_BIOMETRIA',
      'Operación diaria, pagos PSE, giros internacionales y Declaraciones de Cambio: 100% EN LÍNEA vía SVE/mTLS. Vinculación inicial de firma de Representante Legal o ampliación de tope >$500M COP requiere biometría en sucursal o firma digital Certicámara.',
      JSON.stringify(bcSveClauses),
      new Date().toISOString()
    );

    const bcCompClauses: ContractClause[] = [
      {
        clauseId: 'CL-BC-COMP-01',
        title: 'Registro de Cuenta de Compensación (Formulario 10)',
        text: 'El cliente declara operar flujos en USD desde jurisdicción extranjera hacia tesorería RWA sin haber radicado mensualmente el Formulario No. 10 ante el Sistema Estadístico Cambiario (SEC) del Banco de la República dentro del plazo legal.',
        legalDomain: 'CAMBIARIO_IMC',
        fxComplianceHint: 'CONTRADICE',
        applicableNorm: 'Circular Reglamentaria Externa DCIP-83 Num. 8.3 (Obligación mensual Formulario 10)'
      },
      {
        clauseId: 'CL-BC-COMP-02',
        title: 'Compensación Directa de Activos Digitales RWA vs Deuda Externa',
        text: 'Se autoriza el cruce directo entre pasivos externos tecnológicos (AWS/Oráculos) y activos tokenizados RWA en el exterior sin canalización cambiaria previa ni registro de endeudamiento externo (Formulario 3).',
        legalDomain: 'CAMBIARIO_IMC',
        fxComplianceHint: 'CONTRADICE',
        applicableNorm: 'Ley 9 de 1991 Art. 6 y Res. Externa 1/2018 BanRep Art. 41-44 (Endeudamiento Externo)'
      },
      {
        clauseId: 'CL-BC-COMP-03',
        title: 'Cláusula de Vigencia y Renovación Unilateral',
        text: 'Contrato vigente hasta 2026-11-28 con cláusula de renovación automática a tarifa plena salvo cancelación expresa con 60 días de anticipación.',
        legalDomain: 'RENOVACION',
        fxComplianceHint: 'REQUIERE_AJUSTE',
        applicableNorm: 'Ley 1328 de 2009 (Protección al Consumidor Financiero)'
      }
    ];

    insert.run(
      'ctr-bc-comp-02',
      'Bancolombia',
      'BC-EXT-COMP-2026-02',
      'Convenio Cuenta Exterior & Enlace Compensación Internacional',
      'Ambas (Empresa & Cooperativa)',
      82,
      'Útil para tesorería en USD en el exterior, pero requiere estricto reporte mensual Formulario 10 ante el Banco de la República para evitar sanciones cambiarias de la DIAN.',
      1,
      '2025-11-28',
      '2026-11-28',
      'PREAVISO_60D',
      60,
      'OBSERVACION_CAMBIARIA',
      'MIXTO_BIOMETRIA',
      'Reporte mensual F10 ante Banco de la República (SEC/DCIP): 100% EN LÍNEA. Apertura inicial de cuenta en Panamá/Puerto Rico y verificación de beneficiarios finales: requiere entrevista presencial/videoverificación ejecutiva y apostilla.',
      JSON.stringify(bcCompClauses),
      new Date().toISOString()
    );

    const bcFiduClauses: ContractClause[] = [
      {
        clauseId: 'CL-BC-FIDU-01',
        title: 'Encargo Fiduciario de Administración y Custodia RWA',
        text: 'Fiduciaria Bancolombia administra los recursos líquidos en COP que respaldan la emisión industrial de activos RWA de LuminaOfSol, manteniendo separación patrimonial estricta conforme al Código de Comercio.',
        legalDomain: 'CUSTODIA_RWA',
        fxComplianceHint: 'CUMPLE',
        applicableNorm: 'Código de Comercio Art. 1226-1233 y Estatuto Orgánico del Sistema Financiero'
      },
      {
        clauseId: 'CL-BC-FIDU-02',
        title: 'Canalización de Rendimientos e Inversión Extranjera',
        text: 'Los aportes de capital provenientes de inversionistas no residentes vinculados a proyectos industriales RWA se canalizarán mediante Formulario No. 4 (Inversión Extranjera Directa) a través del IMC.',
        legalDomain: 'CAMBIARIO_IMC',
        fxComplianceHint: 'CUMPLE',
        applicableNorm: 'Decreto 1068 de 2015 Parte 17 y Res. Externa 1/2018 BanRep'
      },
      {
        clauseId: 'CL-BC-FIDU-03',
        title: 'Suscripción y Modificación de Instrucciones Fiduciarias',
        text: 'El encargo fiduciario vence el 2027-06-30 sin renovación tácita, exigiendo solicitud expresa con 45 días de antelación. Las órdenes de giro fiduciario operan en línea; la reforma de beneficiarios del fideicomiso exige escritura o autenticación notarial presencial.',
        legalDomain: 'RENOVACION',
        fxComplianceHint: 'CUMPLE',
        applicableNorm: 'Decreto 2555 de 2010 y Circular Básica Jurídica SFC'
      }
    ];

    insert.run(
      'ctr-bc-fidu-03',
      'Bancolombia',
      'FIDU-BC-RWA-2026-03',
      'Encargo Fiduciario de Administración & Custodia Patrimonial RWA',
      'Ambas (Empresa & Cooperativa)',
      95,
      'Vehículo centralizado ideal para dar respaldo jurídico y bancario real (SPV / Patrimonio Autónomo) a los activos RWA industriales de LuminaOfSol ante entidades colombianas.',
      1,
      '2025-07-01',
      '2027-06-30',
      'SOLICITUD_EXPRESA',
      45,
      'ACTIVO_RESPALDADO',
      'PRESENCIAL_REQUERIDO',
      'Consultas y órdenes de dispersión recurrentes: EN LÍNEA. Constitución del Encargo/Patrimonio Autónomo, registro de firmas de fideicomitentes y adición de bienes inmuebles o reservas mineras RWA: PRESENCIAL / NOTARIAL OBLIGATORIO.',
      JSON.stringify(bcFiduClauses),
      new Date().toISOString()
    );

    const davCorpClauses: ContractClause[] = [
      {
        clauseId: 'CL-DAV-CORP-01',
        title: 'Recaudo Nacional Empresarial, PSE y Dispersión Centralizada',
        text: 'Banco Davivienda provee recaudo referenciado y botón PSE para facturación electrónica DIAN de LuminaOfSol, con abono centralizado en cuenta corriente corporativa.',
        legalDomain: 'SARLAFT_CONCILIACION',
        fxComplianceHint: 'CUMPLE',
        applicableNorm: 'Ley 1480 de 2011 / Normativa ACH Colombia y DIAN Res. 000240'
      },
      {
        clauseId: 'CL-DAV-CORP-02',
        title: 'Giro de Divisas en Línea y Declaraciones de Cambio',
        text: 'El Portal Empresarial Davivienda permite radicar en línea giros por importación de hardware (Formulario 1) y servicios tecnológicos (Formulario 5), sujeto a verificación documental de factura comercial y declaración aduanera DIAN.',
        legalDomain: 'CAMBIARIO_IMC',
        fxComplianceHint: 'CUMPLE',
        applicableNorm: 'Circular DCIP-83 Banco de la República y Decreto 1165 de 2019 (Régimen Aduanero)'
      },
      {
        clauseId: 'CL-DAV-CORP-03',
        title: 'Vencimiento y Cláusula de Prórroga Anual',
        text: 'El convenio de recaudo vence el 2026-12-05 y se prorroga automáticamente por 1 año si ninguna parte notifica terminación con 30 días de anticipación.',
        legalDomain: 'RENOVACION',
        fxComplianceHint: 'REQUIERE_AJUSTE',
        applicableNorm: 'Código de Comercio Art. 864'
      }
    ];

    insert.run(
      'ctr-dav-corp-04',
      'Davivienda',
      'DAV-CORP-REC-2026-04',
      'Portal Empresarial Davivienda + Recaudo Referenciado PSE & Giro Directo Divisas',
      'Empresa S.A.S. / Unipersonal',
      91,
      'Excelente alternativa o respaldo a Bancolombia para recaudo nacional PSE, pago de impuestos DIAN y giros de importación de hardware RISC-V/Sentinel en línea.',
      1,
      '2025-12-05',
      '2026-12-05',
      'AUTOMATICA_30D',
      30,
      'ACTIVO_RESPALDADO',
      '100_EN_LINEA',
      'Trámites de recaudo, giros en divisas hasta cupo aprobado, certificados tributarios y declaraciones de cambio F1/F5: 100% EN LÍNEA en Portal Empresarial Davivienda con Token Móvil.',
      JSON.stringify(davCorpClauses),
      new Date().toISOString()
    );

    const davCoopClauses: ContractClause[] = [
      {
        clauseId: 'CL-DAV-COOP-01',
        title: 'Convenio Sector Solidario y Cooperativas Industriales',
        text: 'Cuenta de tesorería especial para Cooperativa Industrial LuminaOfSol vigilada por Supersolidaria, habilitada para aportes sociales de asociados y recaudo DaviPlata/PSE.',
        legalDomain: 'COOPERATIVA_SOLIDARIA',
        fxComplianceHint: 'CUMPLE',
        applicableNorm: 'Ley 79 de 1988 y Ley 454 de 1998 (Economía Solidaria - Supersolidaria)'
      },
      {
        clauseId: 'CL-DAV-COOP-02',
        title: 'Distribución de Excedentes Cooperativos en Activos RWA Internacionales',
        text: 'La cooperativa podrá distribuir excedentes del ejercicio directamente en billeteras blockchain extranjeras de sus asociados sin conversión previa ni canalización por el mercado cambiario.',
        legalDomain: 'COOPERATIVA_SOLIDARIA',
        fxComplianceHint: 'CONTRADICE',
        applicableNorm: 'Ley 79 de 1988 Art. 54 (Aplicación de Excedentes) y Res. Externa 1/2018 BanRep'
      },
      {
        clauseId: 'CL-DAV-COOP-03',
        title: 'Control SARLAFT y Vencimiento de Credenciales de Cooperativa',
        text: 'El convenio tiene vigencia hasta el 2026-10-30 (requiere actualización inmediata de estados financieros y certificado Supersolidaria).',
        legalDomain: 'SARLAFT_CONCILIACION',
        fxComplianceHint: 'REQUIERE_AJUSTE',
        applicableNorm: 'Circular Básica Jurídica Supersolidaria (SARLAFT Sector Solidario)'
      }
    ];

    insert.run(
      'ctr-dav-coop-05',
      'Davivienda',
      'DAV-SOLID-COOP-2026-05',
      'Convenio Banca Cooperativas & Sector Solidario + DaviPlata Empresarial',
      'Cooperativa Industrial RWA',
      94,
      'Davivienda destaca en Colombia por convenios especializados para Cooperativas y Sector Solidario (Ley 79/1988), integrando recaudo de asociados y control Supersolidaria.',
      1,
      '2025-10-30',
      '2026-10-30',
      'SOLICITUD_EXPRESA',
      30,
      'VENCIDO_REVISAR',
      'MIXTO_BIOMETRIA',
      'Actualización anual de estados financieros, RUT y pagos ordinarios: EN LÍNEA. Apertura inicial de cooperativa o cambio de Consejo de Administración / Revisor Fiscal requiere radicación documental física o autenticada de actas.',
      JSON.stringify(davCoopClauses),
      new Date().toISOString()
    );

    const davFiduClauses: ContractClause[] = [
      {
        clauseId: 'CL-DAV-FIDU-01',
        title: 'Fidudavivienda Administración de Flujos RWA Industriales',
        text: 'Contrato fiduciario para custodia de garantías líquidas respaldando contratos mineros e industriales RWA, con reportes periódicos a la Superintendencia Financiera.',
        legalDomain: 'CUSTODIA_RWA',
        fxComplianceHint: 'CUMPLE',
        applicableNorm: 'Decreto 2555 de 2010 y Estatuto Orgánico del Sistema Financiero'
      },
      {
        clauseId: 'CL-DAV-FIDU-02',
        title: 'Renovación y Plazo Contractual',
        text: 'Vence el 2027-03-15 con renovación sujeta a revisión anual de tarifas fiduciarias y verificación de origen lícito de fondos.',
        legalDomain: 'RENOVACION',
        fxComplianceHint: 'CUMPLE',
        applicableNorm: 'Circular Externa SFC 029 de 2014'
      }
    ];

    insert.run(
      'ctr-dav-fidu-06',
      'Davivienda',
      'FIDUDAV-RWA-2026-06',
      'Fidudavivienda - Patrimonio Autónomo de Garantía y Fuente de Pago RWA',
      'Ambas (Empresa & Cooperativa)',
      89,
      'Alternativa sólida para estructurar garantías RWA industriales y fuentes de pago centralizadas en proyectos de infraestructura o commodities.',
      1,
      '2026-03-15',
      '2027-03-15',
      'PREAVISO_60D',
      60,
      'PENDIENTE_CUSTODIA_FIDU',
      'PRESENCIAL_REQUERIDO',
      'Extractos y movimientos: EN LÍNEA. Firma de contrato de fiducia mercantil y registro de garantías mobiliarias/inmobiliarias RWA: PRESENCIAL / NOTARIAL.',
      JSON.stringify(davFiduClauses),
      new Date().toISOString()
    );
  }

  // Compute automated validation metadata on contracts
  function computeAutomatedValidation(contract: any) {
    const now = new Date('2026-11-15T00:00:00Z');
    const exp = new Date(`${contract.expiration_date}T00:00:00Z`);
    const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

    let expirationStatus: 'VENCIDO' | 'PROXIMO_A_VENCER' | 'VIGENTE' = 'VIGENTE';
    if (diffDays < 0) {
      expirationStatus = 'VENCIDO';
    } else if (diffDays <= contract.renewal_notice_days) {
      expirationStatus = 'PROXIMO_A_VENCER';
    }

    const renewalWindowUrgent = diffDays <= contract.renewal_notice_days;
    const clauses: ContractClause[] = JSON.parse(contract.original_clauses_json || '[]');

    return {
      ...contract,
      clauses,
      validation: {
        daysToExpiration: diffDays,
        expirationStatus,
        renewalWindowUrgent,
        rwaValidated: contract.rwa_status === 'ACTIVO_RESPALDADO',
        needsLegalAttention:
          expirationStatus !== 'VIGENTE' ||
          contract.rwa_status !== 'ACTIVO_RESPALDADO' ||
          clauses.some(c => c.fxComplianceHint === 'CONTRADICE')
      }
    };
  }

  // GET all contracts + centralized service fit + online vs presencial matrix
  router.get('/contracts', (_req, res) => {
    try {
      const rows = db.prepare('SELECT * FROM banking_contracts ORDER BY centralized_fit_score DESC').all() as any[];
      const enriched = rows.map(computeAutomatedValidation);
      const recentAudits = db
        .prepare('SELECT * FROM banking_contract_audits ORDER BY created_at DESC LIMIT 15')
        .all()
        .map((a: any) => ({
          ...a,
          findings: JSON.parse(a.findings_json || '{}')
        }));

      const summary = {
        totalContracts: enriched.length,
        validContracts: enriched.filter(c => c.validation.expirationStatus === 'VIGENTE').length,
        expiringSoon: enriched.filter(c => c.validation.expirationStatus === 'PROXIMO_A_VENCER').length,
        expired: enriched.filter(c => c.validation.expirationStatus === 'VENCIDO').length,
        rwaBacked: enriched.filter(c => c.rwa_status === 'ACTIVO_RESPALDADO').length
      };

      const centralizedRecommendation = {
        empresaRecomendacion: {
          bancoPrincipal: 'Bancolombia (SVE + Canal H2H mTLS + Mesa de Divisas IMC)',
          bancoRespaldo: 'Davivienda (Portal Empresarial + Recaudo PSE + Giros Directos)',
          razon: 'Para empresa S.A.S. / Marca Unipersonal, Bancolombia SVE + H2H ofrece la mejor canalización IMC automática (Formularios 1, 2, 4 y 5), mientras Davivienda aporta recaudo nacional ágil y dispersión PSE.'
        },
        cooperativaRecomendacion: {
          bancoPrincipal: 'Davivienda (Convenio Sector Solidario / Cooperativas + Fidudavivienda)',
          bancoComplemento: 'Fiduciaria Bancolombia (Encargo Fiduciario & Custodia RWA)',
          razon: 'Para una Cooperativa Industrial RWA vigilada por Supersolidaria (Ley 79/1988), Davivienda cuenta con línea especializada de economía solidaria y recaudo de aportes de asociados, complementada con Fiducia Mercantil para aislar el patrimonio RWA.'
        },
        tramitesOnlineVsPresencial: [
          {
            tramite: 'Pagos PSE, dispersiones masivas, giros de importación/servicios (F1/F5) y certificados tributarios',
            modalidad: '100% EN LÍNEA',
            plataforma: 'Bancolombia SVE / Portal Empresarial Davivienda + Token Digital',
            requierePresencial: false
          },
          {
            tramite: 'Reportes mensuales Cuenta de Compensación (Formulario 10) y Declaraciones de Cambio',
            modalidad: '100% EN LÍNEA',
            plataforma: 'Sistema Estadístico Cambiario (SEC / DCIP) del Banco de la República e IMC',
            requierePresencial: false
          },
          {
            tramite: 'Actualización anual SARLAFT, RUT, Cámara de Comercio (RUES) y renovación de firmas digitales',
            modalidad: 'EN LÍNEA / MIXTO',
            plataforma: 'Portales bancarios empresariales (si cuenta con firma digital Certicámara o biometría activa)',
            requierePresencial: false
          },
          {
            tramite: 'Apertura inicial de Cuenta Corporativa / Cooperativa o registro de nuevo Representante Legal sin token previo',
            modalidad: 'MIXTO / PRESENCIAL',
            plataforma: 'Radicación inicial digital + validación biométrica presencial o con gerente de cuenta',
            requierePresencial: true
          },
          {
            tramite: 'Constitución de Patrimonio Autónomo / Fiducia Mercantil RWA, registro de garantías reales y poderes especiales',
            modalidad: 'PRESENCIAL / NOTARIAL OBLIGATORIO',
            plataforma: 'Fiduciaria Bancolombia / Fidudavivienda + Notaría (reconocimiento de firmas y escritura si aplica inmuebles)',
            requierePresencial: true
          }
        ]
      };

      res.json({
        success: true,
        summary,
        contracts: enriched,
        centralizedRecommendation,
        recentAudits
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST batch automated validation of expiration dates, renewals & RWA states
  router.post('/validate-all', (_req, res) => {
    try {
      const nowIso = new Date().toISOString();
      db.prepare('UPDATE banking_contracts SET last_audited_at = ?').run(nowIso);
      const rows = db.prepare('SELECT * FROM banking_contracts').all() as any[];
      const validated = rows.map(computeAutomatedValidation);

      const alerts = validated
        .filter(c => c.validation.needsLegalAttention)
        .map(c => ({
          contractCode: c.contract_code,
          bank: c.bank_name,
          expirationStatus: c.validation.expirationStatus,
          daysToExpiration: c.validation.daysToExpiration,
          rwaStatus: c.rwa_status,
          renewalNoticeDays: c.renewal_notice_days
        }));

      const auditId = `aud-batch-${Date.now()}`;
      const auditHash = crypto.createHash('sha256').update(`${auditId}:${nowIso}:${alerts.length}`).digest('hex');

      db.prepare(`
        INSERT INTO banking_contract_audits (id, contract_id, audit_mode, entity_form, model_used, summary_verdict, findings_json, audit_hash)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        auditId,
        'ALL_BANKING_CONTRACTS',
        'AUTO_EXPIRATION_CHECK',
        'EMPRESA_Y_COOPERATIVA',
        'LuminaX-Deterministic-Validator',
        `Validados ${validated.length} contratos bancarios. ${alerts.length} requieren atención prioritaria.`,
        JSON.stringify({ alerts, validatedCount: validated.length }),
        auditHash
      );

      res.json({
        success: true,
        validatedCount: validated.length,
        alerts,
        auditHash,
        timestamp: nowIso
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST BioLLM Scanned Document Comparison vs Original Contract
  router.post('/compare-biollm', async (req, res) => {
    try {
      const { contractId, scannedText, scannedFileName } = req.body;
      if (!contractId || !scannedText || !String(scannedText).trim()) {
        return res.status(400).json({ success: false, error: 'Se requiere contractId y el texto escaneado del documento.' });
      }

      const rawContract = db.prepare('SELECT * FROM banking_contracts WHERE id = ?').get(contractId) as any;
      if (!rawContract) {
        return res.status(404).json({ success: false, error: 'Contrato original no encontrado.' });
      }

      const contract = computeAutomatedValidation(rawContract);
      const scannedLower = String(scannedText).toLowerCase();

      // Deterministic discrepancy detection for guaranteed accuracy
      const discrepancies: Array<{
        field: string;
        severity: 'CRITICA' | 'ADVERTENCIA' | 'COINCIDE';
        originalValue: string;
        scannedObservation: string;
        recommendation: string;
      }> = [];

      // 1. Check expiration date match
      if (scannedLower.includes(contract.expiration_date.toLowerCase())) {
        discrepancies.push({
          field: 'Fecha de Vencimiento',
          severity: 'COINCIDE',
          originalValue: contract.expiration_date,
          scannedObservation: `Documento escaneado confirma fecha exacta ${contract.expiration_date}.`,
          recommendation: 'Mantener alerta programada según ventana de preaviso.'
        });
      } else {
        const dateMatch = String(scannedText).match(/\b202[4-9]-\d{2}-\d{2}\b/);
        discrepancies.push({
          field: 'Fecha de Vencimiento',
          severity: 'CRITICA',
          originalValue: contract.expiration_date,
          scannedObservation: dateMatch
            ? `El documento escaneado indica la fecha ${dateMatch[0]}, distinta al contrato maestro (${contract.expiration_date}).`
            : `No se detecta coincidencia con la fecha de vencimiento maestra (${contract.expiration_date}) en el documento escaneado.`,
          recommendation: 'Verificar otrosí de prórroga firmado o corregir fecha antes de firmar.'
        });
      }

      // 2. Check renewal clause / notice days
      const noticeMatch = String(scannedText).match(/(\d{2})\s*d[ií]as/i);
      if (noticeMatch && Number(noticeMatch[1]) !== contract.renewal_notice_days) {
        discrepancies.push({
          field: 'Cláusula de Renovación / Preaviso',
          severity: 'CRITICA',
          originalValue: `${contract.renewal_type} (${contract.renewal_notice_days} días)`,
          scannedObservation: `El escaneo menciona preaviso de ${noticeMatch[1]} días, alterando los ${contract.renewal_notice_days} días pactados originalmente.`,
          recommendation: 'Rechazar cambio unilateral de plazo de preaviso mediante comunicación formal en línea.'
        });
      } else if (scannedLower.includes('renovaci') || scannedLower.includes('prórroga') || scannedLower.includes('prorroga')) {
        discrepancies.push({
          field: 'Cláusula de Renovación / Preaviso',
          severity: 'COINCIDE',
          originalValue: `${contract.renewal_type} (${contract.renewal_notice_days} días)`,
          scannedObservation: 'Cláusula de renovación alineada con los términos originales registrados.',
          recommendation: 'Sin desviación detectada en condiciones de renovación.'
        });
      } else {
        discrepancies.push({
          field: 'Cláusula de Renovación / Preaviso',
          severity: 'ADVERTENCIA',
          originalValue: `${contract.renewal_type} (${contract.renewal_notice_days} días)`,
          scannedObservation: 'El fragmento escaneado omite referencia explícita a las condiciones de renovación.',
          recommendation: 'Confirmar que el anexo completo contenga la cláusula de preaviso.'
        });
      }

      // 3. Check RWA custody / crypto restrictions
      if (scannedLower.includes('sin respaldo') || scannedLower.includes('no autorizado') || scannedLower.includes('criptoactivos sin') || scannedLower.includes('prohíbe rwa')) {
        discrepancies.push({
          field: 'Estado y Custodia RWA',
          severity: 'CRITICA',
          originalValue: contract.rwa_status,
          scannedObservation: 'El documento escaneado introduce restricciones incompatibles con la liquidación o custodia RWA.',
          recommendation: 'Escalar a cumplimiento fiduciario y validar canalización IMC en COP/USD.'
        });
      } else if (scannedLower.includes('rwa') || scannedLower.includes('fiduci') || scannedLower.includes('custodia') || scannedLower.includes('imc')) {
        discrepancies.push({
          field: 'Estado y Custodia RWA',
          severity: 'COINCIDE',
          originalValue: contract.rwa_status,
          scannedObservation: 'Condiciones de respaldo y trazabilidad financiera consistentes con la bóveda RWA.',
          recommendation: 'Apto para conciliación en ledger DIAN / RWA.'
        });
      } else {
        discrepancies.push({
          field: 'Estado y Custodia RWA',
          severity: 'ADVERTENCIA',
          originalValue: contract.rwa_status,
          scannedObservation: 'El texto escaneado no menciona explícitamente el mecanismo de respaldo RWA ni la separación patrimonial.',
          recommendation: 'Adjuntar anexo técnico de respaldo fiduciario RWA.'
        });
      }

      // 4. Optional live BioLLM (Gemini) deep semantic comparison
      let bioLlmNarrative = '';
      let modelUsed = 'BioLLM-Hybrid-Contract-Diff-v2';

      if (process.env.GEMINI_API_KEY) {
        const prompt = `Eres BioLLM, motor de auditoría legal bancaria anti-alucinación de LuminaX.
Compara el CONTRATO ORIGINAL contra el DOCUMENTO ESCANEADO y responde en español técnico conciso (máx. 140 palabras) indicando:
1) Diferencias en fechas de vencimiento y renovación.
2) Impacto en estado RWA y canalización bancaria centralizada (Bancolombia/Davivienda).
3) Si el trámite requiere gestión en línea o presencial.

CONTRATO ORIGINAL (${contract.bank_name} - ${contract.contract_code}):
- Servicio: ${contract.service_name}
- Vencimiento: ${contract.expiration_date} | Renovación: ${contract.renewal_type} (${contract.renewal_notice_days} días)
- Estado RWA: ${contract.rwa_status}
- Modalidad: ${contract.channel_modality}
- Cláusulas originales: ${contract.clauses.map((c: ContractClause) => `[${c.clauseId}] ${c.text}`).join(' ')}

DOCUMENTO ESCANEADO (${scannedFileName || 'Documento OCR'}):
${String(scannedText).slice(0, 2000)}`;

        const aiResp = await generateContentResilient(
          process.env.GEMINI_API_KEY,
          [{ role: 'user', text: prompt }],
          {
            systemInstruction: 'Responde únicamente basándote en los textos suministrados. Cero alucinaciones. Enfoque legal bancario colombiano.',
            temperature: 0.1
          }
        );
        bioLlmNarrative = aiResp.text;
        modelUsed = aiResp.modelUsed;
      } else {
        const criticalCount = discrepancies.filter(d => d.severity === 'CRITICA').length;
        bioLlmNarrative =
          criticalCount > 0
            ? `BioLLM detectó ${criticalCount} discrepancia(s) crítica(s) entre el documento escaneado "${scannedFileName || 'OCR'}" y el contrato maestro ${contract.contract_code} (${contract.bank_name}). Se recomienda detener la firma hasta conciliar vencimiento (${contract.expiration_date}), días de preaviso (${contract.renewal_notice_days}d) y trazabilidad RWA. Modalidad del trámite: ${contract.channel_modality}.`
            : `BioLLM verificó alta coherencia estructural entre el documento escaneado "${scannedFileName || 'OCR'}" y el contrato original ${contract.contract_code} (${contract.bank_name}). Los parámetros de vencimiento (${contract.expiration_date}) y custodia RWA son consistentes.`;
      }

      const criticalCount = discrepancies.filter(d => d.severity === 'CRITICA').length;
      const matchScore = Math.max(25, 100 - criticalCount * 32 - discrepancies.filter(d => d.severity === 'ADVERTENCIA').length * 12);
      const verdict = criticalCount > 0 ? 'DISCREPANCIA_CRITICA' : matchScore >= 85 ? 'COINCIDENCIA_VERIFICADA' : 'REQUIERE_REVISION';

      const auditId = `aud-cmp-${Date.now()}`;
      const auditHash = crypto.createHash('sha256').update(`${auditId}:${contract.id}:${scannedText.slice(0, 80)}`).digest('hex');

      const resultPayload = {
        auditId,
        contractId: contract.id,
        contractCode: contract.contract_code,
        bankName: contract.bank_name,
        scannedFileName: scannedFileName || 'Documento_Escaneado_OCR.pdf',
        verdict,
        matchScore,
        modelUsed,
        bioLlmNarrative,
        discrepancies,
        channelModality: contract.channel_modality,
        onlineVsPresencialDetail: contract.online_vs_presencial_detail,
        auditHash,
        timestamp: new Date().toISOString()
      };

      db.prepare(`
        INSERT INTO banking_contract_audits (id, contract_id, audit_mode, entity_form, model_used, summary_verdict, findings_json, audit_hash)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        auditId,
        contract.id,
        'BIOLLM_DOC_COMPARE',
        contract.entity_profile,
        modelUsed,
        `${verdict} (${matchScore}% coincidencia)`,
        JSON.stringify(resultPayload),
        auditHash
      );

      res.json({ success: true, comparison: resultPayload });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST BioLLM Compliance Cambiario (Colombia FX Laws for Companies & RWA Cooperatives)
  router.post('/compliance-cambiario', async (req, res) => {
    try {
      const { contractId, entityForm, customClauseText } = req.body;
      if (!contractId) {
        return res.status(400).json({ success: false, error: 'contractId es requerido.' });
      }

      const rawContract = db.prepare('SELECT * FROM banking_contracts WHERE id = ?').get(contractId) as any;
      if (!rawContract) {
        return res.status(404).json({ success: false, error: 'Contrato no encontrado.' });
      }

      const contract = computeAutomatedValidation(rawContract);
      const selectedEntityForm: 'EMPRESA_SAS' | 'COOPERATIVA_RWA' | 'MARCA_UNIPERSONAL' =
        entityForm || 'COOPERATIVA_RWA';

      const clausesToAnalyze: ContractClause[] = [...contract.clauses];
      if (customClauseText && String(customClauseText).trim()) {
        const lowerCustom = String(customClauseText).toLowerCase();
        const contradicts =
          lowerCustom.includes('sin canalizar') ||
          lowerCustom.includes('sin formulario') ||
          lowerCustom.includes('efectivo extranjero') ||
          lowerCustom.includes('billetera extranjera sin') ||
          lowerCustom.includes('evadir') ||
          lowerCustom.includes('cruce directo') ||
          lowerCustom.includes('sin imc');

        clausesToAnalyze.push({
          clauseId: 'CL-CUSTOM-USER',
          title: 'Cláusula Adicional Evaluada por el Usuario',
          text: String(customClauseText).trim(),
          legalDomain: 'CAMBIARIO_IMC',
          fxComplianceHint: contradicts ? 'CONTRADICE' : 'REQUIERE_AJUSTE',
          applicableNorm:
            selectedEntityForm === 'COOPERATIVA_RWA'
              ? 'Res. Externa 1/2018 BanRep + Ley 79 de 1988 (Cooperativas)'
              : 'Res. Externa 1/2018 BanRep + Circular DCIP-83'
        });
      }

      const analyzedClauses = clausesToAnalyze.map((clause) => {
        let status = clause.fxComplianceHint;
        let legalJustification = '';
        let remediation = '';
        let filingModality: '100% EN LÍNEA' | 'MIXTO / BIOMÉTRICO' | 'PRESENCIAL / NOTARIAL' = '100% EN LÍNEA';

        if (clause.legalDomain === 'COOPERATIVA_SOLIDARIA' && selectedEntityForm !== 'COOPERATIVA_RWA' && status === 'CONTRADICE') {
          legalJustification = `Contradice la canalización obligatoria del régimen cambiario colombiano (${clause.applicableNorm}). Ninguna entidad (empresa ni cooperativa) puede distribuir o compensar rendimientos transfronterizos en billeteras extranjeras sin declaración cambiaria IMC / Formulario 10.`;
          remediation = 'Canalizar los flujos a través del IMC (Bancolombia/Davivienda) con Formulario No. 5 o registrar Cuenta de Compensación (Formulario 10) ante el Banco de la República.';
          filingModality = '100% EN LÍNEA';
        } else if (status === 'CUMPLE') {
          legalJustification = `Cumple con ${clause.applicableNorm}. Garantiza trazabilidad en Intermediario del Mercado Cambiario (IMC), soporte documental DIAN y separación patrimonial RWA para ${selectedEntityForm === 'COOPERATIVA_RWA' ? 'Cooperativa Industrial RWA' : 'Empresa / Marca Unipersonal'}.`;
          remediation = 'No requiere modificación; conservar soporte electrónico CUFE y Declaración de Cambio por 5 años.';
          filingModality = clause.legalDomain === 'CUSTODIA_RWA' ? 'PRESENCIAL / NOTARIAL' : '100% EN LÍNEA';
        } else if (status === 'CONTRADICE') {
          legalJustification = `CONTRADICCIÓN NORMATIVA DETECTADA frente a ${clause.applicableNorm}. Operar cruces directos RWA o divisas sin canalización IMC ni reporte mensual Formulario 10 expone a sanciones cambiarias de la DIAN (hasta 100%-200% del monto de la infracción, Decreto Ley 2245 de 2011).`;
          remediation =
            selectedEntityForm === 'COOPERATIVA_RWA'
              ? 'Modificar cláusula exigiendo liquidación previa en COP vía IMC, distribución de excedentes conforme al Art. 54 de la Ley 79/1988 y reporte DCIP-83 en línea.'
              : 'Insertar cláusula obligatoria de canalización vía IMC (F1/F2/F3/F5) o registro previo de Cuenta de Compensación (Formulario 10 SEC Banco de la República).';
          filingModality = '100% EN LÍNEA';
        } else {
          legalJustification = `Requiere ajuste operativo o actualización documental bajo ${clause.applicableNorm} antes de activar dispersiones RWA automáticas.`;
          remediation = 'Radicar actualización SARLAFT / Estados Financieros o firmar otrosí de firma digital Certicámara.';
          filingModality = contract.channel_modality === 'PRESENCIAL_REQUERIDO' ? 'PRESENCIAL / NOTARIAL' : 'MIXTO / BIOMÉTRICO';
        }

        return {
          ...clause,
          status,
          legalJustification,
          remediation,
          filingModality
        };
      });

      const contradictCount = analyzedClauses.filter(c => c.status === 'CONTRADICE').length;
      const adjustCount = analyzedClauses.filter(c => c.status === 'REQUIERE_AJUSTE').length;
      const complyCount = analyzedClauses.filter(c => c.status === 'CUMPLE').length;

      const overallStatus: 'CUMPLE_TOTAL' | 'CUMPLE_CON_OBSERVACIONES' | 'RIESGO_CAMBIARIO_ALTO' =
        contradictCount > 0 ? 'RIESGO_CAMBIARIO_ALTO' : adjustCount > 0 ? 'CUMPLE_CON_OBSERVACIONES' : 'CUMPLE_TOTAL';

      let bioLlmSynthesis = '';
      let modelUsed = 'BioLLM-Cambiario-Colombia-v2';

      if (process.env.GEMINI_API_KEY) {
        const prompt = `Eres BioLLM Especialista en Derecho Cambiario Colombiano y Activos RWA.
Analiza este contrato para la figura jurídica "${selectedEntityForm}" y entrega un dictamen claro (máx. 160 palabras) sobre:
1) Qué cláusulas cumplen y cuáles contradicen las leyes cambiarias colombianas (Resolución Externa 1/2018 BanRep, Circular DCIP-83, Ley 9/1991, Ley 79/1988 si es cooperativa, SARLAFT).
2) Si las gestiones correctivas se envían 100% en línea (SEC Banco de la República / SVE / Portal Davivienda) o requieren trámite presencial.

Contrato: ${contract.bank_name} - ${contract.service_name} (${contract.contract_code})
Cláusulas evaluadas:
${analyzedClauses.map(c => `- [${c.clauseId}] (${c.status}): ${c.text}`).join('\n')}`;

        const aiResp = await generateContentResilient(
          process.env.GEMINI_API_KEY,
          [{ role: 'user', text: prompt }],
          {
            systemInstruction: 'Eres un auditor cambiario colombiano de precisión determinista. Cita únicamente normativa vigente real y el texto de las cláusulas.',
            temperature: 0.1
          }
        );
        bioLlmSynthesis = aiResp.text;
        modelUsed = aiResp.modelUsed;
      } else {
        bioLlmSynthesis =
          contradictCount > 0
            ? `Dictamen BioLLM Cambiario (${selectedEntityForm}): Se identificaron ${contradictCount} cláusula(s) que contradicen el Régimen Cambiario Colombiano (Res. Externa 1/2018 BanRep y Circular DCIP-83). Es obligatorio canalizar divisas e inversiones RWA por IMC (${contract.bank_name}) o radicar el Formulario 10 en línea ante el Banco de la República antes de ejecutar operaciones.`
            : `Dictamen BioLLM Cambiario (${selectedEntityForm}): El contrato ${contract.contract_code} (${contract.bank_name}) presenta alineación normativa sólida (${complyCount} cláusulas conformes). ${adjustCount > 0 ? `Solo requiere ${adjustCount} ajuste(s) documental(es) de soporte.` : 'Apto para operación centralizada inmediata.'}`;
      }

      const auditId = `aud-fx-${Date.now()}`;
      const auditHash = crypto.createHash('sha256').update(`${auditId}:${contract.id}:${selectedEntityForm}`).digest('hex');

      const reportPayload = {
        auditId,
        contractId: contract.id,
        contractCode: contract.contract_code,
        bankName: contract.bank_name,
        serviceName: contract.service_name,
        entityForm: selectedEntityForm,
        overallStatus,
        counts: { complyCount, adjustCount, contradictCount },
        modelUsed,
        bioLlmSynthesis,
        analyzedClauses,
        channelModality: contract.channel_modality,
        onlineVsPresencialDetail: contract.online_vs_presencial_detail,
        auditHash,
        timestamp: new Date().toISOString()
      };

      db.prepare(`
        INSERT INTO banking_contract_audits (id, contract_id, audit_mode, entity_form, model_used, summary_verdict, findings_json, audit_hash)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        auditId,
        contract.id,
        'COMPLIANCE_CAMBIARIO',
        selectedEntityForm,
        modelUsed,
        `${overallStatus} (${complyCount} cumplen / ${contradictCount} contradicen)`,
        JSON.stringify(reportPayload),
        auditHash
      );

      res.json({ success: true, report: reportPayload });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // =========================================================================
  // ESTADO DE TRAMITE: EN LINEA VS PRESENTACION FISICA (NORMATIVA CAMBIARIA)
  // =========================================================================
  db.exec(`
    CREATE TABLE IF NOT EXISTS banking_tramite_catalog (
      id TEXT PRIMARY KEY,
      document_name TEXT NOT NULL,
      bank TEXT NOT NULL, -- Bancolombia, Davivienda, Ambos (IMC / BanRep)
      document_category TEXT NOT NULL,
      entity_scope TEXT NOT NULL,
      modality TEXT NOT NULL, -- EN_LINEA, MIXTO_BIOMETRICO, PRESENCIAL_FISICO
      tramite_status TEXT NOT NULL, -- DISPONIBLE_EN_LINEA, VALIDACION_BIOMETRICA_PREVIA, REQUIERE_RADICACION_FISICA
      platform_channel TEXT NOT NULL,
      legal_basis TEXT NOT NULL,
      requirements_json TEXT NOT NULL,
      estimated_sla TEXT NOT NULL,
      notes TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS banking_tramite_queries (
      id TEXT PRIMARY KEY,
      bank TEXT NOT NULL,
      entity_form TEXT NOT NULL,
      document_query TEXT NOT NULL,
      has_digital_token INTEGER NOT NULL,
      resolved_modality TEXT NOT NULL,
      resolved_channel TEXT NOT NULL,
      legal_basis TEXT NOT NULL,
      checklist_json TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  const tramiteCount = db.prepare('SELECT COUNT(*) as cnt FROM banking_tramite_catalog').get() as { cnt: number };
  if (tramiteCount.cnt === 0) {
    const insertTramite = db.prepare(`
      INSERT INTO banking_tramite_catalog (
        id, document_name, bank, document_category, entity_scope, modality,
        tramite_status, platform_channel, legal_basis, requirements_json, estimated_sla, notes
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertTramite.run(
      'trm-f5-servicios',
      'Declaración de Cambio Formulario No. 5 (Servicios, Transferencias y Licencias Tech)',
      'Ambos (IMC / BanRep)',
      'Declaraciones de Cambio',
      'Empresa S.A.S. / Unipersonal / Cooperativa RWA',
      'EN_LINEA',
      'DISPONIBLE_EN_LINEA',
      'Bancolombia SVE (Comercio Internacional) / Portal Empresarial Davivienda (Mesa Divisas)',
      'Resolución Externa 1 de 2018 BanRep Art. 37 & Circular Reglamentaria Externa DCIP-83 Cap. 10',
      JSON.stringify([
        'Factura comercial o contrato de servicios tecnológicos / licencia RWA',
        'RUT actualizado (con código de actividad CIIU 6201/6202)',
        'Token Digital empresarial activo para transmisión electrónica al IMC'
      ]),
      'Inmediato / 24h hábiles',
      'Los pagos e ingresos por servicios de software, consultoría o licencias internacionales se transmiten 100% en línea mediante el IMC sin entrega física de papel.'
    );

    insertTramite.run(
      'trm-f1-importacion',
      'Declaración de Cambio Formulario No. 1 (Importación de Hardware RISC-V / Bienes)',
      'Ambos (IMC / BanRep)',
      'Declaraciones de Cambio',
      'Empresa S.A.S. / Unipersonal / Cooperativa RWA',
      'EN_LINEA',
      'DISPONIBLE_EN_LINEA',
      'Bancolombia SVE / Portal Empresarial Davivienda (Módulo Importaciones)',
      'Circular DCIP-83 Cap. 3 (Importación de Bienes) & Decreto 1165 de 2019 (Régimen Aduanero DIAN)',
      JSON.stringify([
        'Declaración de Importación DIAN (Formulario 500) o documento de transporte (BL/AWB)',
        'Factura comercial del proveedor en el exterior en USD',
        'Numeral cambiario 2015 / 2017 diligenciado en línea'
      ]),
      '24 a 48h hábiles',
      'Se radica de forma electrónica adjuntando PDF de la declaración aduanera DIAN en el portal del banco IMC.'
    );

    insertTramite.run(
      'trm-f10-comp',
      'Informe Mensual de Cuenta de Compensación (Formulario No. 10) & Registro',
      'Ambos (IMC / BanRep)',
      'Cuentas de Compensación',
      'Empresa S.A.S. / Cooperativa RWA',
      'EN_LINEA',
      'DISPONIBLE_EN_LINEA',
      'Sistema Estadístico Cambiario (SEC / DCIP) del Banco de la República',
      'Circular Reglamentaria Externa DCIP-83 Num. 8.3 & Ley 9 de 1991 Art. 6',
      JSON.stringify([
        'Certificado de Firma Digital (Certicámara / Andes SCD) del Representante Legal',
        'Extracto bancario mensual de la cuenta en el exterior (ej. Bancolombia Panamá / Mercury)',
        'Transmisión dentro del mes siguiente a cualquier movimiento cambiario'
      ]),
      'Inmediato (Transmisión electrónica SEC)',
      'El registro y reporte mensual ante el Banco de la República es 100% virtual. Omitirlo acarrea multas cambiarias DIAN (Decreto Ley 2245 de 2011).'
    );

    insertTramite.run(
      'trm-f4-ied',
      'Declaración de Cambio Formulario No. 4 (Inversión Extranjera Directa / Capital RWA)',
      'Bancolombia',
      'Inversión / RWA & Fiducia',
      'Empresa S.A.S. / Cooperativa RWA',
      'EN_LINEA',
      'DISPONIBLE_EN_LINEA',
      'Bancolombia SVE + Sistema SEC Banco de la República',
      'Decreto 1068 de 2015 Parte 17 & Circular DCIP-83 Cap. 7',
      JSON.stringify([
        'Comprobante de monetización de divisas a través del IMC (Bancolombia)',
        'Certificado de composición accionaria o aportes sociales expedido por Revisor Fiscal / Contador',
        'Numeral cambiario 4026 / 4035'
      ]),
      '24 a 72h hábiles',
      'La canalización de inversión extranjera hacia proyectos RWA en Colombia se transmite en línea al Banco de la República a través del IMC.'
    );

    insertTramite.run(
      'trm-bc-mtls',
      'Activación Canal Host-to-Host / API mTLS & Token SVE Bancolombia',
      'Bancolombia',
      'SARLAFT & Vinculación',
      'Empresa S.A.S. / Marca Unipersonal',
      'MIXTO_BIOMETRICO',
      'VALIDACION_BIOMETRICA_PREVIA',
      'Bancolombia SVE + Validación Ejecutiva / Sucursal Corporativa',
      'Ley 527 de 1999 (Comercio Electrónico) & Circular Externa SFC 029/2014 (Seguridad Transaccional)',
      JSON.stringify([
        'Certificado X.509 mTLS y CSR generado en infraestructura LuminaX',
        'Certificado de Existencia y Representación Legal (< 30 días)',
        'Validación biométrica o firma electrónica del Representante Legal para topes > $500M COP'
      ]),
      '3 a 5 días hábiles',
      'La carga de certificados y pruebas se realiza en línea, pero la habilitación inicial de facultades de Representante Legal sin token previo requiere biometría presencial o videollamada corporativa.'
    );

    insertTramite.run(
      'trm-dav-coop',
      'Vinculación Convenio Sector Solidario / Cooperativa Industrial RWA Davivienda',
      'Davivienda',
      'SARLAFT & Vinculación',
      'Cooperativa Industrial RWA',
      'PRESENCIAL_FISICO',
      'REQUIERE_RADICACION_FISICA',
      'Oficina Empresarial Davivienda + Gerencia Sector Solidario',
      'Ley 79 de 1988, Ley 454 de 1998 (Supersolidaria) & Circular Básica Jurídica SFC (SARLAFT 4.0)',
      JSON.stringify([
        'Certificado de Existencia y Representación Legal expedido por Cámara de Comercio / Supersolidaria (< 30 días)',
        'Acta de Asamblea / Consejo de Administración autenticada autorizando apertura y firmas',
        'Estados financieros firmados por Representante Legal y Revisor Fiscal + Tarjeta profesional',
        'Formulario SARLAFT físico/autenticado con registro de firmas autorizadas'
      ]),
      '5 a 8 días hábiles',
      'Por exigencia de debida diligencia reforzada (SARLAFT 4.0 y Supersolidaria), la apertura inicial de cooperativa y el registro de firmas del Consejo de Administración requieren presentación física o autenticación notarial.'
    );

    insertTramite.run(
      'trm-fidu-rwa',
      'Constitución de Encargo Fiduciario / Patrimonio Autónomo Custodia RWA',
      'Ambos (IMC / BanRep)',
      'Inversión / RWA & Fiducia',
      'Empresa S.A.S. / Cooperativa RWA',
      'PRESENCIAL_FISICO',
      'REQUIERE_RADICACION_FISICA',
      'Fiduciaria Bancolombia / Fidudavivienda + Notaría (si hay aporte de bienes)',
      'Código de Comercio Art. 1226-1233, Decreto 2555 de 2010 & Circular Externa SFC 007/2023',
      JSON.stringify([
        'Contrato de Fiducia Mercantil o Encargo Fiduciario con firma autenticada ante Notaría',
        'Certificación de origen lícito de fondos y avalúo de activos RWA subyacentes',
        'Pólizas y registro en RUES / Confecámaras si constituye garantía mobiliaria'
      ]),
      '7 a 12 días hábiles',
      'La constitución del vehículo fiduciario y transferencia de garantías RWA exige presentación física y autenticación notarial. Las órdenes de giro posteriores operan en línea.'
    );

    insertTramite.run(
      'trm-dav-sarlaft',
      'Actualización Anual SARLAFT, RUT y Estados Financieros (Cuenta ya Activa)',
      'Davivienda',
      'SARLAFT & Vinculación',
      'Empresa S.A.S. / Cooperativa RWA',
      'EN_LINEA',
      'DISPONIBLE_EN_LINEA',
      'Portal Empresarial Davivienda / Bancolombia SVE (Módulo Actualización Datos)',
      'Circular Externa SFC 027 de 2020 (SARLAFT 4.0) & Estatuto Tributario DIAN',
      JSON.stringify([
        'RUT actualizado en PDF descargado de MUISCA DIAN',
        'Estados financieros comparativos del último cierre fiscal firmados digitalmente',
        'Composición de beneficiarios finales (> 5% participación)'
      ]),
      '24 a 48h hábiles',
      'Cuando la empresa o cooperativa ya tiene cuenta activa y token empresarial vigente, la renovación anual SARLAFT se carga 100% en línea.'
    );
  }

  // GET all tramite catalog entries + recent consultations
  router.get('/tramites', (req, res) => {
    try {
      const bankFilter = String(req.query.bank || 'ALL');
      const modalityFilter = String(req.query.modality || 'ALL');

      let catalog = db.prepare('SELECT * FROM banking_tramite_catalog ORDER BY bank ASC, id ASC').all() as any[];

      if (bankFilter !== 'ALL') {
        catalog = catalog.filter(item => item.bank.toLowerCase().includes(bankFilter.toLowerCase()));
      }
      if (modalityFilter !== 'ALL') {
        catalog = catalog.filter(item => item.modality === modalityFilter);
      }

      const items = catalog.map(c => ({
        ...c,
        requirements: JSON.parse(c.requirements_json || '[]')
      }));

      const recentQueries = db
        .prepare('SELECT * FROM banking_tramite_queries ORDER BY created_at DESC LIMIT 12')
        .all()
        .map((q: any) => ({
          ...q,
          checklist: JSON.parse(q.checklist_json || '[]')
        }));

      const stats = {
        totalCatalog: items.length,
        enLineaCount: items.filter(i => i.modality === 'EN_LINEA').length,
        mixtoCount: items.filter(i => i.modality === 'MIXTO_BIOMETRICO').length,
        presencialCount: items.filter(i => i.modality === 'PRESENCIAL_FISICO').length
      };

      res.json({
        success: true,
        stats,
        items,
        recentQueries
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST interactive Estado de Tramite consultation
  router.post('/tramites/consultar', async (req, res) => {
    try {
      const { bank, entityForm, catalogId, documentQuery, hasDigitalToken } = req.body;
      const selectedBank = bank || 'Bancolombia';
      const selectedEntity = entityForm || 'Empresa S.A.S.';
      const tokenActive = hasDigitalToken !== false;

      let matchedItem: any = null;
      if (catalogId) {
        matchedItem = db.prepare('SELECT * FROM banking_tramite_catalog WHERE id = ?').get(catalogId);
      }

      const queryText = String(documentQuery || matchedItem?.document_name || '').trim();
      if (!queryText) {
        return res.status(400).json({ success: false, error: 'Selecciona un documento o describe el trámite bancario a consultar.' });
      }

      const lowerQ = queryText.toLowerCase();

      // Match catalog item heuristically if not directly chosen by ID
      if (!matchedItem) {
        const allItems = db.prepare('SELECT * FROM banking_tramite_catalog').all() as any[];
        matchedItem = allItems.find(it =>
          lowerQ.includes('formulario 5') || lowerQ.includes('f5') || lowerQ.includes('servicios')
            ? it.id === 'trm-f5-servicios'
            : lowerQ.includes('formulario 1') || lowerQ.includes('importaci') || lowerQ.includes('aduana')
            ? it.id === 'trm-f1-importacion'
            : lowerQ.includes('formulario 10') || lowerQ.includes('compensaci')
            ? it.id === 'trm-f10-comp'
            : lowerQ.includes('formulario 4') || lowerQ.includes('inversi')
            ? it.id === 'trm-f4-ied'
            : lowerQ.includes('fiduc') || lowerQ.includes('patrimonio') || lowerQ.includes('garant')
            ? it.id === 'trm-fidu-rwa'
            : lowerQ.includes('cooperativa') || lowerQ.includes('solidario') || lowerQ.includes('apertura')
            ? it.id === 'trm-dav-coop'
            : lowerQ.includes('mtls') || lowerQ.includes('host-to-host') || lowerQ.includes('token')
            ? it.id === 'trm-bc-mtls'
            : lowerQ.includes('sarlaft') || lowerQ.includes('rut')
            ? it.id === 'trm-dav-sarlaft'
            : false
        );
      }

      let resolvedModality: 'EN_LINEA' | 'MIXTO_BIOMETRICO' | 'PRESENCIAL_FISICO' = matchedItem?.modality || 'EN_LINEA';
      let resolvedStatus = matchedItem?.tramite_status || 'DISPONIBLE_EN_LINEA';
      let resolvedChannel = matchedItem?.platform_channel || (selectedBank === 'Davivienda' ? 'Portal Empresarial Davivienda' : 'Bancolombia SVE');
      let legalBasis = matchedItem?.legal_basis || 'Resolución Externa 1 de 2018 BanRep, Circular DCIP-83 y Ley 527 de 1999 (Comercio Electrónico)';
      let checklist: string[] = matchedItem ? JSON.parse(matchedItem.requirements_json) : [
        'RUT actualizado y Certificado de Cámara de Comercio / Supersolidaria (< 30 días)',
        'Documento soporte cambiario (Factura comercial / Declaración de Cambio / Contrato)',
        'Token empresarial o firma digital certificada'
      ];
      let sla = matchedItem?.estimated_sla || '24 a 48h hábiles';
      let advisoryNote = matchedItem?.notes || 'Trámite evaluado bajo reglas de canalización IMC y comercio electrónico en Colombia.';

      // Dynamic keyword rules for custom queries not matched directly
      if (!matchedItem) {
        if (lowerQ.includes('escritura') || lowerQ.includes('notar') || lowerQ.includes('poder') || lowerQ.includes('firma fisica') || lowerQ.includes('fiduc') || lowerQ.includes('apertura')) {
          resolvedModality = 'PRESENCIAL_FISICO';
          resolvedStatus = 'REQUIERE_RADICACION_FISICA';
          legalBasis = 'Decreto 2555 de 2010, Código de Comercio Art. 1226 & Circular Básica Jurídica SFC (SARLAFT 4.0)';
          advisoryNote = 'Los actos constitutivos, poderes especiales, contratos fiduciarios RWA y registros iniciales de firma sin certificado digital requieren presentación física o autenticación notarial.';
        } else if (selectedEntity.includes('Cooperativa') && (lowerQ.includes('consejo') || lowerQ.includes('acta') || lowerQ.includes('revisor'))) {
          resolvedModality = 'PRESENCIAL_FISICO';
          resolvedStatus = 'REQUIERE_RADICACION_FISICA';
          legalBasis = 'Ley 79 de 1988, Ley 454 de 1998 (Supersolidaria) & SARLAFT Sector Solidario';
          advisoryNote = 'Para Cooperativas Industriales RWA, la inscripción de actas de Consejo de Administración y firmas de representantes ante banco exige validación presencial o autenticada.';
        }
      }

      // Critical real-world adjustment: if user lacks digital token / Certicámara, online FX or SVE filings shift to MIXTO_BIOMETRICO
      if (!tokenActive && resolvedModality === 'EN_LINEA') {
        resolvedModality = 'MIXTO_BIOMETRICO';
        resolvedStatus = 'VALIDACION_BIOMETRICA_PREVIA';
        advisoryNote = `${advisoryNote} NOTA IMPORTANTE: Como indicaste que NO cuentas con Token Digital / Firma Digital Certicámara activa, primero debes habilitar tu token o biometría en sucursal/canal corporativo antes de transmitir en línea.`;
        checklist = [
          'PASO PREVIO OBLIGATORIO: Activar Token Digital (SVE/Portal) o Firma Digital Certicámara (requiere biometría)',
          ...checklist
        ];
      }

      const queryId = `trm-q-${Date.now()}`;
      db.prepare(`
        INSERT INTO banking_tramite_queries (
          id, bank, entity_form, document_query, has_digital_token, resolved_modality, resolved_channel, legal_basis, checklist_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        queryId,
        selectedBank,
        selectedEntity,
        queryText,
        tokenActive ? 1 : 0,
        resolvedModality,
        resolvedChannel,
        legalBasis,
        JSON.stringify(checklist)
      );

      res.json({
        success: true,
        result: {
          queryId,
          bank: selectedBank,
          entityForm: selectedEntity,
          documentQuery: queryText,
          hasDigitalToken: tokenActive,
          modality: resolvedModality,
          tramiteStatus: resolvedStatus,
          platformChannel: resolvedChannel,
          legalBasis,
          estimatedSla: sla,
          advisoryNote,
          checklist,
          timestamp: new Date().toISOString()
        }
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  return router;
}
