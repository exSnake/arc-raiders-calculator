import { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { itemsApi, optimizationApi } from '../services/api';
import type { OptimizationResult, Item } from '@arc-raiders/shared';
import ItemSelectorModal from '../components/ItemSelectorModal';
import ItemIcon from '../components/ItemIcon';
import {
  loadFromLocalStorage,
  saveToLocalStorage,
  localStorageKeys,
} from '../utils/localStorage';

export default function Optimizer() {
  const [inventory, setInventory] = useState<Record<string, number>>(() =>
    loadFromLocalStorage(localStorageKeys.OPTIMIZER_INVENTORY, {})
  );
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [isItemSelectorOpen, setIsItemSelectorOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState<Item | null>(null);
  const [selectedQuantity, setSelectedQuantity] = useState(1);

  const { data: items = [] } = useQuery({
    queryKey: ['items'],
    queryFn: itemsApi.getAll,
  });

  // Salva inventory in localStorage ogni volta che cambia
  useEffect(() => {
    saveToLocalStorage(localStorageKeys.OPTIMIZER_INVENTORY, inventory);
  }, [inventory]);

  const optimizeMutation = useMutation({
    mutationFn: optimizationApi.calculate,
    onSuccess: (data) => {
      setResult(data);
    },
  });

  const handleAddItem = (itemId: string, quantity: number) => {
    setInventory((prev) => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + quantity,
    }));
  };

  const handleRemoveItem = (itemId: string) => {
    setInventory((prev) => {
      const newInventory = { ...prev };
      delete newInventory[itemId];
      return newInventory;
    });
  };

  const handleOptimize = () => {
    optimizeMutation.mutate({
      inventory,
      constraints: {
        maxCraftingSteps: 5,
      },
    });
  };

  const getItemById = (itemId: string) => {
    return items.find((i) => i.id === itemId);
  };

  const handleItemSelect = (item: Item) => {
    setSelectedItem(item);
  };

  const handleAddSelectedItem = () => {
    if (selectedItem) {
      handleAddItem(selectedItem.id, selectedQuantity);
      setSelectedItem(null);
      setSelectedQuantity(1);
    }
  };

  const currentValue = items.reduce((sum, item) => {
    const qty = inventory[item.id] || 0;
    return sum + qty * item.sellingPrice;
  }, 0);

  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-6">
        Inventory Optimizer
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Inventory Input */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Your Inventory
          </h2>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Add Item
            </label>

            {selectedItem && (
              <div className="mb-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                <div className="flex items-center gap-3">
                  <ItemIcon
                    iconUrl={selectedItem.iconUrl}
                    name={selectedItem.name}
                    size="sm"
                    rarity={selectedItem.rarity}
                    showTooltip={false}
                  />
                  <div className="flex-1">
                    <p className="font-medium text-gray-900 dark:text-white">
                      {selectedItem.name}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      ${selectedItem.sellingPrice.toFixed(2)}
                    </p>
                  </div>
                  <button
                    onClick={() => setSelectedItem(null)}
                    className="text-red-600 hover:text-red-700 text-sm"
                  >
                    Clear
                  </button>
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <button
                onClick={() => setIsItemSelectorOpen(true)}
                className="btn btn-secondary flex-1"
              >
                {selectedItem ? 'Change Item' : 'Select Item'}
              </button>
              <input
                type="number"
                value={selectedQuantity}
                onChange={(e) => setSelectedQuantity(parseInt(e.target.value) || 1)}
                placeholder="Qty"
                className="input w-24"
                min="1"
              />
              <button
                onClick={handleAddSelectedItem}
                disabled={!selectedItem}
                className="btn btn-primary"
              >
                Add
              </button>
            </div>
          </div>

          <div className="border-t dark:border-gray-700 pt-4">
            {Object.keys(inventory).length === 0 ? (
              <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                No items in inventory. Add items above.
              </p>
            ) : (
              <div className="space-y-2">
                {Object.entries(inventory).map(([itemId, quantity]) => {
                  const item = getItemById(itemId);
                  return (
                    <div
                      key={itemId}
                      className="flex items-center gap-3 bg-gray-50 dark:bg-gray-700 p-3 rounded"
                    >
                      <ItemIcon
                        iconUrl={item?.iconUrl}
                        name={item?.name || 'Unknown'}
                        size="sm"
                        rarity={item?.rarity}
                        showTooltip={false}
                      />
                      <div className="flex-1">
                        <span className="font-medium text-gray-900 dark:text-white">
                          {item?.name || 'Unknown'}
                        </span>
                        <span className="text-gray-600 dark:text-gray-400 ml-2">
                          x {quantity}
                        </span>
                      </div>
                      <button
                        onClick={() => handleRemoveItem(itemId)}
                        className="text-red-600 hover:text-red-700 text-sm"
                      >
                        Remove
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t dark:border-gray-700">
            <div className="flex justify-between items-center mb-4">
              <span className="font-semibold text-gray-900 dark:text-white">
                Current Value:
              </span>
              <span className="text-xl font-bold text-green-600 dark:text-green-400">
                ${currentValue.toFixed(2)}
              </span>
            </div>
            <button
              onClick={handleOptimize}
              disabled={
                Object.keys(inventory).length === 0 ||
                optimizeMutation.isPending
              }
              className="btn btn-primary w-full"
            >
              {optimizeMutation.isPending
                ? 'Calculating...'
                : 'Calculate Optimal Strategy'}
            </button>
          </div>
        </div>

        {/* Right: Results */}
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Optimization Results
          </h2>

          {!result ? (
            <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-8">
              Add items to your inventory and click "Calculate Optimal Strategy"
              to see results
            </p>
          ) : (
            <div>
              {/* Summary */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="text-center">
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Current
                  </p>
                  <p className="text-lg font-semibold text-gray-900 dark:text-white">
                    ${result.currentInventoryValue.toFixed(2)}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Optimized
                  </p>
                  <p className="text-lg font-semibold text-green-600 dark:text-green-400">
                    ${result.optimizedValue.toFixed(2)}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Profit
                  </p>
                  <p className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                    +${result.totalProfit.toFixed(2)}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="border-t dark:border-gray-700 pt-4">
                <h3 className="font-semibold text-gray-900 dark:text-white mb-3">
                  Recommended Actions:
                </h3>
                {result.actions.length === 0 ? (
                  <p className="text-sm text-gray-500 dark:text-gray-400">
                    Sell everything as-is (already optimal)
                  </p>
                ) : (
                  <div className="space-y-3">
                    {result.actions.map((action, index) => (
                      <div
                        key={index}
                        className="flex items-start gap-3 bg-gray-50 dark:bg-gray-700 p-3 rounded"
                      >
                        <div className="flex-shrink-0 w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center">
                          <span className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                            {action.order}
                          </span>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span
                              className={`px-2 py-0.5 rounded text-xs font-semibold ${
                                action.type === 'craft'
                                  ? 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200'
                                  : action.type === 'recycle'
                                  ? 'bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200'
                                  : 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200'
                              }`}
                            >
                              {action.type.toUpperCase()}
                            </span>
                            <span className="font-medium text-gray-900 dark:text-white">
                              {action.itemName}
                            </span>
                            {action.quantity > 0 && (
                              <span className="text-gray-600 dark:text-gray-400">
                                x {action.quantity}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-gray-600 dark:text-gray-400">
                            {action.reasoning}
                          </p>
                          <p className="text-xs text-green-600 dark:text-green-400 mt-1">
                            Profit: +${action.profit.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {result.computationTime && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-4 text-right">
                  Computed in {result.computationTime}ms
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Item Selector Modal */}
      <ItemSelectorModal
        isOpen={isItemSelectorOpen}
        onClose={() => setIsItemSelectorOpen(false)}
        items={items}
        onSelect={handleItemSelect}
      />
    </div>
  );
}
