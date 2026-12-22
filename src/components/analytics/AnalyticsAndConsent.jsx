'use client';

import { useEffect, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { ShieldCheck } from 'lucide-react';
import { Button } from '@/components/ui/Button';

const CONSENT_KEY = 'zt-analytics-consent';

export function AnalyticsAndConsent() {
  const [consent, setConsent] = useState(null);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    const stored = window.localStorage.getItem(CONSENT_KEY);
    if (stored === 'granted' || stored === 'declined') {
      setConsent(stored);
    } else {
      setConsent('prompt');
    }
  }, []);

  useEffect(() => {
    if (consent !== 'granted' || !pathname) return;

    let sessionId = window.sessionStorage.getItem('zt-sid');
    if (!sessionId) {
      sessionId = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem('zt-sid', sessionId);
    }

    const startMs = Date.now();

    fetch('/api/analytics/collect', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        eventType: 'PAGE_VIEW',
        path: pathname,
        referrer: document.referrer || null,
        sessionId,
        utmSource: searchParams?.get('utm_source'),
        utmMedium: searchParams?.get('utm_medium'),
        utmCampaign: searchParams?.get('utm_campaign'),
      }),
    }).catch(() => {});

    const sendEngagement = () => {
      const elapsedSec = Math.round((Date.now() - startMs) / 1000);
      if (elapsedSec < 2) return;
      const payload = JSON.stringify({
        eventType: 'ENGAGEMENT',
        path: pathname,
        sessionId,
        engagementSeconds: Math.min(3600, elapsedSec),
      });
      if (navigator.sendBeacon) {
        navigator.sendBeacon('/api/analytics/collect', new Blob([payload], { type: 'application/json' }));
      }
    };

    window.addEventListener('pagehide', sendEngagement);
    return () => {
      window.removeEventListener('pagehide', sendEngagement);
    };
  }, [consent, pathname, searchParams]);

  const choose = (val) => {
    window.localStorage.setItem(CONSENT_KEY, val);
    setConsent(val);
  };

  if (consent !== 'prompt') return null;

  return (
    <aside
      aria-label="Privacy and analytics preference"
      className="fixed bottom-4 left-4 right-4 z-40 mx-auto max-w-2xl rounded-lg border border-border bg-surface p-4 shadow-xl"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-2.5 text-xs text-ink-muted">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
          <p>
            We use privacy-first, first-party analytics (hashed identifiers, no cross-site tracking). See our{' '}
            <Link href="/privacy" className="text-accent underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => choose('declined')}>
            Decline
          </Button>
          <Button size="sm" onClick={() => choose('granted')}>
            Allow Analytics
          </Button>
        </div>
      </div>
    </aside>
  );
}
