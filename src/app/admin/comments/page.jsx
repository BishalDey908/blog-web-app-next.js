'use client';

import { useEffect, useState } from 'react';
import { Check, X, AlertTriangle, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { Card, CardContent } from '@/components/ui/Card';
import { useToast } from '@/components/ui/Toast';
import { formatDate } from '@/lib/utils';

export default function AdminCommentsPage() {
  const [comments, setComments] = useState([]);
  const [reports, setReports] = useState([]);
  const { toast } = useToast();

  const load = async () => {
    const res = await fetch('/api/admin/comments');
    const data = await res.json();
    if (res.ok) {
      setComments(data.comments || []);
      setReports(data.reports || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const moderateComment = async (commentId, status) => {
    const res = await fetch('/api/admin/comments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ commentId, status }),
    });
    if (res.ok) {
      toast({ title: `Comment marked ${status}`, variant: 'success' });
      load();
    }
  };

  const resolveReport = async (reportId, status) => {
    const res = await fetch('/api/admin/comments', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ reportId, status }),
    });
    if (res.ok) {
      toast({ title: `Report ${status.toLowerCase()}`, variant: 'success' });
      load();
    }
  };

  const deleteComment = async (id) => {
    const res = await fetch(`/api/admin/comments?id=${id}`, { method: 'DELETE' });
    if (res.ok) load();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">Comments &amp; Content Reports</h1>
        <p className="text-xs text-ink-muted">Moderate reader discussion and review flagged technical issues.</p>
      </div>

      {reports.length > 0 && (
        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
            <AlertTriangle className="h-4 w-4 text-status-warning" /> Content Reports ({reports.length})
          </h2>
          {reports.map((rep) => (
            <Card key={rep.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4 text-xs">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant={rep.status === 'OPEN' ? 'warning' : 'neutral'}>{rep.status}</Badge>
                    <span className="font-mono font-semibold text-ink">{rep.reason}</span>
                    {rep.post && <span className="text-ink-faint">on {rep.post.title}</span>}
                  </div>
                  {rep.details && <p className="mt-1 text-ink-muted">{rep.details}</p>}
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => resolveReport(rep.id, 'REVIEWED')}
                    className="rounded border border-border px-2.5 py-1 hover:border-border-strong"
                  >
                    Mark Reviewed
                  </button>
                  <button
                    type="button"
                    onClick={() => resolveReport(rep.id, 'DISMISSED')}
                    className="rounded border border-border px-2.5 py-1 text-ink-muted hover:text-ink"
                  >
                    Dismiss
                  </button>
                </div>
              </CardContent>
            </Card>
          ))}
        </section>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-ink">Reader Comments ({comments.length})</h2>
        {comments.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center text-xs text-ink-muted">No comments submitted yet.</CardContent>
          </Card>
        ) : (
          comments.map((c) => (
            <Card key={c.id}>
              <CardContent className="flex flex-wrap items-start justify-between gap-4 p-4 text-xs">
                <div className="max-w-2xl space-y-1">
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        c.status === 'APPROVED' ? 'success' : c.status === 'PENDING' ? 'warning' : 'danger'
                      }
                    >
                      {c.status}
                    </Badge>
                    <span className="font-semibold text-ink">{c.authorName}</span>
                    <span className="text-ink-faint">· {formatDate(c.createdAt)}</span>
                  </div>
                  <p className="text-ink-muted">{c.content}</p>
                  {c.post && <p className="font-mono text-[11px] text-ink-faint">Article: {c.post.title}</p>}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => moderateComment(c.id, 'APPROVED')}
                    className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 text-status-success hover:bg-subtle"
                  >
                    <Check className="h-3.5 w-3.5" /> Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => moderateComment(c.id, 'SPAM')}
                    className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 text-ink-muted hover:bg-subtle"
                  >
                    <X className="h-3.5 w-3.5" /> Spam
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteComment(c.id)}
                    className="rounded p-1.5 text-ink-faint hover:text-status-danger"
                    title="Delete comment"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </section>
    </div>
  );
}
