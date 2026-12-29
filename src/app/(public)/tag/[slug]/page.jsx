import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTagBySlug, getPaginatedPosts } from '@/lib/queries/public';
import { ArticleCard } from '@/components/blog/ArticleCard';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { Badge } from '@/components/ui/Badge';
import { getSiteUrl } from '@/lib/utils';

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const tag = await getTagBySlug(slug);
  if (!tag) return { title: 'Tag Not Found' };

  const siteUrl = getSiteUrl();
  return {
    title: `#${tag.name} Articles`,
    description: tag.description || `Cybersecurity research and tutorials tagged with ${tag.name}.`,
    alternates: { canonical: `${siteUrl}/tag/${tag.slug}` },
  };
}

export default async function TagArchivePage({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, Number(sp?.page) || 1);

  const [tag, archive] = await Promise.all([
    getTagBySlug(slug),
    getPaginatedPosts({ tagSlug: slug, page, limit: 9 }),
  ]);

  if (!tag) {
    notFound();
  }

  return (
    <div>
      <header className="band-dark relative overflow-hidden border-b border-white/10">
        <div aria-hidden="true" className="network-grid pointer-events-none absolute inset-0 opacity-65" />
        <div aria-hidden="true" className="mesh-hero pointer-events-none absolute inset-0 opacity-70" />

        <div className="relative mx-auto max-w-publication px-4 py-12 sm:px-6 lg:px-8">
          <div className="[&_a]:text-slate-300 [&_a:hover]:text-cyan-300 [&_span]:text-slate-400">
            <Breadcrumbs items={[{ label: 'Articles', href: '/blog' }, { label: `#${tag.name}` }]} />
          </div>
          <Badge variant="dark">Tag Archive</Badge>
          <h1 className="font-display mt-3 text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
            #{tag.name}
          </h1>
          {tag.description && (
            <p className="mt-2 max-w-2xl text-sm text-slate-300">{tag.description}</p>
          )}
          <p className="mt-3 font-mono text-xs text-cyan-300">
            {archive.total} published {archive.total === 1 ? 'article' : 'articles'}
          </p>
        </div>
      </header>

      <div className="mx-auto max-w-publication px-4 py-12 sm:px-6 lg:px-8">
        {archive.posts.length > 0 ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {archive.posts.map((post, idx) => (
              <ArticleCard key={post.id} post={post} fallbackIndex={idx} />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-border bg-surface p-12 text-center text-sm text-ink-muted">
            No published articles with this tag yet.
          </div>
        )}

        {archive.totalPages > 1 && (
          <nav aria-label="Pagination" className="mt-12 flex items-center justify-between border-t border-border pt-6">
            <span className="font-mono text-xs text-ink-faint">
              Page {archive.page} of {archive.totalPages}
            </span>
            <div className="flex gap-2">
              {archive.page > 1 && (
                <Link
                  href={`/tag/${slug}?page=${archive.page - 1}`}
                  rel="prev"
                  className="rounded-md border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                >
                  Previous
                </Link>
              )}
              {archive.page < archive.totalPages && (
                <Link
                  href={`/tag/${slug}?page=${archive.page + 1}`}
                  rel="next"
                  className="rounded-md border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                >
                  Next
                </Link>
              )}
            </div>
          </nav>
        )}
      </div>
    </div>
  );
}
