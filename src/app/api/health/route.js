import { NextResponse } from 'next/server';
import prisma, { isDatabaseConfigured } from '@/lib/prisma';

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
  } catch {
    result.status = 'degraded';
    result.database = 'error';
    return NextResponse.json(result, { status: 503 });
  }
}
