#!/bin/sh
set -e

npx prisma migrate deploy

COUNT=$(node -e 'const { PrismaClient } = require("@prisma/client"); const prisma = new PrismaClient(); prisma.workType.count().then((count) => { console.log(count); return prisma.$disconnect(); }).catch(async () => { await prisma.$disconnect(); process.exit(1); });')

if [ "$COUNT" = "0" ]; then
  echo "Seeding work types..."
  npx prisma db seed
fi

exec node dist/main
