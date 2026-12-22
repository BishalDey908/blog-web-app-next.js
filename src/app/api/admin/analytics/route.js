import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { logActivity, requireApiAuth } from '@/lib/auth';
import { assertSameOrigin, extractClientIp } from '@/lib/security';

export async function GET(request) {
  const auth = await requireApiAuth('analytics:view');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { searchParams } = new URL(request.url);
  const days = Math.min(365, Math.max(1, Number(searchParams.get('days')) || 30));
  const since = new Date(Date.now() - days * 86400_000);

  const [
    pageViews,
    uniqueVisitorsRows,
    engagementAgg,
    topPages,
    referrers,
    devices,
    browsers,
    countries,
    dailyRows,
    newsletterConversions,
    topBlogs,
  ] = await Promise.all([
    prisma.analyticsEvent.count({
      where: { eventType: 'PAGE_VIEW', createdAt: { gte: since } },
    }),
    prisma.analyticsEvent.groupBy({
      by: ['visitorHash'],
      where: { eventType: 'PAGE_VIEW', createdAt: { gte: since } },
    }),
    prisma.analyticsEvent.aggregate({
      where: { eventType: 'ENGAGEMENT', createdAt: { gte: since }, engagementSeconds: { gt: 0 } },
      _avg: { engagementSeconds: true },
    }),
    prisma.analyticsEvent.groupBy({
      by: ['path'],
      where: { eventType: 'PAGE_VIEW', createdAt: { gte: since } },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 10,
    }),
    prisma.analyticsEvent.groupBy({
      by: ['referrerDomain'],
      where: { eventType: 'PAGE_VIEW', createdAt: { gte: since } },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 10,
    }),
    prisma.analyticsEvent.groupBy({
      by: ['deviceType'],
      where: { eventType: 'PAGE_VIEW', createdAt: { gte: since } },
      _count: { id: true },
    }),
    prisma.analyticsEvent.groupBy({
      by: ['browser'],
      where: { eventType: 'PAGE_VIEW', createdAt: { gte: since } },
      _count: { id: true },
    }),
    prisma.analyticsEvent.groupBy({
      by: ['countryCode'],
      where: { eventType: 'PAGE_VIEW', createdAt: { gte: since }, countryCode: { not: null } },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 10,
    }),
    prisma.analyticsEvent.findMany({
      where: { eventType: 'PAGE_VIEW', createdAt: { gte: since } },
      select: { createdAt: true, visitorHash: true },
    }),
    prisma.newsletterSubscriber.count({
      where: { createdAt: { gte: since } },
    }),
    prisma.post.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { viewCount: 'desc' },
      take: 8,
      select: { id: true, title: true, slug: true, viewCount: true },
    }),
  ]);

  // Aggregate daily series
  const dayMap = new Map();
  for (let i = Math.min(days, 30) - 1; i >= 0; i--) {
    const key = new Date(Date.now() - i * 86400_000).toISOString().slice(0, 10);
    dayMap.set(key, { views: 0, visitors: new Set() });
  }
  for (const row of dailyRows) {
    const key = row.createdAt.toISOString().slice(0, 10);
    if (dayMap.has(key)) {
      const entry = dayMap.get(key);
      entry.views += 1;
      entry.visitors.add(row.visitorHash);
    }
  }
  const dailySeries = Array.from(dayMap.entries()).map(([date, d]) => ({
    date,
    views: d.views,
    uniqueVisitors: d.visitors.size,
  }));

  return NextResponse.json({
    days,
    totals: {
      pageViews,
      uniqueVisitors: uniqueVisitorsRows.length,
      avgEngagementSeconds: Math.round(engagementAgg._avg.engagementSeconds || 0),
      newsletterSignups: newsletterConversions,
      conversionRate: pageViews > 0 ? Number(((newsletterConversions / pageViews) * 100).toFixed(2)) : 0,
    },
    dailySeries,
    topPages,
    topBlogs,
    referrers,
    devices,
    browsers,
    countries,
  });
}

export async function DELETE(request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('settings:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const settings = await prisma.siteSetting.findUnique({
    where: { id: 'default' },
    select: { analyticsRetentionDays: true },
  });
  const retentionDays = settings?.analyticsRetentionDays || 180;
  const cutoff = new Date(Date.now() - retentionDays * 86400_000);

  const deleted = await prisma.analyticsEvent.deleteMany({
    where: { createdAt: { lt: cutoff } },
  });

  await logActivity({
    userId: auth.user.id,
    action: 'ANALYTICS_RETENTION_PURGE',
    entityType: 'AnalyticsEvent',
    summary: `Purged ${deleted.count} analytics events older than ${retentionDays} days`,
    ipAddress: extractClientIp(request),
  });

  return NextResponse.json({ deletedCount: deleted.count, retentionDays });
}
