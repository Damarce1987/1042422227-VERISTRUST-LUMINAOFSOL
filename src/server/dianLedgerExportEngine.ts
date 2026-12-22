import Database from 'better-sqlite3';
import crypto from 'crypto';
import {
  SOVEREIGN_DIAN_SOFTWARE_ID,
  SOVEREIGN_MATRICULA,
} from './complianceSyncEngine';

export type DianExportScope = 'verified' | 'all';
export type DianExportFormat = 'xml' | 'json';

export interface DianExportOptions {
  scope?: DianExportScope;
  from?: string;
  to?: string;
  actorEmail?: string;
  recordAudit?: boolean;
}

export interface ExportInvoiceRow {
  id: string;
  provider: string;
  invoiceNumber: string;
  nitEmisor: string | null;
  amount: number;
  currency: string;
  ivaAmount: number;
  retefuenteAmount: number;
  reteicaAmount: number;
  dueDate: string;
  status: string;
  dianValidationStatus: string;
  cufe: string | null;
  email: string;
  description: string | null;
  matchedInventorySku: string | null;
  paymentChannel: string | null;
  paymentReceipt: string | null;
  paidAt: string | null;
  ledgerHash: string | null;
}

export interface ExportTaxRow {
  id: string;
  taxCode: string;
  name: string;
  entity: string;
  period: string;
  dueDate: string;
  baseTaxable: number;
  taxRate: number;
  amountDue: number;
  currency: string;
  status: string;
  priority: string;
  penaltiesRisk: number;
  description: string | null;
  paymentChannel: string | null;
  paymentReceipt: string | null;
  paidAt: string | null;
  ledgerHash: string | null;
}

export interface ExportAccountingRow {
  id: number;
  type: string;
  concept: string;
  amount: number;
  currency: string;
  approvedBy: string | null;
  status: string;
  referenceInvoice: string | null;
  category: string | null;
  timestamp: string;
}

export interface ExportTestSetRow {
  id: string;
  docType: string;
  documentNumber: string;
  issueDate: string;
  issueTimeCo: string;
  buyerNit: string;
  buyerName: string;
  lineExtensionAmount: number;
  ivaRate: number;
  ivaAmount: number;
  payableAmount: number;
  cufeOrCude: string | null;
  softwareSecurityCode: string | null;
  status: string;
  preflightPassed: boolean;
  dianZipKey: string | null;
  dianStatusCode: string | null;
}

export interface DianLedgerExportPayload {
  schemaVersion: string;
  standard: string;
  exportedAt: string;
  exporter: {
    razonSocial: string;
    nit: string;
    dv: string;
    matriculaMercantil: string;
    modoOperacion: string;
    softwareId: string;
    email: string;
    ambiente: string;
  };
  filters: {
    scope: DianExportScope;
    from: string | null;
    to: string | null;
  };
  summary: {
    totalEntries: number;
    invoicesCount: number;
    taxObligationsCount: number;
    accountingEntriesCount: number;
    testSetDocumentsCount: number;
    totalsByCurrency: Record<
      string,
      {
        invoicesTotal: number;
        ivaTotal: number;
        retefuenteTotal: number;
        reteicaTotal: number;
        taxesTotal: number;
        accountingIncome: number;
        accountingExpense: number;
      }
    >;
  };
  integrity: {
    algorithm: 'SHA-256';
    payloadSha256: string;
    ledgerChainLatestHash: string | null;
    signatureStatus: string;
  };
  invoices: ExportInvoiceRow[];
  taxObligations: ExportTaxRow[];
  accountingEntries: ExportAccountingRow[];
  dianTestSetDocuments: ExportTestSetRow[];
}

const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;

function tableExists(db: Database.Database, tableName: string): boolean {
  const row = db
    .prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?")
    .get(tableName) as { name?: string } | undefined;
  return Boolean(row?.name);
}

function getTableColumns(db: Database.Database, tableName: string): Set<string> {
  if (!tableExists(db, tableName)) return new Set();
  const cols = db.prepare(`PRAGMA table_info(${tableName})`).all() as Array<{ name: string }>;
  return new Set(cols.map((c) => c.name));
}

function escapeXml(value: unknown): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function fmtMoney(n: number | null | undefined): string {
  return Number(n || 0).toFixed(2);
}

function normalizeDateFilter(raw: string | undefined, label: string): string | null {
  if (!raw || !raw.trim()) return null;
  const val = raw.trim();
  if (!DATE_REGEX.test(val)) {
    throw Object.assign(new Error(`Fecha "${label}" inválida: usa formato YYYY-MM-DD.`), {
      statusCode: 400,
    });
  }
  return val;
}

function extractDatePrefix(raw: string | null | undefined): string {
  if (!raw) return '';
  return String(raw).trim().slice(0, 10);
}

function isWithinDateRange(
  dateStr: string | null | undefined,
  from: string | null,
  to: string | null
): boolean {
  if (!from && !to) return true;
  const d = extractDatePrefix(dateStr);
  if (!DATE_REGEX.test(d)) return false;
  if (from && d < from) return false;
  if (to && d > to) return false;
  return true;
}

function computeLedgerHash(
  id: number,
  timestamp: string,
  type: string,
  data: string,
  prevHash: string | null
): string {
  return crypto
    .createHash('sha256')
    .update(`${id}${timestamp}${type}${data}${prevHash}`)
    .digest('hex');
}

function appendAuditLedgerEntry(
  db: Database.Database,
  type: string,
  payload: Record<string, unknown>
): string | null {
  if (!tableExists(db, 'ledger')) return null;
  const dataStr = JSON.stringify(payload);
  const last = db
    .prepare('SELECT hash FROM ledger ORDER BY id DESC LIMIT 1')
    .get() as { hash: string } | undefined;
  const prevHash = last ? last.hash : '0';
  const info = db
    .prepare('INSERT INTO ledger (type, data, prev_hash, hash) VALUES (?, ?, ?, ?)')
    .run(type, dataStr, prevHash, 'TEMP');
  const newId = Number(info.lastInsertRowid);
  const row = db.prepare('SELECT timestamp FROM ledger WHERE id = ?').get(newId) as {
    timestamp: string;
  };
  const hash = computeLedgerHash(newId, row.timestamp, type, dataStr, prevHash);
  db.prepare('UPDATE ledger SET hash = ? WHERE id = ?').run(hash, newId);
  return hash;
}

export function buildDianLedgerExportPayload(
  db: Database.Database,
  options: DianExportOptions = {}
): DianLedgerExportPayload {
  const scope: DianExportScope = options.scope === 'all' ? 'all' : 'verified';
  const from = normalizeDateFilter(options.from, 'from');
  const to = normalizeDateFilter(options.to, 'to');
  if (from && to && from > to) {
    throw Object.assign(new Error('El rango de fechas es inválido: "from" no puede ser mayor que "to".'), {
      statusCode: 400,
    });
  }

  // Pull DIAN config dynamically if available
  let softwareId = SOVEREIGN_DIAN_SOFTWARE_ID;
  let razonSocial = 'CABANA HERRERA JHOANA PAOLA';
  let nit = '1042422227';
  let dv = '1';
  let ambiente = '2';
  if (tableExists(db, 'dian_habilitacion_config')) {
    const cfg = db
      .prepare("SELECT razon_social, nit, dv, software_id, ambiente FROM dian_habilitacion_config WHERE id = 'default'")
      .get() as any;
    if (cfg) {
      razonSocial = cfg.razon_social || razonSocial;
      nit = cfg.nit || nit;
      dv = cfg.dv || dv;
      softwareId = cfg.software_id || softwareId;
      ambiente = cfg.ambiente || ambiente;
    }
  }

  // 1. Provider Invoices
  const invCols = getTableColumns(db, 'provider_invoices');
  let invoices: ExportInvoiceRow[] = [];
  if (invCols.size > 0) {
    const rawInvoices = db.prepare('SELECT * FROM provider_invoices ORDER BY due_date DESC, id ASC').all() as any[];
    invoices = rawInvoices
      .filter((r) => {
        if (scope === 'verified') {
          const hasCufe = Boolean(r.cufe && String(r.cufe).trim().length > 0);
          const isPaid = r.status === 'PAID';
          const isValidated = r.dian_validation_status === 'VALIDADA_DIAN';
          if (!(isPaid || (isValidated && hasCufe))) return false;
        }
        const dateCandidate = r.paid_at || r.due_date;
        return isWithinDateRange(dateCandidate, from, to);
      })
      .map((r) => ({
        id: String(r.id),
        provider: String(r.provider || ''),
        invoiceNumber: String(r.invoice_number || ''),
        nitEmisor: r.nit_emisor ? String(r.nit_emisor) : null,
        amount: Number(r.amount || 0),
        currency: String(r.currency || 'COP'),
        ivaAmount: Number(r.iva_amount || 0),
        retefuenteAmount: Number(r.retefuente_amount || 0),
        reteicaAmount: Number(r.reteica_amount || 0),
        dueDate: String(r.due_date || ''),
        status: String(r.status || ''),
        dianValidationStatus: String(r.dian_validation_status || ''),
        cufe: r.cufe ? String(r.cufe) : null,
        email: String(r.email || ''),
        description: r.description ? String(r.description) : null,
        matchedInventorySku: r.matched_inventory_sku ? String(r.matched_inventory_sku) : null,
        paymentChannel: r.payment_channel ? String(r.payment_channel) : null,
        paymentReceipt: r.payment_receipt ? String(r.payment_receipt) : null,
        paidAt: r.paid_at ? String(r.paid_at) : null,
        ledgerHash: r.ledger_hash ? String(r.ledger_hash) : null,
      }));
  }

  // 2. Tax Obligations
  const taxCols = getTableColumns(db, 'tax_obligations');
  let taxObligations: ExportTaxRow[] = [];
  if (taxCols.size > 0) {
    const rawTaxes = db.prepare('SELECT * FROM tax_obligations ORDER BY due_date DESC, id ASC').all() as any[];
    taxObligations = rawTaxes
      .filter((r) => {
        if (scope === 'verified') {
          const st = String(r.status || '').toUpperCase();
          if (!['PAGADO', 'PAID', 'VERIFICADO', 'APROBADO'].includes(st)) return false;
        }
        const dateCandidate = r.paid_at || r.due_date;
        return isWithinDateRange(dateCandidate, from, to);
      })
      .map((r) => ({
        id: String(r.id),
        taxCode: String(r.tax_code || ''),
        name: String(r.name || ''),
        entity: String(r.entity || ''),
        period: String(r.period || ''),
        dueDate: String(r.due_date || ''),
        baseTaxable: Number(r.base_taxable || 0),
        taxRate: Number(r.tax_rate || 0),
        amountDue: Number(r.amount_due || 0),
        currency: String(r.currency || 'COP'),
        status: String(r.status || ''),
        priority: String(r.priority || ''),
        penaltiesRisk: Number(r.penalties_risk || 0),
        description: r.description ? String(r.description) : null,
        paymentChannel: r.payment_channel ? String(r.payment_channel) : null,
        paymentReceipt: r.payment_receipt ? String(r.payment_receipt) : null,
        paidAt: r.paid_at ? String(r.paid_at) : null,
        ledgerHash: r.ledger_hash ? String(r.ledger_hash) : null,
      }));
  }

  // 3. Verified Accounting Entries
  const accCols = getTableColumns(db, 'accounting_entries');
  let accountingEntries: ExportAccountingRow[] = [];
  if (accCols.size > 0) {
    const rawAcc = db.prepare('SELECT * FROM accounting_entries ORDER BY timestamp DESC, id DESC').all() as any[];
    accountingEntries = rawAcc
      .filter((r) => {
        if (scope === 'verified') {
          const st = String(r.status || '').toUpperCase();
          if (!['APPROVED', 'SETTLED', 'VERIFIED'].includes(st)) return false;
        }
        return isWithinDateRange(r.timestamp, from, to);
      })
      .map((r) => ({
        id: Number(r.id),
        type: String(r.type || ''),
        concept: String(r.concept || ''),
        amount: Number(r.amount || 0),
        currency: String(r.currency || 'USD'),
        approvedBy: r.approved_by ? String(r.approved_by) : null,
        status: String(r.status || ''),
        referenceInvoice: r.reference_invoice ? String(r.reference_invoice) : null,
        category: r.category ? String(r.category) : null,
        timestamp: String(r.timestamp || ''),
      }));
  }

  // 4. DIAN Test Set Documents (pre-validated or accepted)
  let dianTestSetDocuments: ExportTestSetRow[] = [];
  if (tableExists(db, 'dian_test_set_documents')) {
    const rawTs = db
      .prepare('SELECT * FROM dian_test_set_documents ORDER BY seq_number ASC')
      .all() as any[];
    dianTestSetDocuments = rawTs
      .filter((r) => {
        if (scope === 'verified') {
          if (!(Number(r.preflight_passed) === 1 || r.status === 'ACEPTADO_DIAN')) return false;
        }
        return isWithinDateRange(r.issue_date, from, to);
      })
      .map((r) => ({
        id: String(r.id),
        docType: String(r.doc_type || 'FV'),
        documentNumber: String(r.document_number || ''),
        issueDate: String(r.issue_date || ''),
        issueTimeCo: String(r.issue_time_co || ''),
        buyerNit: String(r.buyer_nit || ''),
        buyerName: String(r.buyer_name || ''),
        lineExtensionAmount: Number(r.line_extension_amount || 0),
        ivaRate: Number(r.iva_rate || 0),
        ivaAmount: Number(r.iva_amount || 0),
        payableAmount: Number(r.payable_amount || 0),
        cufeOrCude: r.cufe_or_cude ? String(r.cufe_or_cude) : null,
        softwareSecurityCode: r.software_security_code ? String(r.software_security_code) : null,
        status: String(r.status || ''),
        preflightPassed: Number(r.preflight_passed) === 1,
        dianZipKey: r.dian_zip_key ? String(r.dian_zip_key) : null,
        dianStatusCode: r.dian_status_code ? String(r.dian_status_code) : null,
      }));
  }

  // Totals grouped by currency
  const totalsByCurrency: DianLedgerExportPayload['summary']['totalsByCurrency'] = {};
  const ensureCurrency = (curr: string) => {
    const key = curr.toUpperCase() || 'COP';
    if (!totalsByCurrency[key]) {
      totalsByCurrency[key] = {
        invoicesTotal: 0,
        ivaTotal: 0,
        retefuenteTotal: 0,
        reteicaTotal: 0,
        taxesTotal: 0,
        accountingIncome: 0,
        accountingExpense: 0,
      };
    }
    return totalsByCurrency[key];
  };

  for (const inv of invoices) {
    const bucket = ensureCurrency(inv.currency);
    bucket.invoicesTotal = Number((bucket.invoicesTotal + inv.amount).toFixed(2));
    bucket.ivaTotal = Number((bucket.ivaTotal + inv.ivaAmount).toFixed(2));
    bucket.retefuenteTotal = Number((bucket.retefuenteTotal + inv.retefuenteAmount).toFixed(2));
    bucket.reteicaTotal = Number((bucket.reteicaTotal + inv.reteicaAmount).toFixed(2));
  }
  for (const tax of taxObligations) {
    const bucket = ensureCurrency(tax.currency);
    bucket.taxesTotal = Number((bucket.taxesTotal + tax.amountDue).toFixed(2));
  }
  for (const acc of accountingEntries) {
    const bucket = ensureCurrency(acc.currency);
    if (acc.type.toUpperCase() === 'INGRESO') {
      bucket.accountingIncome = Number((bucket.accountingIncome + acc.amount).toFixed(2));
    } else {
      bucket.accountingExpense = Number((bucket.accountingExpense + acc.amount).toFixed(2));
    }
  }

  const canonical = JSON.stringify({
    invoices,
    taxObligations,
    accountingEntries,
    dianTestSetDocuments,
  });
  const payloadSha256 = crypto.createHash('sha256').update(canonical).digest('hex');

  const latestLedgerRow = tableExists(db, 'ledger')
    ? (db.prepare('SELECT hash FROM ledger ORDER BY id DESC LIMIT 1').get() as { hash?: string } | undefined)
    : undefined;

  const totalEntries =
    invoices.length +
    taxObligations.length +
    accountingEntries.length +
    dianTestSetDocuments.length;

  return {
    schemaVersion: '1.0.0',
    standard: 'DIAN UBL 2.1 · Anexo Técnico 1.9',
    exportedAt: new Date().toISOString(),
    exporter: {
      razonSocial,
      nit,
      dv,
      matriculaMercantil: SOVEREIGN_MATRICULA,
      modoOperacion: 'Software Propio',
      softwareId,
      email: 'jhoanacabana16@gmail.com',
      ambiente,
    },
    filters: {
      scope,
      from,
      to,
    },
    summary: {
      totalEntries,
      invoicesCount: invoices.length,
      taxObligationsCount: taxObligations.length,
      accountingEntriesCount: accountingEntries.length,
      testSetDocumentsCount: dianTestSetDocuments.length,
      totalsByCurrency,
    },
    integrity: {
      algorithm: 'SHA-256',
      payloadSha256,
      ledgerChainLatestHash: latestLedgerRow?.hash || null,
      signatureStatus: 'PENDIENTE_FIRMA_XADES_EPES_EXTERNA',
    },
    invoices,
    taxObligations,
    accountingEntries,
    dianTestSetDocuments,
  };
}

export function renderDianLedgerXml(payload: DianLedgerExportPayload): string {
  const { exporter, filters, summary, integrity } = payload;

  const invoiceNodes = payload.invoices
    .map((inv) => {
      const subtotal = Math.max(0, inv.amount - inv.ivaAmount);
      const issueDate = extractDatePrefix(inv.paidAt || inv.dueDate) || payload.exportedAt.slice(0, 10);
      const supplierNit = (inv.nitEmisor || '').replace(/[^0-9-]/g, '') || 'NO_REGISTRADO';
      const withholdingXml =
        inv.retefuenteAmount > 0 || inv.reteicaAmount > 0
          ? `      <cac:WithholdingTaxTotal>
        <cbc:TaxAmount currencyID="${escapeXml(inv.currency)}">${fmtMoney(inv.retefuenteAmount + inv.reteicaAmount)}</cbc:TaxAmount>
        <cac:TaxSubtotal>
          <cbc:TaxAmount currencyID="${escapeXml(inv.currency)}">${fmtMoney(inv.retefuenteAmount)}</cbc:TaxAmount>
          <cac:TaxCategory><cac:TaxScheme><cbc:ID>06</cbc:ID><cbc:Name>ReteFuente</cbc:Name></cac:TaxScheme></cac:TaxCategory>
        </cac:TaxSubtotal>
        <cac:TaxSubtotal>
          <cbc:TaxAmount currencyID="${escapeXml(inv.currency)}">${fmtMoney(inv.reteicaAmount)}</cbc:TaxAmount>
          <cac:TaxCategory><cac:TaxScheme><cbc:ID>07</cbc:ID><cbc:Name>ReteICA</cbc:Name></cac:TaxScheme></cac:TaxCategory>
        </cac:TaxSubtotal>
      </cac:WithholdingTaxTotal>\n`
          : '';

      return `    <cac:Attachment>
      <cac:ExternalReference>
        <cbc:MimeCode>text/xml</cbc:MimeCode>
        <cbc:EncodingCode>UTF-8</cbc:EncodingCode>
        <cbc:Description>Invoice ${escapeXml(inv.invoiceNumber)}</cbc:Description>
      </cac:ExternalReference>
      <Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2">
        <cbc:UBLVersionID>UBL 2.1</cbc:UBLVersionID>
        <cbc:CustomizationID>10</cbc:CustomizationID>
        <cbc:ProfileExecutionID>${escapeXml(exporter.ambiente)}</cbc:ProfileExecutionID>
        <cbc:ID>${escapeXml(inv.invoiceNumber)}</cbc:ID>
        <cbc:UUID schemeID="${escapeXml(exporter.ambiente)}" schemeName="CUFE-SHA384">${escapeXml(inv.cufe || 'SIN_CUFE_REGISTRADO')}</cbc:UUID>
        <cbc:IssueDate>${escapeXml(issueDate)}</cbc:IssueDate>
        <cbc:DueDate>${escapeXml(inv.dueDate)}</cbc:DueDate>
        <cbc:InvoiceTypeCode>01</cbc:InvoiceTypeCode>
        <cbc:DocumentCurrencyCode>${escapeXml(inv.currency)}</cbc:DocumentCurrencyCode>
        <cbc:Note>${escapeXml(inv.description || inv.provider)} | Status=${escapeXml(inv.status)} | DIAN=${escapeXml(inv.dianValidationStatus)}${inv.paymentReceipt ? ` | Receipt=${escapeXml(inv.paymentReceipt)}` : ''}</cbc:Note>
        <cac:AccountingSupplierParty>
          <cac:Party>
            <cac:PartyTaxScheme>
              <cbc:RegistrationName>${escapeXml(inv.provider)}</cbc:RegistrationName>
              <cbc:CompanyID schemeAgencyID="195" schemeName="31">${escapeXml(supplierNit)}</cbc:CompanyID>
              <cac:TaxScheme><cbc:ID>01</cbc:ID><cbc:Name>IVA</cbc:Name></cac:TaxScheme>
            </cac:PartyTaxScheme>
            <cac:Contact><cbc:ElectronicMail>${escapeXml(inv.email)}</cbc:ElectronicMail></cac:Contact>
          </cac:Party>
        </cac:AccountingSupplierParty>
        <cac:AccountingCustomerParty>
          <cac:Party>
            <cac:PartyTaxScheme>
              <cbc:RegistrationName>${escapeXml(exporter.razonSocial)}</cbc:RegistrationName>
              <cbc:CompanyID schemeAgencyID="195" schemeID="${escapeXml(exporter.dv)}" schemeName="31">${escapeXml(exporter.nit)}</cbc:CompanyID>
              <cac:TaxScheme><cbc:ID>01</cbc:ID><cbc:Name>IVA</cbc:Name></cac:TaxScheme>
            </cac:PartyTaxScheme>
          </cac:Party>
        </cac:AccountingCustomerParty>
        <cac:TaxTotal>
          <cbc:TaxAmount currencyID="${escapeXml(inv.currency)}">${fmtMoney(inv.ivaAmount)}</cbc:TaxAmount>
          <cac:TaxSubtotal>
            <cbc:TaxableAmount currencyID="${escapeXml(inv.currency)}">${fmtMoney(subtotal)}</cbc:TaxableAmount>
            <cbc:TaxAmount currencyID="${escapeXml(inv.currency)}">${fmtMoney(inv.ivaAmount)}</cbc:TaxAmount>
            <cac:TaxCategory><cac:TaxScheme><cbc:ID>01</cbc:ID><cbc:Name>IVA</cbc:Name></cac:TaxScheme></cac:TaxCategory>
          </cac:TaxSubtotal>
        </cac:TaxTotal>
${withholdingXml}        <cac:LegalMonetaryTotal>
          <cbc:LineExtensionAmount currencyID="${escapeXml(inv.currency)}">${fmtMoney(subtotal)}</cbc:LineExtensionAmount>
          <cbc:TaxExclusiveAmount currencyID="${escapeXml(inv.currency)}">${fmtMoney(subtotal)}</cbc:TaxExclusiveAmount>
          <cbc:TaxInclusiveAmount currencyID="${escapeXml(inv.currency)}">${fmtMoney(inv.amount)}</cbc:TaxInclusiveAmount>
          <cbc:PayableAmount currencyID="${escapeXml(inv.currency)}">${fmtMoney(inv.amount)}</cbc:PayableAmount>
        </cac:LegalMonetaryTotal>
      </Invoice>
    </cac:Attachment>`;
    })
    .join('\n');

  const taxNodes = payload.taxObligations
    .map(
      (tax) => `    <dian:TaxObligationRecord id="${escapeXml(tax.id)}">
      <dian:TaxCode>${escapeXml(tax.taxCode)}</dian:TaxCode>
      <dian:Name>${escapeXml(tax.name)}</dian:Name>
      <dian:Entity>${escapeXml(tax.entity)}</dian:Entity>
      <dian:Period>${escapeXml(tax.period)}</dian:Period>
      <dian:DueDate>${escapeXml(tax.dueDate)}</dian:DueDate>
      <dian:BaseTaxable currencyID="${escapeXml(tax.currency)}">${fmtMoney(tax.baseTaxable)}</dian:BaseTaxable>
      <dian:TaxRate>${fmtMoney(tax.taxRate)}</dian:TaxRate>
      <dian:AmountDue currencyID="${escapeXml(tax.currency)}">${fmtMoney(tax.amountDue)}</dian:AmountDue>
      <dian:Status>${escapeXml(tax.status)}</dian:Status>
      <dian:PaymentReceipt>${escapeXml(tax.paymentReceipt || '')}</dian:PaymentReceipt>
      <dian:LedgerHash>${escapeXml(tax.ledgerHash || '')}</dian:LedgerHash>
    </dian:TaxObligationRecord>`
    )
    .join('\n');

  const accNodes = payload.accountingEntries
    .map(
      (acc) => `    <dian:AccountingEntryRecord id="${acc.id}">
      <dian:Type>${escapeXml(acc.type)}</dian:Type>
      <dian:Concept>${escapeXml(acc.concept)}</dian:Concept>
      <dian:Category>${escapeXml(acc.category || 'General')}</dian:Category>
      <dian:Amount currencyID="${escapeXml(acc.currency)}">${fmtMoney(acc.amount)}</dian:Amount>
      <dian:Status>${escapeXml(acc.status)}</dian:Status>
      <dian:ApprovedBy>${escapeXml(acc.approvedBy || '')}</dian:ApprovedBy>
      <dian:ReferenceInvoice>${escapeXml(acc.referenceInvoice || '')}</dian:ReferenceInvoice>
      <dian:Timestamp>${escapeXml(acc.timestamp)}</dian:Timestamp>
    </dian:AccountingEntryRecord>`
    )
    .join('\n');

  const testSetNodes = payload.dianTestSetDocuments
    .map(
      (doc) => `    <dian:TestSetDocument id="${escapeXml(doc.id)}" type="${escapeXml(doc.docType)}">
      <cbc:ID>${escapeXml(doc.documentNumber)}</cbc:ID>
      <cbc:UUID schemeName="${doc.docType === 'FV' ? 'CUFE-SHA384' : 'CUDE-SHA384'}">${escapeXml(doc.cufeOrCude || '')}</cbc:UUID>
      <cbc:IssueDate>${escapeXml(doc.issueDate)}</cbc:IssueDate>
      <cbc:IssueTime>${escapeXml(doc.issueTimeCo)}</cbc:IssueTime>
      <cbc:PayableAmount currencyID="COP">${fmtMoney(doc.payableAmount)}</cbc:PayableAmount>
      <dian:SoftwareSecurityCode>${escapeXml(doc.softwareSecurityCode || '')}</dian:SoftwareSecurityCode>
      <dian:Status>${escapeXml(doc.status)}</dian:Status>
      <dian:ZipKey>${escapeXml(doc.dianZipKey || '')}</dian:ZipKey>
    </dian:TestSetDocument>`
    )
    .join('\n');

  const currencySummaryNodes = Object.entries(summary.totalsByCurrency)
    .map(
      ([curr, t]) => `      <dian:CurrencyTotal currencyID="${escapeXml(curr)}">
        <dian:InvoicesTotal>${fmtMoney(t.invoicesTotal)}</dian:InvoicesTotal>
        <dian:IvaTotal>${fmtMoney(t.ivaTotal)}</dian:IvaTotal>
        <dian:ReteFuenteTotal>${fmtMoney(t.retefuenteTotal)}</dian:ReteFuenteTotal>
        <dian:ReteIcaTotal>${fmtMoney(t.reteicaTotal)}</dian:ReteIcaTotal>
        <dian:TaxesTotal>${fmtMoney(t.taxesTotal)}</dian:TaxesTotal>
        <dian:AccountingIncome>${fmtMoney(t.accountingIncome)}</dian:AccountingIncome>
        <dian:AccountingExpense>${fmtMoney(t.accountingExpense)}</dian:AccountingExpense>
      </dian:CurrencyTotal>`
    )
    .join('\n');

  return `<?xml version="1.0" encoding="UTF-8"?>
<AttachedDocument xmlns="urn:oasis:names:specification:ubl:schema:xsd:AttachedDocument-2"
  xmlns:cac="urn:oasis:names:specification:ubl:schema:xsd:CommonAggregateComponents-2"
  xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2"
  xmlns:ext="urn:oasis:names:specification:ubl:schema:xsd:CommonExtensionComponents-2"
  xmlns:sts="dian:gov:co:facturaelectronica:Structures-2-1"
  xmlns:dian="urn:lumina:dian:ledger-export:2-1">
  <ext:UBLExtensions>
    <ext:UBLExtension>
      <ext:ExtensionContent>
        <sts:DianExtensions>
          <sts:SoftwareProvider>
            <sts:ProviderID schemeAgencyID="195" schemeID="${escapeXml(exporter.dv)}" schemeName="31">${escapeXml(exporter.nit)}</sts:ProviderID>
            <sts:SoftwareID schemeAgencyID="195">${escapeXml(exporter.softwareId)}</sts:SoftwareID>
          </sts:SoftwareProvider>
        </sts:DianExtensions>
      </ext:ExtensionContent>
    </ext:UBLExtension>
    <ext:UBLExtension>
      <ext:ExtensionContent><!-- PENDIENTE: Firma digital XAdES-EPES (.p12/.pfx) para radicación externa en DIAN --></ext:ExtensionContent>
    </ext:UBLExtension>
  </ext:UBLExtensions>
  <cbc:UBLVersionID>UBL 2.1</cbc:UBLVersionID>
  <cbc:CustomizationID>10</cbc:CustomizationID>
  <cbc:ProfileID>${escapeXml(payload.standard)}</cbc:ProfileID>
  <cbc:ProfileExecutionID>${escapeXml(exporter.ambiente)}</cbc:ProfileExecutionID>
  <cbc:ID>DIAN-LEDGER-${escapeXml(payload.exportedAt.slice(0, 10))}-${escapeXml(integrity.payloadSha256.slice(0, 8))}</cbc:ID>
  <cbc:IssueDate>${escapeXml(payload.exportedAt.slice(0, 10))}</cbc:IssueDate>
  <cbc:DocumentType>AttachedDocument</cbc:DocumentType>
  <cac:SenderParty>
    <cac:PartyTaxScheme>
      <cbc:RegistrationName>${escapeXml(exporter.razonSocial)}</cbc:RegistrationName>
      <cbc:CompanyID schemeAgencyID="195" schemeID="${escapeXml(exporter.dv)}" schemeName="31">${escapeXml(exporter.nit)}</cbc:CompanyID>
      <cac:TaxScheme><cbc:ID>01</cbc:ID><cbc:Name>IVA</cbc:Name></cac:TaxScheme>
    </cac:PartyTaxScheme>
  </cac:SenderParty>
  <dian:ExportMetadata>
    <dian:ExportedAt>${escapeXml(payload.exportedAt)}</dian:ExportedAt>
    <dian:Scope>${escapeXml(filters.scope)}</dian:Scope>
    <dian:DateFrom>${escapeXml(filters.from || '')}</dian:DateFrom>
    <dian:DateTo>${escapeXml(filters.to || '')}</dian:DateTo>
    <dian:TotalEntries>${summary.totalEntries}</dian:TotalEntries>
    <dian:PayloadSha256>${escapeXml(integrity.payloadSha256)}</dian:PayloadSha256>
    <dian:LedgerChainLatestHash>${escapeXml(integrity.ledgerChainLatestHash || '')}</dian:LedgerChainLatestHash>
    <dian:SignatureStatus>${escapeXml(integrity.signatureStatus)}</dian:SignatureStatus>
    <dian:TotalsByCurrency>
${currencySummaryNodes}
    </dian:TotalsByCurrency>
  </dian:ExportMetadata>
  <dian:VerifiedInvoices count="${summary.invoicesCount}">
${invoiceNodes}
  </dian:VerifiedInvoices>
  <dian:TaxObligations count="${summary.taxObligationsCount}">
${taxNodes}
  </dian:TaxObligations>
  <dian:AccountingEntries count="${summary.accountingEntriesCount}">
${accNodes}
  </dian:AccountingEntries>
  <dian:TestSetDocuments count="${summary.testSetDocumentsCount}">
${testSetNodes}
  </dian:TestSetDocuments>
</AttachedDocument>
`;
}

export function generateDianLedgerExport(
  db: Database.Database,
  format: DianExportFormat,
  options: DianExportOptions = {}
) {
  const payload = buildDianLedgerExportPayload(db, options);
  const safeDate = payload.exportedAt.slice(0, 10);
  const safeScope = payload.filters.scope;
  const filename = `DIAN_Ledger_${payload.exporter.nit}_${safeScope}_${safeDate}.${format}`;

  const content =
    format === 'xml' ? renderDianLedgerXml(payload) : JSON.stringify(payload, null, 2);
  const contentType =
    format === 'xml' ? 'application/xml; charset=utf-8' : 'application/json; charset=utf-8';

  let ledgerHash: string | null = null;
  if (options.recordAudit !== false) {
    ledgerHash = appendAuditLedgerEntry(db, 'DIAN_LEDGER_EXPORT', {
      format,
      scope: safeScope,
      from: payload.filters.from,
      to: payload.filters.to,
      totalEntries: payload.summary.totalEntries,
      payloadSha256: payload.integrity.payloadSha256,
      exportedBy: options.actorEmail || 'jhoanacabana16@gmail.com',
      exportedAt: payload.exportedAt,
    });
  }

  return {
    filename,
    contentType,
    content,
    payload,
    ledgerHash,
  };
}
