import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  QrCode, 
  Smartphone, 
  CreditCard, 
  ArrowRightLeft, 
  ShieldCheck, 
  Fingerprint, 
  Globe, 
  Zap, 
  Lock, 
  RefreshCw, 
  CheckCircle2, 
  Sparkles, 
  Layers, 
  Cpu, 
  Building2, 
  Download, 
  Send, 
  Receipt, 
  ShoppingBag, 
  Radio, 
  ChevronRight, 
  Copy, 
  ExternalLink,
  Percent,
  TrendingUp,
  AlertCircle,
  Clock,
  Coins,
  Check,
  Award,
  BarChart2
} from 'lucide-react';
import { downloadInvoicePDF, InvoiceData } from '../lib/documentExportHub';

export const LuminaxNexusBridge: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'wallet_mobile' | 'comparison' | 'pos_qr' | 'virtual_card' | 'architecture'>('comparison');
  
  // Wallet state
  const [balanceCOP, setBalanceCOP] = useState(4850000);
  const [balanceUSD, setBalanceUSD] = useState(1200.50);
  const [balanceUSDC, setBalanceUSDC] = useState(3500.00);
  const [selectedCurrency, setSelectedCurrency] = useState<'COP' | 'USD' | 'USDC'>('COP');

  // Dynamic QR Payment State
  const [qrMerchant, setQrMerchant] = useState('Almacenes Éxito / Carulla POS');
  const [qrAmount, setQrAmount] = useState('85000');
  const [qrCurrency, setQrCurrency] = useState<'COP' | 'USD'>('COP');
  const [qrGenerated, setQrGenerated] = useState(true);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState<any | null>(null);

  // Biometric MPC State
  const [mpcAuthenticated, setMpcAuthenticated] = useState(true);
  const [biometricScanning, setBiometricScanning] = useState(false);
  const [alertMsg, setAlertMsg] = useState<string | null>(null);

  // Live Exchange Rate
  const [trmRate, setTrmRate] = useState(4045.20);

  useEffect(() => {
    const timer = setInterval(() => {
      setTrmRate(prev => Number((prev + (Math.random() - 0.5) * 3).toFixed(2)));
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  const handleSimulatePayment = () => {
    setIsProcessingPayment(true);
    setTimeout(() => {
      const amountNum = parseFloat(qrAmount) || 85000;
      const equivalentUSD = qrCurrency === 'COP' ? (amountNum / trmRate).toFixed(2) : amountNum;
      
      const receipt = {
        txId: `NEXUS-PAY-${Date.now().toString().slice(-6)}`,
        merchant: qrMerchant,
        amount: amountNum,
        currency: qrCurrency,
        equivalentUSD: equivalentUSD,
        method: 'Luminax Bridge Instant Settlement (JIT)',
        cardNetwork: 'VISA Direct / Solana Atomic SPL',
        authType: 'MPC Decentralized + Biometric Passkey',
        fatfCode: 'FATF-TR-2026-CO-APPROVED',
        dianCUFE: 'cufe-9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b',
        timestamp: new Date().toLocaleTimeString('es-CO'),
        gasFee: '$0.0004 USD (Subvencionado)'
      };

      if (qrCurrency === 'COP') {
        setBalanceCOP(prev => Math.max(0, prev - amountNum));
      } else {
        setBalanceUSD(prev => Math.max(0, prev - amountNum));
      }

      setPaymentSuccess(receipt);
      setIsProcessingPayment(false);
      setAlertMsg('¡Pago aprobado en 450ms con liquidación instantánea!');
      setTimeout(() => setAlertMsg(null), 4000);
    }, 850);
  };

  const handleDownloadInvoice = () => {
    if (!paymentSuccess) return;
    const invData: InvoiceData = {
      invoiceNumber: paymentSuccess.txId,
      type: 'FACTURA ELECTRÓNICA',
      issuer: {
        name: paymentSuccess.merchant,
        nit: 'NIT 890.900.608-9 (Comercio Afiliado)',
        address: 'Terminal POS Inteligente - Bogotá / Medellín',
        email: 'facturacion@comercio.com',
        phone: '+57 (601) 300-8000'
      },
      client: {
        name: 'Usuario Titular Luminax Nexus',
        idNumber: 'CC-1.042.890.112',
        did: 'did:luminax:mpc:7e2b1a9f0c8d...55a1',
        email: 'usuario@luminax.quantum'
      },
      date: new Date().toISOString().split('T')[0],
      dueDate: new Date().toISOString().split('T')[0],
      items: [
        {
          description: `Compra y liquidación en comercio vía Luminax Nexus QR`,
          quantity: 1,
          unitPrice: paymentSuccess.amount,
          total: paymentSuccess.amount
        }
      ],
      currency: paymentSuccess.currency,
      subtotal: paymentSuccess.amount,
      taxRate: 0,
      taxAmount: 0,
      total: paymentSuccess.amount,
      paymentMethod: 'Luminax Nexus Bridge - QR Interoperable MPC',
      status: 'PAGADA',
      notes: `CUFE DIAN: ${paymentSuccess.dianCUFE}. Atestación FATF Travel Rule verificada en NestJS + Redis.`
    };
    downloadInvoicePDF(invData);
  };

  return (
    <div className="space-y-6 font-mono text-gray-200">
      {/* Header Banner */}
      <div className="p-6 rounded-3xl bg-[#0B0C10] border border-cyan-500/25 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Globe className="w-36 h-36 text-cyan-400" />
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2.5 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-2xl border border-cyan-500/40 text-cyan-300 shadow-md">
                <Smartphone className="w-7 h-7" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                    Luminax Nexus Bridge
                  </h1>
                  <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[10px] font-bold">
                    Super-Monedero Interoperable
                  </span>
                </div>
                <p className="text-xs text-cyan-400 font-bold uppercase tracking-wider">
                  El puente financiero definitivo entre la economía fiat y el ecosistema cripto descentralizado
                </p>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-gray-400 max-w-3xl leading-relaxed font-sans mt-2">
              Supera las limitaciones de las billeteras tradicionales (como Nequi o Daviplata) permitiendo pagos instantáneos nacionales e internacionales, códigos QR dinámicos para comercios físicos, integración VISA/Mastercard y custodia descentralizada sin intermediarios abusivos.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-start lg:items-end gap-2 shrink-0">
            <span className="text-[10px] text-gray-500 uppercase tracking-widest">Tecnología</span>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-md bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-[10px] font-bold">
                REACT NATIVE + EXPO
              </span>
              <span className="px-2 py-0.5 rounded-md bg-blue-500/10 border border-blue-500/30 text-blue-300 text-[10px] font-bold">
                NESTJS + REDIS
              </span>
              <span className="px-2 py-0.5 rounded-md bg-purple-500/10 border border-purple-500/30 text-purple-300 text-[10px] font-bold">
                MPC + BIOMETRICS
              </span>
            </div>
          </div>
        </div>

        {/* Live Status Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-4 border-t border-white/10 text-xs">
          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
            <span className="text-[9.5px] text-gray-500 uppercase block">TRM en Vivo (USD/COP)</span>
            <span className="text-sm font-bold text-emerald-400">${trmRate.toLocaleString('es-CO')}</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
            <span className="text-[9.5px] text-gray-500 uppercase block">Velocidad de Liquidación</span>
            <span className="text-sm font-bold text-cyan-300">450ms (Instantáneo)</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
            <span className="text-[9.5px] text-gray-500 uppercase block">Comisión en Comercios</span>
            <span className="text-sm font-bold text-amber-300">0.05% vs 3.5% Tradicional</span>
          </div>
          <div className="p-2.5 rounded-xl bg-white/[0.03] border border-white/5">
            <span className="text-[9.5px] text-gray-500 uppercase block">Custodia de Fondos</span>
            <span className="text-sm font-bold text-purple-300 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> MPC Soberano 100%
            </span>
          </div>
        </div>
      </div>

      {/* Alert toast */}
      {alertMsg && (
        <motion.div 
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center justify-between shadow-lg"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span>{alertMsg}</span>
          </div>
          <span className="text-[10px] text-emerald-400">PAGO APROBADO</span>
        </motion.div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-white/10 pb-2 overflow-x-auto custom-scrollbar">
        {[
          { id: 'comparison', label: '1. ¿Por Qué es Mejor que Nequi?', icon: Award, highlight: true },
          { id: 'wallet_mobile', label: '2. Monedero Móvil Super-App', icon: Smartphone },
          { id: 'pos_qr', label: '3. QR Dinámico para Tiendas & POS', icon: QrCode },
          { id: 'virtual_card', label: '4. Tarjeta VISA/Mastercard', icon: CreditCard },
          { id: 'architecture', label: '5. Arquitectura NestJS + MPC', icon: Layers },
        ].map(tab => {
          const IconComp = tab.icon;
          const isCurrent = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
                isCurrent
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-inner'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-white/5 border border-transparent'
              }`}
            >
              <IconComp className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.highlight && (
                <span className="px-1.5 py-0.2 rounded-full bg-cyan-500/30 text-cyan-200 text-[9px] font-bold">
                  Estratégico
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Comparativa vs Nequi y Billeteras Tradicionales */}
      {activeTab === 'comparison' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-gradient-to-br from-[#0e1017] to-[#0A0B0E] border border-cyan-500/20 shadow-xl space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-cyan-500/10 rounded-xl text-cyan-400">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-white tracking-wide">
                  Análisis Estratégico: ¿Por qué es una idea revolucionaria y superior a Nequi?
                </h3>
                <p className="text-xs text-gray-400 font-sans">
                  Las billeteras como Nequi, Daviplata o Nubank han resuelto pagos locales simples, pero tienen <strong className="text-red-400">5 grandes fallas estructurales</strong> que Luminax Nexus Bridge resuelve por completo.
                </p>
              </div>
            </div>

            {/* Comparison Matrix Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse font-sans">
                <thead>
                  <tr className="border-b border-white/10 text-gray-400 uppercase text-[10px] font-mono tracking-wider">
                    <th className="py-3 px-4">Característica / Capacidad</th>
                    <th className="py-3 px-4 text-red-400 bg-red-950/10 border-x border-red-500/10">Billeteras como Nequi / Daviplata</th>
                    <th className="py-3 px-4 text-cyan-300 bg-cyan-950/20 border-x border-cyan-500/20 font-bold">Luminax Nexus Bridge (Propuesta)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  <tr className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4 font-semibold text-gray-200">
                      🌍 Pagos Internacionales & Multidivisa
                    </td>
                    <td className="py-3 px-4 text-gray-400 bg-red-950/5 border-x border-red-500/10">
                      <span className="text-red-400 font-bold">❌ Muy limitado:</span> Requiere enlaces lentos con PayPal (comisión del 5% al 7% + TRM desfavorable). No envía a cuentas extranjeras directas.
                    </td>
                    <td className="py-3 px-4 text-gray-200 bg-cyan-950/10 border-x border-cyan-500/20">
                      <span className="text-emerald-400 font-bold">✅ Nativo e instantáneo:</span> Envía y recibe COP, USD, BRL (PIX), MXN (SPEI), EUR y USDC en 450ms con liquidación directa al tipo de cambio real.
                    </td>
                  </tr>

                  <tr className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4 font-semibold text-gray-200">
                      🏪 Pagos en Comercios & QR Interoperable
                    </td>
                    <td className="py-3 px-4 text-gray-400 bg-red-950/5 border-x border-red-500/10">
                      <span className="text-red-400 font-bold">⚠️ Fragmentado:</span> Solo lee QR de su propia red o Redeban local. Falla frecuentemente en picos de tráfico y fines de semana.
                    </td>
                    <td className="py-3 px-4 text-gray-200 bg-cyan-950/10 border-x border-cyan-500/20">
                      <span className="text-emerald-400 font-bold">✅ QR Universal Dinámico:</span> Funciona en datáfonos POS, cadenas de retail (Éxito, D1, Oxxo), comercio electrónico y wallets cripto sin caídas de servidor.
                    </td>
                  </tr>

                  <tr className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4 font-semibold text-gray-200">
                      🔐 Seguridad & Custodia de los Fondos
                    </td>
                    <td className="py-3 px-4 text-gray-400 bg-red-950/5 border-x border-red-500/10">
                      <span className="text-red-400 font-bold">❌ Centralizado & Vulnerable:</span> Basado en número celular y clave 4 dígitos. Vulnerable a SIM-swapping, robos de celular y congelamiento unilateral de cuentas.
                    </td>
                    <td className="py-3 px-4 text-gray-200 bg-cyan-950/10 border-x border-cyan-500/20">
                      <span className="text-emerald-400 font-bold">✅ Claves MPC + Biometría:</span> Computación multipartita (Multi-Party Computation). Nadie puede bloquear arbitrariamente tus fondos ni robar tu dinero si pierdes el teléfono.
                    </td>
                  </tr>

                  <tr className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4 font-semibold text-gray-200">
                      ⚖️ Límites y Topes de Dinero
                    </td>
                    <td className="py-3 px-4 text-gray-400 bg-red-950/5 border-x border-red-500/10">
                      <span className="text-red-400 font-bold">❌ Topes bajos (UVT):</span> Límite legal estricto de ~9.9 millones COP/mes a menos que pagues trámites engorrosos de desbloqueo.
                    </td>
                    <td className="py-3 px-4 text-gray-200 bg-cyan-950/10 border-x border-cyan-500/20">
                      <span className="text-emerald-400 font-bold">✅ Sin límites arbitrarios:</span> Soporta desde micro-pagos de $1.000 COP hasta operaciones comerciales de millones de dólares con compliance automatizado.
                    </td>
                  </tr>

                  <tr className="hover:bg-white/[0.02]">
                    <td className="py-3 px-4 font-semibold text-gray-200">
                      📑 Cumplimiento DIAN & Factura Electrónica
                    </td>
                    <td className="py-3 px-4 text-gray-400 bg-red-950/5 border-x border-red-500/10">
                      <span className="text-yellow-400 font-bold">⚠️ Pasivo:</span> No genera facturación automática para negocios ni reporta con deducción tributaria instantánea.
                    </td>
                    <td className="py-3 px-4 text-gray-200 bg-cyan-950/10 border-x border-cyan-500/20">
                      <span className="text-emerald-400 font-bold">✅ Emisión Inmediata de CUFE:</span> Cada pago emite factura electrónica válida ante la DIAN y atestación FATF Travel Rule para evitar investigaciones fiscales.
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* 3 Strong Pillars */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-white/10">
              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                <span className="text-[10px] text-cyan-400 font-bold uppercase tracking-wider">1. Modelo de Negocio</span>
                <p className="text-xs text-gray-300 font-sans leading-relaxed">
                  Monetización por micro-comisiones en volumen (0.05% - 0.20%) y servicios premium para empresas y POS, cobrando 10 veces menos que el sistema financiero tradicional pero con márgenes netos más altos.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                <span className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">2. Interoperabilidad Total</span>
                <p className="text-xs text-gray-300 font-sans leading-relaxed">
                  Un turista en Medellín o un empresario en Bogotá puede pagar con tarjeta VISA digital, con saldo en pesos o con stablecoins directamente al datáfono del comercio local.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
                <span className="text-[10px] text-purple-400 font-bold uppercase tracking-wider">3. Seguridad Legal y Técnica</span>
                <p className="text-xs text-gray-300 font-sans leading-relaxed">
                  Cumple con el estándar internacional del GAFI (FATF) y las exigencias de la SuperFinanciera y la DIAN, blindando a usuarios y comerciantes contra bloqueos de cuentas.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Monedero Móvil Super-App (Interactive Simulator) */}
      {activeTab === 'wallet_mobile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Mobile Mockup Device */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[340px] rounded-[40px] bg-[#0A0B0E] border-4 border-gray-800 p-4 shadow-2xl relative overflow-hidden">
              {/* Dynamic Island / Notch */}
              <div className="w-28 h-4 bg-gray-900 rounded-full mx-auto mb-3 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse mr-1" />
                <span className="text-[8px] text-gray-500 font-mono">NEXUS SECURE</span>
              </div>

              {/* Mobile App Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-500 flex items-center justify-center text-black font-extrabold text-[10px]">
                    LX
                  </div>
                  <div>
                    <span className="text-[9px] text-gray-500 block">HOLA, TITULAR</span>
                    <span className="text-xs font-bold text-white">Luminax Passkey</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-bold">
                  <ShieldCheck className="w-3 h-3" /> MPC ON
                </div>
              </div>

              {/* Balance Card inside mobile */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-950/40 via-blue-950/30 to-black border border-cyan-500/30 mb-4 text-center relative overflow-hidden">
                <span className="text-[9px] text-cyan-300 uppercase tracking-widest block mb-1">Balance Disponible Soberano</span>
                
                {selectedCurrency === 'COP' ? (
                  <h3 className="text-2xl font-black text-white tracking-tight">
                    ${balanceCOP.toLocaleString('es-CO')} <span className="text-xs text-cyan-400 font-mono">COP</span>
                  </h3>
                ) : selectedCurrency === 'USD' ? (
                  <h3 className="text-2xl font-black text-white tracking-tight">
                    ${balanceUSD.toFixed(2)} <span className="text-xs text-emerald-400 font-mono">USD</span>
                  </h3>
                ) : (
                  <h3 className="text-2xl font-black text-white tracking-tight">
                    ${balanceUSDC.toFixed(2)} <span className="text-xs text-blue-400 font-mono">USDC</span>
                  </h3>
                )}

                <div className="flex justify-center gap-1.5 mt-2">
                  {(['COP', 'USD', 'USDC'] as const).map(curr => (
                    <button
                      key={curr}
                      onClick={() => setSelectedCurrency(curr)}
                      className={`px-2 py-0.5 rounded-md text-[9px] font-bold transition cursor-pointer ${
                        selectedCurrency === curr
                          ? 'bg-cyan-500/30 text-cyan-200 border border-cyan-500/40'
                          : 'bg-white/5 text-gray-400 hover:text-white'
                      }`}
                    >
                      {curr}
                    </button>
                  ))}
                </div>
              </div>

              {/* 4 Fast Mobile Actions */}
              <div className="grid grid-cols-4 gap-2 mb-4 text-center">
                <button
                  onClick={() => setActiveTab('pos_qr')}
                  className="p-2.5 rounded-2xl bg-white/5 hover:bg-cyan-500/10 border border-white/5 hover:border-cyan-500/30 transition cursor-pointer flex flex-col items-center gap-1"
                >
                  <QrCode className="w-4 h-4 text-cyan-400" />
                  <span className="text-[9px] text-gray-300 font-bold">Pagar QR</span>
                </button>
                <button
                  onClick={() => {
                    setAlertMsg('Transferencia internacional enviada en 450ms');
                    setTimeout(() => setAlertMsg(null), 3000);
                  }}
                  className="p-2.5 rounded-2xl bg-white/5 hover:bg-emerald-500/10 border border-white/5 hover:border-emerald-500/30 transition cursor-pointer flex flex-col items-center gap-1"
                >
                  <Send className="w-4 h-4 text-emerald-400" />
                  <span className="text-[9px] text-gray-300 font-bold">Enviar</span>
                </button>
                <button
                  onClick={() => setActiveTab('virtual_card')}
                  className="p-2.5 rounded-2xl bg-white/5 hover:bg-amber-500/10 border border-white/5 hover:border-amber-500/30 transition cursor-pointer flex flex-col items-center gap-1"
                >
                  <CreditCard className="w-4 h-4 text-amber-400" />
                  <span className="text-[9px] text-gray-300 font-bold">Tarjeta</span>
                </button>
                <button
                  onClick={() => {
                    setBalanceCOP(prev => prev + 500000);
                    setAlertMsg('Recarga PSE/PIX acreditada al instante (+ $500.000 COP)');
                    setTimeout(() => setAlertMsg(null), 3500);
                  }}
                  className="p-2.5 rounded-2xl bg-white/5 hover:bg-purple-500/10 border border-white/5 hover:border-purple-500/30 transition cursor-pointer flex flex-col items-center gap-1"
                >
                  <TrendingUp className="w-4 h-4 text-purple-400" />
                  <span className="text-[9px] text-gray-300 font-bold">Recargar</span>
                </button>
              </div>

              {/* Mobile Recent Transactions */}
              <div className="space-y-2">
                <span className="text-[9px] text-gray-500 uppercase tracking-widest font-bold block">
                  Movimientos Recientes
                </span>
                <div className="space-y-1.5 text-[10px]">
                  <div className="p-2 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ShoppingBag className="w-3.5 h-3.5 text-cyan-400" />
                      <div>
                        <span className="text-white font-bold block">Almacenes Éxito (QR)</span>
                        <span className="text-gray-500 text-[8px]">Hoy 14:15 • JIT Bridge</span>
                      </div>
                    </div>
                    <span className="text-red-400 font-bold">-$85.000</span>
                  </div>

                  <div className="p-2 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Globe className="w-3.5 h-3.5 text-emerald-400" />
                      <div>
                        <span className="text-white font-bold block">Pago Remesa Miami USD</span>
                        <span className="text-gray-500 text-[8px]">Ayer 18:20 • SWIFT Zero</span>
                      </div>
                    </div>
                    <span className="text-emerald-400 font-bold">+$450.00 USD</span>
                  </div>

                  <div className="p-2 rounded-xl bg-white/[0.03] border border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <CoffeeIcon className="w-3.5 h-3.5 text-amber-400" />
                      <div>
                        <span className="text-white font-bold block">Juan Valdez Café</span>
                        <span className="text-gray-500 text-[8px]">Ayer 09:30 • Tarjeta VISA</span>
                      </div>
                    </div>
                    <span className="text-red-400 font-bold">-$14.500</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Features & Capabilities */}
          <div className="lg:col-span-7 space-y-4">
            <div className="p-6 rounded-3xl bg-[#0D0E12] border border-white/10 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-cyan-400" />
                Arquitectura de la Super-App (React Native + Expo)
              </h3>
              <p className="text-xs text-gray-400 font-sans leading-relaxed">
                El monedero móvil está diseñado para funcionar como una aplicación nativa ligera de alto rendimiento en iOS y Android, permitiendo transacciones sin conexión temporal gracias a firmas criptográficas locales y sincronización asíncrona mediante Redis.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 space-y-1">
                  <span className="text-[10px] text-cyan-300 font-bold uppercase flex items-center gap-1.5">
                    <Fingerprint className="w-3.5 h-3.5" /> Biometría Sin Contraseña
                  </span>
                  <p className="text-[11px] text-gray-400 font-sans">
                    Acceso instantáneo con FaceID / TouchID vinculado a fragmentos de clave MPC, eliminando el riesgo de claves olvidadas o números clonados.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-black/40 border border-white/5 space-y-1">
                  <span className="text-[10px] text-emerald-300 font-bold uppercase flex items-center gap-1.5">
                    <ArrowRightLeft className="w-3.5 h-3.5" /> Conversión al Vuelo (JIT)
                  </span>
                  <p className="text-[11px] text-gray-400 font-sans">
                    Si pagas en pesos y tienes saldo en USDC o USD, el algoritmo Luminax Bridge hace el swap en milisegundos con cero comisión oculta.
                  </p>
                </div>
              </div>
            </div>

            {/* Merchant API Integration Box */}
            <div className="p-6 rounded-3xl bg-[#0D0E12] border border-cyan-500/20 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white uppercase tracking-wider">
                  Integración Directa en Cadenas de Almacenes (API POS)
                </span>
                <span className="px-2 py-0.5 rounded bg-cyan-500/10 text-cyan-300 text-[10px] font-bold border border-cyan-500/30">
                  SDK POS v2.6
                </span>
              </div>
              <p className="text-xs text-gray-400 font-sans">
                Las tiendas físicas (Éxito, D1, Ara, Carulla, Farmatodo) pueden conectar sus datáfonos o pantallas de caja a la API pública de Luminax Nexus para recibir pagos instantáneos con comisiones del 0.05% y liquidación inmediata en sus cuentas bancarias.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: QR Dinámico para Tiendas & Datáfonos POS */}
      {activeTab === 'pos_qr' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* POS Terminal & QR Generator */}
          <div className="lg:col-span-6 p-6 rounded-3xl bg-[#0D0E12] border border-cyan-500/20 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-cyan-500/10 rounded-xl text-cyan-400">
                  <QrCode className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Generador de QR Dinámico Interoperable
                  </h3>
                  <p className="text-[10px] text-gray-400">Para datáfonos físicos, pantallas de cobro y e-commerce</p>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[10px] font-bold border border-emerald-500/30">
                Interoperable
              </span>
            </div>

            {/* Merchant Select */}
            <div className="space-y-1.5">
              <label className="text-[10px] text-gray-400 uppercase font-bold">Comercio / Punto de Venta:</label>
              <select
                value={qrMerchant}
                onChange={(e) => setQrMerchant(e.target.value)}
                className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-cyan-500/50"
              >
                <option value="Almacenes Éxito / Carulla POS">Almacenes Éxito / Carulla (Retail Grande)</option>
                <option value="Tiendas D1 S.A.S. (Caja Rápida)">Tiendas D1 S.A.S. (Caja Rápida)</option>
                <option value="Restaurante Gourmet & Bar Zona G">Restaurante Gourmet Zona G</option>
                <option value="Comercio Electrónico Mercado Libre">Comercio Electrónico Mercado Libre</option>
                <option value="Comercio Internacional Miami / São Paulo">Comercio Internacional Miami / São Paulo</option>
              </select>
            </div>

            {/* Amount input */}
            <div className="grid grid-cols-3 gap-2">
              <div className="col-span-2 space-y-1.5">
                <label className="text-[10px] text-gray-400 uppercase font-bold">Monto a Cobrar:</label>
                <input
                  type="text"
                  value={qrAmount}
                  onChange={(e) => setQrAmount(e.target.value)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-4 py-2.5 text-sm font-bold text-white focus:outline-none focus:border-cyan-500/50"
                  placeholder="85000"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] text-gray-400 uppercase font-bold">Moneda:</label>
                <select
                  value={qrCurrency}
                  onChange={(e) => setQrCurrency(e.target.value as any)}
                  className="w-full bg-black/60 border border-white/10 rounded-xl px-3 py-2.5 text-xs text-cyan-300 font-bold focus:outline-none"
                >
                  <option value="COP">COP ($)</option>
                  <option value="USD">USD ($)</option>
                </select>
              </div>
            </div>

            {/* Simulated Dynamic QR Display */}
            <div className="p-4 rounded-2xl bg-black/50 border border-white/10 flex flex-col items-center text-center">
              <div className="p-3 bg-white rounded-2xl shadow-lg mb-2 relative">
                {/* Visual Representation of QR */}
                <div className="w-36 h-36 border-4 border-black p-2 flex flex-col justify-between bg-white text-black font-mono text-[8px]">
                  <div className="flex justify-between">
                    <div className="w-8 h-8 bg-black rounded-sm" />
                    <div className="w-8 h-8 bg-black rounded-sm" />
                  </div>
                  <div className="text-center font-bold tracking-tighter">
                    LUMINAX NEXUS
                    <div className="text-[7px] text-gray-600">ID: {Date.now().toString().slice(-4)}</div>
                  </div>
                  <div className="flex justify-between items-end">
                    <div className="w-8 h-8 bg-black rounded-sm" />
                    <div className="w-4 h-4 bg-cyan-600 rounded-sm" />
                  </div>
                </div>
              </div>

              <span className="text-[10px] text-gray-400 font-mono">
                QR Dinámico Válido por 3:00 min • Acepta Nequi, PSE, Tarjetas & Cripto
              </span>
            </div>

            {/* Execute Payment Simulation */}
            <button
              onClick={handleSimulatePayment}
              disabled={isProcessingPayment}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-black font-extrabold text-xs uppercase tracking-wider transition shadow-lg cursor-pointer flex items-center justify-center gap-2"
            >
              {isProcessingPayment ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Procesando pago con biometría MPC...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 fill-black" />
                  <span>Escanear & Simular Pago Instantáneo</span>
                </>
              )}
            </button>
          </div>

          {/* Right Column: Payment Receipt & DIAN Certification */}
          <div className="lg:col-span-6 p-6 rounded-3xl bg-[#0D0E12] border border-white/10 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-cyan-400" />
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                    Comprobante Electrónico & Certificado Fiscal
                  </h3>
                </div>
                {paymentSuccess && (
                  <button
                    onClick={handleDownloadInvoice}
                    className="flex items-center gap-1.5 px-3 py-1 bg-cyan-500/20 hover:bg-cyan-500/30 border border-cyan-500/40 text-cyan-300 rounded-lg text-xs font-bold transition cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF DIAN</span>
                  </button>
                )}
              </div>

              {paymentSuccess ? (
                <div className="space-y-3 font-mono text-xs animate-fade-in">
                  <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-between">
                    <span className="text-emerald-400 font-bold">TRANSACCIÓN EXITOSA</span>
                    <span className="text-[10px] text-gray-400">{paymentSuccess.timestamp}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="p-2.5 bg-black/40 rounded-xl border border-white/5">
                      <span className="text-gray-500 block text-[9.5px]">NÚMERO DE PAGO</span>
                      <span className="text-white font-bold">{paymentSuccess.txId}</span>
                    </div>
                    <div className="p-2.5 bg-black/40 rounded-xl border border-white/5">
                      <span className="text-gray-500 block text-[9.5px]">COMERCIO</span>
                      <span className="text-cyan-300 font-bold truncate block">{paymentSuccess.merchant}</span>
                    </div>
                    <div className="p-2.5 bg-black/40 rounded-xl border border-white/5">
                      <span className="text-gray-500 block text-[9.5px]">MONTO TOTAL</span>
                      <span className="text-white font-bold">${paymentSuccess.amount.toLocaleString()} {paymentSuccess.currency}</span>
                    </div>
                    <div className="p-2.5 bg-black/40 rounded-xl border border-white/5">
                      <span className="text-gray-500 block text-[9.5px]">EQUIVALENTE USD</span>
                      <span className="text-emerald-400 font-bold">${paymentSuccess.equivalentUSD} USD</span>
                    </div>
                  </div>

                  <div className="p-3 bg-black/50 rounded-xl border border-white/5 space-y-1.5 text-[10px]">
                    <div className="flex justify-between">
                      <span className="text-gray-500">Mecanismo:</span>
                      <span className="text-gray-300">{paymentSuccess.method}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Seguridad:</span>
                      <span className="text-purple-300">{paymentSuccess.authType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">Regulación FATF:</span>
                      <span className="text-emerald-400">{paymentSuccess.fatfCode}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-500">CUFE DIAN:</span>
                      <span className="text-cyan-400 font-mono truncate max-w-[200px]">{paymentSuccess.dianCUFE}</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-8 text-center text-gray-500 space-y-3 my-auto">
                  <div className="w-12 h-12 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mx-auto text-gray-400">
                    <QrCode className="w-6 h-6" />
                  </div>
                  <p className="text-xs">
                    Genera y escanea el código QR en el terminal izquierdo para ver la liquidación en vivo.
                  </p>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between text-[10px] text-gray-500">
              <span>Liquidación Atómica: NestJS + Redis</span>
              <span className="text-cyan-300 font-bold">LATENCIA: 450MS</span>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Tarjeta VISA / Mastercard Soberana */}
      {activeTab === 'virtual_card' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Card Visual representation */}
          <div className="lg:col-span-6 flex justify-center">
            <div className="w-full max-w-[380px] h-[230px] rounded-3xl bg-gradient-to-br from-[#12141c] via-[#1a1e2e] to-[#0d0f17] border border-cyan-500/40 p-6 shadow-2xl relative flex flex-col justify-between overflow-hidden">
              <div className="absolute top-0 right-0 p-8 opacity-20 pointer-events-none">
                <CreditCard className="w-40 h-40 text-cyan-400" />
              </div>

              <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-400 to-blue-600 flex items-center justify-center text-black font-black text-xs">
                    LX
                  </div>
                  <span className="text-xs font-black text-white tracking-wider">LUMINAX SOVEREIGN</span>
                </div>
                <span className="px-2 py-0.5 rounded-full bg-white/10 text-cyan-300 text-[10px] font-bold border border-cyan-500/30">
                  VISA PLATINUM DIRECT
                </span>
              </div>

              {/* Chip & Contactless */}
              <div className="flex items-center gap-3 relative z-10">
                <div className="w-10 h-8 rounded-lg bg-gradient-to-tr from-amber-400 to-amber-200 border border-amber-500/50 shadow-inner" />
                <Radio className="w-5 h-5 text-gray-400 rotate-90" />
              </div>

              {/* Card Number & Holder */}
              <div className="relative z-10 space-y-1">
                <div className="text-base font-mono font-bold text-white tracking-[3px]">
                  4820 •••• •••• 9210
                </div>
                <div className="flex justify-between items-center text-[10px] text-gray-400">
                  <span>TITULAR: PROPIETARIO SOBERANO</span>
                  <span>EXP: 08/30</span>
                </div>
              </div>
            </div>
          </div>

          {/* Card Controls & Details */}
          <div className="lg:col-span-6 p-6 rounded-3xl bg-[#0D0E12] border border-white/10 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-cyan-400" />
              Pasarela de Tarjeta Virtual & Física
            </h3>
            <p className="text-xs text-gray-400 font-sans leading-relaxed">
              Compatible con <strong className="text-slate-200">Apple Pay, Google Wallet</strong> y cualquier datáfono internacional. Permite pagar con saldo en COP o stablecoins sin comisiones por cambio de divisa en el extranjero.
            </p>

            <div className="space-y-2 text-xs">
              <div className="p-3 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between">
                <span className="text-gray-400">Tipo de Tarjeta:</span>
                <span className="text-cyan-300 font-bold">VISA Direct Multidivisa</span>
              </div>
              <div className="p-3 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between">
                <span className="text-gray-400">Tokenización Apple / Google Pay:</span>
                <span className="text-emerald-400 font-bold">HABILITADA (3DS 2.2)</span>
              </div>
              <div className="p-3 rounded-xl bg-black/40 border border-white/5 flex items-center justify-between">
                <span className="text-gray-400">Comisión por Compra Internacional:</span>
                <span className="text-emerald-400 font-bold">0% (Cero Spread Oculto)</span>
              </div>
            </div>

            <button
              onClick={() => {
                setAlertMsg('Tarjeta virtual agregada a Apple Wallet con éxito');
                setTimeout(() => setAlertMsg(null), 3000);
              }}
              className="w-full py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs uppercase tracking-wider transition cursor-pointer"
            >
              Vincular a Apple Pay / Google Wallet
            </button>
          </div>
        </div>
      )}

      {/* Tab 5: Arquitectura NestJS + MPC */}
      {activeTab === 'architecture' && (
        <div className="p-6 rounded-3xl bg-[#0D0E12] border border-cyan-500/20 space-y-6">
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4 text-cyan-400" />
              Arquitectura Técnica del Luminax Nexus Bridge
            </h3>
            <p className="text-xs text-gray-400 font-sans mt-1">
              Despliegue multi-región en Kubernetes con NestJS, Redis para baja latencia y microservicios basados en eventos.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
            <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
              <span className="text-[10px] text-cyan-400 font-bold block uppercase">Capa Frontend</span>
              <p className="text-white font-semibold">React Native (Expo)</p>
              <p className="text-[10px] text-gray-400 font-sans">
                App móvil nativa para iOS y Android con cámara para QR dinámicos y Secure Enclave para biometría.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
              <span className="text-[10px] text-blue-400 font-bold block uppercase">Capa de Orquestación</span>
              <p className="text-white font-semibold">NestJS + Redis Cache</p>
              <p className="text-[10px] text-gray-400 font-sans">
                Microservicios asíncronos para enrutamiento inteligente de pagos y conversión de divisas en milisegundos.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
              <span className="text-[10px] text-purple-400 font-bold block uppercase">Capa de Seguridad</span>
              <p className="text-white font-semibold">MPC + OAuth 2.0</p>
              <p className="text-[10px] text-gray-400 font-sans">
                Custodia descentralizada multipartita sin punto único de falla, protegiendo las llaves privadas del usuario.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-black/40 border border-white/5 space-y-2">
              <span className="text-[10px] text-emerald-400 font-bold block uppercase">Capa Regulatoria</span>
              <p className="text-white font-semibold">FATF + DIAN CUFE</p>
              <p className="text-[10px] text-gray-400 font-sans">
                Emisión instantánea de facturación electrónica y validación VASP para total tranquilidad tributaria.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

function CoffeeIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M10 2v2" />
      <path d="M14 2v2" />
      <path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h12Z" />
      <path d="M6 2v2" />
    </svg>
  );
}
