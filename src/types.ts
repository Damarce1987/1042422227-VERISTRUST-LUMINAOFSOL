export interface LedgerEntry {
  id: number;
  timestamp: string;
  type: 
    | 'IDENTITY' 
    | 'ATTESTATION' 
    | 'ANONYMIZATION' 
    | 'PATENT' 
    | 'VC_ISSUANCE' 
    | 'BIO_LLM' 
    | 'GEO_IA' 
    | 'SYNAPSE' 
    | 'WIKI' 
    | 'THOUGHT_ECHO' 
    | 'MICELIAL_SYNC' 
    | 'LEGADO_HUMAN' 
    | 'TVEI' 
    | 'OERSTED_MAG' 
    | 'WALLET_TRANSACTION' 
    | 'IEC_SYNC' 
    | 'LUMINA_BOT_TX'
    | string;
  data: string | Record<string, any>;
  prev_hash: string;
  hash: string;
}

export interface VerifiableCredential {
  id: string;
  issuer: string;
  subject: string;
  type: string;
  issuance_date: string;
  claims: any;
  proof: any;
}
