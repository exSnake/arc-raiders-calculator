import { FastifyInstance } from 'fastify';
import { RecipeController } from '../controllers/recipeController.js';

export default async function recipeRoutes(server: FastifyInstance) {
  const controller = new RecipeController(server.prisma);

  server.get('/', controller.getAll.bind(controller));
  server.get('/:id', controller.getById.bind(controller));
  server.post('/', controller.create.bind(controller));
  server.put('/:id', controller.update.bind(controller));
  server.delete('/:id', controller.delete.bind(controller));
}
