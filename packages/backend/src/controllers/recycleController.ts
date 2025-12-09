import { FastifyRequest, FastifyReply } from 'fastify';
import { RecycleService } from '../services/recycleService.js';
import {
  createRecycleRuleSchema,
  updateRecycleRuleSchema,
  uuidParamSchema,
} from '../validation/schemas.js';

export class RecycleController {
  private recycleService: RecycleService;

  constructor(prisma: any) {
    this.recycleService = new RecycleService(prisma);
  }

  async getAll(request: FastifyRequest, reply: FastifyReply) {
    const rules = await this.recycleService.getAll();
    return reply.send({ success: true, data: rules });
  }

  async getById(request: FastifyRequest, reply: FastifyReply) {
    const { id } = uuidParamSchema.parse(request.params);
    const rule = await this.recycleService.getById(id);

    if (!rule) {
      return reply.status(404).send({
        success: false,
        error: 'Recycle rule not found',
      });
    }

    return reply.send({ success: true, data: rule });
  }

  async create(request: FastifyRequest, reply: FastifyReply) {
    const data = createRecycleRuleSchema.parse(request.body);
    const rule = await this.recycleService.create(data);
    return reply.status(201).send({ success: true, data: rule });
  }

  async update(request: FastifyRequest, reply: FastifyReply) {
    const { id } = uuidParamSchema.parse(request.params);
    const data = updateRecycleRuleSchema.parse(request.body);
    const rule = await this.recycleService.update(id, data);
    return reply.send({ success: true, data: rule });
  }

  async delete(request: FastifyRequest, reply: FastifyReply) {
    const { id } = uuidParamSchema.parse(request.params);
    await this.recycleService.delete(id);
    return reply.status(204).send();
  }
}
