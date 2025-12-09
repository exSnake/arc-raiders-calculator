import { PrismaClient } from '@prisma/client';
import type {
  OptimizationRequest,
  OptimizationResult,
  Item,
  Recipe,
  RecycleRule,
} from '@arc-raiders/shared';
import { CraftingGraph } from '../algorithms/CraftingGraph.js';
import { OptimizationEngine } from '../algorithms/OptimizationEngine.js';

export class OptimizationService {
  constructor(private prisma: PrismaClient) {}

  async optimize(request: OptimizationRequest): Promise<OptimizationResult> {
    const startTime = Date.now();

    // Fetch all data needed for optimization
    const [items, recipes, recycleRules] = await Promise.all([
      this.prisma.item.findMany(),
      this.prisma.recipe.findMany({
        include: {
          outputItem: true,
          ingredients: {
            include: {
              inputItem: true,
            },
          },
        },
      }),
      this.prisma.recycleRule.findMany({
        include: {
          recyclableItem: true,
          outputs: {
            include: {
              outputItem: true,
            },
          },
        },
      }),
    ]);

    // Build crafting graph
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const graph = new CraftingGraph(items as any, recipes as any, recycleRules as any);

    // Run optimization algorithm
    const engine = new OptimizationEngine(graph);
    const result = engine.optimize(
      request.inventory,
      request.constraints || {}
    );

    const computationTime = Date.now() - startTime;

    return {
      ...result,
      computationTime,
    };
  }
}
