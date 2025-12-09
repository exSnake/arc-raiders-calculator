import { useState } from 'react';
import { getRarityBorderClass } from '../utils/rarity';

interface ItemIconProps {
  iconUrl?: string | null;
  name: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showTooltip?: boolean;
  rarity?: string | null;
}

const sizeClasses = {
  sm: 'w-8 h-8',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
  xl: 'w-24 h-24',
};

export default function ItemIcon({
  iconUrl,
  name,
  size = 'md',
  className = '',
  showTooltip = true,
  rarity,
}: ItemIconProps) {
  const [imageError, setImageError] = useState(false);
  const borderClass = rarity ? getRarityBorderClass(rarity) : 'border-gray-600';

  const getImageUrl = () => {
    if (!iconUrl) return null;

    // Le immagini sono servite direttamente da Vite in /public/images/
    // Quindi /images/item.png è accessibile direttamente
    return iconUrl;
  };

  const imageUrl = getImageUrl();

  // Se non c'è immagine o c'è stato un errore, mostra placeholder
  if (!imageUrl || imageError) {
    return (
      <div
        className={`${sizeClasses[size]} ${className}
          bg-gradient-to-br from-gray-700 to-gray-800
          rounded-lg flex items-center justify-center
          border-2 ${borderClass} shadow-md
          ${showTooltip ? 'relative group' : ''}`}
        title={showTooltip ? name : undefined}
      >
        <span className="text-gray-400 font-bold text-xs">
          {name.substring(0, 2).toUpperCase()}
        </span>

        {showTooltip && (
          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2
            px-2 py-1 bg-gray-900 text-white text-xs rounded
            opacity-0 group-hover:opacity-100 transition-opacity duration-200
            whitespace-nowrap pointer-events-none z-10">
            {name}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`${sizeClasses[size]} ${className}
        rounded-lg overflow-hidden border-2 ${borderClass}
        shadow-md bg-gray-800
        ${showTooltip ? 'relative group' : ''}`}
      title={showTooltip ? name : undefined}
    >
      <img
        src={imageUrl}
        alt={name}
        className="w-full h-full object-cover"
        onError={() => setImageError(true)}
        loading="lazy"
      />

      {showTooltip && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2
          px-2 py-1 bg-gray-900 text-white text-xs rounded
          opacity-0 group-hover:opacity-100 transition-opacity duration-200
          whitespace-nowrap pointer-events-none z-10">
          {name}
        </div>
      )}
    </div>
  );
}
