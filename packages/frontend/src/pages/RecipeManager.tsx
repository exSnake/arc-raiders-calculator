import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useLocation } from 'react-router-dom';
import { recipesApi, itemsApi } from '../services/api';
import RecipeCard from '../components/RecipeCard';
import RecipeCardCompact from '../components/RecipeCardCompact';
import RecipeFilters from '../components/RecipeFilters';
import ItemSelectorModal from '../components/ItemSelectorModal';
import RecipeFormModal from '../components/RecipeFormModal';
import { useRecipeFilters } from '../hooks/useRecipeFilters';
import { useRecipeUrlState } from '../hooks/useRecipeUrlState';
import type { Item, Recipe, CreateRecipeDto, UpdateRecipeDto } from '@arc-raiders/shared';

export default function RecipeManager() {
  const queryClient = useQueryClient();
  const [isIngredientSelectorOpen, setIsIngredientSelectorOpen] =
    useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);

  const { data: recipes = [], isLoading: recipesLoading } = useQuery({
    queryKey: ['recipes'],
    queryFn: recipesApi.getAll,
  });

  const { data: items = [] } = useQuery({
    queryKey: ['items'],
    queryFn: itemsApi.getAll,
  });

  // Extract recipe IDs for encoding mapping
  const recipeIds = useMemo(() => recipes.map((r) => r.id), [recipes]);

  // Centralized URL state management (filters, favorites, view mode)
  const {
    filters,
    favorites: favoriteIds,
    viewMode,
    setFilters,
    toggleFavorite,
    setViewMode,
    isFavorite,
  } = useRecipeUrlState(recipeIds);
  
  const location = useLocation();

  // Apply filters to recipes
  const { filteredRecipes } = useRecipeFilters(
    recipes,
    items,
    favoriteIds,
    filters
  );

  // Copy shareable URL to clipboard
  const handleCopyShareableUrl = async () => {
    const currentUrl = window.location.origin + location.pathname + location.search;
    try {
      await navigator.clipboard.writeText(currentUrl);
      // Show temporary success message
      const button = document.getElementById('copy-shareable-url');
      if (button) {
        const originalText = button.textContent;
        button.textContent = 'Copied!';
        button.classList.add('bg-green-600', 'hover:bg-green-700');
        setTimeout(() => {
          button.textContent = originalText;
          button.classList.remove('bg-green-600', 'hover:bg-green-700');
        }, 2000);
      }
    } catch (error) {
      console.error('Failed to copy URL:', error);
      alert('Failed to copy URL. Please copy it manually from the address bar.');
    }
  };

  // Extract unique workbench types from recipes
  const workbenchTypes = useMemo(() => {
    const types = recipes
      .map((r) => r.workbenchType)
      .filter((t): t is string => !!t);
    return Array.from(new Set(types));
  }, [recipes]);

  // Mutations
  const createMutation = useMutation({
    mutationFn: recipesApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] });
      setIsFormOpen(false);
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UpdateRecipeDto }) =>
      recipesApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] });
      setEditingRecipe(null);
      setIsFormOpen(false);
    },
  });

  const deleteMutation = useMutation({
    mutationFn: recipesApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] });
    },
  });

  // Handlers
  const handleEdit = (recipe: Recipe) => {
    setEditingRecipe(recipe);
    setIsFormOpen(true);
  };

  const handleDelete = (recipeId: string) => {
    if (
      window.confirm(
        'Are you sure you want to delete this recipe? This action cannot be undone.'
      )
    ) {
      deleteMutation.mutate(recipeId);
    }
  };

  const handleSubmit = (data: CreateRecipeDto | UpdateRecipeDto) => {
    if (editingRecipe) {
      updateMutation.mutate({ id: editingRecipe.id, data });
    } else {
      createMutation.mutate(data as CreateRecipeDto);
    }
  };

  if (recipesLoading) return <div className="p-4">Loading...</div>;

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="sm:flex sm:items-center">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white">
            Recipes
          </h1>
          <p className="mt-2 text-sm text-gray-700 dark:text-gray-400">
            Manage crafting recipes
          </p>
        </div>
        <div className="mt-4 sm:mt-0 sm:ml-16 sm:flex-none flex items-center gap-4">
          {/* View Mode Toggle */}
          <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
            <button
              onClick={() => setViewMode('normal')}
              className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                viewMode === 'normal'
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
              title="Normal view"
            >
              <div className="flex items-center gap-1.5">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                  />
                </svg>
                <span className="hidden sm:inline">Normal</span>
              </div>
            </button>
            <button
              onClick={() => setViewMode('compact')}
              className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                viewMode === 'compact'
                  ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
              }`}
              title="Compact view"
            >
              <div className="flex items-center gap-1.5">
                <svg
                  className="w-4 h-4"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 6h16M4 10h16M4 14h16M4 18h16"
                  />
                </svg>
                <span className="hidden sm:inline">Compact</span>
              </div>
            </button>
          </div>
          {favoriteIds.size > 0 && (
            <button
              id="copy-shareable-url"
              onClick={handleCopyShareableUrl}
              className="btn btn-secondary flex items-center gap-2"
              title="Copy shareable URL with favorites"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                />
              </svg>
              <span className="hidden sm:inline">Share</span>
            </button>
          )}
          <button
            onClick={() => {
              setEditingRecipe(null);
              setIsFormOpen(true);
            }}
            className="btn btn-primary"
          >
            Add Recipe
          </button>
        </div>
      </div>

      {/* Filters */}
      <RecipeFilters
        filters={filters}
        onFiltersChange={setFilters}
        workbenchTypes={workbenchTypes}
      />

      {/* Recipes Grid */}
      <div className="mt-6">
        {filteredRecipes.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400 text-lg">
              No recipes found matching your filters
            </p>
            <p className="text-gray-400 dark:text-gray-500 text-sm mt-2">
              Try adjusting your filters or search criteria
            </p>
          </div>
        ) : (
          <div
            className={`grid gap-4 ${
              viewMode === 'compact'
                ? 'sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                : 'sm:grid-cols-1 lg:grid-cols-2'
            }`}
          >
            {filteredRecipes.map((recipe) =>
              viewMode === 'compact' ? (
                <RecipeCardCompact
                  key={recipe.id}
                  recipe={recipe}
                  items={items}
                  onToggleFavorite={toggleFavorite}
                  isFavorite={isFavorite(recipe.id)}
                />
              ) : (
                <RecipeCard
                  key={recipe.id}
                  recipe={recipe}
                  items={items}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                  onToggleFavorite={toggleFavorite}
                  isFavorite={isFavorite(recipe.id)}
                />
              )
            )}
          </div>
        )}
      </div>

      {/* Recipe Form Modal */}
      <RecipeFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingRecipe(null);
        }}
        recipe={editingRecipe || undefined}
        items={items}
        onSubmit={handleSubmit}
      />

      {/* Ingredient Selector Modal for Filters */}
      <ItemSelectorModal
        isOpen={isIngredientSelectorOpen}
        onClose={() => setIsIngredientSelectorOpen(false)}
        items={items}
        onSelect={(item: Item) => {
          setFilters({
            ...filters,
            ingredientItemId: item.id,
          });
        }}
      />
    </div>
  );
}
