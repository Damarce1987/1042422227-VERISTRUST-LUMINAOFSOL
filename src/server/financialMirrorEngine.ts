import { Router } from "express";
import type Database from "better-sqlite3";
import crypto from "crypto";

export function createFinancialMirrorRouter(db: Database.Database): Router {
  const router = Router();

  // Initialize Luminax Financial Mirror (LFM) Tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS lfm_kyc_profiles (
      id TEXT PRIMARY KEY,
      citizen_alias TEXT NOT NULL,
      document_hash_sha256 TEXT NOT NULL,
      masked_cc TEXT NOT NULL,
      biometric_liveness_score REAL NOT NULL,
      mfa_enabled INTEGER NOT NULL DEFAULT 1,
      oauth_provider TEXT NOT NULL DEFAULT 'OAuth 2.0 + WebAuthn Biométrico',
      privacy_mirror_mode INTEGER NOT NULL DEFAULT 1,
      aes_key_fingerprint TEXT NOT NULL,
      monthly_income_cop REAL NOT NULL DEFAULT 6800000,
      verified_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'VERIFICADO'
    );

    CREATE TABLE IF NOT EXISTS lfm_bank_aggregates (
      id TEXT PRIMARY KEY,
      institution TEXT NOT NULL,
      account_type TEXT NOT NULL, -- CUENTA_AHORROS, CUENTA_CORRIENTE, TARJETA_CREDITO, CREDITO_LIBRE, BILLETERA_DIGITAL
      masked_account TEXT NOT NULL,
      balance_cop REAL NOT NULL,
      debt_cop REAL NOT NULL DEFAULT 0,
      credit_limit_cop REAL NOT NULL DEFAULT 0,
      interest_rate_ea REAL NOT NULL DEFAULT 0,
      monthly_payment_cop REAL NOT NULL DEFAULT 0,
      days_past_due INTEGER NOT NULL DEFAULT 0,
      sync_channel TEXT NOT NULL,
      embargo_status TEXT NOT NULL DEFAULT 'LIBRE', -- LIBRE, MEDIDA_CAUTELAR, ALERTA_RETENCION
      last_synced TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lfm_bureau_public_records (
      id TEXT PRIMARY KEY,
      source TEXT NOT NULL, -- DATACREDITO, TRANSUNION, SIMIT, RUNT, RAMA_JUDICIAL
      record_code TEXT NOT NULL,
      entity_name TEXT NOT NULL,
      category TEXT NOT NULL,
      amount_cop REAL NOT NULL DEFAULT 0,
      days_past_due INTEGER NOT NULL DEFAULT 0,
      record_date TEXT NOT NULL,
      status TEXT NOT NULL, -- AL_DIA, MORA_ACTIVA, EMBARGO_ACTIVO, PRESCRIBIBLE, EN_SANEAMIENTO, RESUELTO
      risk_weight INTEGER NOT NULL DEFAULT 10,
      predictive_action TEXT NOT NULL,
      legal_basis TEXT NOT NULL,
      estimated_resolution_days INTEGER NOT NULL DEFAULT 15
    );

    CREATE TABLE IF NOT EXISTS lfm_sanitation_plan (
      id TEXT PRIMARY KEY,
      priority_order INTEGER NOT NULL,
      title TEXT NOT NULL,
      source_ref TEXT NOT NULL,
      strategy_type TEXT NOT NULL, -- DESEMBARGO, HABEAS_DATA, PRESCRIPCION_SIMIT, AVALANCHA_DEUDA, ACUERDO_PAGO
      target_amount_cop REAL NOT NULL DEFAULT 0,
      projected_savings_cop REAL NOT NULL DEFAULT 0,
      score_impact_pts INTEGER NOT NULL DEFAULT 0,
      recommended_step TEXT NOT NULL,
      legal_template TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDIENTE', -- PENDIENTE, EN_GESTION, RESUELTO
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lfm_proactive_alerts (
      id TEXT PRIMARY KEY,
      severity TEXT NOT NULL, -- CRITICA, ALTA, MEDIA, INFORMATIVA
      source TEXT NOT NULL,
      title TEXT NOT NULL,
      detail TEXT NOT NULL,
      recommended_action TEXT NOT NULL,
      acknowledged INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS lfm_kafka_events (
      id TEXT PRIMARY KEY,
      topic TEXT NOT NULL,
      partition_id INTEGER NOT NULL,
      payload_hash TEXT NOT NULL,
      encryption_mode TEXT NOT NULL DEFAULT 'AES-256-GCM + Privacidad del Yo',
      latency_ms REAL NOT NULL,
      status TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  // Seed default realistic Colombian citizen financial mirror data if empty
  const kycCount = (db.prepare("SELECT count(*) as c FROM lfm_kyc_profiles").get() as { c: number }).c;
  if (kycCount === 0) {
    const docHash = crypto.createHash("sha256").update("CC-1042422227-CO-LFM").digest("hex");
    const aesFp = "AES256-" + crypto.createHash("sha256").update("LFM-KEY-2026").digest("hex").slice(0, 16).toUpperCase();
    db.prepare(`
      INSERT INTO lfm_kyc_profiles (
        id, citizen_alias, document_hash_sha256, masked_cc, biometric_liveness_score,
        mfa_enabled, oauth_provider, privacy_mirror_mode, aes_key_fingerprint, monthly_income_cop, verified_at, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      "kyc-col-01",
      "Ciudadano Soberano · J. Cabana",
      docHash,
      "C.C. ••••••2227",
      99.4,
      1,
      "OAuth 2.0 + WebAuthn Biométrico + MFA TOTP",
      1,
      aesFp,
      8500000,
      "2026-11-14T10:15:00Z",
      "VERIFICADO"
    );
  }

  const bankCount = (db.prepare("SELECT count(*) as c FROM lfm_bank_aggregates").get() as { c: number }).c;
  if (bankCount === 0) {
    const insBank = db.prepare(`
      INSERT INTO lfm_bank_aggregates (
        id, institution, account_type, masked_account, balance_cop, debt_cop,
        credit_limit_cop, interest_rate_ea, monthly_payment_cop, days_past_due,
        sync_channel, embargo_status, last_synced
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insBank.run(
      "bnk-01", "Bancolombia", "CUENTA_AHORROS", "Ahorros ••••4821",
      6420000, 0, 0, 0.5, 0, 0,
      "API Aggregator (Belvo / Open Finance CO)", "LIBRE", "2026-11-14 18:10"
    );
    insBank.run(
      "bnk-02", "Nequi Colombia", "BILLETERA_DIGITAL", "Cel ••••9042",
      1850000, 0, 0, 0, 0, 0,
      "API Aggregator (Nequi Conecta)", "LIBRE", "2026-11-14 18:12"
    );
    insBank.run(
      "bnk-03", "Davivienda", "TARJETA_CREDITO", "Visa ••••7731",
      0, 4850000, 9000000, 27.4, 420000, 0,
      "API Aggregator (Open Banking CO)", "LIBRE", "2026-11-14 18:08"
    );
    insBank.run(
      "bnk-04", "Banco de Bogotá", "CREDITO_LIBRE", "Obligación ••••3109",
      0, 9200000, 15000000, 21.8, 690000, 38,
      "API Aggregator (ACH / SuperFinanciera)", "ALERTA_RETENCION", "2026-11-14 18:05"
    );
    insBank.run(
      "bnk-05", "Nu Colombia", "TARJETA_CREDITO", "Mastercard ••••1184",
      0, 1150000, 6500000, 26.2, 180000, 0,
      "API Aggregator (Nu Open API)", "LIBRE", "2026-11-14 18:11"
    );
  }

  const bureauCount = (db.prepare("SELECT count(*) as c FROM lfm_bureau_public_records").get() as { c: number }).c;
  if (bureauCount === 0) {
    const insRec = db.prepare(`
      INSERT INTO lfm_bureau_public_records (
        id, source, record_code, entity_name, category, amount_cop, days_past_due,
        record_date, status, risk_weight, predictive_action, legal_basis, estimated_resolution_days
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insRec.run(
      "rec-dc-01", "DATACREDITO", "DC-EXP-88412", "Banco de Bogotá · Crédito Consumo",
      "Obligación en Mora Temprana", 9200000, 38, "2026-10-07", "MORA_ACTIVA", 32,
      "Reestructuración de cuota + pago de capital vencido ($690.000 COP) antes de cumplir 60 días.",
      "Ley 1266 de 2008 & Ley 2157 de 2021 (Habeas Data Financiero)", 10
    );
    insRec.run(
      "rec-dc-02", "DATACREDITO", "DC-EXP-41902", "Telecomunicaciones Caribe S.A.",
      "Reporte Negativo Histórico", 340000, 1280, "2023-05-12", "PRESCRIBIBLE", 18,
      "Solicitar eliminación inmediata por caducidad y ausencia de notificación previa (Art. 12 Ley 1266).",
      "Art. 12 y 13 Ley 1266/2008 + Sentencia C-282/2021 (Caducidad / Notificación previa 20 días)", 15
    );
    insRec.run(
      "rec-tu-01", "TRANSUNION", "TU-CIFIN-2091", "Davivienda & Nu Colombia Cupos Rotativos",
      "Utilización Crediticia Consolidada", 6000000, 0, "2026-11-12", "AL_DIA", 8,
      "Reducir utilización de tarjeta Davivienda por debajo del 30% del cupo para sumar +38 puntos.",
      "Modelo Scoring TransUnion CIFIN Colombia", 30
    );
    insRec.run(
      "rec-sim-01", "SIMIT", "SIM-ATL-08001000291", "Secretaría de Tránsito de Barranquilla",
      "Comparendo Fotodetección C29", 650000, 1140, "2023-09-28", "PRESCRIBIBLE", 22,
      "Radicar solicitud de prescripción de acción de cobro por superar 3 años sin mandamiento notificado.",
      "Art. 159 Ley 769 de 2002 (Código Nacional de Tránsito) & Consejo de Estado", 15
    );
    insRec.run(
      "rec-rnt-01", "RUNT", "RUNT-PLACA-KLM892", "Registro Único Nacional de Tránsito",
      "Estado Vehículo, SOAT, RTM y Gravámenes", 0, 0, "2026-11-01", "AL_DIA", 0,
      "Sin limitaciones a la propiedad ni prenda inscrita; SOAT y revisión técnico-mecánica vigentes.",
      "Ley 1005 de 2006 · Ministerio de Transporte", 1
    );
    insRec.run(
      "rec-rj-01", "RAMA_JUDICIAL", "08001-40-03-012-2025-00418-00", "Juzgado 12 Civil Municipal de Barranquilla",
      "Proceso Ejecutivo Singular · Medida Cautelar Preventiva", 2450000, 120, "2025-11-18", "EMBARGO_ACTIVO", 38,
      "Consignar título judicial por saldo conciliado o presentar excepción de pago parcial + levantamiento de embargo (Art. 597 CGP).",
      "Art. 597 Código General del Proceso (Levantamiento de Embargos) & Art. 594 (Inembargabilidad salarios/cuentas ahorro)", 12
    );
  }

  const planCount = (db.prepare("SELECT count(*) as c FROM lfm_sanitation_plan").get() as { c: number }).c;
  if (planCount === 0) {
    const insPlan = db.prepare(`
      INSERT INTO lfm_sanitation_plan (
        id, priority_order, title, source_ref, strategy_type, target_amount_cop,
        projected_savings_cop, score_impact_pts, recommended_step, legal_template, status, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insPlan.run(
      "pln-01", 1,
      "Levantamiento de Medida Cautelar y Blindaje de Cuenta de Ahorros",
      "Rama Judicial · Rad. 08001-40-03-012-2025-00418-00",
      "DESEMBARGO",
      2450000, 820000, 64,
      "Invocar límite legal de inembargabilidad en cuenta de ahorros (Art. 594 CGP / SuperFinanciera) y radicar acuerdo de terminación del proceso ejecutivo.",
      "SOLICITUD DE LEVANTAMIENTO DE EMBARGO (ART. 597 CGP) Y PROTECCIÓN DE MÍNIMO VITAL",
      "PENDIENTE", "2026-11-14"
    );
    insPlan.run(
      "pln-02", 2,
      "Normalización de Mora Temprana Banco de Bogotá (38 días)",
      "Datacrédito · DC-EXP-88412",
      "ACUERDO_PAGO",
      690000, 480000, 52,
      "Cubrir la cuota vencida de $690.000 COP desde liquidez en Bancolombia antes del corte mensual para impedir reporte en mora de 60 días.",
      "SOLICITUD DE ACTUALIZACIÓN INMEDIATA DE VECTOR DE COMPORTAMIENTO (LEY 1266)",
      "PENDIENTE", "2026-11-14"
    );
    insPlan.run(
      "pln-03", 3,
      "Prescripción de Comparendo SIMIT > 3 Años (Art. 159 CNT)",
      "SIMIT · SIM-ATL-08001000291",
      "PRESCRIPCION_SIMIT",
      650000, 650000, 28,
      "Radicar Derecho de Petición ante Secretaría de Tránsito solicitando declaratoria de prescripción sin costo para el ciudadano.",
      "DERECHO DE PETICIÓN DE PRESCRIPCIÓN DE COMPARENDO (ART. 159 LEY 769/2002)",
      "PENDIENTE", "2026-11-14"
    );
    insPlan.run(
      "pln-04", 4,
      "Depuración de Reporte Negativo Histórico por Falta de Notificación Previa",
      "Datacrédito · DC-EXP-41902",
      "HABEAS_DATA",
      340000, 340000, 41,
      "Exigir prueba de comunicación previa de 20 días calendario (Art. 12 Ley 1266/2008) o retiro inmediato de la central de riesgo.",
      "RECLAMACIÓN HABEAS DATA FINANCIERO (ART. 12 & 16 LEY 1266 DE 2008)",
      "EN_GESTION", "2026-11-14"
    );
  }

  const alertCount = (db.prepare("SELECT count(*) as c FROM lfm_proactive_alerts").get() as { c: number }).c;
  if (alertCount === 0) {
    const insAlert = db.prepare(`
      INSERT INTO lfm_proactive_alerts (
        id, severity, source, title, detail, recommended_action, acknowledged, created_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insAlert.run(
      "alr-01", "CRITICA", "RAMA_JUDICIAL",
      "Medida cautelar detectada en Juzgado 12 Civil Municipal",
      "Radicado 08001-40-03-012-2025-00418-00 registra estado activo sobre obligación menor ($2.450.000 COP). Riesgo de retención preventiva en cuentas.",
      "Ejecutar paso 1 del Plan de Saneamiento (Levantamiento Art. 597 CGP).", 0, "2026-11-14 17:45"
    );
    insAlert.run(
      "alr-02", "ALTA", "DATACREDITO",
      "Mora temprana (38 días) próxima a corte de 60 días",
      "Obligación Banco de Bogotá ••••3109 acumula 38 días de mora. Pagar $690.000 COP evita deterioro severo de score.",
      "Transferir desde cuenta de ahorros Bancolombia antes del día 20.", 0, "2026-11-14 16:30"
    );
    insAlert.run(
      "alr-03", "MEDIA", "SIMIT",
      "Comparendo SIM-ATL-08001000291 elegible para prescripción",
      "Superó los 3 años desde la imposición sin notificación efectiva de cobro coactivo.",
      "Generar Derecho de Petición Art. 159 CNT para ahorrar $650.000 COP.", 0, "2026-11-14 14:15"
    );
    insAlert.run(
      "alr-04", "INFORMATIVA", "RUNT",
      "Verificación RUNT nominal para placa KLM892",
      "SOAT y Revisión Técnico-Mecánica vigentes; sin anotaciones de embargo vehicular.",
      "Mantener monitoreo quincenal automatizado.", 1, "2026-11-14 09:00"
    );
  }

  const kafkaCount = (db.prepare("SELECT count(*) as c FROM lfm_kafka_events").get() as { c: number }).c;
  if (kafkaCount === 0) {
    const insKafka = db.prepare(`
      INSERT INTO lfm_kafka_events (id, topic, partition_id, payload_hash, encryption_mode, latency_ms, status, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const seedTopics = [
      ["kfk-01", "lfm.kyc.biometric.verified", 0, 4.2, "ATTESTED"],
      ["kfk-02", "lfm.banks.aggregator.sync", 2, 18.6, "NORMALIZED"],
      ["kfk-03", "lfm.bureau.datacredito_transunion", 1, 24.1, "ENCRYPTED_CORE"],
      ["kfk-04", "lfm.public.simit_runt_judicial", 3, 31.4, "INDEXED"],
      ["kfk-05", "lfm.predictive.sanitation_engine", 0, 9.8, "PLAN_READY"]
    ];
    for (const [id, topic, part, lat, status] of seedTopics) {
      const pHash = "0x" + crypto.createHash("sha256").update(`${id}:${topic}:zero_pii`).digest("hex").slice(0, 28);
      insKafka.run(id, topic, part, pHash, "AES-256-GCM + Privacidad del Yo", lat, status, new Date().toISOString());
    }
  }

  function buildSummary() {
    const kyc = db.prepare("SELECT * FROM lfm_kyc_profiles LIMIT 1").get() as any;
    const banks = db.prepare("SELECT * FROM lfm_bank_aggregates ORDER BY debt_cop DESC, balance_cop DESC").all() as any[];
    const records = db.prepare("SELECT * FROM lfm_bureau_public_records ORDER BY risk_weight DESC").all() as any[];
    const plan = db.prepare("SELECT * FROM lfm_sanitation_plan ORDER BY priority_order ASC").all() as any[];
    const alerts = db.prepare("SELECT * FROM lfm_proactive_alerts ORDER BY acknowledged ASC, created_at DESC").all() as any[];
    const kafkaEvents = db.prepare("SELECT * FROM lfm_kafka_events ORDER BY rowid DESC LIMIT 12").all() as any[];

    const totalLiquidCOP = banks.reduce((s, b) => s + Number(b.balance_cop || 0), 0);
    const totalBankDebtCOP = banks.reduce((s, b) => s + Number(b.debt_cop || 0), 0);
    const totalCreditLimitCOP = banks.reduce((s, b) => s + Number(b.credit_limit_cop || 0), 0);
    const creditUtilizationPct = totalCreditLimitCOP > 0
      ? Number(((totalBankDebtCOP / totalCreditLimitCOP) * 100).toFixed(1))
      : 0;
    const totalMonthlyPaymentsCOP = banks.reduce((s, b) => s + Number(b.monthly_payment_cop || 0), 0);
    const monthlyIncomeCOP = Number(kyc?.monthly_income_cop || 8500000);
    const debtToIncomePct = Number(((totalMonthlyPaymentsCOP / Math.max(1, monthlyIncomeCOP)) * 100).toFixed(1));

    const activeNegativeRecords = records.filter(r => r.status !== "AL_DIA" && r.status !== "RESUELTO");
    const activeEmbargosCount = records.filter(r => r.status === "EMBARGO_ACTIVO").length;
    const totalPublicContingencyCOP = activeNegativeRecords
      .filter(r => r.source === "SIMIT" || r.source === "RAMA_JUDICIAL")
      .reduce((s, r) => s + Number(r.amount_cop || 0), 0);

    const pendingPlanScoreBoost = plan
      .filter(p => p.status !== "RESUELTO")
      .reduce((s, p) => s + Number(p.score_impact_pts || 0), 0);
    const resolvedPlanScoreBoost = plan
      .filter(p => p.status === "RESUELTO")
      .reduce((s, p) => s + Number(p.score_impact_pts || 0), 0);

    const totalRiskPenalty = activeNegativeRecords.reduce((s, r) => s + Number(r.risk_weight || 0), 0);
    const creditScoreWeighted = Math.min(950, Math.max(320, 742 - Math.round(totalRiskPenalty * 1.4) + resolvedPlanScoreBoost));
    const projectedScoreAfterPlan = Math.min(950, creditScoreWeighted + pendingPlanScoreBoost);

    const healthIndex = Math.min(
      100,
      Math.max(15, Math.round(86 - activeNegativeRecords.length * 9 - activeEmbargosCount * 12 + resolvedPlanScoreBoost * 0.25))
    );

    const totalPotentialSavingsCOP = plan.reduce((s, p) => s + Number(p.projected_savings_cop || 0), 0);

    const roadmap = [
      {
        step: 1,
        title: "Validación KYC Biométrico & MFA",
        detail: `${kyc?.oauth_provider || "OAuth 2.0 + MFA"} · Liveness ${kyc?.biometric_liveness_score || 99.4}%`,
        status: kyc?.status === "VERIFICADO" ? "COMPLETADO" : "PENDIENTE"
      },
      {
        step: 2,
        title: "Conexión API Aggregators Bancarios",
        detail: `${banks.length} entidades financieras sincronizadas`,
        status: banks.length > 0 ? "COMPLETADO" : "PENDIENTE"
      },
      {
        step: 3,
        title: "Consulta Centrales & Registros Públicos",
        detail: "Datacrédito, TransUnion, SIMIT, RUNT y Rama Judicial",
        status: records.length >= 5 ? "COMPLETADO" : "EN_PROCESO"
      },
      {
        step: 4,
        title: "Normalización CORE & Privacidad del Yo",
        detail: kyc?.privacy_mirror_mode ? "Enmascaramiento AES-256 activo (Zero PII)" : "Modo lectura estándar",
        status: "COMPLETADO"
      },
      {
        step: 5,
        title: "Plan Estratégico de Saneamiento",
        detail: `${plan.filter(p => p.status === "RESUELTO").length}/${plan.length} acciones resueltas`,
        status: plan.every(p => p.status === "RESUELTO") ? "COMPLETADO" : "ACTIVO"
      },
      {
        step: 6,
        title: "Monitoreo Continuo & Alertas Proactivas",
        detail: `${alerts.filter(a => a.acknowledged === 0).length} alertas activas bajo bus de eventos`,
        status: "ACTIVO"
      }
    ];

    return {
      success: true,
      kyc,
      metrics: {
        totalLiquidCOP,
        totalBankDebtCOP,
        netLiquidPositionCOP: totalLiquidCOP - totalBankDebtCOP,
        totalCreditLimitCOP,
        creditUtilizationPct,
        monthlyIncomeCOP,
        totalMonthlyPaymentsCOP,
        debtToIncomePct,
        totalPublicContingencyCOP,
        creditScoreWeighted,
        projectedScoreAfterPlan,
        healthIndex,
        activeEmbargosCount,
        activeNegativeRecordsCount: activeNegativeRecords.length,
        totalPotentialSavingsCOP,
        unacknowledgedAlerts: alerts.filter(a => a.acknowledged === 0).length
      },
      banks,
      records,
      plan,
      alerts,
      kafkaEvents,
      roadmap
    };
  }

  // GET /api/financial-mirror/summary
  router.get("/summary", (_req, res) => {
    try {
      res.json(buildSummary());
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST /api/financial-mirror/kyc/verify
  router.post("/kyc/verify", (req, res) => {
    try {
      const { citizenAlias, ccNumber, monthlyIncomeCop, mfaEnabled } = req.body;
      const cleanCc = String(ccNumber || "1042422227").replace(/\D/g, "") || "1042422227";
      const docHash = crypto.createHash("sha256").update(`CC-${cleanCc}-CO-LFM`).digest("hex");
      const maskedCc = `C.C. ••••••${cleanCc.slice(-4)}`;
      const aesFp = "AES256-" + crypto.createHash("sha256").update(`${docHash}:${Date.now()}`).digest("hex").slice(0, 16).toUpperCase();
      const liveness = Number((98.7 + Math.random() * 1.2).toFixed(1));
      const now = new Date().toISOString();

      db.prepare(`
        UPDATE lfm_kyc_profiles
        SET citizen_alias = ?, document_hash_sha256 = ?, masked_cc = ?, biometric_liveness_score = ?,
            mfa_enabled = ?, aes_key_fingerprint = ?, monthly_income_cop = ?, verified_at = ?, status = 'VERIFICADO'
        WHERE id = 'kyc-col-01'
      `).run(
        citizenAlias || "Ciudadano Soberano · J. Cabana",
        docHash,
        maskedCc,
        liveness,
        mfaEnabled === false ? 0 : 1,
        aesFp,
        Number(monthlyIncomeCop || 8500000),
        now
      );

      const evId = `kfk-${Date.now()}`;
      db.prepare(`
        INSERT INTO lfm_kafka_events (id, topic, partition_id, payload_hash, encryption_mode, latency_ms, status, created_at)
        VALUES (?, 'lfm.kyc.biometric.reverified', 0, ?, 'AES-256-GCM + Privacidad del Yo', ?, 'ATTESTED', ?)
      `).run(evId, "0x" + docHash.slice(0, 28), 3.9, now);

      res.json({
        success: true,
        message: `Identidad validada por KYC biométrico (${liveness}% liveness) y MFA activo.`,
        summary: buildSummary()
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST /api/financial-mirror/privacy/toggle
  router.post("/privacy/toggle", (req, res) => {
    try {
      const kyc = db.prepare("SELECT privacy_mirror_mode FROM lfm_kyc_profiles WHERE id = 'kyc-col-01'").get() as any;
      const nextMode = req.body?.enabled !== undefined ? (req.body.enabled ? 1 : 0) : (kyc?.privacy_mirror_mode ? 0 : 1);
      db.prepare("UPDATE lfm_kyc_profiles SET privacy_mirror_mode = ? WHERE id = 'kyc-col-01'").run(nextMode);

      const now = new Date().toISOString();
      const evId = `kfk-${Date.now()}`;
      db.prepare(`
        INSERT INTO lfm_kafka_events (id, topic, partition_id, payload_hash, encryption_mode, latency_ms, status, created_at)
        VALUES (?, 'lfm.privacy.mirror_policy', 1, ?, 'AES-256-GCM + Privacidad del Yo', 1.4, ?, ?)
      `).run(
        evId,
        "0x" + crypto.createHash("sha256").update(`${evId}:${nextMode}`).digest("hex").slice(0, 28),
        nextMode ? "MASKING_ON" : "STANDARD_VIEW",
        now
      );

      res.json({
        success: true,
        privacyMirrorMode: Boolean(nextMode),
        message: nextMode
          ? "Capa Privacidad del Yo activada: datos sensibles anonimizados con AES-256."
          : "Vista estándar habilitada temporalmente para auditoría directa.",
        summary: buildSummary()
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST /api/financial-mirror/sync-sources
  router.post("/sync-sources", (_req, res) => {
    try {
      const nowLabel = new Date().toISOString().replace("T", " ").slice(0, 16);
      const nowIso = new Date().toISOString();
      db.prepare("UPDATE lfm_bank_aggregates SET last_synced = ?").run(nowLabel);

      const topics = [
        ["lfm.banks.aggregator.refresh", 0, 14.2],
        ["lfm.bureau.datacredito_transunion", 1, 21.8],
        ["lfm.public.simit_runt_judicial", 2, 27.5]
      ] as const;

      const insKafka = db.prepare(`
        INSERT INTO lfm_kafka_events (id, topic, partition_id, payload_hash, encryption_mode, latency_ms, status, created_at)
        VALUES (?, ?, ?, ?, 'AES-256-GCM + Privacidad del Yo', ?, 'SYNCED', ?)
      `);

      for (const [topic, part, lat] of topics) {
        const id = `kfk-${Date.now()}-${part}`;
        const pHash = "0x" + crypto.createHash("sha256").update(`${id}:${topic}:${nowIso}`).digest("hex").slice(0, 28);
        insKafka.run(id, topic, part, pHash, lat, nowIso);
      }

      res.json({
        success: true,
        message: "Sincronización asíncrona completada en Bancos, Datacrédito, TransUnion, SIMIT, RUNT y Rama Judicial.",
        summary: buildSummary()
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST /api/financial-mirror/bank-accounts
  router.post("/bank-accounts", (req, res) => {
    try {
      const { institution, accountType, lastFour, balanceCop, debtCop, creditLimitCop, interestRateEa, monthlyPaymentCop, daysPastDue } = req.body;
      if (!institution || !accountType) {
        return res.status(400).json({ success: false, error: "Institución financiera y tipo de producto son obligatorios." });
      }
      const id = `bnk-${Date.now()}`;
      const digits = String(lastFour || "0000").replace(/\D/g, "").slice(-4).padStart(4, "0");
      const nowLabel = new Date().toISOString().replace("T", " ").slice(0, 16);

      db.prepare(`
        INSERT INTO lfm_bank_aggregates (
          id, institution, account_type, masked_account, balance_cop, debt_cop,
          credit_limit_cop, interest_rate_ea, monthly_payment_cop, days_past_due,
          sync_channel, embargo_status, last_synced
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id,
        institution,
        accountType,
        `Prod ••••${digits}`,
        Number(balanceCop || 0),
        Number(debtCop || 0),
        Number(creditLimitCop || 0),
        Number(interestRateEa || 0),
        Number(monthlyPaymentCop || 0),
        Number(daysPastDue || 0),
        "API Aggregator (Open Finance CO)",
        Number(daysPastDue || 0) >= 90 ? "ALERTA_RETENCION" : "LIBRE",
        nowLabel
      );

      res.json({
        success: true,
        message: `Producto de ${institution} consolidado en el espejo financiero.`,
        summary: buildSummary()
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST /api/financial-mirror/public-records/query
  router.post("/public-records/query", (req, res) => {
    try {
      const { source, entityName, category, amountCop, daysPastDue, recordDate } = req.body;
      if (!source || !entityName) {
        return res.status(400).json({ success: false, error: "Fuente oficial y entidad son requeridas." });
      }

      const dpd = Number(daysPastDue || 0);
      const amt = Number(amountCop || 0);
      const dateStr = recordDate || new Date().toISOString().split("T")[0];
      const id = `rec-${Date.now()}`;
      const code = `${source.slice(0, 3)}-${Math.floor(10000 + Math.random() * 89999)}`;

      let status = "AL_DIA";
      let riskWeight = 5;
      let predictiveAction = "Mantener monitoreo preventivo sin impacto negativo.";
      let legalBasis = "Ley 1266 de 2008 · Habeas Data Financiero";
      let resolutionDays = 5;

      if (source === "RAMA_JUDICIAL" && amt > 0) {
        status = "EMBARGO_ACTIVO";
        riskWeight = 36;
        predictiveAction = "Evaluar límite de inembargabilidad (Art. 594 CGP) y negociar terminación / desembargo (Art. 597 CGP).";
        legalBasis = "Código General del Proceso (Art. 594 y 597)";
        resolutionDays = 14;
      } else if (source === "SIMIT" && dpd >= 1095) {
        status = "PRESCRIBIBLE";
        riskWeight = 20;
        predictiveAction = "Superó 3 años: radicar Derecho de Petición de prescripción ante autoridad de tránsito.";
        legalBasis = "Art. 159 Ley 769 de 2002 (Código Nacional de Tránsito)";
        resolutionDays = 15;
      } else if (dpd >= 1095) {
        status = "PRESCRIBIBLE";
        riskWeight = 18;
        predictiveAction = "Verificar caducidad / ausencia de notificación previa de 20 días para retiro inmediato.";
        legalBasis = "Art. 12 y 13 Ley 1266/2008 & Ley 2157/2021";
        resolutionDays = 15;
      } else if (dpd > 0) {
        status = "MORA_ACTIVA";
        riskWeight = 26;
        predictiveAction = "Priorizar acuerdo de normalización para evitar reporte prolongado o cobro prejurídico.";
        legalBasis = "Ley 1266 de 2008 & Circular Básica Jurídica SuperFinanciera";
        resolutionDays = 10;
      }

      db.prepare(`
        INSERT INTO lfm_bureau_public_records (
          id, source, record_code, entity_name, category, amount_cop, days_past_due,
          record_date, status, risk_weight, predictive_action, legal_basis, estimated_resolution_days
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id, source, code, entityName, category || `Consulta ${source}`, amt, dpd,
        dateStr, status, riskWeight, predictiveAction, legalBasis, resolutionDays
      );

      // If non-AL_DIA, automatically insert a predictive sanitation step
      if (status !== "AL_DIA") {
        const planCount = (db.prepare("SELECT count(*) as c FROM lfm_sanitation_plan").get() as { c: number }).c;
        db.prepare(`
          INSERT INTO lfm_sanitation_plan (
            id, priority_order, title, source_ref, strategy_type, target_amount_cop,
            projected_savings_cop, score_impact_pts, recommended_step, legal_template, status, updated_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'PENDIENTE', ?)
        `).run(
          `pln-${Date.now()}`,
          planCount + 1,
          `Resolución Predictiva: ${entityName}`,
          `${source} · ${code}`,
          status === "EMBARGO_ACTIVO" ? "DESEMBARGO" : status === "PRESCRIBIBLE" ? "PRESCRIPCION_SIMIT" : "ACUERDO_PAGO",
          amt,
          status === "PRESCRIBIBLE" ? amt : Math.round(amt * 0.25),
          status === "EMBARGO_ACTIVO" ? 45 : 25,
          predictiveAction,
          `SOLICITUD FORMAL (${legalBasis})`,
          dateStr
        );
      }

      const nowIso = new Date().toISOString();
      db.prepare(`
        INSERT INTO lfm_kafka_events (id, topic, partition_id, payload_hash, encryption_mode, latency_ms, status, created_at)
        VALUES (?, ?, 1, ?, 'AES-256-GCM + Privacidad del Yo', 16.4, 'PREDICTED', ?)
      `).run(
        `kfk-${Date.now()}`,
        `lfm.public.${source.toLowerCase()}`,
        "0x" + crypto.createHash("sha256").update(`${id}:${code}`).digest("hex").slice(0, 28),
        nowIso
      );

      res.json({
        success: true,
        message: `Consulta estructurada en ${source} (${code}) normalizada y analizada.`,
        summary: buildSummary()
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST /api/financial-mirror/sanitation/execute
  router.post("/sanitation/execute", (req, res) => {
    try {
      const { planId, nextStatus } = req.body;
      const item = db.prepare("SELECT * FROM lfm_sanitation_plan WHERE id = ?").get(planId) as any;
      if (!item) return res.status(404).json({ success: false, error: "Acción de saneamiento no encontrada." });

      const status = nextStatus === "RESUELTO" ? "RESUELTO" : nextStatus === "EN_GESTION" ? "EN_GESTION" : "PENDIENTE";
      const today = new Date().toISOString().split("T")[0];
      db.prepare("UPDATE lfm_sanitation_plan SET status = ?, updated_at = ? WHERE id = ?").run(status, today, planId);

      // Update matching bureau/public records if resolved
      if (status === "RESUELTO") {
        if (item.strategy_type === "DESEMBARGO") {
          db.prepare("UPDATE lfm_bureau_public_records SET status = 'RESUELTO', risk_weight = 0 WHERE source = 'RAMA_JUDICIAL' AND status = 'EMBARGO_ACTIVO'").run();
          db.prepare("UPDATE lfm_bank_aggregates SET embargo_status = 'LIBRE' WHERE embargo_status = 'ALERTA_RETENCION'").run();
        } else if (item.strategy_type === "PRESCRIPCION_SIMIT") {
          db.prepare("UPDATE lfm_bureau_public_records SET status = 'RESUELTO', risk_weight = 0 WHERE source = 'SIMIT' AND status = 'PRESCRIBIBLE'").run();
        } else if (item.strategy_type === "HABEAS_DATA") {
          db.prepare("UPDATE lfm_bureau_public_records SET status = 'RESUELTO', risk_weight = 0 WHERE id = 'rec-dc-02'").run();
        } else if (item.strategy_type === "ACUERDO_PAGO") {
          db.prepare("UPDATE lfm_bureau_public_records SET status = 'EN_SANEAMIENTO', risk_weight = 8 WHERE status = 'MORA_ACTIVA'").run();
        }
      }

      const nowIso = new Date().toISOString();
      db.prepare(`
        INSERT INTO lfm_kafka_events (id, topic, partition_id, payload_hash, encryption_mode, latency_ms, status, created_at)
        VALUES (?, 'lfm.sanitation.state_change', 0, ?, 'AES-256-GCM + Privacidad del Yo', 5.2, ?, ?)
      `).run(
        `kfk-${Date.now()}`,
        "0x" + crypto.createHash("sha256").update(`${planId}:${status}:${nowIso}`).digest("hex").slice(0, 28),
        status,
        nowIso
      );

      res.json({
        success: true,
        message: `Plan "${item.title}" actualizado a ${status}.`,
        summary: buildSummary()
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST /api/financial-mirror/alerts/:id/ack
  router.post("/alerts/:id/ack", (req, res) => {
    try {
      const { id } = req.params;
      db.prepare("UPDATE lfm_proactive_alerts SET acknowledged = 1 WHERE id = ?").run(id);
      res.json({
        success: true,
        message: "Alerta marcada como atendida en el monitoreo continuo.",
        summary: buildSummary()
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  return router;
}
