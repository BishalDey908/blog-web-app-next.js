import pg from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import { createDatabaseConnector } from '@aws-amplifygen3/db-js';

const globalForPrisma = globalThis;

/**
 * Returns true when AWS Amplify Gen 3 Postgres relay environment variables are
 * bound in the runtime environment.
 */
export function hasAmplifyDatabaseConfig() {
  const branchArn = process.env.AMPLIFY_BACKEND_BRANCH_ARN?.trim();
  const host = process.env.AMPLIFY_DATABASE_HOST?.trim();
  const portRaw = process.env.AMPLIFY_DATABASE_PORT?.trim();
  const database = process.env.AMPLIFY_DATABASE_NAME?.trim();

  if (!branchArn || !host || !portRaw || !database) {
    return false;
  }

  const port = Number(portRaw);
  return /^\d+$/.test(portRaw) && Number.isInteger(port) && port >= 1 && port <= 65535;
}

/**
 * Returns true when either Amplify Gen 3 database bindings or a standard
 * DATABASE_URL connection string is configured.
 */
export function isDatabaseConfigured() {
  return hasAmplifyDatabaseConfig() || Boolean(process.env.DATABASE_URL?.trim());
}

function createPrismaClient() {
  const log = process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'];

  if (hasAmplifyDatabaseConfig()) {
    const connector = createDatabaseConnector();
    const pool = new pg.Pool({
      host: process.env.AMPLIFY_DATABASE_HOST.trim(),
      port: Number(process.env.AMPLIFY_DATABASE_PORT.trim()),
      user: 'amplify_admin',
      database: process.env.AMPLIFY_DATABASE_NAME.trim(),
      password: async () => (await connector.credentials()).password,
      ssl: { rejectUnauthorized: true },
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 15_000,
    });

    pool.on('error', (err) => {
      console.error('Amplify PostgreSQL pool error:', err?.message || err);
    });

    const adapter = new PrismaPg(pool);
    return new PrismaClient({ adapter, log });
  }

  return new PrismaClient({ log });
}

/**
 * Singleton PrismaClient to prevent exhausting PostgreSQL connections
 * during Next.js hot module reloading and serverless Lambda invocations.
 */
export const prisma = globalForPrisma.prisma || createPrismaClient();

globalForPrisma.prisma = prisma;

export default prisma;
