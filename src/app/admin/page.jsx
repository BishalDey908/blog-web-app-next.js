import Link from 'next/link';
import { BarChart3, FileText, Mail, Users, Eye, Clock, ArrowUpRight } from 'lucide-react';
import prisma from '@/lib/prisma';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const thirtyDaysAgo = new Date(Date.now() - 1000 * 60 * 60 * 24 * 30);

  const [
    publishedCount,
    draftCount,
    scheduledCount,
    totalPageViews,
    uniqueVisitorsRows,
    subscriberCount,
    popularPosts,
    topCategories,
    trafficSources,
    recentLogs,
    dailyEvents,
  ] = await Promise.all([
    prisma.post.count({ where: { status: 'PUBLISHED' } }),
    prisma.post.count({ where: { status: 'DRAFT' } }),
    prisma.post.count({ where: { status: 'SCHEDULED' } }),
    prisma.analyticsEvent.count({ where: { eventType: 'PAGE_VIEW' } }),
    prisma.analyticsEvent.groupBy({
      by: ['visitorHash'],
      where: { eventType: 'PAGE_VIEW' },
    }),
    prisma.newsletterSubscriber.count({ where: { status: 'ACTIVE' } }),
    prisma.post.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { viewCount: 'desc' },
      take: 5,
      select: {
        id: true,
        title: true,
        slug: true,
        viewCount: true,
        category: { select: { name: true } },
      },
    }),
    prisma.category.findMany({
      take: 5,
      orderBy: { posts: { _count: 'desc' } },
      include: { _count: { select: { posts: { where: { status: 'PUBLISHED' } } } } },
    }),
    prisma.analyticsEvent.groupBy({
      by: ['referrerDomain'],
      where: { eventType: 'PAGE_VIEW', createdAt: { gte: thirtyDaysAgo } },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 5,
    }),
    prisma.activityLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 8,
      include: { user: { select: { name: true } } },
    }),
    prisma.analyticsEvent.findMany({
      where: { eventType: 'PAGE_VIEW', createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true },
      orderBy: { createdAt: 'asc' },
    }),
  ]);

  const uniqueVisitors = uniqueVisitorsRows.length;

  // Aggregate last 14 days for compact traffic overview chart
  const dayBuckets = new Map();
  for (let i = 13; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400_000);
    dayBuckets.set(d.toISOString().slice(0, 10), 0);
  }
  for (const ev of dailyEvents) {
    const key = ev.createdAt.toISOString().slice(0, 10);
    if (dayBuckets.has(key)) dayBuckets.set(key, dayBuckets.get(key) + 1);
  }
  const chartDays = Array.from(dayBuckets.entries());
  const maxDayViews = Math.max(1, ...chartDays.map(([, count]) => count));

  const kpis = [
    { label: 'Published Articles', value: publishedCount, sub: `${scheduledCount} scheduled`, icon: FileText },
    { label: 'Draft Articles', value: draftCount, sub: 'In editorial queue', icon: Clock },
    { label: 'Total Page Views', value: totalPageViews, sub: `${uniqueVisitors} unique visitors`, icon: Eye },
    { label: 'Active Subscribers', value: subscriberCount, sub: 'Verified opt-in list', icon: Mail },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Editorial &amp; Platform Overview</h1>
          <p className="text-xs text-ink-muted">Live metrics sourced directly from PostgreSQL.</p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/posts"
            className="rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:border-border-strong"
          >
            Manage Articles
          </Link>
          <Link
            href="/admin/analytics"
            className="rounded-md bg-accent px-3 py-1.5 text-xs font-medium text-white dark:text-slate-950"
          >
            Full Analytics
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Card key={kpi.label}>
              <CardContent className="flex items-start justify-between p-5">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-ink-faint">{kpi.label}</p>
                  <p className="mt-2 text-2xl font-bold text-ink">{kpi.value.toLocaleString()}</p>
                  <p className="mt-1 text-xs text-ink-muted">{kpi.sub}</p>
                </div>
                <span className="rounded-md bg-accent-soft p-2 text-accent">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Traffic Chart + Traffic Sources */}
      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-8">
          <CardHeader className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-accent" />
              <h2 className="text-sm font-semibold text-ink">14-Day Traffic Overview (First-Party Page Views)</h2>
            </div>
            <span className="font-mono text-[11px] text-ink-faint">Last 14 days</span>
          </CardHeader>
          <CardContent>
            <div className="flex h-48 items-end gap-2 border-b border-border pb-2 pt-4">
              {chartDays.map(([dateStr, count]) => {
                const heightPct = count === 0 ? 4 : Math.max(10, Math.round((count / maxDayViews) * 100));
                return (
                  <div key={dateStr} className="group flex flex-1 flex-col items-center gap-1.5">
                    <span className="font-mono text-[10px] font-medium text-ink-muted">
                      {count}
                    </span>
                    <div className="flex h-32 w-full items-end rounded-t bg-subtle/60">
                      <div
                        style={{ height: `${heightPct}%` }}
                        title={`${dateStr}: ${count} views`}
                        className="w-full rounded-t bg-accent transition-colors group-hover:bg-accent-hover"
                      />
                    </div>
                    <span className="font-mono text-[10px] text-ink-faint">{dateStr.slice(5)}</span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-4">
          <CardHeader>
            <h2 className="text-sm font-semibold text-ink">Top Traffic Sources (30d)</h2>
          </CardHeader>
          <CardContent>
            {trafficSources.length > 0 ? (
              <ul className="space-y-3 text-xs">
                {trafficSources.map((src, i) => (
                  <li key={i} className="flex items-center justify-between">
                    <span className="truncate font-medium text-ink">
                      {src.referrerDomain || 'Direct / Bookmarks'}
                    </span>
                    <Badge variant="neutral">{src._count.id}</Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-ink-muted">No visitor events recorded yet.</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Popular Articles, Top Categories, Recent Activity */}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-ink">Most Viewed Articles</h2>
          </CardHeader>
          <CardContent>
            {popularPosts.length > 0 ? (
              <ul className="space-y-3 text-xs">
                {popularPosts.map((p) => (
                  <li key={p.id} className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link href={`/admin/posts/${p.id}`} className="line-clamp-1 font-medium text-ink hover:text-accent">
                        {p.title}
                      </Link>
                      <span className="text-[11px] text-ink-faint">{p.category?.name}</span>
                    </div>
                    <Link
                      href={`/blog/${p.slug}`}
                      target="_blank"
                      className="inline-flex shrink-0 items-center gap-1 font-mono text-[11px] text-ink-muted hover:text-ink"
                    >
                      {p.viewCount} <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-ink-muted">No published articles yet.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-sm font-semibold text-ink">Top Categories</h2>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2.5 text-xs">
              {topCategories.map((c) => (
                <li key={c.id} className="flex items-center justify-between">
                  <span className="font-medium text-ink">{c.name}</span>
                  <Badge variant="accent">{c._count.posts} posts</Badge>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-ink">Recent Audit Activity</h2>
            <Link href="/admin/logs" className="text-xs text-accent hover:underline">
              All logs
            </Link>
          </CardHeader>
          <CardContent>
            {recentLogs.length > 0 ? (
              <ul className="space-y-3 text-xs">
                {recentLogs.map((log) => (
                  <li key={log.id} className="border-b border-border/60 pb-2 last:border-none last:pb-0">
                    <p className="text-ink">{log.summary}</p>
                    <p className="mt-0.5 font-mono text-[10px] text-ink-faint">
                      {log.action} · {formatDate(log.createdAt)}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-ink-muted">No administrative events logged yet.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
