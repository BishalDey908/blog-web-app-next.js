import { NextResponse } from 'next/server';
import prisma, { hasAmplifyDatabaseConfig, isDatabaseConfigured } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET() {
  const result = {
    status: 'ok',
    timestamp: new Date().toISOString(),
    database: 'unconfigured',
  };

  if (!isDatabaseConfigured()) {
    return NextResponse.json(result, { status: 200 });
  }

  try {
    await prisma.$queryRaw`SELECT 1`;
    result.database = 'connected';
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    console.error('[health] Database check failed:', {
      mode: hasAmplifyDatabaseConfig() ? 'amplify-relay' : 'database-url',
      name: err?.name,
      code: err?.code || err?.errorType,
      message: err?.message,
    });
    result.status = 'degraded';
    result.database = 'error';
    if (err?.code || err?.errorType || err?.name) {
      result.code = String(err.code || err.errorType || err.name);
    }
    return NextResponse.json(result, { status: 503 });
  }
}
