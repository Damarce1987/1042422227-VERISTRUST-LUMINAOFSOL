export const BLOCKCHAIN_NETWORKS = ['SOLANA'] as const;
export type BlockchainNetwork = (typeof BLOCKCHAIN_NETWORKS)[number];

export const BRIDGE_STATUSES = [
  'CREATED',
  'QUOTED',
  'SIGNED',
  'SOURCE_CONFIRMED',
  'BRIDGING',
  'DESTINATION_CONFIRMED',
  'SETTLED',
  'FAILED',
] as const;
export type BridgeStatus = (typeof BRIDGE_STATUSES)[number];

export const SETTLEMENT_TYPES = [
  'SUPPLIER_PAYMENT',
  'TREASURY_TRANSFER',
  'INVENTORY_PURCHASE',
  'CLOUD_PAYMENT',
  'INTERNAL_TRANSFER',
] as const;
export type SettlementType = (typeof SETTLEMENT_TYPES)[number];

export interface CreateBridgeQuoteDto {
  sourceNetwork?: BlockchainNetwork;
  destinationNetwork?: BlockchainNetwork;
  sourceToken: string;
  destinationToken: string;
  amount: string | number;
  slippageBps?: number;
  actorName?: string;
}

export interface ExecuteBridgeTransferDto {
  quoteId: string;
  sourceWallet: string;
  destinationWallet?: string;
  actorName?: string;
}

export interface CreateBridgeSettlementDto {
  transferId: string;
  settlementType: SettlementType;
  pprRecordId?: string;
  invoiceId?: string;
  amount?: number;
  currency?: string;
  actorName?: string;
  actorRole?: string;
}

export const SOLANA_TOKEN_CATALOG: Record<
  string,
  { symbol: string; mint: string; decimals: number; label: string }
> = {
  SOL: {
    symbol: 'SOL',
    mint: 'So11111111111111111111111111111111111111112',
    decimals: 9,
    label: 'Solana (Native SOL)',
  },
  USDC: {
    symbol: 'USDC',
    mint: '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU',
    decimals: 6,
    label: 'USD Coin (Solana Devnet / SPL)',
  },
  USDC_MAINNET: {
    symbol: 'USDC',
    mint: 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v',
    decimals: 6,
    label: 'USD Coin (Solana SPL)',
  },
  rLITH: {
    symbol: 'rLITH',
    mint: 'RLiTHxDevnetMint111111111111111111111111111',
    decimals: 6,
    label: 'Litio Industrial RWA (Solana)',
  },
  rGOLD: {
    symbol: 'rGOLD',
    mint: 'RGoLDxDevnetMint111111111111111111111111111',
    decimals: 6,
    label: 'Oro Certificado RWA (Solana)',
  },
};
