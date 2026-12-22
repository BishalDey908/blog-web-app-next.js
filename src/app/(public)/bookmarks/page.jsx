'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bookmark, Clock } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { formatDate } from '@/lib/utils';

export default function BookmarksPage() {
  const [bookmarks, setBookmarks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/bookmarks')
      .then((r) => r.json())
      .then((data) => setBookmarks(data.bookmarks || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Saved Articles' }]} />

      <div className="mb-8 flex items-center gap-3 border-b border-border pb-5">
        <Bookmark className="h-6 w-6 text-accent" />
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Saved Reading List</h1>
          <p className="text-xs text-ink-muted">Articles you bookmarked for offline or follow-up study.</p>
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      ) : bookmarks.length === 0 ? (
        <div className="rounded-lg border border-border bg-surface p-10 text-center">
          <p className="text-sm font-medium text-ink">Your reading list is empty.</p>
          <p className="mt-1 text-xs text-ink-muted">Click &ldquo;Save&rdquo; on any article to bookmark it here.</p>
          <Link href="/blog" className="mt-4 inline-block text-xs font-medium text-accent hover:underline">
            Browse articles
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookmarks.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="block rounded-lg border border-border bg-surface p-5 transition-colors hover:border-border-strong"
            >
              <div className="mb-2 flex items-center gap-2">
                {post.category && <Badge variant="accent">{post.category.name}</Badge>}
                <span className="inline-flex items-center gap-1 font-mono text-xs text-ink-faint">
                  <Clock className="h-3 w-3" /> {post.readingTimeMinutes} min
                </span>
              </div>
              <h2 className="text-lg font-semibold text-ink">{post.title}</h2>
              {post.excerpt && <p className="mt-1 text-xs text-ink-muted">{post.excerpt}</p>}
              <p className="mt-2 font-mono text-[11px] text-ink-faint">
                {post.author?.displayName} · {formatDate(post.publishedAt)}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
