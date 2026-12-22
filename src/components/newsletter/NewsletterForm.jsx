'use client';

import { useState } from 'react';
import { Mail, CheckCircle2 } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils';

export function NewsletterForm({ compact = false, className }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);
  const pathname = usePathname();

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

  return (
    <div className={cn('glass-panel rounded-xl p-6', compact && 'p-5', className)}>
      <div className="flex items-start gap-3">
        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-accent-soft text-accent">
          <Mail className="h-4 w-4" aria-hidden="true" />
        </span>
        <div>
          <h3 className="text-sm font-semibold text-ink">Weekly Security Dispatch</h3>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            Original vulnerability write-ups, defensive patterns, and zero-fluff engineering notes. No spam.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2 sm:flex-row">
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
          className="h-9 flex-1 rounded-md border border-border bg-canvas px-3 text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
        />
        <Button type="submit" disabled={loading} size="md">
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
