import { useState, useEffect } from 'react';
import type { Recipe, Item, CreateRecipeDto, UpdateRecipeDto } from '@arc-raiders/shared';
import Modal from './Modal';
import ItemSelectorModal from './ItemSelectorModal';
import ItemIcon from './ItemIcon';

interface RecipeFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  recipe?: Recipe;
  items: Item[];
  onSubmit: (data: CreateRecipeDto | UpdateRecipeDto) => void;
}

interface Ingredient {
  itemId: string;
  quantity: number;
}

export default function RecipeFormModal({
  isOpen,
  onClose,
  recipe,
  items,
  onSubmit,
}: RecipeFormModalProps) {
  const [outputItem, setOutputItem] = useState<Item | null>(null);
  const [outputQuantity, setOutputQuantity] = useState(1);
  const [workbenchType, setWorkbenchType] = useState('');
  const [craftingTime, setCraftingTime] = useState<number | undefined>(undefined);
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [isOutputSelectorOpen, setIsOutputSelectorOpen] = useState(false);
  const [isIngredientSelectorOpen, setIsIngredientSelectorOpen] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  // Initialize form when recipe changes
  useEffect(() => {
    if (recipe) {
      const output = items.find((i) => i.id === recipe.outputItemId);
      setOutputItem(output || null);
      setOutputQuantity(recipe.outputQuantity);
      setWorkbenchType(recipe.workbenchType || '');
      setCraftingTime(recipe.craftingTime ?? undefined);
      setIngredients(
        recipe.ingredients?.map((ing) => ({
          itemId: ing.inputItemId,
          quantity: ing.quantityRequired,
        })) || []
      );
    } else {
      // Reset form for new recipe
      setOutputItem(null);
      setOutputQuantity(1);
      setWorkbenchType('');
      setCraftingTime(undefined);
      setIngredients([]);
    }
    setErrors([]);
  }, [recipe, items, isOpen]);

  const handleAddIngredient = (item: Item) => {
    // Check if item already exists in ingredients
    if (ingredients.some((ing) => ing.itemId === item.id)) {
      setErrors(['This ingredient is already in the list']);
      return;
    }

    // Check if item is the same as output
    if (outputItem && item.id === outputItem.id) {
      setErrors(['Cannot use output item as ingredient']);
      return;
    }

    setIngredients([...ingredients, { itemId: item.id, quantity: 1 }]);
    setErrors([]);
  };

  const handleRemoveIngredient = (index: number) => {
    setIngredients(ingredients.filter((_, i) => i !== index));
  };

  const handleUpdateIngredientQuantity = (index: number, quantity: number) => {
    const updated = [...ingredients];
    updated[index].quantity = quantity;
    setIngredients(updated);
  };

  const handleOutputSelect = (item: Item) => {
    // Check if item is already in ingredients
    if (ingredients.some((ing) => ing.itemId === item.id)) {
      setErrors(['Cannot use ingredient as output item']);
      return;
    }
    setOutputItem(item);
    setErrors([]);
  };

  const validate = (): boolean => {
    const newErrors: string[] = [];

    if (!outputItem) {
      newErrors.push('Output item is required');
    }

    if (outputQuantity <= 0) {
      newErrors.push('Output quantity must be greater than 0');
    }

    if (ingredients.length === 0) {
      newErrors.push('At least one ingredient is required');
    }

    if (ingredients.some((ing) => ing.quantity <= 0)) {
      newErrors.push('All ingredient quantities must be greater than 0');
    }

    setErrors(newErrors);
    return newErrors.length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    const data: CreateRecipeDto = {
      outputItemId: outputItem!.id,
      outputQuantity,
      workbenchType: workbenchType || undefined,
      craftingTime: craftingTime || undefined,
      ingredients: ingredients.map((ing) => ({
        inputItemId: ing.itemId,
        quantityRequired: ing.quantity,
      })),
    };

    onSubmit(data);
  };

  const getItemById = (itemId: string) => {
    return items.find((i) => i.id === itemId);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={recipe ? 'Edit Recipe' : 'New Recipe'}
      size="lg"
    >
      <div className="space-y-6">
        {/* Errors */}
        {errors.length > 0 && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
            <h4 className="text-sm font-semibold text-red-800 dark:text-red-300 mb-2">
              Please fix the following errors:
            </h4>
            <ul className="list-disc list-inside text-sm text-red-700 dark:text-red-400">
              {errors.map((error, i) => (
                <li key={i}>{error}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Output Section */}
        <div>
          <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-3">
            Output Item
          </h4>

          {outputItem ? (
            <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600 mb-3">
              <div className="flex items-center gap-3">
                <ItemIcon
                  iconUrl={outputItem.iconUrl}
                  name={outputItem.name}
                  size="md"
                  rarity={outputItem.rarity}
                  showTooltip={false}
                />
                <div className="flex-1">
                  <p className="font-medium text-gray-900 dark:text-white">
                    {outputItem.name}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    ${outputItem.sellingPrice.toFixed(2)}
                  </p>
                </div>
                <button
                  onClick={() => setOutputItem(null)}
                  className="text-red-600 hover:text-red-700 text-sm"
                >
                  Clear
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => setIsOutputSelectorOpen(true)}
              className="btn btn-secondary w-full mb-3"
            >
              Select Output Item
            </button>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Output Quantity
            </label>
            <input
              type="number"
              value={outputQuantity}
              onChange={(e) => setOutputQuantity(parseInt(e.target.value) || 1)}
              min="1"
              className="input w-full"
            />
          </div>
        </div>

        {/* Workbench Section */}
        <div>
          <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-3">
            Workbench (Optional)
          </h4>

          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Workbench Type
              </label>
              <input
                type="text"
                value={workbenchType}
                onChange={(e) => setWorkbenchType(e.target.value)}
                placeholder="e.g., Basic, Advanced, Industrial"
                className="input w-full"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Crafting Time (seconds)
              </label>
              <input
                type="number"
                value={craftingTime || ''}
                onChange={(e) =>
                  setCraftingTime(e.target.value ? parseInt(e.target.value) : undefined)
                }
                min="0"
                placeholder="Leave empty if not applicable"
                className="input w-full"
              />
            </div>
          </div>
        </div>

        {/* Ingredients Section */}
        <div>
          <h4 className="text-md font-semibold text-gray-900 dark:text-white mb-3">
            Ingredients
          </h4>

          {ingredients.length > 0 && (
            <div className="space-y-2 mb-3">
              {ingredients.map((ing, index) => {
                const item = getItemById(ing.itemId);
                return (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600"
                  >
                    <ItemIcon
                      iconUrl={item?.iconUrl}
                      name={item?.name || 'Unknown'}
                      size="sm"
                      rarity={item?.rarity}
                      showTooltip={false}
                    />
                    <div className="flex-1">
                      <p className="font-medium text-gray-900 dark:text-white">
                        {item?.name || 'Unknown'}
                      </p>
                    </div>
                    <input
                      type="number"
                      value={ing.quantity}
                      onChange={(e) =>
                        handleUpdateIngredientQuantity(
                          index,
                          parseInt(e.target.value) || 1
                        )
                      }
                      min="1"
                      className="input w-20"
                    />
                    <button
                      onClick={() => handleRemoveIngredient(index)}
                      className="text-red-600 hover:text-red-700 text-sm"
                    >
                      Remove
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <button
            onClick={() => setIsIngredientSelectorOpen(true)}
            className="btn btn-secondary w-full"
          >
            Add Ingredient
          </button>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-4 border-t dark:border-gray-700">
          <button onClick={handleSubmit} className="btn btn-primary flex-1">
            {recipe ? 'Update Recipe' : 'Create Recipe'}
          </button>
          <button onClick={onClose} className="btn btn-secondary">
            Cancel
          </button>
        </div>
      </div>

      {/* Output Selector Modal */}
      <ItemSelectorModal
        isOpen={isOutputSelectorOpen}
        onClose={() => setIsOutputSelectorOpen(false)}
        items={items}
        onSelect={handleOutputSelect}
      />

      {/* Ingredient Selector Modal */}
      <ItemSelectorModal
        isOpen={isIngredientSelectorOpen}
        onClose={() => setIsIngredientSelectorOpen(false)}
        items={items}
        onSelect={handleAddIngredient}
      />
    </Modal>
  );
}
