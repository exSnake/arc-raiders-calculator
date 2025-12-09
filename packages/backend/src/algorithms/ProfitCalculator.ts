import type { CraftingGraph, CraftEdge, RecycleEdge } from './CraftingGraph.js';

export class ProfitCalculator {
  constructor(private graph: CraftingGraph) {}

  /**
   * Calculate profit from crafting an item
   * Profit = (output value) - (input cost)
   */
  calculateCraftProfit(itemId: string): number {
    const recipe = this.graph.getCraftRecipe(itemId);
    if (!recipe) return 0;

    const outputNode = this.graph.getNode(itemId);
    if (!outputNode) return 0;

    const outputValue = outputNode.sellingPrice * recipe.outputQuantity;

    let inputCost = 0;
    for (const [inputId, quantity] of recipe.inputs) {
      const inputNode = this.graph.getNode(inputId);
      if (inputNode) {
        inputCost += inputNode.sellingPrice * quantity;
      }
    }

    return outputValue - inputCost;
  }

  /**
   * Calculate profit margin percentage for crafting
   */
  calculateCraftMargin(itemId: string): number {
    const recipe = this.graph.getCraftRecipe(itemId);
    if (!recipe) return 0;

    let inputCost = 0;
    for (const [inputId, quantity] of recipe.inputs) {
      const inputNode = this.graph.getNode(inputId);
      if (inputNode) {
        inputCost += inputNode.sellingPrice * quantity;
      }
    }

    if (inputCost === 0) return 0;

    const profit = this.calculateCraftProfit(itemId);
    return (profit / inputCost) * 100;
  }

  /**
   * Calculate value gained from recycling an item
   * Value = (sum of output values) - (input value)
   */
  calculateRecycleValue(itemId: string): number {
    const rule = this.graph.getRecycleRule(itemId);
    if (!rule) return 0;

    const inputNode = this.graph.getNode(itemId);
    if (!inputNode) return 0;

    let outputValue = 0;
    for (const [outputId, quantity] of rule.outputs) {
      const outputNode = this.graph.getNode(outputId);
      if (outputNode) {
        outputValue += outputNode.sellingPrice * quantity;
      }
    }

    return outputValue - inputNode.sellingPrice;
  }

  /**
   * Calculate total selling value of an inventory
   */
  calculateInventoryValue(inventory: Map<string, number>): number {
    let total = 0;
    for (const [itemId, quantity] of inventory) {
      const node = this.graph.getNode(itemId);
      if (node) {
        total += node.sellingPrice * quantity;
      }
    }
    return total;
  }

  /**
   * Check if recycling is more profitable than selling directly
   */
  isRecycleMoreProfitable(itemId: string): boolean {
    return this.calculateRecycleValue(itemId) > 0;
  }

  /**
   * Check if crafting is more profitable than selling ingredients
   */
  isCraftMoreProfitable(itemId: string): boolean {
    return this.calculateCraftProfit(itemId) > 0;
  }
}
