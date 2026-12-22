import React, { useState } from 'react';
import { Wallet, Building2, ArrowRightLeft, QrCode, ExternalLink, RefreshCw, Sparkles } from 'lucide-react';
import { LuminaXFinOpsHub } from './LuminaXFinOpsHub';
import { LuminaBlockchainMonetizationHub } from './LuminaBlockchainMonetizationHub';
import { LuminaxNexusBridge } from './LuminaxNexusBridge';
import { LumxGatewayFinance } from './LumxGatewayFinance';
import { SolanaWalletQRModal } from './SolanaWalletQRModal';

interface UnifiedPaymentsHubProps {
  walletBalance: number;
  phantomAddress: string;
  solanaRpcStatus: any;
  checkingSolana: boolean;
  onCheckSolana: () => void;
  onClaimRoyalty: () => void;
  showMsg: (text: string, type?: 'success' | 'error') => void;
  initialSubTab?: 'finops' | 'wallet_qr' | 'monetization' | 'nexus_bridge' | 'lumx_gateway';
}

export const UnifiedPaymentsHub: React.FC<UnifiedPaymentsHubProps> = ({
  walletBalance,
  phantomAddress,
  solanaRpcStatus,
  checkingSolana,
  onCheckSolana,
  onClaimRoyalty,
  showMsg,
  initialSubTab = 'finops'
}) => {
  const [subTab, setSubTab] = useState<'finops' | 'wallet_qr' | 'monetization' | 'nexus_bridge' | 'lumx_gateway'>(initialSubTab);
  const [showQrModal, setShowQrModal] = useState(false);

  const tabs = [
    { id: 'finops', label: 'Tesorería, Cuentas y Contratos', icon: Building2 },
    { id: 'wallet_qr', label: 'Wallet y Cobros QR', icon: Wallet },
    { id: 'monetization', label: 'Cobros Web3 y Habilidades', icon: Sparkles },
    { id: 'nexus_bridge', label: 'Super-Monedero y Tarjeta', icon: ArrowRightLeft },
    { id: 'lumx_gateway', label: 'Pasarela Stablecoins', icon: ExternalLink }
  ] as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div>
          <p className="text-xs text-slate-400">
            Centro de Operaciones <span aria-hidden="true">·</span> Saldo Wallet{' '}
            <span className="font-mono tabular-nums text-emerald-400 font-semibold">
              ${walletBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
            </span>
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-white mt-0.5">
            Pagos y Tesorería
          </h2>
          <p className="text-sm text-slate-400 mt-1">
            Cuentas bancarias y cripto, pagos a proveedores, contratos, cobros con QR Solana Pay y liquidación.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowQrModal(true)}
            className="px-4 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 text-black text-xs font-semibold transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <QrCode className="w-4 h-4" />
            Cobrar con QR
          </button>
        </div>
      </div>

      {/* Unified Sub-Navigation */}
      <div className="flex items-center gap-1.5 p-1 bg-[#111318] border border-white/10 rounded-xl overflow-x-auto custom-scrollbar">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-amber-500/15 text-amber-300 border border-amber-500/35'
                  : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Workspace View */}
      {subTab === 'finops' && <LuminaXFinOpsHub />}

      {subTab === 'wallet_qr' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#111318] border border-white/10 rounded-xl p-6 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs text-slate-400">Saldo disponible en monedero virtual</p>
              <div className="text-3xl font-bold font-mono tabular-nums text-emerald-400 mt-2">
                ${walletBalance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD
              </div>
              <p className="text-xs text-slate-500 mt-2">
                Titularidad NIT 1042422227-1 <span aria-hidden="true">·</span> Disponible para liquidar facturas de proveedores.
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onClaimRoyalty}
                className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Registrar Ingreso de Regalías (+$1,250.50)
              </button>
              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className="px-4 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Generar QR Solana Pay
              </button>
            </div>
          </div>

          <div className="bg-[#111318] border border-white/10 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="text-sm font-semibold text-white">Billetera Phantom Conectada</h3>
                <p className="text-xs text-slate-400 font-mono mt-0.5 break-all">{phantomAddress}</p>
              </div>
              <button
                type="button"
                onClick={onCheckSolana}
                disabled={checkingSolana}
                className="px-3 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-slate-200 flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${checkingSolana ? 'animate-spin' : ''}`} />
                {checkingSolana ? 'Verificando...' : 'Verificar Red Solana'}
              </button>
            </div>

            {solanaRpcStatus && (
              <div className="grid grid-cols-3 gap-3 pt-3 border-t border-white/10 text-xs font-mono tabular-nums">
                <div>
                  <span className="text-slate-500 block">Estado</span>
                  <span className="text-emerald-400 font-semibold">{solanaRpcStatus.network_status}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Slot Actual</span>
                  <span className="text-slate-200 font-semibold">#{solanaRpcStatus.current_slot?.toLocaleString()}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Latencia</span>
                  <span className="text-slate-200 font-semibold">{solanaRpcStatus.latency} ms</span>
                </div>
              </div>
            )}

            <div className="pt-2 flex flex-wrap gap-3 text-xs">
              <a
                href="https://jup.ag/bridge"
                target="_blank"
                rel="noreferrer"
                className="text-amber-400 hover:text-amber-300 underline underline-offset-4"
              >
                Abrir Jupiter Bridge
              </a>
              <span className="text-slate-600" aria-hidden="true">·</span>
              <a
                href="https://gemini.google.com/app"
                target="_blank"
                rel="noreferrer"
                className="text-slate-300 hover:text-white underline underline-offset-4"
              >
                Abrir Habilidad de Cobros en Gemini
              </a>
            </div>
          </div>
        </div>
      )}

      {subTab === 'monetization' && (
        <LuminaBlockchainMonetizationHub showToast={(msg, t) => showMsg(msg, t || 'success')} />
      )}

      {subTab === 'nexus_bridge' && <LuminaxNexusBridge />}

      {subTab === 'lumx_gateway' && <LumxGatewayFinance />}

      {showQrModal && (
        <SolanaWalletQRModal
          isOpen={showQrModal}
          onClose={() => setShowQrModal(false)}
          walletAddress={phantomAddress}
          walletName="Phantom DynamicRoot4221"
          defaultCurrency="SOL"
          defaultMemo="Pago_LuminaX_2026"
          showToast={(msg, t) => showMsg(msg, t)}
        />
      )}
    </div>
  );
};
