'use client';

import { useState } from 'react';
import { ArrowRight, CheckCircle2, Mail } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export function NewsletterForm({ compact = false, variant = 'default', className }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const pathname = usePathname();
  const isBand = variant === 'band';

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setStatus(null);

    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, sourcePath: pathname || '/' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: 'error', text: data.error || 'Subscription failed.' });
      } else {
        setStatus({ type: 'success', text: data.message });
        setEmail('');
      }
    } catch {
      setStatus({ type: 'error', text: 'Network error. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  if (isBand) {
    return (
      <div className={cn('w-full', className)}>
        <form onSubmit={handleSubmit} className="flex flex-col gap-2.5 sm:flex-row">
          <label htmlFor="newsletter-email-band" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email-band"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="engineer@company.com"
            className="h-11 flex-1 rounded-md border border-white/20 bg-white/10 px-4 text-sm text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-md bg-blue-600 px-6 text-sm font-semibold text-white transition-colors hover:bg-blue-500 disabled:opacity-60"
          >
            {loading ? 'Subscribing...' : 'Subscribe Free'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
        {status && (
          <p
            role="status"
            className={cn(
              'mt-3 flex items-center gap-1.5 text-xs',
              status.type === 'success' ? 'text-emerald-300' : 'text-rose-300'
            )}
          >
            {status.type === 'success' && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
            {status.text}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className={cn('glass-panel rounded-xl p-6', compact && 'p-5', className)}>
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-accent/20 bg-accent-soft text-accent">
          <Mail className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-signal">
            Weekly Briefing
          </span>
          <h3 className="font-display text-sm font-bold text-ink">Rootcause Security Dispatch</h3>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            Vulnerability write-ups, networking deep dives, and practical defense guides. Zero spam.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2">
        <label htmlFor={`newsletter-email-${compact ? 'c' : 'f'}`} className="sr-only">
          Email address
        </label>
        <input
          id={`newsletter-email-${compact ? 'c' : 'f'}`}
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="researcher@domain.com"
          className="h-9 w-full rounded-md border border-border bg-canvas px-3 text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
        />
        <Button type="submit" disabled={loading} size="md" className="w-full">
          {loading ? 'Subscribing...' : 'Subscribe'}
        </Button>
      </form>

      {status && (
        <p
          role="status"
          className={cn(
            'mt-2.5 flex items-center gap-1.5 text-xs',
            status.type === 'success' ? 'text-status-success' : 'text-status-danger'
          )}
        >
          {status.type === 'success' && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
          {status.text}
        </p>
      )}
    </div>
  );
}
