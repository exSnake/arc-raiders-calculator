import { FastifyRequest, FastifyReply } from 'fastify';
import { RecipeService } from '../services/recipeService.js';
import {
  createRecipeSchema,
  updateRecipeSchema,
  uuidParamSchema,
} from '../validation/schemas.js';

export class RecipeController {
  private recipeService: RecipeService;

  constructor(prisma: any) {
    this.recipeService = new RecipeService(prisma);
  }

  async getAll(request: FastifyRequest, reply: FastifyReply) {
    const recipes = await this.recipeService.getAll();
    return reply.send({ success: true, data: recipes });
  }

  async getById(request: FastifyRequest, reply: FastifyReply) {
    const { id } = uuidParamSchema.parse(request.params);
    const recipe = await this.recipeService.getById(id);

    if (!recipe) {
      return reply.status(404).send({
        success: false,
        error: 'Recipe not found',
      });
    }

    return reply.send({ success: true, data: recipe });
  }

  async create(request: FastifyRequest, reply: FastifyReply) {
    const data = createRecipeSchema.parse(request.body);
    const recipe = await this.recipeService.create(data);
    return reply.status(201).send({ success: true, data: recipe });
  }

  async update(request: FastifyRequest, reply: FastifyReply) {
    const { id } = uuidParamSchema.parse(request.params);
    const data = updateRecipeSchema.parse(request.body);
    const recipe = await this.recipeService.update(id, data);
    return reply.send({ success: true, data: recipe });
  }

  async delete(request: FastifyRequest, reply: FastifyReply) {
    const { id } = uuidParamSchema.parse(request.params);
    await this.recipeService.delete(id);
    return reply.status(204).send();
  }
}
