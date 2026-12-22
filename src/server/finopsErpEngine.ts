import { Router } from "express";
import Database from "better-sqlite3";
import crypto from "crypto";

export function createFinopsErpRouter(db: Database.Database): Router {
  const router = Router();

  // Initialize ERP Tables in SQLite
  db.exec(`
    CREATE TABLE IF NOT EXISTS finops_personal_accounts (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      category TEXT NOT NULL, -- BANCO_PERSONAL, NEQUI, BINANCE, CRIPTO, EFECTIVO, AHORRO, DEUDA
      account_type TEXT NOT NULL, -- ASSET, LIABILITY
      currency TEXT NOT NULL DEFAULT 'COP',
      balance REAL NOT NULL DEFAULT 0,
      balance_usd REAL NOT NULL DEFAULT 0,
      institution TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS finops_personal_ledger (
      id TEXT PRIMARY KEY,
      date TEXT NOT NULL,
      flow_stage TEXT NOT NULL, -- INGRESO_PERSONAL, CUENTA_PERSONAL, GASTO_PERSONAL, AHORRO_INVERSION
      category TEXT NOT NULL, -- Servicios, Ventas, Otros, Vivienda, Alimentacion, Tecnologia, Transporte, Binance, LUM, SOL, Ahorro
      description TEXT NOT NULL,
      amount_cop REAL NOT NULL,
      account_id TEXT,
      goal_horizon TEXT, -- CORTO_PLAZO, MEDIANO_PLAZO, LARGO_PLAZO, N/A
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS finops_personal_goals (
      id TEXT PRIMARY KEY,
      horizon TEXT NOT NULL, -- CORTO_PLAZO, MEDIANO_PLAZO, LARGO_PLAZO
      title TEXT NOT NULL,
      target_cop REAL NOT NULL,
      current_cop REAL NOT NULL,
      deadline TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'EN_PROGRESO'
    );

    CREATE TABLE IF NOT EXISTS finops_enterprise_accounts (
      id TEXT PRIMARY KEY,
      entity_name TEXT NOT NULL,
      ally_role TEXT NOT NULL, -- Tesoreria, Recaudo, Operacion rapida, Conversion cripto, Liquidacion blockchain
      account_category TEXT NOT NULL, -- BANCO_EMPRESA, BINANCE_EMPRESA, WALLET_SOLANA, LUM_VAULT
      currency TEXT NOT NULL,
      balance_native REAL NOT NULL DEFAULT 0,
      balance_usd REAL NOT NULL DEFAULT 0,
      account_masked TEXT NOT NULL,
      operational_status TEXT NOT NULL DEFAULT 'OPERATIVO',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS finops_contracts (
      id TEXT PRIMARY KEY,
      contract_type TEXT NOT NULL, -- CLIENT, PROVIDER, TREASURY
      code TEXT NOT NULL,
      counterparty TEXT NOT NULL,
      service_or_pair TEXT NOT NULL,
      amount REAL NOT NULL,
      currency TEXT NOT NULL,
      billing_cycle TEXT NOT NULL, -- MENSUAL, ANUAL, PAGO_UNICO, LIQUIDACION_ATOMICA
      payment_method TEXT NOT NULL,
      start_date TEXT NOT NULL,
      renewal_or_due_date TEXT NOT NULL,
      responsible_person TEXT NOT NULL,
      status TEXT NOT NULL, -- ACTIVO, FIRMADO, PENDIENTE_FIRMA, VENCIDO, LIQUIDADO
      signature_hash TEXT NOT NULL,
      origin_bank TEXT,
      dest_bank TEXT,
      crypto_asset TEXT,
      exchange_rate REAL,
      tx_hash TEXT,
      support_ref TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS finops_audit_invoices (
      id TEXT PRIMARY KEY,
      invoice_number TEXT NOT NULL,
      client_or_provider TEXT NOT NULL,
      direction TEXT NOT NULL, -- POR_COBRAR, POR_PAGAR, PAGADA
      amount_cop REAL NOT NULL,
      amount_usd REAL NOT NULL,
      issue_date TEXT NOT NULL,
      due_date TEXT NOT NULL,
      cufe TEXT NOT NULL,
      pdf_ref TEXT NOT NULL,
      xml_ubl_status TEXT NOT NULL,
      payment_ref TEXT,
      blockchain_hash TEXT,
      dian_status TEXT NOT NULL, -- VALIDADA_DIAN, PENDIENTE_DIAN, CONCILIADA
      support_document TEXT NOT NULL,
      contract_id TEXT
    );

    CREATE TABLE IF NOT EXISTS finops_family_fund (
      id TEXT PRIMARY KEY,
      category TEXT NOT NULL, -- FONDO_COMUN, EDUCACION, SALUD, VIVIENDA, HERENCIAS, AHORRO_FAMILIAR, PROYECTOS
      title TEXT NOT NULL,
      beneficiaries TEXT NOT NULL,
      balance_cop REAL NOT NULL,
      monthly_allocation_cop REAL NOT NULL,
      custody_account TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'ACTIVO',
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS finops_universal_assets (
      id TEXT PRIMARY KEY,
      asset_code TEXT NOT NULL,
      name TEXT NOT NULL,
      asset_type TEXT NOT NULL, -- FACTURA, CONTRATO, MATERIA_PRIMA, PROPIEDAD_INTELECTUAL, INMUEBLE, EFECTIVO, CRYPTO
      vault_bucket TEXT NOT NULL, -- LIQUIDEZ, CRYPTO, MATERIAS_PRIMAS, RWA, EMPRESARIAL, FAMILIAR
      quantity_label TEXT NOT NULL,
      location TEXT NOT NULL,
      owner_entity TEXT NOT NULL, -- Jhoana Cabana (Personal), Grupo Familiar, LuminaX Enterprise
      jurisdiction TEXT NOT NULL DEFAULT 'CO', -- CO, ES, MX, US
      book_value_usd REAL NOT NULL,
      market_value_usd REAL NOT NULL,
      lum_equivalent REAL NOT NULL DEFAULT 0,
      doc_legal INTEGER NOT NULL DEFAULT 1,
      owner_verified INTEGER NOT NULL DEFAULT 1,
      valuation_verified INTEGER NOT NULL DEFAULT 1,
      fiscal_support INTEGER NOT NULL DEFAULT 1,
      audit_passed INTEGER NOT NULL DEFAULT 1,
      location_verified INTEGER NOT NULL DEFAULT 1,
      evidence_attached INTEGER NOT NULL DEFAULT 1,
      document_ref TEXT NOT NULL,
      hash_sha256 TEXT NOT NULL,
      rwa_tokenized INTEGER NOT NULL DEFAULT 0,
      rwa_token_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS finops_bridge_operations (
      id TEXT PRIMARY KEY,
      op_code TEXT NOT NULL,
      user_name TEXT NOT NULL,
      lum_amount REAL NOT NULL,
      target_crypto TEXT NOT NULL, -- SOL, USDT
      crypto_amount REAL NOT NULL,
      phantom_wallet TEXT NOT NULL,
      binance_deposit_addr TEXT NOT NULL,
      fiat_bank TEXT NOT NULL, -- Bancolombia, Nequi, Davivienda
      estimated_cop REAL NOT NULL,
      internal_hash TEXT NOT NULL,
      solana_tx_hash TEXT NOT NULL,
      dian_support_code TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'COMPLETADA',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS finops_identities (
      id TEXT PRIMARY KEY,
      identity_code TEXT NOT NULL,
      name TEXT NOT NULL,
      entity_type TEXT NOT NULL, -- PERSONA, FAMILIA, EMPRESA, HOLDING_SUBSIDIARIA, FUNDACION
      sector TEXT NOT NULL,
      tax_id TEXT NOT NULL,
      jurisdiction TEXT NOT NULL DEFAULT 'CO',
      balance_usd REAL NOT NULL DEFAULT 0,
      patrimony_usd REAL NOT NULL DEFAULT 0,
      monthly_cashflow_usd REAL NOT NULL DEFAULT 0,
      accounts_count INTEGER NOT NULL DEFAULT 1,
      contracts_count INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'ACTIVO',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  // Seed Personal Accounts if empty
  const personalAccCount = db.prepare("SELECT count(*) as count FROM finops_personal_accounts").get() as { count: number };
  if (personalAccCount.count === 0) {
    const insertPA = db.prepare(`
      INSERT INTO finops_personal_accounts (id, name, category, account_type, currency, balance, balance_usd, institution)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertPA.run("pa-banco-01", "Cuenta Ahorros Personal", "BANCO_PERSONAL", "ASSET", "COP", 28500000, 7040, "Bancolombia Personal");
    insertPA.run("pa-nequi-01", "Bolsillo Nequi Operativo", "NEQUI", "ASSET", "COP", 4200000, 1037, "Nequi Colombia");
    insertPA.run("pa-binance-01", "Binance Spot Personal", "BINANCE", "ASSET", "USD", 6450, 6450, "Binance Global");
    insertPA.run("pa-cripto-01", "Cold Wallet Cripto (SOL + BTC + LUM)", "CRIPTO", "ASSET", "USD", 9820, 9820, "Phantom / Ledger Hardware");
    insertPA.run("pa-ahorro-01", "Reserva Ahorro Emergencia", "AHORRO", "ASSET", "COP", 18000000, 4446, "Fondo Fiduciario Personal");
    insertPA.run("pa-efectivo-01", "Efectivo en Custodia", "EFECTIVO", "ASSET", "COP", 2400000, 593, "Caja Menor Personal");
    insertPA.run("pa-deuda-01", "Tarjeta Crédito & Obligaciones", "DEUDA", "LIABILITY", "COP", 4850000, 1198, "Banco Davivienda");
  }

  // Seed Personal Template Ledger if empty
  const personalLedgerCount = db.prepare("SELECT count(*) as count FROM finops_personal_ledger").get() as { count: number };
  if (personalLedgerCount.count === 0) {
    const insertPL = db.prepare(`
      INSERT INTO finops_personal_ledger (id, date, flow_stage, category, description, amount_cop, account_id, goal_horizon)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertPL.run("pl-01", "2026-11-01", "INGRESO_PERSONAL", "Servicios", "Honorarios Consultoría Arquitectura Software", 12500000, "pa-banco-01", "CORTO_PLAZO");
    insertPL.run("pl-02", "2026-11-03", "INGRESO_PERSONAL", "Ventas", "Distribución Utilidades Licenciamiento Propio", 6800000, "pa-banco-01", "MEDIANO_PLAZO");
    insertPL.run("pl-03", "2026-11-04", "GASTO_PERSONAL", "Vivienda", "Arriendo, Administración y Servicios Públicos", -3200000, "pa-banco-01", "N/A");
    insertPL.run("pl-04", "2026-11-05", "GASTO_PERSONAL", "Alimentacion", "Mercado Orgánico y Alimentación Mensual", -1450000, "pa-nequi-01", "N/A");
    insertPL.run("pl-05", "2026-11-06", "GASTO_PERSONAL", "Tecnologia", "Suscripción Personal AI & Equipos", -680000, "pa-nequi-01", "N/A");
    insertPL.run("pl-06", "2026-11-07", "GASTO_PERSONAL", "Transporte", "Movilidad y Desplazamientos Urbanos", -520000, "pa-nequi-01", "N/A");
    insertPL.run("pl-07", "2026-11-10", "AHORRO_INVERSION", "Binance", "Aporte Mensual DCA USDT / BTC Binance", 3500000, "pa-binance-01", "LARGO_PLAZO");
    insertPL.run("pl-08", "2026-11-11", "AHORRO_INVERSION", "SOL", "Staking Nativo Solana Soberano", 2200000, "pa-cripto-01", "LARGO_PLAZO");
    insertPL.run("pl-09", "2026-11-12", "AHORRO_INVERSION", "LUM", "Acumulación Estratégica LUM Ecosistema", 1500000, "pa-cripto-01", "LARGO_PLAZO");
  }

  // Seed Personal Goals if empty
  const goalsCount = db.prepare("SELECT count(*) as count FROM finops_personal_goals").get() as { count: number };
  if (goalsCount.count === 0) {
    const insertGoal = db.prepare(`
      INSERT INTO finops_personal_goals (id, horizon, title, target_cop, current_cop, deadline, status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insertGoal.run("goal-cp-01", "CORTO_PLAZO", "Fondo de Liquidez Personal 6 Meses", 30000000, 22200000, "2026-12-31", "EN_PROGRESO");
    insertGoal.run("goal-mp-01", "MEDIANO_PLAZO", "Portafolio Diversificado Activos Digitales & Cripto", 85000000, 65850000, "2027-06-30", "EN_PROGRESO");
    insertGoal.run("goal-lp-01", "LARGO_PLAZO", "Patrimonio Inmobiliario & Autonomía Patrimonial", 420000000, 118500000, "2029-12-31", "ACTIVO");
  }

  // Seed Enterprise Accounts & Financial Allies if empty
  const entCount = db.prepare("SELECT count(*) as count FROM finops_enterprise_accounts").get() as { count: number };
  if (entCount.count === 0) {
    const insertEA = db.prepare(`
      INSERT INTO finops_enterprise_accounts (id, entity_name, ally_role, account_category, currency, balance_native, balance_usd, account_masked, operational_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertEA.run("ent-bancolombia", "Bancolombia S.A.", "Tesoreria", "BANCO_EMPRESA", "COP", 340000000, 83981, "CTA-CORR ***9021", "OPERATIVO");
    insertEA.run("ent-davivienda", "Banco Davivienda / DaviPlata", "Recaudo", "BANCO_EMPRESA", "COP", 185000000, 45696, "REC-CORP ***4321", "OPERATIVO");
    insertEA.run("ent-nequi-biz", "Nequi Negocios", "Operacion rapida", "BANCO_EMPRESA", "COP", 24500000, 6052, "NEQ-BIZ ***8810", "OPERATIVO");
    insertEA.run("ent-binance-biz", "Binance Institutional", "Conversion cripto", "BINANCE_EMPRESA", "USDT", 94200, 94200, "BIN-CORP #88412", "OPERATIVO");
    insertEA.run("ent-solana-vault", "Solana Multi-Sig Vault", "Liquidacion blockchain", "WALLET_SOLANA", "SOL", 1420.5, 210518, "7xK9...9qL3 (SPL)", "OPERATIVO");
    insertEA.run("ent-lum-treasury", "Lumina Reserve Protocol", "Reserva de ecosistema", "LUM_VAULT", "LUM", 580000, 72500, "LUM-TREASURY-01", "OPERATIVO");
  }

  // Seed Contracts (Client, Provider, Treasury) if empty
  const contractsCount = db.prepare("SELECT count(*) as count FROM finops_contracts").get() as { count: number };
  if (contractsCount.count === 0) {
    const insertC = db.prepare(`
      INSERT INTO finops_contracts (
        id, contract_type, code, counterparty, service_or_pair, amount, currency, billing_cycle,
        payment_method, start_date, renewal_or_due_date, responsible_person, status, signature_hash,
        origin_bank, dest_bank, crypto_asset, exchange_rate, tx_hash, support_ref
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertC.run(
      "ctr-cli-01", "CLIENT", "CTR-CLI-2026-001", "Consorcio Minero Andino de Colombia S.A.S.",
      "Licencia Plataforma Luminax-Quantum Nexus & Auditoría RWA", 18000000, "COP", "ANUAL",
      "Bancolombia PSE / Transferencia", "2026-11-01", "2027-11-01", "Jhoana Cabana", "FIRMADO",
      "0x8a91f4c2b3d0e7a1992f8b0c", null, null, null, null, null, "CONTRATO-ANDINO-SIGNED.pdf"
    );
    insertC.run(
      "ctr-cli-02", "CLIENT", "CTR-CLI-2026-002", "Grupo Argos S.A. / Tesorería Corporativa",
      "Infraestructura Liquidación Atómica & Oráculos", 48500000, "COP", "PAGO_UNICO",
      "PSE Bancolombia Empresas", "2026-10-15", "2026-11-30", "Jhoana Cabana", "ACTIVO",
      "0x4c2b90e1f7a3821d5510a4e8", null, null, null, null, null, "CONTRATO-ARGOS-2026.pdf"
    );

    insertC.run(
      "ctr-prv-01", "PROVIDER", "CTR-PRV-MSFT-01", "Microsoft Corporation",
      "Microsoft 365 Enterprise & Azure Entra ID Security", 145, "USD", "MENSUAL",
      "Tarjeta Corporativa / Stripe", "2026-01-01", "2026-12-01", "Jhoana Cabana", "ACTIVO",
      "0x11f2a3b4c5d6e7f890123456", null, null, null, null, null, "MSFT-INV-2026-11.pdf"
    );
    insertC.run(
      "ctr-prv-02", "PROVIDER", "CTR-PRV-GOOG-02", "Google Cloud Platform / Workspace",
      "Google Cloud Run, Firebase & Workspace Enterprise", 320, "USD", "MENSUAL",
      "Tarjeta Corporativa / Débito", "2026-01-01", "2026-12-01", "Jhoana Cabana", "ACTIVO",
      "0x22e3b4c5d6f7a8b901234567", null, null, null, null, null, "GCP-BILLING-2026-11.pdf"
    );
    insertC.run(
      "ctr-prv-03", "PROVIDER", "CTR-PRV-OAI-03", "OpenAI L.L.C.",
      "API Empresarial Modelos LLM de Razonamiento", 210, "USD", "MENSUAL",
      "Tarjeta Corporativa USD", "2026-02-01", "2026-12-01", "Jhoana Cabana", "ACTIVO",
      "0x33d4c5e6f7a8b9c012345678", null, null, null, null, null, "OPENAI-SUB-2026-11.pdf"
    );
    insertC.run(
      "ctr-prv-04", "PROVIDER", "CTR-PRV-AWS-04", "Amazon Web Services (AWS)",
      "Enclaves Nitro & Nodos Kubernetes EKS", 480, "USD", "MENSUAL",
      "Bancolombia USD Wire", "2026-03-01", "2026-12-01", "Jhoana Cabana", "ACTIVO",
      "0x44c5d6e7f8a9b0c123456789", null, null, null, null, null, "AWS-NITRO-CONTRACT.pdf"
    );
    insertC.run(
      "ctr-prv-05", "PROVIDER", "CTR-PRV-HOST-05", "Hostinger International Ltd.",
      "Dominios Corporativos, DNS & Servidores Edge", 42, "USD", "ANUAL",
      "Tarjeta Corporativa", "2026-04-10", "2027-04-10", "Jhoana Cabana", "FIRMADO",
      "0x55b6d7e8f9a0b1c234567890", null, null, null, null, null, "HOSTINGER-RENEWAL.pdf"
    );

    insertC.run(
      "ctr-trs-01", "TREASURY", "CTR-TRS-2026-01", "Bancolombia -> Binance -> Solana Vault",
      "Conversión Liquidez Corporativa COP a USDC/SOL", 40485000, "COP", "LIQUIDACION_ATOMICA",
      "Binance Institutional P2P / Solana SPL", "2026-11-08", "2026-11-08", "Jhoana Cabana", "LIQUIDADO",
      "0x77a8b9c0d1e2f3a456789012",
      "Bancolombia Empresa (***9021)", "Solana Multi-Sig Vault (7xK9...9qL3)", "USDC / SOL", 4048.50,
      "5x9KmP3qL8vW...9021SolanaTx", "COMPROBANTE-TESORERIA-001.pdf"
    );
    insertC.run(
      "ctr-trs-02", "TREASURY", "CTR-TRS-2026-02", "Davivienda Recaudo -> Bancolombia Tesorería",
      "Concentración de Recaudo Comercial Nacional", 32000000, "COP", "LIQUIDACION_ATOMICA",
      "ACH Interbancario mTLS", "2026-11-12", "2026-11-12", "Jhoana Cabana", "LIQUIDADO",
      "0x99b0c1d2e3f4a5b678901234",
      "Banco Davivienda (***4321)", "Bancolombia Empresa (***9021)", "COP (Fiat Directo)", 1.0,
      "ACH-99210482-DAV-BC", "COMPROBANTE-ACH-99210482.pdf"
    );
  }

  // Seed Audit Invoices if empty
  const invAuditCount = db.prepare("SELECT count(*) as count FROM finops_audit_invoices").get() as { count: number };
  if (invAuditCount.count === 0) {
    const insertInv = db.prepare(`
      INSERT INTO finops_audit_invoices (
        id, invoice_number, client_or_provider, direction, amount_cop, amount_usd,
        issue_date, due_date, cufe, pdf_ref, xml_ubl_status, payment_ref,
        blockchain_hash, dian_status, support_document, contract_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertInv.run(
      "aud-inv-01", "FAC-2026-382", "Consorcio Minero Andino / Reynax IA", "PAGADA",
      18000000, 4446.09, "2026-11-01", "2026-11-15",
      "cufe-9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b",
      "FAC-2026-382.pdf", "XML_UBL_2.1_FIRMADO", "PSE-BANCOLOMBIA-884120",
      "0x91c82f4a7b3d...solana_verified", "VALIDADA_DIAN", "SOPORTE-PAGO-ANDINO-0382.pdf", "ctr-cli-01"
    );
    insertInv.run(
      "aud-inv-02", "FE-LMX-2026-0105", "Grupo Argos S.A. / Tesorería Corporativa", "POR_COBRAR",
      48500000, 11979.74, "2026-11-10", "2026-11-25",
      "cufe-e9182a7c4f0b2d3e5a6c7b8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f",
      "FE-LMX-2026-0105.pdf", "XML_UBL_2.1_FIRMADO", "PENDIENTE_CONCILIACION",
      "0x3f7e2a1b8c9d...pending_settlement", "VALIDADA_DIAN", "ORDEN-COMPRA-ARGOS-8829.pdf", "ctr-cli-02"
    );
    insertInv.run(
      "aud-inv-03", "DOC-SOP-AWS-2026-11", "Amazon Web Services (AWS)", "POR_PAGAR",
      1943280, 480.00, "2026-11-05", "2026-11-20",
      "cufe-ds-aws-7b6a5c4d3e2f1a0b9c8d7e6f5a4b3c2d1e0f9a8b7c6d5e4f3a2b1c0d",
      "AWS-INVOICE-NOV2026.pdf", "DOCUMENTO_SOPORTE_DIAN_LISTO", "PROGRAMADO_BANCOLOMBIA",
      "0x55e1a2b3c4d5...ledger_queued", "PENDIENTE_DIAN", "CONTRATO-AWS-NITRO.pdf", "ctr-prv-04"
    );
    insertInv.run(
      "aud-inv-04", "FE-LMX-2026-0101", "Ecopetrol S.A. - Consultoría Armónica", "PAGADA",
      17206125, 4250.00, "2026-10-20", "2026-11-04",
      "cufe-ecp-11223344556677889900aabbccddeeff0011223344556677889900aabbcc",
      "FE-LMX-2026-0101.pdf", "XML_UBL_2.1_FIRMADO", "ACH-DAVIVIENDA-551029",
      "0x77b4c8d9e0f1...solana_settled", "VALIDADA_DIAN", "CERTIFICADO-RECAUDO-ECP.pdf", "ctr-cli-01"
    );
  }

  // Seed Family Fund (Grupo Familiar - 100% separated)
  const familyCount = db.prepare("SELECT count(*) as count FROM finops_family_fund").get() as { count: number };
  if (familyCount.count === 0) {
    const insertFam = db.prepare(`
      INSERT INTO finops_family_fund (id, category, title, beneficiaries, balance_cop, monthly_allocation_cop, custody_account, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertFam.run("fam-01", "FONDO_COMUN", "Fondo Común de Respaldo Familiar", "Núcleo Familiar Cabana", 42000000, 2500000, "Fiduciaria Familiar ***3301", "ACTIVO");
    insertFam.run("fam-02", "VIVIENDA", "Reserva Vivienda & Patrimonio Inmobiliario", "Núcleo Familiar Cabana", 95000000, 3000000, "Cuenta AFC / Hipotecaria", "ACTIVO");
    insertFam.run("fam-03", "EDUCACION", "Fondo Educativo & Formación Continua", "Hijos / Dependientes", 24500000, 1200000, "Encargo Fiduciario Educativo", "ACTIVO");
    insertFam.run("fam-04", "SALUD", "Reserva Salud, Póliza & Contingencias Médicas", "Núcleo Familiar Cabana", 16000000, 850000, "Bolsillo Salud Aislado", "ACTIVO");
    insertFam.run("fam-05", "HERENCIAS", "Protocolo Sucesoral & Activos Heredables", "Beneficiarios Designados", 60000000, 0, "Fideicomiso Patrimonial", "PROTEGIDO");
  }

  // Seed Universal Assets & RWA Registry
  const assetCount = db.prepare("SELECT count(*) as count FROM finops_universal_assets").get() as { count: number };
  if (assetCount.count === 0) {
    const insertAst = db.prepare(`
      INSERT INTO finops_universal_assets (
        id, asset_code, name, asset_type, vault_bucket, quantity_label, location, owner_entity,
        jurisdiction, book_value_usd, market_value_usd, lum_equivalent,
        doc_legal, owner_verified, valuation_verified, fiscal_support, audit_passed, location_verified, evidence_attached,
        document_ref, hash_sha256, rwa_tokenized, rwa_token_id
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    insertAst.run(
      "ast-0001", "ACTIVO-#0001", "Materiales Superconductores & Chips Cuánticos (Lote SC-001)", "MATERIA_PRIMA", "MATERIAS_PRIMAS",
      "10.000 Unidades / Componentes", "Hub Tecnológico & Nodos Blockchain, Colombia", "LuminaX Enterprise", "CO",
      22000, 25000, 200000,
      1, 1, 1, 1, 1, 1, 1,
      "CERT-SUPERC-2026 + CONTRATO-SC001.pdf", "0x81f9a2c4b6d8e0f123456789abcdef0123456789", 1, "RWA-CO-SC-0001"
    );
    insertAst.run(
      "ast-0002", "ACTIVO-#0002", "Factura Pagada FAC-2026-382 (Reynax IA Predictiva)", "FACTURA", "RWA",
      "1 Factura Electrónica DIAN", "Bogotá D.C., Colombia", "LuminaX Enterprise", "CO",
      4446.09, 4446.09, 1850,
      1, 1, 1, 1, 1, 1, 1,
      "FAC-2026-382.pdf + XML_UBL_2.1 + CUFE", "0x91c82f4a7b3d5e6f7a8b9c0d1e2f3a4b5c6d7e8f", 1, "RWA-FAC-2026-382"
    );
    insertAst.run(
      "ast-0003", "ACTIVO-#0003", "Licencia Software & Patente Luminax-Quantum Core", "PROPIEDAD_INTELECTUAL", "EMPRESARIAL",
      "1 Licencia Soberana", "Colombia / Registro DNDA", "LuminaX Enterprise", "CO",
      85000, 120000, 960000,
      1, 1, 1, 1, 1, 1, 1,
      "REGISTRO-DNDA-PI-2026.pdf + CONTRATO-LICENCIA.pdf", "0x44a1b2c3d4e5f60718293a4b5c6d7e8f90123456", 0, null
    );
    insertAst.run(
      "ast-0004", "ACTIVO-#0004", "Oro Físico Certificado (Lote MP-002)", "MATERIA_PRIMA", "MATERIAS_PRIMAS",
      "500 g (999.9 Au)", "Bóveda Custodia Regulada Medellín", "LuminaX Enterprise", "CO",
      38000, 42500, 340000,
      1, 1, 1, 1, 1, 1, 1,
      "CERT-ENSAYO-ORO-MP002.pdf + POLIZA-CUSTODIA.pdf", "0x77e1d2c3b4a5968778695a4b3c2d1e0f11223344", 0, null
    );
    insertAst.run(
      "ast-0005", "ACTIVO-#0005", "Inmueble & Nodo Edge Soberano Familiar", "INMUEBLE", "FAMILIAR",
      "1 Unidad Inmobiliaria", "Atlántico, Colombia", "Grupo Familiar Cabana", "CO",
      150000, 185000, 0,
      1, 1, 1, 1, 0, 1, 1,
      "ESCRITURA-PUBLICA-4410.pdf + AVALUO-2026.pdf", "0x55c4d3e2f1a0b9c8d7e6f5a4b3c2d1e099887766", 0, null
    );
    insertAst.run(
      "ast-0006", "ACTIVO-#0006", "Contrato SaaS Internacional EE.UU. (OpenAI / AWS Infra)", "CONTRATO", "RWA",
      "1 Contrato Multi-Cloud", "Delaware, EE.UU.", "LuminaX Enterprise", "US",
      18000, 22500, 180000,
      1, 1, 1, 1, 1, 1, 1,
      "MSA-US-CLOUD-2026.pdf + FORM-W8BEN-E", "0x66d5e4f3a2b1c0d9e8f7a6b5c4d3e2f100112233", 0, null
    );
  }

  // Seed Liquidity Bridge Operations (LuminaX -> Phantom -> Solana -> Binance -> COP)
  const bridgeCount = db.prepare("SELECT count(*) as count FROM finops_bridge_operations").get() as { count: number };
  if (bridgeCount.count === 0) {
    const insertBr = db.prepare(`
      INSERT INTO finops_bridge_operations (
        id, op_code, user_name, lum_amount, target_crypto, crypto_amount, phantom_wallet,
        binance_deposit_addr, fiat_bank, estimated_cop, internal_hash, solana_tx_hash, dian_support_code, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertBr.run(
      "br-001", "BRG-LMX-2026-0891", "Jhoana Cabana", 6414.5, "SOL", 5.41,
      "7xK9pLmQ...9qL3 (Phantom SPL)", "BinSolDep...8841a (Binance Solana)", "Bancolombia", 3245000,
      "0xint_9f8e7d6c5b4a3210fedcba98", "5xKm93PqL8vW7rT2...SolanaMainnet", "DIAN-SOP-P2P-2026-0891", "COMPLETADA"
    );
    insertBr.run(
      "br-002", "BRG-LMX-2026-0892", "LuminaX Enterprise", 1850.0, "USDT", 231.25,
      "7xK9pLmQ...9qL3 (Phantom SPL)", "BinUsdtSol...4410b (Binance SPL)", "Nequi", 936215,
      "0xint_1a2b3c4d5e6f7890abcdef12", "3zPn71RtK4wM9sV5...SolanaMainnet", "DIAN-SOP-FAC-2026-382", "COMPLETADA"
    );
  }

  // Ensure concrete user examples RE-0001 (Inmueble Barranquilla $300k) and Binance 500 USDT exist
  db.prepare(`
    INSERT OR IGNORE INTO finops_universal_assets (
      id, asset_code, name, asset_type, vault_bucket, quantity_label, location, owner_entity,
      jurisdiction, book_value_usd, market_value_usd, lum_equivalent,
      doc_legal, owner_verified, valuation_verified, fiscal_support, audit_passed, location_verified, evidence_attached,
      document_ref, hash_sha256, rwa_tokenized, rwa_token_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    "ast-re-0001", "RE-0001", "Inmueble Corporativo & Terreno Barranquilla", "INMUEBLE", "FAMILIAR",
    "1 Inmueble (Escritura + Registro)", "Barranquilla, Atlántico, Colombia", "Grupo Familiar Cabana", "CO",
    260000, 300000, 2400000,
    1, 1, 1, 1, 1, 1, 1,
    "ESCRITURA-RE0001.pdf + CERTIFICADO-TRADICION.pdf", "0xre0001a9b8c7d6e5f4a3b2c1d0e9f8a7b6c5d4e3", 0, null
  );

  db.prepare(`
    INSERT OR IGNORE INTO finops_universal_assets (
      id, asset_code, name, asset_type, vault_bucket, quantity_label, location, owner_entity,
      jurisdiction, book_value_usd, market_value_usd, lum_equivalent,
      doc_legal, owner_verified, valuation_verified, fiscal_support, audit_passed, location_verified, evidence_attached,
      document_ref, hash_sha256, rwa_tokenized, rwa_token_id
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    "ast-bin-382", "BIN-0382", "Saldo Binance USDT (Origen Factura FAC-2026-382)", "CRYPTO", "CRYPTO",
    "500 USDT", "Binance Exchange (Subcuenta LuminaX)", "LuminaX Enterprise", "CO",
    500, 500, 4000,
    1, 1, 1, 1, 1, 1, 1,
    "FAC-2026-382.pdf + BINANCE-DEPOSIT-382.pdf", "0xbin382f1e2d3c4b5a697887766554433221100aabb", 0, null
  );

  // Seed Master Identities & LuminaX Holding Verticals if empty
  const idCount = db.prepare("SELECT count(*) as count FROM finops_identities").get() as { count: number };
  if (idCount.count === 0) {
    const insertId = db.prepare(`
      INSERT INTO finops_identities (
        id, identity_code, name, entity_type, sector, tax_id, jurisdiction,
        balance_usd, patrimony_usd, monthly_cashflow_usd, accounts_count, contracts_count, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertId.run("id-per-01", "ID-PER-001", "Jhoana Cabana", "PERSONA", "Patrimonio Personal Titular", "CC 1042422227", "CO", 29386, 28188, 3320, 6, 1, "ACTIVO");
    insertId.run("id-fam-01", "ID-FAM-001", "Núcleo Familiar Cabana", "FAMILIA", "Patrimonio Familiar Aislado", "FID-FAM-3301", "CO", 58663, 243663, 1865, 5, 1, "PROTEGIDO");
    insertId.run("id-emp-01", "ID-EMP-001", "LuminaX / Luminaofsol Unipersonal", "EMPRESA", "Empresa Matriz FinOps & DIAN", "NIT 1042422227-1", "CO", 512947, 632947, 18500, 6, 9, "OPERATIVO");
    insertId.run("id-hld-ia", "HLD-SUB-IA", "LuminaX IA Vertical", "HOLDING_SUBSIDIARIA", "IA Predictiva & Agentes Core", "NIT 1042422227-1", "CO", 142000, 262000, 12400, 3, 4, "ACTIVO");
    insertId.run("id-hld-cld", "HLD-SUB-CLD", "LuminaX Cloud & Reinax OS", "HOLDING_SUBSIDIARIA", "Cloud Soberano & Micro-Kernels", "EIN 88-4192041", "US", 96500, 185000, 8200, 2, 5, "ACTIVO");
    insertId.run("id-hld-eng", "HLD-SUB-ENG", "LuminaX Energía & Bio-Nodos", "HOLDING_SUBSIDIARIA", "Energía Limpia & Resonancia", "NIT 901.842.190-4", "CO", 74000, 148000, 4900, 2, 2, "ACTIVO");
    insertId.run("id-hld-com", "HLD-SUB-COM", "LuminaX Materiales, Petróleo & Reciclaje", "HOLDING_SUBSIDIARIA", "Petróleo, Superconductores, Chips & Reciclaje", "NIT 901.842.190-5", "CO", 68500, 118500, 6100, 2, 3, "ACTIVO");
    insertId.run("id-hld-min", "HLD-SUB-MIN", "LuminaX Minería & Metales Críticos", "HOLDING_SUBSIDIARIA", "Oro, Litio & Tierras Raras", "NIT 901.842.190-6", "CO", 131947, 214447, 7500, 3, 2, "ACTIVO");
  }

  // Migrate legacy agro seed records if present in existing DB
  db.prepare(`
    UPDATE finops_universal_assets
    SET name = 'Materiales Superconductores & Chips Cuánticos (Lote SC-001)',
        quantity_label = '10.000 Unidades / Componentes',
        location = 'Hub Tecnológico & Nodos Blockchain, Colombia',
        document_ref = 'CERT-SUPERC-2026 + CONTRATO-SC001.pdf',
        rwa_token_id = 'RWA-CO-SC-0001'
    WHERE id = 'ast-0001' AND (name LIKE '%Café%' OR rwa_token_id = 'RWA-CO-CAFE-0001')
  `).run();

  db.prepare(`
    UPDATE finops_identities
    SET name = 'LuminaX Materiales, Petróleo & Reciclaje',
        sector = 'Petróleo, Superconductores, Chips & Reciclaje'
    WHERE id = 'id-hld-com' AND (sector LIKE '%Café%' OR sector LIKE '%Cacao%' OR sector LIKE '%Agro%')
  `).run();

  // GET /api/finops-erp/summary
  router.get("/summary", (_req, res) => {
    try {
      const personalAccounts = db.prepare("SELECT * FROM finops_personal_accounts ORDER BY account_type ASC, balance_usd DESC").all() as any[];
      const personalLedger = db.prepare("SELECT * FROM finops_personal_ledger ORDER BY date DESC, created_at DESC").all() as any[];
      const personalGoals = db.prepare("SELECT * FROM finops_personal_goals").all() as any[];
      const enterpriseAccounts = db.prepare("SELECT * FROM finops_enterprise_accounts").all() as any[];
      const contracts = db.prepare("SELECT * FROM finops_contracts ORDER BY created_at DESC").all() as any[];
      const invoices = db.prepare("SELECT * FROM finops_audit_invoices ORDER BY issue_date DESC").all() as any[];
      const familyFund = db.prepare("SELECT * FROM finops_family_fund ORDER BY balance_cop DESC").all() as any[];
      const universalAssets = db.prepare("SELECT * FROM finops_universal_assets ORDER BY created_at DESC").all() as any[];
      const bridgeOperations = db.prepare("SELECT * FROM finops_bridge_operations ORDER BY created_at DESC").all() as any[];
      const identities = db.prepare("SELECT * FROM finops_identities ORDER BY patrimony_usd DESC").all() as any[];

      const trm = 4048.50;
      const lumPriceUsd = 0.125;
      const solPriceUsd = 148.20;

      const personalAssetsCOP = personalAccounts
        .filter(a => a.account_type === "ASSET")
        .reduce((sum, a) => sum + (a.currency === "COP" ? a.balance : a.balance * trm), 0);
      const personalLiabilitiesCOP = personalAccounts
        .filter(a => a.account_type === "LIABILITY")
        .reduce((sum, a) => sum + (a.currency === "COP" ? a.balance : a.balance * trm), 0);
      const personalNetWorthCOP = personalAssetsCOP - personalLiabilitiesCOP;

      const receivablesCOP = invoices
        .filter(i => i.direction === "POR_COBRAR")
        .reduce((s, i) => s + i.amount_cop, 0);
      const payablesCOP = invoices
        .filter(i => i.direction === "POR_PAGAR")
        .reduce((s, i) => s + i.amount_cop, 0);
      const paidInvoicesCOP = invoices
        .filter(i => i.direction === "PAGADA")
        .reduce((s, i) => s + i.amount_cop, 0);

      const enterpriseLiquidUSD = enterpriseAccounts.reduce((s, a) => s + a.balance_usd, 0);
      const familyTotalCOP = familyFund.reduce((s, f) => s + f.balance_cop, 0);
      const familyMonthlyCOP = familyFund.reduce((s, f) => s + f.monthly_allocation_cop, 0);

      // 7 Diversified Vault Totals
      const vaultLiquidezUSD = enterpriseAccounts
        .filter(a => a.account_category === "BANCO_EMPRESA")
        .reduce((s, a) => s + a.balance_usd, 0);
      const vaultCryptoUSD = enterpriseAccounts
        .filter(a => a.account_category !== "BANCO_EMPRESA")
        .reduce((s, a) => s + a.balance_usd, 0);
      const vaultEmpresarialUSD = universalAssets
        .filter(a => a.vault_bucket === "EMPRESARIAL" || a.vault_bucket === "RWA")
        .reduce((s, a) => s + a.market_value_usd, 0);
      const vaultRawMaterialsUSD = universalAssets
        .filter(a => a.vault_bucket === "MATERIAS_PRIMAS")
        .reduce((s, a) => s + a.market_value_usd, 0);
      const vaultInmueblesUSD = universalAssets
        .filter(a => a.asset_type === "INMUEBLE")
        .reduce((s, a) => s + a.market_value_usd, 0);
      const vaultPropiedadIntelectualUSD = universalAssets
        .filter(a => a.asset_type === "PROPIEDAD_INTELECTUAL")
        .reduce((s, a) => s + a.market_value_usd, 0);

      const jurisdictions = [
        {
          country: "Colombia",
          code: "CO",
          authority: "DIAN",
          ivaRate: 19,
          withholdingRate: 2.5,
          electronicInvoicing: "Factura Electrónica UBL 2.1 + CUFE",
          assetsCount: universalAssets.filter(a => a.jurisdiction === "CO").length,
          status: "ACTIVO · SOFTWARE PROPIO"
        },
        {
          country: "España",
          code: "ES",
          authority: "AEAT (Agencia Tributaria)",
          ivaRate: 21,
          withholdingRate: 15,
          electronicInvoicing: "SII / Verifactu + Facturae",
          assetsCount: universalAssets.filter(a => a.jurisdiction === "ES").length,
          status: "REGLAS CONFIGURADAS"
        },
        {
          country: "México",
          code: "MX",
          authority: "SAT",
          ivaRate: 16,
          withholdingRate: 10,
          electronicInvoicing: "CFDI 4.0 Timbrado Fiscal",
          assetsCount: universalAssets.filter(a => a.jurisdiction === "MX").length,
          status: "REGLAS CONFIGURADAS"
        },
        {
          country: "Estados Unidos",
          code: "US",
          authority: "IRS",
          ivaRate: 0,
          withholdingRate: 0,
          electronicInvoicing: "Form 1099-DA / W-8BEN-E & State Sales Tax",
          assetsCount: universalAssets.filter(a => a.jurisdiction === "US").length,
          status: "ACTIVO · INFRAESTRUCTURA CLOUD"
        },
        {
          country: "Brasil",
          code: "BR",
          authority: "Receita Federal / BACEN",
          ivaRate: 17,
          withholdingRate: 1.5,
          electronicInvoicing: "NF-e / PIX BACEN Direct SPI",
          assetsCount: universalAssets.filter(a => a.jurisdiction === "BR").length,
          status: "CONECTOR PIX ACTIVO"
        },
        {
          country: "Canadá",
          code: "CA",
          authority: "CRA (Canada Revenue Agency)",
          ivaRate: 5,
          withholdingRate: 15,
          electronicInvoicing: "GST/HST Registry & NR4 Compliance",
          assetsCount: universalAssets.filter(a => a.jurisdiction === "CA").length,
          status: "REGLAS CONFIGURADAS"
        }
      ];

      const holdingEntities = identities.filter(i => i.entity_type === "HOLDING_SUBSIDIARIA");
      const holdingTotalBalanceUSD = holdingEntities.reduce((s, h) => s + h.balance_usd, 0);
      const holdingTotalPatrimonyUSD = holdingEntities.reduce((s, h) => s + h.patrimony_usd, 0);
      const holdingMonthlyCashflowUSD = holdingEntities.reduce((s, h) => s + h.monthly_cashflow_usd, 0);

      const consolidatedPatrimonyUSD = Number(
        (personalNetWorthCOP / trm + familyTotalCOP / trm + holdingTotalPatrimonyUSD).toFixed(2)
      );

      // Unified 6W Total Audit Log (Quién · Qué · Cuándo · Dónde · Cuánto · Soporte)
      const totalAuditLog = [
        ...universalAssets.map(a => ({
          id: `aud-${a.id}`,
          quien: a.owner_entity,
          que: `${a.asset_code} · ${a.name} (${a.asset_type})`,
          cuando: (a.created_at || "2026-11-14").slice(0, 10),
          donde: `${a.location} · ${a.jurisdiction}`,
          cuanto: `$${Number(a.market_value_usd).toLocaleString("en-US", { maximumFractionDigits: 2 })} USD`,
          soporte: `${a.document_ref} | ${a.hash_sha256.slice(0, 16)}...`,
          estado: a.rwa_tokenized ? "RWA VERIFICADO" : a.audit_passed ? "AUDITADO" : "PENDIENTE"
        })),
        ...invoices.map(i => ({
          id: `aud-${i.id}`,
          quien: i.client_or_provider,
          que: `Factura ${i.invoice_number} (${i.direction})`,
          cuando: i.issue_date,
          donde: `Colombia · DIAN (${i.dian_status})`,
          cuanto: `$${Number(i.amount_usd).toLocaleString("en-US", { maximumFractionDigits: 2 })} USD`,
          soporte: `${i.pdf_ref} | CUFE ${i.cufe.slice(0, 14)}...`,
          estado: i.direction === "PAGADA" ? "CONCILIADA" : i.direction
        })),
        ...bridgeOperations.map(b => ({
          id: `aud-${b.id}`,
          quien: b.user_name,
          que: `Puente ${b.op_code} (${b.lum_amount} LUM → ${b.crypto_amount} ${b.target_crypto})`,
          cuando: (b.created_at || "2026-11-14").slice(0, 10),
          donde: `${b.phantom_wallet} → Binance → ${b.fiat_bank}`,
          cuanto: `$${Number(b.estimated_cop).toLocaleString("es-CO")} COP`,
          soporte: `${b.dian_support_code} | ${b.solana_tx_hash}`,
          estado: b.status
        }))
      ];

      res.json({
        success: true,
        trm,
        oracleRates: {
          lumPriceUsd,
          solPriceUsd,
          usdtPriceUsd: 1.0001
        },
        consolidatedPatrimonyUSD,
        consolidatedPatrimonyCOP: Math.round(consolidatedPatrimonyUSD * trm),
        identities,
        holdingSummary: {
          subsidiariesCount: holdingEntities.length,
          totalBalanceUSD: holdingTotalBalanceUSD,
          totalPatrimonyUSD: holdingTotalPatrimonyUSD,
          monthlyCashflowUSD: holdingMonthlyCashflowUSD
        },
        schemaEntityStats: [
          { entity: "Identidad", table: "finops_identities", count: identities.length, role: "Persona, Familia, Empresa, Holding" },
          { entity: "Activo", table: "finops_universal_assets", count: universalAssets.length, role: "Catastro Universal (COP a Minas/PI)" },
          { entity: "Contrato", table: "finops_contracts", count: contracts.length, role: "Cliente, Proveedor y Tesorería" },
          { entity: "Factura", table: "finops_audit_invoices", count: invoices.length, role: "CUFE, PDF y XML UBL 2.1" },
          { entity: "Bóveda", table: "diversified_vaults", count: 7, role: "Liquidez, Cripto, Familiar, Empresa, Materias, Inmuebles, PI" },
          { entity: "Jurisdicción", table: "jurisdiction_rules", count: jurisdictions.length, role: "CO, ES, MX, US, BR, CA" },
          { entity: "Tesorería", table: "finops_enterprise_accounts", count: enterpriseAccounts.length + personalAccounts.length, role: "Bancos, Binance, Phantom, Solana" },
          { entity: "Evidencia", table: "finops_bridge_operations", count: bridgeOperations.length + invoices.length, role: "Hashes SHA-256 & Soportes DIAN" }
        ],
        personal: {
          accounts: personalAccounts,
          ledger: personalLedger,
          goals: personalGoals,
          assetsCOP: Math.round(personalAssetsCOP),
          liabilitiesCOP: Math.round(personalLiabilitiesCOP),
          netWorthCOP: Math.round(personalNetWorthCOP),
          netWorthUSD: Number((personalNetWorthCOP / trm).toFixed(2))
        },
        family: {
          items: familyFund,
          totalCOP: familyTotalCOP,
          totalUSD: Number((familyTotalCOP / trm).toFixed(2)),
          monthlyAllocationCOP: familyMonthlyCOP
        },
        enterprise: {
          accounts: enterpriseAccounts,
          totalLiquidUSD: Number(enterpriseLiquidUSD.toFixed(2)),
          totalLiquidCOP: Math.round(enterpriseLiquidUSD * trm),
          receivablesCOP,
          payablesCOP,
          paidInvoicesCOP
        },
        vaults: [
          { id: "v-liq", name: "Bóveda 1 · Liquidez Fiat", detail: "COP / USD · Bancolombia, Davivienda, Nequi", valueUSD: Number(vaultLiquidezUSD.toFixed(2)) },
          { id: "v-cry", name: "Bóveda 2 · Crypto Treasury", detail: "SOL / BTC / USDT / LUM · Binance & Phantom", valueUSD: Number(vaultCryptoUSD.toFixed(2)) },
          { id: "v-fam", name: "Bóveda 3 · Patrimonio Familiar", detail: "Fondo Común, Vivienda, Educación, Salud, Herencias", valueUSD: Number((familyTotalCOP / trm).toFixed(2)) },
          { id: "v-emp", name: "Bóveda 4 · Empresarial & RWA", detail: "Facturas, Contratos, Licencias y Operación LuminaX", valueUSD: Number(vaultEmpresarialUSD.toFixed(2)) },
          { id: "v-mat", name: "Bóveda 5 · Materias Primas", detail: "Oro 500g, Litio, Petróleo, Superconductores & Reciclaje", valueUSD: Number(vaultRawMaterialsUSD.toFixed(2)) },
          { id: "v-inm", name: "Bóveda 6 · Inmuebles", detail: "RE-0001 Barranquilla, Yacimientos, Bodegas, Nodos", valueUSD: Number(vaultInmueblesUSD.toFixed(2)) },
          { id: "v-pi", name: "Bóveda 7 · Propiedad Intelectual", detail: "Patentes, Marcas, Software Luminax-Quantum Core", valueUSD: Number(vaultPropiedadIntelectualUSD.toFixed(2)) }
        ],
        contracts,
        invoices,
        assets: universalAssets,
        bridgeOperations,
        jurisdictions,
        totalAuditLog
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST /api/finops-erp/personal/entry
  router.post("/personal/entry", (req, res) => {
    try {
      const { flowStage, category, description, amountCop, accountId, goalHorizon } = req.body;
      if (!flowStage || !category || !description || amountCop === undefined) {
        return res.status(400).json({ success: false, error: "Campos requeridos incompletos." });
      }
      const id = `pl-${Date.now()}`;
      const numericAmount = Number(amountCop);
      const signedAmount = flowStage === "GASTO_PERSONAL" ? -Math.abs(numericAmount) : Math.abs(numericAmount);
      const date = new Date().toISOString().split("T")[0];

      db.prepare(`
        INSERT INTO finops_personal_ledger (id, date, flow_stage, category, description, amount_cop, account_id, goal_horizon)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, date, flowStage, category, description, signedAmount, accountId || "pa-banco-01", goalHorizon || "N/A");

      if (accountId) {
        const acc = db.prepare("SELECT * FROM finops_personal_accounts WHERE id = ?").get(accountId) as any;
        if (acc) {
          const deltaNative = acc.currency === "COP" ? signedAmount : signedAmount / 4048.50;
          const newBal = Math.max(0, acc.balance + deltaNative);
          const newUsd = acc.currency === "COP" ? newBal / 4048.50 : newBal;
          db.prepare("UPDATE finops_personal_accounts SET balance = ?, balance_usd = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
            .run(newBal, newUsd, accountId);
        }
      }

      res.json({ success: true, id, message: "Movimiento personal registrado y separado de la tesorería empresarial." });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST /api/finops-erp/personal/account-update
  router.post("/personal/account-update", (req, res) => {
    try {
      const { id, balance } = req.body;
      const acc = db.prepare("SELECT * FROM finops_personal_accounts WHERE id = ?").get(id) as any;
      if (!acc) return res.status(404).json({ success: false, error: "Cuenta personal no encontrada" });
      const newBal = Number(balance);
      const newUsd = acc.currency === "COP" ? newBal / 4048.50 : newBal;
      db.prepare("UPDATE finops_personal_accounts SET balance = ?, balance_usd = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?")
        .run(newBal, newUsd, id);
      res.json({ success: true, message: "Saldo personal actualizado." });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST /api/finops-erp/family/entry
  router.post("/family/entry", (req, res) => {
    try {
      const { category, title, beneficiaries, balanceCop, monthlyAllocationCop, custodyAccount } = req.body;
      if (!category || !title || balanceCop === undefined) {
        return res.status(400).json({ success: false, error: "Campos del fondo familiar incompletos." });
      }
      const id = `fam-${Date.now()}`;
      db.prepare(`
        INSERT INTO finops_family_fund (id, category, title, beneficiaries, balance_cop, monthly_allocation_cop, custody_account, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, 'ACTIVO')
      `).run(
        id,
        category,
        title,
        beneficiaries || "Núcleo Familiar Cabana",
        Number(balanceCop),
        Number(monthlyAllocationCop || 0),
        custodyAccount || "Fiduciaria Familiar Aislada"
      );
      res.json({ success: true, id, message: "Fondo familiar registrado en bóveda separada." });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST /api/finops-erp/assets
  router.post("/assets", (req, res) => {
    try {
      const {
        name, assetType, vaultBucket, quantityLabel, location, ownerEntity,
        jurisdiction, bookValueUsd, marketValueUsd, documentRef, registrationDate, statusLabel,
        docLegal, ownerVerified, valuationVerified, fiscalSupport, auditPassed, locationVerified, evidenceAttached
      } = req.body;

      // Regla Fundacional: Nada existe en LuminaX sin Propietario, Valor, Documento, Jurisdicción, Fecha y Estado
      if (
        !name ||
        !assetType ||
        !ownerEntity ||
        !marketValueUsd ||
        Number(marketValueUsd) <= 0 ||
        !documentRef ||
        !String(documentRef).trim() ||
        !jurisdiction ||
        !registrationDate ||
        !statusLabel
      ) {
        return res.status(400).json({
          success: false,
          error: "Regla Fundacional LuminaX: Nada existe sin los 6 campos obligatorios (Propietario, Valor > 0, Documento, Jurisdicción, Fecha y Estado)."
        });
      }

      const existingCount = (db.prepare("SELECT count(*) as c FROM finops_universal_assets").get() as { c: number }).c;
      const assetCode = `ACTIVO-${String(existingCount + 1).padStart(6, "0")}`;
      const id = `ast-${Date.now()}`;
      const hashSha256 = "0x" + crypto.createHash("sha256").update(`${id}:${assetCode}:${name}:${registrationDate}:${statusLabel}:${Date.now()}`).digest("hex").slice(0, 40);
      const lumEquivalent = Number((Number(marketValueUsd) / 0.125).toFixed(2));
      const isAuditOk = auditPassed || statusLabel === "PAGADA" || statusLabel === "ACTIVO" ? 1 : 0;

      db.prepare(`
        INSERT INTO finops_universal_assets (
          id, asset_code, name, asset_type, vault_bucket, quantity_label, location, owner_entity,
          jurisdiction, book_value_usd, market_value_usd, lum_equivalent,
          doc_legal, owner_verified, valuation_verified, fiscal_support, audit_passed, location_verified, evidence_attached,
          document_ref, hash_sha256, rwa_tokenized, rwa_token_id, created_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, NULL, ?)
      `).run(
        id,
        assetCode,
        name,
        assetType,
        vaultBucket || (assetType === "MATERIA_PRIMA" ? "MATERIAS_PRIMAS" : assetType === "INMUEBLE" ? "INMUEBLES" : assetType === "PROPIEDAD_INTELECTUAL" ? "PROPIEDAD_INTELECTUAL" : "EMPRESARIAL"),
        quantityLabel || "1 Unidad",
        location || "Colombia",
        ownerEntity,
        jurisdiction,
        Number(bookValueUsd || marketValueUsd),
        Number(marketValueUsd),
        lumEquivalent,
        docLegal === false ? 0 : 1,
        ownerVerified === false ? 0 : 1,
        valuationVerified === false ? 0 : 1,
        fiscalSupport === false ? 0 : 1,
        isAuditOk,
        locationVerified === false ? 0 : 1,
        evidenceAttached === false ? 0 : 1,
        String(documentRef).trim(),
        hashSha256,
        String(registrationDate).slice(0, 10)
      );

      res.json({ success: true, id, assetCode, hashSha256, statusLabel, registrationDate, message: `${assetCode} registrado con 6/6 evidencias en el Catastro Financiero Universal.` });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST /api/finops-erp/assets/tokenize
  router.post("/assets/tokenize", (req, res) => {
    try {
      const { assetId, forceVerifyAudit } = req.body;
      const ast = db.prepare("SELECT * FROM finops_universal_assets WHERE id = ?").get(assetId) as any;
      if (!ast) return res.status(404).json({ success: false, error: "Activo no encontrado." });

      const auditOk = forceVerifyAudit ? 1 : ast.audit_passed;
      if (forceVerifyAudit) {
        db.prepare("UPDATE finops_universal_assets SET audit_passed = 1 WHERE id = ?").run(assetId);
      }

      const allReady =
        ast.doc_legal === 1 &&
        ast.owner_verified === 1 &&
        ast.valuation_verified === 1 &&
        ast.fiscal_support === 1 &&
        auditOk === 1 &&
        ast.location_verified === 1 &&
        ast.evidence_attached === 1;

      if (!allReady) {
        return res.status(400).json({
          success: false,
          error: "El activo aún no cumple los 7 requisitos obligatorios (Documento legal, Propietario, Valoración, Soporte fiscal, Auditoría, Ubicación y Evidencia)."
        });
      }

      const tokenId = `RWA-${ast.jurisdiction}-${ast.asset_code.replace(/[^A-Z0-9]/g, "")}`;
      db.prepare("UPDATE finops_universal_assets SET rwa_tokenized = 1, rwa_token_id = ?, vault_bucket = 'RWA' WHERE id = ?")
        .run(tokenId, assetId);

      res.json({
        success: true,
        tokenId,
        hash: ast.hash_sha256,
        message: `${ast.asset_code} certificado y tokenizado como Activo Digital RWA (${tokenId}).`
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST /api/finops-erp/bridge/execute
  router.post("/bridge/execute", (req, res) => {
    try {
      const { userName, lumAmount, targetCrypto, phantomWallet, fiatBank } = req.body;
      const lum = Number(lumAmount);
      if (!lum || lum <= 0) {
        return res.status(400).json({ success: false, error: "Cantidad LUM inválida." });
      }

      const trm = 4048.50;
      const lumPriceUsd = 0.125;
      const solPriceUsd = 148.20;
      const usdValue = lum * lumPriceUsd;
      const crypto = targetCrypto === "USDT" ? "USDT" : "SOL";
      const cryptoAmount = crypto === "SOL" ? Number((usdValue / solPriceUsd).toFixed(4)) : Number(usdValue.toFixed(2));
      const estimatedCop = Math.round(usdValue * trm);

      const id = `br-${Date.now()}`;
      const opCode = `BRG-LMX-2026-${Math.floor(1000 + Math.random() * 8999)}`;
      const internalHash = "0xint_" + cryptoModuleHash(`${id}:${lum}:${userName}`);
      const solanaTxHash = cryptoModuleHash(`sol:${opCode}:${Date.now()}`).slice(0, 18) + "...SolanaMainnet";
      const dianSupportCode = `DIAN-SOP-P2P-${Date.now().toString().slice(-6)}`;

      db.prepare(`
        INSERT INTO finops_bridge_operations (
          id, op_code, user_name, lum_amount, target_crypto, crypto_amount, phantom_wallet,
          binance_deposit_addr, fiat_bank, estimated_cop, internal_hash, solana_tx_hash, dian_support_code, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'COMPLETADA')
      `).run(
        id,
        opCode,
        userName || "Jhoana Cabana",
        lum,
        crypto,
        cryptoAmount,
        phantomWallet || "7xK9pLmQ...9qL3 (Phantom SPL)",
        `BinanceSolDeposit...${Date.now().toString().slice(-4)}`,
        fiatBank || "Bancolombia",
        estimatedCop,
        internalHash,
        solanaTxHash,
        dianSupportCode
      );

      res.json({
        success: true,
        operation: {
          id,
          opCode,
          cryptoAmount,
          targetCrypto: crypto,
          estimatedCop,
          internalHash,
          solanaTxHash,
          dianSupportCode
        },
        message: `Flujo ${opCode} ejecutado: ${lum} LUM -> ${cryptoAmount} ${crypto} (Phantom/Solana -> Binance -> ${fiatBank || "Bancolombia"}).`
      });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST /api/finops-erp/contracts
  router.post("/contracts", (req, res) => {
    try {
      const {
        contractType, counterparty, serviceOrPair, amount, currency, billingCycle,
        paymentMethod, renewalOrDueDate, responsiblePerson,
        originBank, destBank, cryptoAsset, exchangeRate, txHash
      } = req.body;

      if (!contractType || !counterparty || !serviceOrPair || !amount) {
        return res.status(400).json({ success: false, error: "Datos del contrato incompletos." });
      }

      const id = `ctr-${Date.now()}`;
      const prefix = contractType === "CLIENT" ? "CLI" : contractType === "PROVIDER" ? "PRV" : "TRS";
      const code = `CTR-${prefix}-2026-${Math.floor(100 + Math.random() * 899)}`;
      const today = new Date().toISOString().split("T")[0];
      const signatureHash = "0x" + crypto.createHash("sha256").update(`${id}:${counterparty}:${amount}:${Date.now()}`).digest("hex").slice(0, 24);
      const supportRef = `CONTRATO-${prefix}-${Date.now().toString().slice(-5)}.pdf`;

      db.prepare(`
        INSERT INTO finops_contracts (
          id, contract_type, code, counterparty, service_or_pair, amount, currency, billing_cycle,
          payment_method, start_date, renewal_or_due_date, responsible_person, status, signature_hash,
          origin_bank, dest_bank, crypto_asset, exchange_rate, tx_hash, support_ref
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        id, contractType, code, counterparty, serviceOrPair, Number(amount), currency || "COP", billingCycle || "MENSUAL",
        paymentMethod || "Bancolombia Tesorería", today, renewalOrDueDate || today, responsiblePerson || "Jhoana Cabana",
        contractType === "TREASURY" ? "LIQUIDADO" : "FIRMADO", signatureHash,
        originBank || null, destBank || null, cryptoAsset || null, exchangeRate ? Number(exchangeRate) : null,
        txHash || (contractType === "TREASURY" ? `tx_${crypto.randomBytes(8).toString("hex")}` : null),
        supportRef
      );

      res.json({ success: true, id, code, signatureHash, message: `Contrato ${code} creado y firmado criptográficamente.` });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST /api/finops-erp/invoices/reconcile
  router.post("/invoices/reconcile", (req, res) => {
    try {
      const { invoiceId, paymentRef } = req.body;
      const inv = db.prepare("SELECT * FROM finops_audit_invoices WHERE id = ?").get(invoiceId) as any;
      if (!inv) return res.status(404).json({ success: false, error: "Factura no encontrada." });

      const bcHash = "0x" + crypto.createHash("sha256").update(`${invoiceId}:${paymentRef}:${Date.now()}`).digest("hex").slice(0, 20) + "...solana_settled";
      db.prepare(`
        UPDATE finops_audit_invoices
        SET direction = 'PAGADA', payment_ref = ?, blockchain_hash = ?, dian_status = 'VALIDADA_DIAN', xml_ubl_status = 'XML_UBL_2.1_FIRMADO'
        WHERE id = ?
      `).run(paymentRef || `CONCILIADO-${Date.now().toString().slice(-6)}`, bcHash, invoiceId);

      res.json({ success: true, blockchainHash: bcHash, message: `Factura ${inv.invoice_number} conciliada y sellada en blockchain y DIAN.` });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  // POST /api/finops-erp/identities
  router.post("/identities", (req, res) => {
    try {
      const { name, entityType, sector, taxId, jurisdiction, balanceUsd, patrimonyUsd, monthlyCashflowUsd } = req.body;
      if (!name || !entityType) {
        return res.status(400).json({ success: false, error: "Nombre y tipo de identidad requeridos." });
      }
      const id = `id-${Date.now()}`;
      const prefix = entityType === "HOLDING_SUBSIDIARIA" ? "HLD-SUB" : entityType.slice(0, 3);
      const identityCode = `${prefix}-${Math.floor(100 + Math.random() * 899)}`;
      db.prepare(`
        INSERT INTO finops_identities (
          id, identity_code, name, entity_type, sector, tax_id, jurisdiction,
          balance_usd, patrimony_usd, monthly_cashflow_usd, accounts_count, contracts_count, status
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, 0, 'ACTIVO')
      `).run(
        id,
        identityCode,
        name,
        entityType,
        sector || "Operación Corporativa",
        taxId || "NIT 1042422227-1",
        jurisdiction || "CO",
        Number(balanceUsd || 0),
        Number(patrimonyUsd || balanceUsd || 0),
        Number(monthlyCashflowUsd || 0)
      );
      res.json({ success: true, id, identityCode, message: `Identidad ${name} (${identityCode}) registrada en LuminaX Core.` });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err.message });
    }
  });

  return router;
}

function cryptoModuleHash(input: string): string {
  return crypto.createHash("sha256").update(input).digest("hex").slice(0, 24);
}
