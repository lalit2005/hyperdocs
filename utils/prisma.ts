import { PrismaClient } from '@prisma/client';
import { PrismaLibSQL } from '@prisma/adapter-libsql';

const createClient = () =>
  new PrismaClient({
    adapter: new PrismaLibSQL({
      url: process.env.TURSO_DATABASE_URL || 'file:./prisma/dev.db',
      authToken: process.env.TURSO_AUTH_TOKEN,
    }),
  });

const globalForPrisma = globalThis as unknown as {
  prisma?: ReturnType<typeof createClient>;
};

const prisma = globalForPrisma.prisma ?? createClient();
if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

export default prisma;
