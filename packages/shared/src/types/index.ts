// Item types
export type ItemType = 'base_material' | 'crafted' | 'hybrid';

export interface Item {
  id: string;
  name: string;
  description?: string | null;
  itemType: ItemType;
  sellingPrice: number;
  isCraftable: boolean;
  isRecyclable: boolean;
  iconUrl?: string | null;
  weight?: number | null;
  stackSize?: number | null;
  rarity?: string | null;
  tags?: string[] | null;
  properties?: Record<string, string> | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateItemDto {
  name: string;
  description?: string;
  itemType: ItemType;
  sellingPrice: number;
  isCraftable?: boolean;
  isRecyclable?: boolean;
  iconUrl?: string;
  weight?: number;
  stackSize?: number;
  rarity?: string;
  tags?: string[];
  properties?: Record<string, string>;
}

export interface UpdateItemDto {
  name?: string;
  description?: string | null;
  itemType?: ItemType;
  sellingPrice?: number;
  isCraftable?: boolean;
  isRecyclable?: boolean;
  iconUrl?: string | null;
  weight?: number | null;
  stackSize?: number | null;
  rarity?: string | null;
  tags?: string[] | null;
  properties?: Record<string, string> | null;
}

// Recipe types
export interface RecipeIngredient {
  id: string;
  recipeId: string;
  inputItemId: string;
  quantityRequired: number;
  inputItem?: Item;
}

export interface Recipe {
  id: string;
  outputItemId: string;
  outputQuantity: number;
  workbenchType?: string | null;
  craftingTime?: number | null;
  createdAt: Date;
  updatedAt: Date;
  outputItem?: Item;
  ingredients?: RecipeIngredient[];
}

export interface CreateRecipeDto {
  outputItemId: string;
  outputQuantity: number;
  workbenchType?: string;
  craftingTime?: number;
  ingredients: {
    inputItemId: string;
    quantityRequired: number;
  }[];
}

export interface UpdateRecipeDto {
  outputItemId?: string;
  outputQuantity?: number;
  workbenchType?: string;
  craftingTime?: number;
  ingredients?: {
    inputItemId: string;
    quantityRequired: number;
  }[];
}

// Recycle types
export interface RecycleOutput {
  id: string;
  recycleRuleId: string;
  outputItemId: string;
  quantity: number;
  outputItem?: Item;
}

export interface RecycleRule {
  id: string;
  recyclableItemId: string;
  createdAt: Date;
  updatedAt: Date;
  recyclableItem?: Item;
  outputs?: RecycleOutput[];
}

export interface CreateRecycleRuleDto {
  recyclableItemId: string;
  outputs: {
    outputItemId: string;
    quantity: number;
  }[];
}

export interface UpdateRecycleRuleDto {
  outputs?: {
    outputItemId: string;
    quantity: number;
  }[];
}

// Optimization types
export type ActionType = 'craft' | 'recycle' | 'sell';

export interface OptimizationAction {
  type: ActionType;
  itemId: string;
  itemName: string;
  quantity: number;
  profit: number;
  reasoning: string;
  order: number;
}

export interface OptimizationConstraints {
  maxCraftingSteps?: number;
  excludeItems?: string[];
  prioritize?: 'profit' | 'speed' | 'simplicity';
}

export interface OptimizationRequest {
  inventory: Record<string, number>; // itemId -> quantity
  constraints?: OptimizationConstraints;
}

export interface OptimizationResult {
  totalProfit: number;
  currentInventoryValue: number;
  optimizedValue: number;
  actions: OptimizationAction[];
  finalInventory: Record<string, number>;
  alternativeStrategies?: OptimizationResult[];
  computationTime?: number;
}

// Inventory types
export type Inventory = Map<string, number>; // itemId -> quantity

// Graph types
export interface GraphNode {
  itemId: string;
  itemName: string;
  sellingPrice: number;
}

export interface GraphEdge {
  type: 'craft' | 'recycle' | 'sell';
  from: string[]; // itemIds (can be multiple for crafting)
  to: string; // itemId or 'cash' for sell
  cost: number;
  value: number;
}

// API Response types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
