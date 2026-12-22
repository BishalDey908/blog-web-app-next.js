import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { requireApiAuth } from '@/lib/auth';

export async function GET(request) {
  const auth = await requireApiAuth('analytics:view');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { searchParams } = new URL(request.url);
  const days = Math.min(365, Math.max(1, Number(searchParams.get('days')) || 30));
  const since = new Date(Date.now() - days * 86400_000);

  const events = await prisma.analyticsEvent.findMany({
    where: { createdAt: { gte: since } },
    orderBy: { createdAt: 'desc' },
    take: 5000,
  });

  const header = 'createdAt,eventType,path,referrerDomain,deviceType,browser,os,countryCode,engagementSeconds\n';
  const rows = events
    .map((e) =>
      [
        e.createdAt.toISOString(),
        e.eventType,
        `"${(e.path || '').replace(/"/g, '""')}"`,
        `"${(e.referrerDomain || 'direct').replace(/"/g, '""')}"`,
        e.deviceType || '',
        e.browser || '',
        e.os || '',
        e.countryCode || '',
        e.engagementSeconds || 0,
      ].join(',')
    )
    .join('\n');

  return new Response(header + rows, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="zerotrace-analytics-${days}d.csv"`,
    },
  });
}
