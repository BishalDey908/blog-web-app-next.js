'use client';

import { useEffect, useState } from 'react';
import { Download, Trash2, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { useToast } from '@/components/ui/Toast';

export default function AdminAnalyticsPage() {
  const [days, setDays] = useState(30);
  const [data, setData] = useState(null);
  const [purging, setPurging] = useState(false);
  const { toast } = useToast();

  const load = async (rangeDays) => {
    const res = await fetch(`/api/admin/analytics?days=${rangeDays}`);
    if (res.ok) setData(await res.json());
  };

  useEffect(() => {
    load(days);
  }, [days]);

  const purgeExpired = async () => {
    setPurging(true);
    try {
      const res = await fetch('/api/admin/analytics', { method: 'DELETE' });
      const resData = await res.json();
      if (res.ok) {
        toast({
          title: 'Retention cleanup complete',
          description: `Deleted ${resData.deletedCount} records older than ${resData.retentionDays} days.`,
          variant: 'success',
        });
        load(days);
      }
    } finally {
      setPurging(false);
    }
  };

  const maxViews = data?.dailySeries?.length
    ? Math.max(1, ...data.dailySeries.map((d) => d.views))
    : 1;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Visitor Analytics Dashboard</h1>
          <p className="text-xs text-ink-muted">
            First-party, consent-respecting traffic telemetry stored in PostgreSQL (independent from Google Analytics).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={days}
            onChange={(e) => setDays(Number(e.target.value))}
            aria-label="Date range"
            className="h-9 rounded-md border border-border bg-surface px-3 text-xs text-ink"
          >
            <option value={1}>Last 24 Hours</option>
            <option value={7}>Last 7 Days</option>
            <option value={30}>Last 30 Days</option>
            <option value={90}>Last 90 Days</option>
          </select>

          <a
            href={`/api/admin/analytics/export?days=${days}`}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-surface px-3 text-xs font-medium text-ink hover:border-border-strong"
          >
            <Download className="h-3.5 w-3.5" /> Export CSV
          </a>

          <Button variant="outline" size="sm" disabled={purging} onClick={purgeExpired}>
            <Trash2 className="h-3.5 w-3.5" /> Enforce Retention
          </Button>
        </div>
      </div>

      {data && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardContent className="p-5">
                <p className="font-mono text-[11px] uppercase text-ink-faint">Page Views</p>
                <p className="mt-1 text-2xl font-bold text-ink">{data.totals.pageViews.toLocaleString()}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <p className="font-mono text-[11px] uppercase text-ink-faint">Unique Visitors</p>
                <p className="mt-1 text-2xl font-bold text-ink">{data.totals.uniqueVisitors.toLocaleString()}</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <p className="font-mono text-[11px] uppercase text-ink-faint">Avg Engagement</p>
                <p className="mt-1 text-2xl font-bold text-ink">{data.totals.avgEngagementSeconds}s</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-5">
                <p className="font-mono text-[11px] uppercase text-ink-faint">Newsletter Conversion</p>
                <p className="mt-1 text-2xl font-bold text-ink">{data.totals.conversionRate}%</p>
                <p className="text-[11px] text-ink-muted">{data.totals.newsletterSignups} signups</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4 text-accent" />
              <h2 className="text-sm font-semibold text-ink">Daily Views &amp; Unique Visitors</h2>
            </CardHeader>
            <CardContent>
              <div className="flex h-52 items-end gap-1.5 border-b border-border pb-2 pt-4">
                {data.dailySeries.map((day) => {
                  const pct = day.views === 0 ? 4 : Math.max(10, Math.round((day.views / maxViews) * 100));
                  return (
                    <div key={day.date} className="group flex flex-1 flex-col items-center gap-1">
                      <span className="font-mono text-[10px] font-medium text-ink-muted">
                        {day.views}
                      </span>
                      <div className="flex h-36 w-full items-end rounded-t bg-subtle/60">
                        <div
                          style={{ height: `${pct}%` }}
                          title={`${day.date}: ${day.views} views (${day.uniqueVisitors} unique)`}
                          className="w-full rounded-t bg-accent transition-colors group-hover:bg-accent-hover"
                        />
                      </div>
                      <span className="font-mono text-[9px] text-ink-faint">
                        {day.date.slice(8)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            <Card>
              <CardHeader>
                <h2 className="text-sm font-semibold text-ink">Popular Landing Pages</h2>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-xs">
                  {data.topPages.map((p) => (
                    <li key={p.path} className="flex items-center justify-between gap-2">
                      <span className="truncate font-mono text-ink-muted">{p.path}</span>
                      <Badge variant="neutral">{p._count.id}</Badge>
                    </li>
                  ))}
                  {data.topPages.length === 0 && <p className="text-ink-faint">No views recorded yet.</p>}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-sm font-semibold text-ink">Referring Websites</h2>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-xs">
                  {data.referrers.map((r, idx) => (
                    <li key={idx} className="flex items-center justify-between">
                      <span className="text-ink-muted">{r.referrerDomain || 'Direct / Bookmarks'}</span>
                      <Badge variant="neutral">{r._count.id}</Badge>
                    </li>
                  ))}
                  {data.referrers.length === 0 && <p className="text-ink-faint">No referrer data yet.</p>}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-sm font-semibold text-ink">Devices, Browsers &amp; Regions</h2>
              </CardHeader>
              <CardContent className="space-y-4 text-xs">
                <div>
                  <p className="mb-1 font-mono text-[10px] uppercase text-ink-faint">Devices</p>
                  <div className="flex flex-wrap gap-2">
                    {data.devices.map((d) => (
                      <Badge key={d.deviceType || 'unknown'} variant="accent">
                        {d.deviceType || 'desktop'}: {d._count.id}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-1 font-mono text-[10px] uppercase text-ink-faint">Browsers</p>
                  <div className="flex flex-wrap gap-2">
                    {data.browsers.map((b) => (
                      <Badge key={b.browser || 'unknown'} variant="neutral">
                        {b.browser || 'Other'}: {b._count.id}
                      </Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="mb-1 font-mono text-[10px] uppercase text-ink-faint">Countries (Proxy Geo Headers)</p>
                  {data.countries.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {data.countries.map((c) => (
                        <Badge key={c.countryCode} variant="neutral">
                          {c.countryCode}: {c._count.id}
                        </Badge>
                      ))}
                    </div>
                  ) : (
                    <p className="text-ink-faint">Country headers appear when deployed behind CDN/proxy.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
