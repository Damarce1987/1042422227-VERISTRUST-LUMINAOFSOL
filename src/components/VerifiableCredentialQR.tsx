import React from 'react';
import { QRCodeCanvas } from 'qrcode.react';

interface Props {
  claimData: object;
  verificationUrl: string;
}

export const VerifiableCredentialQR: React.FC<Props> = ({ claimData, verificationUrl }) => {
  const qrValue = JSON.stringify({
    ...claimData,
    verificationUrl
  });

  return (
    <div className="flex flex-col items-center gap-4 p-4 bg-white rounded-lg">
      <QRCodeCanvas value={qrValue} size={200} />
      <p className="text-xs font-mono text-gray-500 break-all text-center">
        {verificationUrl}
      </p>
    </div>
  );
};
