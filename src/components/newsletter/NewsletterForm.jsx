'use client';

import { useState } from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { usePathname } from 'next/navigation';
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
        <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <label htmlFor="newsletter-email-band" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email-band"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Your email address"
            className="h-11 flex-1 border-b-2 border-ink bg-transparent px-0 text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-[2px] bg-ink px-6 text-xs font-bold uppercase tracking-[0.08em] text-canvas transition-colors hover:bg-accent hover:text-white disabled:opacity-60"
          >
            {loading ? 'Sending...' : 'Subscribe'}
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </form>
        {status && (
          <p
            role="status"
            className={cn(
              'mt-3 flex items-center gap-1.5 text-xs',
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

  return (
    <div className={cn('border-t-2 border-ink bg-subtle/60 p-5', compact && 'p-5', className)}>
      <p className="text-[10.5px] font-bold uppercase tracking-[0.1em] text-accent-ink">
        Newsletter
      </p>
      <h3 className="font-display mt-1 text-base font-bold text-ink">Weekly Notes</h3>
      <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
        New security write-ups and networking guides delivered once a week.
      </p>

      <form onSubmit={handleSubmit} className="mt-4 space-y-2.5">
        <label htmlFor={`newsletter-email-${compact ? 'c' : 'f'}`} className="sr-only">
          Email address
        </label>
        <input
          id={`newsletter-email-${compact ? 'c' : 'f'}`}
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@domain.com"
          className="h-9 w-full border-b border-border-strong bg-transparent text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="h-9 w-full rounded-[2px] bg-ink text-xs font-bold uppercase tracking-[0.08em] text-canvas transition-colors hover:bg-accent hover:text-white disabled:opacity-60"
        >
          {loading ? 'Sending...' : 'Subscribe'}
        </button>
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
