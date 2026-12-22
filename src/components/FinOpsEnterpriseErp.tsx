import React, { useState } from 'react';
import {
  Building2,
  Coins,
  FileText,
  ShieldCheck,
  ArrowRight,
  Download,
  Plus,
  CheckCircle2,
  Search,
  Landmark,
  FileCode,
  Receipt,
  CreditCard,
  X,
  ExternalLink
} from 'lucide-react';
import { downloadInvoicePDF, downloadCSV, InvoiceData } from '../lib/documentExportHub';

export interface EnterpriseAccount {
  id: string;
  entity_name: string;
  ally_role: string;
  account_category: string;
  currency: string;
  balance_native: number;
  balance_usd: number;
  account_masked: string;
  operational_status: string;
}

export interface FinancialContract {
  id: string;
  contract_type: 'CLIENT' | 'PROVIDER' | 'TREASURY';
  code: string;
  counterparty: string;
  service_or_pair: string;
  amount: number;
  currency: string;
  billing_cycle: string;
  payment_method: string;
  start_date: string;
  renewal_or_due_date: string;
  responsible_person: string;
  status: string;
  signature_hash: string;
  origin_bank?: string | null;
  dest_bank?: string | null;
  crypto_asset?: string | null;
  exchange_rate?: number | null;
  tx_hash?: string | null;
  support_ref?: string | null;
}

export interface AuditInvoiceRecord {
  id: string;
  invoice_number: string;
  client_or_provider: string;
  direction: 'POR_COBRAR' | 'POR_PAGAR' | 'PAGADA';
  amount_cop: number;
  amount_usd: number;
  issue_date: string;
  due_date: string;
  cufe: string;
  pdf_ref: string;
  xml_ubl_status: string;
  payment_ref: string;
  blockchain_hash: string;
  dian_status: string;
  support_document: string;
  contract_id?: string | null;
}

export interface FinOpsEnterpriseData {
  accounts: EnterpriseAccount[];
  totalLiquidUSD: number;
  totalLiquidCOP: number;
  receivablesCOP: number;
  payablesCOP: number;
  paidInvoicesCOP: number;
}

interface Props {
  enterprise: FinOpsEnterpriseData;
  contracts: FinancialContract[];
  invoices: AuditInvoiceRecord[];
  trm: number;
  onRefresh: () => Promise<void>;
  onNotify: (_msg: string, _type?: 'success' | 'error') => void;
}

const ENTERPRISE_FLOW = [
  'Cliente',
  'Factura',
  'Cobro',
  'Tesorería',
  'Pago Proveedores',
  'Contabilidad',
  'DIAN'
];

export const FinOpsEnterpriseErp: React.FC<Props> = ({
  enterprise,
  contracts,
  invoices,
  trm,
  onRefresh,
  onNotify
}) => {
  const [contractFilter, setContractFilter] = useState<'ALL' | 'CLIENT' | 'PROVIDER' | 'TREASURY'>('ALL');
  const [invoiceFilter, setInvoiceFilter] = useState<'ALL' | 'POR_COBRAR' | 'POR_PAGAR' | 'PAGADA'>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState<AuditInvoiceRecord | null>(invoices[0] || null);
  const [showNewContractForm, setShowNewContractForm] = useState(false);
  const [submittingContract, setSubmittingContract] = useState(false);
  const [reconcilingId, setReconcilingId] = useState<string | null>(null);

  // New Contract Form State
  const [newContractType, setNewContractType] = useState<'CLIENT' | 'PROVIDER' | 'TREASURY'>('CLIENT');
  const [counterparty, setCounterparty] = useState('');
  const [serviceOrPair, setServiceOrPair] = useState('');
  const [amount, setAmount] = useState('');
  const [currency, setCurrency] = useState('COP');
  const [billingCycle, setBillingCycle] = useState('MENSUAL');
  const [paymentMethod, setPaymentMethod] = useState('Bancolombia PSE / Tesorería');
  const [renewalOrDueDate, setRenewalOrDueDate] = useState('2027-11-30');
  const [responsiblePerson, setResponsiblePerson] = useState('Jhoana Cabana');
  const [originBank, setOriginBank] = useState('Bancolombia Empresa (***9021)');
  const [destBank, setDestBank] = useState('Solana Multi-Sig Vault (7xK9...9qL3)');
  const [cryptoAsset, setCryptoAsset] = useState('USDC / SOL');
  const [exchangeRate, setExchangeRate] = useState(String(trm));

  const formatCOP = (val: number) =>
    new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(val);

  const formatUSD = (val: number) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(val);

  const filteredContracts = contracts.filter(c => {
    const matchType = contractFilter === 'ALL' || c.contract_type === contractFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      c.counterparty.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.service_or_pair.toLowerCase().includes(q);
    return matchType && matchSearch;
  });

  const filteredInvoices = invoices.filter(inv => {
    const matchDir = invoiceFilter === 'ALL' || inv.direction === invoiceFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchSearch =
      !q ||
      inv.invoice_number.toLowerCase().includes(q) ||
      inv.client_or_provider.toLowerCase().includes(q) ||
      inv.cufe.toLowerCase().includes(q);
    return matchDir && matchSearch;
  });

  const handleCreateContract = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!counterparty.trim() || !serviceOrPair.trim() || !Number(amount)) {
      onNotify('Completa contraparte, servicio/par y valor del contrato.', 'error');
      return;
    }

    setSubmittingContract(true);
    try {
      const res = await fetch('/api/finops-erp/contracts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contractType: newContractType,
          counterparty: counterparty.trim(),
          serviceOrPair: serviceOrPair.trim(),
          amount: Number(amount),
          currency,
          billingCycle,
          paymentMethod,
          renewalOrDueDate,
          responsiblePerson,
          originBank: newContractType === 'TREASURY' ? originBank : undefined,
          destBank: newContractType === 'TREASURY' ? destBank : undefined,
          cryptoAsset: newContractType === 'TREASURY' ? cryptoAsset : undefined,
          exchangeRate: newContractType === 'TREASURY' ? Number(exchangeRate) : undefined
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error creando contrato');

      setCounterparty('');
      setServiceOrPair('');
      setAmount('');
      setShowNewContractForm(false);
      await onRefresh();
      onNotify(data.message || `Contrato ${data.code} creado y firmado.`);
    } catch (err: any) {
      onNotify(err.message || 'Error al registrar contrato.', 'error');
    } finally {
      setSubmittingContract(false);
    }
  };

  const handleDownloadContractPDF = (c: FinancialContract) => {
    const inv: InvoiceData = {
      invoiceNumber: c.code,
      type: c.contract_type === 'TREASURY' ? 'LIQUIDACIÓN FISCAL' : 'COMPROBANTE DE REGALÍAS',
      issuer: {
        name: 'LuminaX / Luminaofsol Marca Unipersonal',
        nit: '1042422227-1 (DIAN Software Propio)',
        address: 'Colombia · Nodo Soberano Reinax OS',
        email: 'jhoanacabana16@gmail.com',
        phone: '+57 300 000 0000'
      },
      client: {
        name: c.counterparty,
        idNumber: c.contract_type === 'PROVIDER' ? 'PROVEEDOR TECNOLÓGICO' : 'CONTRAPARTE VERIFICADA',
        did: c.signature_hash
      },
      date: c.start_date,
      dueDate: c.renewal_or_due_date,
      items: [
        {
          description: `${c.contract_type}: ${c.service_or_pair} (${c.billing_cycle})`,
          quantity: 1,
          unitPrice: c.amount,
          total: c.amount
        }
      ],
      currency: c.currency,
      subtotal: c.amount,
      taxRate: 0,
      taxAmount: 0,
      total: c.amount,
      paymentMethod: c.payment_method,
      status: c.status === 'LIQUIDADO' || c.status === 'FIRMADO' || c.status === 'ACTIVO' ? 'VERIFICADA' : 'EN AUDITORÍA',
      notes:
        c.contract_type === 'TREASURY'
          ? `Origen: ${c.origin_bank || '-'} -> Destino: ${c.dest_bank || '-'} | Cripto: ${c.crypto_asset || '-'} | Tasa: ${c.exchange_rate || '-'} | Hash: ${c.tx_hash || '-'}`
          : `Responsable: ${c.responsible_person} | Soporte: ${c.support_ref || c.code}`,
      merkleRootHash: c.signature_hash
    };
    downloadInvoicePDF(inv);
    onNotify(`Contrato ${c.code} descargado en PDF.`);
  };

  const handleDownloadAuditInvoicePDF = (inv: AuditInvoiceRecord) => {
    downloadInvoicePDF({
      invoiceNumber: inv.invoice_number,
      type: 'FACTURA ELECTRÓNICA',
      issuer: {
        name: 'LuminaX / Luminaofsol Marca Unipersonal',
        nit: '1042422227-1',
        address: 'Colombia · Facturación Electrónica DIAN Propia',
        email: 'jhoanacabana16@gmail.com',
        phone: '+57 300 000 0000'
      },
      client: {
        name: inv.client_or_provider,
        idNumber: inv.direction === 'POR_PAGAR' ? 'PROVEEDOR EXTERNO' : 'CLIENTE CORPORATIVO',
        did: inv.cufe
      },
      date: inv.issue_date,
      dueDate: inv.due_date,
      items: [
        {
          description: `Soporte Contable & Fiscal (${inv.support_document}) — Ref Pago: ${inv.payment_ref}`,
          quantity: 1,
          unitPrice: inv.amount_cop,
          total: inv.amount_cop
        }
      ],
      currency: 'COP',
      subtotal: inv.amount_cop,
      taxRate: 0,
      taxAmount: 0,
      total: inv.amount_cop,
      paymentMethod: `${inv.payment_ref} · ${inv.dian_status}`,
      status: inv.direction === 'PAGADA' ? 'PAGADA' : 'PENDIENTE',
      notes: `CUFE DIAN: ${inv.cufe} | XML: ${inv.xml_ubl_status} | Hash Blockchain: ${inv.blockchain_hash}`,
      merkleRootHash: inv.blockchain_hash
    });
    onNotify(`PDF de factura ${inv.invoice_number} descargado.`);
  };

  const handleDownloadAuditXML = (inv: AuditInvoiceRecord) => {
    const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<Invoice xmlns="urn:oasis:names:specification:ubl:schema:xsd:Invoice-2" xmlns:cbc="urn:oasis:names:specification:ubl:schema:xsd:CommonBasicComponents-2">
  <cbc:UBLVersionID>UBL 2.1</cbc:UBLVersionID>
  <cbc:ProfileID>DIAN 2.1 Factura Electrónica de Venta</cbc:ProfileID>
  <cbc:ID>${inv.invoice_number}</cbc:ID>
  <cbc:UUID schemeName="CUFE-SHA384">${inv.cufe}</cbc:UUID>
  <cbc:IssueDate>${inv.issue_date}</cbc:IssueDate>
  <cbc:DueDate>${inv.due_date}</cbc:DueDate>
  <cbc:DocumentCurrencyCode>COP</cbc:DocumentCurrencyCode>
  <cbc:Note>${inv.dian_status} | Hash: ${inv.blockchain_hash} | Pago: ${inv.payment_ref}</cbc:Note>
  <AccountingSupplierParty>
    <PartyName>LuminaX / Jhoana Cabana - NIT 1042422227-1</PartyName>
  </AccountingSupplierParty>
  <AccountingCustomerParty>
    <PartyName>${inv.client_or_provider}</PartyName>
  </AccountingCustomerParty>
  <LegalMonetaryTotal>
    <cbc:PayableAmount currencyID="COP">${inv.amount_cop.toFixed(2)}</cbc:PayableAmount>
    <cbc:PayableAmount currencyID="USD">${inv.amount_usd.toFixed(2)}</cbc:PayableAmount>
  </LegalMonetaryTotal>
</Invoice>`;

    const blob = new Blob([xmlContent], { type: 'application/xml;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${inv.invoice_number}_UBL21_DIAN.xml`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    onNotify(`XML UBL 2.1 de ${inv.invoice_number} descargado.`);
  };

  const handleReconcileInvoice = async (inv: AuditInvoiceRecord) => {
    setReconcilingId(inv.id);
    try {
      const res = await fetch('/api/finops-erp/invoices/reconcile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          invoiceId: inv.id,
          paymentRef: `PSE-SETTLED-${Date.now().toString().slice(-6)}`
        })
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error conciliando factura');
      await onRefresh();
      setSelectedInvoice(prev =>
        prev && prev.id === inv.id
          ? { ...prev, direction: 'PAGADA', dian_status: 'VALIDADA_DIAN', blockchain_hash: data.blockchainHash }
          : prev
      );
      onNotify(data.message || `Factura ${inv.invoice_number} conciliada y sellada.`);
    } catch (err: any) {
      onNotify(err.message, 'error');
    } finally {
      setReconcilingId(null);
    }
  };

  return (
    <div className="space-y-6 font-sans text-slate-200">
      {/* 1. TESORERÍA EMPRESARIAL & FLUJO CORPORATIVO */}
      <div className="p-5 rounded-2xl bg-[#0D0E12] border border-amber-500/25 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">
                LuminaX Treasury · Módulo Empresa & Crypto Treasury
              </h2>
              <p className="text-xs text-slate-400">
                Cada número tiene respaldo contable, contractual y tributario verificable ante la DIAN.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Buscar contrato, factura o CUFE..."
                className="pl-8 pr-3 py-2 rounded-xl bg-[#0A0B0E] border border-white/15 text-xs text-white placeholder:text-slate-500 focus:border-amber-500 outline-none w-60"
              />
            </div>
            <button
              onClick={() => {
                downloadCSV(
                  invoices.map(i => ({
                    Factura: i.invoice_number,
                    Tercero: i.client_or_provider,
                    Estado: i.direction,
                    Monto_COP: i.amount_cop,
                    Monto_USD: i.amount_usd,
                    CUFE: i.cufe,
                    DIAN: i.dian_status,
                    Hash_Blockchain: i.blockchain_hash
                  })),
                  'LUMINAX_AUDITORIA_FACTURAS.csv'
                );
                onNotify('Libro de Auditoría de Facturas exportado en CSV.');
              }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              Exportar Auditoría CSV
            </button>
          </div>
        </div>

        {/* 7-Step Corporate Flow */}
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-2.5">
            Ciclo Operativo Empresarial Auditado
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {ENTERPRISE_FLOW.map((step, i) => (
              <React.Fragment key={step}>
                <div className="px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/10 text-xs font-semibold text-slate-200 flex items-center gap-1.5">
                  <span className="text-amber-400 font-mono text-[11px]">{i + 1}.</span>
                  <span>{step}</span>
                </div>
                {i < ENTERPRISE_FLOW.length - 1 && (
                  <ArrowRight className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Enterprise KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10">
            <div className="text-[11px] text-slate-400">Liquidez Total Tesorería</div>
            <div className="text-lg font-bold text-white font-mono tabular-nums mt-0.5">
              {formatUSD(enterprise.totalLiquidUSD)}
            </div>
            <div className="text-[11px] text-slate-400 font-mono tabular-nums">
              ≈ {formatCOP(enterprise.totalLiquidCOP)}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10">
            <div className="text-[11px] text-slate-400">Facturas por Cobrar</div>
            <div className="text-lg font-bold text-amber-300 font-mono tabular-nums mt-0.5">
              {formatCOP(enterprise.receivablesCOP)}
            </div>
            <div className="text-[11px] text-slate-400 font-mono tabular-nums">
              ≈ {formatUSD(enterprise.receivablesCOP / trm)}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10">
            <div className="text-[11px] text-slate-400">Facturas Pagadas (Conciliadas)</div>
            <div className="text-lg font-bold text-emerald-400 font-mono tabular-nums mt-0.5">
              {formatCOP(enterprise.paidInvoicesCOP)}
            </div>
            <div className="text-[11px] text-slate-400">Respaldadas con CUFE + XML + Soporte</div>
          </div>

          <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10">
            <div className="text-[11px] text-slate-400">Cuentas por Pagar Proveedores</div>
            <div className="text-lg font-bold text-rose-300 font-mono tabular-nums mt-0.5">
              {formatCOP(enterprise.payablesCOP)}
            </div>
            <div className="text-[11px] text-slate-400 font-mono tabular-nums">
              ≈ {formatUSD(enterprise.payablesCOP / trm)}
            </div>
          </div>
        </div>
      </div>

      {/* 2. ALIADOS FINANCIEROS & CRYPTO TREASURY */}
      <div className="p-5 rounded-2xl bg-[#0D0E12] border border-white/10 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Landmark className="w-4 h-4 text-amber-400" />
              Aliados Financieros & Crypto Treasury (SOL · USDT · LUM · Fiat)
            </h3>
            <p className="text-xs text-slate-400">
              Infraestructura híbrida de tesorería, recaudo, operación rápida, conversión cripto y liquidación blockchain.
            </p>
          </div>
          <span className="text-xs font-mono text-emerald-400 font-semibold whitespace-nowrap">
            {enterprise.accounts.length} Canales Activos
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-[11px] text-slate-400 uppercase">
                <th className="py-2 pr-3 font-semibold">Entidad / Aliado</th>
                <th className="py-2 px-3 font-semibold">Función Estratégica</th>
                <th className="py-2 px-3 font-semibold">Cuenta / Wallet</th>
                <th className="py-2 px-3 font-semibold text-right">Saldo Nativo</th>
                <th className="py-2 pl-3 font-semibold text-right">Equivalente USD</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs">
              {enterprise.accounts.map(acc => (
                <tr key={acc.id} className="hover:bg-white/[0.02]">
                  <td className="py-2.5 pr-3 font-semibold text-white">{acc.entity_name}</td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded bg-white/5 text-amber-300 font-medium text-[11px]">
                      {acc.ally_role}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-400">{acc.account_masked}</td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-white whitespace-nowrap">
                    {acc.currency === 'COP'
                      ? formatCOP(acc.balance_native)
                      : `${acc.balance_native.toLocaleString('en-US')} ${acc.currency}`}
                  </td>
                  <td className="py-2.5 pl-3 text-right font-mono tabular-nums text-emerald-400 font-bold whitespace-nowrap">
                    {formatUSD(acc.balance_usd)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 3. REPOSITORIO ÚNICO DE CONTRATOS (Cliente, Proveedor, Tesorería) */}
      <div className="p-5 rounded-2xl bg-[#0D0E12] border border-white/10 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <FileText className="w-4 h-4 text-amber-400" />
              Repositorio Único de Contratos Financieros ({filteredContracts.length})
            </h3>
            <p className="text-xs text-slate-400">
              Contratos de Cliente, Proveedores Cloud/AI (Microsoft, Google, OpenAI, AWS, Hostinger) y Liquidaciones de Tesorería.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {(['ALL', 'CLIENT', 'PROVIDER', 'TREASURY'] as const).map(filter => {
              const labels = {
                ALL: 'Todos',
                CLIENT: 'Clientes',
                PROVIDER: 'Proveedores',
                TREASURY: 'Tesorería'
              };
              const active = contractFilter === filter;
              return (
                <button
                  key={filter}
                  onClick={() => setContractFilter(filter)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                      : 'bg-white/5 text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  {labels[filter]}
                </button>
              );
            })}
            <button
              onClick={() => setShowNewContractForm(v => !v)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Nuevo Contrato
            </button>
          </div>
        </div>

        {/* Create Contract Form */}
        {showNewContractForm && (
          <form onSubmit={handleCreateContract} className="p-4 rounded-xl bg-[#0A0B0E] border border-amber-500/35 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
                Registrar & Firmar Nuevo Contrato
              </h4>
              <button type="button" onClick={() => setShowNewContractForm(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Tipo de Contrato</label>
                <select
                  value={newContractType}
                  onChange={e => setNewContractType(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                >
                  <option value="CLIENT">Contrato de Cliente</option>
                  <option value="PROVIDER">Contrato de Proveedor</option>
                  <option value="TREASURY">Contrato de Tesorería</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Contraparte / Proveedor</label>
                <input
                  type="text"
                  value={counterparty}
                  onChange={e => setCounterparty(e.target.value)}
                  placeholder="Ej. AWS, Cliente S.A.S., Bancolombia -> Binance"
                  className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                  required
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Servicio / Operación</label>
                <input
                  type="text"
                  value={serviceOrPair}
                  onChange={e => setServiceOrPair(e.target.value)}
                  placeholder="Ej. Licencia SaaS o Conversión USDC"
                  className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Valor</label>
                  <input
                    type="number"
                    min="1"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder="1000"
                    className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Moneda</label>
                  <select
                    value={currency}
                    onChange={e => setCurrency(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                  >
                    <option value="COP">COP</option>
                    <option value="USD">USD</option>
                    <option value="USDC">USDC</option>
                    <option value="SOL">SOL</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Ciclo / Modalidad</label>
                <select
                  value={billingCycle}
                  onChange={e => setBillingCycle(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                >
                  <option value="MENSUAL">Mensual</option>
                  <option value="ANUAL">Anual</option>
                  <option value="PAGO_UNICO">Pago Único</option>
                  <option value="LIQUIDACION_ATOMICA">Liquidación Atómica</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Forma de Pago</label>
                <input
                  type="text"
                  value={paymentMethod}
                  onChange={e => setPaymentMethod(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Renovación / Vencimiento</label>
                <input
                  type="date"
                  value={renewalOrDueDate}
                  onChange={e => setRenewalOrDueDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] text-slate-400 mb-1">Responsable</label>
                <input
                  type="text"
                  value={responsiblePerson}
                  onChange={e => setResponsiblePerson(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                />
              </div>
            </div>

            {newContractType === 'TREASURY' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-white/10 text-xs">
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Banco Origen</label>
                  <input
                    type="text"
                    value={originBank}
                    onChange={e => setOriginBank(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Banco / Wallet Destino</label>
                  <input
                    type="text"
                    value={destBank}
                    onChange={e => setDestBank(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Cripto Utilizada</label>
                  <input
                    type="text"
                    value={cryptoAsset}
                    onChange={e => setCryptoAsset(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-slate-400 mb-1">Tasa de Cambio</label>
                  <input
                    type="number"
                    step="0.01"
                    value={exchangeRate}
                    onChange={e => setExchangeRate(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg bg-[#0D0E12] border border-white/15 text-white font-mono"
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={submittingContract}
                className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold cursor-pointer"
              >
                {submittingContract ? 'Firmando...' : 'Guardar y Sellar Contrato'}
              </button>
            </div>
          </form>
        )}

        {/* Contracts Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/10 text-[11px] text-slate-400 uppercase">
                <th className="py-2 pr-3 font-semibold">Código / Tipo</th>
                <th className="py-2 px-3 font-semibold">Contraparte & Servicio</th>
                <th className="py-2 px-3 font-semibold">Detalles Pago / Ruta Tesorería</th>
                <th className="py-2 px-3 font-semibold">Renovación / Responsable</th>
                <th className="py-2 px-3 font-semibold text-right">Valor</th>
                <th className="py-2 pl-3 font-semibold text-right">Firma & PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-xs">
              {filteredContracts.map(c => (
                <tr key={c.id} className="hover:bg-white/[0.02]">
                  <td className="py-2.5 pr-3 whitespace-nowrap">
                    <div className="font-mono font-bold text-white">{c.code}</div>
                    <span className={`inline-block mt-0.5 px-1.5 py-0.5 rounded text-[10px] font-bold ${
                      c.contract_type === 'CLIENT'
                        ? 'bg-emerald-500/15 text-emerald-300'
                        : c.contract_type === 'PROVIDER'
                        ? 'bg-cyan-500/15 text-cyan-300'
                        : 'bg-amber-500/15 text-amber-300'
                    }`}>
                      {c.contract_type === 'CLIENT' ? 'CLIENTE' : c.contract_type === 'PROVIDER' ? 'PROVEEDOR' : 'TESORERÍA'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <div className="font-semibold text-white">{c.counterparty}</div>
                    <div className="text-[11px] text-slate-400">{c.service_or_pair}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    {c.contract_type === 'TREASURY' ? (
                      <div className="text-[11px] space-y-0.5">
                        <div className="text-slate-200">{c.origin_bank} → {c.dest_bank}</div>
                        <div className="font-mono text-amber-300">
                          {c.crypto_asset} · Tasa {c.exchange_rate} · {c.tx_hash}
                        </div>
                      </div>
                    ) : (
                      <div className="text-[11px]">
                        <div className="text-slate-200">{c.payment_method}</div>
                        <div className="text-slate-400">Ciclo: {c.billing_cycle}</div>
                      </div>
                    )}
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    <div className="font-mono text-slate-200">{c.renewal_or_due_date}</div>
                    <div className="text-[11px] text-slate-400">{c.responsible_person} · {c.status}</div>
                  </td>
                  <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold text-white whitespace-nowrap">
                    {c.currency === 'COP'
                      ? formatCOP(c.amount)
                      : `${c.amount.toLocaleString('en-US')} ${c.currency}`}
                  </td>
                  <td className="py-2.5 pl-3 text-right whitespace-nowrap">
                    <button
                      onClick={() => handleDownloadContractPDF(c)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-amber-300 text-[11px] font-semibold cursor-pointer"
                      title={`Firma: ${c.signature_hash}`}
                    >
                      <Download className="w-3 h-3" />
                      PDF
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 4. AUDITORÍA COMPLETA POR FACTURA (Factura -> CUFE -> PDF -> XML -> Pago -> Soporte) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 p-5 rounded-2xl bg-[#0D0E12] border border-white/10 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Auditoría de Facturas & Trazabilidad Total
              </h3>
              <p className="text-xs text-slate-400">Haz clic en una factura para inspeccionar su cadena verificable completa.</p>
            </div>
            <div className="flex items-center gap-1.5">
              {(['ALL', 'POR_COBRAR', 'POR_PAGAR', 'PAGADA'] as const).map(dir => (
                <button
                  key={dir}
                  onClick={() => setInvoiceFilter(dir)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                    invoiceFilter === dir
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-white/5 text-slate-400 hover:text-white'
                  }`}
                >
                  {dir === 'ALL' ? 'Todas' : dir.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/10 text-[11px] text-slate-400 uppercase">
                  <th className="py-2 pr-2 font-semibold">Factura</th>
                  <th className="py-2 px-2 font-semibold">Cliente / Proveedor</th>
                  <th className="py-2 px-2 font-semibold">Estado</th>
                  <th className="py-2 pl-2 font-semibold text-right">Valor</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-xs">
                {filteredInvoices.map(inv => {
                  const isSel = selectedInvoice?.id === inv.id;
                  return (
                    <tr
                      key={inv.id}
                      onClick={() => setSelectedInvoice(inv)}
                      className={`cursor-pointer transition-colors ${
                        isSel ? 'bg-amber-500/10' : 'hover:bg-white/[0.03]'
                      }`}
                    >
                      <td className="py-2.5 pr-2 whitespace-nowrap">
                        <div className="font-mono font-bold text-white">{inv.invoice_number}</div>
                        <div className="text-[10px] text-slate-400">{inv.issue_date}</div>
                      </td>
                      <td className="py-2.5 px-2">
                        <div className="font-medium text-slate-200">{inv.client_or_provider}</div>
                        <div className="text-[10px] font-mono text-slate-400 truncate max-w-[220px]">
                          CUFE: {inv.cufe}
                        </div>
                      </td>
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          inv.direction === 'PAGADA'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : inv.direction === 'POR_COBRAR'
                            ? 'bg-amber-500/15 text-amber-300'
                            : 'bg-rose-500/15 text-rose-300'
                        }`}>
                          {inv.direction.replace('_', ' ')}
                        </span>
                      </td>
                      <td className="py-2.5 pl-2 text-right font-mono tabular-nums whitespace-nowrap">
                        <div className="font-bold text-white">{formatCOP(inv.amount_cop)}</div>
                        <div className="text-[10px] text-slate-400">{formatUSD(inv.amount_usd)}</div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Traceability Inspector: Factura -> CUFE -> PDF -> XML -> Pago -> Soporte */}
        <div className="lg:col-span-5 p-5 rounded-2xl bg-[#0D0E12] border border-emerald-500/25 space-y-4">
          {selectedInvoice ? (
            <>
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-white/10">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-emerald-400 font-bold">
                    Cadena de Evidencia 6 Nodos
                  </span>
                  <h4 className="text-base font-bold text-white font-mono">{selectedInvoice.invoice_number}</h4>
                  <p className="text-xs text-slate-400">{selectedInvoice.client_or_provider}</p>
                </div>
                <span className="px-2 py-1 rounded bg-white/5 border border-white/10 text-[10px] font-mono text-emerald-300">
                  {selectedInvoice.dian_status}
                </span>
              </div>

              {/* 6-Node Verification Chain */}
              <div className="space-y-2.5 text-xs">
                {[
                  {
                    step: '1. Factura Emitida / Recibida',
                    value: `${selectedInvoice.invoice_number} · ${formatCOP(selectedInvoice.amount_cop)}`,
                    icon: Receipt
                  },
                  {
                    step: '2. CUFE Validado DIAN',
                    value: selectedInvoice.cufe,
                    icon: ShieldCheck
                  },
                  {
                    step: '3. Representación Gráfica PDF',
                    value: selectedInvoice.pdf_ref,
                    icon: FileText
                  },
                  {
                    step: '4. Archivo XML UBL 2.1',
                    value: selectedInvoice.xml_ubl_status,
                    icon: FileCode
                  },
                  {
                    step: '5. Referencia de Pago & Hash',
                    value: `${selectedInvoice.payment_ref} · ${selectedInvoice.blockchain_hash}`,
                    icon: CreditCard
                  },
                  {
                    step: '6. Documento Soporte & Contrato',
                    value: selectedInvoice.support_document,
                    icon: ExternalLink
                  }
                ].map(node => {
                  const Icon = node.icon;
                  return (
                    <div key={node.step} className="p-2.5 rounded-xl bg-white/[0.02] border border-white/10 flex items-start gap-2.5">
                      <div className="p-1.5 rounded-lg bg-emerald-500/15 text-emerald-400 shrink-0">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-[11px] font-bold text-slate-300">{node.step}</div>
                        <div className="text-[11px] font-mono text-slate-400 break-all">{node.value}</div>
                      </div>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    </div>
                  );
                })}
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <button
                  onClick={() => handleDownloadAuditInvoicePDF(selectedInvoice)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 text-amber-400" />
                  Descargar PDF
                </button>
                <button
                  onClick={() => handleDownloadAuditXML(selectedInvoice)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-white cursor-pointer"
                >
                  <FileCode className="w-3.5 h-3.5 text-cyan-400" />
                  Descargar XML UBL
                </button>
                {selectedInvoice.direction !== 'PAGADA' && (
                  <button
                    onClick={() => handleReconcileInvoice(selectedInvoice)}
                    disabled={reconcilingId === selectedInvoice.id}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-slate-950 text-xs font-bold cursor-pointer ml-auto"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {reconcilingId === selectedInvoice.id ? 'Conciliando...' : 'Conciliar & Sellar Pago'}
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="py-12 text-center text-xs text-slate-400">
              Selecciona una factura de la tabla para auditar su respaldo documental completo.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
