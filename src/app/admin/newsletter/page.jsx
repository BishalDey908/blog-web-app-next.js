'use client';

import { useEffect, useState } from 'react';
import { Download, Mail, Send, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input, Textarea } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';
import { formatDate } from '@/lib/utils';

export default function AdminNewsletterPage() {
  const [subscribers, setSubscribers] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [latestPosts, setLatestPosts] = useState([]);
  const [smtpConfigured, setSmtpConfigured] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [query, setQuery] = useState('');
  const [subject, setSubject] = useState('');
  const [contentHtml, setContentHtml] = useState('');
  const [sending, setSending] = useState(false);
  const { toast } = useToast();

  const load = async (s = statusFilter, q = query) => {
    const sp = new URLSearchParams();
    if (s) sp.set('status', s);
    if (q) sp.set('q', q);
    const res = await fetch(`/api/admin/newsletter?${sp.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setSubscribers(data.subscribers || []);
      setCampaigns(data.campaigns || []);
      setLatestPosts(data.latestPosts || []);
      setSmtpConfigured(Boolean(data.smtpConfigured));
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const prefillFromPost = (post) => {
    setSubject(`New Research: ${post.title}`);
    setContentHtml(
      `<h2>${post.title}</h2><p>${post.excerpt || ''}</p><p><a href="${window.location.origin}/blog/${post.slug}">Read the full technical write-up &rarr;</a></p>`
    );
  };

  const handleCampaign = async (sendNow) => {
    setSending(true);
    try {
      const res = await fetch('/api/admin/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject, contentHtml, sendNow }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Campaign notice', description: data.error, variant: 'error' });
      } else {
        toast({
          title: sendNow ? 'Campaign dispatched' : 'Campaign saved as draft',
          variant: 'success',
        });
        setSubject('');
        setContentHtml('');
      }
      load();
    } finally {
      setSending(false);
    }
  };

  const updateStatus = async (id, status) => {
    const res = await fetch('/api/admin/newsletter', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) load();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Newsletter &amp; Campaigns</h1>
          <p className="text-xs text-ink-muted">
            Manage double opt-in subscribers, export lists, and dispatch SMTP notifications.
          </p>
        </div>
        <a
          href="/api/admin/newsletter/export"
          className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-surface px-3 text-xs font-medium text-ink hover:border-border-strong"
        >
          <Download className="h-3.5 w-3.5" /> Export Subscribers CSV
        </a>
      </div>

      {!smtpConfigured && (
        <div className="flex items-start gap-2.5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-800 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            SMTP is not configured (`SMTP_HOST`, `SMTP_USER`, `SMTP_PASS`). You can draft campaigns and manage
            subscribers; live email delivery activates automatically once SMTP variables are set in `.env`.
          </span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Campaign Composer */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Mail className="h-4 w-4 text-accent" /> Compose Newsletter Dispatch
            </h2>
          </CardHeader>
          <CardContent className="space-y-4">
            {latestPosts.length > 0 && (
              <div className="space-y-1.5">
                <p className="font-mono text-[10px] uppercase text-ink-faint">Prefill from Published Post</p>
                <div className="flex flex-wrap gap-1.5">
                  {latestPosts.slice(0, 3).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => prefillFromPost(p)}
                      className="max-w-[200px] truncate rounded border border-border bg-canvas px-2 py-1 text-[11px] text-ink-muted hover:border-accent hover:text-ink"
                    >
                      {p.title}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <Input
              label="Email Subject"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Weekly Advisory: SSRF Egress Hardening"
            />
            <Textarea
              label="Email Body (HTML supported)"
              rows={7}
              value={contentHtml}
              onChange={(e) => setContentHtml(e.target.value)}
              placeholder="<p>Here is this week's security research digest...</p>"
            />
            <div className="flex gap-2">
              <Button variant="secondary" disabled={sending || !subject} onClick={() => handleCampaign(false)}>
                Save Draft
              </Button>
              <Button disabled={sending || !subject || !contentHtml} onClick={() => handleCampaign(true)}>
                <Send className="h-3.5 w-3.5" /> Send to Active Subscribers
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Subscribers Table */}
        <Card className="overflow-hidden lg:col-span-7">
          <CardHeader className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-ink">Subscribers ({subscribers.length})</h2>
            <div className="flex gap-2">
              <input
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  load(statusFilter, e.target.value);
                }}
                placeholder="Search email..."
                className="h-8 rounded border border-border bg-canvas px-2.5 text-xs text-ink"
              />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  load(e.target.value, query);
                }}
                className="h-8 rounded border border-border bg-canvas px-2 text-xs text-ink"
              >
                <option value="">All Statuses</option>
                <option value="ACTIVE">Active</option>
                <option value="PENDING">Pending</option>
                <option value="UNSUBSCRIBED">Unsubscribed</option>
              </select>
            </div>
          </CardHeader>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-subtle/50 font-mono text-[11px] uppercase text-ink-faint">
                <tr>
                  <th className="px-4 py-2.5">Email</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Joined</th>
                  <th className="px-4 py-2.5 text-right">Toggle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {subscribers.map((sub) => (
                  <tr key={sub.id}>
                    <td className="px-4 py-2.5 font-medium text-ink">{sub.email}</td>
                    <td className="px-4 py-2.5">
                      <Badge
                        variant={
                          sub.status === 'ACTIVE' ? 'success' : sub.status === 'PENDING' ? 'warning' : 'neutral'
                        }
                      >
                        {sub.status}
                      </Badge>
                    </td>
                    <td className="px-4 py-2.5 text-ink-faint">{formatDate(sub.createdAt)}</td>
                    <td className="px-4 py-2.5 text-right">
                      {sub.status !== 'ACTIVE' ? (
                        <button
                          type="button"
                          onClick={() => updateStatus(sub.id, 'ACTIVE')}
                          className="rounded border border-border px-2 py-0.5 text-[11px] hover:border-border-strong"
                        >
                          Activate
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => updateStatus(sub.id, 'UNSUBSCRIBED')}
                          className="rounded border border-border px-2 py-0.5 text-[11px] text-ink-muted hover:text-ink"
                        >
                          Unsubscribe
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {subscribers.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-4 py-8 text-center text-ink-muted">
                      No subscribers match this filter.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      {/* Campaign History */}
      {campaigns.length > 0 && (
        <Card className="overflow-hidden">
          <CardHeader>
            <h2 className="text-sm font-semibold text-ink">Recent Campaigns</h2>
          </CardHeader>
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-subtle/50 font-mono text-[11px] uppercase text-ink-faint">
              <tr>
                <th className="px-4 py-2.5">Subject</th>
                <th className="px-4 py-2.5">Status</th>
                <th className="px-4 py-2.5">Delivered</th>
                <th className="px-4 py-2.5">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {campaigns.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-2.5 font-medium text-ink">{c.subject}</td>
                  <td className="px-4 py-2.5">
                    <Badge variant={c.status === 'SENT' ? 'success' : 'neutral'}>{c.status}</Badge>
                  </td>
                  <td className="px-4 py-2.5 font-mono">
                    {c.sentCount}/{c.recipientCount}
                  </td>
                  <td className="px-4 py-2.5 text-ink-faint">{formatDate(c.sentAt || c.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}
