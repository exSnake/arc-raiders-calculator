import { FastifyInstance } from 'fastify';
import { ItemController } from '../controllers/itemController.js';

export default async function itemRoutes(server: FastifyInstance) {
  const controller = new ItemController(server.prisma);

  server.get('/', controller.getAll.bind(controller));
  server.get('/:id', controller.getById.bind(controller));
  server.post('/', controller.create.bind(controller));
  server.put('/:id', controller.update.bind(controller));
  server.patch('/:id/price', controller.updatePrice.bind(controller));
  server.delete('/:id', controller.delete.bind(controller));
}
