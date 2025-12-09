import type { RecipeFilters } from '../hooks/useRecipeFilters';

interface RecipeFiltersProps {
  filters: RecipeFilters;
  onFiltersChange: (filters: RecipeFilters) => void;
  workbenchTypes: string[];
}

const ITEM_TYPES = ['base_material', 'crafted', 'hybrid'];
const RARITIES = ['Common', 'Uncommon', 'Rare', 'Epic', 'Legendary'];

export default function RecipeFilters({
  filters,
  onFiltersChange,
  workbenchTypes,
}: RecipeFiltersProps) {
  const handleSearchChange = (value: string) => {
    onFiltersChange({ ...filters, search: value });
  };

  const handleWorkbenchToggle = (workbench: string) => {
    const updated = filters.workbenchTypes.includes(workbench)
      ? filters.workbenchTypes.filter((w) => w !== workbench)
      : [...filters.workbenchTypes, workbench];
    onFiltersChange({ ...filters, workbenchTypes: updated });
  };

  const handleItemTypeToggle = (type: string) => {
    const updated = filters.outputItemTypes.includes(type)
      ? filters.outputItemTypes.filter((t) => t !== type)
      : [...filters.outputItemTypes, type];
    onFiltersChange({ ...filters, outputItemTypes: updated });
  };

  const handleRarityToggle = (rarity: string) => {
    const updated = filters.rarities.includes(rarity)
      ? filters.rarities.filter((r) => r !== rarity)
      : [...filters.rarities, rarity];
    onFiltersChange({ ...filters, rarities: updated });
  };

  const handleFavoritesToggle = () => {
    onFiltersChange({ ...filters, favoritesOnly: !filters.favoritesOnly });
  };

  const handleResetFilters = () => {
    onFiltersChange({
      search: '',
      workbenchTypes: [],
      outputItemTypes: [],
      rarities: [],
      ingredientItemId: undefined,
      favoritesOnly: false,
    });
  };

  return (
    <div className="card mb-6">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
        Filters
      </h3>

      {/* Search */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Search
        </label>
        <input
          type="text"
          placeholder="Search by output item or ingredient name..."
          value={filters.search}
          onChange={(e) => handleSearchChange(e.target.value)}
          className="input w-full"
        />
      </div>

      {/* Workbench Types */}
      {workbenchTypes.length > 0 && (
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Workbench Type
          </label>
          <div className="flex flex-wrap gap-2">
            {workbenchTypes.map((type) => (
              <button
                key={type}
                onClick={() => handleWorkbenchToggle(type)}
                className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                  filters.workbenchTypes.includes(type)
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Item Types */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Output Item Type
        </label>
        <div className="flex flex-wrap gap-2">
          {ITEM_TYPES.map((type) => (
            <button
              key={type}
              onClick={() => handleItemTypeToggle(type)}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                filters.outputItemTypes.includes(type)
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              {type.replace('_', ' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Rarities */}
      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          Rarity
        </label>
        <div className="flex flex-wrap gap-2">
          {RARITIES.map((rarity) => (
            <button
              key={rarity}
              onClick={() => handleRarityToggle(rarity)}
              className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                filters.rarities.includes(rarity)
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
              }`}
            >
              {rarity}
            </button>
          ))}
        </div>
      </div>

      {/* Favorites Filter */}
      <div className="mb-4">
        <button
          onClick={handleFavoritesToggle}
          className={`flex items-center gap-2 px-3 py-2 rounded text-sm font-medium transition-colors w-full ${
            filters.favoritesOnly
              ? 'bg-yellow-500 text-white hover:bg-yellow-600'
              : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
          }`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill={filters.favoritesOnly ? 'currentColor' : 'none'}
            stroke="currentColor"
            className="w-5 h-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
            />
          </svg>
          <span>Show favorites only</span>
        </button>
      </div>

      {/* Reset Button */}
      <button onClick={handleResetFilters} className="btn btn-secondary w-full">
        Reset All Filters
      </button>
    </div>
  );
}
