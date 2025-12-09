import { FastifyInstance } from 'fastify';
import { OptimizationController } from '../controllers/optimizationController.js';

export default async function optimizationRoutes(server: FastifyInstance) {
  const controller = new OptimizationController(server.prisma);

  server.post('/calculate', controller.calculate.bind(controller));
}
