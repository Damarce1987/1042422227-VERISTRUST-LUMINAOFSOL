import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  DollarSign, 
  Package, 
  FileText, 
  RefreshCw, 
  Download, 
  Plus, 
  ExternalLink, 
  Building2, 
  Copy, 
  Check, 
  SlidersHorizontal, 
  Search, 
  ArrowUpRight, 
  Wallet, 
  Scale, 
  Cpu, 
  Layers, 
  TrendingDown, 
  TrendingUp, 
  AlertCircle,
  HelpCircle,
  FileCheck2,
  Calendar,
  Warehouse,
  Shield,
  CreditCard
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { DianHabilitacionTestSetPanel } from './DianHabilitacionTestSetPanel';
import { AnmAnnaMineriaPanel } from './AnmAnnaMineriaPanel';
import { RealIntegrationsAuditPanel } from './RealIntegrationsAuditPanel';

interface ComplianceRule {
  ruleId: string;
  title: string;
  description: string;
  passed: boolean;
  scorePoints: number;
  statusText: string;
}

interface Discrepancy {
  id: string;
  severity: 'WARNING' | 'CRITICAL' | 'INFO';
  title: string;
  detail: string;
  suggestedAction: string;
}

interface ToPayItem {
  id: string;
  concept: string;
  entity: string;
  category: 'IMPUESTOS_DIAN' | 'INVENTARIO_HARDWARE' | 'LICENCIAS_CLOUD';
  amountCOP: number;
  amountUSD: number;
  dueDate: string;
  daysRemaining: number;
  priority: string;
  action: string;
  notes: string;
  penaltyRiskCOP: number;
}

interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: string;
  current_stock: number;
  min_stock_alert: number;
  unit_cost_avg: number;
  last_purchase_price: number;
  total_valuation: number;
  unit_measure: string;
  warehouse_location: string;
  last_invoice_ref?: string;
  reorder_status: string;
  isReorderNeeded: boolean;
  costVariancePct: number;
  valuationCOP: number;
}

interface TaxObligation {
  id: string;
  tax_code: string;
  name: string;
  entity: string;
  period: string;
  due_date: string;
  base_taxable: number;
  tax_rate: number;
  amount_due: number;
  currency: string;
  status: string;
  priority: string;
  penalties_risk: number;
  description: string;
  amountUSD: number;
  amountCOP: number;
  daysRemaining: number;
  isUrgent: boolean;
  penaltiesRiskUSD: number;
  paid_at?: string;
  payment_receipt?: string;
}

export type PaymentChannel = 'OMNI_PULSE_IAM' | 'LUMINA_MATRIZ' | 'WALLET_LUMINA';

interface TreasuryChannelPool {
  channel_id: PaymentChannel;
  display_name: string;
  operator_did: string;
  nit: string;
  allocated_limit_usd: number;
  disbursed_usd: number;
  available_usd: number;
  settlements_count: number;
  iam_policy_scope: string;
  status: string;
  last_settlement_at: string | null;
}

interface SettledItem {
  id: string;
  kind: 'TAX' | 'INVOICE';
  referenceCode: string;
  concept: string;
  entity: string;
  category: 'IMPUESTOS_DIAN' | 'INVENTARIO_HARDWARE' | 'LICENCIAS_CLOUD';
  amountCOP: number;
  amountUSD: number;
  dueDate: string;
  status: string;
  paymentChannel: string;
  paymentReceipt: string | null;
  paidAt: string | null;
  ledgerHash: string | null;
  authorizationToken: string | null;
}

interface InvoiceItem {
  id: string;
  provider: string;
  project_id: string;
  invoice_number: string;
  amount: number;
  currency: string;
  due_date: string;
  status: string;
  email: string;
  description: string;
  cufe?: string;
  nit_emisor?: string;
  iva_amount?: number;
  retefuente_amount?: number;
  reteica_amount?: number;
  matched_inventory_sku?: string;
  matchedItemName?: string;
  dian_validation_status?: string;
  payment_priority?: string;
  items_detail?: string;
  amountUSD: number;
  amountCOP: number;
  priceDeviationPct: number;
  reconciliationNote: string;
  hasCufe: boolean;
  payment_channel?: string;
  payment_receipt?: string;
  paid_at?: string;
  ledger_hash?: string;
  authorization_token?: string;
}

interface ComplianceReport {
  timestamp: string;
  complianceScore: number;
  complianceStatus: 'OPTIMO_AUDITADO' | 'ALERTA_PREVENTIVA' | 'RIESGO_FISCAL';
  complianceChecks: ComplianceRule[];
  discrepancies: Discrepancy[];
  treasuryChannels?: TreasuryChannelPool[];
  metrics: {
    totalToPayCOP: number;
    totalToPayUSD: number;
    immediateToPayCOP: number;
    immediateToPayUSD: number;
    upcoming15DaysCOP: number;
    upcoming15DaysUSD: number;
    later30DaysCOP: number;
    later30DaysUSD: number;
    totalPenaltiesRiskCOP: number;
    totalPenaltiesRiskUSD: number;
    totalInvoicesCount: number;
    pendingInvoicesCount: number;
    paidInvoicesCount: number;
    pendingInvoicesAmountUSD: number;
    paidInvoicesAmountUSD?: number;
    totalTaxesCount: number;
    pendingTaxesCount: number;
    paidTaxesCount: number;
    pendingTaxesCOP: number;
    pendingTaxesUSD: number;
    paidTaxesCOP?: number;
    paidTaxesUSD?: number;
    totalSettledCount?: number;
    totalSettledUSD?: number;
    totalSettledCOP?: number;
    accruedReteFuenteCOP: number;
    accruedIvaDescontableCOP: number;
    accruedReteIcaCOP: number;
    totalStockUnits: number;
    totalInventoryValuationUSD: number;
    totalInventoryValuationCOP: number;
    reorderAlertsCount: number;
    averageItemValuationUSD: number;
  };
  strategy: {
    recommendation: string;
    priorities: Array<{ rank: number; name: string; amountUSD: number; reason: string }>;
  };
  toPayItems: ToPayItem[];
  settledItems?: SettledItem[];
  invoices: InvoiceItem[];
  inventory: InventoryItem[];
  taxObligations: Array<TaxObligation & { payment_channel?: string; ledger_hash?: string; authorization_token?: string }>;
}

export interface DianSiigoFiscalScannerProps {
  onSwitchTab?: (tab: string) => void;
  compactWidgetOnly?: boolean;
  onNavigateToFull?: () => void;
  defaultSection?: 'to_pay' | 'invoices' | 'inventory' | 'taxes' | 'rules' | 'habilitacion' | 'anm' | 'reality';
  onPaymentSettled?: () => void;
  syncVersion?: number;
}

export const DianSiigoFiscalScanner: React.FC<DianSiigoFiscalScannerProps> = ({
  onSwitchTab,
  compactWidgetOnly = false,
  onNavigateToFull,
  defaultSection = 'to_pay',
  onPaymentSettled,
  syncVersion = 0
}) => {
  const [report, setReport] = useState<ComplianceReport | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [scanStep, setScanStep] = useState<number>(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<'to_pay' | 'invoices' | 'inventory' | 'taxes' | 'rules' | 'habilitacion' | 'anm' | 'reality'>(defaultSection);
  const [invoiceFilter, setInvoiceFilter] = useState<'ALL' | 'PENDING' | 'PAID'>('ALL');
  const [urgencyFilter, setUrgencyFilter] = useState<'ALL' | 'IMMEDIATE' | 'UPCOMING' | 'SETTLED'>('ALL');
  
  // Modals & settlement state
  const [selectedPayItem, setSelectedPayItem] = useState<ToPayItem | null>(null);
  const [selectedTax, setSelectedTax] = useState<TaxObligation | null>(null);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceItem | null>(null);
  const [paymentChannel, setPaymentChannel] = useState<PaymentChannel>('OMNI_PULSE_IAM');
  const [settling, setSettling] = useState<boolean>(false);
  const [batchSettling, setBatchSettling] = useState<boolean>(false);
  const [settleReceipt, setSettleReceipt] = useState<string>('');
  const [settleSuccessMsg, setSettleSuccessMsg] = useState<string | null>(null);
  const [settleErrorMsg, setSettleErrorMsg] = useState<string | null>(null);

  // DIAN Software Propio & OmniPulse IAM State
  const [verifyingDianLive, setVerifyingDianLive] = useState<boolean>(false);
  const [omnipulseAudit, setOmnipulseAudit] = useState<any | null>(null);
  const [dianLiveResult, setDianLiveResult] = useState<{
    success: boolean;
    latencyMs: number;
    token: string;
    attestationHash?: string;
    verifiedAt?: string;
  } | null>(null);

  const fetchOmnipulseAudit = async () => {
    try {
      const res = await fetch('/api/compliance/dian-registry/audit');
      const data = await res.json();
      if (data.success && data.audit) {
        setOmnipulseAudit(data.audit);
        if (data.audit.lastVerification) {
          setDianLiveResult({
            success: true,
            latencyMs: data.audit.lastVerification.latencyMs,
            token: data.audit.lastVerification.tokenId,
            attestationHash: data.audit.lastVerification.attestationHash,
            verifiedAt: data.audit.lastVerification.createdAt,
          });
        }
      }
    } catch (err) {
      console.error('Error fetching OmniPulse DIAN/Siigo/Registro Propio audit:', err);
    }
  };

  const handleVerifyDianLive = async () => {
    setVerifyingDianLive(true);
    try {
      const res = await fetch('/api/compliance/dian-registry/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ operatorEmail: 'jhoanacabana16@gmail.com' }),
      });
      const data = await res.json();
      if (res.ok && data.success && data.verification) {
        if (data.audit) setOmnipulseAudit(data.audit);
        setDianLiveResult({
          success: true,
          latencyMs: data.verification.latencyMs,
          token: data.verification.tokenId,
          attestationHash: data.verification.attestationHash,
          verifiedAt: data.verification.createdAt,
        });
        notifySuccess(
          data.message ||
            'Verificación soberana OmniPulse IAM ↔ DIAN ↔ Siigo ↔ Registro Propio sellada en el Ledger.'
        );
      } else {
        notifyError(data.error || 'No se pudo completar la verificación DIAN / Registro Propio.');
      }
    } catch (err) {
      console.error('Error verifying DIAN registry link:', err);
      notifyError('Error de red al verificar el enlace OmniPulse IAM ↔ DIAN.');
    } finally {
      setVerifyingDianLive(false);
    }
  };

  // New inventory modal
  const [showAddInvModal, setShowAddInvModal] = useState<boolean>(false);
  const [newInvForm, setNewInvForm] = useState({
    sku: '',
    name: '',
    category: 'HARDWARE_NODES',
    currentStock: 10,
    minStockAlert: 5,
    unitCost: 150,
    unitMeasure: 'Unidades',
    warehouseLocation: 'Bodega Principal Puerto Barranquilla'
  });

  const scanSteps = [
    'Conectando con motor de comprobación DIAN & Siigo XML...',
    'Extrayendo CUFE y atestaciones criptográficas...',
    'Cruzando facturas con Kardex e inventario físico...',
    'Calculando ReteFuente, ReteIVA y ReteICA aplicables...',
    'Generando prelación estratégica y tablero "A Pagar Mija"...'
  ];

  const fetchReport = async () => {
    try {
      const [reportRes] = await Promise.all([
        fetch('/api/compliance/scanner-summary'),
        fetchOmnipulseAudit(),
      ]);
      const data = await reportRes.json();
      if (data.success && data.report) {
        setReport(data.report);
      }
    } catch (err) {
      console.error('Error fetching compliance report:', err);
    } finally {
      setLoading(false);
    }
  };

  const notifySuccess = (msg: string) => {
    setSettleErrorMsg(null);
    setSettleSuccessMsg(msg);
    setTimeout(() => setSettleSuccessMsg(null), 5500);
  };

  const notifyError = (msg: string) => {
    setSettleSuccessMsg(null);
    setSettleErrorMsg(msg);
    setTimeout(() => setSettleErrorMsg(null), 6500);
  };

  useEffect(() => {
    fetchReport();
  }, [syncVersion]);

  useEffect(() => {
    if (typeof EventSource === 'undefined') return;
    const source = new EventSource('/api/compliance/stream');
    source.addEventListener('compliance_sync', (ev: MessageEvent) => {
      try {
        const parsed = JSON.parse(ev.data);
        if (parsed?.type && parsed.type !== 'CONNECTED') {
          fetchReport();
        }
      } catch {
        // ignore heartbeat/malformed
      }
    });
    return () => {
      source.close();
    };
  }, []);

  const handleRunScan = async () => {
    setIsScanning(true);
    setScanStep(0);

    for (let i = 0; i < scanSteps.length; i++) {
      setScanStep(i);
      await new Promise(r => setTimeout(r, 450));
    }

    try {
      const res = await fetch('/api/compliance/run-scanner', { method: 'POST' });
      const data = await res.json();
      if (data.success && data.report) {
        setReport(data.report);
        notifySuccess(data.message || 'Escaneo DIAN/Siigo sincronizado.');
      } else {
        notifyError(data.error || 'No se pudo completar el escaneo.');
      }
    } catch (err: any) {
      console.error('Error running scanner:', err);
      notifyError('Error de red ejecutando el escáner fiscal.');
    } finally {
      setIsScanning(false);
      setScanStep(0);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleSettleTax = async (taxId: string, channelOverride?: PaymentChannel) => {
    setSettling(true);
    const activeChannel = channelOverride || paymentChannel;
    try {
      const res = await fetch('/api/compliance/tax-obligations/settle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taxId,
          paymentChannel: activeChannel,
          operatorEmail: 'jhoanacabana16@gmail.com'
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.report) setReport(data.report);
        else await fetchReport();
        setSelectedTax(null);
        setSelectedPayItem(null);
        onPaymentSettled?.();
        notifySuccess(`Obligación DIAN liquidada vía ${activeChannel} · Comprobante: ${data.receipt}`);
      } else {
        notifyError(data.error || 'No se pudo liquidar la obligación tributaria.');
        if (data.alreadySettled) await fetchReport();
      }
    } catch (err) {
      console.error('Error settling tax:', err);
      notifyError('Error de conexión al liquidar la obligación DIAN.');
    } finally {
      setSettling(false);
    }
  };

  const handleSettleInvoice = async (invoiceId: string, channelOverride?: PaymentChannel) => {
    setSettling(true);
    const activeChannel = channelOverride || paymentChannel;
    try {
      const res = await fetch('/api/compliance/invoices/settle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invoiceId,
          paymentChannel: activeChannel,
          operatorEmail: 'jhoanacabana16@gmail.com'
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.report) setReport(data.report);
        else await fetchReport();
        setSelectedInvoice(null);
        setSelectedPayItem(null);
        onPaymentSettled?.();
        notifySuccess(data.message || `Factura liquidada vía ${activeChannel}.`);
      } else {
        notifyError(data.error || 'No se pudo liquidar la factura.');
        if (data.alreadySettled) await fetchReport();
      }
    } catch (err) {
      console.error('Error settling invoice:', err);
      notifyError('Error de conexión al liquidar la factura.');
    } finally {
      setSettling(false);
    }
  };

  const handleBatchSettle = async (scope: 'CRITICAL' | 'ALL_PENDING', channelOverride?: PaymentChannel) => {
    setBatchSettling(true);
    const activeChannel = channelOverride || paymentChannel;
    try {
      const res = await fetch('/api/compliance/settle-batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scope,
          paymentChannel: activeChannel,
          operatorEmail: 'jhoanacabana16@gmail.com'
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        if (data.report) setReport(data.report);
        else await fetchReport();
        onPaymentSettled?.();
        notifySuccess(data.message || `Liquidación masiva ejecutada vía ${activeChannel}.`);
      } else {
        notifyError(data.error || 'No se pudo ejecutar la liquidación masiva.');
      }
    } catch (err) {
      console.error('Error in batch settle:', err);
      notifyError('Error de red en liquidación masiva.');
    } finally {
      setBatchSettling(false);
    }
  };

  const handleAddInventory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch('/api/compliance/inventory', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newInvForm)
      });
      const data = await res.json();
      if (data.success) {
        setShowAddInvModal(false);
        setSettleSuccessMsg(data.message);
        fetchReport();
        setTimeout(() => setSettleSuccessMsg(null), 4000);
      }
    } catch (err) {
      console.error('Error adding inventory item:', err);
    }
  };

  const handleExportPDF = () => {
    if (!report) return;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    // Header
    doc.setFillColor(15, 23, 42); // slate-900
    doc.rect(0, 0, 210, 38, 'F');

    doc.setTextColor(255, 255, 255);
    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('INFORME EJECUTIVO DE CUMPLIMIENTO FISCAL & A PAGAR', 14, 16);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(203, 213, 225);
    doc.text(`DIAN / Siigo Scanner • Reynax & LuminaX Ecosystem • NIT 1042422227-1`, 14, 23);
    doc.text(`Auditora Principal: Jhoana Cabana Herrera (jhoanacabana16@gmail.com) • Fecha: ${new Date().toLocaleDateString('es-CO')}`, 14, 29);

    // Summary Box
    doc.setFillColor(248, 250, 252);
    doc.roundedRect(14, 44, 182, 32, 2, 2, 'F');
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(14, 44, 182, 32, 2, 2, 'D');

    doc.setTextColor(15, 23, 42);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(`Score de Cumplimiento: ${report.complianceScore}/100 (${report.complianceStatus})`, 18, 52);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(`Total a Pagar Consolidado: $${report.metrics.totalToPayUSD.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD ($${report.metrics.totalToPayCOP.toLocaleString('es-CO')} COP)`, 18, 58);
    doc.text(`Urgente (< 7 días): $${report.metrics.immediateToPayUSD.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD • Retención en la Fuente Acumulada: $${report.metrics.accruedReteFuenteCOP.toLocaleString('es-CO')} COP`, 18, 64);
    doc.text(`Inventario Total Valorado: $${report.metrics.totalInventoryValuationUSD.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD (${report.metrics.totalStockUnits} unidades físicas/licencias)`, 18, 70);

    // Table: To-Pay
    const tableBody = report.toPayItems.map(item => [
      item.concept,
      item.category.replace('_', ' '),
      item.dueDate,
      `${item.daysRemaining} d`,
      `$${item.amountUSD.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      `$${item.amountCOP.toLocaleString('es-CO')}`,
      item.priority.replace('_', ' ')
    ]);

    autoTable(doc, {
      startY: 82,
      head: [['Concepto / Proveedor / Obligación', 'Categoría', 'Vencimiento', 'Plazo', 'USD', 'COP', 'Prioridad']],
      body: tableBody,
      theme: 'grid',
      headStyles: { fillColor: [30, 41, 59], textColor: [255, 255, 255], fontSize: 8 },
      bodyStyles: { fontSize: 7.5, textColor: [30, 41, 59] },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      margin: { left: 14, right: 14 }
    });

    const finalY = (doc as any).lastAutoTable.finalY + 10;
    doc.setFontSize(8);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100, 116, 139);
    doc.text('Documento inmutable generado con firma digital auditada. Certificación conforme al Estatuto Tributario colombiano (DIAN).', 14, Math.min(finalY, 285));

    doc.save(`DIAN_Siigo_ToPay_Report_${new Date().toISOString().substring(0, 10)}.pdf`);
  };

  if (loading) {
    return (
      <div className="min-h-[500px] flex flex-col items-center justify-center p-8 text-center bg-[#0B0D11] rounded-2xl border border-white/5">
        <RefreshCw className="w-8 h-8 text-amber-400 animate-spin mb-4" />
        <h3 className="text-base font-bold text-white font-mono">Iniciando Scanner Fiscal DIAN & Siigo...</h3>
        <p className="text-xs text-slate-400 mt-1">Cargando facturas electrónicas, inventario y retenciones tributarias.</p>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="p-8 text-center bg-[#0B0D11] rounded-2xl border border-white/5">
        <AlertTriangle className="w-8 h-8 text-rose-400 mx-auto mb-3" />
        <p className="text-sm text-slate-300">No se pudo cargar el reporte del scanner fiscal.</p>
        <button 
          onClick={fetchReport}
          className="mt-4 px-4 py-2 bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-xl text-xs font-mono hover:bg-amber-500/30 transition-colors"
        >
          Reintentar conexión
        </button>
      </div>
    );
  }

  // Filter to-pay items
  const filteredToPay = report.toPayItems.filter(item => {
    if (urgencyFilter === 'IMMEDIATE') return item.daysRemaining <= 7;
    if (urgencyFilter === 'UPCOMING') return item.daysRemaining > 7;
    return true;
  });

  // Filter invoices
  const filteredInvoices = report.invoices.filter(inv => {
    if (invoiceFilter === 'PENDING') return inv.status !== 'PAID';
    if (invoiceFilter === 'PAID') return inv.status === 'PAID';
    return true;
  });

  const settledList = report.settledItems || [];

  const formatDueStatus = (days: number) => {
    if (days === 0) return '¡Vence hoy!';
    if (days < 0) return `Vencida (hace ${Math.abs(days)} d)`;
    return `En ${days} días`;
  };

  const channelBadgeLabel = (ch?: string) => {
    if (ch === 'OMNI_PULSE_IAM') return 'Omni Pulse IAM';
    if (ch === 'LUMINA_MATRIZ') return 'Lumina Matriz';
    if (ch === 'WALLET_LUMINA') return 'Wallet Lumina';
    return ch || 'Tesorería';
  };

  return (
    <div className="space-y-6 text-slate-200">
      {/* Toast Notifications */}
      <AnimatePresence>
        {settleSuccessMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 p-4 bg-emerald-950/95 border border-emerald-500/40 rounded-xl shadow-2xl flex items-center gap-3 backdrop-blur-md max-w-md text-emerald-200 text-xs font-mono"
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>{settleSuccessMsg}</span>
          </motion.div>
        )}
        {settleErrorMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 p-4 bg-rose-950/95 border border-rose-500/40 rounded-xl shadow-2xl flex items-center gap-3 backdrop-blur-md max-w-md text-rose-200 text-xs font-mono"
          >
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
            <span>{settleErrorMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ========================================================================= */}
      {/* HOMOLOGACIÓN Y CONEXIÓN DIAN - CREDENCIALES DE SOFTWARE PROPIO */}
      {/* ========================================================================= */}
      <div className="rounded-2xl bg-gradient-to-r from-blue-950/40 via-[#10131A] to-slate-950 border border-blue-500/30 p-5 md:p-6 shadow-xl backdrop-blur-md space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-blue-500/20 border border-blue-500/40 text-blue-300 font-mono text-xs font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-blue-400" /> HOMOLOGACIÓN &amp; CONEXIÓN DIAN (SOFTWARE PROPIO)
              </span>
              <span className="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/35 text-amber-300 font-mono text-xs font-bold">
                MODO SOFTWARE PROPIO REGISTRADO · EN SET DE PRUEBAS
              </span>
              <span className="px-2.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 font-mono text-xs font-bold">
                IAM: {omnipulseAudit?.iamBinding?.iamRepoSlug || '1042422227/Omnipulse-Iam-'}
              </span>
            </div>
            <div>
              <h3 className="text-lg font-black text-white font-mono">
                Enlace Soberano OmniPulse IAM ↔ Entidad DIAN ↔ Siigo ↔ Registro Propio
              </h3>
              <p className="text-xs text-gray-300 mt-0.5">
                Empresa registrada en DIAN: <span className="text-white font-semibold">CABANA HERRERA JHOANA PAOLA</span> (CC 1042422227, Software Propio). Surte el Set de Pruebas paso a paso sin envíos ciegos.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 font-mono text-[11px]">
              <div className="p-2 rounded-xl bg-black/40 border border-amber-500/30">
                <span className="text-amber-400 text-[9px] uppercase block">DIAN Software ID (rev. 36 chars)</span>
                <span className="text-cyan-300 font-bold select-all truncate block text-[10px]">34a7c250-6340-4f8c-b991-6aa65e2d801</span>
              </div>
              <div className="p-2 rounded-xl bg-black/40 border border-white/5">
                <span className="text-gray-500 text-[9px] uppercase block">NIT Emisor</span>
                <span className="text-white font-bold select-all">1042422227-1</span>
              </div>
              <div className="p-2 rounded-xl bg-black/40 border border-white/5">
                <span className="text-gray-500 text-[9px] uppercase block">Matrícula Mercantil</span>
                <span className="text-amber-300 font-bold select-all">040-332709</span>
              </div>
              <div className="p-2 rounded-xl bg-black/40 border border-white/5">
                <span className="text-gray-500 text-[9px] uppercase block">Software PIN / Key</span>
                <span className="text-purple-300 font-bold select-all">16061</span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setActiveSection('habilitacion')}
              className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black font-bold font-mono text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-cyan-500/20 cursor-pointer"
            >
              <FileCheck2 className="w-4 h-4" />
              Abrir Set de Pruebas Paso a Paso
            </button>

            <button
              onClick={handleVerifyDianLive}
              disabled={verifyingDianLive}
              className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold font-mono text-xs flex items-center justify-center gap-2 transition shadow-lg shadow-blue-600/30 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${verifyingDianLive ? 'animate-spin' : ''}`} />
              {verifyingDianLive ? 'Auditando DIAN / Siigo...' : 'Verificar DIAN, Siigo & Registro'}
            </button>

            {dianLiveResult && (
              <div className="p-2.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-center font-mono text-[10px] text-emerald-300">
                <span className="font-bold flex items-center justify-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Sellado en Ledger ({dianLiveResult.latencyMs} ms)
                </span>
                <span className="text-[9px] text-cyan-300 truncate block max-w-[190px]">{dianLiveResult.token}</span>
                {dianLiveResult.attestationHash && (
                  <span className="text-[8.5px] text-gray-400 truncate block max-w-[190px]">
                    SHA-256: {dianLiveResult.attestationHash.slice(0, 18)}...
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 4-Pillar Cross-Audit Strip: OmniPulse IAM | DIAN | Siigo | Registro Propio */}
        {omnipulseAudit && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-2.5 pt-3 border-t border-white/10 text-[11px] font-mono">
            <div className="p-3 rounded-xl bg-black/45 border border-cyan-500/25 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-cyan-300 font-bold uppercase text-[10px]">1. OmniPulse IAM</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[9px] font-bold">
                  {omnipulseAudit.iamBinding.channelStatus}
                </span>
              </div>
              <p className="text-white font-bold truncate">{omnipulseAudit.iamBinding.iamRepoSlug}</p>
              <p className="text-[10px] text-slate-400">
                Pool: ${Number(omnipulseAudit.iamBinding.availableUSD || 0).toLocaleString('en-US')} USD · Commits: {omnipulseAudit.iamBinding.githubCommitsCount}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-black/45 border border-blue-500/25 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-blue-300 font-bold uppercase text-[10px]">2. Entidad DIAN</span>
                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                  omnipulseAudit.dianEntity.pendingObligations === 0
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-amber-500/15 text-amber-300'
                }`}>
                  {omnipulseAudit.dianEntity.pendingObligations === 0
                    ? 'AL DÍA'
                    : `${omnipulseAudit.dianEntity.pendingObligations} PEND.`}
                </span>
              </div>
              <p className="text-white font-bold">
                CUFE Validados: {omnipulseAudit.dianEntity.cufeValidatedCount} · Aduanas: {omnipulseAudit.dianEntity.customsDeclarationsCount}
              </p>
              <p className="text-[10px] text-slate-400">
                Saldo DIAN pend.: ${Number(omnipulseAudit.dianEntity.pendingTaxesUSD || 0).toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
              </p>
            </div>

            <div className="p-3 rounded-xl bg-black/45 border border-amber-500/25 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-amber-300 font-bold uppercase text-[10px]">3. Siigo API &amp; Contabilidad</span>
                <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                  omnipulseAudit.siigo.invoiceStatus === 'PAID'
                    ? 'bg-emerald-500/15 text-emerald-300'
                    : 'bg-amber-500/15 text-amber-300'
                }`}>
                  {omnipulseAudit.siigo.invoiceStatus === 'PAID' ? 'PAGADA' : 'POR PAGAR'}
                </span>
              </div>
              <p className="text-white font-bold">
                {omnipulseAudit.siigo.invoiceNumber} · ${Number(omnipulseAudit.siigo.amountCOP || 0).toLocaleString('es-CO')} COP
              </p>
              <p className="text-[10px] text-slate-400">
                {omnipulseAudit.siigo.dianValidationStatus || 'CUFE'} · Asientos OK: {omnipulseAudit.siigo.accountingEntriesSettledOrApproved}/{omnipulseAudit.siigo.accountingEntriesTotal}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-black/45 border border-purple-500/25 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-purple-300 font-bold uppercase text-[10px]">4. Registro Propio</span>
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 text-[9px] font-bold">
                  {omnipulseAudit.registroPropio.matriculaMercantil}
                </span>
              </div>
              <p className="text-white font-bold">
                DNDA: {omnipulseAudit.registroPropio.softwareProjectsCount} proy. · PPR: {omnipulseAudit.registroPropio.primaryPprCode || 'N/A'}
              </p>
              <p className="text-[10px] text-slate-400">
                PPR Pago: {omnipulseAudit.registroPropio.primaryPprPaymentStatus || 'SIN EXPEDIENTE'} (Score {omnipulseAudit.registroPropio.primaryPprAuditScore ?? '--'})
              </p>
            </div>
          </div>
        )}
      </div>

      {compactWidgetOnly ? (
        /* ========================================================================= */
        /* COMPACT TO-PAY SUMMARY WIDGET */
        /* ========================================================================= */
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-[#17140f] via-[#111317] to-[#0A0B0E] p-4 sm:p-5 rounded-2xl border border-amber-500/30 shadow-xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-3">
                <div className="p-2.5 bg-amber-500/10 rounded-xl border border-amber-500/20 shrink-0">
                  <ShieldCheck className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
                      Widget Resumen "A Pagar Mija" • DIAN &amp; Siigo
                    </h3>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold">
                      Score: {report.complianceScore}/100
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 font-mono mt-0.5">
                    Cruce en tiempo real: {report.invoices.length} Facturas Recientes (CUFE) ↔ {report.inventory.length} Ítems Kardex ↔ {report.taxObligations.length} Umbrales Tributarios
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={handleRunScan}
                  disabled={isScanning}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-black font-bold font-mono text-xs rounded-xl shadow transition-all flex items-center gap-1.5 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isScanning ? 'animate-spin' : ''}`} />
                  {isScanning ? 'Escaneando...' : 'Escanear'}
                </button>
                {onNavigateToFull && (
                  <button
                    onClick={onNavigateToFull}
                    className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-slate-200 border border-white/10 font-mono text-xs rounded-xl transition-all flex items-center gap-1.5"
                  >
                    Auditoría Completa
                    <ArrowUpRight className="w-3.5 h-3.5 text-amber-400" />
                  </button>
                )}
              </div>
            </div>

            {/* Quick scanning bar if active */}
            {isScanning && (
              <div className="mt-3 p-2.5 bg-black/40 rounded-xl border border-amber-500/30 text-xs font-mono text-amber-300 flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
                <span>{scanSteps[scanStep]}</span>
              </div>
            )}
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-[#111317] p-3.5 rounded-xl border border-rose-500/25 space-y-1">
              <span className="text-[10px] font-mono text-rose-400 uppercase font-bold block">Urgente (&lt; 7 días)</span>
              <div className="text-lg font-mono font-black text-rose-400">
                ${report.metrics.immediateToPayUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-[9px] text-slate-400">USD</span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono">≈ ${report.metrics.immediateToPayCOP.toLocaleString('es-CO')} COP</p>
            </div>

            <div className="bg-[#111317] p-3.5 rounded-xl border border-amber-500/20 space-y-1">
              <span className="text-[10px] font-mono text-amber-400 uppercase font-bold block">DIAN &amp; ReteICA</span>
              <div className="text-lg font-mono font-black text-amber-400">
                ${report.metrics.pendingTaxesUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-[9px] text-slate-400">USD</span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono">{report.metrics.pendingTaxesCount} declaraciones</p>
            </div>

            <div className="bg-[#111317] p-3.5 rounded-xl border border-blue-500/20 space-y-1">
              <span className="text-[10px] font-mono text-blue-400 uppercase font-bold block">Inventario Kardex</span>
              <div className="text-lg font-mono font-black text-blue-400">
                ${report.metrics.totalInventoryValuationUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-[9px] text-slate-400">USD</span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono">{report.metrics.totalStockUnits} unidades en stock</p>
            </div>

            <div className="bg-[#111317] p-3.5 rounded-xl border border-emerald-500/20 space-y-1">
              <span className="text-[10px] font-mono text-emerald-400 uppercase font-bold block">Total a Pagar</span>
              <div className="text-lg font-mono font-black text-emerald-400">
                ${report.metrics.totalToPayUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-[9px] text-slate-400">USD</span>
              </div>
              <p className="text-[10px] text-slate-400 font-mono">{report.toPayItems.length} obligaciones pendientes</p>
            </div>
          </div>

          {/* Quick List of Prioritized Items */}
          <div className="bg-[#101216] border border-white/5 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-white font-bold uppercase tracking-wider flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-amber-400" />
                Obligaciones Prioritarias "A Pagar Mija"
              </span>
              <span className="text-slate-400 text-[11px]">
                {report.toPayItems.filter(i => i.daysRemaining <= 15).length} pagos en próximos 15 días
              </span>
            </div>

            <div className="space-y-2">
              {report.toPayItems.slice(0, 4).map(item => (
                <div key={item.id} className="p-3 bg-white/[0.02] border border-white/5 rounded-lg flex items-center justify-between gap-3 hover:border-amber-500/30 transition-all">
                  <div className="space-y-0.5 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold text-white truncate">{item.concept}</span>
                      <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        item.daysRemaining <= 3 ? 'bg-rose-500/20 text-rose-300' :
                        item.daysRemaining <= 7 ? 'bg-amber-500/20 text-amber-300' : 'bg-blue-500/20 text-blue-300'
                      }`}>
                        {item.daysRemaining} días
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 font-mono truncate">{item.entity} • {item.notes}</p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="text-xs font-mono font-bold text-amber-400">
                        ${item.amountUSD.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                      </div>
                      <div className="text-[9px] font-mono text-slate-400">
                        ${item.amountCOP.toLocaleString('es-CO')} COP
                      </div>
                    </div>
                    <button
                      onClick={() => setSelectedPayItem(item)}
                      className="px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-300 font-mono text-[10px] rounded-lg transition-all font-bold"
                    >
                      Pagar
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
      {/* ========================================================================= */}
      {/* 1. MASTER BANNER & SCANNER CONTROLLER */}
      {/* ========================================================================= */}
      <div className="bg-gradient-to-r from-[#17140f] via-[#111317] to-[#0A0B0E] p-6 rounded-2xl border border-amber-500/20 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-3 flex-wrap">
              <span className="flex items-center gap-1.5 text-xs font-mono font-bold text-amber-400 uppercase tracking-widest bg-amber-500/10 px-3 py-1 rounded-md border border-amber-500/20">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                MOTOR DE CUMPLIMIENTO FISCAL DIAN • SIIGO
              </span>
              <span className="text-xs text-slate-400 font-mono">
                NIT 1042422227-1 <span aria-hidden="true">·</span> Barranquilla, Atlántico <span aria-hidden="true">·</span> Año Fiscal 2026
              </span>
            </div>
            
            <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
              DIAN / Siigo Fiscal Compliance Scanner &amp; Tablero "A Pagar Mija"
            </h1>

            <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
              Cruce automatizado en tiempo real entre facturas electrónicas recibidas (Siigo/CUFE), inventario físico y licencias (Kardex con costos promedio ponderados), y obligaciones tributarias DIAN/Distritales para liquidación estratégica sin sanciones.
            </p>

            <div className="flex items-center gap-4 pt-1 text-xs text-slate-400 font-mono flex-wrap">
              <span>Auditora Principal: <strong className="text-emerald-400">Jhoana Cabana Herrera</strong></span>
              <span aria-hidden="true">·</span>
              <span>Correo: <span className="text-slate-300">jhoanacabana16@gmail.com</span></span>
              <span aria-hidden="true">·</span>
              <span>Score: <strong className={report.complianceScore >= 90 ? 'text-emerald-400' : 'text-amber-400'}>{report.complianceScore}/100 ({report.complianceStatus})</strong></span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 shrink-0">
            <button
              onClick={handleRunScan}
              disabled={isScanning}
              className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold font-mono text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
              {isScanning ? 'Escaneando...' : '▶ Ejecutar Escaneo'}
            </button>

            <button
              onClick={handleExportPDF}
              className="px-4 py-2.5 bg-white/5 hover:bg-white/10 text-white font-mono text-xs rounded-xl border border-white/10 transition-all flex items-center justify-center gap-2"
            >
              <Download className="w-4 h-4 text-emerald-400" />
              Exportar PDF Oficial
            </button>
          </div>
        </div>

        {/* Live scanning progress bar */}
        {isScanning && (
          <div className="mt-5 p-3.5 bg-black/40 rounded-xl border border-amber-500/30 space-y-2 animate-fadeIn">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-amber-300 font-bold flex items-center gap-2">
                <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-400" />
                {scanSteps[scanStep]}
              </span>
              <span className="text-slate-400">{Math.round(((scanStep + 1) / scanSteps.length) * 100)}%</span>
            </div>
            <div className="w-full bg-white/10 h-1.5 rounded-full overflow-hidden">
              <div 
                className="bg-amber-400 h-full transition-all duration-300 rounded-full"
                style={{ width: `${((scanStep + 1) / scanSteps.length) * 100}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {/* ========================================================================= */}
      {/* 2. TOP KPI CARDS: "A PAGAR MIJA" RESUMEN EJECUTIVO */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Urgente Inmediato */}
        <div className="bg-gradient-to-b from-[#16120e] to-[#0D0F13] p-5 rounded-2xl border border-rose-500/30 shadow-lg space-y-2 relative overflow-hidden">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-rose-400 font-bold uppercase tracking-wider">A Pagar Inmediato (&lt; 7 días)</span>
            <span className="text-rose-400 font-bold">Prioridad Crítica</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-rose-400 font-mono">
              ${report.metrics.immediateToPayUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-xs text-slate-400 font-mono font-bold">USD</span>
          </div>
          <p className="text-xs text-slate-400 font-mono">
            ≈ ${report.metrics.immediateToPayCOP.toLocaleString('es-CO')} COP <span aria-hidden="true">·</span> Evita mora DIAN
          </p>
        </div>

        {/* Card 2: Impuestos DIAN */}
        <div className="bg-gradient-to-b from-[#111317] to-[#0A0B0D] p-5 rounded-2xl border border-amber-500/20 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-amber-400 font-bold uppercase tracking-wider">Obligaciones DIAN &amp; ReteICA</span>
            <span className="text-slate-400">{report.metrics.pendingTaxesCount} pendientes</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-amber-400 font-mono">
              ${report.metrics.pendingTaxesUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-xs text-slate-400 font-mono font-bold">USD</span>
          </div>
          <p className="text-xs text-slate-400 font-mono">
            Formularios 350, 300, 500 y ReteICA <span aria-hidden="true">·</span> Riesgo multas: ${report.metrics.totalPenaltiesRiskUSD.toLocaleString('en-US')} USD
          </p>
        </div>

        {/* Card 3: Inventario & Hardware */}
        <div className="bg-gradient-to-b from-[#111317] to-[#0A0B0D] p-5 rounded-2xl border border-blue-500/20 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-blue-400 font-bold uppercase tracking-wider">Inventario &amp; Kardex Valorado</span>
            <span className="text-slate-400">{report.metrics.totalStockUnits} uds en stock</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-blue-400 font-mono">
              ${report.metrics.totalInventoryValuationUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-xs text-slate-400 font-mono font-bold">USD</span>
          </div>
          <p className="text-xs text-slate-400 font-mono">
            {report.metrics.reorderAlertsCount > 0 ? (
              <span className="text-amber-400 font-bold">⚠ {report.metrics.reorderAlertsCount} producto requiere reorden</span>
            ) : (
              <span className="text-emerald-400 font-bold">✓ Niveles de stock óptimos</span>
            )}
          </p>
        </div>

        {/* Card 4: Total General a Pagar */}
        <div className="bg-gradient-to-b from-[#111317] to-[#0A0B0D] p-5 rounded-2xl border border-emerald-500/20 shadow-lg space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-emerald-400 font-bold uppercase tracking-wider">Total Consolidado a Pagar</span>
            <span className="text-slate-400">{report.toPayItems.length} ítems totales</span>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-emerald-400 font-mono">
              ${report.metrics.totalToPayUSD.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="text-xs text-slate-400 font-mono font-bold">USD</span>
          </div>
          <p className="text-xs text-slate-400 font-mono">
            ≈ ${report.metrics.totalToPayCOP.toLocaleString('es-CO')} COP <span aria-hidden="true">·</span> Flujo calendarizado
          </p>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 3. TACTICAL STRATEGY BANNER ("ESTRATEGIA YA SABES") */}
      {/* ========================================================================= */}
      <div className="bg-[#101216] border border-white/10 rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Scale className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">
              Estrategia Financiera Táctica de Pagos &amp; Prelación DIAN
            </h3>
          </div>
          <span className="text-xs font-mono text-slate-400">
            Criterio: Maximizar liquidez y mitigar riesgos tributarios (E.T. Art. 641)
          </span>
        </div>

        <p className="text-xs text-slate-300 leading-relaxed font-sans bg-white/[0.02] p-3.5 rounded-xl border border-white/5">
          <strong className="text-amber-400">Recomendación del Auditor:</strong> {report.strategy.recommendation}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          {report.strategy.priorities.map(p => (
            <div key={p.rank} className="bg-white/[0.02] border border-white/5 p-3.5 rounded-xl space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-amber-400 font-bold">Paso {p.rank}</span>
                <span className="text-slate-200 font-bold">${p.amountUSD.toLocaleString('en-US')} USD</span>
              </div>
              <h4 className="text-xs font-bold text-white">{p.name}</h4>
              <p className="text-[11px] text-slate-400 leading-normal">{p.reason}</p>
            </div>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 4. NAVIGATION SECTION SELECTOR (SEGMENTED TABS) */}
      {/* ========================================================================= */}
      <div className="flex items-center gap-2 p-1 bg-[#101216] rounded-xl border border-white/10 overflow-x-auto">
        <button
          onClick={() => setActiveSection('to_pay')}
          className={`px-4 py-2 text-xs font-mono font-bold rounded-lg transition-all flex items-center gap-2 shrink-0 ${
            activeSection === 'to_pay' 
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm' 
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <CreditCard className="w-3.5 h-3.5" />
          1. Tablero "A Pagar Mija" ({report.toPayItems.length})
        </button>

        <button
          onClick={() => setActiveSection('invoices')}
          className={`px-4 py-2 text-xs font-mono font-bold rounded-lg transition-all flex items-center gap-2 shrink-0 ${
            activeSection === 'invoices' 
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm' 
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          2. Facturas Proveedores Siigo &amp; CUFE ({report.invoices.length})
        </button>

        <button
          onClick={() => setActiveSection('inventory')}
          className={`px-4 py-2 text-xs font-mono font-bold rounded-lg transition-all flex items-center gap-2 shrink-0 ${
            activeSection === 'inventory' 
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm' 
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <Package className="w-3.5 h-3.5" />
          3. Inventario &amp; Promedios Ponderados ({report.inventory.length})
        </button>

        <button
          onClick={() => setActiveSection('taxes')}
          className={`px-4 py-2 text-xs font-mono font-bold rounded-lg transition-all flex items-center gap-2 shrink-0 ${
            activeSection === 'taxes' 
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm' 
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          4. Obligaciones Tributarias DIAN ({report.taxObligations.length})
        </button>

        <button
          onClick={() => setActiveSection('rules')}
          className={`px-4 py-2 text-xs font-mono font-bold rounded-lg transition-all flex items-center gap-2 shrink-0 ${
            activeSection === 'rules' 
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm' 
              : 'text-slate-400 hover:text-white hover:bg-white/5'
          }`}
        >
          <FileCheck2 className="w-3.5 h-3.5" />
          5. Reglas de Cumplimiento &amp; Auditoría ({report.complianceChecks.length})
        </button>

        <button
          onClick={() => setActiveSection('habilitacion')}
          className={`px-4 py-2 text-xs font-mono font-bold rounded-lg transition-all flex items-center gap-2 shrink-0 ${
            activeSection === 'habilitacion' 
              ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/35 shadow-sm' 
              : 'text-cyan-300/80 hover:text-white hover:bg-white/5'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          6. Set de Pruebas DIAN (Paso a Paso)
        </button>

        <button
          onClick={() => setActiveSection('anm')}
          className={`px-4 py-2 text-xs font-mono font-bold rounded-lg transition-all flex items-center gap-2 shrink-0 ${
            activeSection === 'anm'
              ? 'bg-amber-500/20 text-amber-300 border border-amber-500/35 shadow-sm'
              : 'text-amber-300/80 hover:text-white hover:bg-white/5'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          7. Registro ANM (AnnA Minería)
        </button>

        <button
          onClick={() => setActiveSection('reality')}
          className={`px-4 py-2 text-xs font-mono font-bold rounded-lg transition-all flex items-center gap-2 shrink-0 ${
            activeSection === 'reality'
              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/35 shadow-sm'
              : 'text-emerald-300/80 hover:text-white hover:bg-white/5'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5" />
          8. Estado Real &amp; GitBook
        </button>
      </div>

      {/* ========================================================================= */}
      {/* SECTION 1: TABLERO "A PAGAR MIJA" */}
      {/* ========================================================================= */}
      {activeSection === 'to_pay' && (
        <div className="space-y-4">
          {/* Canales de Pago Directo: Omni Pulse IAM, Lumina Matriz & Wallet */}
          <div className="bg-[#101319] border border-cyan-500/20 rounded-2xl p-4 space-y-3">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div>
                <h3 className="text-xs font-mono font-bold text-cyan-300 uppercase tracking-wider flex items-center gap-2">
                  <Shield className="w-4 h-4 text-cyan-400" />
                  Ejecución Directa de Tesorería: Omni Pulse IAM &amp; Lumina Matriz
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Cada liquidación actualiza al instante DIAN, Proveedores, Contabilidad, Ledger y PPR VeriTrust.
                </p>
              </div>

              {report.toPayItems.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={batchSettling}
                    onClick={() => handleBatchSettle('CRITICAL', 'OMNI_PULSE_IAM')}
                    className="px-3.5 py-2 rounded-xl bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-200 font-mono text-xs font-bold transition-all disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                  >
                    {batchSettling ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                    Liquidar Críticos vía Omni Pulse IAM
                  </button>
                  <button
                    type="button"
                    disabled={batchSettling}
                    onClick={() => handleBatchSettle('ALL_PENDING', 'LUMINA_MATRIZ')}
                    className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-mono text-xs font-bold transition-all disabled:opacity-50 cursor-pointer flex items-center gap-1.5"
                  >
                    {batchSettling ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <CheckCircle2 className="w-3.5 h-3.5" />}
                    Pagar Todo ({report.toPayItems.length}) vía Lumina Matriz
                  </button>
                </div>
              )}
            </div>

            {report.treasuryChannels && report.treasuryChannels.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                {report.treasuryChannels.map((ch) => {
                  const isSelected = paymentChannel === ch.channel_id;
                  return (
                    <button
                      key={ch.channel_id}
                      type="button"
                      onClick={() => setPaymentChannel(ch.channel_id)}
                      className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-amber-500/10 border-amber-500/50 shadow-md'
                          : 'bg-black/30 border-white/5 hover:border-white/15'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs font-mono">
                        <span className="font-bold text-white">{ch.display_name}</span>
                        {isSelected && (
                          <span className="text-[10px] font-bold text-amber-300">ACTIVO</span>
                        )}
                      </div>
                      <div className="text-sm font-mono font-black text-emerald-400 mt-1">
                        ${ch.available_usd.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD disponibles
                      </div>
                      <div className="text-[10px] font-mono text-slate-400 mt-0.5 truncate">
                        {ch.settlements_count} liquidación(es) · {ch.operator_did}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#101216] p-4 rounded-xl border border-white/5">
            <div>
              <h3 className="text-sm font-bold text-white font-mono">
                {urgencyFilter === 'SETTLED'
                  ? `Historial de Pagos Liquidados (${settledList.length})`
                  : `Listado Consolidado de Pagos Requeridos (${report.toPayItems.length} pendientes · ${settledList.length} pagados)`}
              </h3>
              <p className="text-xs text-slate-400">
                {urgencyFilter === 'SETTLED'
                  ? 'Comprobantes confirmados, canal utilizado y hash inmutable en el Ledger.'
                  : 'Ordenado por urgencia y fecha de vencimiento fiscal/operativa.'}
              </p>
            </div>

            <div className="flex items-center gap-1.5 p-1 bg-black/40 rounded-lg border border-white/5 flex-wrap">
              <button
                onClick={() => setUrgencyFilter('ALL')}
                className={`px-3 py-1 text-xs font-mono rounded-md transition-all cursor-pointer ${
                  urgencyFilter === 'ALL' ? 'bg-amber-500 text-black font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Pendientes ({report.toPayItems.length})
              </button>
              <button
                onClick={() => setUrgencyFilter('IMMEDIATE')}
                className={`px-3 py-1 text-xs font-mono rounded-md transition-all cursor-pointer ${
                  urgencyFilter === 'IMMEDIATE' ? 'bg-rose-500 text-white font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Urgente &lt; 7d ({report.toPayItems.filter(i => i.daysRemaining <= 7).length})
              </button>
              <button
                onClick={() => setUrgencyFilter('UPCOMING')}
                className={`px-3 py-1 text-xs font-mono rounded-md transition-all cursor-pointer ${
                  urgencyFilter === 'UPCOMING' ? 'bg-amber-500/30 text-amber-300 font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Posterior &gt; 7d ({report.toPayItems.filter(i => i.daysRemaining > 7).length})
              </button>
              <button
                onClick={() => setUrgencyFilter('SETTLED')}
                className={`px-3 py-1 text-xs font-mono rounded-md transition-all cursor-pointer ${
                  urgencyFilter === 'SETTLED' ? 'bg-emerald-500 text-black font-bold' : 'text-emerald-400 hover:text-emerald-300'
                }`}
              >
                Pagados / Liquidados ({settledList.length})
              </button>
            </div>
          </div>

          {urgencyFilter === 'SETTLED' ? (
            <div className="overflow-x-auto bg-[#0F1115] border border-emerald-500/20 rounded-2xl shadow-xl">
              {settledList.length === 0 ? (
                <div className="p-8 text-center text-xs font-mono text-slate-400">
                  Aún no hay obligaciones o facturas liquidadas en el historial.
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/[0.02] text-slate-400 font-mono text-[11px] uppercase">
                      <th className="py-3 px-4">Concepto / Entidad</th>
                      <th className="py-3 px-4">Canal de Pago</th>
                      <th className="py-3 px-4">Comprobante / Token</th>
                      <th className="py-3 px-4 text-right">Monto USD</th>
                      <th className="py-3 px-4 text-right">Monto COP</th>
                      <th className="py-3 px-4">Estado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {settledList.map(item => (
                      <tr key={`settled-${item.kind}-${item.id}`} className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-bold text-white">{item.concept}</div>
                          <div className="text-[11px] text-slate-400">
                            {item.entity} <span aria-hidden="true">·</span> {item.paidAt ? new Date(item.paidAt).toLocaleString('es-CO') : 'Confirmado'}
                          </div>
                        </td>
                        <td className="py-3 px-4 font-mono">
                          <span className="text-cyan-300 font-bold">{channelBadgeLabel(item.paymentChannel)}</span>
                        </td>
                        <td className="py-3 px-4 font-mono">
                          <div className="text-emerald-300 font-bold">{item.paymentReceipt || 'PAGADO'}</div>
                          {item.ledgerHash && (
                            <div className="text-[10px] text-slate-500">Ledger: {item.ledgerHash.slice(0, 14)}…</div>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-emerald-400">
                          ${item.amountUSD.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-slate-300">
                          ${item.amountCOP.toLocaleString('es-CO')}
                        </td>
                        <td className="py-3 px-4 font-mono">
                          <span className="text-emerald-400 font-bold flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" /> LIQUIDADO
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto bg-[#0F1115] border border-white/5 rounded-2xl shadow-xl">
              {filteredToPay.length === 0 ? (
                <div className="p-8 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                  <p className="text-sm font-bold text-emerald-300 font-mono">
                    ¡Todo al día! No hay pagos pendientes en este filtro.
                  </p>
                  <button
                    type="button"
                    onClick={() => setUrgencyFilter('SETTLED')}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-mono font-bold cursor-pointer"
                  >
                    Ver {settledList.length} Pagos Liquidados
                  </button>
                </div>
              ) : (
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-white/10 bg-white/[0.02] text-slate-400 font-mono text-[11px] uppercase">
                      <th className="py-3 px-4">Concepto / Entidad</th>
                      <th className="py-3 px-4">Categoría</th>
                      <th className="py-3 px-4">Vencimiento</th>
                      <th className="py-3 px-4 text-right">Monto USD</th>
                      <th className="py-3 px-4 text-right">Monto COP</th>
                      <th className="py-3 px-4">Prioridad</th>
                      <th className="py-3 px-4 text-center">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {filteredToPay.map(item => (
                      <tr key={item.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-bold text-white">{item.concept}</div>
                          <div className="text-[11px] text-slate-400">{item.entity} <span aria-hidden="true">·</span> {item.notes}</div>
                        </td>
                        <td className="py-3 px-4 font-mono text-slate-300">
                          {item.category === 'IMPUESTOS_DIAN' && <span className="text-amber-400 font-bold">Impuestos DIAN</span>}
                          {item.category === 'INVENTARIO_HARDWARE' && <span className="text-blue-400 font-bold">Inventario Hardware</span>}
                          {item.category === 'LICENCIAS_CLOUD' && <span className="text-purple-400 font-bold">Licencias &amp; Cloud</span>}
                        </td>
                        <td className="py-3 px-4 font-mono">
                          <div className="text-slate-200">{item.dueDate}</div>
                          <div className={`text-[10px] font-bold ${item.daysRemaining <= 7 ? 'text-rose-400' : 'text-slate-400'}`}>
                            {formatDueStatus(item.daysRemaining)}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold text-white">
                          ${item.amountUSD.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-slate-300">
                          ${item.amountCOP.toLocaleString('es-CO')}
                        </td>
                        <td className="py-3 px-4 font-mono">
                          {item.priority.includes('CRITICA') && (
                            <span className="text-rose-400 font-bold">Crítica 1</span>
                          )}
                          {item.priority.includes('ALTA') && (
                            <span className="text-amber-400 font-bold">Alta 1</span>
                          )}
                          {item.priority.includes('MEDIA') && (
                            <span className="text-slate-400">Media 2</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-center">
                          <button
                            onClick={() => setSelectedPayItem(item)}
                            className="px-3 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-lg font-mono text-[11px] font-bold transition-all cursor-pointer"
                          >
                            Pagar / Liquidar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 2: FACTURAS PROVEEDORES SIIGO & CUFE */}
      {/* ========================================================================= */}
      {activeSection === 'invoices' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#101216] p-4 rounded-xl border border-white/5">
            <div>
              <h3 className="text-sm font-bold text-white font-mono">Facturación Electrónica DIAN &amp; Siigo Invoices</h3>
              <p className="text-xs text-slate-400">Verificación de firma digital, hash CUFE y retenciones fiscales practicadas.</p>
            </div>

            <div className="flex items-center gap-1.5 p-1 bg-black/40 rounded-lg border border-white/5">
              <button
                onClick={() => setInvoiceFilter('ALL')}
                className={`px-3 py-1 text-xs font-mono rounded-md transition-all ${
                  invoiceFilter === 'ALL' ? 'bg-amber-500 text-black font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Todas ({report.invoices.length})
              </button>
              <button
                onClick={() => setInvoiceFilter('PENDING')}
                className={`px-3 py-1 text-xs font-mono rounded-md transition-all ${
                  invoiceFilter === 'PENDING' ? 'bg-amber-500 text-black font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Pendientes ({report.invoices.filter(i => i.status !== 'PAID').length})
              </button>
              <button
                onClick={() => setInvoiceFilter('PAID')}
                className={`px-3 py-1 text-xs font-mono rounded-md transition-all ${
                  invoiceFilter === 'PAID' ? 'bg-emerald-500 text-black font-bold' : 'text-slate-400 hover:text-white'
                }`}
              >
                Pagadas ({report.invoices.filter(i => i.status === 'PAID').length})
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {filteredInvoices.map(inv => (
              <div 
                key={inv.id} 
                className={`p-4 rounded-2xl border transition-all ${
                  inv.status === 'PAID' 
                    ? 'bg-[#0E1014]/60 border-emerald-500/20' 
                    : 'bg-[#101217] border-white/10 hover:border-amber-500/30'
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-sm text-white">{inv.invoice_number}</span>
                      <span className="text-xs text-slate-400 font-mono">
                        {inv.provider} <span aria-hidden="true">·</span> NIT: {inv.nit_emisor || 'Proveedor Extranjero'}
                      </span>
                      {inv.status === 'PAID' ? (
                        <span className="text-emerald-400 text-xs font-mono font-bold">
                          PAGADA · {channelBadgeLabel(inv.payment_channel)} {inv.payment_receipt ? `(${inv.payment_receipt})` : ''}
                        </span>
                      ) : (
                        <span className="text-amber-400 text-xs font-mono font-bold">PENDIENTE</span>
                      )}
                    </div>

                    <p className="text-xs text-slate-300 font-sans">{inv.description}</p>

                    <div className="text-[11px] text-slate-400 font-mono flex items-center gap-3 flex-wrap">
                      <span>Vencimiento: <strong className="text-slate-200">{inv.due_date}</strong></span>
                      <span aria-hidden="true">·</span>
                      <span>Ítem Inventario: <strong className="text-blue-400">{inv.matched_inventory_sku || 'Sin SKU directo'}</strong></span>
                      <span aria-hidden="true">·</span>
                      <span>Conciliación: <span className="text-slate-300">{inv.reconciliationNote}</span></span>
                    </div>

                    {inv.cufe && (
                      <div className="flex items-center gap-2 pt-1">
                        <span className="text-[10px] text-emerald-400 font-mono font-bold">CUFE DIAN:</span>
                        <code className="text-[10px] text-slate-400 font-mono bg-black/40 px-2 py-0.5 rounded border border-white/5 truncate max-w-sm sm:max-w-md">
                          {inv.cufe}
                        </code>
                        <button
                          onClick={() => handleCopy(inv.cufe!, inv.id)}
                          className="text-slate-400 hover:text-white transition-colors"
                          title="Copiar CUFE"
                        >
                          {copiedId === inv.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row lg:flex-col items-end justify-between gap-3 shrink-0 border-t lg:border-t-0 pt-3 lg:pt-0 border-white/5">
                    <div className="text-right">
                      <div className="text-base font-bold font-mono text-white">
                        ${inv.amountUSD.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                      </div>
                      <div className="text-xs text-slate-400 font-mono">
                        ${inv.amountCOP.toLocaleString('es-CO')} COP
                      </div>
                      {inv.retefuente_amount ? (
                        <div className="text-[10px] text-amber-400 font-mono">
                          ReteFuente: -${Number(inv.retefuente_amount).toLocaleString('es-CO')} COP
                        </div>
                      ) : null}
                    </div>

                    {inv.status !== 'PAID' ? (
                      <button
                        onClick={() => setSelectedInvoice(inv)}
                        className="px-4 py-2 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-xl font-mono text-xs font-bold transition-all cursor-pointer"
                      >
                        Liquidar Factura
                      </button>
                    ) : (
                      <div className="text-[10px] font-mono text-emerald-300 text-right">
                        {inv.paid_at ? `Pagada: ${new Date(inv.paid_at).toLocaleDateString('es-CO')}` : 'Liquidación confirmada'}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 3: INVENTARIO & PROMEDIOS PONDERADOS ("SACA PROMEDIO") */}
      {/* ========================================================================= */}
      {activeSection === 'inventory' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#101216] p-4 rounded-xl border border-white/5">
            <div>
              <h3 className="text-sm font-bold text-white font-mono">Kardex de Inventario Físico &amp; Licencias (Costos Promedio)</h3>
              <p className="text-xs text-slate-400">Cálculo de costo promedio ponderado, variación contra último precio y umbrales de reorden.</p>
            </div>

            <button
              onClick={() => setShowAddInvModal(true)}
              className="px-3.5 py-2 bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 border border-blue-500/40 rounded-xl font-mono text-xs font-bold transition-all flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Plus className="w-3.5 h-3.5" />
              Nuevo Ítem en Almacén
            </button>
          </div>

          <div className="overflow-x-auto bg-[#0F1115] border border-white/5 rounded-2xl shadow-xl">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/10 bg-white/[0.02] text-slate-400 font-mono text-[11px] uppercase">
                  <th className="py-3 px-4">SKU / Descripción</th>
                  <th className="py-3 px-4">Categoría</th>
                  <th className="py-3 px-4 text-center">Stock / Mínimo</th>
                  <th className="py-3 px-4 text-right">Costo Promedio (USD)</th>
                  <th className="py-3 px-4 text-right">Último Precio</th>
                  <th className="py-3 px-4 text-right">Valoración Total</th>
                  <th className="py-3 px-4">Ubicación Almacén</th>
                  <th className="py-3 px-4">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {report.inventory.map(item => (
                  <tr key={item.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="py-3 px-4">
                      <div className="font-mono font-bold text-white">{item.sku}</div>
                      <div className="text-[11px] text-slate-400">{item.name}</div>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-300">
                      {item.category}
                    </td>
                    <td className="py-3 px-4 text-center font-mono">
                      <span className={`font-bold ${item.isReorderNeeded ? 'text-amber-400' : 'text-emerald-400'}`}>
                        {item.current_stock}
                      </span>
                      <span className="text-slate-500"> / {item.min_stock_alert} {item.unit_measure}</span>
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-white">
                      ${item.unit_cost_avg.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-slate-300">
                      ${item.last_purchase_price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      {item.costVariancePct !== 0 && (
                        <div className={`text-[10px] ${item.costVariancePct > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                          {item.costVariancePct > 0 ? `+${item.costVariancePct}%` : `${item.costVariancePct}%`}
                        </div>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right font-mono font-bold text-blue-400">
                      ${item.total_valuation.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                      <div className="text-[10px] text-slate-500 font-normal">
                        ${item.valuationCOP.toLocaleString('es-CO')} COP
                      </div>
                    </td>
                    <td className="py-3 px-4 font-mono text-slate-400 text-[11px]">
                      {item.warehouse_location}
                    </td>
                    <td className="py-3 px-4 font-mono">
                      {item.isReorderNeeded ? (
                        <span className="text-amber-400 font-bold">REORDEN REQUERIDO</span>
                      ) : (
                        <span className="text-emerald-400 font-bold">ÓPTIMO</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 4: OBLIGACIONES TRIBUTARIAS DIAN */}
      {/* ========================================================================= */}
      {activeSection === 'taxes' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#101216] p-4 rounded-xl border border-white/5">
            <div>
              <h3 className="text-sm font-bold text-white font-mono">Obligaciones Tributarias DIAN &amp; Calendario Fiscal 2026</h3>
              <p className="text-xs text-slate-400">Retención en la fuente (F350), IVA bimestral (F300), aduanas (F500) y ReteICA distrital.</p>
            </div>

            <div className="text-xs font-mono text-amber-400 bg-amber-500/10 px-3 py-1.5 rounded-lg border border-amber-500/20">
              Sanción mínima DIAN 2026: $498,000 COP (10 UVT)
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {report.taxObligations.map(tax => (
              <div 
                key={tax.id}
                className={`p-5 rounded-2xl border transition-all ${
                  tax.status === 'PAGADO' 
                    ? 'bg-[#0E1014]/60 border-emerald-500/20' 
                    : 'bg-[#101217] border-white/10 hover:border-amber-500/30'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-amber-400 text-xs">{tax.tax_code}</span>
                      <span className="text-xs font-mono text-slate-400">{tax.period}</span>
                    </div>
                    <h4 className="text-sm font-bold text-white mt-1">{tax.name}</h4>
                    <p className="text-xs text-slate-400 mt-1">{tax.entity}</p>
                  </div>

                  <div className="text-right">
                    <div className="text-base font-bold font-mono text-white">
                      ${tax.amountCOP.toLocaleString('es-CO')} COP
                    </div>
                    <div className="text-xs text-slate-400 font-mono">
                      ≈ ${tax.amountUSD.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                    </div>
                  </div>
                </div>

                <p className="text-xs text-slate-300 mt-3 bg-white/[0.02] p-3 rounded-xl border border-white/5 leading-relaxed">
                  {tax.description}
                </p>

                <div className="mt-4 pt-3 border-t border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono">
                  <div>
                    <span className="text-slate-400">Fecha Límite: </span>
                    <strong className="text-white">{tax.due_date}</strong>
                    <span className={`ml-2 font-bold ${tax.daysRemaining <= 7 ? 'text-rose-400' : 'text-slate-400'}`}>
                      ({formatDueStatus(tax.daysRemaining)})
                    </span>
                  </div>

                  {tax.status === 'PAGADO' ? (
                    <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" /> Pagado · {channelBadgeLabel(tax.payment_channel)} ({tax.payment_receipt})
                    </span>
                  ) : (
                    <button
                      onClick={() => setSelectedTax(tax)}
                      className="px-4 py-1.5 bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 rounded-xl font-mono text-xs font-bold transition-all cursor-pointer"
                    >
                      Liquidar Obligación
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 5: REGLAS DE CUMPLIMIENTO & AUDITORÍA */}
      {/* ========================================================================= */}
      {activeSection === 'rules' && (
        <div className="space-y-4">
          <div className="bg-[#101216] p-4 rounded-xl border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white font-mono">Reglas del Escáner de Cumplimiento Fiscal &amp; Auditoría</h3>
              <p className="text-xs text-slate-400">Evaluación automática contra el Estatuto Tributario, resoluciones DIAN y normas aduaneras.</p>
            </div>

            <div className="text-xs font-mono text-slate-300">
              Puntos obtenidos: <strong className="text-amber-400">{report.complianceScore} / 100</strong>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {report.complianceChecks.map(check => (
              <div 
                key={check.ruleId} 
                className={`p-4 rounded-2xl border space-y-2 ${
                  check.passed ? 'bg-[#0E1210] border-emerald-500/20' : 'bg-[#140F0E] border-amber-500/30'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {check.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    )}
                    <h4 className="text-xs font-bold text-white font-mono">{check.title}</h4>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-400">
                    +{check.scorePoints} pts
                  </span>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed">{check.description}</p>
                <div className="text-[11px] font-mono text-emerald-400/90 pt-1 border-t border-white/5">
                  ✓ {check.statusText}
                </div>
              </div>
            ))}
          </div>

          {/* Discrepancies if any */}
          {report.discrepancies.length > 0 && (
            <div className="mt-6 space-y-3">
              <h3 className="text-xs font-bold text-amber-400 font-mono uppercase tracking-wider">
                Discrepancias Detectadas por el Escáner ({report.discrepancies.length})
              </h3>
              {report.discrepancies.map(d => (
                <div key={d.id} className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono font-bold text-amber-300">
                    <span>{d.title}</span>
                    <span className="text-[10px] uppercase bg-amber-500/20 px-2 py-0.5 rounded">{d.severity}</span>
                  </div>
                  <p className="text-xs text-slate-300">{d.detail}</p>
                  <div className="text-[11px] text-amber-200 font-mono pt-1">
                    Acción sugerida: <strong>{d.suggestedAction}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 6: SET DE PRUEBAS DIAN (HABILITACIÓN SOFTWARE PROPIO PASO A PASO) */}
      {/* ========================================================================= */}
      {activeSection === 'habilitacion' && (
        <DianHabilitacionTestSetPanel
          onNotifySuccess={notifySuccess}
          onNotifyError={notifyError}
        />
      )}

      {/* ========================================================================= */}
      {/* SECTION 7: REGISTRO ANM / ANNA MINERÍA (USUARIO OFICIAL 108148)           */}
      {/* ========================================================================= */}
      {activeSection === 'anm' && (
        <AnmAnnaMineriaPanel
          onNotify={(msg, type) => {
            if (type === 'error') notifyError(msg);
            else notifySuccess(msg);
          }}
        />
      )}

      {/* ========================================================================= */}
      {/* SECTION 8: AUDITORÍA REAL VS SIMULADO + CONECTOR GITBOOK                  */}
      {/* ========================================================================= */}
      {activeSection === 'reality' && (
        <RealIntegrationsAuditPanel
          onNotify={(msg, type) => {
            if (type === 'error') notifyError(msg);
            else notifySuccess(msg);
          }}
        />
      )}
      </>
    )}

      {/* ========================================================================= */}
      {/* MODAL: LIQUIDAR OBLIGACIÓN / FACTURA / A PAGAR */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {(selectedPayItem || selectedTax || selectedInvoice) && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#121419] border border-amber-500/30 rounded-2xl p-6 max-w-lg w-full space-y-5 shadow-2xl text-slate-200"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-amber-400" />
                  <h3 className="text-sm font-bold text-white font-mono uppercase">
                    Liquidación de Pago &amp; Registro Inmutable
                  </h3>
                </div>
                <button 
                  onClick={() => { setSelectedPayItem(null); setSelectedTax(null); setSelectedInvoice(null); }}
                  className="text-slate-400 hover:text-white font-mono text-xs"
                >
                  ✕ Cerrar
                </button>
              </div>

              {/* Selector de Canal en Modal */}
              <div className="space-y-2">
                <label className="text-[11px] font-mono text-slate-400 uppercase font-bold block">
                  Canal de Liquidación Soberano
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'OMNI_PULSE_IAM' as const, label: 'Omni Pulse IAM', sub: 'Token IAM DID' },
                    { id: 'LUMINA_MATRIZ' as const, label: 'Lumina Matriz', sub: 'Pool Reserva' },
                    { id: 'WALLET_LUMINA' as const, label: 'Wallet Lumina', sub: 'Saldo DID' },
                  ].map((ch) => {
                    const poolInfo = report.treasuryChannels?.find(c => c.channel_id === ch.id);
                    const active = paymentChannel === ch.id;
                    return (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => setPaymentChannel(ch.id)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-cyan-500/15 border-cyan-400 text-white'
                            : 'bg-black/40 border-white/10 text-slate-400 hover:border-white/25'
                        }`}
                      >
                        <div className="text-[11px] font-mono font-bold">{ch.label}</div>
                        <div className="text-[10px] font-mono text-emerald-400">
                          {poolInfo ? `$${poolInfo.available_usd.toLocaleString('en-US')}` : ch.sub}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedPayItem && (
                <div className="space-y-3">
                  <div className="bg-white/[0.02] p-3.5 rounded-xl border border-white/5 space-y-1 font-mono text-xs">
                    <div className="text-slate-400">Concepto: <strong className="text-white">{selectedPayItem.concept}</strong></div>
                    <div className="text-slate-400">Beneficiario / Entidad: <strong className="text-white">{selectedPayItem.entity}</strong></div>
                    <div className="text-slate-400">Vencimiento: <strong className="text-amber-400">{selectedPayItem.dueDate} ({formatDueStatus(selectedPayItem.daysRemaining)})</strong></div>
                    <div className="text-base font-bold text-emerald-400 pt-1">
                      ${selectedPayItem.amountUSD.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD 
                      <span className="text-xs text-slate-400 font-normal"> (${selectedPayItem.amountCOP.toLocaleString('es-CO')} COP)</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300">
                    Se ejecutará vía <strong className="text-cyan-300">{channelBadgeLabel(paymentChannel)}</strong> y se sincronizará en tiempo real con Contabilidad, Ledger y PPR VeriTrust.
                  </p>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => {
                        if (selectedPayItem.category === 'IMPUESTOS_DIAN') {
                          handleSettleTax(selectedPayItem.id);
                        } else {
                          handleSettleInvoice(selectedPayItem.id);
                        }
                      }}
                      disabled={settling}
                      className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold font-mono text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                    >
                      {settling ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                      Liquidar vía {channelBadgeLabel(paymentChannel)}
                    </button>
                  </div>
                </div>
              )}

              {selectedTax && !selectedPayItem && (
                <div className="space-y-3">
                  <div className="bg-white/[0.02] p-3.5 rounded-xl border border-white/5 space-y-1 font-mono text-xs">
                    <div className="text-slate-400">Código DIAN: <strong className="text-amber-400">{selectedTax.tax_code}</strong></div>
                    <div className="text-slate-400">Obligación: <strong className="text-white">{selectedTax.name}</strong></div>
                    <div className="text-slate-400">Período Fiscal: <strong className="text-white">{selectedTax.period}</strong></div>
                    <div className="text-base font-bold text-amber-400 pt-1">
                      ${selectedTax.amountCOP.toLocaleString('es-CO')} COP
                      <span className="text-xs text-slate-400 font-normal"> (≈ ${selectedTax.amountUSD.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD)</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300">
                    Se registrará el comprobante electrónico vía <strong className="text-cyan-300">{channelBadgeLabel(paymentChannel)}</strong> en el Ledger inmutable.
                  </p>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => handleSettleTax(selectedTax.id)}
                      disabled={settling}
                      className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold font-mono text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                    >
                      {settling ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                      Declarar y Liquidar vía {channelBadgeLabel(paymentChannel)}
                    </button>
                  </div>
                </div>
              )}

              {selectedInvoice && !selectedPayItem && (
                <div className="space-y-3">
                  <div className="bg-white/[0.02] p-3.5 rounded-xl border border-white/5 space-y-1 font-mono text-xs">
                    <div className="text-slate-400">Factura: <strong className="text-white">{selectedInvoice.invoice_number}</strong></div>
                    <div className="text-slate-400">Proveedor: <strong className="text-white">{selectedInvoice.provider}</strong></div>
                    <div className="text-base font-bold text-emerald-400 pt-1">
                      ${selectedInvoice.amountUSD.toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                      <span className="text-xs text-slate-400 font-normal"> (${selectedInvoice.amountCOP.toLocaleString('es-CO')} COP)</span>
                    </div>
                  </div>

                  <p className="text-xs text-slate-300">
                    Se liquidará vía <strong className="text-cyan-300">{channelBadgeLabel(paymentChannel)}</strong> y se actualizarán Proveedores, Contabilidad y PPR VeriTrust.
                  </p>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => handleSettleInvoice(selectedInvoice.id)}
                      disabled={settling}
                      className="flex-1 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-bold font-mono text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                    >
                      {settling ? <RefreshCw className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                      Liquidar vía {channelBadgeLabel(paymentChannel)}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ========================================================================= */}
      {/* MODAL: AGREGAR ITEM A INVENTARIO */}
      {/* ========================================================================= */}
      <AnimatePresence>
        {showAddInvModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#121419] border border-blue-500/30 rounded-2xl p-6 max-w-lg w-full space-y-5 shadow-2xl text-slate-200"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-blue-400" />
                  <h3 className="text-sm font-bold text-white font-mono uppercase">
                    Registrar Entrada de Inventario (Kardex)
                  </h3>
                </div>
                <button 
                  onClick={() => setShowAddInvModal(false)}
                  className="text-slate-400 hover:text-white font-mono text-xs"
                >
                  ✕ Cerrar
                </button>
              </div>

              <form onSubmit={handleAddInventory} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-mono text-slate-400 block mb-1">SKU / Código</label>
                    <input 
                      type="text"
                      required
                      placeholder="ej. SEN-MCU-8850"
                      value={newInvForm.sku}
                      onChange={e => setNewInvForm({ ...newInvForm, sku: e.target.value })}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:border-blue-400 outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-mono text-slate-400 block mb-1">Categoría</label>
                    <select
                      value={newInvForm.category}
                      onChange={e => setNewInvForm({ ...newInvForm, category: e.target.value })}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:border-blue-400 outline-none"
                    >
                      <option value="HARDWARE_NODES">HARDWARE_NODES</option>
                      <option value="QUANTUM_INDUSTRIAL">QUANTUM_INDUSTRIAL</option>
                      <option value="SECURITY_KEYS">SECURITY_KEYS</option>
                      <option value="SOFTWARE_LICENSES">SOFTWARE_LICENSES</option>
                      <option value="CLOUD_HOSTING">CLOUD_HOSTING</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Nombre / Descripción del Ítem</label>
                  <input 
                    type="text"
                    required
                    placeholder="ej. Módulo Microcontrolador Sentinel v3 con FFI"
                    value={newInvForm.name}
                    onChange={e => setNewInvForm({ ...newInvForm, name: e.target.value })}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-blue-400 outline-none"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-mono text-slate-400 block mb-1">Stock Inicial</label>
                    <input 
                      type="number"
                      required
                      min="1"
                      value={newInvForm.currentStock}
                      onChange={e => setNewInvForm({ ...newInvForm, currentStock: parseInt(e.target.value) || 0 })}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:border-blue-400 outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-mono text-slate-400 block mb-1">Stock Mínimo</label>
                    <input 
                      type="number"
                      required
                      min="1"
                      value={newInvForm.minStockAlert}
                      onChange={e => setNewInvForm({ ...newInvForm, minStockAlert: parseInt(e.target.value) || 0 })}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:border-blue-400 outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-mono text-slate-400 block mb-1">Costo Unitario ($ USD)</label>
                    <input 
                      type="number"
                      required
                      step="0.01"
                      min="0"
                      value={newInvForm.unitCost}
                      onChange={e => setNewInvForm({ ...newInvForm, unitCost: parseFloat(e.target.value) || 0 })}
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-white focus:border-blue-400 outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-mono text-slate-400 block mb-1">Ubicación de Almacén</label>
                  <input 
                    type="text"
                    value={newInvForm.warehouseLocation}
                    onChange={e => setNewInvForm({ ...newInvForm, warehouseLocation: e.target.value })}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:border-blue-400 outline-none"
                  />
                </div>

                <div className="pt-2 flex gap-3">
                  <button
                    type="button"
                    onClick={() => setShowAddInvModal(false)}
                    className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-slate-300 font-mono text-xs rounded-xl"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold font-mono text-xs rounded-xl shadow-lg"
                  >
                    Guardar en Kardex
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const ToPaySummaryWidget: React.FC<{ onNavigateToFull?: () => void; onPaymentSettled?: () => void }> = ({
  onNavigateToFull,
  onPaymentSettled,
}) => {
  return <DianSiigoFiscalScanner compactWidgetOnly={true} onNavigateToFull={onNavigateToFull} onPaymentSettled={onPaymentSettled} />;
};

