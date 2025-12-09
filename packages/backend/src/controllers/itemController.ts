import { FastifyRequest, FastifyReply } from 'fastify';
import { ItemService } from '../services/itemService.js';
import {
  createItemSchema,
  updateItemSchema,
  updateItemPriceSchema,
  uuidParamSchema,
} from '../validation/schemas.js';

export class ItemController {
  private itemService: ItemService;

  constructor(prisma: any) {
    this.itemService = new ItemService(prisma);
  }

  async getAll(request: FastifyRequest, reply: FastifyReply) {
    const items = await this.itemService.getAll();
    return reply.send({ success: true, data: items });
  }

  async getById(request: FastifyRequest, reply: FastifyReply) {
    const { id } = uuidParamSchema.parse(request.params);
    const item = await this.itemService.getById(id);

    if (!item) {
      return reply.status(404).send({
        success: false,
        error: 'Item not found',
      });
    }

    return reply.send({ success: true, data: item });
  }

  async create(request: FastifyRequest, reply: FastifyReply) {
    const data = createItemSchema.parse(request.body);
    const item = await this.itemService.create(data);
    return reply.status(201).send({ success: true, data: item });
  }

  async update(request: FastifyRequest, reply: FastifyReply) {
    const { id } = uuidParamSchema.parse(request.params);
    const data = updateItemSchema.parse(request.body);
    const item = await this.itemService.update(id, data);
    return reply.send({ success: true, data: item });
  }

  async updatePrice(request: FastifyRequest, reply: FastifyReply) {
    const { id } = uuidParamSchema.parse(request.params);
    const { sellingPrice } = updateItemPriceSchema.parse(request.body);
    const item = await this.itemService.updatePrice(id, sellingPrice);
    return reply.send({ success: true, data: item });
  }

  async delete(request: FastifyRequest, reply: FastifyReply) {
    const { id } = uuidParamSchema.parse(request.params);
    await this.itemService.delete(id);
    return reply.status(204).send();
  }
}
