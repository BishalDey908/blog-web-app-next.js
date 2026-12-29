import Link from 'next/link';
import { ShieldAlert, ArrowLeft, Search } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <main className="mx-auto flex min-h-[75vh] max-w-2xl flex-col items-center justify-center px-6 py-16 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-border bg-surface text-accent">
        <ShieldAlert className="h-6 w-6" aria-hidden="true" />
      </span>
      <p className="mt-5 font-mono text-xs uppercase tracking-widest text-ink-faint">HTTP 404 — Route Not Found</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink">Target Resource Unavailable</h1>
      <p className="mt-3 text-sm leading-relaxed text-ink-muted">
        The requested article or archive path has moved, been unpublished, or does not exist.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex h-9 items-center gap-2 rounded-[2px] bg-ink px-4 text-xs font-bold uppercase tracking-wider text-canvas transition-colors hover:bg-accent hover:text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Return Home
        </Link>
        <Link
          href="/search"
          className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-surface px-4 text-xs font-medium text-ink"
        >
          <Search className="h-3.5 w-3.5" /> Search Archive
        </Link>
      </div>
    </main>
  );
}
