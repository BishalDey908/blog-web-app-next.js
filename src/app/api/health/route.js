import { NextResponse } from 'next/server';
import prisma, { hasAmplifyDatabaseConfig, isDatabaseConfigured } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

function sanitizeErrorMessage(message) {
  return String(message || '')
    .replace(/postgres(ql)?:\/\/\S+/gi, '[redacted-url]')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 280);
}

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
      arch: process.arch,
      name: err?.name,
      code: err?.code || err?.errorCode || err?.errorType,
      message: err?.message,
    });
    result.status = 'degraded';
    result.database = 'error';
    result.code = String(err?.code || err?.errorCode || err?.errorType || err?.name || 'UNKNOWN');
    if (err?.message) {
      result.detail = sanitizeErrorMessage(err.message);
    }
    return NextResponse.json(result, { status: 503 });
  }
}
