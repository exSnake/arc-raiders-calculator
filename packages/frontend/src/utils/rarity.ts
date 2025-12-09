export type RarityColor = 'gray' | 'green' | 'blue' | 'purple' | 'yellow';

// Normalize rarity string to capitalized format
export function normalizeRarity(rarity?: string | null): string {
  if (!rarity) return '';
  // Convert to capitalized (e.g., 'common' -> 'Common', 'COMMON' -> 'Common')
  return rarity.charAt(0).toUpperCase() + rarity.slice(1).toLowerCase();
}

export const rarityColorMap: Record<string, RarityColor> = {
  Common: 'gray',
  Uncommon: 'green',
  Rare: 'blue',
  Epic: 'purple',
  Legendary: 'yellow',
};

export function getRarityColor(rarity?: string | null): RarityColor {
  if (!rarity) return 'gray';
  const normalized = normalizeRarity(rarity);
  return rarityColorMap[normalized] || 'gray';
}

// Tailwind classes per testo
export function getRarityTextClass(rarity?: string | null): string {
  const color = getRarityColor(rarity);
  const classes: Record<RarityColor, string> = {
    gray: 'text-gray-700 dark:text-gray-300',
    green: 'text-green-700 dark:text-green-400',
    blue: 'text-blue-700 dark:text-blue-400',
    purple: 'text-purple-700 dark:text-purple-400',
    yellow: 'text-yellow-700 dark:text-yellow-400',
  };
  return classes[color];
}

// Tailwind classes per bordo
export function getRarityBorderClass(rarity?: string | null): string {
  const color = getRarityColor(rarity);
  const classes: Record<RarityColor, string> = {
    gray: 'border-gray-500 dark:border-gray-500',
    green: 'border-green-500 dark:border-green-500',
    blue: 'border-blue-500 dark:border-blue-500',
    purple: 'border-purple-500 dark:border-purple-500',
    yellow: 'border-yellow-500 dark:border-yellow-500',
  };
  return classes[color];
}

// Tailwind classes per badge background
export function getRarityBadgeClass(rarity?: string | null): string {
  const color = getRarityColor(rarity);
  const classes: Record<RarityColor, string> = {
    gray: 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200 border border-gray-300 dark:border-gray-600',
    green: 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-300 border border-green-400 dark:border-green-600',
    blue: 'bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 border border-blue-400 dark:border-blue-600',
    purple: 'bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-300 border border-purple-400 dark:border-purple-600',
    yellow: 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-300 border border-yellow-400 dark:border-yellow-600',
  };
  return classes[color];
}
