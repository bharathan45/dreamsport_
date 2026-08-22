import React from 'react';
import { dreamSportsLogoBase64 } from '../data/logoData';

interface DreamSportsLogoProps {
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  customLogo?: string;
  alt?: string;
}

export const DreamSportsLogo: React.FC<DreamSportsLogoProps> = ({
  className = '',
  size = 'md',
  showTagline = false,
  customLogo,
  alt = 'DREAM SPORTS Official Logo',
}) => {
  const sizeMap = {
    xs: { width: 90, height: 55 },
    sm: { width: 135, height: 80 },
    md: { width: 195, height: 115 },
    lg: { width: 260, height: 155 },
    xl: { width: 340, height: 200 },
  };

  const { width, height } = sizeMap[size] || sizeMap.md;
  const imageSource = customLogo && customLogo.trim() !== '' ? customLogo : dreamSportsLogoBase64;

  return (
    <div className={`inline-flex flex-col items-center justify-center select-none ${className}`}>
      <img
        src={imageSource}
        alt={alt}
        style={{
          width: `${width}px`,
          height: `${height}px`,
          objectFit: 'contain',
        }}
        className="pointer-events-none drop-shadow-sm select-none transition-transform duration-200 hover:scale-[1.02]"
        referrerPolicy="no-referrer"
      />
      {showTagline && (
        <span className="mt-1 text-xs sm:text-sm font-black tracking-wider text-amber-300 uppercase bg-blue-950/80 px-3 py-1 rounded-full border border-amber-400/40 shadow-inner">
          DREAM IT..! BELIEVE IT..! ACHIEVE IT..!
        </span>
      )}
    </div>
  );
};
