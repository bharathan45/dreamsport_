import React from 'react';
import { signatureImageBase64 } from '../data/signatureData';

interface SignatureProps {
  className?: string;
  width?: number | string;
  height?: number | string;
  color?: string;
  customSignature?: string;
  signatoryName?: string;
}

export const Signature: React.FC<SignatureProps> = ({
  className = '',
  width = 155,
  height = 48,
  customSignature,
  signatoryName = 'Manojkumar. M',
}) => {
  const imageSource =
    customSignature && customSignature.trim() !== '' ? customSignature : signatureImageBase64;

  return (
    <div className={`inline-flex items-center justify-center select-none ${className}`}>
      <img
        src={imageSource}
        alt={`Authorized Signatory - ${signatoryName}`}
        style={{
          width: typeof width === 'number' ? `${width}px` : width,
          height: typeof height === 'number' ? `${height}px` : height,
          objectFit: 'contain',
        }}
        className="pointer-events-none filter drop-shadow-sm select-none"
        referrerPolicy="no-referrer"
      />
    </div>
  );
};

