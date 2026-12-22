import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis;

/**
 * Singleton PrismaClient to prevent exhausting PostgreSQL connections
 * during Next.js hot module reloading in development.
 */
export const prisma =
  globalForPrisma.prisma ||
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}

export default prisma;
