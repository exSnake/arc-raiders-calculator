import { FastifyRequest, FastifyReply } from 'fastify';
import { OptimizationService } from '../services/optimizationService.js';
import { optimizationRequestSchema } from '../validation/schemas.js';

export class OptimizationController {
  private optimizationService: OptimizationService;

  constructor(prisma: any) {
    this.optimizationService = new OptimizationService(prisma);
  }

  async calculate(request: FastifyRequest, reply: FastifyReply) {
    const data = optimizationRequestSchema.parse(request.body);
    const result = await this.optimizationService.optimize(data);
    return reply.send({ success: true, data: result });
  }
}
