import { PrismaClient } from '@prisma/client';
import type { CreateItemDto, UpdateItemDto } from '@arc-raiders/shared';

export class ItemService {
  constructor(private prisma: PrismaClient) {}

  async getAll() {
    return this.prisma.item.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async getById(id: string) {
    return this.prisma.item.findUnique({
      where: { id },
    });
  }

  async create(data: CreateItemDto) {
    return this.prisma.item.create({
      data: {
        name: data.name,
        description: data.description,
        itemType: data.itemType,
        sellingPrice: data.sellingPrice,
        isCraftable: data.isCraftable ?? false,
        isRecyclable: data.isRecyclable ?? false,
        iconUrl: data.iconUrl,
      },
    });
  }

  async update(id: string, data: UpdateItemDto) {
    return this.prisma.item.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        itemType: data.itemType,
        sellingPrice: data.sellingPrice,
        isCraftable: data.isCraftable,
        isRecyclable: data.isRecyclable,
        iconUrl: data.iconUrl,
      },
    });
  }

  async updatePrice(id: string, price: number) {
    return this.prisma.item.update({
      where: { id },
      data: { sellingPrice: price },
    });
  }

  async delete(id: string) {
    return this.prisma.item.delete({
      where: { id },
    });
  }
}
