'use client';

import { useEffect } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function GlobalErrorPage({ error, reset }) {
  useEffect(() => {
    console.error('Application error boundary:', error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-6 py-16 text-center">
      <AlertTriangle className="h-10 w-10 text-status-danger" />
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink">Something went wrong</h1>
      <p className="mt-2 text-sm text-ink-muted">
        An unexpected error occurred while rendering this page. No sensitive details are exposed.
      </p>
      <Button className="mt-6" onClick={() => reset?.()}>
        <RotateCcw className="h-4 w-4" /> Try Again
      </Button>
    </main>
  );
}
