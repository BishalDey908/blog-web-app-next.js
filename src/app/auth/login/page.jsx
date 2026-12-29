'use client';

import { Suspense, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { Lock, Shield } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';

function LoginForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get('next') || '/admin';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Authentication failed.');
        return;
      }
      const normalizedNext =
        nextPath.startsWith('/') &&
        !nextPath.startsWith('//') &&
        nextPath !== '/admin/login' &&
        nextPath !== '/auth/login' &&
        nextPath !== '/login'
          ? nextPath
          : '/admin';
      router.push(normalizedNext);
      router.refresh();
    } catch {
      setError('Unable to reach authentication service.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md">
      <CardContent className="p-7">
        <div className="mb-6 flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-subtle text-accent">
            <Shield className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-ink">Editorial Console Sign In</h1>
            <p className="text-xs text-ink-muted">Protected RBAC workspace</p>
          </div>
        </div>

        {error && (
          <div role="alert" className="mb-4 rounded-md border border-status-danger/30 bg-red-500/10 px-3 py-2 text-xs text-status-danger">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            label="Email Address"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@zerotrace.local"
          />
          <Input
            label="Password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••••••"
          />
          <Button type="submit" disabled={loading} className="w-full">
            <Lock className="h-4 w-4" aria-hidden="true" />
            {loading ? 'Verifying session...' : 'Sign In'}
          </Button>
        </form>

        <div className="mt-6 border-t border-border pt-4 text-center">
          <Link href="/" className="text-xs text-ink-muted hover:text-ink">
            &larr; Return to public publication
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-canvas px-4 py-12">
      <Suspense fallback={<div className="text-xs text-ink-muted">Loading login...</div>}>
        <LoginForm />
      </Suspense>
    </main>
  );
}
