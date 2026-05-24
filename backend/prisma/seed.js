const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const workTypes = [
  { name: 'Кладка перегородок', unit: 'м³' },
  { name: 'Монтаж опалубки', unit: 'м²' },
  { name: 'Арматурные работы', unit: 'т' },
  { name: 'Бетонирование фундамента', unit: 'м³' },
  { name: 'Штукатурные работы', unit: 'м²' },
  { name: 'Монтаж кровли', unit: 'м²' },
  { name: 'Земляные работы', unit: 'м³' },
  { name: 'Монтаж окон', unit: 'шт' },
];

async function main() {
  for (const workType of workTypes) {
    await prisma.workType.upsert({
      where: { name: workType.name },
      update: { unit: workType.unit },
      create: workType,
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
