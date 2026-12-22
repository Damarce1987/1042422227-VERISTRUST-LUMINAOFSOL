import React, { useState, useRef } from 'react';
import { QRCodeSVG, QRCodeCanvas } from 'qrcode.react';
import { 
  X, 
  Copy, 
  Check, 
  Download, 
  ExternalLink, 
  QrCode, 
  Coins, 
  Smartphone, 
  ShieldCheck, 
  RefreshCw,
  Sparkles,
  ArrowRight
} from 'lucide-react';

export interface SolanaWalletQRModalProps {
  isOpen: boolean;
  onClose: () => void;
  walletAddress: string;
  walletName: string;
  defaultAmount?: number;
  defaultCurrency?: 'SOL' | 'USDC';
  defaultMemo?: string;
  showToast?: (text: string, type: 'success' | 'error') => void;
}

export const SolanaWalletQRModal: React.FC<SolanaWalletQRModalProps> = ({
  isOpen,
  onClose,
  walletAddress,
  walletName,
  defaultAmount,
  defaultCurrency = 'SOL',
  defaultMemo = 'LuminaOfSol_Payment',
  showToast
}) => {
  const [amount, setAmount] = useState<string>(defaultAmount ? defaultAmount.toString() : '');
  const [currency, setCurrency] = useState<'SOL' | 'USDC'>(defaultCurrency);
  const [memo, setMemo] = useState<string>(defaultMemo);
  const [mode, setMode] = useState<'solana_pay' | 'raw_address'>('solana_pay');
  const [copied, setCopied] = useState<string | null>(null);

  const canvasRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  // Build Solana Pay URI or raw address
  const buildQRValue = (): string => {
    if (mode === 'raw_address') {
      return walletAddress;
    }

    const params = new URLSearchParams();
    if (amount && Number(amount) > 0) {
      params.append('amount', amount);
    }
    if (walletName) {
      params.append('label', `LuminaOfSol - ${walletName}`);
    }
    if (memo) {
      params.append('memo', memo);
    }

    const queryStr = params.toString();
    return `solana:${walletAddress}${queryStr ? `?${queryStr}` : ''}`;
  };

  const qrValue = buildQRValue();

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    if (showToast) showToast(`¡Copiado: ${label}!`, 'success');
    setTimeout(() => setCopied(null), 2500);
  };

  const handleDownloadQR = () => {
    try {
      const canvasEl = canvasRef.current?.querySelector('canvas');
      if (canvasEl) {
        const image = canvasEl.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = image;
        link.download = `Solana_QR_${walletName.replace(/\s+/g, '_')}_${amount || 'Address'}.png`;
        link.click();
        if (showToast) showToast('Código QR descargado en PNG', 'success');
      } else {
        if (showToast) showToast('No se pudo exportar la imagen QR', 'error');
      }
    } catch (err: any) {
      if (showToast) showToast(`Error al descargar: ${err.message}`, 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
      <div 
        className="relative w-full max-w-lg rounded-3xl bg-[#0D0E12] border border-amber-500/30 p-6 shadow-2xl space-y-5 text-gray-200 font-mono overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Glow ambient backgrounds */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-64 h-64 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="relative z-10 flex items-start justify-between border-b border-white/10 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-gradient-to-br from-amber-500/20 to-purple-500/20 border border-amber-500/40 text-amber-400">
              <QrCode className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white tracking-tight">
                  Código QR Solana Pay
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  Solana Web3
                </span>
              </div>
              <p className="text-xs text-amber-400/90 font-medium">
                {walletName}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Selector */}
        <div className="relative z-10 flex items-center gap-2 p-1 rounded-xl bg-black/50 border border-white/10 text-xs">
          <button
            onClick={() => setMode('solana_pay')}
            className={`flex-1 py-1.5 px-3 rounded-lg font-bold transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer ${
              mode === 'solana_pay'
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-sm'
                : 'text-gray-400 hover:text-white border-transparent'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Solana Pay (Con Monto)</span>
          </button>

          <button
            onClick={() => setMode('raw_address')}
            className={`flex-1 py-1.5 px-3 rounded-lg font-bold transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer ${
              mode === 'raw_address'
                ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40 shadow-sm'
                : 'text-gray-400 hover:text-white border-transparent'
            }`}
          >
            <Coins className="w-3.5 h-3.5" />
            <span>Solo Dirección</span>
          </button>
        </div>

        {/* Main QR Card */}
        <div className="relative z-10 flex flex-col items-center justify-center py-2 space-y-4">
          <div className="p-4 bg-white rounded-2xl shadow-xl shadow-amber-500/10 border-4 border-amber-500/30 flex items-center justify-center">
            {/* High visual fidelity SVG QR code */}
            <QRCodeSVG
              value={qrValue}
              size={210}
              level="H"
              includeMargin={false}
              fgColor="#000000"
              bgColor="#ffffff"
            />
          </div>

          {/* Hidden Canvas used exclusively for PNG export */}
          <div ref={canvasRef} className="hidden">
            <QRCodeCanvas
              value={qrValue}
              size={512}
              level="H"
              includeMargin={true}
              fgColor="#000000"
              bgColor="#ffffff"
            />
          </div>

          {/* Mobile scan badge */}
          <div className="flex items-center gap-2 text-[11px] text-gray-400 bg-white/5 px-3 py-1.5 rounded-full border border-white/10">
            <Smartphone className="w-3.5 h-3.5 text-amber-400" />
            <span>Escanea con <strong>Phantom</strong>, <strong>Solflare</strong> o <strong>Backpack</strong></span>
          </div>
        </div>

        {/* Amount & Memo customizer (when mode is solana_pay) */}
        {mode === 'solana_pay' && (
          <div className="relative z-10 grid grid-cols-2 gap-3 text-xs bg-black/40 p-3.5 rounded-2xl border border-white/5">
            <div className="space-y-1">
              <label className="text-[10.5px] text-gray-400 block">Monto a Cobrar (Opcional):</label>
              <div className="flex items-center gap-1.5">
                <input
                  type="number"
                  step="any"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5 text-white placeholder:text-gray-600 focus:outline-none focus:border-amber-500 font-bold"
                />
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as any)}
                  className="bg-black/60 border border-white/10 rounded-lg px-2 py-1.5 text-amber-400 font-bold focus:outline-none cursor-pointer"
                >
                  <option value="SOL">SOL</option>
                  <option value="USDC">USDC</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10.5px] text-gray-400 block">Concepto / Memo:</label>
              <input
                type="text"
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                placeholder="Ej: Licencia_Quantum"
                className="w-full bg-black/60 border border-white/10 rounded-lg px-2.5 py-1.5 text-white placeholder:text-gray-600 focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>
        )}

        {/* Wallet Address Display & Actions */}
        <div className="relative z-10 space-y-2 text-xs">
          <div className="p-3 rounded-xl bg-black/60 border border-white/10 flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <span className="text-[10px] text-gray-500 block">Dirección de Destino Solana:</span>
              <span className="text-amber-300 font-mono text-[11px] truncate block select-all">
                {walletAddress}
              </span>
            </div>

            <button
              onClick={() => handleCopy(walletAddress, 'Dirección Solana')}
              className="px-2.5 py-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center gap-1 transition-colors cursor-pointer shrink-0 text-[10.5px] font-bold"
            >
              {copied === 'Dirección Solana' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied === 'Dirección Solana' ? '¡Copiado!' : 'Copiar'}</span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              onClick={handleDownloadQR}
              className="py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 flex items-center justify-center gap-1.5 text-xs font-bold transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4 text-amber-400" />
              <span>Descargar QR (PNG)</span>
            </button>

            <a
              href={`https://solscan.io/account/${walletAddress}`}
              target="_blank"
              rel="noreferrer"
              className="py-2.5 px-3 rounded-xl bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 border border-purple-500/30 flex items-center justify-center gap-1.5 text-xs font-bold transition-colors cursor-pointer"
            >
              <span>Ver en Solscan</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};
