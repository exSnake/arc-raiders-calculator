import { PrismaClient } from '@prisma/client';
import type {
  CreateRecycleRuleDto,
  UpdateRecycleRuleDto,
} from '@arc-raiders/shared';

export class RecycleService {
  constructor(private prisma: PrismaClient) {}

  async getAll() {
    return this.prisma.recycleRule.findMany({
      include: {
        recyclableItem: true,
        outputs: {
          include: {
            outputItem: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getById(id: string) {
    return this.prisma.recycleRule.findUnique({
      where: { id },
      include: {
        recyclableItem: true,
        outputs: {
          include: {
            outputItem: true,
          },
        },
      },
    });
  }

  async create(data: CreateRecycleRuleDto) {
    return this.prisma.recycleRule.create({
      data: {
        recyclableItemId: data.recyclableItemId,
        outputs: {
          create: data.outputs.map((output) => ({
            outputItemId: output.outputItemId,
            quantity: output.quantity,
          })),
        },
      },
      include: {
        recyclableItem: true,
        outputs: {
          include: {
            outputItem: true,
          },
        },
      },
    });
  }

  async update(id: string, data: UpdateRecycleRuleDto) {
    // Delete existing outputs if new ones are provided
    if (data.outputs) {
      await this.prisma.recycleOutput.deleteMany({
        where: { recycleRuleId: id },
      });
    }

    return this.prisma.recycleRule.update({
      where: { id },
      data: {
        ...(data.outputs && {
          outputs: {
            create: data.outputs.map((output) => ({
              outputItemId: output.outputItemId,
              quantity: output.quantity,
            })),
          },
        }),
      },
      include: {
        recyclableItem: true,
        outputs: {
          include: {
            outputItem: true,
          },
        },
      },
    });
  }

  async delete(id: string) {
    return this.prisma.recycleRule.delete({
      where: { id },
    });
  }
}
