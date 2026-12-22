import Link from 'next/link';
import { Plus, ExternalLink, Edit } from 'lucide-react';
import prisma from '@/lib/prisma';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const STATUS_BADGE = {
  PUBLISHED: 'success',
  DRAFT: 'neutral',
  SCHEDULED: 'warning',
  ARCHIVED: 'danger',
};

export default async function AdminPostsListPage({ searchParams }) {
  const sp = await searchParams;
  const status = sp?.status || '';
  const q = (sp?.q || '').trim();

  const where = {};
  if (status && ['DRAFT', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED'].includes(status)) {
    where.status = status;
  }
  if (q) {
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { slug: { contains: q, mode: 'insensitive' } },
    ];
  }

  const posts = await prisma.post.findMany({
    where,
    orderBy: { updatedAt: 'desc' },
    include: {
      category: { select: { name: true } },
      author: { select: { displayName: true } },
      seo: { select: { auditScore: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Articles &amp; Drafts</h1>
          <p className="text-xs text-ink-muted">Create, schedule, preview, duplicate, and publish security research.</p>
        </div>
        <Link
          href="/admin/posts/new"
          className="inline-flex h-9 items-center gap-1.5 rounded-md bg-accent px-4 text-xs font-medium text-white dark:text-slate-950"
        >
          <Plus className="h-4 w-4" /> New Article
        </Link>
      </div>

      <form method="GET" action="/admin/posts" className="flex flex-wrap gap-3">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="Search title or slug..."
          className="h-9 flex-1 rounded-md border border-border bg-surface px-3 text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
        />
        <select
          name="status"
          defaultValue={status}
          className="h-9 rounded-md border border-border bg-surface px-3 text-sm text-ink"
        >
          <option value="">All Statuses</option>
          <option value="PUBLISHED">Published</option>
          <option value="DRAFT">Draft</option>
          <option value="SCHEDULED">Scheduled</option>
          <option value="ARCHIVED">Archived</option>
        </select>
        <button
          type="submit"
          className="h-9 rounded-md border border-border bg-surface px-4 text-xs font-medium text-ink hover:border-border-strong"
        >
          Filter
        </button>
      </form>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-subtle/50 font-mono text-[11px] uppercase text-ink-faint">
              <tr>
                <th className="px-4 py-3">Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Views</th>
                <th className="px-4 py-3">Updated</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-subtle/30">
                  <td className="px-4 py-3.5">
                    <Link href={`/admin/posts/${post.id}`} className="font-semibold text-ink hover:text-accent">
                      {post.title}
                    </Link>
                    <p className="mt-0.5 font-mono text-[11px] text-ink-faint">/{post.slug}</p>
                  </td>
                  <td className="px-4 py-3.5 text-ink-muted">{post.category?.name}</td>
                  <td className="px-4 py-3.5">
                    <Badge variant={STATUS_BADGE[post.status] || 'neutral'}>{post.status}</Badge>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-ink-muted">{post.viewCount}</td>
                  <td className="px-4 py-3.5 text-ink-faint">{formatDate(post.updatedAt)}</td>
                  <td className="px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-2">
                      <Link
                        href={`/admin/posts/${post.id}`}
                        className="inline-flex items-center gap-1 rounded border border-border px-2.5 py-1 text-ink hover:border-border-strong"
                      >
                        <Edit className="h-3 w-3" /> Edit
                      </Link>
                      {post.status === 'PUBLISHED' && (
                        <Link
                          href={`/blog/${post.slug}`}
                          target="_blank"
                          aria-label="Open live article"
                          className="rounded border border-border p-1 text-ink-muted hover:text-ink"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {posts.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-ink-muted">
                    No articles found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
