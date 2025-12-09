import { FastifyInstance } from 'fastify';
import { RecycleController } from '../controllers/recycleController.js';

export default async function recycleRoutes(server: FastifyInstance) {
  const controller = new RecycleController(server.prisma);

  server.get('/', controller.getAll.bind(controller));
  server.get('/:id', controller.getById.bind(controller));
  server.post('/', controller.create.bind(controller));
  server.put('/:id', controller.update.bind(controller));
  server.delete('/:id', controller.delete.bind(controller));
}
