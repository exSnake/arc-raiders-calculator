import { useState, useMemo } from 'react';
import type { Item } from '@arc-raiders/shared';
import ItemIcon from './ItemIcon';
import { getRarityTextClass, normalizeRarity } from '../utils/rarity';
import { truncateText } from '../utils/format';

interface ItemSelectorProps {
  items: Item[];
  onSelect: (item: Item) => void;
  selectedItemId?: string;
}

export default function ItemSelector({
  items,
  onSelect,
  selectedItemId,
}: ItemSelectorProps) {
  const [search, setSearch] = useState('');

  // Filtra items in real-time
  const filteredItems = useMemo(() => {
    if (!search) return items;

    const searchLower = search.toLowerCase();
    return items.filter((item) => {
      const nameMatch = item.name.toLowerCase().includes(searchLower);
      const descMatch = item.description?.toLowerCase().includes(searchLower);
      const tagsMatch = item.tags?.some((tag) =>
        tag.toLowerCase().includes(searchLower)
      );
      return nameMatch || descMatch || tagsMatch;
    });
  }, [items, search]);

  return (
    <div className="space-y-4">
      {/* Search input */}
      <div>
        <input
          type="text"
          placeholder="Search items by name, description, or tags..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input w-full"
          autoFocus
        />
      </div>

      {/* Results count */}
      <div className="text-sm text-gray-600 dark:text-gray-400">
        {filteredItems.length} item{filteredItems.length !== 1 ? 's' : ''} found
      </div>

      {/* Table */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          No items found matching "{search}"
        </div>
      ) : (
        <div className="overflow-x-auto max-h-[60vh] overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
            <thead className="bg-gray-50 dark:bg-gray-900 sticky top-0">
              <tr>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Icon
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Name
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Description
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Rarity
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Value
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Weight
                </th>
                <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Type
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
              {filteredItems.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => onSelect(item)}
                  className={`cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors
                    ${selectedItemId === item.id ? 'bg-blue-50 dark:bg-blue-900/20' : ''}`}
                >
                  <td className="px-3 py-3 whitespace-nowrap">
                    <ItemIcon
                      iconUrl={item.iconUrl}
                      name={item.name}
                      size="sm"
                      showTooltip={false}
                      rarity={item.rarity}
                    />
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className={`font-medium ${getRarityTextClass(item.rarity)}`}>
                      {item.name}
                    </span>
                  </td>
                  <td className="px-3 py-3 text-sm text-gray-600 dark:text-gray-400">
                    {item.description ? truncateText(item.description, 50) : '—'}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <span className={`text-sm font-medium ${getRarityTextClass(item.rarity)}`}>
                      {item.rarity ? normalizeRarity(item.rarity) : 'Common'}
                    </span>
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900 dark:text-white">
                    ${item.sellingPrice.toFixed(2)}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                    {item.weight ? `${item.weight} kg` : '—'}
                  </td>
                  <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-600 dark:text-gray-400">
                    {item.itemType.replace('_', ' ')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
