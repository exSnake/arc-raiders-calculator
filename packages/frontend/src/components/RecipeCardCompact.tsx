import type { Recipe, Item } from '@arc-raiders/shared';
import ItemIcon from './ItemIcon';
import { getRarityBadgeClass, normalizeRarity } from '../utils/rarity';

interface RecipeCardCompactProps {
  recipe: Recipe;
  items: Item[];
  onToggleFavorite?: (recipeId: string) => void;
  isFavorite?: boolean;
}

export default function RecipeCardCompact({
  recipe,
  items,
  onToggleFavorite,
  isFavorite = false,
}: RecipeCardCompactProps) {
  const outputItem = items.find((i) => i.id === recipe.outputItemId);

  return (
    <div className="card p-3 hover:shadow-md transition-shadow">
      {/* Header Row */}
      <div className="flex items-center gap-2 mb-2">
        <ItemIcon
          iconUrl={outputItem?.iconUrl}
          name={outputItem?.name || 'Unknown'}
          size="sm"
          rarity={outputItem?.rarity}
        />
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-900 dark:text-white truncate">
            {outputItem?.name || 'Unknown'}
          </h3>
          <div className="flex items-center gap-1.5 mt-0.5">
            {outputItem?.rarity && (
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${getRarityBadgeClass(
                  outputItem.rarity
                )}`}
              >
                {normalizeRarity(outputItem.rarity)}
              </span>
            )}
            <span className="text-xs text-gray-600 dark:text-gray-400">
              x{recipe.outputQuantity}
            </span>
          </div>
        </div>
        {onToggleFavorite && (
          <button
            onClick={() => onToggleFavorite(recipe.id)}
            className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex-shrink-0"
            title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
          >
            <svg
              className={`w-4 h-4 transition-all ${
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
      </div>

      {/* Ingredients - Compact List */}
      <div>
        <span className="text-xs font-semibold text-gray-700 dark:text-gray-300 mb-2 block">
          Ingredients
        </span>
        <div className="space-y-1.5">
          {Array.from({ length: 4 }).map((_, index) => {
            const ing = recipe.ingredients?.[index];
            if (!ing) {
              // Empty slot to maintain consistent height
              return (
                <div
                  key={`empty-${index}`}
                  className="flex items-center gap-2 py-1.5 invisible"
                  aria-hidden="true"
                >
                  <div className="w-6 h-6 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] font-medium h-3" />
                  </div>
                  <div className="w-6 flex-shrink-0" />
                </div>
              );
            }
            const ingredientItem = items.find((i) => i.id === ing.inputItemId);
            return (
              <div
                key={ing.id}
                className="flex items-center gap-2 py-1.5 px-2 bg-gray-50 dark:bg-gray-800/50 rounded border border-gray-200 dark:border-gray-700"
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
                  <p className="text-[10px] font-medium text-gray-900 dark:text-white truncate">
                    {ingredientItem?.name || 'Unknown'}
                  </p>
                </div>
                <div className="flex-shrink-0">
                  <span className="inline-flex items-center justify-center min-w-[1.5rem] h-5 px-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-300 rounded text-[10px] font-semibold">
                    ×{ing.quantityRequired}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        {recipe.ingredients && recipe.ingredients.length > 4 && (
          <div className="mt-2 text-center">
            <span className="text-[10px] text-gray-500 dark:text-gray-400 font-medium">
              +{recipe.ingredients.length - 4} more ingredient{recipe.ingredients.length - 4 !== 1 ? 's' : ''}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

