import type {
  OptimizationResult,
  OptimizationConstraints,
  OptimizationAction,
} from '@arc-raiders/shared';
import { CraftingGraph } from './CraftingGraph.js';
import { ProfitCalculator } from './ProfitCalculator.js';

interface InventoryState {
  inventory: Map<string, number>;
  actions: OptimizationAction[];
  totalValue: number;
}

export class OptimizationEngine {
  private graph: CraftingGraph;
  private calculator: ProfitCalculator;
  private memo: Map<string, InventoryState> = new Map();
  private maxDepth: number = 5;
  private timeout: number = 5000; // 5 seconds
  private startTime: number = 0;

  constructor(graph: CraftingGraph) {
    this.graph = graph;
    this.calculator = new ProfitCalculator(graph);
  }

  optimize(
    inventory: Record<string, number>,
    constraints: OptimizationConstraints
  ): OptimizationResult {
    this.startTime = Date.now();
    this.maxDepth = constraints.maxCraftingSteps || 5;
    this.memo.clear();

    const inventoryMap = new Map(Object.entries(inventory));
    const currentValue = this.calculator.calculateInventoryValue(inventoryMap);

    // Run optimization
    const result = this.findOptimalStrategy(
      inventoryMap,
      [],
      0,
      constraints.excludeItems || []
    );

    const finalValue = this.calculator.calculateInventoryValue(
      result.inventory
    );

    // Convert final inventory back to Record
    const finalInventoryRecord: Record<string, number> = {};
    for (const [itemId, quantity] of result.inventory) {
      if (quantity > 0) {
        finalInventoryRecord[itemId] = quantity;
      }
    }

    return {
      totalProfit: finalValue - currentValue,
      currentInventoryValue: currentValue,
      optimizedValue: finalValue,
      actions: result.actions,
      finalInventory: finalInventoryRecord,
    };
  }

  private findOptimalStrategy(
    inventory: Map<string, number>,
    actions: OptimizationAction[],
    depth: number,
    excludeItems: string[]
  ): InventoryState {
    // Check timeout
    if (Date.now() - this.startTime > this.timeout) {
      return {
        inventory,
        actions,
        totalValue: this.calculator.calculateInventoryValue(inventory),
      };
    }

    // Check depth limit
    if (depth >= this.maxDepth) {
      return {
        inventory,
        actions,
        totalValue: this.calculator.calculateInventoryValue(inventory),
      };
    }

    // Check memoization
    const stateKey = this.getStateKey(inventory);
    if (this.memo.has(stateKey)) {
      return this.memo.get(stateKey)!;
    }

    // Base case: sell everything
    const sellAllValue = this.calculator.calculateInventoryValue(inventory);
    let bestState: InventoryState = {
      inventory: new Map(),
      actions: [
        ...actions,
        {
          type: 'sell',
          itemId: 'all',
          itemName: 'All Items',
          quantity: 0,
          profit: sellAllValue,
          reasoning: 'Sell all remaining items',
          order: actions.length + 1,
        },
      ],
      totalValue: sellAllValue,
    };

    // Try crafting each craftable item
    for (const recipe of this.graph.getAllCraftRecipes()) {
      const { outputItemId } = recipe;

      // Skip excluded items
      if (excludeItems.includes(outputItemId)) continue;

      // Check if we can craft
      if (!this.graph.canCraft(outputItemId, inventory)) continue;

      // Check if crafting is profitable
      const craftProfit = this.calculator.calculateCraftProfit(outputItemId);
      if (craftProfit <= 0) continue;

      // Create new inventory after crafting
      const newInventory = this.applyCraft(inventory, outputItemId);

      const node = this.graph.getNode(outputItemId);
      const newActions: OptimizationAction[] = [
        ...actions,
        {
          type: 'craft',
          itemId: outputItemId,
          itemName: node?.itemName || 'Unknown',
          quantity: recipe.outputQuantity,
          profit: craftProfit,
          reasoning: `Craft for ${craftProfit.toFixed(2)} profit`,
          order: actions.length + 1,
        },
      ];

      // Recursively find best strategy from new state
      const result = this.findOptimalStrategy(
        newInventory,
        newActions,
        depth + 1,
        excludeItems
      );

      if (result.totalValue > bestState.totalValue) {
        bestState = result;
      }
    }

    // Try recycling each recyclable item
    for (const rule of this.graph.getAllRecycleRules()) {
      const { inputItemId } = rule;

      // Skip excluded items
      if (excludeItems.includes(inputItemId)) continue;

      // Check if we can recycle
      if (!this.graph.canRecycle(inputItemId, inventory)) continue;

      // Check if recycling is profitable
      const recycleValue = this.calculator.calculateRecycleValue(inputItemId);
      if (recycleValue <= 0) continue;

      // Create new inventory after recycling
      const newInventory = this.applyRecycle(inventory, inputItemId);

      const node = this.graph.getNode(inputItemId);
      const newActions: OptimizationAction[] = [
        ...actions,
        {
          type: 'recycle',
          itemId: inputItemId,
          itemName: node?.itemName || 'Unknown',
          quantity: 1,
          profit: recycleValue,
          reasoning: `Recycle for ${recycleValue.toFixed(2)} extra value`,
          order: actions.length + 1,
        },
      ];

      // Recursively find best strategy from new state
      const result = this.findOptimalStrategy(
        newInventory,
        newActions,
        depth + 1,
        excludeItems
      );

      if (result.totalValue > bestState.totalValue) {
        bestState = result;
      }
    }

    // Memoize result
    this.memo.set(stateKey, bestState);

    return bestState;
  }

  private applyCraft(
    inventory: Map<string, number>,
    itemId: string
  ): Map<string, number> {
    const newInventory = new Map(inventory);
    const recipe = this.graph.getCraftRecipe(itemId);
    if (!recipe) return newInventory;

    // Consume inputs
    for (const [inputId, quantity] of recipe.inputs) {
      const current = newInventory.get(inputId) || 0;
      newInventory.set(inputId, current - quantity);
    }

    // Add output
    const currentOutput = newInventory.get(itemId) || 0;
    newInventory.set(itemId, currentOutput + recipe.outputQuantity);

    return newInventory;
  }

  private applyRecycle(
    inventory: Map<string, number>,
    itemId: string
  ): Map<string, number> {
    const newInventory = new Map(inventory);
    const rule = this.graph.getRecycleRule(itemId);
    if (!rule) return newInventory;

    // Consume input
    const current = newInventory.get(itemId) || 0;
    newInventory.set(itemId, current - 1);

    // Add outputs
    for (const [outputId, quantity] of rule.outputs) {
      const currentOutput = newInventory.get(outputId) || 0;
      newInventory.set(outputId, currentOutput + quantity);
    }

    return newInventory;
  }

  private getStateKey(inventory: Map<string, number>): string {
    // Create a deterministic key from inventory state
    const items = Array.from(inventory.entries())
      .filter(([, quantity]) => quantity > 0)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([id, qty]) => `${id}:${qty}`)
      .join('|');
    return items;
  }
}
