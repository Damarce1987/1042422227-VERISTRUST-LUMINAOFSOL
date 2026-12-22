import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldAlert, 
  Lock, 
  Database, 
  Fingerprint, 
  Cpu, 
  AlertTriangle,
  Server,
  QrCode
} from 'lucide-react';
import { VerifiableCredentialQR } from './VerifiableCredentialQR';

export const LuminaXVault: React.FC = () => {
  const [cryptStatus, setCryptStatus] = useState<'SECURE' | 'AUDITING'>('SECURE');

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div className="bg-gradient-to-r from-[#0d0f14] to-[#1a1c24] border border-[#2A2B2F] rounded-2xl p-8 relative overflow-hidden">
        <Server className="absolute top-4 right-4 w-24 h-24 text-blue-900/20" />
        <h2 className="text-3xl font-bold text-white mb-2">LuminaX Vault</h2>
        <p className="text-gray-400 max-w-lg">
          Aethelgard Defense System: Cifrado biomórfico de grado militar y soberanía soberana de datos críticos.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-[#151619] p-6 rounded-xl border border-[#2A2B2F]">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
              <Fingerprint className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-white">Cifrado TecADN</h3>
          </div>
          <p className="text-emerald-400 font-mono text-lg font-bold">ACTIVE</p>
          <p className="text-gray-500 text-xs">Biometría funcional validada</p>
        </div>

        <div className="bg-[#151619] p-6 rounded-xl border border-[#2A2B2F]">
            <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-400">
              <Database className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-white">Bóveda Multiactivo</h3>
          </div>
          <p className="text-white font-mono text-lg font-bold">CREDENTIALS: 0x8A2F</p>
          <p className="text-gray-500 text-xs">Auditoría inmutable activa</p>
        </div>

        <div className="bg-[#151619] p-6 rounded-xl border border-[#2A2B2F]">
            <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-amber-500/10 rounded-lg text-amber-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-white">Cajas Negras</h3>
          </div>
          <p className="text-amber-400 font-mono text-lg font-bold">124 ENTRIES</p>
          <p className="text-gray-500 text-xs">Ledger cuántico resistente</p>
        </div>

        <div className="bg-[#151619] p-6 rounded-xl border border-[#2A2B2F]">
            <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-rose-500/10 rounded-lg text-rose-400">
              <Cpu className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-white">Estado HSM</h3>
          </div>
          <p className="text-rose-400 font-mono text-lg font-bold">CERTIFIED</p>
          <p className="text-gray-500 text-xs">FIPS 140-2 Level 4</p>
        </div>
      </div>

      <div className="bg-[#151619] p-8 rounded-xl border border-[#2A2B2F] flex items-center justify-between">
        <div>
            <h4 className="text-white font-semibold mb-1">Escudo Perimetral Activo</h4>
            <p className="text-gray-400 text-sm">Monitoreo constante de amenazas y geofencing.</p>
        </div>
        <button 
            onClick={() => setCryptStatus(cryptStatus === 'SECURE' ? 'AUDITING' : 'SECURE')}
            className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${
                cryptStatus === 'SECURE' ? 'bg-blue-600 text-white' : 'bg-amber-600 text-white'
            }`}
        >
            {cryptStatus === 'SECURE' ? 'PROTOCOLO SEGURO' : 'MODO AUDITORÍA'}
        </button>
      </div>

      <div className="bg-[#151619] p-8 rounded-xl border border-[#2A2B2F]">
        <div className="flex items-center gap-3 mb-6">
          <QrCode className="text-indigo-400 w-6 h-6" />
          <h4 className="text-white font-semibold text-lg">Verifiable Credentials QR</h4>
        </div>
        <VerifiableCredentialQR 
            claimData={{ id: "0x8A2F", issuer: "LuminaX Vault", role: "Operator" }}
            verificationUrl="https://luminaofsol.vercel.app/verify/0x8A2F"
        />
      </div>
    </motion.div>
  );
};
