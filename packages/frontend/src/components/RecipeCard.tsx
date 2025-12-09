import type { Recipe, Item } from '@arc-raiders/shared';
import ItemIcon from './ItemIcon';
import { getRarityBadgeClass, normalizeRarity } from '../utils/rarity';
import { formatCraftingTime } from '../utils/format';

interface RecipeCardProps {
  recipe: Recipe;
  items: Item[];
  onEdit?: (recipe: Recipe) => void;
  onDelete?: (recipeId: string) => void;
  onToggleFavorite?: (recipeId: string) => void;
  isFavorite?: boolean;
  compact?: boolean;
}

export default function RecipeCard({
  recipe,
  items,
  onEdit,
  onDelete,
  onToggleFavorite,
  isFavorite = false,
  compact = false,
}: RecipeCardProps) {
  const outputItem = items.find((i) => i.id === recipe.outputItemId);

  return (
    <div className="card hover:shadow-lg transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <ItemIcon
            iconUrl={outputItem?.iconUrl}
            name={outputItem?.name || 'Unknown'}
            size={compact ? 'md' : 'lg'}
            rarity={outputItem?.rarity}
          />
          <div>
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              {outputItem?.name || 'Unknown'}
            </h3>
            <div className="flex items-center gap-2 mt-1">
              {outputItem?.rarity && (
                <span
                  className={`px-2 py-0.5 rounded text-xs font-semibold ${getRarityBadgeClass(
                    outputItem.rarity
                  )}`}
                >
                  {normalizeRarity(outputItem.rarity)}
                </span>
              )}
              <span className="text-sm text-gray-600 dark:text-gray-400">
                x{recipe.outputQuantity}
              </span>
              {recipe.workbenchType && (
                <span className="px-2 py-0.5 rounded text-xs bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300">
                  {recipe.workbenchType}
                </span>
              )}
              {recipe.craftingTime && (
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {formatCraftingTime(recipe.craftingTime)}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-2 items-center">
          {onToggleFavorite && (
            <button
              onClick={() => onToggleFavorite(recipe.id)}
              className="p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:ring-offset-1"
              title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
              <svg
                className={`w-6 h-6 transition-all ${
                  isFavorite
                    ? 'text-yellow-500 fill-yellow-500'
                    : 'text-gray-400 dark:text-gray-500 fill-gray-200 dark:fill-gray-700 hover:text-yellow-500 hover:fill-yellow-100 dark:hover:fill-yellow-900/30'
                }`}
                fill="currentColor"
                viewBox="0 0 20 20"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </button>
          )}
          {(onEdit || onDelete) && (
            <div className="flex gap-2">
              {onEdit && (
                <button
                  onClick={() => onEdit(recipe)}
                  className="text-blue-600 hover:text-blue-900 dark:text-blue-400 dark:hover:text-blue-300 text-sm"
                >
                  Edit
                </button>
              )}
              {onDelete && (
                <button
                  onClick={() => onDelete(recipe.id)}
                  className="text-red-600 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300 text-sm"
                >
                  Delete
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      {outputItem?.description && !compact && (
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          {outputItem.description}
        </p>
      )}

      {/* Ingredients */}
      <div>
        <p className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
          Ingredients
        </p>
        <div className="space-y-2">
          {recipe.ingredients?.map((ing) => {
            const ingredientItem = items.find((i) => i.id === ing.inputItemId);
            return (
              <div
                key={ing.id}
                className="flex items-center gap-3 p-2.5 bg-gray-50 dark:bg-gray-800/50 rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="flex-shrink-0">
                  <ItemIcon
                    iconUrl={ingredientItem?.iconUrl}
                    name={ingredientItem?.name || 'Unknown'}
                    size="sm"
                    rarity={ingredientItem?.rarity}
                    showTooltip={true}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 dark:text-white truncate">
                    {ingredientItem?.name || 'Unknown'}
                  </p>
                  {ingredientItem?.rarity && (
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                      {normalizeRarity(ingredientItem.rarity)}
                    </p>
                  )}
                </div>
                <div className="flex-shrink-0">
                  <span className="inline-flex items-center justify-center min-w-[2rem] h-7 px-2 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded-md text-sm font-semibold">
                    ×{ing.quantityRequired}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
