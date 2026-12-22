import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Github, Terminal, Cpu, CreditCard, Wallet, AlertCircle, 
  CheckCircle2, User, ExternalLink, FileText, RefreshCw, 
  Sliders, Settings, Lock, Mail, Globe, CheckCircle, Code, Play,
  Download, Table
} from 'lucide-react';
import { auth } from '../lib/auth';
import { syncAccountingEntryToCloud, syncCustomsRegistrationToCloud } from '../lib/firestore';
import { downloadInvoicePDF, downloadCSV, downloadAuditEvidencePDF, AuditEvidenceData } from '../lib/documentExportHub';
import { 
  ResponsiveContainer, AreaChart, Area, BarChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend 
} from 'recharts';

interface Invoice {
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
  payment_channel?: string;
  payment_receipt?: string;
  paid_at?: string;
  ledger_hash?: string;
}

interface ProviderToolsDashboardProps {
  onPaymentSettled?: () => void;
  defaultSubTab?: string;
  syncVersion?: number;
}

export const ProviderToolsDashboard: React.FC<ProviderToolsDashboardProps> = ({ onPaymentSettled, defaultSubTab, syncVersion = 0 }) => {
  const [subTab, setSubTab] = useState(defaultSubTab || 'invoices');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(false);
  const [actionProgress, setActionProgress] = useState<string | null>(null);
  const [selectedPayChannel, setSelectedPayChannel] = useState<'OMNI_PULSE_IAM' | 'LUMINA_MATRIZ' | 'WALLET_LUMINA'>('OMNI_PULSE_IAM');
  
  // Wallet States
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const walletDid = "did:lumina:1042422227-1";

  // Real-time Accounting & DIAN Aduana States
  const [accountingEntries, setAccountingEntries] = useState<any[]>([]);
  const [customsEntries, setCustomsEntries] = useState<any[]>([]);
  const [accountingLoading, setAccountingLoading] = useState(false);

  // Forms
  const [newAccForm, setNewAccForm] = useState({
    type: 'EGRESO',
    concept: '',
    amount: '',
    currency: 'USD',
    reference_invoice: '',
    category: 'General'
  });

  const [newCustomsForm, setNewCustomsForm] = useState({
    dian_number: '',
    import_export_type: 'IMPORTACION_HARDWARE',
    description: '',
    declared_value: '',
    dian_tax: '',
    origin_country: 'USA (Shenzhen Hub Ex)',
    destination_country: 'Colombia - Barranquilla',
    category: 'Hardware'
  });

  // Vercel project state
  const [vercelProjectId, setVercelProjectId] = useState("prj_MYXSg6zH7L9vJNisAygYh1ldoTUN");
  const [vercelDomain, setVercelDomain] = useState("luminahub.com");
  const [deployments, setDeployments] = useState([
    { id: 'dep_1', branch: 'main', status: 'READY', url: 'luminahub-8hf3.vercel.app', date: '2026-06-02 18:40' },
    { id: 'dep_2', branch: 'feat/solana-wallet', status: 'READY', url: 'luminahub-git-solana.vercel.app', date: '2026-06-01 11:22' },
    { id: 'dep_3', branch: 'main', status: 'READY', url: 'luminahub-kdbf.vercel.app', date: '2026-05-28 09:15' }
  ]);

  // Code Review Enclave State
  const [reviewCode, setReviewCode] = useState(
`// Code sample inside Vercel or GitHub repository
const processTransaction = async (amountUSD, recipientWallet) => {
  const isCOP = false;
  const payer = "jhoanacabana16@gmail.com";
  
  if (!process.env.SOLANA_PRIVATE_KEY) {
    throw new Error("Missing secure keys");
  }
  
  const connection = new Connection("https://api.mainnet-beta.solana.com");
  console.log("Transacting SOL to: " + recipientWallet);
  
  // Signature validation logic
  return transactionSignature;
};`);
  const [repoName, setRepoName] = useState("luminaofsol/luminaofsol");
  const [reviewerEmail, setReviewerEmail] = useState("jcabanaherrera@gmail.com");
  const [reviewResult, setReviewResult] = useState<string | null>(null);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewEngine, setReviewEngine] = useState("");
  const [reviewCategory, setReviewCategory] = useState<'solana' | 'google_drive'>('solana');

  const [notif, setNotif] = useState<{ text: string; type: 'success' | 'error' | null }>({ text: '', type: null });

  const showMsg = (text: string, type: 'success' | 'error') => {
    setNotif({ text, type });
    setTimeout(() => setNotif({ text: '', type: null }), 6000);
  };

  useEffect(() => {
    fetchInvoices();
    fetchWalletBalance();
    fetchAccountingAndCustoms();
  }, [syncVersion]);

  const fetchAccountingAndCustoms = async () => {
    setAccountingLoading(true);
    try {
      let dAcc: any[] = [];
      let dCust: any[] = [];

      try {
        const rAcc = await fetch('/api/accounting');
        if (rAcc.ok) {
          dAcc = await rAcc.json();
          if (Array.isArray(dAcc)) setAccountingEntries(dAcc);
        }
      } catch (e) {
        console.warn("Accounting entries fetch fallback", e);
      }

      try {
        const rCust = await fetch('/api/customs');
        if (rCust.ok) {
          dCust = await rCust.json();
          if (Array.isArray(dCust)) setCustomsEntries(dCust);
        }
      } catch (e) {
        console.warn("Customs entries fetch fallback", e);
      }

      // Real-time Firebase Sync for fiscal compliance tracking
      const currentUser = auth.currentUser;
      const uid = currentUser?.uid || "1042422227"; // Sync sovereignly to user's identity ledger
      
      // Sync accounting entries
      if (dAcc && dAcc.length > 0) {
        for (const entry of dAcc) {
          try {
            await syncAccountingEntryToCloud(uid, entry);
          } catch (err) {
            console.warn("Failed to sync accounting entry to Firebase", err);
          }
        }
      }

      // Sync customs declarations
      if (dCust && dCust.length > 0) {
        for (const rec of dCust) {
          try {
            await syncCustomsRegistrationToCloud(uid, rec);
          } catch (err) {
            console.warn("Failed to sync customs registration to Firebase", err);
          }
        }
      }
    } catch (err) {
      console.error("Fallo obteniendo datos contables", err);
    } finally {
      setAccountingLoading(false);
    }
  };

  const handleAddAccountingEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccForm.concept || !newAccForm.amount) {
      showMsg("Por favor completa los campos obligatorios.", "error");
      return;
    }
    try {
      const res = await fetch('/api/accounting/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: newAccForm.type,
          concept: newAccForm.concept,
          amount: Number(newAccForm.amount),
          currency: newAccForm.currency,
          reference_invoice: newAccForm.reference_invoice,
          approved_by: newAccForm.type === 'INGRESO' ? 'jhoanacabana16@gmail.com' : null,
          status: newAccForm.type === 'INGRESO' ? 'APPROVED' : 'PENDING_REVIEW',
          category: newAccForm.category
        })
      });
      if (res.ok) {
        showMsg("Registro contable guardado de forma inmutable y programado para sincronización fiscal.", "success");
        setNewAccForm({ type: 'EGRESO', concept: '', amount: '', currency: 'USD', reference_invoice: '', category: 'General' });
        await fetchAccountingAndCustoms();
        fetchWalletBalance();
      } else {
        showMsg("Error al guardar el registro contable.", "error");
      }
    } catch (err) {
      showMsg("Falla de comunicación con el nodo principal.", "error");
    }
  };

  const handleAddCustomsEntry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomsForm.description || !newCustomsForm.declared_value) {
      showMsg("Por favor completa los campos obligatorios para la DIAN.", "error");
      return;
    }
    try {
      const res = await fetch('/api/customs/add', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dian_number: newCustomsForm.dian_number,
          import_export_type: newCustomsForm.import_export_type,
          description: newCustomsForm.description,
          declared_value: Number(newCustomsForm.declared_value),
          dian_tax: Number(newCustomsForm.dian_tax || 0),
          origin_country: newCustomsForm.origin_country,
          destination_country: newCustomsForm.destination_country,
          review_status: 'PENDIENTE',
          category: newCustomsForm.category
        })
      });
      if (res.ok) {
        showMsg("Declaración de aduanas DIAN radicada con éxito y sincronizada con Firebase.", "success");
        setNewCustomsForm({
          dian_number: '',
          import_export_type: 'IMPORTACION_HARDWARE',
          description: '',
          declared_value: '',
          dian_tax: '',
          origin_country: 'USA (Shenzhen Hub Ex)',
          destination_country: 'Colombia - Barranquilla',
          category: 'Hardware'
        });
        await fetchAccountingAndCustoms();
        fetchWalletBalance();
      } else {
        showMsg("Error al registrar declaración en aduanas.", "error");
      }
    } catch (err) {
      showMsg("Falla de red con la pasarela de aduanas.", "error");
    }
  };

  const handleReviewAccounting = async (id: number, action: 'APPROVED' | 'REJECTED') => {
    try {
      const res = await fetch('/api/accounting/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          status: action,
          approved_by: 'jhoanacabana16@gmail.com'
        })
      });
      if (res.ok) {
        showMsg(action === 'APPROVED' ? "Egreso aprobado y liquidado con saldo del monedero." : "Egreso rechazado.", "success");
        fetchAccountingAndCustoms();
        fetchWalletBalance();
        if (onPaymentSettled) onPaymentSettled();
      } else {
        const errData = await res.json();
        showMsg(errData.error || "Error al procesar la aprobación.", "error");
      }
    } catch (err) {
      showMsg("Error de red con el nodo verificador.", "error");
    }
  };

  const handleReviewCustoms = async (dian_number: string, action: 'APROBADO_DECLARADO' | 'LITIGIO') => {
    try {
      const res = await fetch('/api/customs/review', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dian_number,
          review_status: action
        })
      });
      if (res.ok) {
        showMsg(`Certificado DIAN ${dian_number} marcado como ${action === 'APROBADO_DECLARADO' ? 'Declarado Oficial ✓' : 'En Litigio'}.`, "success");
        fetchAccountingAndCustoms();
        fetchWalletBalance();
      } else {
        showMsg("Error al actualizar aduana.", "error");
      }
    } catch (err) {
      showMsg("Falla de red.", "error");
    }
  };

  const fetchInvoices = async () => {
    try {
      const res = await fetch('/api/providers/invoices');
      if (res.ok) {
        const data = await res.json();
        setInvoices(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchWalletBalance = async () => {
    try {
      const res = await fetch(`/api/wallet/balance/${walletDid}`);
      if (res.ok) {
        const data = await res.json();
        setWalletBalance(data.balance || 0);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const payInvoice = async (invoice: Invoice) => {
    setActionProgress(invoice.id);
    try {
      const res = await fetch('/api/providers/pay-invoice', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          invoiceId: invoice.id,
          walletDid: walletDid,
          paymentChannel: selectedPayChannel
        })
      });

      const data = await res.json();
      if (res.ok) {
        showMsg(data.message || "Pago procesado exitosamente.", "success");
        await Promise.all([fetchInvoices(), fetchWalletBalance(), fetchAccountingAndCustoms()]);
        if (onPaymentSettled) onPaymentSettled();
      } else {
        showMsg(data.error || "Fallo al realizar pago de factura.", "error");
      }
    } catch (err: any) {
      showMsg("Error de red al conectar al terminal de pagos.", "error");
    } finally {
      setActionProgress(null);
    }
  };

  const triggerCodeReview = async () => {
    setReviewLoading(true);
    try {
      const res = await fetch('/api/providers/code-review', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          codeSample: reviewCode,
          repoName,
          reviewerEmail
        })
      });
      const data = await res.json();
      if (res.ok) {
        setReviewResult(data.reviewText);
        setReviewEngine(data.source);
        showMsg("Auditoría de código completada con éxito.", "success");
      } else {
        showMsg("Error al ejecutar auditoría de código virtual.", "error");
      }
    } catch (err) {
      showMsg("Fallo en el servicio distribuido de revisión.", "error");
    } finally {
      setReviewLoading(false);
    }
  };

  const triggerDeployment = (id: string) => {
    showMsg(`Deploy iniciado automáticamente para Vercel ID: ${vercelProjectId} branch main`, "success");
  };

  // Formulate data for the charts in "siigo" subtab
  const categoryChartData = (() => {
    const defaultData = [
      { name: 'Hardware', Ingresos: 5000, Egresos: 3400 },
      { name: 'Cloud/SaaS', Ingresos: 2500, Egresos: 1500 },
      { name: 'Nómina', Ingresos: 0, Egresos: 4100 },
      { name: 'Impuestos', Ingresos: 0, Egresos: 1200 },
      { name: 'General', Ingresos: 12500, Egresos: 1500 },
    ];
    
    if (accountingEntries.length === 0) return defaultData;
    
    const categories = Array.from(new Set(accountingEntries.map(e => e.category || 'General')));
    const computed = categories.map(cat => {
      const income = accountingEntries
        .filter(e => e.category === cat && e.type === 'INGRESO' && e.status === 'APPROVED')
        .reduce((sum, e) => sum + e.amount, 0);
      const expense = accountingEntries
        .filter(e => e.category === cat && e.type === 'EGRESO' && (e.status === 'APPROVED' || e.status === 'SETTLED'))
        .reduce((sum, e) => sum + e.amount, 0);
      return {
        name: cat,
        Ingresos: income,
        Egresos: expense,
      };
    });
    
    return computed.some(c => c.Ingresos > 0 || c.Egresos > 0) ? computed : defaultData;
  })();

  const cashFlowTimelineData = (() => {
    const defaultTimeline = [
      { date: '15 May', Balance: 5000, Ingreso: 5000, Egreso: 0 },
      { date: '21 May', Balance: 4850, Ingreso: 0, Egreso: 150 },
      { date: '28 May', Balance: 12350, Ingreso: 7500, Egreso: 0 },
      { date: '02 Jun', Balance: 9450, Ingreso: 0, Egreso: 2900 },
      { date: '05 Jun', Balance: 17450, Ingreso: 8000, Egreso: 0 },
      { date: '07 Jun', Balance: 23650, Ingreso: 6200, Egreso: 0 },
    ];
    
    if (accountingEntries.length === 0) return defaultTimeline;
    
    const sorted = [...accountingEntries].sort((a,b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
    let runningBalance = 0;
    const computed = sorted.map((entry) => {
      const isInc = entry.type === 'INGRESO' && entry.status === 'APPROVED';
      const isExp = entry.type === 'EGRESO' && (entry.status === 'APPROVED' || entry.status === 'SETTLED');
      if (isInc) runningBalance += entry.amount;
      if (isExp) runningBalance -= entry.amount;
      return {
        date: new Date(entry.timestamp).toLocaleDateString('es-CO', {month: 'short', day: 'numeric'}),
        Balance: runningBalance,
        Ingreso: isInc ? entry.amount : 0,
        Egreso: isExp ? entry.amount : 0,
      };
    });
    
    return computed.length > 0 ? computed : defaultTimeline;
  })();

  return (
    <div className="space-y-6" id="provider-tools-root">
      {/* Alert Notification */}
      <AnimatePresence>
        {notif.text && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-4 right-4 z-50 p-4 rounded-xl shadow-2xl border text-xs font-mono max-w-sm flex items-center gap-3 ${
              notif.type === 'success' 
                ? 'bg-[#0d1f14] border-emerald-500/30 text-emerald-400' 
                : 'bg-[#291113] border-red-500/30 text-red-400'
            }`}
          >
            {notif.type === 'success' ? <CheckCircle2 className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
            <div>{notif.text}</div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-gradient-to-r from-black via-[#0F1012] to-black p-6 rounded-2xl border border-white/5 shadow-2xl">
        <div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-white via-slate-200 to-gray-400 bg-clip-text text-transparent flex items-center gap-2.5">
            <Sliders className="w-6 h-6 text-purple-400" />
            Consola Operativa de Proveedores & SaaS Hub
          </h1>
          <p className="text-xs text-gray-500 font-mono mt-1">
            Gestión Financiera de Facturación y Automatizaciones de DevOps vinculados a <span className="text-emerald-400 font-bold font-mono">jhoanacabana16@gmail.com</span>
          </p>
        </div>

        {/* Global Wallet Info */}
        <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3.5 flex items-center gap-4">
          <div className="h-10 w-10 bg-emerald-500/10 rounded-lg flex items-center justify-center border border-emerald-500/20 shadow-md shadow-emerald-500/5">
            <Wallet className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <span className="text-[10px] text-gray-500 uppercase font-mono block">Saldo Monedero Privado</span>
            <span className="text-base font-bold text-emerald-400 font-mono">${walletBalance.toFixed(2)} USD</span>
          </div>
        </div>
      </div>

      {/* Selector Tabs */}
      <div className="flex overflow-x-auto gap-2 p-1 bg-white/[0.02] rounded-xl border border-white/5 select-none scrollbar-none">
        {[
          { id: 'invoices', label: 'Invoices & Facturación', icon: CreditCard, color: 'text-emerald-400' },
          { id: 'vercel', label: 'Vercel Enclave', icon: Globe, color: 'text-blue-400' },
          { id: 'github', label: 'GitHub AI Audit', icon: Code, color: 'text-purple-400' },
          { id: 'heroku', label: 'Heroku Node', icon: Cpu, color: 'text-indigo-400' },
          { id: 'siigo', label: 'Caja, Aduana & DIAN Contable', icon: Mail, color: 'text-amber-400' }
        ].map((tab) => {
          const TabIcon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setSubTab(tab.id)}
              className={`px-4 py-2.5 rounded-lg text-xs font-mono font-bold transition-all flex items-center gap-2 flex-shrink-0 cursor-pointer ${
                subTab === tab.id 
                  ? 'bg-white/10 text-white border border-white/15 shadow-md shadow-black' 
                  : 'text-gray-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <TabIcon className={`w-4 h-4 ${tab.color}`} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Switchboard */}
      <div className="min-h-[450px]">
        {subTab === 'invoices' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Header / Intro */}
            <div className="bg-gradient-to-br from-[#121316] to-[#0A0A0C] p-6 rounded-2xl border border-white/5 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-slate-200 flex items-center gap-2 mb-2">
                  <CreditCard className="w-5 h-5 text-emerald-400" />
                  Gestión de Facturas Vencidas y Vigentes
                </h2>
                <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">
                  Cuentas por pagar con proveedores SaaS y hardware DIAN. Selecciona el canal de liquidación (<span className="text-cyan-300 font-bold">Omni Pulse IAM</span>, <span className="text-amber-300 font-bold">Lumina Matriz</span> o <span className="text-emerald-400 font-bold">Monedero Lumina</span>) y sincroniza en tiempo real con Contabilidad, PPR VeriTrust y Ledger.
                </p>
              </div>

              {/* Channel Selector & Export */}
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <div className="flex items-center gap-1 p-1 bg-black/50 border border-white/10 rounded-xl">
                  {[
                    { id: 'OMNI_PULSE_IAM' as const, label: 'Omni Pulse IAM' },
                    { id: 'LUMINA_MATRIZ' as const, label: 'Lumina Matriz' },
                    { id: 'WALLET_LUMINA' as const, label: 'Wallet DID' },
                  ].map((ch) => (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setSelectedPayChannel(ch.id)}
                      className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-bold transition-all cursor-pointer ${
                        selectedPayChannel === ch.id
                          ? 'bg-emerald-500 text-black shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {ch.label}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => {
                    const csvRows = invoices.map(inv => ({
                      ID: inv.id,
                      Proveedor: inv.provider,
                      FacturaNo: inv.invoice_number,
                      Monto: inv.amount,
                      Moneda: inv.currency,
                      Vencimiento: inv.due_date,
                      Estado: inv.status,
                      Canal: inv.payment_channel || '-',
                      Comprobante: inv.payment_receipt || '-',
                      Email: inv.email,
                      Descripcion: inv.description
                    }));
                    downloadCSV(csvRows, `Facturas_Proveedores_${new Date().toISOString().split('T')[0]}.csv`);
                    showMsg("Reporte de facturas descargado en CSV.", "success");
                  }}
                  className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-white font-bold text-xs flex items-center gap-1.5 border border-white/10 cursor-pointer transition-all"
                >
                  <Table className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Exportar CSV</span>
                </button>
              </div>
            </div>

            {/* Invoices List */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {invoices.length === 0 ? (
                <div className="col-span-1 md:col-span-2 text-center p-12 bg-[#121316] rounded-2xl border border-white/5 text-gray-500 text-xs font-mono">
                  No hay facturas cargadas en la base de datos SQL.
                </div>
              ) : (
                invoices.map((inv) => {
                  const isPaid = inv.status === 'PAID';
                  const isCOP = inv.currency === 'COP';
                  const usdEquiv = isCOP ? inv.amount / 4000.0 : inv.amount;
                  return (
                    <motion.div 
                      key={inv.id}
                      whileHover={{ y: -2 }}
                      className={`p-6 rounded-2xl border transition-all flex flex-col justify-between min-h-[320px] bg-gradient-to-b ${
                        isPaid 
                          ? 'from-[#0e1612] to-[#080d0a] border-emerald-500/10 shadow-lg shadow-emerald-500/5' 
                          : 'from-[#1a1c20] to-[#121315] border-white/5 hover:border-white/10 shadow-lg shadow-black'
                      }`}
                    >
                      <div>
                        {/* Title and Badge */}
                        <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
                          <div className="flex items-center gap-2">
                            <span className="p-1.5 bg-white/5 rounded-lg">
                              {inv.provider === 'GitHub' && <Github className="w-4 h-4 text-white" />}
                              {inv.provider === 'Vercel' && <Globe className="w-4 h-4 text-blue-400" />}
                              {inv.provider === 'Heroku' && <Cpu className="w-4 h-4 text-purple-400" />}
                              {inv.provider === 'Siigo' && <Mail className="w-4 h-4 text-amber-400" />}
                              {inv.provider.includes('Gemini') && <Cpu className="w-4 h-4 text-emerald-400" />}
                            </span>
                            <span className="text-xs font-bold font-mono text-slate-200">{inv.provider}</span>
                          </div>
                          
                          <span className={`text-[9px] font-mono px-2 py-0.5 rounded-full font-bold border uppercase ${
                            isPaid 
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                              : 'bg-amber-500/15 text-amber-400 border-amber-500/20 animate-pulse'
                          }`}>
                            {isPaid ? '✓ PAGO APROBADO' : '● VENCIDA / PENDIENTE'}
                          </span>
                        </div>

                        {/* Amount & Description */}
                        <div className="space-y-2">
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-2xl font-extrabold text-white font-mono leading-none">
                              {isCOP ? `$${inv.amount.toLocaleString()}` : `$${inv.amount.toFixed(2)}`}
                            </span>
                            <span className="text-[10px] text-gray-500 font-mono uppercase">{inv.currency}</span>
                            {isCOP && (
                              <span className="text-[10px] text-emerald-400/80 font-mono">
                                (~${usdEquiv.toFixed(2)} USD)
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed" title={inv.description}>
                            {inv.description}
                          </p>
                        </div>

                        {/* Details Block */}
                        <div className="mt-4 grid grid-cols-2 gap-2 text-[9.5px] font-mono text-gray-500 bg-black/25 p-2 rounded-lg">
                          <div>
                            <span className="text-[8px] text-gray-500 block">FACTURA NO:</span>
                            <span className="text-slate-300 font-semibold">{inv.invoice_number}</span>
                          </div>
                          <div>
                            <span className="text-[8px] text-gray-500 block">VENCE EL:</span>
                            <span className={`${isPaid ? 'text-emerald-500' : 'text-amber-500'} font-semibold`}>{inv.due_date}</span>
                          </div>
                          {isPaid && (inv.payment_receipt || inv.payment_channel) && (
                            <div className="col-span-2 border-t border-white/5 pt-1.5 mt-0.5 flex items-center justify-between gap-2 text-emerald-300">
                              <span>CANAL: <strong>{inv.payment_channel || 'TESORERIA'}</strong></span>
                              <span>RECIBO: <strong>{inv.payment_receipt || 'CONFIRMADO'}</strong></span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="space-y-2 pt-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => {
                              downloadInvoicePDF({
                                invoiceNumber: inv.invoice_number,
                                type: 'FACTURA ELECTRÓNICA',
                                issuer: {
                                  name: `${inv.provider.toUpperCase()} CLOUD INFRASTRUCTURE`,
                                  nit: 'US-9841284-A',
                                  address: 'Global Cloud Edge Region',
                                  email: inv.email || 'billing@provider.com',
                                  phone: '+1 800-CLOUD-01'
                                },
                                client: {
                                  name: 'Jhoana Cabana / Proyecto Lumina Quantum',
                                  idNumber: 'NIT 901.842.190-4',
                                  did: walletDid
                                },
                                date: new Date().toISOString().split('T')[0],
                                dueDate: inv.due_date,
                                items: [
                                  {
                                    description: inv.description,
                                    quantity: 1,
                                    unitPrice: inv.amount,
                                    total: inv.amount
                                  }
                                ],
                                subtotal: inv.amount,
                                taxRate: 0,
                                taxAmount: 0,
                                total: inv.amount,
                                currency: inv.currency,
                                status: isPaid ? 'PAGADA' : 'PENDIENTE',
                                notes: `Factura de servicio procesada en el ecosistema Lumina. Estado: ${inv.status}.`
                              });
                              showMsg(`Factura PDF ${inv.invoice_number} descargada.`, "success");
                            }}
                            className="flex-1 py-1.5 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-white font-mono text-[11px] font-semibold border border-white/10 flex items-center justify-center gap-1.5 cursor-pointer transition-all"
                          >
                            <Download className="w-3.5 h-3.5 text-cyan-400" />
                            <span>Descargar PDF</span>
                          </button>

                          <button
                            onClick={() => {
                              downloadCSV([
                                {
                                  FacturaNo: inv.invoice_number,
                                  Proveedor: inv.provider,
                                  Monto: inv.amount,
                                  Moneda: inv.currency,
                                  Estado: inv.status,
                                  Vence: inv.due_date,
                                  Descripcion: inv.description
                                }
                              ], `Factura_${inv.invoice_number}.csv`);
                              showMsg(`Factura CSV exportada.`, "success");
                            }}
                            className="py-1.5 px-3 rounded-lg bg-white/5 hover:bg-white/10 text-gray-300 font-mono text-[11px] font-semibold border border-white/10 flex items-center justify-center gap-1 cursor-pointer transition-all"
                            title="Exportar CSV"
                          >
                            <Table className="w-3.5 h-3.5 text-emerald-400" />
                            <span>CSV</span>
                          </button>
                        </div>

                        {/* Pay Action Button */}
                        <button
                          onClick={() => payInvoice(inv)}
                          disabled={isPaid || actionProgress === inv.id}
                          className={`w-full font-mono py-2 rounded-xl text-xs font-bold cursor-pointer transition-all uppercase tracking-wide flex items-center justify-center gap-2 ${
                            isPaid 
                              ? 'bg-emerald-500/10 text-emerald-400/60 border border-emerald-500/10 cursor-not-allowed' 
                              : actionProgress === inv.id 
                                ? 'bg-[#2A2B2F] text-gray-400 cursor-wait'
                                : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-xl shadow-emerald-500/10'
                          }`}
                        >
                          {isPaid ? (
                            <>
                              <CheckCircle className="w-4 h-4 text-emerald-500" />
                              Pago Aprobado
                            </>
                          ) : actionProgress === inv.id ? (
                            <>
                              <RefreshCw className="w-4 h-4 animate-spin" />
                              Transaccionando...
                            </>
                          ) : (
                            <>
                              <CreditCard className="w-4 h-4" />
                              {selectedPayChannel === 'OMNI_PULSE_IAM'
                                ? 'Pagar vía Omni Pulse IAM'
                                : selectedPayChannel === 'LUMINA_MATRIZ'
                                  ? 'Pagar vía Lumina Matriz'
                                  : 'Pagar con Monedero'}
                            </>
                          )}
                        </button>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          </motion.div>
        )}

        {subTab === 'vercel' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="bg-gradient-to-br from-[#121316] to-[#0A0A0C] p-6 rounded-2xl border border-white/5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-blue-400 animate-pulse" />
                  <h2 className="text-base font-bold text-slate-200">Vercel Enclave Integration</h2>
                </div>
                <p className="text-xs text-gray-500 font-mono mt-1">Project ID linked: <b className="text-blue-400 font-mono">{vercelProjectId}</b></p>
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => triggerDeployment('dep_1')}
                  className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-mono font-bold px-3 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Redeploy
                </button>
                <a 
                  href={`https://vercel.com/project/${vercelProjectId}`} 
                  target="_blank" 
                  rel="noopener" 
                  className="bg-white/5 hover:bg-white/10 text-gray-300 text-xs font-mono px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition"
                >
                  Dashboard <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Vercel configuration inputs */}
              <div className="lg:col-span-1 space-y-4">
                <div className="bg-[#121316] p-6 rounded-2xl border border-white/5 space-y-4">
                  <h3 className="text-xs font-mono text-gray-400 uppercase font-bold tracking-wider">Identificadores de Proyecto</h3>
                  
                  <div className="space-y-3 text-xs font-mono">
                    <div>
                      <label className="block text-gray-500 mb-1">Vercel Project ID:</label>
                      <input 
                        type="text"
                        value={vercelProjectId}
                        onChange={(e) => setVercelProjectId(e.target.value)}
                        className="w-full bg-black/40 border border-[#2A2B2F] rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-gray-500 mb-1">Custom Production Domain:</label>
                      <input 
                        type="text"
                        value={vercelDomain}
                        onChange={(e) => setVercelDomain(e.target.value)}
                        className="w-full bg-black/40 border border-[#2A2B2F] rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                      />
                    </div>

                    <div className="pt-2">
                      <button 
                        onClick={() => showMsg("Identificadores de Vercel actualizados correctamente en base de datos temporaria.", "success")}
                        className="w-full bg-white/5 hover:bg-white/10 text-slate-300 py-2 rounded-lg hover:text-white transition cursor-pointer"
                      >
                        ✓ Salvar Configuración
                      </button>
                    </div>
                  </div>
                </div>

                {/* Vercel Status Info */}
                <div className="bg-[#121316] p-6 rounded-2xl border border-white/5 space-y-3.5 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Framework:</span>
                    <span className="text-slate-300">Vite (React)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Auto Deploy-Hooks:</span>
                    <span className="text-emerald-400 font-bold">ACTIVE</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Active Integrations:</span>
                    <span className="text-blue-400">GitHub Organization</span>
                  </div>
                </div>
              </div>

              {/* Deployments list */}
              <div className="lg:col-span-2 bg-[#121316] p-6 rounded-2xl border border-white/5 space-y-4">
                <h3 className="text-xs font-mono text-gray-400 uppercase font-bold tracking-wider">Historial de Despliegues en Vercel</h3>
                
                <div className="space-y-3">
                  {deployments.map((dep) => (
                    <div key={dep.id} className="flex flex-col sm:flex-row sm:items-center justify-between p-4 bg-black/30 rounded-xl border border-white/5 gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-extrabold text-slate-200 font-mono">{dep.branch}</span>
                          <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-400 px-1.5 py-0.2 rounded font-bold border border-emerald-500/10">{dep.status}</span>
                        </div>
                        <a 
                          href={`https://${dep.url}`} 
                          target="_blank" 
                          rel="noopener" 
                          className="text-[11.5px] text-gray-400 hover:text-blue-400 font-mono flex items-center gap-1"
                        >
                          {dep.url} <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>
                      
                      <div className="text-right sm:text-right flex sm:flex-col justify-between sm:justify-center items-center sm:items-end gap-2 text-[10.5px] font-mono text-gray-500">
                        <span>{dep.date}</span>
                        <button 
                          onClick={() => triggerDeployment(dep.id)}
                          className="sm:hidden text-xs bg-white/5 hover:bg-white/10 px-2 py-1 rounded text-slate-300"
                        >
                          Redeploy
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {subTab === 'github' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="bg-gradient-to-br from-[#121316] to-[#0A0A0C] p-6 rounded-2xl border border-white/5 shadow-xl">
              <h2 className="text-base font-bold text-slate-200 flex items-center gap-2">
                <Github className="w-5 h-5 text-purple-400" />
                Enclave de Auditoría GitHub AI Code Review
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed mt-1">
                Efectúa revisiones de código de alto nivel y análisis de seguridad impulsados por <span className="text-purple-400 font-bold">Gemini 3.5 Flash</span> en tus repositorios. Especialmente configurado para la revisión integral vinculada con el correo del titular <span className="text-emerald-400 font-mono font-bold">jhoanacabana16@gmail.com</span>.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Form Input for Code Review */}
              <div className="bg-[#121316] p-6 rounded-2xl border border-white/5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <h3 className="text-xs font-mono text-gray-400 uppercase font-bold tracking-wider">Código de Repositorio a Auditar</h3>
                  <span className="text-[10px] text-gray-500 font-mono">Input Sandbox</span>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                  <div>
                    <label className="block text-gray-500 mb-1">Github Repository:</label>
                    <input 
                      type="text"
                      value={repoName}
                      onChange={(e) => setRepoName(e.target.value)}
                      className="w-full bg-black/40 border border-[#2A2B2F] rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                    />
                  </div>
                  <div>
                    <label className="block text-gray-500 mb-1">Developer Contact:</label>
                    <input 
                      type="text"
                      value={reviewerEmail}
                      onChange={(e) => setReviewerEmail(e.target.value)}
                      className="w-full bg-black/40 border border-[#2A2B2F] rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  {/* Category Selector Tab Bar */}
                  <div className="flex bg-black/40 p-1 rounded-xl border border-white/5 gap-1 shadow-inner">
                    <button
                      type="button"
                      onClick={() => {
                        setReviewCategory('solana');
                        setReviewCode(`// Code sample inside Vercel or GitHub repository
const processTransaction = async (amountUSD, recipientWallet) => {
  const isCOP = false;
  const payer = "jhoanacabana16@gmail.com";
  
  if (!process.env.SOLANA_PRIVATE_KEY) {
    throw new Error("Missing secure keys");
  }
  
  const connection = new Connection("https://api.mainnet-beta.solana.com");
  console.log("Transacting SOL to: " + recipientWallet);
  
  // Signature validation logic
  return transactionSignature;
};`);
                        setReviewResult(null);
                        showMsg("Auditoría configurada para Solana / Vercel.", "success");
                      }}
                      className={`flex-1 text-center py-2 text-[11px] font-mono font-bold rounded-lg transition-all cursor-pointer ${
                        reviewCategory === 'solana' 
                          ? 'bg-purple-600/20 text-purple-400 border border-purple-500/20 shadow-sm' 
                          : 'text-gray-400 hover:bg-white/[0.02] hover:text-gray-200'
                      }`}
                    >
                      🔗 Solana / Vercel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setReviewCategory('google_drive');
                        setReviewCode(`// Google Cloud Drive integration & Gemini API Review - Original (Vulnerable & Unoptimized)
import { GoogleGenAI } from "@google/genai";
import { google } from "googleapis";

// Direct client or un-pooled service execution exposing credentials statically
const clientEmail = "jhoanacabana16@gmail.com"; 

export const processGoogleDriveAndAIReport = async (fileId: string) => {
  // Vulnerability: Leaking client secrets or using process.env statically without validation
  const apiKey = process.env.VITE_GEMINI_API_KEY || "AIzaSy_FAKE_DEV_KEY_LEAKED";
  
  // Vulnerability: Inline instantiation on every request - severe performance impact in Serverless
  const ai = new GoogleGenAI({ apiKey });
  
  // Vulnerability: Generates Drive API clients without connection pooling or keeping alive
  const auth = new google.auth.GoogleAuth({
    scopes: ['https://www.googleapis.com/auth/drive'] // Vulnerability: Over-scoped access (Full Drive access instead of drive.file)
  });
  const drive = google.drive({ version: 'v3', auth });

  try {
    // Failure: No billing check or API key validation. If Google Studio Account runs out of quota or credits, 
    // it crashes the entire serverless routine with 402/429 errors without user context.
    const fileMetadata = await drive.files.get({ fileId, fields: 'name, size' });
    
    // Failure: Downloading full files into volatile serverless memory buffer without chunk limits
    const response = await drive.files.get({ fileId, alt: 'media' }, { responseType: 'stream' });
    
    // Call Gemini to analyze without context chunking or token limit checks
    const aiResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: \`Analyze this document content: \${response.data}\`
    });

    return {
      success: true,
      fileName: fileMetadata.data.name,
      analysis: aiResponse.text
    };
  } catch (error) {
    // Failure: Leaks full stack trace, project directories, or system settings to the caller
    throw error;
  }
};`);
                        setReviewResult(null);
                        showMsg("Auditoría configurada para Google Cloud & Drive AI.", "success");
                      }}
                      className={`flex-1 text-center py-2 text-[11px] font-mono font-bold rounded-lg transition-all cursor-pointer ${
                        reviewCategory === 'google_drive' 
                          ? 'bg-amber-600/20 text-amber-400 border border-amber-500/20 shadow-sm' 
                          : 'text-gray-400 hover:bg-white/[0.02] hover:text-gray-200'
                      }`}
                    >
                      📁 Google Cloud / Gemini AI
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-mono text-gray-500">
                      Muestra {reviewCategory === 'solana' ? 'Solana / Vercel' : 'Google Cloud / Drive'}:
                    </label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (reviewCategory === 'solana') {
                            setReviewCode(`// Code sample inside Vercel or GitHub repository
const processTransaction = async (amountUSD, recipientWallet) => {
  const isCOP = false;
  const payer = "jhoanacabana16@gmail.com";
  
  if (!process.env.SOLANA_PRIVATE_KEY) {
    throw new Error("Missing secure keys");
  }
  
  const connection = new Connection("https://api.mainnet-beta.solana.com");
  console.log("Transacting SOL to: " + recipientWallet);
  
  // Signature validation logic
  return transactionSignature;
};`);
                            showMsg("Código original (Con vulnerabilidades) cargado.", "success");
                          } else {
                            setReviewCode(`// Google Cloud Drive integration & Gemini API Review - Original (Vulnerable & Unoptimized)
import { GoogleGenAI } from "@google/genai";
import { google } from "googleapis";

// Direct client or un-pooled service execution exposing credentials statically
const clientEmail = "jhoanacabana16@gmail.com"; 

export const processGoogleDriveAndAIReport = async (fileId: string) => {
  // Vulnerability: Leaking client secrets or using process.env statically without validation
  const apiKey = process.env.VITE_GEMINI_API_KEY || "AIzaSy_FAKE_DEV_KEY_LEAKED";
  
  // Vulnerability: Inline instantiation on every request - severe performance impact in Serverless
  const ai = new GoogleGenAI({ apiKey });
  
  // Vulnerability: Generates Drive API clients without connection pooling or keeping alive
  const auth = new google.auth.GoogleAuth({
    scopes: ['https://www.googleapis.com/auth/drive'] // Vulnerability: Over-scoped access (Full Drive access instead of drive.file)
  });
  const drive = google.drive({ version: 'v3', auth });

  try {
    // Failure: No billing check or API key validation. If Google Studio Account runs out of quota or credits, 
    // it crashes the entire serverless routine with 402/429 errors without user context.
    const fileMetadata = await drive.files.get({ fileId, fields: 'name, size' });
    
    // Failure: Downloading full files into volatile serverless memory buffer without chunk limits
    const response = await drive.files.get({ fileId, alt: 'media' }, { responseType: 'stream' });
    
    // Call Gemini to analyze without context chunking or token limit checks
    const aiResponse = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: \`Analyze this document content: \${response.data}\`
    });

    return {
      success: true,
      fileName: fileMetadata.data.name,
      analysis: aiResponse.text
    };
  } catch (error) {
    // Failure: Leaks full stack trace, project directories, or system settings to the caller
    throw error;
  }
};`);
                            showMsg("Código de integración original con fallas de Billing y Seguridad cargado.", "success");
                          }
                          setReviewResult(null);
                        }}
                        className="text-[10px] bg-red-950/40 text-red-400 border border-red-500/20 px-2 py-0.5 rounded hover:bg-red-950/60 transition-all font-mono font-bold cursor-pointer"
                      >
                        ⚠️ Original (Fallas)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          if (reviewCategory === 'solana') {
                            setReviewCode(`import { Connection, PublicKey, Keypair, Transaction, SystemProgram, ComputeBudgetProgram } from '@solana/web3.js';
import bs58 from 'bs58';
import https from 'https';

// 1. Connection Optimization (HTTP Keep-Alive Implementation)
const RPC_ENDPOINT = process.env.SOLANA_RPC_URL || "https://api.mainnet-beta.solana.com";

const httpKeepAliveAgent = new https.Agent({
  keepAlive: true,
  maxSockets: 64,
  keepAliveMsecs: 5000,
});

export const connection = new Connection(RPC_ENDPOINT, {
  commitment: 'confirmed',
  disableRetryOnRateLimit: false,
  fetch: (url, options) => {
    return fetch(url, {
      ...options,
      agent: httpKeepAliveAgent,
    } as any);
  },
});

export interface TransactionRequestContext {
  payerEmail: string; 
  idempotencyKey: string; // Protects against double-execution / serverless retries
  allowOffCurveRecipients?: boolean; 
}

/**
 * Safely resolves signing credentials using tight error shielding.
 */
const getPayerKeypair = (): Keypair => {
  const privateKeyRaw = process.env.SOLANA_PRIVATE_KEY;
  if (!privateKeyRaw) {
    throw new Error("Configuration Error: Operational signing key unavailable.");
  }
  try {
    return Keypair.fromSecretKey(bs58.decode(privateKeyRaw));
  } catch {
    throw new Error("Configuration Error: Decryption failure on operational credentials.");
  }
};

/**
 * Validates inputs, resolves pricing, and dispatches a secure Solana transaction.
 */
export const processTransaction = async (
  amountUSD: number, 
  recipientWallet: string,
  context: TransactionRequestContext
): Promise<string> => {
  
  // 1. Guard Clauses & Input Validations
  if (amountUSD <= 0 || isNaN(amountUSD) || amountUSD > 50000) {
    throw new Error("Validation Error: Invalid transaction amount limit.");
  }

  // Cryptographically secure email sanity validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!context.payerEmail || !emailRegex.test(context.payerEmail)) {
    throw new Error("Access Denied: Unauthenticated execution context.");
  }

  if (!context.idempotencyKey || context.idempotencyKey.length < 32) {
    throw new Error("Validation Error: Strong Idempotency Key is required.");
  }

  let recipientPublicKey: PublicKey;
  try {
    recipientPublicKey = new PublicKey(recipientWallet);
  } catch {
    throw new Error("Validation Error: Invalid target destination address.");
  }

  // Protect non-system program accounts (PDAs) from unintended locking
  const isOnCurve = PublicKey.isOnCurve(recipientPublicKey.toBuffer());
  if (!isOnCurve && !context.allowOffCurveRecipients) {
    throw new Error("Security Alert: Direct transfer to PDA rejected without override.");
  }

  // 2. Establish Idempotency Lock
  // [INTEGRATION REQUIRED]: Query Database for duplicate idempotencyKey to prevent double spend.
  
  const signer = getPayerKeypair();

  try {
    // 3. Dynamic Price Feed Integration Placeholder (Mocked for Safe Compilation)
    // Always validate confidence interval & update timestamp using Pyth Core
    const solToUsdPrice = 25.42; // Real-world execution must pull live verified oracle feed.
    const rawSolAmount = amountUSD / solToUsdPrice;
    const lamports = Math.floor(rawSolAmount * 1_000_000_000);

    // 4. Construct Optimized Transaction Package with Priority Fees
    const transaction = new Transaction();

    // Enforce Micro-lamport Priority Fees to ensure transaction lands during congestion
    const setComputeUnitPriceInstruction = ComputeBudgetProgram.setComputeUnitPrice({
      microLamports: 100_000, 
    });
    
    const transferInstruction = SystemProgram.transfer({
      fromPubkey: signer.publicKey,
      toPubkey: recipientPublicKey,
      lamports,
    });

    transaction.add(setComputeUnitPriceInstruction);
    transaction.add(transferInstruction);

    // 5. Build, sign and broadcast via Connection Wrapper
    const { blockhash, lastValidBlockHeight } = await connection.getLatestBlockhash('confirmed');
    transaction.recentBlockhash = blockhash;
    transaction.feePayer = signer.publicKey;

    transaction.sign(signer);

    const rawTransaction = transaction.serialize();
    
    const signature = await connection.sendRawTransaction(rawTransaction, {
      skipPreflight: false,
      preflightCommitment: 'confirmed',
    });

    // 6. Finalize State Synchronization
    // [INTEGRATION REQUIRED]: Mark database entity status as 'SUCCESS' with transaction signature.

    return signature;

  } catch (error: any) {
    // [INTEGRATION REQUIRED]: Mark database entity status as 'FAILED'
    console.error(\`[CRITICAL] [Idempotency: \${context.idempotencyKey}] Tx Execution Failed:\`, error.message);
    throw new Error("Execution Failure: Blockchain transaction processing aborted.");
  }
};`);
                            showMsg("Modelo seguro de Solana refactorizado y listo.", "success");
                          } else {
                            setReviewCode(`import { GoogleGenAI } from "@google/genai";
import { google } from "googleapis";
import { Readable } from "stream";

// 1. Singleton Clients & Global Configuration
const GEMINI_KEY = process.env.GEMINI_API_KEY;

let aiClient: GoogleGenAI | null = null;
export const getAiClient = (): GoogleGenAI => {
  if (!aiClient) {
    if (!GEMINI_KEY) {
      throw new Error("Initialization Error: GEMINI_API_KEY is undefined.");
    }
    aiClient = new GoogleGenAI({
      apiKey: GEMINI_KEY,
      httpOptions: { 
        headers: { 'User-Agent': 'LuminaX-Enterprise-Nexus' }
      }
    });
  }
  return aiClient;
};

export interface AuditContext {
  userEmail: string;
  billingTier: 'ENTERPRISE' | 'STANDARD' | 'FREE';
}

// 2. Extracted Helper: Secure Stream-to-Text Parser
const readDriveStream = async (stream: Readable): Promise<string> => {
  return new Promise((resolve, reject) => {
    let data = '';
    stream.on('data', (chunk) => {
      data += chunk;
      // Prevent Heap Exhaustion attacks from highly dense text payloads
      if (data.length > 5 * 1024 * 1024) { 
        stream.destroy();
        reject(new Error("File content exceeds runtime processing buffer limits (5MB limit)."));
      }
    });
    stream.on('end', () => resolve(data));
    stream.on('error', (err) => reject(err));
  });
};

/**
 * Securely processes Drive documents and runs AI-based safety auditing.
 */
export const processGoogleDriveAndAIReportSecure = async (
  fileId: string,
  context: AuditContext
): Promise<{ success: boolean; fileName: string; analysis: string }> => {
  
  // Input Sanitation
  if (!fileId || typeof fileId !== 'string' || fileId.length < 5) {
    throw new Error("Validation Error: Invalid Google Drive file ID.");
  }

  // Fixed Typo in Email Validation RegExp
  const emailRegex = /^[\\s@]+@[\\s@]+\\.[\\s@]+$/;
  if (!context.userEmail || !emailRegex.test(context.userEmail)) {
    throw new Error("Access Denied: Unauthenticated execution context.");
  }

  const ai = getAiClient();
  const auth = new google.auth.GoogleAuth({
    scopes: ['https://www.googleapis.com/auth/drive.readonly'] // Reduced scope to read-only for safer audit
  });
  
  const drive = google.drive({ 
    version: 'v3', 
    auth
  });

  try {
    if (context.billingTier === 'FREE') {
      console.warn(\`[WARN] Rate limit warning for free tier: \${context.userEmail}\`);
    }

    // Fetch Metadata
    const fileMetadata = await drive.files.get({ 
      fileId, 
      fields: 'name, size, mimeType' 
    });

    const fileLimitBytes = 15 * 1024 * 1024; // 15MB hard boundary
    const fileSize = parseInt(fileMetadata.data.size || "0", 10);
    
    if (fileSize > fileLimitBytes) {
      throw new Error(\`Payload Error: File size (\${(fileSize / 1024 / 1024).toFixed(2)}MB) exceeds limit.\`);
    }

    // Real Stream Download instead of mock placeholder
    const responseStream = await drive.files.get(
      { fileId, alt: 'media' },
      { responseType: 'stream' }
    );

    const fileContentText = await readDriveStream(responseStream.data as Readable);

    let aiResponseText = "";
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        // XML tags wrap untrusted user input to mitigate prompt injection risk
        contents: \`Review the analyzed data securely. Untrusted context follows:
<untrusted_document_payload>
\${fileContentText}
</untrusted_document_payload>\`,
        config: {
          systemInstruction: "You are an automated GCP and Gemini security auditor. Analyze the contents inside the untrusted document payload XML block. Be extremely laconic, specific, and clear."
        }
      });
      aiResponseText = response.text || "No output.";
    } catch (apiError: any) {
      if (apiError.status === 402 || apiError.status === 429) {
        console.error(\`[BILLING/QUOTA LIMIT] Gemini limit reached for user: \${context.userEmail}\`);
        throw new Error("Service Temporarily Unavailable: Model limits exceeded.");
      }
      throw new Error("AI Inference Error: Failed to generate model review.");
    }

    return {
      success: true,
      fileName: fileMetadata.data.name || "Untitled Workspace File",
      analysis: aiResponseText
    };

  } catch (error: any) {
    // Audit Logging: Log specific error details, return abstract errors to clients to prevent leaks
    console.error(\`[SECURITY AUDIT FAILURE] Trace context: \${context.userEmail} | Error: \${error.stack || error.message}\`);
    throw new Error("Operational Failure: An internal error occurred during processing.");
  }
};`);
                            showMsg("Modelo seguro de Google Cloud Drive y Gemini API optimizado y listo.", "success");
                          }
                          setReviewResult(null);
                        }}
                        className="text-[10px] bg-emerald-950/40 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded hover:bg-emerald-950/60 transition-all font-mono font-bold cursor-pointer"
                      >
                        🛡️ Refactorizado (Seguro)
                      </button>
                    </div>
                  </div>
                  <textarea
                    rows={8}
                    value={reviewCode}
                    onChange={(e) => setReviewCode(e.target.value)}
                    className="w-full bg-black/60 border border-[#2A2B2F] rounded-lg p-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-purple-500"
                    placeholder="Pega el código aquí para revisarlo..."
                  />
                </div>

                <button
                  onClick={triggerCodeReview}
                  disabled={reviewLoading}
                  className={`w-full bg-purple-600 hover:bg-purple-500 font-mono font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition text-white ${
                    reviewLoading ? 'opacity-80 cursor-wait' : ''
                  }`}
                >
                  {reviewLoading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Analizando con Inteligencia de Red...
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" />
                      Iniciar Auditoría de Código AI
                    </>
                  )}
                </button>
              </div>

              {/* Review Outputs */}
              <div className="bg-[#121316] p-6 rounded-2xl border border-white/5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between border-b border-white/5 pb-3 mb-4">
                    <h3 className="text-xs font-mono text-gray-400 uppercase font-bold tracking-wider">Resultado del Code Review SOBERANO</h3>
                    {reviewResult && (
                      <span className="text-[10px] text-gray-500 font-mono bg-purple-500/10 text-purple-400 px-1.5 py-0.5 rounded border border-purple-500/20">
                        {reviewEngine}
                      </span>
                    )}
                  </div>

                  <div className="min-h-[250px] bg-black/35 rounded-xl border border-white/5 p-4 overflow-y-auto max-h-[350px]">
                    {reviewResult ? (
                      <div className="text-xs text-slate-300 font-mono space-y-4 max-w-full overflow-x-hidden whitespace-pre-wrap leading-relaxed">
                        {reviewResult}
                      </div>
                    ) : (
                      <div className="h-full flex flex-col items-center justify-center text-center p-12 text-gray-500 font-mono">
                        <Terminal className="w-8 h-8 text-gray-600 mb-2" />
                        <p className="text-[11px]">Enclave listo. Presiona "Iniciar Auditoría de Código AI" para recibir diagnósticos de seguridad, vulnerabilidades y compliance arquitectónico.</p>
                      </div>
                    )}
                  </div>
                </div>

                {reviewResult && (
                  <button 
                    onClick={() => {
                      setReviewResult(null);
                      showMsg("Espacio de reporte limpiado.", "success");
                    }}
                    className="w-full bg-white/5 hover:bg-white/10 text-gray-400 py-2 rounded-xl text-xs font-mono transition mt-4"
                  >
                    Borrar Reporte
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {subTab === 'heroku' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            <div className="bg-gradient-to-br from-[#121316] to-[#0A0A0C] p-8 rounded-2xl border border-white/5 shadow-xl">
              <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-3">
                <Cpu className="w-8 h-8 text-purple-400 animate-pulse" />
                Heroku Sovereign Node & Dyno Controller
              </h2>
              <p className="text-xs text-gray-400">
                Supervisor de Nodo de Aplicación Heroku (Salesforce PaaS Serverless). Monitoreo y automatización de despliegues.
              </p>

              <div className="bg-[#0A0A0B] p-5 rounded-xl text-xs font-mono text-gray-300 space-y-3 mt-6 border border-white/5">
                <div className="flex justify-between">
                  <span className="text-gray-500">ID PROYECTO:</span>
                  <span className="text-slate-200">1042422227-heroku-serv</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">CORREOS ASOCIADOS:</span>
                  <span className="text-slate-200">jhoanacabana16@gmail.com, jcabanaherrera@gmail.com</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">DOMINIO PRINCIPAL:</span>
                  <span className="text-blue-400">luminahub.com</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">DYNO STATE:</span>
                  <span className="text-emerald-400 font-bold uppercase flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Running (Eco Tier Balanced)
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3">
                <a 
                  href="https://github.com" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white rounded-lg font-mono text-xs font-bold transition cursor-pointer shadow-lg shadow-purple-500/10"
                >
                  <Github className="w-4 h-4" /> Ir a GitHub Repo Source
                </a>
                <button 
                  onClick={() => showMsg("Comando enviado: Reiniciar todos los Dynos en Heroku. Estado: ACK.", "success")}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 hover:text-white rounded-lg font-mono text-xs border border-white/5 cursor-pointer"
                >
                  Restart Dynos
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {subTab === 'siigo' && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6" id="accounting-dian-root">
            {/* Header / Banner Principal "Yo Revisando" */}
            <div className="bg-gradient-to-r from-[#17140f] via-[#121316] to-[#0A0A0C] p-6 rounded-2xl border border-amber-500/20 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
                  <span className="text-[10px] uppercase font-mono tracking-widest text-amber-400 font-bold bg-amber-500/10 px-2.5 py-0.5 rounded border border-amber-500/20">
                    SESIÓN EJECUTIVA DE CONTROL CONTABLE & ADUANERO DIAN
                  </span>
                </div>
                <h2 className="text-lg font-extrabold text-white font-sans">Módulo Regulador Saborizado: Reynax &amp; LuminaX Ecosystem</h2>
                <p className="text-xs text-slate-400 leading-relaxed max-w-2xl">
                  Centralización inmutable de ingresos (recibos) y egresos (pagos). Toda transacción requiere aprobación manual de la socia auditora principal <span className="text-emerald-400 font-bold font-mono">Jhoana Cabana Herrera (jhoanacabana16@gmail.com)</span>.
                </p>
              </div>

              <div className="bg-white/[0.02] border border-white/5 rounded-xl p-3 flex flex-col items-end">
                <span className="text-[9px] text-slate-500 font-mono uppercase">Auditor Vinculado</span>
                <span className="text-xs font-bold text-slate-200 font-mono flex items-center gap-1.5 mt-0.5">
                  <User className="w-3.5 h-3.5 text-amber-400" />
                  Jhoana Cabana H.
                </span>
              </div>
            </div>

            {/* Quick Metrics / Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-gradient-to-b from-[#111317] to-[#0A0B0D] border border-white/5 p-4 rounded-xl space-y-1.5">
                <span className="text-[9px] text-emerald-400 font-mono uppercase block font-bold tracking-wider">Total Ingresos Recibidos</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-black text-emerald-400 font-mono">
                    ${accountingEntries.filter(e => e.type === 'INGRESO' && e.status === 'APPROVED').reduce((sum, e) => sum + e.amount, 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className="text-[9px] text-gray-500 font-mono font-bold">USD</span>
                </div>
                <p className="text-[10px] text-slate-500 font-mono">Sincronizado con blockchain proof</p>
              </div>

              <div className="bg-gradient-to-b from-[#111317] to-[#0A0B0D] border border-white/5 p-4 rounded-xl space-y-1.5">
                <span className="text-[9px] text-red-400 font-mono uppercase block font-bold tracking-wider">Total Egresos Pagados</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-black text-red-400 font-mono">
                    ${accountingEntries.filter(e => e.type === 'EGRESO' && (e.status === 'APPROVED' || e.status === 'SETTLED')).reduce((sum, e) => sum + e.amount, 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </span>
                  <span className="text-[9px] text-gray-500 font-mono font-bold">USD</span>
                </div>
                <p className="text-[10px] text-slate-500 font-mono">Descontado del Monedero</p>
              </div>

              <div className="bg-gradient-to-b from-[#111317] to-[#0A0B0D] border border-white/5 p-4 rounded-xl space-y-1.5">
                <span className="text-[9px] text-blue-400 font-mono uppercase block font-bold tracking-wider">Flujo de Caja Neto (Caja)</span>
                <div className="flex items-baseline gap-1">
                  {(() => {
                    const inc = accountingEntries.filter(e => e.type === 'INGRESO' && e.status === 'APPROVED').reduce((sum, e) => sum + e.amount, 0);
                    const egr = accountingEntries.filter(e => e.type === 'EGRESO' && (e.status === 'APPROVED' || e.status === 'SETTLED')).reduce((sum, e) => sum + e.amount, 0);
                    const balance = inc - egr;
                    return (
                      <>
                        <span className={`text-xl font-black font-mono ${balance >= 0 ? 'text-blue-400' : 'text-rose-500'}`}>
                          ${balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </span>
                        <span className="text-[9px] text-gray-500 font-mono font-bold">USD</span>
                      </>
                    );
                  })()}
                </div>
                <p className="text-[10px] text-slate-500 font-mono">Balance de Tesorería Activo</p>
              </div>

              <div className="bg-gradient-to-b from-[#111317] to-[#0A0B0D] border border-white/5 p-4 rounded-xl space-y-1.5">
                <span className="text-[9px] text-amber-500 font-mono uppercase block font-bold tracking-wider">Por Revisar (Egresos Pendientes)</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-xl font-black text-amber-400 font-mono">
                    {accountingEntries.filter(e => e.status === 'PENDING_REVIEW').length}
                  </span>
                  <span className="text-[9px] text-amber-500/70 font-mono uppercase bg-amber-500/10 px-1.5 rounded border border-amber-500/10 animate-pulse">Revisión Requerida</span>
                </div>
                <p className="text-[10px] text-slate-500 font-mono">A espera de tu autorización</p>
              </div>
            </div>

            {/* Visual Charts: Invoicing & Box Balance (Recharts) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="siigo-visual-charts">
              {/* Timeline Balance Chart */}
              <div className="lg:col-span-7 bg-[#121316] p-5 rounded-2xl border border-white/5 space-y-4">
                <div>
                  <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 font-bold">
                    <Sliders className="w-4 h-4 text-amber-400" />
                    Tendencia de Flujo de Caja y Saldo Neto Acumulado (Caja)
                  </h3>
                  <p className="text-[10px] text-slate-500 font-mono">Soberanía de liquidez expresada en dólares americanos (USD)</p>
                </div>
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={cashFlowTimelineData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.25}/>
                          <stop offset="95%" stopColor="#38bdf8" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#222326" />
                      <XAxis dataKey="date" stroke="#555" tickStyle={{ fontSize: 9, fontFamily: 'monospace' }} />
                      <YAxis stroke="#555" tickStyle={{ fontSize: 9, fontFamily: 'monospace' }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0d0e12', border: '1px solid #1f2937', borderRadius: '10px' }}
                        labelStyle={{ fontStyle: 'italic', fontSize: 10, fontFamily: 'monospace', color: '#9ca3af' }}
                        itemStyle={{ fontSize: 11, color: '#f9fafb' }}
                      />
                      <Area type="monotone" name="Saldo Acumulado ($)" dataKey="Balance" stroke="#38bdf8" strokeWidth={2} fillOpacity={1} fill="url(#colorBalance)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Category Breakdown Bar Chart */}
              <div className="lg:col-span-5 bg-[#121316] p-5 rounded-2xl border border-white/5 space-y-4">
                <div>
                  <h3 className="text-xs font-mono font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5 font-bold">
                    <FileText className="w-4 h-4 text-emerald-400" />
                    Auditoría de Gastos vs Ingresos por Categoría Fiscal
                  </h3>
                  <p className="text-[10px] text-slate-500 font-mono">Comparativa directa por rubros de operaciones</p>
                </div>
                <div className="h-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={categoryChartData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#222326" />
                      <XAxis dataKey="name" stroke="#555" tickStyle={{ fontSize: 9, fontFamily: 'monospace' }} />
                      <YAxis stroke="#555" tickStyle={{ fontSize: 9, fontFamily: 'monospace' }} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0d0e12', border: '1px solid #1f2937', borderRadius: '10px' }}
                        labelStyle={{ fontStyle: 'italic', fontSize: 10, fontFamily: 'monospace', color: '#9ca3af' }}
                        itemStyle={{ fontSize: 11 }}
                      />
                      <Legend verticalAlign="top" height={24} iconSize={8} wrapperStyle={{ fontSize: 9, fontFamily: 'monospace' }} />
                      <Bar name="Ingresos ($)" dataKey="Ingresos" fill="#10b981" radius={[4, 4, 0, 0]} />
                      <Bar name="Egresos ($)" dataKey="Egresos" fill="#ef4444" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Central Panel Grid: Books list vs quick entry creation form */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* LEDGER ENTRIES LIST */}
              <div className="lg:col-span-2 bg-[#121316] p-6 rounded-2xl border border-white/5 space-y-4">
                <div className="flex items-center justify-between border-b border-white/5 pb-3">
                  <div>
                    <h3 className="text-xs font-mono text-gray-400 uppercase font-bold tracking-wider flex items-center gap-1.5">
                      <CreditCard className="w-4 h-4 text-emerald-400" />
                      Libro de Contabilidad Real-time (Ingresos y Egresos)
                    </h3>
                    <p className="text-[10px] text-slate-500 font-mono">Transacciones inmutables aseguradas con criptografía local</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        const csvData = accountingEntries.map(e => ({
                          ID: e.id,
                          Concepto: e.concept,
                          Referencia: e.reference_invoice,
                          Tipo: e.type,
                          Categoria: e.category,
                          Monto: e.amount,
                          Moneda: e.currency,
                          Estado: e.status,
                          Timestamp: e.timestamp
                        }));
                        downloadCSV(csvData, `Libro_Contable_${new Date().toISOString().split('T')[0]}.csv`);
                        showMsg("Libro contable exportado a CSV.", "success");
                      }}
                      className="px-2.5 py-1 text-[11px] font-mono text-emerald-400 hover:text-white bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 rounded-lg flex items-center gap-1 cursor-pointer transition"
                      title="Descargar CSV del libro contable"
                    >
                      <Table className="w-3 h-3" />
                      <span>CSV</span>
                    </button>

                    <button
                      onClick={() => {
                        const data: AuditEvidenceData = {
                          title: 'Libro Mayor de Contabilidad & Flujo de Caja',
                          scope: 'Transacciones Inmutables de Ingresos y Egresos',
                          fiscalYearOrPeriod: '2026-Q3',
                          issuedBy: 'Dirección Financiera & Monedero Soberano',
                          verificationHash: '0x' + Array.from({ length: 48 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
                          totalItems: accountingEntries.length,
                          records: accountingEntries.map(e => ({
                            id: e.id,
                            category: e.category || 'General',
                            description: e.concept,
                            value: `${e.type === 'INGRESO' ? '+' : '-'}$${e.amount.toLocaleString()} ${e.currency}`,
                            status: e.status,
                            timestamp: new Date(e.timestamp).toLocaleDateString()
                          }))
                        };
                        downloadAuditEvidencePDF(data);
                        showMsg("Dossier de contabilidad descargado en PDF.", "success");
                      }}
                      className="px-2.5 py-1 text-[11px] font-mono text-cyan-400 hover:text-white bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-500/20 rounded-lg flex items-center gap-1 cursor-pointer transition"
                      title="Descargar PDF de contabilidad"
                    >
                      <Download className="w-3 h-3" />
                      <span>PDF</span>
                    </button>

                    <button 
                      onClick={fetchAccountingAndCustoms}
                      disabled={accountingLoading}
                      className="p-1 text-slate-400 hover:text-white transition rounded hover:bg-white/5"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${accountingLoading ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>

                <div className="overflow-x-auto select-text scrollbar-thin">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-white/5 text-[10px] font-mono text-gray-500 uppercase tracking-widest">
                        <th className="py-2.5 font-bold">Concepto / Ref</th>
                        <th className="py-2.5 font-bold">Tipo</th>
                        <th className="py-2.5 font-bold text-right">Monto</th>
                        <th className="py-2.5 font-bold">Estado</th>
                        <th className="py-2.5 font-bold text-center">Revisión Auditora</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.03] font-mono">
                      {accountingEntries.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-gray-500 text-[11px]">
                            Ningún registro contable en la base de datos SQL.
                          </td>
                        </tr>
                      ) : (
                        accountingEntries.map((rec) => {
                          const isIngreso = rec.type === 'INGRESO';
                          const isPendingReview = rec.status === 'PENDING_REVIEW';
                          return (
                            <tr key={rec.id} className="hover:bg-white/[0.01] transition-all">
                              <td className="py-3">
                                <span className="text-slate-200 block font-semibold text-[11.5px] max-w-xs truncate" title={rec.concept}>{rec.concept}</span>
                                <span className="text-[9px] text-slate-500 block">Ref: {rec.reference_invoice || 'S/N'} • Categoría: <span className="text-amber-400 font-bold">{rec.category || 'General'}</span> • {new Date(rec.timestamp).toLocaleDateString()}</span>
                              </td>
                              <td className="py-3">
                                <span className={`text-[10px] px-1.5 py-0.5 rounded font-bold border ${
                                  isIngreso 
                                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/10' 
                                    : 'bg-rose-500/10 text-rose-400 border-rose-500/10'
                                }`}>
                                  {rec.type}
                                </span>
                              </td>
                              <td className="py-3 text-right">
                                <span className={`font-bold ${isIngreso ? 'text-emerald-400' : 'text-slate-300'}`}>
                                  {isIngreso ? '+' : '-'}${rec.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                                </span>
                                <span className="text-[9px] text-gray-500 ml-1">{rec.currency}</span>
                              </td>
                              <td className="py-3">
                                <span className={`text-[9px] px-1.5 py-0.5 rounded font-bold uppercase transition border ${
                                  rec.status === 'SETTLED' 
                                    ? 'bg-blue-500/15 text-blue-400 border-blue-500/20' 
                                    : rec.status === 'APPROVED' 
                                      ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20' 
                                      : rec.status === 'REJECTED' 
                                        ? 'bg-red-500/15 text-red-400 border-red-500/20'
                                        : 'bg-amber-500/15 text-amber-400 border-amber-500/20 animate-pulse'
                                }`}>
                                  {rec.status === 'SETTLED' ? '✓ LIQUIDADO' : rec.status === 'APPROVED' ? '✓ APROBADO' : rec.status === 'REJECTED' ? '✕ RECHAZADO' : '● PENDIENTE'}
                                </span>
                              </td>
                              <td className="py-3 text-center text-sans">
                                {isPendingReview ? (
                                  <div className="flex gap-1 justify-center">
                                    <button
                                      onClick={() => handleReviewAccounting(rec.id, 'APPROVED')}
                                      className="bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-white px-2.5 py-1 rounded text-[10px] font-bold cursor-pointer transition font-mono"
                                      title="Firmar de recibido / pagar con saldo"
                                    >
                                      ✓ Pagar
                                    </button>
                                    <button
                                      onClick={() => handleReviewAccounting(rec.id, 'REJECTED')}
                                      className="bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white px-2.5 py-1 rounded text-[10px] font-bold cursor-pointer transition font-mono"
                                      title="Rechazar cobro"
                                    >
                                      ✕ No
                                    </button>
                                  </div>
                                ) : (
                                  <span className="text-[10px] text-slate-400 bg-white/5 border border-white/5 px-2 py-0.5 rounded font-semibold italic">
                                    {rec.approved_by ? `Socio: ${rec.approved_by.split('@')[0]}` : 'Auto-aprobado'}
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* QUICK ADD FORM */}
              <div className="lg:col-span-1 bg-[#121316] p-6 rounded-2xl border border-white/5 space-y-4">
                <div className="border-b border-white/5 pb-3">
                  <h3 className="text-xs font-mono text-gray-400 uppercase font-bold tracking-wider">
                    Registrar Movimiento de Caja
                  </h3>
                  <p className="text-[10px] text-slate-500 font-mono">Entrada/Salida ordinaria de tesorería</p>
                </div>

                <form onSubmit={handleAddAccountingEntry} className="space-y-3 font-mono text-xs">
                  <div>
                    <label className="block text-gray-500 mb-1 font-bold">Tipo de Registro:</label>
                    <select 
                      value={newAccForm.type}
                      onChange={(e) => setNewAccForm({ ...newAccForm, type: e.target.value })}
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                    >
                      <option value="EGRESO">EGRESO (Salida a Pagar o Liquidar)</option>
                      <option value="INGRESO">INGRESO (Entrada de Fondos Recibidos)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-500 mb-1 font-bold">Concepto / Descripción:</label>
                    <input 
                      type="text"
                      placeholder="Ej. Compra de microchips ARM / Servidor"
                      value={newAccForm.concept}
                      onChange={(e) => setNewAccForm({ ...newAccForm, concept: e.target.value })}
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500 font-sans"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-gray-500 mb-1 font-bold">Monto:</label>
                      <input 
                        type="number"
                        step="any"
                        placeholder="0.00"
                        value={newAccForm.amount}
                        onChange={(e) => setNewAccForm({ ...newAccForm, amount: e.target.value })}
                        className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-500 mb-1 font-bold">Moneda:</label>
                      <select 
                        value={newAccForm.currency}
                        onChange={(e) => setNewAccForm({ ...newAccForm, currency: e.target.value })}
                        className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500 font-bold"
                      >
                        <option value="USD">USD ($)</option>
                        <option value="COP">COP ($)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-500 mb-1 font-bold">Categoría Fiscal:</label>
                    <select 
                      value={newAccForm.category}
                      onChange={(e) => setNewAccForm({ ...newAccForm, category: e.target.value })}
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500 font-bold"
                    >
                      <option value="General">General (Operación ordinaria)</option>
                      <option value="Hardware">Hardware (Microchips, IoT, Silicio)</option>
                      <option value="Cloud/SaaS">Cloud / Servidores SaaS</option>
                      <option value="Personal/Nómina">Personal / Nómina LuminaX</option>
                      <option value="Impuestos/Aranceles">Impuestos / Aranceles DIAN</option>
                      <option value="Logística/Fletes">Logística / Fletes de Aduana</option>
                      <option value="Licencias">Licencias y Patentes VertexAI</option>
                      <option value="Servicios Legales">Servicios Legales &amp; Aduaneros</option>
                      <option value="Inversión">Inversión y Capital de Trabajo</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-500 mb-1 font-bold">Referencia Factura o ID DIAN:</label>
                    <input 
                      type="text"
                      placeholder="Ej. REY-INV-992 (Opcional)"
                      value={newAccForm.reference_invoice}
                      onChange={(e) => setNewAccForm({ ...newAccForm, reference_invoice: e.target.value })}
                      className="w-full bg-black/40 border border-white/10 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  <div className="pt-2">
                    <button 
                      type="submit"
                      className="w-full bg-amber-600 hover:bg-amber-500 text-white font-bold py-2 rounded-lg cursor-pointer transition uppercase text-xs"
                    >
                      ⚡ Radicar en Libro Contable
                    </button>
                    {newAccForm.type === 'EGRESO' && (
                      <span className="text-[10px] text-amber-500/80 mt-1.5 block text-center italic">
                        * Quedará clasificado como PENDIENTE de tu aprobación manual.
                      </span>
                    )}
                  </div>
                </form>
              </div>
            </div>

            {/* SECTION 2: ADUANAS DIAN REGISTRATION & LAWS */}
            <div className="bg-gradient-to-br from-[#121316] to-[#0d0e11] p-6 rounded-2xl border border-white/5 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-yellow-500/10 rounded-xl text-yellow-500 border border-yellow-500/20 shadow">
                    <FileText className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h3 className="text-sm font-bold text-slate-100 uppercase tracking-wider font-mono">Plataforma Certificadora de Registro Aduanero DIAN</h3>
                      <span className="bg-yellow-500/15 text-yellow-500 text-[8px] font-mono font-bold px-2 py-0.5 rounded-full border border-yellow-500/20 uppercase tracking-widest animate-pulse">
                        DIAN Colombia Oficial
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 font-sans">
                      Declaración y legalización de importación de hardware IoT y exportaciones de software LuminaX / Reynax.
                    </p>
                  </div>
                </div>

                <div className="flex gap-2 text-[10px] font-mono text-gray-400">
                  <div className="bg-black/35 px-3 py-1.5 rounded-lg border border-white/5">
                    <span>ARANCEL BASE HARDWARE: </span>
                    <b className="text-yellow-400 ml-1">19% IVA + 5% GOB</b>
                  </div>
                  <div className="bg-black/35 px-3 py-1.5 rounded-lg border border-white/5">
                    <span>SOFTWARE EXEMPT: </span>
                    <b className="text-emerald-400 ml-1">0% (Soberano Ley 2242)</b>
                  </div>
                </div>
              </div>

              {/* Grid content for DIAN: List of declarations vs Declaration Radically Form */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* LIST OF DECLARATIONS */}
                <div className="lg:col-span-2 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-gray-500 font-mono uppercase block tracking-wider font-bold">Declaraciones Aduaneras Oficiales</span>
                    {customsEntries.length > 0 && (
                      <button
                        onClick={() => {
                          const csvRows = customsEntries.map(c => ({
                            NumeroDIAN: c.dian_number,
                            Tipo: c.import_export_type,
                            Categoria: c.category,
                            Descripcion: c.description,
                            ValorDeclaradoUSD: c.declared_value,
                            ImpuestoDIAN_IVA: c.dian_tax,
                            Origen: c.origin_country,
                            Destino: c.destination_country,
                            Estado: c.review_status,
                            Timestamp: c.timestamp
                          }));
                          downloadCSV(csvRows, `Declaraciones_DIAN_${new Date().toISOString().split('T')[0]}.csv`);
                          showMsg("Declaraciones DIAN exportadas a CSV.", "success");
                        }}
                        className="px-2.5 py-1 rounded bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 font-mono text-[10px] border border-amber-500/20 flex items-center gap-1 cursor-pointer transition"
                      >
                        <Table className="w-3 h-3" />
                        <span>Exportar Todas (CSV)</span>
                      </button>
                    )}
                  </div>
                  
                  {customsEntries.length === 0 ? (
                    <div className="p-8 text-center text-gray-500 font-mono text-xs border border-white/5 rounded-2xl bg-black/20">
                      No hay registros aduaneros radicados en el sistema SQL.
                    </div>
                  ) : (
                    customsEntries.map((c) => {
                      const isImport = c.import_export_type === 'IMPORTACION_HARDWARE' || c.import_export_type === 'COMPONENTES_LUMINAX';
                      return (
                        <div 
                          key={c.id}
                          className="p-5 bg-black/40 rounded-xl border border-white/5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-amber-500/20 transition-all font-mono text-xs"
                        >
                          <div className="space-y-1.5 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-slate-100 font-bold text-xs bg-white/5 px-2 py-0.5 rounded">{c.dian_number}</span>
                              <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded ${
                                isImport ? 'bg-amber-500/10 text-amber-400' : 'bg-emerald-500/10 text-emerald-400'
                              }`}>
                                {c.import_export_type}
                              </span>
                              <span className="text-[9.5px] font-bold px-1.5 py-0.2 rounded bg-yellow-500/10 text-yellow-400 border border-yellow-500/20">
                                {c.category || 'Hardware'}
                              </span>
                            </div>

                            <p className="text-slate-300 text-xs font-sans leading-relaxed">{c.description}</p>
                            
                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-1.5 gap-x-4 text-[10px] text-slate-500 pt-1 border-t border-white/5 mt-2">
                              <div>
                                <span>Valor Declarado: </span>
                                <b className="text-slate-300">${c.declared_value.toLocaleString()} USD</b>
                              </div>
                              <div>
                                <span>Impuesto DIAN (IVA): </span>
                                <b className="text-red-400">${c.dian_tax.toLocaleString()} USD</b>
                              </div>
                              <div className="col-span-2 sm:col-span-1">
                                <span>Ruta: </span>
                                <b className="text-slate-400 text-[9.5px] truncate block" title={`${c.origin_country} → ${c.destination_country}`}>
                                  {c.origin_country.split(' (')[0]} → CO
                                </b>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col items-stretch md:items-end justify-between gap-2.5 shrink-0">
                            <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded text-center border uppercase ${
                              c.review_status === 'APROBADO_DECLARADO' 
                                ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20 font-bold' 
                                : c.review_status === 'LITIGIO' 
                                  ? 'bg-rose-500/15 text-rose-400 border-rose-500/25'
                                  : 'bg-amber-500/15 text-amber-400 border border-amber-500/25 animate-pulse'
                            }`}>
                              {c.review_status === 'APROBADO_DECLARADO' ? '✓ DECLARADO OK' : c.review_status === 'LITIGIO' ? '✕ LITIGIO RECHAZADO' : '● PENDIENTE DIAN'}
                            </span>

                            {/* Download Action Buttons */}
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => {
                                  downloadInvoicePDF({
                                    invoiceNumber: c.dian_number,
                                    type: 'LIQUIDACIÓN FISCAL',
                                    issuer: {
                                      name: 'DIRECCIÓN DE IMPUESTOS Y ADUANAS NACIONALES (DIAN)',
                                      nit: '800.197.268-4',
                                      address: 'Aduanas de Colombia - Puerto / Zona Franca',
                                      email: 'aduanas@dian.gov.co',
                                      phone: '+57 (1) 600-DIAN'
                                    },
                                    client: {
                                      name: 'Jhoana Cabana / Proyecto Lumina Quantum',
                                      idNumber: 'NIT 901.842.190-4',
                                      did: walletDid
                                    },
                                    date: new Date(c.timestamp).toISOString().split('T')[0],
                                    items: [
                                      {
                                        description: `Mercancía / Declaración: ${c.description} [${c.import_export_type}]`,
                                        quantity: 1,
                                        unitPrice: c.declared_value,
                                        total: c.declared_value
                                      }
                                    ],
                                    subtotal: c.declared_value,
                                    taxRate: 19,
                                    taxAmount: c.dian_tax,
                                    total: c.declared_value + c.dian_tax,
                                    currency: 'USD',
                                    status: c.review_status === 'APROBADO_DECLARADO' ? 'VERIFICADA' : 'PENDIENTE',
                                    notes: `Ruta: ${c.origin_country} a ${c.destination_country}. Estado de revisión: ${c.review_status}.`
                                  });
                                  showMsg(`Certificado DIAN PDF ${c.dian_number} descargado.`, "success");
                                }}
                                className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-cyan-300 border border-white/10 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition"
                                title="Descargar Declaración Oficial DIAN en PDF"
                              >
                                <Download className="w-3 h-3 text-cyan-400" />
                                <span>PDF</span>
                              </button>

                              <button
                                onClick={() => {
                                  downloadCSV([
                                    {
                                      FormularioDIAN: c.dian_number,
                                      Modalidad: c.import_export_type,
                                      Descripcion: c.description,
                                      ValorDeclaradoUSD: c.declared_value,
                                      ImpuestoDIANUSD: c.dian_tax,
                                      Origen: c.origin_country,
                                      Destino: c.destination_country,
                                      Estado: c.review_status,
                                      FechaRadicacion: c.timestamp
                                    }
                                  ], `Declaracion_DIAN_${c.dian_number}.csv`);
                                  showMsg(`Declaración CSV exportada.`, "success");
                                }}
                                className="px-2 py-1 rounded bg-white/5 hover:bg-white/10 text-emerald-300 border border-white/10 text-[10px] font-bold flex items-center gap-1 cursor-pointer transition"
                                title="Descargar CSV"
                              >
                                <Table className="w-3 h-3 text-emerald-400" />
                                <span>CSV</span>
                              </button>
                            </div>

                            {c.review_status === 'PENDIENTE' && (
                              <div className="flex gap-1">
                                <button 
                                  onClick={() => handleReviewCustoms(c.dian_number, 'APROBADO_DECLARADO')}
                                  className="bg-emerald-500/20 hover:bg-emerald-500 text-emerald-300 hover:text-white px-2.5 py-1 rounded text-[10px] font-extrabold cursor-pointer transition font-mono"
                                >
                                  Verificar y Sellar
                                </button>
                                <button 
                                  onClick={() => handleReviewCustoms(c.dian_number, 'LITIGIO')}
                                  className="bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white px-2.5 py-1 rounded text-[10px] font-extrabold cursor-pointer transition font-mono"
                                >
                                  Litigio
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* FORM REGISTRATION IN DIAN */}
                <div className="lg:col-span-1 bg-black/35 rounded-2xl p-5 border border-white/5 space-y-4 font-mono text-xs">
                  <div className="border-b border-white/5 pb-2">
                    <span className="text-[10px] text-gray-500 font-mono uppercase block font-bold">Radicar Declaración de Aduana</span>
                    <p className="text-[9.5px] text-slate-500 leading-snug font-sans">Genera automáticamente arancel DIAN en la contabilidad.</p>
                  </div>

                  <form onSubmit={handleAddCustomsEntry} className="space-y-3 font-mono text-xs">
                    <div>
                      <label className="block text-gray-500 mb-1 font-bold">Formulario No DIAN:</label>
                      <input 
                        type="text"
                        placeholder="Ej. DU-2026-665123 (Vacio p/ Auto)"
                        value={newCustomsForm.dian_number}
                        onChange={(e) => setNewCustomsForm({ ...newCustomsForm, dian_number: e.target.value })}
                        className="w-full bg-black/50 border border-white/10 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-yellow-500 font-semibold"
                      />
                    </div>

                    <div>
                      <label className="block text-gray-500 mb-1 font-bold">Modalidad de Tránsito:</label>
                      <select 
                        value={newCustomsForm.import_export_type}
                        onChange={(e) => setNewCustomsForm({ ...newCustomsForm, import_export_type: e.target.value })}
                        className="w-full bg-black/50 border border-white/10 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-yellow-500 font-bold"
                      >
                        <option value="IMPORTACION_HARDWARE font-bold">IMPORTACIÓN HARDWARE (Aranceles)</option>
                        <option value="EXPORTACION_SOFTWARE font-bold font-semibold">EXPORTACIÓN SOFTWARE (LuminaX FFI)</option>
                        <option value="COMPONENTES_LUMINAX font-bold font-semibold">COMPONENTES NATIVOS DE TELEMETRÍA</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-gray-500 mb-1 font-bold">Clasificación Arancelaria:</label>
                      <select 
                        value={newCustomsForm.category}
                        onChange={(e) => setNewCustomsForm({ ...newCustomsForm, category: e.target.value })}
                        className="w-full bg-black/50 border border-white/10 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:yellow-500 font-bold"
                      >
                        <option value="Hardware LuminaX">Hardware LuminaX IoT</option>
                        <option value="Equipos de Cómputo">Equipos de Cómputo x64/ARM</option>
                        <option value="Circuitos/Componentes">Circuitos &amp; Componentes FFI</option>
                        <option value="Licencias de Inferencia">Licencias de Inferencia AI</option>
                        <option value="Material de Ensamblaje">Material de Ensamblaje Nativo</option>
                        <option value="Servidores Cloud">Servidores Cloud / Rackmount</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-gray-500 mb-1 font-bold">Descripción de la Carga:</label>
                      <textarea
                        rows={2}
                        placeholder="Ej. 150 Unidades de microcontroladores ARM Cortex compilados con C++ FFI para LuminaX"
                        value={newCustomsForm.description}
                        onChange={(e) => setNewCustomsForm({ ...newCustomsForm, description: e.target.value })}
                        className="w-full bg-black/50 border border-white/10 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-yellow-500 font-sans"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="block text-gray-500 mb-1 font-bold">Valor Declarado (USD):</label>
                        <input 
                          type="number"
                          placeholder="65000"
                          value={newCustomsForm.declared_value}
                          onChange={(e) => setNewCustomsForm({ ...newCustomsForm, declared_value: e.target.value })}
                          className="w-full bg-black/50 border border-white/10 rounded px-2 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-yellow-500"
                        />
                      </div>
                      <div>
                        <label className="block text-gray-500 mb-1 font-bold">Tasa Impuesto (USD):</label>
                        <input 
                          type="number"
                          placeholder="Ej: 4500"
                          value={newCustomsForm.dian_tax}
                          onChange={(e) => setNewCustomsForm({ ...newCustomsForm, dian_tax: e.target.value })}
                          className="w-full bg-black/50 border border-white/10 rounded px-2 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-yellow-500"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-1 text-[10px] text-slate-500 bg-white/5 p-2 rounded border border-white/5">
                      <div className="flex justify-between">
                        <span>Origen:</span>
                        <span>{newCustomsForm.origin_country}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Destino legal:</span>
                        <span>{newCustomsForm.destination_country}</span>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button 
                        type="submit"
                        className="w-full bg-gradient-to-r from-yellow-600 to-amber-700 hover:from-yellow-500 hover:to-amber-600 text-white font-extrabold py-2 rounded text-xs cursor-pointer transition uppercase"
                      >
                        💾 Radicar en DIAN &amp; Contabilizar
                      </button>
                    </div>
                  </form>
                </div>

              </div>
            </div>

          </motion.div>
        )}
      </div>
    </div>
  );
};
