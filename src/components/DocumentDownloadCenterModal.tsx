import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Download, 
  Award, 
  Receipt, 
  ShieldCheck, 
  Coins, 
  Table, 
  X, 
  CheckCircle2, 
  Sparkles, 
  Layers,
  FileSpreadsheet,
  Printer,
  Calendar,
  User,
  Hash,
  DollarSign
} from 'lucide-react';
import { 
  downloadCertificatePDF, 
  downloadInvoicePDF, 
  downloadAuditEvidencePDF, 
  downloadCSV,
  CertificateData,
  InvoiceData,
  AuditEvidenceData
} from '../lib/documentExportHub';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  defaultCategory?: 'certificates' | 'invoices' | 'evidence' | 'royalties' | 'csv';
}

export const DocumentDownloadCenterModal: React.FC<Props> = ({
  isOpen,
  onClose,
  defaultCategory = 'certificates'
}) => {
  const [activeTab, setActiveTab] = useState<'certificates' | 'invoices' | 'evidence' | 'royalties' | 'csv'>(defaultCategory);
  const [feedbackMsg, setFeedbackMsg] = useState<string | null>(null);

  // Certificate Form State
  const [certRecipient, setCertRecipient] = useState('Jhoana Cabana');
  const [certTitle, setCertTitle] = useState('Master Class de Ventas de Alto Rendimiento & Marketing Digital');
  const [certSpecialization, setCertSpecialization] = useState('Metodología Brian Tracy, Storytelling de Inversores & Embudos Omnicanal');
  const [certScore, setCertScore] = useState('98/100 Pts');

  // Invoice Form State
  const [invNumber, setInvNumber] = useState(`FE-2026-${Math.floor(1000 + Math.random() * 9000)}`);
  const [invType, setInvType] = useState<'FACTURA ELECTRÓNICA' | 'RECIBO DE PAGO' | 'COMPROBANTE DE REGALÍAS' | 'LIQUIDACIÓN FISCAL'>('FACTURA ELECTRÓNICA');
  const [invClientName, setInvClientName] = useState('CORPORACIÓN FINANCIERA GLOBAL S.A.');
  const [invClientId, setInvClientId] = useState('NIT 900.543.210-9');
  const [invItemDesc, setInvItemDesc] = useState('Consultoría en Inteligencia de Ventas, Modelo Brian Tracy y Licenciamiento Quantum Nexus');
  const [invAmount, setInvAmount] = useState(15000);
  const [invTaxRate, setInvTaxRate] = useState(19);

  // Evidence Dossier Form State
  const [auditTitle, setAuditTitle] = useState('Auditoría Integral de Activos DIAN 160 & Reservas LGRL');
  const [auditPeriod, setAuditPeriod] = useState('Año Fiscal 2026');

  const triggerFeedback = (msg: string) => {
    setFeedbackMsg(msg);
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  const handleDownloadCert = () => {
    const data: CertificateData = {
      recipientName: certRecipient,
      courseTitle: certTitle,
      specialization: certSpecialization,
      score: certScore,
      issuerName: 'Lumina Quantum Nexus & Academy',
      instructorName: 'Brian Tracy Executive Engine'
    };
    downloadCertificatePDF(data);
    triggerFeedback(`Certificado PDF de ${certRecipient} descargado con éxito.`);
  };

  const handleDownloadInvoice = (format: 'pdf' | 'csv') => {
    const subtotal = Number(invAmount);
    const taxAmount = (subtotal * invTaxRate) / 100;
    const total = subtotal + taxAmount;

    const data: InvoiceData = {
      invoiceNumber: invNumber,
      type: invType,
      issuer: {
        name: 'PROYECTO LUMINA QUANTUM NEXUS S.A.S.',
        nit: '901.842.190-4',
        address: 'Parque Tecnológico Empresarial - Nivel 14',
        email: 'billing@luminanexus.io',
        phone: '+57 (1) 800-LUMINA'
      },
      client: {
        name: invClientName,
        idNumber: invClientId,
        email: 'finanzas@cliente.com'
      },
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 30 * 86400000).toISOString().split('T')[0],
      items: [
        {
          description: invItemDesc,
          quantity: 1,
          unitPrice: subtotal,
          total: subtotal
        }
      ],
      subtotal,
      taxRate: invTaxRate,
      taxAmount,
      total,
      currency: 'USD',
      status: 'PAGADA'
    };

    if (format === 'pdf') {
      downloadInvoicePDF(data);
      triggerFeedback(`Factura/Recibo PDF #${invNumber} descargado con éxito.`);
    } else {
      downloadCSV([
        {
          NumeroFactura: invNumber,
          Tipo: invType,
          Cliente: invClientName,
          Identificacion: invClientId,
          Descripcion: invItemDesc,
          SubtotalUSD: subtotal,
          TarifaIVA: `${invTaxRate}%`,
          ValorIVAUSD: taxAmount,
          TotalUSD: total,
          Fecha: data.date,
          Estado: data.status
        }
      ], `Factura_${invNumber}.csv`);
      triggerFeedback(`Factura CSV #${invNumber} exportada con éxito.`);
    }
  };

  const handleDownloadAudit = (format: 'pdf' | 'csv') => {
    const records = [
      { id: 'EVID-001', category: 'Activo Digital', description: 'Tokens de Reserva LGRL Respaldados en Custodia Soberana', value: 4500000, status: 'CONCILIADO', timestamp: '2026-08-21 08:30:00' },
      { id: 'EVID-002', category: 'Cumplimiento DIAN', description: 'Declaración Formulario 160 - Activos en el Exterior', value: 1250000, status: 'APROBADO', timestamp: '2026-08-21 09:15:00' },
      { id: 'EVID-003', category: 'Cripto Ledger', description: 'Fondo de Liquidez Descentralizado Solana & VeriTrust ZKP', value: 890000, status: 'VERIFICADO', timestamp: '2026-08-21 11:00:00' },
      { id: 'EVID-004', category: 'Regalías Soberanas', description: 'Dispersión de Royalties para Autores y Desarrolladores', value: 340000, status: 'DISPERSADO', timestamp: '2026-08-21 12:20:00' }
    ];

    if (format === 'pdf') {
      const data: AuditEvidenceData = {
        title: auditTitle,
        scope: 'Verificación Criptográfica de Activos & Declaración Tributaria',
        fiscalYearOrPeriod: auditPeriod,
        issuedBy: 'Comité de Auditoría & DIAN Compliance Hub',
        verificationHash: '0x7f9a2c3e4d5b6a7c8e9f0123456789abcdef0123456789abcdef0123456789ab',
        totalItems: records.length,
        records
      };
      downloadAuditEvidencePDF(data);
      triggerFeedback(`Dossier de Evidencias PDF descargado.`);
    } else {
      downloadCSV(records, `Evidencias_${auditPeriod.replace(/\s+/g, '_')}.csv`);
      triggerFeedback(`Evidencias exportadas en formato CSV.`);
    }
  };

  const handleExportQuickCSV = (dataset: 'clientes' | 'transacciones' | 'certificados' | 'inventario') => {
    let dummyData: any[] = [];
    let name = 'export';

    if (dataset === 'clientes') {
      name = 'Base_Clientes_Inversores';
      dummyData = [
        { ID: 'CLI-01', Nombre: 'Inversiones Omega VC', Contacto: 'inversiones@omegacap.io', Segmento: 'Venture Capital', Pipeline: 'Term Sheet Firmado', MontoObjetivoUSD: 2500000 },
        { ID: 'CLI-02', Nombre: 'Grupo Bancario Andino', Contacto: 'tesoreria@andino.com', Segmento: 'Institucional B2B', Pipeline: 'Piloto Activo', MontoObjetivoUSD: 450000 },
        { ID: 'CLI-03', Nombre: 'Fondo Soberano Nexo', Contacto: 'invest@nexo.global', Segmento: 'Family Office', Pipeline: 'Due Diligence', MontoObjetivoUSD: 5000000 }
      ];
    } else if (dataset === 'transacciones') {
      name = 'Historial_Transacciones_Ledger';
      dummyData = [
        { Hash: '0x8a9b...', Tipo: 'LUMINA_BOT_TX', Par: 'SOL/USDC', Monto: 2500, GananciaUSD: 142.50, FeeSolana: 0.000005, Timestamp: '2026-08-21 12:40:15' },
        { Hash: '0x7c4d...', Tipo: 'ROYALTY_PAYMENT', Beneficiario: 'Jhoana Cabana (DID Soberano)', MontoUSD: 12500, Estado: 'CONCILIADO', Timestamp: '2026-08-21 12:15:00' },
        { Hash: '0x3e1f...', Tipo: 'RESERVE_INJECTION', Activo: 'LGRL Vault Alpha', MontoUSD: 50000, Estado: 'AUDITADO', Timestamp: '2026-08-21 11:30:20' }
      ];
    } else if (dataset === 'certificados') {
      name = 'Registro_Graduados_MasterClass';
      dummyData = [
        { CertID: 'LMX-CERT-904128', Estudiante: 'Jhoana Cabana', Curso: 'Master Class Ventas Brian Tracy', Puntaje: '98/100', Fecha: '2026-08-21', HashVerificacion: '0x99fa1b...' },
        { CertID: 'LMX-CERT-884192', Estudiante: 'Comité Comercial Lumina', Curso: 'Storytelling Financiero Inversores', Puntaje: '96/100', Fecha: '2026-08-20', HashVerificacion: '0x33ce4d...' }
      ];
    } else {
      name = 'Inventario_Activos_DIAN';
      dummyData = [
        { Codigo: 'ACT-DIAN-01', Descripcion: 'Cuentas en Jurisdicción Exterior (Delaware)', Moneda: 'USD', SaldoCOP: 4850000000, TRM: 4050.25, Formulario: 'DIAN 160' },
        { Codigo: 'ACT-DIAN-02', Descripcion: 'Portafolio de Activos Digitales & Staking', Moneda: 'USDC', SaldoCOP: 1250000000, TRM: 4050.25, Formulario: 'DIAN 160' }
      ];
    }

    downloadCSV(dummyData, `${name}.csv`);
    triggerFeedback(`Archivo CSV "${name}.csv" generado y descargado.`);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        className="w-full max-w-4xl bg-[#0D0E12] border border-amber-500/30 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Modal Header */}
        <div className="p-6 bg-gradient-to-r from-[#161822] via-[#12141C] to-[#0D0E12] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400">
              <Download className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
                Centro de Descargas Oficial (PDF & CSV)
                <span className="text-[10px] font-mono uppercase bg-amber-500/20 text-amber-300 px-2 py-0.5 rounded-full border border-amber-500/30">
                  Universal Export Hub
                </span>
              </h2>
              <p className="text-xs text-gray-400">
                Descarga de certificados de honor, facturas fiscales, recibos de regalías y evidencias de auditoría directo a tus dispositivos.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Feedback Alert */}
        <AnimatePresence>
          {feedbackMsg && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-emerald-500/20 border-b border-emerald-500/30 px-6 py-2.5 text-xs text-emerald-300 font-mono font-bold flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>{feedbackMsg}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Nav Tabs */}
        <div className="flex items-center gap-2 p-3 bg-black/40 border-b border-white/5 overflow-x-auto select-none">
          {[
            { id: 'certificates', label: '🎓 Certificados de Honor', icon: Award },
            { id: 'invoices', label: '🧾 Facturas & Recibos', icon: Receipt },
            { id: 'evidence', label: '⚖ Evidencias & DIAN 160', icon: ShieldCheck },
            { id: 'royalties', label: '💼 Regalías & Trust', icon: Coins },
            { id: 'csv', label: '📊 Exportación Masiva CSV', icon: FileSpreadsheet }
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20'
                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Modal Body */}
        <div className="p-6 sm:p-8 overflow-y-auto space-y-6 flex-1">
          {/* TAB 1: CERTIFICATES */}
          {activeTab === 'certificates' && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-4">
                <Award className="w-8 h-8 text-amber-400 shrink-0 mt-1" />
                <div>
                  <h3 className="text-sm font-bold text-white">Certificado Oficial de Formación & Excelencia en Ventas</h3>
                  <p className="text-xs text-gray-300 mt-0.5">
                    Genera un documento PDF formal con bordes dorados, marcas de agua de seguridad, firma institucional y hash SHA-256 inmutable para imprimir o compartir con clientes e inversores.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-gray-400 font-bold flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-amber-400" />
                    <span>Nombre de la Alumna / Titular</span>
                  </label>
                  <input
                    type="text"
                    value={certRecipient}
                    onChange={(e) => setCertRecipient(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white font-bold text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-gray-400 font-bold flex items-center gap-1">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>Puntaje / Calificación Auditada</span>
                  </label>
                  <input
                    type="text"
                    value={certScore}
                    onChange={(e) => setCertScore(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-emerald-400 font-mono font-bold text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-mono text-gray-400 font-bold">Título del Certificado / Programa</label>
                  <input
                    type="text"
                    value={certTitle}
                    onChange={(e) => setCertTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-mono text-gray-400 font-bold">Especialización & Habilidades Acreditadas</label>
                  <input
                    type="text"
                    value={certSpecialization}
                    onChange={(e) => setCertSpecialization(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-3">
                <button
                  onClick={() => handleExportQuickCSV('certificados')}
                  className="w-full sm:w-auto px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                  <span>Descargar Listado (CSV)</span>
                </button>

                <button
                  onClick={handleDownloadCert}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg shadow-amber-500/20"
                >
                  <Download className="w-4 h-4" />
                  <span>Descargar Certificado Oficial (PDF)</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: INVOICES & RECEIPTS */}
          {activeTab === 'invoices' && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-start gap-4">
                <Receipt className="w-8 h-8 text-cyan-400 shrink-0 mt-1" />
                <div>
                  <h3 className="text-sm font-bold text-white">Generador & Descargador de Facturas y Recibos Comerciales</h3>
                  <p className="text-xs text-gray-300 mt-0.5">
                    Emite facturas electrónicas, comprobantes de pago para proveedores y recibos de servicios en formato PDF estandarizado o CSV con cálculo automático de IVA y retenciones.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-gray-400 font-bold">Tipo de Documento</label>
                  <select
                    value={invType}
                    onChange={(e) => setInvType(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-cyan-500"
                  >
                    <option value="FACTURA ELECTRÓNICA">Factura Comercial</option>
                    <option value="RECIBO DE PAGO">Recibo de Caja / Pago</option>
                    <option value="COMPROBANTE DE REGALÍAS">Comprobante de Regalías</option>
                    <option value="LIQUIDACIÓN FISCAL">Liquidación Fiscal</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-gray-400 font-bold">Número de Folio</label>
                  <input
                    type="text"
                    value={invNumber}
                    onChange={(e) => setInvNumber(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-amber-400 font-mono font-bold text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-gray-400 font-bold">Tarifa IVA (%)</label>
                  <input
                    type="number"
                    value={invTaxRate}
                    onChange={(e) => setInvTaxRate(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-mono text-gray-400 font-bold">Nombre / Razón Social del Cliente</label>
                  <input
                    type="text"
                    value={invClientName}
                    onChange={(e) => setInvClientName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-gray-400 font-bold">NIT / Documento Identidad</label>
                  <input
                    type="text"
                    value={invClientId}
                    onChange={(e) => setInvClientId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white font-mono text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label className="text-xs font-mono text-gray-400 font-bold">Descripción del Concepto / Servicio</label>
                  <input
                    type="text"
                    value={invItemDesc}
                    onChange={(e) => setInvItemDesc(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-gray-400 font-bold flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Monto Subtotal (USD)</span>
                  </label>
                  <input
                    type="number"
                    value={invAmount}
                    onChange={(e) => setInvAmount(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-emerald-400 font-mono font-bold text-xs focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              {/* Total calculation preview */}
              <div className="p-4 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between text-xs">
                <span className="text-gray-400">Total Calculado con IVA:</span>
                <span className="text-emerald-400 font-mono font-bold text-base">
                  ${(invAmount * (1 + invTaxRate / 100)).toLocaleString('en-US', { minimumFractionDigits: 2 })} USD
                </span>
              </div>

              {/* Action buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-3">
                <button
                  onClick={() => handleDownloadInvoice('csv')}
                  className="w-full sm:w-auto px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                  <span>Descargar Factura (CSV)</span>
                </button>

                <button
                  onClick={() => handleDownloadInvoice('pdf')}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg shadow-cyan-500/20"
                >
                  <Download className="w-4 h-4" />
                  <span>Descargar Factura Oficial (PDF)</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: EVIDENCE & DIAN */}
          {activeTab === 'evidence' && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-purple-500/10 border border-purple-500/30 flex items-start gap-4">
                <ShieldCheck className="w-8 h-8 text-purple-400 shrink-0 mt-1" />
                <div>
                  <h3 className="text-sm font-bold text-white">Dossier de Evidencias de Auditoría & DIAN Formulario 160</h3>
                  <p className="text-xs text-gray-300 mt-0.5">
                    Descarga el informe completo con tabla detallada de activos, custodia de reservas LGRL, balance conciliado y sello de verificación criptográfica.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-gray-400 font-bold">Título del Reporte Probatorio</label>
                  <input
                    type="text"
                    value={auditTitle}
                    onChange={(e) => setAuditTitle(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-white text-xs focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-mono text-gray-400 font-bold">Periodo / Ejercicio Fiscal</label>
                  <input
                    type="text"
                    value={auditPeriod}
                    onChange={(e) => setAuditPeriod(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-black/60 border border-white/10 text-amber-400 font-mono font-bold text-xs focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              {/* Sample items preview */}
              <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-2">
                <span className="text-[11px] font-mono uppercase tracking-wider text-gray-400 font-bold">
                  Resumen de Evidencias Listas para Exportación:
                </span>
                <div className="space-y-1 text-xs text-gray-300 font-mono">
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span>1. Activos Digitales en Custodia Soberana</span>
                    <span className="text-emerald-400 font-bold">$4,500,000 USD (CONCILIADO)</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-white/5">
                    <span>2. Declaración Formulario 160 DIAN</span>
                    <span className="text-emerald-400 font-bold">$1,250,000 USD (APROBADO)</span>
                  </div>
                  <div className="flex justify-between py-1">
                    <span>3. Fondo de Liquidez & Sovereign Trust</span>
                    <span className="text-emerald-400 font-bold">$890,000 USD (VERIFICADO)</span>
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-end gap-3">
                <button
                  onClick={() => handleDownloadAudit('csv')}
                  className="w-full sm:w-auto px-4 py-3 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                  <span>Descargar Evidencias (CSV)</span>
                </button>

                <button
                  onClick={() => handleDownloadAudit('pdf')}
                  className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer transition-all shadow-lg shadow-purple-500/20"
                >
                  <Download className="w-4 h-4" />
                  <span>Descargar Dossier Completo (PDF)</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: ROYALTIES */}
          {activeTab === 'royalties' && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-4">
                <Coins className="w-8 h-8 text-emerald-400 shrink-0 mt-1" />
                <div>
                  <h3 className="text-sm font-bold text-white">Comprobantes de Dispersión de Regalías & Sovereign Trust</h3>
                  <p className="text-xs text-gray-300 mt-0.5">
                    Descarga los recibos formales de participación en ingresos, rendimientos de liquidez y pago de regalías con soporte fiscal.
                  </p>
                </div>
              </div>

              <div className="p-6 rounded-2xl bg-black/40 border border-white/10 space-y-4">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold block">
                      Comprobante de Regalías #CR-2026-8841
                    </span>
                    <h4 className="text-base font-bold text-white mt-1">Dispersión Mensual por Licencias & Algoritmos IA</h4>
                    <p className="text-xs text-gray-400">Titular: Jhoana Cabana • DID: did:key:z6Mku... • Estado: LIQUIDADO</p>
                  </div>

                  <div className="text-right">
                    <span className="text-xs text-gray-400 block">Monto Neto:</span>
                    <span className="text-xl font-extrabold font-mono text-emerald-400">$12,500.00 USD</span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-3 border-t border-white/5">
                  <button
                    onClick={() => {
                      downloadCSV([
                        {
                          Comprobante: 'CR-2026-8841',
                          Beneficiario: 'Jhoana Cabana',
                          DID: 'did:key:z6Mku72b2bdbd',
                          Concepto: 'Regalías por Algoritmo de Inteligencia de Ventas & Nexus',
                          MontoBrutoUSD: 14000,
                          RetencionFuenteUSD: 1500,
                          MontoNetoUSD: 12500,
                          FechaLiquidacion: '2026-08-21',
                          Estado: 'LIQUIDADO_CONCILIADO'
                        }
                      ], 'Comprobante_Regalias_CR-2026-8841.csv');
                      triggerFeedback('Comprobante de regalías exportado en CSV.');
                    }}
                    className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
                    <span>Descargar CSV</span>
                  </button>

                  <button
                    onClick={() => {
                      const data: InvoiceData = {
                        invoiceNumber: 'CR-2026-8841',
                        type: 'COMPROBANTE DE REGALÍAS',
                        issuer: {
                          name: 'PROYECTO LUMINA QUANTUM NEXUS TRUST',
                          nit: '901.842.190-4',
                          address: 'Jurisdicción Soberana Descentralizada',
                          email: 'trust@luminanexus.io',
                          phone: '+57 300 000 0000'
                        },
                        client: {
                          name: 'Jhoana Cabana',
                          idNumber: 'CC 1042422227',
                          did: 'did:key:z6Mku72b2bdbd8d3f40c8861cb6e53277a3ff'
                        },
                        date: '2026-08-21',
                        items: [
                          {
                            description: 'Participación en Regalías por Ventas del Sistema de Inteligencia y Licencias Nexus',
                            quantity: 1,
                            unitPrice: 14000,
                            total: 14000
                          }
                        ],
                        subtotal: 14000,
                        taxRate: 0,
                        taxAmount: 0,
                        retentionRate: 10.71,
                        retentionAmount: 1500,
                        total: 12500,
                        status: 'PAGADA',
                        notes: 'Dispersión liquidada automáticamente a la cuenta/billetera del titular con prueba ZKP.'
                      };
                      downloadInvoicePDF(data);
                      triggerFeedback('Comprobante de regalías en PDF descargado.');
                    }}
                    className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-black font-extrabold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Download className="w-4 h-4" />
                    <span>Descargar Comprobante (PDF)</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: QUICK CSV EXPORTS */}
          {activeTab === 'csv' && (
            <div className="space-y-6">
              <div className="p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-start gap-4">
                <FileSpreadsheet className="w-8 h-8 text-emerald-400 shrink-0 mt-1" />
                <div>
                  <h3 className="text-sm font-bold text-white">Exportador Rápido de Datos a Excel (Formato CSV con UTF-8)</h3>
                  <p className="text-xs text-gray-300 mt-0.5">
                    Descarga con 1-clic cualquier conjunto de datos del sistema para abrirlo directamente en Microsoft Excel, Google Sheets o sistemas contables ERP.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-white font-bold text-sm">
                      <User className="w-4 h-4 text-amber-400" />
                      <span>Pipeline de Clientes & Inversores</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      Base de fondos VC, prospectos calificados con MEDDIC y montos en negociación.
                    </p>
                  </div>
                  <button
                    onClick={() => handleExportQuickCSV('clientes')}
                    className="w-full py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-500/30 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Descargar Clientes.csv</span>
                  </button>
                </div>

                <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-white font-bold text-sm">
                      <Table className="w-4 h-4 text-cyan-400" />
                      <span>Transacciones & Trading Ledger</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      Historial completo de swaps de liquidez, fees de red y operaciones algorítmicas.
                    </p>
                  </div>
                  <button
                    onClick={() => handleExportQuickCSV('transacciones')}
                    className="w-full py-2.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-300 border border-cyan-500/30 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Descargar Transacciones.csv</span>
                  </button>
                </div>

                <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-white font-bold text-sm">
                      <Award className="w-4 h-4 text-purple-400" />
                      <span>Graduados & Certificados Emitidos</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      Registro de alumnos, notas de examen, fecha y hash criptográfico de verificación.
                    </p>
                  </div>
                  <button
                    onClick={() => handleExportQuickCSV('certificados')}
                    className="w-full py-2.5 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 text-purple-300 border border-purple-500/30 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Descargar Graduados.csv</span>
                  </button>
                </div>

                <div className="p-5 rounded-2xl bg-black/40 border border-white/5 space-y-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-white font-bold text-sm">
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      <span>Inventario de Activos DIAN 160</span>
                    </div>
                    <p className="text-xs text-gray-400 mt-1">
                      Consolidado de activos en el exterior con conversión TRM a pesos colombianos (COP).
                    </p>
                  </div>
                  <button
                    onClick={() => handleExportQuickCSV('inventario')}
                    className="w-full py-2.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Descargar ActivosDIAN.csv</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-black/40 border-t border-white/10 flex items-center justify-between text-xs text-gray-400">
          <div className="flex items-center gap-2 font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Motor de Exportación PDF / CSV Listo para tus Dispositivos</span>
          </div>

          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold cursor-pointer transition-all"
          >
            Cerrar Ventana
          </button>
        </div>
      </motion.div>
    </div>
  );
};
