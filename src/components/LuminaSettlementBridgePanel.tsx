import React, { useCallback, useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowRightLeft,
  CheckCircle2,
  ExternalLink,
  FileCheck2,
  Link2,
  Plus,
  QrCode,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Wallet,
  X,
  Zap,
} from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

interface LuminaSettlementBridgePanelProps {
  onSettlementLinked?: (pprId?: string) => void;
}

const BRIDGE_FLOW_STATES = [
  'CREATED',
  'QUOTED',
  'SIGNED',
  'SOURCE_CONFIRMED',
  'BRIDGING',
  'DESTINATION_CONFIRMED',
  'SETTLED',
] as const;

const SETTLEMENT_TYPE_LABELS: Record<string, string> = {
  SUPPLIER_PAYMENT: 'Pago a Proveedor (SUPPLIER_PAYMENT)',
  INVENTORY_PURCHASE: 'Compra Hardware / Inventario (INVENTORY_PURCHASE)',
  CLOUD_PAYMENT: 'Liquidación Servicio Cloud (CLOUD_PAYMENT)',
  TREASURY_TRANSFER: 'Transferencia de Tesorería (TREASURY_TRANSFER)',
  INTERNAL_TRANSFER: 'Movimiento Interno (INTERNAL_TRANSFER)',
};

export const LuminaSettlementBridgePanel: React.FC<LuminaSettlementBridgePanelProps> = ({
  onSettlementLinked,
}) => {
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState<'quote' | 'transfer' | 'settlement' | 'wallet' | null>(null);
  const [overview, setOverview] = useState<any>(null);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Quote Form (Solana-only MVP)
  const [sourceToken, setSourceToken] = useState('SOL');
  const [destinationToken, setDestinationToken] = useState('USDC');
  const [amount, setAmount] = useState('25');
  const [slippageBps, setSlippageBps] = useState('50');

  // Transfer Form
  const [activeQuote, setActiveQuote] = useState<any>(null);
  const [sourceWallet, setSourceWallet] = useState('PaymEPK2oqwT9TXAVfadjztH2H6KfLEB9Hhd5Q5frvP');
  const [destinationWallet, setDestinationWallet] = useState('5KfvddvfRmPnfJF6mVNQEJaHT6eVdJeun4YZdN4bzAcS');
  const [activeTransfer, setActiveTransfer] = useState<any>(null);

  // Settlement Form
  const [settlementType, setSettlementType] = useState('SUPPLIER_PAYMENT');
  const [targetPprId, setTargetPprId] = useState('');
  const [activeSettlement, setActiveSettlement] = useState<any>(null);

  // New Wallet Modal & QR Modal
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [newWalletAddr, setNewWalletAddr] = useState('');
  const [newWalletLabel, setNewWalletLabel] = useState('');
  const [qrSettlementId, setQrSettlementId] = useState<string | null>(null);

  const loadOverview = useCallback(async () => {
    try {
      const res = await fetch('/api/v1/bridge/overview');
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error cargando Lumina Bridge.');
      setOverview(data);
      if (data.wallets?.length > 0) {
        setSourceWallet((prev) => prev || data.wallets[0].address);
      }
      if (data.pprCandidates?.length > 0 && !targetPprId) {
        const fac401 = data.pprCandidates.find((p: any) => p.invoice_number === 'FAC-ELEC-2026-401');
        setTargetPprId(fac401?.id || data.pprCandidates[0].id);
      }
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }, [targetPprId]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const handleGetQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy('quote');
    setBanner(null);
    try {
      const res = await fetch('/api/v1/bridge/quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceNetwork: 'SOLANA',
          destinationNetwork: 'SOLANA',
          sourceToken,
          destinationToken,
          amount,
          slippageBps: Number(slippageBps || 50),
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Fallo generando BridgeQuote.');
      setActiveQuote(data.quote);
      setActiveTransfer(null);
      setActiveSettlement(null);
      await loadOverview();
      setBanner({
        type: 'success',
        text: `Cotización ${data.quote.id.slice(0, 8)}... recibida vía Jupiter Liquidity (${data.quote.estimated_amount} ${data.quote.destination_token}, fee ${data.quote.bridge_fee}).`,
      });
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setBusy(null);
    }
  };

  const handleExecuteTransfer = async () => {
    if (!activeQuote) return;
    setBusy('transfer');
    setBanner(null);
    try {
      const res = await fetch('/api/v1/bridge/transfer', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quoteId: activeQuote.id,
          sourceWallet,
          destinationWallet,
          actorName: 'jhoanacabana16@gmail.com',
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error ejecutando BridgeTransfer.');
      setActiveTransfer(data.transfer);
      await loadOverview();
      setBanner({
        type: 'success',
        text: `Transferencia ${data.transfer.id.slice(0, 8)}... ejecutada en Solana Devnet (Slot ${data.transfer.devnet_slot}) y marcada SETTLED.`,
      });
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setBusy(null);
    }
  };

  const handleCreateSettlement = async () => {
    if (!activeTransfer) return;
    setBusy('settlement');
    setBanner(null);
    try {
      const res = await fetch('/api/v1/bridge/settlement', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transferId: activeTransfer.id,
          settlementType,
          pprRecordId: targetPprId || undefined,
          actorName: 'jhoanacabana16@gmail.com',
          actorRole: 'TESORERIA',
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'Error generando SettlementRecord.');
      setActiveSettlement(data);
      await loadOverview();
      onSettlementLinked?.(targetPprId);
      setBanner({
        type: 'success',
        text: `Settlement ${data.settlement.veritrust_settlement_id} sellado con SHA-256 y vinculado como evidencia BLOCKCHAIN_SETTLEMENT en PPR.`,
      });
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setBusy(null);
    }
  };

  const handleAddWallet = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy('wallet');
    try {
      const res = await fetch('/api/v1/bridge/wallets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          address: newWalletAddr,
          label: newWalletLabel || 'Wallet Operativa Solana',
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) throw new Error(data.error || 'No se pudo registrar la wallet.');
      setSourceWallet(data.wallet.address);
      setShowWalletModal(false);
      setNewWalletAddr('');
      setNewWalletLabel('');
      await loadOverview();
    } catch (err: any) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setBusy(null);
    }
  };

  if (loading) {
    return (
      <div className="p-8 rounded-2xl bg-[#111318] border border-white/10 text-center text-slate-400 text-sm">
        Inicializando Lumina Bridge (Solana MVP · Jupiter Liquidity)...
      </div>
    );
  }

  const wallets: any[] = overview?.wallets || [];
  const pprCandidates: any[] = overview?.pprCandidates || [];
  const settlements: any[] = overview?.settlements || [];
  const tokens: any[] = overview?.tokens || [];

  return (
    <div className="space-y-6">
      {/* Architecture Boundary Banner */}
      <div className="p-4 rounded-2xl bg-[#111318] border border-cyan-500/25 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
              SOLANA MVP v1.0
            </span>
            <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
              JUPITER LIQUIDITY LAYER
            </span>
            <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
              VERITRUST INTERNO · PRIVADO
            </span>
          </div>
          <h3 className="text-lg font-bold text-white mt-2">
            Lumina Bridge → Settlement → PPR (Sin Mezclar Capas Fiscales)
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Jupiter actúa únicamente como motor de liquidez y cotización en Solana. Cada liquidación genera un{' '}
            <span className="font-mono text-slate-200">SettlementRecord</span> y adjunta evidencia{' '}
            <span className="font-mono text-emerald-300">BLOCKCHAIN_SETTLEMENT</span> al PPR sin falsificar extractos bancarios ni acuses DIAN.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowWalletModal(true)}
            className="px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-xs text-slate-200 font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5 text-cyan-400" />
            Registrar Wallet Solana
          </button>
          <button
            type="button"
            onClick={loadOverview}
            className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 cursor-pointer"
            title="Actualizar estado"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {banner && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-start justify-between gap-3 ${
            banner.type === 'success'
              ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-200'
              : 'bg-rose-500/10 border-rose-500/35 text-rose-200'
          }`}
        >
          <div className="flex items-start gap-2">
            {banner.type === 'error' ? (
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            )}
            <span>{banner.text}</span>
          </div>
          <button type="button" onClick={() => setBanner(null)} className="text-slate-400 hover:text-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 3-Step Pipeline: 1. Quote -> 2. Transfer -> 3. Settlement + PPR */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Step 1: Quote */}
        <form
          onSubmit={handleGetQuote}
          className="xl:col-span-4 p-5 rounded-2xl bg-[#111318] border border-white/10 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Zap className="w-4 h-4 text-amber-400" />
              1. Cotizar Ruta (Jupiter)
            </h4>
            <span className="text-[11px] font-mono text-slate-400">Fee: 0.15%</span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Red Origen</label>
              <input
                type="text"
                readOnly
                value="SOLANA"
                className="w-full bg-[#0a0c10] border border-white/10 rounded-lg px-3 py-2 text-xs text-cyan-300 font-mono"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Red Destino</label>
              <input
                type="text"
                readOnly
                value="SOLANA"
                className="w-full bg-[#0a0c10] border border-white/10 rounded-lg px-3 py-2 text-xs text-cyan-300 font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Token Origen</label>
              <select
                value={sourceToken}
                onChange={(e) => setSourceToken(e.target.value)}
                className="w-full bg-[#0a0c10] border border-white/15 rounded-lg px-3 py-2 text-xs text-white"
              >
                {tokens.map((t) => (
                  <option key={t.symbol} value={t.symbol}>
                    {t.symbol}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Token Liquidación</label>
              <select
                value={destinationToken}
                onChange={(e) => setDestinationToken(e.target.value)}
                className="w-full bg-[#0a0c10] border border-white/15 rounded-lg px-3 py-2 text-xs text-white"
              >
                {tokens.map((t) => (
                  <option key={t.symbol} value={t.symbol}>
                    {t.symbol}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Monto Origen</label>
              <input
                type="number"
                step="any"
                min="0.0001"
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full bg-[#0a0c10] border border-white/15 rounded-lg px-3 py-2 text-xs text-white font-mono"
              />
            </div>
            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Slippage (bps)</label>
              <input
                type="number"
                value={slippageBps}
                onChange={(e) => setSlippageBps(e.target.value)}
                className="w-full bg-[#0a0c10] border border-white/15 rounded-lg px-3 py-2 text-xs text-white font-mono"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={busy !== null}
            className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs transition-colors disabled:opacity-40 cursor-pointer"
          >
            {busy === 'quote' ? 'Consultando Jupiter...' : 'Solicitar BridgeQuote'}
          </button>

          {activeQuote && (
            <div className="p-3 rounded-xl bg-[#0a0c10] border border-amber-500/30 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-slate-400">Estimado a Recibir</span>
                <span className="font-mono font-bold text-emerald-300">
                  {activeQuote.estimated_amount} {activeQuote.destination_token}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Bridge Fee (0.15%)</span>
                <span className="font-mono text-slate-300">
                  {activeQuote.bridge_fee} {activeQuote.destination_token}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Solana Devnet Slot</span>
                <span className="font-mono text-cyan-300">{activeQuote.devnet_slot}</span>
              </div>
            </div>
          )}
        </form>

        {/* Step 2: Execute Transfer */}
        <div className="xl:col-span-4 p-5 rounded-2xl bg-[#111318] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <ArrowRightLeft className="w-4 h-4 text-cyan-400" />
              2. Ejecutar BridgeTransfer
            </h4>
            <span className="text-[11px] font-mono text-slate-400">
              {activeTransfer ? activeTransfer.status : activeQuote ? 'QUOTED' : 'ESPERANDO QUOTE'}
            </span>
          </div>

          <div>
            <label className="text-[11px] text-slate-400 block mb-1">Wallet Origen (Solana)</label>
            <select
              value={sourceWallet}
              onChange={(e) => setSourceWallet(e.target.value)}
              className="w-full bg-[#0a0c10] border border-white/15 rounded-lg px-3 py-2 text-xs text-white font-mono"
            >
              {wallets.map((w) => (
                <option key={w.id} value={w.address}>
                  {w.label} ({w.address.slice(0, 6)}...{w.address.slice(-4)})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] text-slate-400 block mb-1">Wallet Destino (Solana Base58)</label>
            <input
              type="text"
              value={destinationWallet}
              onChange={(e) => setDestinationWallet(e.target.value)}
              className="w-full bg-[#0a0c10] border border-white/15 rounded-lg px-3 py-2 text-xs text-white font-mono"
            />
          </div>

          <button
            type="button"
            disabled={!activeQuote || busy !== null}
            onClick={handleExecuteTransfer}
            className="w-full py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-colors disabled:opacity-40 cursor-pointer"
          >
            {busy === 'transfer' ? 'Ejecutando en Solana...' : 'Firmar y Ejecutar Transferencia'}
          </button>

          <div className="grid grid-cols-2 gap-1.5 pt-1">
            {BRIDGE_FLOW_STATES.map((st) => {
              const reached = Boolean(
                activeTransfer?.statusHistory?.some((h: any) => h.status === st)
              );
              return (
                <div
                  key={st}
                  className={`px-2 py-1 rounded border text-[10px] font-mono text-center ${
                    reached
                      ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-200'
                      : 'bg-[#0a0c10] border-white/10 text-slate-500'
                  }`}
                >
                  {st}
                </div>
              );
            })}
          </div>

          {activeTransfer && (
            <div className="p-2.5 rounded-xl bg-[#0a0c10] border border-cyan-500/30 text-[11px] font-mono space-y-1">
              <p className="text-slate-400 truncate">
                Source TX: <span className="text-cyan-300">{activeTransfer.source_tx_hash}</span>
              </p>
              <p className="text-slate-400 truncate">
                Dest TX: <span className="text-emerald-300">{activeTransfer.destination_tx_hash}</span>
              </p>
            </div>
          )}
        </div>

        {/* Step 3: Settlement & PPR Link */}
        <div className="xl:col-span-4 p-5 rounded-2xl bg-[#111318] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-white flex items-center gap-2">
              <Link2 className="w-4 h-4 text-emerald-400" />
              3. Settlement → PPR VeriTrust
            </h4>
          </div>

          <div>
            <label className="text-[11px] text-slate-400 block mb-1">Tipo de Liquidación (SettlementType)</label>
            <select
              value={settlementType}
              onChange={(e) => setSettlementType(e.target.value)}
              className="w-full bg-[#0a0c10] border border-white/15 rounded-lg px-3 py-2 text-xs text-white"
            >
              {Object.entries(SETTLEMENT_TYPE_LABELS).map(([k, label]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[11px] text-slate-400 block mb-1">Expediente PPR / Factura a Respaldar</label>
            <select
              value={targetPprId}
              onChange={(e) => setTargetPprId(e.target.value)}
              className="w-full bg-[#0a0c10] border border-white/15 rounded-lg px-3 py-2 text-xs text-white"
            >
              <option value="">(Solo Settlement sin vincular a PPR)</option>
              {pprCandidates.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.ppr_code} · {p.invoice_number} ({p.status} · Score {p.audit_score}/100)
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            disabled={!activeTransfer || busy !== null}
            onClick={handleCreateSettlement}
            className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs transition-colors disabled:opacity-40 cursor-pointer flex items-center justify-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4" />
            {busy === 'settlement' ? 'Sellando Settlement...' : 'Generar Settlement + Evidencia PPR'}
          </button>

          {activeSettlement?.settlement && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/35 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-mono font-bold text-emerald-300">
                  {activeSettlement.settlement.veritrust_settlement_id}
                </span>
                <button
                  type="button"
                  onClick={() => setQrSettlementId(activeSettlement.settlement.veritrust_settlement_id)}
                  className="text-cyan-300 hover:text-cyan-200 text-[11px] flex items-center gap-1 cursor-pointer"
                >
                  <QrCode className="w-3.5 h-3.5" /> Ver QR
                </button>
              </div>
              <p className="text-[11px] font-mono text-slate-300 break-all">
                SHA-256: {activeSettlement.settlement.settlement_hash}
              </p>
              {activeSettlement.pprUpdated && (
                <p className="text-[11px] text-emerald-200 flex items-center gap-1">
                  <ArrowRight className="w-3 h-3" />
                  PPR {activeSettlement.pprUpdated.ppr_code} actualizado · Score {activeSettlement.pprUpdated.audit_score}/100 ({activeSettlement.pprUpdated.treasury_payment_status})
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Settlement Ledger History */}
      <div className="p-5 rounded-2xl bg-[#111318] border border-white/10 space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-white flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-emerald-400" />
            Historial de Liquidaciones Lumina Bridge ({settlements.length})
          </h4>
          <span className="text-xs text-slate-400 flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5 text-cyan-400" />
            {wallets.length} wallets Solana registradas
          </span>
        </div>

        {settlements.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">
            Aún no hay liquidaciones Bridge registradas. Ejecuta los pasos 1 → 2 → 3 para emitir el primer{' '}
            <span className="font-mono text-slate-200">VT-SETTLEMENT-2026-000001</span>.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-slate-400">
                  <th className="py-2 pr-3">VeriTrust Settlement</th>
                  <th className="py-2 pr-3">Tipo</th>
                  <th className="py-2 pr-3">Monto</th>
                  <th className="py-2 pr-3">PPR / Factura</th>
                  <th className="py-2 pr-3">TX Solana / Hash</th>
                  <th className="py-2 text-right">QR</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {settlements.map((s) => (
                  <tr key={s.id} className="text-slate-200">
                    <td className="py-2.5 pr-3 font-mono font-semibold text-emerald-300">
                      {s.veritrust_settlement_id}
                    </td>
                    <td className="py-2.5 pr-3">{s.settlement_type}</td>
                    <td className="py-2.5 pr-3 font-mono">
                      {s.amount} {s.currency}
                    </td>
                    <td className="py-2.5 pr-3">
                      {s.ppr_code ? (
                        <span className="text-amber-300 font-mono">
                          {s.ppr_code} ({s.invoice_number})
                        </span>
                      ) : (
                        <span className="text-slate-500">Standalone</span>
                      )}
                    </td>
                    <td className="py-2.5 pr-3 font-mono text-[11px] text-slate-400 max-w-[220px] truncate">
                      {s.settlement_hash}
                    </td>
                    <td className="py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => setQrSettlementId(s.veritrust_settlement_id)}
                        className="px-2.5 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-200 text-[11px] inline-flex items-center gap-1 cursor-pointer"
                      >
                        <QrCode className="w-3 h-3" /> Verificar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Wallet Modal */}
      {showWalletModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAddWallet}
            className="max-w-md w-full rounded-2xl bg-[#111318] border border-white/15 p-5 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h4 className="text-base font-bold text-white">Registrar Wallet Solana (MVP)</h4>
              <button type="button" onClick={() => setShowWalletModal(false)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Dirección Solana (Base58) *</label>
              <input
                type="text"
                required
                value={newWalletAddr}
                onChange={(e) => setNewWalletAddr(e.target.value)}
                placeholder="Ej. 5KfvddvfRmPnfJF6mVNQEJaHT6eVdJeun4YZdN4bzAcS"
                className="w-full bg-[#0a0c10] border border-white/15 rounded-lg px-3 py-2 text-xs text-white font-mono"
              />
            </div>
            <div>
              <label className="text-xs text-slate-400 block mb-1">Etiqueta</label>
              <input
                type="text"
                value={newWalletLabel}
                onChange={(e) => setNewWalletLabel(e.target.value)}
                placeholder="Ej. Tesorería Proveedores Solana"
                className="w-full bg-[#0a0c10] border border-white/15 rounded-lg px-3 py-2 text-xs text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowWalletModal(false)}
                className="px-3.5 py-2 rounded-lg bg-white/5 text-xs text-slate-300 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={busy === 'wallet'}
                className="px-4 py-2 rounded-lg bg-cyan-500 text-slate-950 font-bold text-xs cursor-pointer"
              >
                Guardar Wallet
              </button>
            </div>
          </form>
        </div>
      )}

      {/* QR Settlement Modal */}
      {qrSettlementId && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-md w-full rounded-2xl bg-[#111318] border border-white/15 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] uppercase tracking-wider text-emerald-300">Verificación Settlement Bridge</p>
                <h4 className="text-lg font-bold text-white">{qrSettlementId}</h4>
              </div>
              <button type="button" onClick={() => setQrSettlementId(null)} className="text-slate-400 hover:text-white cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col items-center gap-4 bg-[#0a0c10] border border-white/10 rounded-xl p-4">
              <div className="bg-white p-3 rounded-xl">
                <QRCodeSVG value={`${window.location.origin}/settlement/${qrSettlementId}`} size={148} level="M" />
              </div>
              <p className="text-xs font-mono text-cyan-300 break-all text-center">
                {`${window.location.origin}/settlement/${qrSettlementId}`}
              </p>
              <a
                href={`/settlement/${encodeURIComponent(qrSettlementId)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 text-xs font-semibold"
              >
                Abrir Certificado de Settlement <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
