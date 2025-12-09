import { PrismaClient } from '@prisma/client';
import type { CreateRecipeDto, UpdateRecipeDto } from '@arc-raiders/shared';

export class RecipeService {
  constructor(private prisma: PrismaClient) {}

  async getAll() {
    return this.prisma.recipe.findMany({
      include: {
        outputItem: true,
        ingredients: {
          include: {
            inputItem: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getById(id: string) {
    return this.prisma.recipe.findUnique({
      where: { id },
      include: {
        outputItem: true,
        ingredients: {
          include: {
            inputItem: true,
          },
        },
      },
    });
  }

  async create(data: CreateRecipeDto) {
    return this.prisma.recipe.create({
      data: {
        outputItemId: data.outputItemId,
        outputQuantity: data.outputQuantity,
        workbenchType: data.workbenchType,
        craftingTime: data.craftingTime,
        ingredients: {
          create: data.ingredients.map((ingredient) => ({
            inputItemId: ingredient.inputItemId,
            quantityRequired: ingredient.quantityRequired,
          })),
        },
      },
      include: {
        outputItem: true,
        ingredients: {
          include: {
            inputItem: true,
          },
        },
      },
    });
  }

  async update(id: string, data: UpdateRecipeDto) {
    // Delete existing ingredients if new ones are provided
    if (data.ingredients) {
      await this.prisma.recipeIngredient.deleteMany({
        where: { recipeId: id },
      });
    }

    return this.prisma.recipe.update({
      where: { id },
      data: {
        outputItemId: data.outputItemId,
        outputQuantity: data.outputQuantity,
        workbenchType: data.workbenchType,
        craftingTime: data.craftingTime,
        ...(data.ingredients && {
          ingredients: {
            create: data.ingredients.map((ingredient) => ({
              inputItemId: ingredient.inputItemId,
              quantityRequired: ingredient.quantityRequired,
            })),
          },
        }),
      },
      include: {
        outputItem: true,
        ingredients: {
          include: {
            inputItem: true,
          },
        },
      },
    });
  }

  async delete(id: string) {
    return this.prisma.recipe.delete({
      where: { id },
    });
  }
}
