import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

const FAVORITES_QUERY_KEY = 'favorites';
// Use first 8 characters of UUID (without dashes) for shorter URLs
// This should be unique for ~200 recipes (16^8 = 4.3 billion combinations)
const UUID_SHORT_LENGTH = 8;

/**
 * Encode UUID to short code (first 8 chars without dashes)
 */
function encodeId(uuid: string): string {
  // Remove dashes and take first 8 characters
  const cleanUuid = uuid.replace(/-/g, '');
  return cleanUuid.substring(0, UUID_SHORT_LENGTH);
}

/**
 * Decode short code back to full UUID using reverse mapping
 */
function decodeId(shortCode: string, shortToFull: Map<string, string>): string | null {
  return shortToFull.get(shortCode) || null;
}

/**
 * Hook to manage favorite recipes stored in URL query parameters
 * This allows sharing favorite lists via URL without backend
 * Uses shortened IDs (first 8 chars of UUID) to keep URLs short
 */
export function useFavoriteRecipes(recipeIds?: string[]) {
  const [searchParams, setSearchParams] = useSearchParams();

  // Create bidirectional mapping: fullUUID -> shortCode and shortCode -> fullUUID
  const idMapping = useMemo(() => {
    const fullToShort = new Map<string, string>();
    const shortToFull = new Map<string, string>();
    
    if (recipeIds) {
      recipeIds.forEach((id) => {
        const shortCode = encodeId(id);
        fullToShort.set(id, shortCode);
        // Only add to reverse mapping if no collision
        if (!shortToFull.has(shortCode)) {
          shortToFull.set(shortCode, id);
        } else {
          // Collision detected - use longer code (12 chars) for this ID
          const longCode = id.replace(/-/g, '').substring(0, 12);
          fullToShort.set(id, longCode);
          shortToFull.set(longCode, id);
        }
      });
    }
    
    return { fullToShort, shortToFull };
  }, [recipeIds]);

  // Parse favorites from URL query parameter
  const favoriteIds = useMemo(() => {
    const favoritesParam = searchParams.get(FAVORITES_QUERY_KEY);
    if (!favoritesParam) {
      return new Set<string>();
    }
    // Split by comma and decode short codes to full UUIDs
    const shortCodes = favoritesParam.split(',').filter((code) => code.trim() !== '');
    const fullIds = shortCodes
      .map((shortCode) => {
        // Try to decode, if mapping exists use it, otherwise assume it's already a full UUID (backward compatibility)
        const decoded = decodeId(shortCode, idMapping.shortToFull);
        return decoded || shortCode;
      })
      .filter((id) => id !== null) as string[];
    return new Set(fullIds);
  }, [searchParams, idMapping]);

  // Update URL with new favorites list
  const updateFavoritesInUrl = useCallback(
    (newFavorites: Set<string>) => {
      const newParams = new URLSearchParams(searchParams);
      
      if (newFavorites.size === 0) {
        // Remove the parameter if no favorites
        newParams.delete(FAVORITES_QUERY_KEY);
      } else {
        // Convert full UUIDs to short codes
        const shortCodes = Array.from(newFavorites)
          .map((id) => {
            const shortCode = idMapping.fullToShort.get(id);
            return shortCode || encodeId(id); // Fallback to encoding if not in mapping
          })
          .filter((code) => code !== undefined);
        
        const favoritesString = shortCodes.join(',');
        newParams.set(FAVORITES_QUERY_KEY, favoritesString);
      }

      // Update URL without page reload
      setSearchParams(newParams, { replace: true });
    },
    [searchParams, setSearchParams, idMapping]
  );

  const toggleFavorite = useCallback(
    (recipeId: string) => {
      const next = new Set(favoriteIds);
      if (next.has(recipeId)) {
        next.delete(recipeId);
      } else {
        next.add(recipeId);
      }
      updateFavoritesInUrl(next);
    },
    [favoriteIds, updateFavoritesInUrl]
  );

  const addFavorite = useCallback(
    (recipeId: string) => {
      const next = new Set(favoriteIds);
      next.add(recipeId);
      updateFavoritesInUrl(next);
    },
    [favoriteIds, updateFavoritesInUrl]
  );

  const removeFavorite = useCallback(
    (recipeId: string) => {
      const next = new Set(favoriteIds);
      next.delete(recipeId);
      updateFavoritesInUrl(next);
    },
    [favoriteIds, updateFavoritesInUrl]
  );

  const isFavorite = useCallback(
    (recipeId: string) => favoriteIds.has(recipeId),
    [favoriteIds]
  );

  return {
    favoriteIds,
    toggleFavorite,
    addFavorite,
    removeFavorite,
    isFavorite,
  };
}

