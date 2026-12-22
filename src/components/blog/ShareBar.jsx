'use client';

import { useState } from 'react';
import { Check, Flag, Link2, Linkedin, Share2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Select, Textarea, Input } from '@/components/ui/Input';
import { useToast } from '@/components/ui/Toast';

export function ShareBar({ postId, title, url, sidebar = false }) {
  const [copied, setCopied] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [reason, setReason] = useState('INACCURATE_TECHNICAL_INFO');
  const [details, setDetails] = useState('');
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { toast } = useToast();

  const encodedUrl = encodeURIComponent(url);
  const encodedTitle = encodeURIComponent(title);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast({ title: 'Article URL copied', variant: 'success' });
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast({ title: 'Failed to copy URL', variant: 'error' });
    }
  };

  const submitReport = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ postId, reason, details, reporterEmail: email }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: 'Report failed', description: data.error, variant: 'error' });
      } else {
        toast({ title: 'Report submitted', description: data.message, variant: 'success' });
        setReportOpen(false);
        setDetails('');
      }
    } catch {
      toast({ title: 'Network error', variant: 'error' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className={sidebar ? 'space-y-3' : 'flex flex-wrap items-center gap-2'}>
        {sidebar && <h3 className="text-sm font-semibold text-ink">Share This Post</h3>}

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={copyLink}
            title="Copy article link"
            aria-label="Copy article link"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-subtle/50 text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
          >
            {copied ? <Check className="h-4 w-4 text-status-success" /> : <Link2 className="h-4 w-4" />}
          </button>

          <a
            href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            title="Share on X"
            aria-label="Share on X"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-subtle/50 text-xs font-bold text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
          >
            𝕏
          </a>

          <a
            href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            title="Share on LinkedIn"
            aria-label="Share on LinkedIn"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-subtle/50 text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
          >
            <Linkedin className="h-4 w-4" />
          </a>

          <a
            href={`https://news.ycombinator.com/submitlink?u=${encodedUrl}&t=${encodedTitle}`}
            target="_blank"
            rel="noopener noreferrer"
            title="Share on Hacker News"
            aria-label="Share on Hacker News"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-subtle/50 text-xs font-bold text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
          >
            <Share2 className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={() => setReportOpen(true)}
            title="Report technical issue"
            aria-label="Report technical issue"
            className="ml-auto inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-subtle/40 px-2.5 text-[11px] text-ink-faint transition-colors hover:border-border-strong hover:text-ink"
          >
            <Flag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Report</span>
          </button>
        </div>
      </div>

      <Modal
        open={reportOpen}
        onClose={() => setReportOpen(false)}
        title="Report Content or Technical Issue"
        description="Flag inaccurate technical details, broken PoCs, or policy concerns for editorial review."
      >
        <form onSubmit={submitReport} className="space-y-4">
          <Select label="Reason" value={reason} onChange={(e) => setReason(e.target.value)}>
            <option value="INACCURATE_TECHNICAL_INFO">Inaccurate technical information</option>
            <option value="OUTDATED_EXPLOIT">Outdated advisory or broken fix</option>
            <option value="SPAM_ABUSE">Spam or abuse</option>
            <option value="COPYRIGHT">Copyright / attribution issue</option>
            <option value="OTHER">Other</option>
          </Select>
          <Textarea
            label="Details (optional)"
            rows={3}
            value={details}
            onChange={(e) => setDetails(e.target.value)}
            placeholder="Describe the section or technical issue..."
          />
          <Input
            label="Your Email (optional)"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="security@domain.com"
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setReportOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Report'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
