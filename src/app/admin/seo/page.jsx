'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { AlertTriangle, CheckCircle2, Link2, RefreshCw, Trash2, Plus, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input, Select } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';

export default function AdminSeoPage() {
  const [tab, setTab] = useState('audit');
  const [auditData, setAuditData] = useState({ summary: null, audits: [], brokenLinks: [] });
  const [redirects, setRedirects] = useState([]);
  const [scanning, setScanning] = useState(false);
  const [redirectForm, setRedirectForm] = useState({ sourcePath: '', targetPath: '', statusCode: '301' });
  const { toast } = useToast();

  const loadAudit = async () => {
    const res = await fetch('/api/admin/seo/audit');
    if (res.ok) setAuditData(await res.json());
  };

  const loadRedirects = async () => {
    const res = await fetch('/api/admin/redirects');
    if (res.ok) {
      const data = await res.json();
      setRedirects(data.redirects || []);
    }
  };

  useEffect(() => {
    loadAudit();
    loadRedirects();
  }, []);

  const runBrokenLinkScan = async () => {
    setScanning(true);
    try {
      const res = await fetch('/api/admin/seo/audit', { method: 'POST' });
      const data = await res.json();
      if (res.ok) {
        toast({
          title: 'Link scan complete',
          description: `Checked ${data.scannedCount} links; found ${data.brokenCount} broken.`,
          variant: data.brokenCount > 0 ? 'warning' : 'success',
        });
        loadAudit();
      }
    } finally {
      setScanning(false);
    }
  };

  const createRedirect = async (e) => {
    e.preventDefault();
    const res = await fetch('/api/admin/redirects', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(redirectForm),
    });
    const data = await res.json();
    if (!res.ok) {
      toast({ title: 'Redirect error', description: data.error, variant: 'error' });
      return;
    }
    toast({ title: 'Redirect created', variant: 'success' });
    setRedirectForm({ sourcePath: '', targetPath: '', statusCode: '301' });
    loadRedirects();
  };

  const deleteRedirect = async (id) => {
    const res = await fetch(`/api/admin/redirects?id=${id}`, { method: 'DELETE' });
    if (res.ok) loadRedirects();
  };

  const { summary, audits, brokenLinks } = auditData;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">SEO Management &amp; Technical Audit</h1>
          <p className="text-xs text-ink-muted">
            On-page validation, internal linking suggestions, 301 redirects, and broken link monitoring.
          </p>
        </div>
        <div className="flex gap-2">
          <a
            href="/sitemap.xml"
            target="_blank"
            className="rounded-md border border-border bg-surface px-3 py-1.5 font-mono text-xs text-ink hover:border-border-strong"
          >
            sitemap.xml
          </a>
          <a
            href="/robots.txt"
            target="_blank"
            className="rounded-md border border-border bg-surface px-3 py-1.5 font-mono text-xs text-ink hover:border-border-strong"
          >
            robots.txt
          </a>
          <a
            href="/rss.xml"
            target="_blank"
            className="rounded-md border border-border bg-surface px-3 py-1.5 font-mono text-xs text-ink hover:border-border-strong"
          >
            rss.xml
          </a>
        </div>
      </div>

      {/* Summary Cards */}
      {summary && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <Card>
            <CardContent className="p-4">
              <p className="font-mono text-[11px] uppercase text-ink-faint">Avg SEO Score</p>
              <p className="mt-1 text-2xl font-bold text-ink">{summary.averageScore}/100</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="font-mono text-[11px] uppercase text-ink-faint">Missing SEO Title</p>
              <p className="mt-1 text-2xl font-bold text-ink">{summary.missingMetaTitle}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="font-mono text-[11px] uppercase text-ink-faint">Missing Meta Desc</p>
              <p className="mt-1 text-2xl font-bold text-ink">{summary.missingMetaDesc}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="font-mono text-[11px] uppercase text-ink-faint">Media Missing Alt</p>
              <p className="mt-1 text-2xl font-bold text-ink">{summary.mediaMissingAlt}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <p className="font-mono text-[11px] uppercase text-ink-faint">Broken Links</p>
              <p className="mt-1 text-2xl font-bold text-ink">{summary.unresolvedBrokenLinks}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-2 border-b border-border pb-2">
        {[
          { key: 'audit', label: 'Article SEO Audit' },
          { key: 'redirects', label: `301/302 Redirects (${redirects.length})` },
          { key: 'links', label: `Broken Links (${brokenLinks.length})` },
        ].map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
              tab === t.key ? 'bg-accent text-white dark:text-slate-950' : 'text-ink-muted hover:text-ink'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'audit' && (
        <div className="space-y-4">
          <p className="text-xs text-ink-faint">
            Note: Checks below reflect real content validation and Flesch readability. Search volume and rankings
            require an external Search Console integration and are not estimated.
          </p>
          {audits.map((item) => (
            <Card key={item.postId}>
              <CardContent className="space-y-3 p-5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <Link href={`/admin/posts/${item.postId}`} className="text-sm font-bold text-ink hover:text-accent">
                      {item.title}
                    </Link>
                    <p className="font-mono text-[11px] text-ink-faint">
                      /blog/{item.slug} · Readability: {item.readability.score}/100 ({item.readability.label})
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.noIndex && <Badge variant="danger">noindex</Badge>}
                    <Badge variant={item.score >= 80 ? 'success' : item.score >= 55 ? 'warning' : 'danger'}>
                      {item.score}/100
                    </Badge>
                  </div>
                </div>

                <div className="grid gap-3 md:grid-cols-2">
                  <div>
                    <p className="mb-1 font-mono text-[10px] uppercase text-ink-faint">Validations</p>
                    <ul className="space-y-1">
                      {item.validations.map((v, i) => (
                        <li key={i} className="flex items-center gap-1.5 text-ink-muted">
                          {v.status === 'pass' ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-status-success" />
                          ) : (
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-status-warning" />
                          )}
                          <span>{v.label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="mb-1 font-mono text-[10px] uppercase text-ink-faint">Internal Link Suggestions</p>
                    {item.internalSuggestions.length > 0 ? (
                      <ul className="space-y-1">
                        {item.internalSuggestions.map((s) => (
                          <li key={s.id} className="flex items-center gap-1 text-accent">
                            <ArrowRight className="h-3 w-3 shrink-0" />
                            <Link href={`/blog/${s.slug}`} target="_blank" className="truncate hover:underline">
                              {s.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-ink-faint">No missing topical internal links flagged.</p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {tab === 'redirects' && (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="lg:col-span-4">
            <CardHeader>
              <h2 className="text-sm font-semibold text-ink">Create Redirect Rule</h2>
            </CardHeader>
            <CardContent>
              <form onSubmit={createRedirect} className="space-y-4">
                <Input
                  label="Source Path"
                  required
                  value={redirectForm.sourcePath}
                  onChange={(e) => setRedirectForm({ ...redirectForm, sourcePath: e.target.value })}
                  placeholder="/old-article-slug"
                />
                <Input
                  label="Target Path or URL"
                  required
                  value={redirectForm.targetPath}
                  onChange={(e) => setRedirectForm({ ...redirectForm, targetPath: e.target.value })}
                  placeholder="/blog/new-article-slug"
                />
                <Select
                  label="HTTP Status Code"
                  value={redirectForm.statusCode}
                  onChange={(e) => setRedirectForm({ ...redirectForm, statusCode: e.target.value })}
                >
                  <option value="301">301 Permanent Redirect</option>
                  <option value="302">302 Temporary Redirect</option>
                </Select>
                <Button type="submit" className="w-full">
                  <Plus className="h-4 w-4" /> Add Redirect
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card className="overflow-hidden lg:col-span-8">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-subtle/50 font-mono text-[11px] uppercase text-ink-faint">
                <tr>
                  <th className="px-4 py-3">Source</th>
                  <th className="px-4 py-3">Target</th>
                  <th className="px-4 py-3">Code</th>
                  <th className="px-4 py-3">Hits</th>
                  <th className="px-4 py-3 text-right">Delete</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {redirects.map((r) => (
                  <tr key={r.id}>
                    <td className="px-4 py-3 font-mono text-ink">{r.sourcePath}</td>
                    <td className="px-4 py-3 font-mono text-ink-muted">{r.targetPath}</td>
                    <td className="px-4 py-3">
                      <Badge variant="accent">{r.statusCode}</Badge>
                    </td>
                    <td className="px-4 py-3 font-mono">{r.hitCount}</td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => deleteRedirect(r.id)}
                        className="text-ink-faint hover:text-status-danger"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
                {redirects.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-ink-muted">
                      No redirect rules configured.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </Card>
        </div>
      )}

      {tab === 'links' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs text-ink-muted">
              Verifies internal `/blog/...` targets and external HTTP links inside published articles.
            </p>
            <Button size="sm" disabled={scanning} onClick={runBrokenLinkScan}>
              <RefreshCw className={`h-3.5 w-3.5 ${scanning ? 'animate-spin' : ''}`} />
              {scanning ? 'Scanning links...' : 'Run Broken Link Scan'}
            </Button>
          </div>

          <Card className="overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-subtle/50 font-mono text-[11px] uppercase text-ink-faint">
                <tr>
                  <th className="px-4 py-3">Article</th>
                  <th className="px-4 py-3">Broken URL</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {brokenLinks.map((bl) => (
                  <tr key={bl.id}>
                    <td className="px-4 py-3">
                      <Link href={`/admin/posts/${bl.post?.id}`} className="font-medium text-ink hover:text-accent">
                        {bl.post?.title}
                      </Link>
                    </td>
                    <td className="px-4 py-3 font-mono text-ink-muted">
                      <span className="inline-flex items-center gap-1">
                        <Link2 className="h-3 w-3" /> {bl.url}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant="danger">{bl.errorMessage || bl.statusCode}</Badge>
                    </td>
                  </tr>
                ))}
                {brokenLinks.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-4 py-8 text-center text-ink-muted">
                      No broken links detected.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </Card>
        </div>
      )}
    </div>
  );
}
