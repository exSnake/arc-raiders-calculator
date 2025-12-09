import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { RecipeFilters } from './useRecipeFilters';

const UUID_SHORT_LENGTH = 8;

/**
 * Encode UUID to short code (first 8 chars without dashes)
 */
function encodeId(uuid: string): string {
  const cleanUuid = uuid.replace(/-/g, '');
  return cleanUuid.substring(0, UUID_SHORT_LENGTH);
}

/**
 * Decode short code back to full UUID using reverse mapping
 */
function decodeId(shortCode: string, shortToFull: Map<string, string>): string | null {
  return shortToFull.get(shortCode) || null;
}

interface RecipeUrlState {
  filters: RecipeFilters;
  favorites: Set<string>;
  viewMode: 'normal' | 'compact';
}

/**
 * Centralized hook to manage all recipe page state in URL
 * Handles: filters, favorites, view mode
 * This allows sharing the complete page state via URL
 */
export function useRecipeUrlState(recipeIds?: string[]) {
  const [searchParams, setSearchParams] = useSearchParams();

  // Create bidirectional mapping for short codes
  const idMapping = useMemo(() => {
    const fullToShort = new Map<string, string>();
    const shortToFull = new Map<string, string>();
    
    if (recipeIds) {
      recipeIds.forEach((id) => {
        const shortCode = encodeId(id);
        fullToShort.set(id, shortCode);
        if (!shortToFull.has(shortCode)) {
          shortToFull.set(shortCode, id);
        } else {
          const longCode = id.replace(/-/g, '').substring(0, 12);
          fullToShort.set(id, longCode);
          shortToFull.set(longCode, id);
        }
      });
    }
    
    return { fullToShort, shortToFull };
  }, [recipeIds]);

  // Parse state from URL
  const urlState = useMemo((): RecipeUrlState => {
    // Parse favorites
    const favoritesParam = searchParams.get('fav');
    const favorites = new Set<string>();
    if (favoritesParam) {
      const shortCodes = favoritesParam.split(',').filter((code) => code.trim() !== '');
      shortCodes.forEach((shortCode) => {
        const fullId = decodeId(shortCode, idMapping.shortToFull) || shortCode;
        favorites.add(fullId);
      });
    }

    // Parse filters
    const filters: RecipeFilters = {
      search: searchParams.get('q') || '',
      workbenchTypes: searchParams.get('wb')?.split(',').filter(Boolean) || [],
      outputItemTypes: searchParams.get('type')?.split(',').filter(Boolean) || [],
      rarities: searchParams.get('rarity')?.split(',').filter(Boolean) || [],
      ingredientItemId: searchParams.get('ing') || undefined,
      favoritesOnly: searchParams.get('favOnly') === '1',
    };

    // Parse view mode
    const viewMode = searchParams.get('view') === 'compact' ? 'compact' : 'normal';

    return { filters, favorites, viewMode };
  }, [searchParams, idMapping]);

  // Update URL with new state
  const updateUrlState = useCallback(
    (updates: Partial<RecipeUrlState>) => {
      const newParams = new URLSearchParams(searchParams);

      // Update favorites
      if (updates.favorites !== undefined) {
        if (updates.favorites.size === 0) {
          newParams.delete('fav');
        } else {
          const shortCodes = Array.from(updates.favorites)
            .map((id) => idMapping.fullToShort.get(id) || encodeId(id))
            .filter(Boolean);
          newParams.set('fav', shortCodes.join(','));
        }
      }

      // Update filters
      if (updates.filters !== undefined) {
        const f = updates.filters;
        
        // Search
        if (f.search) {
          newParams.set('q', f.search);
        } else {
          newParams.delete('q');
        }

        // Workbench types
        if (f.workbenchTypes && f.workbenchTypes.length > 0) {
          newParams.set('wb', f.workbenchTypes.join(','));
        } else {
          newParams.delete('wb');
        }

        // Output item types
        if (f.outputItemTypes && f.outputItemTypes.length > 0) {
          newParams.set('type', f.outputItemTypes.join(','));
        } else {
          newParams.delete('type');
        }

        // Rarities
        if (f.rarities && f.rarities.length > 0) {
          newParams.set('rarity', f.rarities.join(','));
        } else {
          newParams.delete('rarity');
        }

        // Ingredient
        if (f.ingredientItemId) {
          newParams.set('ing', f.ingredientItemId);
        } else {
          newParams.delete('ing');
        }

        // Favorites only
        if (f.favoritesOnly) {
          newParams.set('favOnly', '1');
        } else {
          newParams.delete('favOnly');
        }
      }

      // Update view mode
      if (updates.viewMode !== undefined) {
        if (updates.viewMode === 'compact') {
          newParams.set('view', 'compact');
        } else {
          newParams.delete('view');
        }
      }

      setSearchParams(newParams, { replace: true });
    },
    [searchParams, setSearchParams, idMapping]
  );

  // Convenience methods
  const toggleFavorite = useCallback(
    (recipeId: string) => {
      const newFavorites = new Set(urlState.favorites);
      if (newFavorites.has(recipeId)) {
        newFavorites.delete(recipeId);
      } else {
        newFavorites.add(recipeId);
      }
      updateUrlState({ favorites: newFavorites });
    },
    [urlState.favorites, updateUrlState]
  );

  const setFilters = useCallback(
    (filters: RecipeFilters) => {
      updateUrlState({ filters });
    },
    [updateUrlState]
  );

  const setViewMode = useCallback(
    (viewMode: 'normal' | 'compact') => {
      updateUrlState({ viewMode });
    },
    [updateUrlState]
  );

  const isFavorite = useCallback(
    (recipeId: string) => urlState.favorites.has(recipeId),
    [urlState.favorites]
  );

  return {
    filters: urlState.filters,
    favorites: urlState.favorites,
    viewMode: urlState.viewMode,
    toggleFavorite,
    setFilters,
    setViewMode,
    isFavorite,
    updateUrlState,
  };
}

