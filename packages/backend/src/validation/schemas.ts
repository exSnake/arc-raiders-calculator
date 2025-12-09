import { z } from 'zod';

// Item schemas
export const createItemSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().optional(),
  itemType: z.enum(['base_material', 'crafted', 'hybrid']),
  sellingPrice: z.number().min(0),
  isCraftable: z.boolean().optional(),
  isRecyclable: z.boolean().optional(),
  iconUrl: z.string().url().optional(),
});

export const updateItemSchema = createItemSchema.partial();

export const updateItemPriceSchema = z.object({
  sellingPrice: z.number().min(0),
});

// Recipe schemas
export const createRecipeSchema = z.object({
  outputItemId: z.string().uuid(),
  outputQuantity: z.number().int().min(1),
  workbenchType: z.string().optional(),
  craftingTime: z.number().int().min(0).optional(),
  ingredients: z
    .array(
      z.object({
        inputItemId: z.string().uuid(),
        quantityRequired: z.number().int().min(1),
      })
    )
    .min(1),
});

export const updateRecipeSchema = createRecipeSchema.partial();

// Recycle rule schemas
export const createRecycleRuleSchema = z.object({
  recyclableItemId: z.string().uuid(),
  outputs: z
    .array(
      z.object({
        outputItemId: z.string().uuid(),
        quantity: z.number().int().min(1),
      })
    )
    .min(1),
});

export const updateRecycleRuleSchema = z.object({
  outputs: z
    .array(
      z.object({
        outputItemId: z.string().uuid(),
        quantity: z.number().int().min(1),
      })
    )
    .min(1),
});

// Optimization schemas
export const optimizationRequestSchema = z.object({
  inventory: z.record(z.string().uuid(), z.number().int().min(0)),
  constraints: z
    .object({
      maxCraftingSteps: z.number().int().min(1).max(10).optional(),
      excludeItems: z.array(z.string().uuid()).optional(),
      prioritize: z.enum(['profit', 'speed', 'simplicity']).optional(),
    })
    .optional(),
});

// UUID param schema
export const uuidParamSchema = z.object({
  id: z.string().uuid(),
});
