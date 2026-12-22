import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  Download,
  ExternalLink,
  FileCheck2,
  FileText,
  History,
  Lock,
  Plus,
  QrCode,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

interface PprVeriTrustPanelProps {
  onPaymentSettled?: () => void;
  syncVersion?: number;
}

const PPR_STATES = [
  'BORRADOR',
  'DOCUMENTADO',
  'VALIDADO',
  'APROBADO',
  'PAGADO',
  'CONCILIADO',
  'AUDITADO',
  'CERRADO',
] as const;

const PAYMENT_MODES = [
  { value: 'TRANSFERENCIA', label: 'Transferencia Bancaria (ACH / PSE / SWIFT)' },
  { value: 'COMPENSACION', label: 'Compensación / Cruce de Cartera' },
  { value: 'CAJA', label: 'Caja Menor / Efectivo Soportado' },
  { value: 'CRIPTO', label: 'Liquidación On-Chain (Solana / USDC)' },
  { value: 'INTERNO', label: 'Movimiento Interno Contable' },
] as const;

const RACI_ROLES = ['SUPER_ADMIN', 'AUDITOR', 'TESORERIA', 'COMPRAS', 'CONSULTA'] as const;
type RaciRole = (typeof RACI_ROLES)[number];

const EVIDENCE_TYPES = [
  { value: 'EGRESO_CONTABLE', label: 'Egreso Contable Siigo (10 pts)' },
  { value: 'COMPROBANTE_PAGO', label: 'Comprobante de Pago / ACH / TxHash (10 pts)' },
  { value: 'EXTRACTO_BANCARIO', label: 'Extracto Bancario Conciliado (5 pts)' },
  { value: 'XML_FE', label: 'XML UBL 2.1 Firmado DIAN (15 pts)' },
  { value: 'ACTA_AUDITORIA', label: 'Acta / Dictamen de Auditoría (5 pts)' },
  { value: 'FACTURA_PDF', label: 'Factura Electrónica PDF (10 pts)' },
  { value: 'CUFE_DIAN', label: 'Validación CUFE DIAN (15 pts)' },
  { value: 'ORDEN_COMPRA', label: 'Orden de Compra (10 pts)' },
  { value: 'REMISION', label: 'Remisión de Almacén (10 pts)' },
  { value: 'INVENTARIO_SKU', label: 'Ingreso Inventario SKU (10 pts)' },
  { value: 'BLOCKCHAIN_SETTLEMENT', label: 'Liquidación On-Chain Lumina Bridge (10 pts)' },
] as const;

function formatCOP(amount: number) {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

function getRiskColor(score: number) {
  if (score >= 90) return { text: 'text-emerald-300', bar: 'bg-emerald-500', border: 'border-emerald-500/35 bg-emerald-500/10' };
  if (score >= 70) return { text: 'text-cyan-300', bar: 'bg-cyan-500', border: 'border-cyan-500/35 bg-cyan-500/10' };
  if (score >= 40) return { text: 'text-amber-300', bar: 'bg-amber-500', border: 'border-amber-500/35 bg-amber-500/10' };
  return { text: 'text-rose-300', bar: 'bg-rose-500', border: 'border-rose-500/35 bg-rose-500/10' };
}

export const PprVeriTrustPanel: React.FC<PprVeriTrustPanelProps> = ({ onPaymentSettled, syncVersion = 0 }) => {
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [records, setRecords] = useState<any[]>([]);
  const [kpis, setKpis] = useState<any>(null);
  const [availableInvoices, setAvailableInvoices] = useState<any[]>([]);
  const [selectedId, setSelectedId] = useState<string>('');
  const [expediente, setExpediente] = useState<any>(null);

  // Active governance identity
  const [actorRole, setActorRole] = useState<RaciRole>('SUPER_ADMIN');
  const [actorName, setActorName] = useState('jhoanacabana16@gmail.com');

  // Feedback banner
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | 'warning'; text: string } | null>(null);

  // Evidence registration form
  const [evType, setEvType] = useState<string>('EGRESO_CONTABLE');
  const [evTitle, setEvTitle] = useState('');
  const [evRef, setEvRef] = useState('');
  const [evIssuer, setEvIssuer] = useState('Siigo / Tesorería Lumina');
  const [evDate, setEvDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [evFileName, setEvFileName] = useState('');
  const [evDigest, setEvDigest] = useState('');
  const [evPaymentMode, setEvPaymentMode] = useState<string>('TRANSFERENCIA');
  const [evNotes, setEvNotes] = useState('');

  // RACI approval comment
  const [approvalComment, setApprovalComment] = useState('');

  // Create PPR modal & QR modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newInvoiceId, setNewInvoiceId] = useState('');
  const [newRemissionRef, setNewRemissionRef] = useState('');
  const [showQrModal, setShowQrModal] = useState(false);
  const [publicVerifyCheck, setPublicVerifyCheck] = useState<any>(null);

  const loadList = useCallback(async (keepSelected?: string) => {
    try {
      const res = await fetch('/api/v1/ppr');
      const data = await res.json();
      if (!data.success) throw new Error(data.error || 'Error cargando registros PPR.');
      setRecords(data.records || []);
      setKpis(data.kpis || null);
      setAvailableInvoices(data.availableInvoices || []);
      if (data.availableInvoices?.length && !newInvoiceId) {
        setNewInvoiceId(data.availableInvoices[0].id);
      }

      const targetId =
        keepSelected ||
        selectedId ||
        data.records?.find((r: any) => r.invoice_number === 'FAC-ELEC-2026-401')?.id ||
        data.records?.[0]?.id ||
        '';
      if (targetId) {
        setSelectedId(targetId);
      }
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, [selectedId, newInvoiceId]);

  const loadExpediente = useCallback(async (id: string) => {
    if (!id) return;
    try {
      const res = await fetch(`/api/v1/ppr/${encodeURIComponent(id)}`);
      const data = await res.json();
      if (data.success) {
        setExpediente(data.expediente);
      }
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message });
    }
  }, []);

  useEffect(() => {
    loadList();
  }, [loadList, syncVersion]);

  useEffect(() => {
    if (selectedId) {
      loadExpediente(selectedId);
    }
  }, [selectedId, loadExpediente, syncVersion]);

  const record = expediente?.record;
  const scoreDetails = expediente?.scoreDetails;
  const matrix = expediente?.reconciliationMatrix;
  const approvals = expediente?.approvals || [];
  const evidences = expediente?.evidences || [];
  const timeline = expediente?.auditTimeline || [];

  const verificationUrl = useMemo(() => {
    if (!record?.veritrust_id) return '';
    return `${window.location.origin}/verify/${record.veritrust_id}`;
  }, [record?.veritrust_id]);

  const handleFileDigest = async (file: File | null) => {
    if (!file) return;
    setEvFileName(file.name);
    try {
      const buf = await file.arrayBuffer();
      const hashBuf = await crypto.subtle.digest('SHA-256', buf);
      const hex = Array.from(new Uint8Array(hashBuf))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
      setEvDigest(hex);
    } catch {
      setEvDigest(`${file.name}:${file.size}:${file.lastModified}`);
    }
  };

  const handleAttachEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!record) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/ppr/${encodeURIComponent(record.id)}/evidence`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          evidenceType: evType,
          title: evTitle || undefined,
          referenceCode: evRef,
          issuerEntity: evIssuer,
          evidenceDate: evDate,
          fileName: evFileName || undefined,
          rawContentDigest: evDigest || undefined,
          paymentMode: evType === 'COMPROBANTE_PAGO' ? evPaymentMode : undefined,
          notes: evNotes,
          verified: true,
          actorName,
          actorRole,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'No se pudo registrar la evidencia.');
      }
      setExpediente(data.expediente);
      setEvTitle('');
      setEvRef('');
      setEvFileName('');
      setEvDigest('');
      setEvNotes('');
      await loadList(record.id);
      setFeedback({
        type: 'success',
        text: `Evidencia ${evType} registrada con SHA-256 (${data.fileHashSha256.slice(0, 14)}...). Puntaje actualizado a ${data.expediente.record.audit_score}/100.`,
      });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const handleApproveStage = async (stage: 'COMPRAS' | 'TESORERIA' | 'AUDITORIA', decision: 'APROBADO' | 'OBSERVADO') => {
    if (!record) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/ppr/${encodeURIComponent(record.id)}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          stage,
          decision,
          comment: approvalComment || `Dictamen ${decision} en etapa ${stage}`,
          actorName,
          actorRole,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'No se pudo registrar la aprobación.');
      }
      setExpediente(data.expediente);
      setApprovalComment('');
      await loadList(record.id);
      setFeedback({
        type: decision === 'APROBADO' ? 'success' : 'warning',
        text: `Firma RACI ${stage}: ${decision} registrada (Hash ${data.signatureHash.slice(0, 12)}...).`,
      });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const handleTransitionState = async (targetState: string) => {
    if (!record) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/v1/ppr/${encodeURIComponent(record.id)}/state`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetState,
          actorName,
          actorRole,
          reason: `Avance de flujo PPR hacia ${targetState}`,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || `Transición rechazada hacia ${targetState}.`);
      }
      setExpediente(data.expediente);
      await loadList(record.id);
      if (targetState === 'PAGADO' || targetState === 'CONCILIADO') {
        onPaymentSettled?.();
      }
      setFeedback({
        type: 'success',
        text: `Estado actualizado de ${data.previousState} a ${data.newState}. Anclado al Ledger (${data.ledgerHash?.slice(0, 12) || 'OK'}...).`,
      });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const handleCreatePpr = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newInvoiceId) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch('/api/v1/ppr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invoiceId: newInvoiceId,
          actorName,
          actorRole,
          warehouseRemissionRef: newRemissionRef || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'No se pudo crear el PPR.');
      }
      const created = data.expediente;
      setShowCreateModal(false);
      setNewRemissionRef('');
      await loadList(created.record.id);
      setSelectedId(created.record.id);
      setExpediente(created);
      setFeedback({
        type: 'success',
        text: `Expediente ${created.record.ppr_code} creado para factura ${created.record.invoice_number}.`,
      });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message });
    } finally {
      setBusy(false);
    }
  };

  const handleOpenQrVerification = async () => {
    if (!record) return;
    setShowQrModal(true);
    try {
      const res = await fetch(`/verify/${encodeURIComponent(record.veritrust_id)}?format=json`);
      const data = await res.json();
      setPublicVerifyCheck(data);
    } catch (err: any) {
      setPublicVerifyCheck({ valid: false, error: err.message });
    }
  };

  const handleExportPdf = () => {
    if (!record || !scoreDetails) return;
    const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

    doc.setFillColor(12, 15, 22);
    doc.rect(0, 0, 210, 34, 'F');
    doc.setTextColor(251, 191, 36);
    doc.setFontSize(14);
    doc.text('LUMINA VERITRUST — COMPROBANTE AUDITABLE DE PAGO (PPR)', 14, 14);
    doc.setTextColor(226, 232, 240);
    doc.setFontSize(9.5);
    doc.text(`PPR: ${record.ppr_code}   |   VeriTrust ID: ${record.veritrust_id}   |   Estado: ${record.status}`, 14, 21);
    doc.text(`Tesoreria: ${record.treasury_payment_status}   |   Auditability Score: ${record.audit_score}/100 (${record.risk_band})`, 14, 27);

    autoTable(doc, {
      startY: 40,
      theme: 'grid',
      headStyles: { fillColor: [23, 30, 44], textColor: [248, 250, 252], fontSize: 9 },
      bodyStyles: { fontSize: 8.5 },
      head: [['Campo Fiscal / Tesorería', 'Valor Verificado en Expediente']],
      body: [
        ['Proveedor / Emisor', `${record.supplier_name} (NIT ${record.supplier_nit})`],
        ['Factura Electrónica / Proyecto', `${record.invoice_number} · ${record.project_id || 'N/A'}`],
        ['CUFE DIAN', record.cufe || 'No registrado'],
        ['Valor Bruto / ReteFuente / Neto', `${formatCOP(record.gross_amount)} · ReteFuente -${formatCOP(record.retefuente_amount)} · Neto ${formatCOP(record.net_payable)}`],
        ['Inventario / Remisión', `SKU ${record.matched_inventory_sku || 'N/A'} · Remisión ${record.warehouse_remission_ref || 'NO REGISTRADA'}`],
        ['Egreso Contable Siigo', record.siigo_egreso_number || 'NO EVIDENCIADO — Pendiente soporte contable'],
        ['Comprobante Bancario / Pago', record.payment_reference ? `${record.payment_mode || ''} · ${record.payment_reference} (${record.payment_date || ''})` : 'NO EVIDENCIADO — Sin soporte bancario/TxHash'],
        ['Extracto Bancario Conciliado', record.bank_extract_ref || 'NO EVIDENCIADO — Sin extracto bancario'],
        ['Hash SHA-256 Expediente', record.document_hash],
        ['URL Verificación Pública', verificationUrl],
      ],
    });

    const afterMetaY = (doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 8 : 135;

    autoTable(doc, {
      startY: afterMetaY,
      theme: 'striped',
      headStyles: { fillColor: [23, 30, 44], fontSize: 8.5 },
      bodyStyles: { fontSize: 8 },
      head: [['Evidencia (Matriz 100 pts)', 'Estado', 'Referencia', 'Peso']],
      body: scoreDetails.breakdown.map((b: any) => [
        b.label,
        b.verified ? 'VERIFICADA' : 'FALTANTE',
        b.referenceCode || '—',
        `${b.earned}/${b.weight}`,
      ]),
    });

    const footerY = Math.min(278, ((doc as any).lastAutoTable?.finalY || 240) + 10);
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(
      record.treasury_payment_status === 'NO_EVIDENCIADO'
        ? 'ADVERTENCIA DE AUDITORIA: Este comprobante certifica validacion documental y/o inventario, pero NO certifica salida bancaria de fondos.'
        : 'CERTIFICACION VERITRUST: Expediente con soportes probatorios verificados y anclados criptograficamente.',
      14,
      footerY
    );

    doc.save(`${record.ppr_code}_${record.invoice_number}.pdf`);
  };

  if (loading) {
    return (
      <div className="p-8 rounded-2xl bg-[#111318] border border-white/10 text-center text-slate-400 text-sm">
        Cargando Registro Probatorio de Pago (PPR) VeriTrust...
      </div>
    );
  }

  const currentStateIdx = record ? PPR_STATES.indexOf(record.status) : 0;
  const nextState = currentStateIdx >= 0 && currentStateIdx < PPR_STATES.length - 1 ? PPR_STATES[currentStateIdx + 1] : null;
  const riskStyle = getRiskColor(record?.audit_score || 0);

  return (
    <div className="space-y-6">
      {/* Top Governance & KPIs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-[#111318] border border-white/10">
            <p className="text-[11px] text-slate-400">Expedientes PPR</p>
            <p className="text-xl font-bold text-white mt-1">{kpis?.totalPpr ?? records.length}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Cerrados: {kpis?.closedCount ?? 0}</p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#111318] border border-white/10">
            <p className="text-[11px] text-slate-400">Auditabilidad Media</p>
            <p className="text-xl font-bold text-amber-300 mt-1">{kpis?.avgAuditScore ?? 0}/100</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Matriz 10 controles</p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#111318] border border-white/10">
            <p className="text-[11px] text-slate-400">Pagos con Soporte Real</p>
            <p className="text-xl font-bold text-emerald-300 mt-1">{kpis?.evidencedPaymentsCount ?? 0}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Banco / Tx / Egreso</p>
          </div>
          <div className="p-3.5 rounded-xl bg-[#111318] border border-rose-500/25">
            <p className="text-[11px] text-rose-300">Brecha Probatoria</p>
            <p className="text-xl font-bold text-rose-400 mt-1">{kpis?.missingBankSupportCount ?? 0}</p>
            <p className="text-[11px] text-slate-500 mt-0.5">Sin soporte bancario</p>
          </div>
        </div>

        <div className="lg:col-span-4 p-3.5 rounded-xl bg-[#111318] border border-white/10 flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-400">Rol RACI Activo</span>
            <select
              value={actorRole}
              onChange={(e) => setActorRole(e.target.value as RaciRole)}
              className="bg-[#0a0c10] border border-white/15 rounded-lg px-2.5 py-1 text-xs text-amber-300 font-semibold focus:outline-none"
            >
              {RACI_ROLES.map((role) => (
                <option key={role} value={role}>
                  {role}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={actorName}
              onChange={(e) => setActorName(e.target.value)}
              placeholder="Operador responsable"
              className="flex-1 bg-[#0a0c10] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowCreateModal(true)}
              disabled={availableInvoices.length === 0 || actorRole === 'CONSULTA'}
              className="px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40 cursor-pointer shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              Nuevo PPR
            </button>
          </div>
        </div>
      </div>

      {/* Feedback alert */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-start justify-between gap-3 ${
            feedback.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200'
              : feedback.type === 'warning'
              ? 'bg-amber-500/10 border-amber-500/35 text-amber-200'
              : 'bg-rose-500/10 border-rose-500/35 text-rose-200'
          }`}
        >
          <div className="flex items-start gap-2">
            {feedback.type === 'error' ? (
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button type="button" onClick={() => setFeedback(null)} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Record Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
        {records.map((item) => {
          const active = item.id === record?.id;
          const unpaid = item.treasury_payment_status === 'NO_EVIDENCIADO';
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setSelectedId(item.id)}
              className={`px-3.5 py-2.5 rounded-xl border text-left transition-colors shrink-0 min-w-[250px] cursor-pointer ${
                active
                  ? 'bg-amber-500/10 border-amber-500/45 text-white'
                  : 'bg-[#111318] border-white/10 text-slate-300 hover:border-white/25'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono font-bold text-amber-300">{item.ppr_code}</span>
                <span className="text-[11px] font-semibold px-1.5 py-0.5 rounded bg-white/5 text-slate-200">
                  {item.status}
                </span>
              </div>
              <p className="text-xs font-medium truncate mt-1">
                {item.invoice_number} · {item.supplier_name}
              </p>
              <div className="flex items-center justify-between text-[11px] mt-1.5">
                <span className={unpaid ? 'text-rose-300' : 'text-emerald-300'}>
                  {unpaid ? 'Pago NO EVIDENCIADO' : item.treasury_payment_status}
                </span>
                <span className="text-slate-400 font-mono">{item.audit_score}/100</span>
              </div>
            </button>
          );
        })}
      </div>

      {record && (
        <div className="space-y-6">
          {/* Header Card */}
          <div className="p-5 rounded-2xl bg-[#111318] border border-white/10 space-y-4">
            <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-mono px-2 py-0.5 rounded bg-white/5 border border-white/10 text-slate-300">
                    {record.veritrust_id}
                  </span>
                  <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-cyan-500/15 border border-cyan-500/35 text-cyan-200">
                    DIAN: {record.dian_status}
                  </span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded border ${
                      record.treasury_payment_status === 'NO_EVIDENCIADO'
                        ? 'bg-rose-500/15 border-rose-500/40 text-rose-200'
                        : 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200'
                    }`}
                  >
                    Tesorería: {record.treasury_payment_status === 'NO_EVIDENCIADO' ? 'PAGO BANCARIO NO EVIDENCIADO' : record.treasury_payment_status}
                  </span>
                  {record.status === 'CERRADO' && (
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/45 text-emerald-200 flex items-center gap-1">
                      <Lock className="w-3 h-3" /> INMUTABLE
                    </span>
                  )}
                </div>
                <h3 className="text-xl font-bold text-white mt-2">
                  {record.invoice_number} — {record.supplier_name}
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  NIT {record.supplier_nit} · Proyecto {record.project_id || 'N/A'} · Bruto{' '}
                  <span className="text-slate-200 font-semibold">{formatCOP(record.gross_amount)}</span> ({record.currency}) · ReteFuente{' '}
                  <span className="text-amber-300">-{formatCOP(record.retefuente_amount)}</span> · Neto a Pagar{' '}
                  <span className="text-emerald-300 font-semibold">{formatCOP(record.net_payable)}</span>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleOpenQrVerification}
                  className="px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/35 text-cyan-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <QrCode className="w-4 h-4" />
                  Verificar QR
                </button>
                <button
                  type="button"
                  onClick={handleExportPdf}
                  className="px-3.5 py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-200 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Comprobante PDF
                </button>
                <button
                  type="button"
                  onClick={() => loadExpediente(record.id)}
                  className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 cursor-pointer"
                  title="Recargar expediente"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Honest Warning Callout when payment is not evidenced */}
            {record.treasury_payment_status === 'NO_EVIDENCIADO' && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 text-xs text-amber-100">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-amber-300">
                    Distinción Probatoria Obligatoria — Sin Soporte Bancario ni Egreso Contable
                  </p>
                  <p className="text-amber-100/85 mt-0.5">
                    Esta factura cuenta con validación documental/CUFE e ingreso de almacén ({record.matched_inventory_sku || 'SKU'}), pero aún{' '}
                    <strong>NO tiene comprobante bancario, número de egreso Siigo ni extracto conciliado</strong>. El motor VeriTrust bloquea el paso a{' '}
                    <span className="font-mono">PAGADO</span> hasta registrar evidencia real.
                  </p>
                </div>
              </div>
            )}

            {/* 8-State Workflow Stepper */}
            <div className="pt-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-slate-300">Flujo Probatorio Estricto (8 Estados)</span>
                {nextState && record.status !== 'CERRADO' && (
                  <button
                    type="button"
                    disabled={busy || actorRole === 'CONSULTA'}
                    onClick={() => handleTransitionState(nextState)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-200 text-xs font-semibold flex items-center gap-1.5 disabled:opacity-40 cursor-pointer"
                  >
                    <span>Avanzar a {nextState}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5">
                {PPR_STATES.map((st, idx) => {
                  const isCurrent = st === record.status;
                  const isDone = idx < currentStateIdx;
                  return (
                    <div
                      key={st}
                      className={`px-2.5 py-2 rounded-lg border text-[11px] font-mono text-center ${
                        isCurrent
                          ? 'bg-amber-500/20 border-amber-400 text-amber-200 font-bold'
                          : isDone
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                          : 'bg-[#0a0c10] border-white/10 text-slate-500'
                      }`}
                    >
                      {st}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Score + Tripartite Reconciliation Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Auditability Score (100 pts) */}
            <div className="xl:col-span-5 p-5 rounded-2xl bg-[#111318] border border-white/10 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-400">Auditability Score</p>
                  <h4 className="text-lg font-bold text-white">Puntaje Probatorio (0–100)</h4>
                </div>
                <div className={`px-3 py-1.5 rounded-xl border text-right ${riskStyle.border}`}>
                  <span className={`text-xl font-extrabold font-mono ${riskStyle.text}`}>
                    {scoreDetails?.score ?? 0}/100
                  </span>
                  <p className={`text-[10px] font-semibold ${riskStyle.text}`}>{scoreDetails?.riskLabel}</p>
                </div>
              </div>

              <div className="w-full h-2.5 rounded-full bg-white/5 overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${riskStyle.bar}`}
                  style={{ width: `${Math.min(100, Number(scoreDetails?.score || 0))}%` }}
                />
              </div>

              <div className="space-y-1.5 max-h-[340px] overflow-y-auto pr-1 custom-scrollbar">
                {(scoreDetails?.breakdown || []).map((b: any) => (
                  <div
                    key={b.type}
                    className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs ${
                      b.verified
                        ? 'bg-emerald-500/5 border-emerald-500/25 text-slate-200'
                        : 'bg-[#0a0c10] border-white/10 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      {b.verified ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-400/80 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="font-medium truncate">{b.label}</p>
                        {b.referenceCode && (
                          <p className="text-[11px] font-mono text-slate-400 truncate">{b.referenceCode}</p>
                        )}
                      </div>
                    </div>
                    <span className="font-mono text-xs shrink-0">
                      {b.earned}/{b.weight}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tripartite Matrix + RACI Approvals */}
            <div className="xl:col-span-7 space-y-5">
              <div className="p-5 rounded-2xl bg-[#111318] border border-white/10 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-bold text-white flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-cyan-400" />
                    Matriz Tripartita (Factura ↔ Egreso Siigo ↔ Banco)
                  </h4>
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-lg border ${
                      matrix?.tripartiteMatched
                        ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                        : 'bg-amber-500/15 border-amber-500/35 text-amber-200'
                    }`}
                  >
                    {matrix?.tripartiteMatched ? 'CONCILIACIÓN COMPLETA' : 'CRUCE PARCIAL / PENDIENTE'}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    matrix?.facturaFiscal,
                    matrix?.almacenInventario,
                    matrix?.egresoContable,
                    matrix?.soportePago,
                    matrix?.conciliacionBancaria,
                    matrix?.liquidacionBlockchain,
                  ]
                    .filter(Boolean)
                    .map((cell: any, i: number) => (
                      <div
                        key={i}
                        className={`p-3 rounded-xl border text-xs ${
                          cell.verified
                            ? 'bg-emerald-500/5 border-emerald-500/25'
                            : 'bg-rose-500/5 border-rose-500/25'
                        }`}
                      >
                        <div className="flex items-center gap-2 font-semibold text-white">
                          {cell.verified ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
                          )}
                          <span className="truncate">{cell.label}</span>
                        </div>
                        <p className="text-slate-400 mt-1 leading-relaxed">{cell.detail}</p>
                      </div>
                    ))}
                </div>
              </div>

              {/* RACI Approvals */}
              <div className="p-5 rounded-2xl bg-[#111318] border border-white/10 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <h4 className="text-base font-bold text-white flex items-center gap-2">
                    <ClipboardCheck className="w-4 h-4 text-amber-400" />
                    Firmas & Aprobaciones RACI
                  </h4>
                  <input
                    type="text"
                    value={approvalComment}
                    onChange={(e) => setApprovalComment(e.target.value)}
                    placeholder="Observación de aprobación (opcional)"
                    className="bg-[#0a0c10] border border-white/10 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 sm:w-72 focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {(['COMPRAS', 'TESORERIA', 'AUDITORIA'] as const).map((stage) => {
                    const latest = [...approvals].reverse().find((a: any) => a.stage === stage);
                    const isApproved = latest?.decision === 'APROBADO';
                    return (
                      <div key={stage} className="p-3 rounded-xl bg-[#0a0c10] border border-white/10 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-slate-200">{stage}</span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded ${
                              isApproved
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : latest
                                ? 'bg-amber-500/15 text-amber-300'
                                : 'bg-white/5 text-slate-400'
                            }`}
                          >
                            {latest ? latest.decision : 'PENDIENTE'}
                          </span>
                        </div>
                        {latest && (
                          <p className="text-[11px] text-slate-400 line-clamp-2" title={latest.comment}>
                            {latest.actor_name} · {latest.comment}
                          </p>
                        )}
                        {record.status !== 'CERRADO' && (
                          <div className="flex gap-1.5 pt-1">
                            <button
                              type="button"
                              disabled={busy || actorRole === 'CONSULTA'}
                              onClick={() => handleApproveStage(stage, 'APROBADO')}
                              className="flex-1 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-200 text-[11px] font-semibold disabled:opacity-40 cursor-pointer"
                            >
                              Aprobar
                            </button>
                            <button
                              type="button"
                              disabled={busy || actorRole === 'CONSULTA'}
                              onClick={() => handleApproveStage(stage, 'OBSERVADO')}
                              className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-amber-200 text-[11px] disabled:opacity-40 cursor-pointer"
                            >
                              Observar
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Evidence Upload + Ledger & Audit Timeline */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
            {/* Attach Evidence Form */}
            <form
              onSubmit={handleAttachEvidence}
              className="xl:col-span-5 p-5 rounded-2xl bg-[#111318] border border-white/10 space-y-3"
            >
              <h4 className="text-base font-bold text-white flex items-center gap-2">
                <Upload className="w-4 h-4 text-amber-400" />
                Registrar Evidencia Probatoria Real
              </h4>
              <p className="text-xs text-slate-400">
                Cada soporte ingresado calcula su huella SHA-256 en el servidor y actualiza el puntaje VeriTrust sin fabricar datos bancarios.
              </p>

              <div className="space-y-2.5">
                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Tipo de Evidencia</label>
                  <select
                    value={evType}
                    onChange={(e) => setEvType(e.target.value)}
                    disabled={record.status === 'CERRADO'}
                    className="w-full bg-[#0a0c10] border border-white/15 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                  >
                    {EVIDENCE_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                {evType === 'COMPROBANTE_PAGO' && (
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Modalidad Real de Pago</label>
                    <select
                      value={evPaymentMode}
                      onChange={(e) => setEvPaymentMode(e.target.value)}
                      className="w-full bg-[#0a0c10] border border-white/15 rounded-lg px-3 py-2 text-xs text-amber-200 focus:outline-none"
                    >
                      {PAYMENT_MODES.map((m) => (
                        <option key={m.value} value={m.value}>
                          {m.label}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Referencia / Comprobante *</label>
                    <input
                      type="text"
                      required
                      value={evRef}
                      onChange={(e) => setEvRef(e.target.value)}
                      placeholder={
                        evType === 'EGRESO_CONTABLE'
                          ? 'Ej. CE-SIIGO-2026-0419'
                          : evType === 'COMPROBANTE_PAGO'
                          ? 'Ej. ACH-BANCOL-991824'
                          : 'Ej. REF-DOC-001'
                      }
                      className="w-full bg-[#0a0c10] border border-white/15 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Fecha Documento</label>
                    <input
                      type="date"
                      value={evDate}
                      onChange={(e) => setEvDate(e.target.value)}
                      className="w-full bg-[#0a0c10] border border-white/15 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Entidad Emisora</label>
                    <input
                      type="text"
                      value={evIssuer}
                      onChange={(e) => setEvIssuer(e.target.value)}
                      placeholder="Ej. Bancolombia / Siigo"
                      className="w-full bg-[#0a0c10] border border-white/15 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-slate-400 block mb-1">Archivo Soporte (Hash SHA-256)</label>
                    <input
                      type="file"
                      onChange={(e) => handleFileDigest(e.target.files?.[0] || null)}
                      className="w-full text-[11px] text-slate-300 file:mr-2 file:py-1.5 file:px-2.5 file:rounded-lg file:border-0 file:bg-white/10 file:text-slate-200 cursor-pointer"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] text-slate-400 block mb-1">Título / Notas de Verificación</label>
                  <input
                    type="text"
                    value={evNotes}
                    onChange={(e) => setEvNotes(e.target.value)}
                    placeholder="Detalle del soporte registrado para auditoría..."
                    className="w-full bg-[#0a0c10] border border-white/15 rounded-lg px-3 py-2 text-xs text-white focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy || record.status === 'CERRADO' || actorRole === 'CONSULTA'}
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors disabled:opacity-40 cursor-pointer"
                >
                  {record.status === 'CERRADO' ? 'Expediente Cerrado (Inmutable)' : 'Sellar y Registrar Evidencia SHA-256'}
                </button>
              </div>
            </form>

            {/* Evidence Vault + Cryptographic Audit Log */}
            <div className="xl:col-span-7 p-5 rounded-2xl bg-[#111318] border border-white/10 space-y-4">
              <div>
                <h4 className="text-base font-bold text-white flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-emerald-400" />
                  Bóveda de Evidencias & Hash del Expediente
                </h4>
                <div className="mt-2 p-2.5 rounded-xl bg-[#0a0c10] border border-cyan-500/25 font-mono text-[11px] text-cyan-200 break-all">
                  <span className="text-slate-400">SHA-256 Expediente: </span>
                  {record.document_hash}
                </div>
              </div>

              <div className="space-y-2 max-h-[210px] overflow-y-auto pr-1 custom-scrollbar">
                {evidences.map((ev: any) => (
                  <div key={ev.id} className="p-2.5 rounded-xl bg-[#0a0c10] border border-white/10 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-white flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-amber-400" />
                        {ev.title}
                      </span>
                      <span className="text-[11px] font-mono text-emerald-300">{ev.reference_code}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-0.5">{ev.notes}</p>
                    <p className="text-[10px] font-mono text-slate-500 mt-1 truncate">
                      SHA-256: {ev.file_hash_sha256} · {ev.issuer_entity} · {ev.evidence_date}
                    </p>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-white/10">
                <h5 className="text-xs font-bold text-slate-300 mb-2 flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-cyan-400" />
                  Bitácora Inmutable de Auditoría ({timeline.length})
                </h5>
                <div className="space-y-1.5 max-h-[170px] overflow-y-auto pr-1 custom-scrollbar">
                  {timeline.map((log: any) => (
                    <div key={log.id} className="p-2 rounded-lg bg-[#0a0c10] border border-white/5 text-[11px]">
                      <div className="flex items-center justify-between text-slate-300">
                        <span className="font-mono font-semibold text-cyan-300">{log.action}</span>
                        <span className="text-slate-500">{log.created_at?.slice(0, 19).replace('T', ' ')}</span>
                      </div>
                      <p className="text-slate-400 mt-0.5">
                        {log.actor_name} ({log.actor_role})
                        {log.new_state ? ` · ${log.previous_state || 'INIT'} → ${log.new_state}` : ''}
                      </p>
                      <p className="text-[10px] font-mono text-slate-500 truncate">Hash Evento: {log.event_hash}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create PPR Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleCreatePpr}
            className="max-w-md w-full rounded-2xl bg-[#111318] border border-white/15 p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-base font-bold text-white">Crear Expediente PPR</h4>
              <button type="button" onClick={() => setShowCreateModal(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Factura Electrónica a Auditar</label>
              <select
                value={newInvoiceId}
                onChange={(e) => setNewInvoiceId(e.target.value)}
                className="w-full bg-[#0a0c10] border border-white/15 rounded-lg px-3 py-2 text-xs text-white"
              >
                {availableInvoices.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    {inv.invoice_number} — {inv.provider} ({inv.amount} {inv.currency})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Referencia Remisión Almacén (opcional)</label>
              <input
                type="text"
                value={newRemissionRef}
                onChange={(e) => setNewRemissionRef(e.target.value)}
                placeholder="Ej. REM-2026-104"
                className="w-full bg-[#0a0c10] border border-white/15 rounded-lg px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="px-3.5 py-2 rounded-lg bg-white/5 text-xs text-slate-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={busy || !newInvoiceId}
                className="px-4 py-2 rounded-lg bg-amber-500 text-slate-950 font-bold text-xs cursor-pointer"
              >
                Inicializar PPR
              </button>
            </div>
          </form>
        </div>
      )}

      {/* QR Verification Modal */}
      {showQrModal && record && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-lg w-full rounded-2xl bg-[#111318] border border-white/15 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-cyan-300">Verificación Pública VeriTrust</p>
                <h4 className="text-lg font-bold text-white">{record.veritrust_id}</h4>
              </div>
              <button type="button" onClick={() => setShowQrModal(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-5 bg-[#0a0c10] border border-white/10 rounded-xl p-4">
              <div className="bg-white p-3 rounded-xl shrink-0">
                <QRCodeSVG value={verificationUrl} size={136} level="M" />
              </div>
              <div className="space-y-2 min-w-0 text-xs">
                <p className="text-slate-300">
                  El código QR contiene exclusivamente la URL de verificación criptográfica pública:
                </p>
                <p className="font-mono text-cyan-300 break-all">{verificationUrl}</p>
                <a
                  href={verificationUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 font-semibold"
                >
                  Abrir Página Pública de Verificación <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            {publicVerifyCheck && (
              <pre className="p-3 rounded-xl bg-[#07090d] border border-white/10 text-[11px] font-mono text-slate-300 max-h-52 overflow-auto custom-scrollbar">
                {JSON.stringify(
                  {
                    valid: publicVerifyCheck.valid,
                    documentType: publicVerifyCheck.documentType,
                    veritrustId: publicVerifyCheck.veritrustId,
                    invoiceNumber: publicVerifyCheck.invoiceNumber,
                    status: publicVerifyCheck.status,
                    treasuryPaymentStatus: publicVerifyCheck.treasuryPaymentStatus,
                    auditScore: publicVerifyCheck.auditScore,
                    hash: publicVerifyCheck.hash,
                    timestamp: publicVerifyCheck.timestamp,
                  },
                  null,
                  2
                )}
              </pre>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
