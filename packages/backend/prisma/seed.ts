import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Create base materials
  const cloth = await prisma.item.create({
    data: {
      name: 'Cloth',
      description: 'Basic textile material',
      itemType: 'base_material',
      sellingPrice: 10,
      isCraftable: false,
      isRecyclable: false,
    },
  });

  const metalScrap = await prisma.item.create({
    data: {
      name: 'Metal Scrap',
      description: 'Scrap metal pieces',
      itemType: 'base_material',
      sellingPrice: 15,
      isCraftable: false,
      isRecyclable: false,
    },
  });

  const electronics = await prisma.item.create({
    data: {
      name: 'Electronics',
      description: 'Electronic components',
      itemType: 'base_material',
      sellingPrice: 25,
      isCraftable: false,
      isRecyclable: false,
    },
  });

  // Create craftable items
  const bandage = await prisma.item.create({
    data: {
      name: 'Bandage',
      description: 'Basic medical bandage',
      itemType: 'crafted',
      sellingPrice: 30,
      isCraftable: true,
      isRecyclable: true,
    },
  });

  const mechanicalComponent = await prisma.item.create({
    data: {
      name: 'Mechanical Component',
      description: 'Basic mechanical part',
      itemType: 'crafted',
      sellingPrice: 50,
      isCraftable: true,
      isRecyclable: true,
    },
  });

  const medkit = await prisma.item.create({
    data: {
      name: 'Medkit',
      description: 'Advanced medical kit',
      itemType: 'crafted',
      sellingPrice: 100,
      isCraftable: true,
      isRecyclable: true,
    },
  });

  const weapon = await prisma.item.create({
    data: {
      name: 'Basic Weapon',
      description: 'Simple firearm',
      itemType: 'crafted',
      sellingPrice: 200,
      isCraftable: true,
      isRecyclable: true,
    },
  });

  console.log('Created items');

  // Create recipes
  await prisma.recipe.create({
    data: {
      outputItemId: bandage.id,
      outputQuantity: 10,
      workbenchType: 'Medical Bench',
      ingredients: {
        create: [
          {
            inputItemId: cloth.id,
            quantityRequired: 50,
          },
        ],
      },
    },
  });

  await prisma.recipe.create({
    data: {
      outputItemId: mechanicalComponent.id,
      outputQuantity: 5,
      workbenchType: 'Engineering Bench',
      ingredients: {
        create: [
          {
            inputItemId: metalScrap.id,
            quantityRequired: 30,
          },
        ],
      },
    },
  });

  await prisma.recipe.create({
    data: {
      outputItemId: medkit.id,
      outputQuantity: 1,
      workbenchType: 'Medical Bench',
      ingredients: {
        create: [
          {
            inputItemId: bandage.id,
            quantityRequired: 5,
          },
          {
            inputItemId: cloth.id,
            quantityRequired: 20,
          },
        ],
      },
    },
  });

  await prisma.recipe.create({
    data: {
      outputItemId: weapon.id,
      outputQuantity: 1,
      workbenchType: 'Weapon Bench',
      ingredients: {
        create: [
          {
            inputItemId: mechanicalComponent.id,
            quantityRequired: 3,
          },
          {
            inputItemId: metalScrap.id,
            quantityRequired: 50,
          },
          {
            inputItemId: electronics.id,
            quantityRequired: 10,
          },
        ],
      },
    },
  });

  console.log('Created recipes');

  // Create recycle rules
  await prisma.recycleRule.create({
    data: {
      recyclableItemId: bandage.id,
      outputs: {
        create: [
          {
            outputItemId: cloth.id,
            quantity: 25,
          },
        ],
      },
    },
  });

  await prisma.recycleRule.create({
    data: {
      recyclableItemId: mechanicalComponent.id,
      outputs: {
        create: [
          {
            outputItemId: metalScrap.id,
            quantity: 15,
          },
        ],
      },
    },
  });

  await prisma.recycleRule.create({
    data: {
      recyclableItemId: medkit.id,
      outputs: {
        create: [
          {
            outputItemId: bandage.id,
            quantity: 3,
          },
          {
            outputItemId: cloth.id,
            quantity: 10,
          },
        ],
      },
    },
  });

  await prisma.recycleRule.create({
    data: {
      recyclableItemId: weapon.id,
      outputs: {
        create: [
          {
            outputItemId: mechanicalComponent.id,
            quantity: 2,
          },
          {
            outputItemId: metalScrap.id,
            quantity: 25,
          },
          {
            outputItemId: electronics.id,
            quantity: 5,
          },
        ],
      },
    },
  });

  console.log('Created recycle rules');
  console.log('Seeding completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
