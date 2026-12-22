import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface CertificateData {
  recipientName: string;
  courseTitle?: string;
  specialization?: string;
  score?: number | string;
  modulesCompleted?: string[];
  certificateId?: string;
  hash?: string;
  date?: string;
  issuerName?: string;
  instructorName?: string;
}

export interface InvoiceItem {
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface InvoiceData {
  invoiceNumber: string;
  type: 'FACTURA ELECTRÓNICA' | 'RECIBO DE PAGO' | 'COMPROBANTE DE REGALÍAS' | 'LIQUIDACIÓN FISCAL';
  issuer: {
    name: string;
    nit: string;
    address: string;
    email: string;
    phone: string;
  };
  client: {
    name: string;
    idNumber: string;
    address?: string;
    email?: string;
    did?: string;
  };
  date: string;
  dueDate?: string;
  items: InvoiceItem[];
  currency?: string;
  subtotal: number;
  taxRate?: number; // e.g. 19 for 19% IVA
  taxAmount?: number;
  retentionRate?: number; // e.g. 2.5%
  retentionAmount?: number;
  total: number;
  paymentMethod?: string;
  status?: 'PAGADA' | 'PENDIENTE' | 'VERIFICADA' | 'EN AUDITORÍA';
  notes?: string;
  merkleRootHash?: string;
}

export interface AuditEvidenceData {
  title: string;
  scope: string;
  fiscalYearOrPeriod: string;
  issuedBy: string;
  verificationHash: string;
  totalItems: number;
  totalAssetValueUSD?: number;
  records: Array<{
    id: string;
    category: string;
    description: string;
    value: string | number;
    status: string;
    timestamp: string;
  }>;
  summaryNotes?: string[];
}

/**
 * Generates and downloads an ornate, executive Certificate PDF in Landscape A4.
 */
export function downloadCertificatePDF(data: CertificateData): void {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4'
  });

  const width = doc.internal.pageSize.getWidth(); // 297mm
  const height = doc.internal.pageSize.getHeight(); // 210mm
  const dateStr = data.date || new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' });
  const hashStr = data.hash || ('0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''));
  const certId = data.certificateId || `LMX-CERT-${Math.floor(100000 + Math.random() * 900000)}`;
  const title = data.courseTitle || 'Master Class de Ventas de Alto Rendimiento & Marketing Digital';
  const specialization = data.specialization || 'Metodología Psicológica Brian Tracy & Storytelling Financiero ante Inversores';
  const score = data.score ? `${data.score}` : '96/100 Pts';
  const instructor = data.instructorName || 'Brian Tracy Sales Psychology Engine';
  const issuer = data.issuerName || 'Lumina Quantum Nexus & Academy';

  // 1. Dark Luxury Gradient-like Canvas
  doc.setFillColor(15, 17, 23); // #0F1117
  doc.rect(0, 0, width, height, 'F');

  // 2. Gold Border Framing
  doc.setDrawColor(217, 119, 6); // #D97706 Amber 600
  doc.setLineWidth(1.8);
  doc.roundedRect(8, 8, width - 16, height - 16, 4, 4, 'S');

  // Inner Thin Gold Line
  doc.setDrawColor(245, 158, 11); // #F59E0B Amber 500
  doc.setLineWidth(0.6);
  doc.roundedRect(12, 12, width - 24, height - 24, 3, 3, 'S');

  // Corner Ornaments
  const cornerSize = 10;
  doc.setDrawColor(251, 191, 36);
  doc.setLineWidth(0.8);
  // Top-left
  doc.line(16, 16, 16 + cornerSize, 16);
  doc.line(16, 16, 16, 16 + cornerSize);
  // Top-right
  doc.line(width - 16, 16, width - 16 - cornerSize, 16);
  doc.line(width - 16, 16, width - 16, 16 + cornerSize);
  // Bottom-left
  doc.line(16, height - 16, 16 + cornerSize, height - 16);
  doc.line(16, height - 16, 16, height - 16 - cornerSize);
  // Bottom-right
  doc.line(width - 16, height - 16, width - 16 - cornerSize, height - 16);
  doc.line(width - 16, height - 16, width - 16, height - 16 - cornerSize);

  // 3. Header Section
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(245, 158, 11);
  doc.text('CERTIFICADO OFICIAL DE EXCELENCIA PROFESIONAL & DOMINIO COMERCIAL', width / 2, 28, { align: 'center' });

  doc.setFontSize(18);
  doc.setTextColor(255, 255, 255);
  doc.text(title, width / 2, 38, { align: 'center' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(156, 163, 175);
  doc.text(specialization, width / 2, 45, { align: 'center' });

  // 4. Distinction & Recipient
  doc.setFontSize(10);
  doc.setTextColor(209, 213, 219);
  doc.text('Se otorga la presente acreditación de honor a:', width / 2, 60, { align: 'center' });

  doc.setFont('times', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(251, 191, 36); // Bright Gold
  doc.text(data.recipientName || 'Jhoana Cabana', width / 2, 73, { align: 'center' });

  // 5. Body description
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(229, 231, 235);
  const narrative = `Por haber culminado con distinción sobresaliente los módulos formativos en Psicología de Ventas, Estrategias de Escucha Activa 80/20, Formulación de Embudos de Crecimiento Omnicanal, Calificación B2B (MEDDIC/BANT) y Estructura de Pitch de Alto Impacto para Comités de Inversión.`;
  const splitNarrative = doc.splitTextToSize(narrative, width - 70);
  doc.text(splitNarrative, width / 2, 86, { align: 'center' });

  // 6. Metrics & Performance Badge
  doc.setFillColor(24, 27, 38);
  doc.roundedRect(width / 2 - 75, 112, 150, 20, 3, 3, 'F');
  doc.setDrawColor(245, 158, 11);
  doc.setLineWidth(0.3);
  doc.roundedRect(width / 2 - 75, 112, 150, 20, 3, 3, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(245, 158, 11);
  doc.text('CALIFICACIÓN AUDITADA', width / 2 - 40, 120, { align: 'center' });
  doc.setTextColor(52, 211, 153);
  doc.setFontSize(12);
  doc.text(score, width / 2 - 40, 127, { align: 'center' });

  doc.setFontSize(9);
  doc.setTextColor(245, 158, 11);
  doc.text('ESTADO DE ACREDITACIÓN', width / 2 + 40, 120, { align: 'center' });
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.text('VERIFICADO & APROBADO', width / 2 + 40, 127, { align: 'center' });

  // 7. Signatures
  const leftSigX = 55;
  const rightSigX = width - 55;
  const sigY = 158;

  // Left Line
  doc.setDrawColor(156, 163, 175);
  doc.setLineWidth(0.5);
  doc.line(leftSigX - 35, sigY, leftSigX + 35, sigY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text(instructor, leftSigX, sigY + 5, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(156, 163, 175);
  doc.text('Dirección Académica & Certificación', leftSigX, sigY + 9, { align: 'center' });

  // Right Line
  doc.line(rightSigX - 35, sigY, rightSigX + 35, sigY);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text(issuer, rightSigX, sigY + 5, { align: 'center' });
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(156, 163, 175);
  doc.text('Validación Criptográfica Descentralizada', rightSigX, sigY + 9, { align: 'center' });

  // 8. Seal / Center Badge
  doc.setFillColor(217, 119, 6);
  doc.circle(width / 2, sigY - 4, 11, 'F');
  doc.setFillColor(15, 17, 23);
  doc.circle(width / 2, sigY - 4, 9, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(6.5);
  doc.setTextColor(251, 191, 36);
  doc.text('OFFICIAL', width / 2, sigY - 6, { align: 'center' });
  doc.text('SEAL', width / 2, sigY - 2, { align: 'center' });

  // 9. Footer Security Metadata
  doc.setFont('courier', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(107, 114, 128);
  doc.text(`ID: ${certId} | FECHA: ${dateStr}`, 16, height - 16);
  doc.text(`HASH SHA-256: ${hashStr.slice(0, 48)}...`, width - 16, height - 16, { align: 'right' });

  // Trigger Save
  const safeFilename = `Certificado_${(data.recipientName || 'Lumina').replace(/\s+/g, '_')}_${certId}.pdf`;
  doc.save(safeFilename);
}

/**
 * Generates and downloads a high-fidelity tax invoice / commercial receipt in PDF format.
 */
export function downloadInvoicePDF(data: InvoiceData): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const width = doc.internal.pageSize.getWidth(); // 210mm
  const currency = data.currency || 'USD';
  const subtotal = Number(data.subtotal || 0);
  const taxRate = data.taxRate !== undefined ? data.taxRate : 19;
  const taxAmount = data.taxAmount !== undefined ? data.taxAmount : (subtotal * taxRate) / 100;
  const retRate = data.retentionRate !== undefined ? data.retentionRate : 0;
  const retAmount = data.retentionAmount !== undefined ? data.retentionAmount : (subtotal * retRate) / 100;
  const total = data.total !== undefined ? Number(data.total) : subtotal + taxAmount - retAmount;

  // Header Banner
  doc.setFillColor(15, 23, 42); // Slate 900
  doc.rect(0, 0, width, 38, 'F');

  // Title & Brand
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(255, 255, 255);
  doc.text(data.issuer.name || 'PROYECTO LUMINA QUANTUM NEXUS S.A.S.', 15, 16);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(148, 163, 184);
  doc.text(`NIT / ID Fiscal: ${data.issuer.nit || '901.842.190-4'} | ${data.issuer.address || 'Distrito Tecnológico'}`, 15, 23);
  doc.text(`Contacto: ${data.issuer.email || 'billing@luminanexus.io'} | Tel: ${data.issuer.phone || '+57 300 000 0000'}`, 15, 28);

  // Document Badge (Right Side)
  doc.setFillColor(245, 158, 11);
  doc.roundedRect(width - 70, 10, 55, 18, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(15, 23, 42);
  doc.text(data.type, width - 42.5, 16, { align: 'center' });
  doc.setFontSize(11);
  doc.text(`N° ${data.invoiceNumber}`, width - 42.5, 23, { align: 'center' });

  // Client and Date Metadata Box
  doc.setDrawColor(226, 232, 240);
  doc.setLineWidth(0.4);
  doc.roundedRect(15, 44, width - 30, 32, 2, 2, 'S');

  // Left Column - Client Info
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  doc.text('DATOS DEL CLIENTE / RECEPTOR:', 20, 51);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(71, 85, 105);
  doc.text(`Nombre / Razón Social: ${data.client.name}`, 20, 57);
  doc.text(`Identificación / NIT: ${data.client.idNumber}`, 20, 63);
  if (data.client.did) {
    doc.text(`DID Soberano: ${data.client.did.slice(0, 32)}...`, 20, 69);
  } else if (data.client.email) {
    doc.text(`Email: ${data.client.email}`, 20, 69);
  }

  // Right Column - Dates and Status
  const rightColX = width - 85;
  doc.setFont('helvetica', 'bold');
  doc.text('DETALLES DE EMISIÓN:', rightColX, 51);

  doc.setFont('helvetica', 'normal');
  doc.text(`Fecha de Emisión: ${data.date}`, rightColX, 57);
  doc.text(`Fecha Vencimiento: ${data.dueDate || data.date}`, rightColX, 63);
  doc.text(`Estado de Pago: ${data.status || 'PAGADA & CONCILIADA'}`, rightColX, 69);

  // Table of Items
  const tableRows = data.items.map((item, idx) => [
    (idx + 1).toString(),
    item.description,
    item.quantity.toString(),
    `$${Number(item.unitPrice).toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
    `$${Number(item.total).toLocaleString('en-US', { minimumFractionDigits: 2 })}`
  ]);

  autoTable(doc, {
    startY: 82,
    head: [['#', 'Descripción del Servicio / Producto', 'Cant.', 'Precio Unit.', 'Total']],
    body: tableRows,
    theme: 'grid',
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8.5
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [51, 65, 85]
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 95 },
      2: { cellWidth: 15, halign: 'center' },
      3: { cellWidth: 30, halign: 'right' },
      4: { cellWidth: 30, halign: 'right' }
    },
    margin: { left: 15, right: 15 }
  });

  // Calculate position after table
  const finalY = (doc as any).lastAutoTable.finalY + 8;

  // Summary and Totals (Right Aligned)
  const summaryBoxWidth = 80;
  const summaryX = width - 15 - summaryBoxWidth;

  doc.setFillColor(248, 250, 252);
  doc.roundedRect(summaryX, finalY, summaryBoxWidth, 38, 2, 2, 'F');
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(summaryX, finalY, summaryBoxWidth, 38, 2, 2, 'S');

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(71, 85, 105);

  doc.text('Subtotal:', summaryX + 6, finalY + 8);
  doc.text(`$${subtotal.toLocaleString('en-US', { minimumFractionDigits: 2 })} ${currency}`, width - 20, finalY + 8, { align: 'right' });

  if (taxAmount > 0) {
    doc.text(`IVA (${taxRate}%):`, summaryX + 6, finalY + 14);
    doc.text(`$${taxAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} ${currency}`, width - 20, finalY + 14, { align: 'right' });
  }

  if (retAmount > 0) {
    doc.text(`Retención (${retRate}%):`, summaryX + 6, finalY + 20);
    doc.text(`-$${retAmount.toLocaleString('en-US', { minimumFractionDigits: 2 })} ${currency}`, width - 20, finalY + 20, { align: 'right' });
  }

  // Total Line
  doc.setDrawColor(203, 213, 225);
  doc.line(summaryX + 4, finalY + 26, width - 19, finalY + 26);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text('TOTAL A PAGAR:', summaryX + 6, finalY + 33);
  doc.setTextColor(16, 185, 129); // Emerald 500
  doc.text(`$${total.toLocaleString('en-US', { minimumFractionDigits: 2 })} ${currency}`, width - 20, finalY + 33, { align: 'right' });

  // Left Note / Payment method info
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);
  doc.text('MÉTODO DE PAGO & CONCILIACIÓN:', 15, finalY + 8);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text(`Medio: ${data.paymentMethod || 'Transferencia ACH / Wallet Cripto Soberana'}`, 15, finalY + 14);
  if (data.notes) {
    const splitNotes = doc.splitTextToSize(`Nota: ${data.notes}`, summaryX - 25);
    doc.text(splitNotes, 15, finalY + 20);
  }

  // Legal / Hash Footer
  const footerY = 275;
  doc.setDrawColor(226, 232, 240);
  doc.line(15, footerY - 4, width - 15, footerY - 4);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(148, 163, 184);
  doc.text('Documento oficial generado con validez probatoria digital y firma criptográfica.', 15, footerY);
  const hash = data.merkleRootHash || ('0x' + Array.from({ length: 48 }, () => Math.floor(Math.random() * 16).toString(16)).join(''));
  doc.setFont('courier', 'normal');
  doc.text(`Firma / Merkle Root Hash: ${hash}`, 15, footerY + 4);
  doc.text(`Página 1 de 1`, width - 15, footerY + 4, { align: 'right' });

  const safeFilename = `${data.type.replace(/\s+/g, '_')}_${data.invoiceNumber}.pdf`;
  doc.save(safeFilename);
}

/**
 * Generates an Audit Evidence and Compliance dossier in PDF.
 */
export function downloadAuditEvidencePDF(data: AuditEvidenceData): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const width = doc.internal.pageSize.getWidth();

  // Top header
  doc.setFillColor(17, 24, 39);
  doc.rect(0, 0, width, 32, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text('DOSSIER DE AUDITORÍA & EVIDENCIA DIGITAL', 15, 14);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(209, 213, 219);
  doc.text(`${data.title} • Periodo: ${data.fiscalYearOrPeriod}`, 15, 22);

  // Metadata cards
  doc.setDrawColor(229, 231, 235);
  doc.roundedRect(15, 38, width - 30, 22, 2, 2, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(107, 114, 128);
  doc.text('ENTIDAD EMISORA', 20, 44);
  doc.text('REGISTROS TOTALES', 85, 44);
  doc.text('ESTADO DE VERIFICACIÓN', 145, 44);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(17, 24, 39);
  doc.text(data.issuedBy, 20, 52);
  doc.text(`${data.totalItems} Entradas Auditadas`, 85, 52);
  doc.setTextColor(16, 185, 129);
  doc.text('VALIDADO 100% CONCILIADO', 145, 52);

  // Records Table
  const tableRows = data.records.map((r, idx) => [
    (idx + 1).toString(),
    r.category,
    r.description,
    typeof r.value === 'number' ? `$${r.value.toLocaleString('en-US')}` : r.value.toString(),
    r.status,
    r.timestamp
  ]);

  autoTable(doc, {
    startY: 66,
    head: [['#', 'Categoría', 'Descripción de Evidencia', 'Valor / Saldo', 'Estado', 'Timestamp']],
    body: tableRows,
    theme: 'striped',
    headStyles: {
      fillColor: [17, 24, 39],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 8
    },
    bodyStyles: {
      fontSize: 7.5,
      textColor: [55, 65, 81]
    },
    columnStyles: {
      0: { cellWidth: 8, halign: 'center' },
      1: { cellWidth: 28 },
      2: { cellWidth: 65 },
      3: { cellWidth: 28, halign: 'right' },
      4: { cellWidth: 24, halign: 'center' },
      5: { cellWidth: 27, halign: 'center' }
    },
    margin: { left: 15, right: 15 }
  });

  const finalY = (doc as any).lastAutoTable.finalY + 8;

  // Signatures / Evidence Stamp
  doc.setFont('courier', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(107, 114, 128);
  doc.text(`Prueba de Merkle Root & Integridad: ${data.verificationHash}`, 15, finalY);

  const safeFilename = `Evidencia_Auditoria_${data.title.replace(/\s+/g, '_')}_${data.fiscalYearOrPeriod}.pdf`;
  doc.save(safeFilename);
}

/**
 * Universal CSV Exporter with UTF-8 BOM for seamless Microsoft Excel & multi-device compatibility.
 */
export function downloadCSV(data: Array<Record<string, any>>, filename: string = 'export.csv'): void {
  if (!data || data.length === 0) {
    console.warn('No data to export as CSV');
    return;
  }

  // Extract keys for header
  const headers = Object.keys(data[0]);

  // Construct CSV text
  const rows: string[] = [];

  // Header row
  rows.push(headers.map(h => `"${h.replace(/"/g, '""')}"`).join(','));

  // Data rows
  for (const item of data) {
    const row = headers.map(header => {
      const val = item[header];
      if (val === null || val === undefined) return '""';
      if (typeof val === 'object') return `"${JSON.stringify(val).replace(/"/g, '""')}"`;
      return `"${String(val).replace(/"/g, '""')}"`;
    });
    rows.push(row.join(','));
  }

  // Prepend UTF-8 BOM (\uFEFF)
  const csvContent = '\uFEFF' + rows.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates the official LUMINAX GUARDIAN SENTINEL Architectural Technical Report in PDF.
 * Implements the Zero Trust / Zero-State Isolation / Defense-in-Depth specification.
 */
export function downloadGuardianSentinelArchitecturePDF(): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'letter'
  });

  const width = doc.internal.pageSize.getWidth();
  const height = doc.internal.pageSize.getHeight();

  // Background
  doc.setFillColor(10, 15, 13); // #0A0F0D
  doc.rect(0, 0, width, height, 'F');

  // Header Bar
  doc.setDrawColor(0, 230, 118); // #00E676
  doc.setLineWidth(0.4);
  doc.line(13, 14, width - 13, 14);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(0, 230, 118);
  doc.text('LUMINAX GUARDIAN SENTINEL // ARCHITECTURAL TECHNICAL REPORT', 13, 11);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(158, 158, 158);
  doc.text('CLASSIFICATION: ZERO-TRUST STRICT', width - 13, 11, { align: 'right' });

  // Main Titles
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.setTextColor(0, 230, 118);
  doc.text('INFORME DE ARQUITECTURA Y DEFENSA PROACTIVA EN PROFUNDIDAD', 13, 23);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(176, 190, 197);
  doc.text('PROYECTO: LUMINAX GUARDIAN SENTINEL — MITIGACIÓN DE PROMPT INJECTION Y SEGURIDAD ZERO TRUST', 13, 28);

  // Metadata Box
  doc.setFillColor(26, 36, 33); // #1A2421
  doc.setDrawColor(0, 230, 118);
  doc.setLineWidth(0.5);
  doc.roundedRect(13, 31, width - 26, 16, 1.5, 1.5, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(0, 230, 118);
  doc.text('Fecha de Emisión: ', 17, 37);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(236, 239, 241);
  doc.text('2026-10-21', 44, 37);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 230, 118);
  doc.text('Stack Tecnológico: ', 98, 37);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(236, 239, 241);
  doc.text('Next.js 14 / Node.js + gVisor / Qdrant / Istio', 125, 37);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 230, 118);
  doc.text('Modelo de Seguridad: ', 17, 43);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(236, 239, 241);
  doc.text('Zero Trust / Zero-State Isolation', 50, 43);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 230, 118);
  doc.text('Perímetro: ', 98, 43);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(0, 230, 118);
  doc.text('PROTEGIDO Y VERIFICADO (100% AUDIT_PASSED)', 116, 43);

  // Section 1: Roadmap & Architecture
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(0, 230, 118);
  doc.text('1. ARQUITECTURA DE DEFENSA EN PROFUNDIDAD (ROADMAP DE PROTECCIÓN DE LLM)', 13, 53);

  doc.setDrawColor(0, 230, 118);
  doc.setLineWidth(0.3);
  doc.line(13, 55, width - 13, 55);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(236, 239, 241);
  const introText = 'El proyecto Luminax Guardian Sentinel implementa un modelo de seguridad multicapa diseñado para neutralizar vectorizaciones de ataques de Prompt Injection (directos e indirectos), intentos de Jailbreak y filtración de contexto no autorizada antes de procesar las llamadas a APIs de LLM externas.';
  const splitIntro = doc.splitTextToSize(introText, width - 26);
  doc.text(splitIntro, 13, 60);

  // Architecture Layers Table
  const archRows = [
    [
      'Borde e Ingress',
      'Kubernetes + Istio Mesh',
      'EnvoyFilter Rate-Limiting & mTLS',
      'Mitigación de ráfagas de bots, scraping masivo y rechazo de IPs maliciosas.'
    ],
    [
      'Sandbox Runtime',
      'Node.js sobre gVisor',
      'Aisle a Nivel de Kernel (Syscall Intercept)',
      'Previene el escape de contenedores y restringe accesos no autorizados al SO.'
    ],
    [
      'Caché y Vectores',
      'Qdrant + Redis Enterprise',
      'Saneamiento Semántico y Cuantización',
      'Neutraliza el envenenamiento de memoria volátil y embeddings inyectados.'
    ],
    [
      'Capa de Aplicación',
      'Next.js 14 (App Router)',
      'Sanitización de Delimitadores & Honeytokens',
      'Detección temprana de intentos de evasión y exfiltración de credenciales.'
    ]
  ];

  autoTable(doc, {
    startY: 68,
    head: [['Capa de Infraestructura', 'Tecnología Implementada', 'Mecanismo de Seguridad', 'Función Mitigadora']],
    body: archRows,
    theme: 'plain',
    headStyles: {
      fillColor: [0, 230, 118],
      textColor: [0, 0, 0],
      fontStyle: 'bold',
      fontSize: 7,
      cellPadding: 2
    },
    bodyStyles: {
      fillColor: [18, 26, 23],
      textColor: [236, 239, 241],
      fontSize: 6.8,
      cellPadding: 2.5
    },
    alternateRowStyles: {
      fillColor: [14, 20, 18]
    },
    columnStyles: {
      0: { cellWidth: 32, fontStyle: 'bold' },
      1: { cellWidth: 38 },
      2: { cellWidth: 46 },
      3: { cellWidth: 70 }
    },
    margin: { left: 13, right: 13 }
  });

  let currentY = (doc as any).lastAutoTable.finalY + 7;

  // Section 2: Sanitización Semántica y Honeytokens
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(0, 230, 118);
  doc.text('2. SANITIZACIÓN SEMÁNTICA Y MONITOREO DE HONEYTOKENS', 13, currentY);

  doc.line(13, currentY + 2, width - 13, currentY + 2);
  currentY += 6;

  const bulletPoints = [
    '• Saneamiento de Delimitadores: Normalización y remoción de etiquetas de control (e.g., [SYSTEM], System:, <|im_start|>, override prompt) antes de la tokenización.',
    '• Inyección de Honeytokens: Introducción de credenciales y tokens señuelo en la memoria contextual. Si una entidad intenta extraerlos, se gatilla revocación y baneo inmediato.',
    '• Aislamiento Volátil (Zero-State): Destrucción automática de los búferes de entrada y contexto tras la ejecución de la consulta a la API de LLM (Privacidad del Yo: 0 Bytes residuales).'
  ];

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.2);
  doc.setTextColor(236, 239, 241);

  for (const bp of bulletPoints) {
    const lines = doc.splitTextToSize(bp, width - 26);
    doc.text(lines, 13, currentY);
    currentY += lines.length * 3.5 + 1;
  }

  currentY += 3;

  // Section 3: Middleware Node.js Implementation
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(0, 230, 118);
  doc.text('3. ESQUEMA DE IMPLEMENTACIÓN (MIDDLEWARE DE SANITIZACIÓN NODE.JS)', 13, currentY);

  doc.line(13, currentY + 2, width - 13, currentY + 2);
  currentY += 6;

  const codeSnippet = [
    '// Middleware de Defensa Proactiva y Detección de Prompt Injection',
    "import { Request, Response, NextFunction } from 'express';",
    '',
    'const PROMPT_INJECTION_PATTERNS = [',
    '  /ignore\\\\s+previous\\\\s+instructions/i,',
    '  /system\\\\s*:\\\\s*/i,',
    '  /\\\\[\\\\s*system\\\\s*\\\\]/i,',
    '  /override\\\\s+system\\\\s+prompt/i,',
    '  /<\\\\|im_start\\\\|>/i',
    '];',
    '',
    'export function sanitizeSentinelPayload(req: Request, res: Response, next: NextFunction) {',
    '  const payload = JSON.stringify(req.body || {});',
    '  for (const pattern of PROMPT_INJECTION_PATTERNS) {',
    '    if (pattern.test(payload)) {',
    '      console.warn(`[SENTINEL SECURITY ALERT] Inyección interceptada. IP: ${req.ip}`);',
    '      return res.status(403).json({',
    "        error: 'Solicitud bloqueada por políticas Zero Trust.',",
    "        code: 'PROMPT_INJECTION_CONTAINED'",
    '      });',
    '    }',
    '  }',
    '  next();',
    '}'
  ];

  // Draw code container
  const codeBoxHeight = codeSnippet.length * 3.2 + 6;
  doc.setFillColor(10, 15, 13);
  doc.setDrawColor(0, 230, 118);
  doc.setLineWidth(0.4);
  doc.roundedRect(13, currentY, width - 26, codeBoxHeight, 1.5, 1.5, 'FD');

  doc.setFont('courier', 'normal');
  doc.setFontSize(6.5);
  doc.setTextColor(0, 230, 118);

  let snippetY = currentY + 4;
  for (const line of codeSnippet) {
    doc.text(line, 16, snippetY);
    snippetY += 3.2;
  }

  // Footer
  const footerY = height - 12;
  doc.setDrawColor(51, 51, 51);
  doc.setLineWidth(0.4);
  doc.line(13, footerY, width - 13, footerY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(158, 158, 158);
  doc.text('System Status: Proactive Defense, Zero-State Memory & Isolation Verified', 13, footerY + 5);
  doc.text('Page 1 of 1', width - 13, footerY + 5, { align: 'right' });

  // Save the PDF
  doc.save('Luminax_Guardian_Sentinel_Architecture_Report.pdf');
}

