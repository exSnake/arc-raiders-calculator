import axios from 'axios';
import type {
  Item,
  CreateItemDto,
  UpdateItemDto,
  Recipe,
  CreateRecipeDto,
  UpdateRecipeDto,
  RecycleRule,
  CreateRecycleRuleDto,
  UpdateRecycleRuleDto,
  OptimizationRequest,
  OptimizationResult,
  ApiResponse,
} from '@arc-raiders/shared';

const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Items API
export const itemsApi = {
  getAll: async (): Promise<Item[]> => {
    const { data } = await api.get<ApiResponse<Item[]>>('/items');
    return data.data || [];
  },

  getById: async (id: string): Promise<Item> => {
    const { data } = await api.get<ApiResponse<Item>>(`/items/${id}`);
    return data.data!;
  },

  create: async (item: CreateItemDto): Promise<Item> => {
    const { data } = await api.post<ApiResponse<Item>>('/items', item);
    return data.data!;
  },

  update: async (id: string, item: UpdateItemDto): Promise<Item> => {
    const { data } = await api.put<ApiResponse<Item>>(`/items/${id}`, item);
    return data.data!;
  },

  updatePrice: async (id: string, price: number): Promise<Item> => {
    const { data } = await api.patch<ApiResponse<Item>>(`/items/${id}/price`, {
      sellingPrice: price,
    });
    return data.data!;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/items/${id}`);
  },
};

// Recipes API
export const recipesApi = {
  getAll: async (): Promise<Recipe[]> => {
    const { data } = await api.get<ApiResponse<Recipe[]>>('/recipes');
    return data.data || [];
  },

  getById: async (id: string): Promise<Recipe> => {
    const { data } = await api.get<ApiResponse<Recipe>>(`/recipes/${id}`);
    return data.data!;
  },

  create: async (recipe: CreateRecipeDto): Promise<Recipe> => {
    const { data } = await api.post<ApiResponse<Recipe>>('/recipes', recipe);
    return data.data!;
  },

  update: async (id: string, recipe: UpdateRecipeDto): Promise<Recipe> => {
    const { data } = await api.put<ApiResponse<Recipe>>(
      `/recipes/${id}`,
      recipe
    );
    return data.data!;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/recipes/${id}`);
  },
};

// Recycle Rules API
export const recycleApi = {
  getAll: async (): Promise<RecycleRule[]> => {
    const { data } = await api.get<ApiResponse<RecycleRule[]>>(
      '/recycle-rules'
    );
    return data.data || [];
  },

  getById: async (id: string): Promise<RecycleRule> => {
    const { data } = await api.get<ApiResponse<RecycleRule>>(
      `/recycle-rules/${id}`
    );
    return data.data!;
  },

  create: async (rule: CreateRecycleRuleDto): Promise<RecycleRule> => {
    const { data } = await api.post<ApiResponse<RecycleRule>>(
      '/recycle-rules',
      rule
    );
    return data.data!;
  },

  update: async (
    id: string,
    rule: UpdateRecycleRuleDto
  ): Promise<RecycleRule> => {
    const { data } = await api.put<ApiResponse<RecycleRule>>(
      `/recycle-rules/${id}`,
      rule
    );
    return data.data!;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/recycle-rules/${id}`);
  },
};

// Optimization API
export const optimizationApi = {
  calculate: async (
    request: OptimizationRequest
  ): Promise<OptimizationResult> => {
    const { data } = await api.post<ApiResponse<OptimizationResult>>(
      '/optimize/calculate',
      request
    );
    return data.data!;
  },
};
