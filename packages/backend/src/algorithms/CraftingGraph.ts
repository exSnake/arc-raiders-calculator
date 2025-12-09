import type { Item } from '@prisma/client';
import type { Recipe, RecycleRule } from '@arc-raiders/shared';

export interface GraphNode {
  itemId: string;
  itemName: string;
  sellingPrice: number;
}

export interface CraftEdge {
  type: 'craft';
  outputItemId: string;
  inputs: Map<string, number>; // itemId -> quantity required
  outputQuantity: number;
}

export interface RecycleEdge {
  type: 'recycle';
  inputItemId: string;
  outputs: Map<string, number>; // itemId -> quantity output
}

export class CraftingGraph {
  private nodes: Map<string, GraphNode> = new Map();
  private craftEdges: Map<string, CraftEdge> = new Map(); // key: outputItemId
  private recycleEdges: Map<string, RecycleEdge> = new Map(); // key: inputItemId

  constructor(
    items: Item[],
    recipes: Recipe[],
    recycleRules: RecycleRule[]
  ) {
    this.buildGraph(items, recipes, recycleRules);
  }

  private buildGraph(
    items: Item[],
    recipes: any[],
    recycleRules: any[]
  ): void {
    // Add all items as nodes
    for (const item of items) {
      this.nodes.set(item.id, {
        itemId: item.id,
        itemName: item.name,
        sellingPrice: item.sellingPrice,
      });
    }

    // Add craft edges
    for (const recipe of recipes) {
      const inputs = new Map<string, number>();
      for (const ingredient of recipe.ingredients || []) {
        inputs.set(ingredient.inputItemId, ingredient.quantityRequired);
      }

      this.craftEdges.set(recipe.outputItemId, {
        type: 'craft',
        outputItemId: recipe.outputItemId,
        inputs,
        outputQuantity: recipe.outputQuantity,
      });
    }

    // Add recycle edges
    for (const rule of recycleRules) {
      const outputs = new Map<string, number>();
      for (const output of rule.outputs || []) {
        outputs.set(output.outputItemId, output.quantity);
      }

      this.recycleEdges.set(rule.recyclableItemId, {
        type: 'recycle',
        inputItemId: rule.recyclableItemId,
        outputs,
      });
    }
  }

  getNode(itemId: string): GraphNode | undefined {
    return this.nodes.get(itemId);
  }

  getCraftRecipe(itemId: string): CraftEdge | undefined {
    return this.craftEdges.get(itemId);
  }

  getRecycleRule(itemId: string): RecycleEdge | undefined {
    return this.recycleEdges.get(itemId);
  }

  getAllNodes(): GraphNode[] {
    return Array.from(this.nodes.values());
  }

  getAllCraftRecipes(): CraftEdge[] {
    return Array.from(this.craftEdges.values());
  }

  getAllRecycleRules(): RecycleEdge[] {
    return Array.from(this.recycleEdges.values());
  }

  canCraft(itemId: string, inventory: Map<string, number>): boolean {
    const recipe = this.craftEdges.get(itemId);
    if (!recipe) return false;

    for (const [inputId, required] of recipe.inputs) {
      const available = inventory.get(inputId) || 0;
      if (available < required) return false;
    }

    return true;
  }

  canRecycle(itemId: string, inventory: Map<string, number>): boolean {
    const rule = this.recycleEdges.get(itemId);
    if (!rule) return false;

    const available = inventory.get(itemId) || 0;
    return available > 0;
  }
}
