import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const codes = await prisma.verificationCode.findMany();
  console.log(codes);
}

main().finally(() => prisma.$disconnect());
