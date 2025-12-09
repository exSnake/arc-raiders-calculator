import { useMemo } from 'react';
import type { Recipe, Item } from '@arc-raiders/shared';
import { normalizeRarity } from '../utils/rarity';

export interface RecipeFilters {
  search: string;
  workbenchTypes: string[];
  outputItemTypes: string[];
  rarities: string[];
  ingredientItemId?: string;
  favoritesOnly?: boolean;
}

export function useRecipeFilters(
  recipes: Recipe[],
  items: Item[],
  favoriteIds?: Set<string>,
  filters?: RecipeFilters
) {
  const filteredRecipes = useMemo(() => {
    if (!filters) return recipes;
    
    return recipes.filter((recipe) => {
      const outputItem = items.find((i) => i.id === recipe.outputItemId);

      // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const outputMatch = outputItem?.name.toLowerCase().includes(searchLower);
        const ingredientMatch = recipe.ingredients?.some((ing) =>
          ing.inputItem?.name.toLowerCase().includes(searchLower)
        );
        if (!outputMatch && !ingredientMatch) return false;
      }

      // Workbench type filter
      if (filters.workbenchTypes.length > 0) {
        if (
          !recipe.workbenchType ||
          !filters.workbenchTypes.includes(recipe.workbenchType)
        ) {
          return false;
        }
      }

      // Output item type filter
      if (filters.outputItemTypes.length > 0) {
        if (
          !outputItem ||
          !filters.outputItemTypes.includes(outputItem.itemType)
        ) {
          return false;
        }
      }

      // Rarity filter
      if (filters.rarities.length > 0) {
        const normalizedRarity = normalizeRarity(outputItem?.rarity);
        if (!normalizedRarity || !filters.rarities.includes(normalizedRarity)) {
          return false;
        }
      }

      // Ingredient filter
      if (filters.ingredientItemId) {
        const hasIngredient = recipe.ingredients?.some(
          (ing) => ing.inputItemId === filters.ingredientItemId
        );
        if (!hasIngredient) return false;
      }

      // Favorites filter
      if (filters.favoritesOnly && favoriteIds) {
        if (!favoriteIds.has(recipe.id)) return false;
      }

      return true;
    });
  }, [recipes, items, filters, favoriteIds]);

  return { filteredRecipes };
}
