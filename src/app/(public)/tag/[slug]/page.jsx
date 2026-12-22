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
    <div className="mx-auto max-w-publication px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Articles', href: '/blog' }, { label: `#${tag.name}` }]} />

      <header className="mb-8 border-b border-border pb-6">
        <Badge variant="neutral">TAG ARCHIVE</Badge>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink">#{tag.name}</h1>
        {tag.description && <p className="mt-2 max-w-2xl text-sm text-ink-muted">{tag.description}</p>}
        <p className="mt-3 font-mono text-xs text-ink-faint">{archive.total} articles</p>
      </header>

      {archive.posts.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {archive.posts.map((post) => (
            <ArticleCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <div className="rounded-lg border border-border bg-surface p-10 text-center text-sm text-ink-muted">
          No published articles with this tag yet.
        </div>
      )}

      {archive.totalPages > 1 && (
        <nav aria-label="Pagination" className="mt-10 flex justify-end gap-2">
          {archive.page > 1 && (
            <Link
              href={`/tag/${slug}?page=${archive.page - 1}`}
              className="rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink"
            >
              Previous
            </Link>
          )}
          {archive.page < archive.totalPages && (
            <Link
              href={`/tag/${slug}?page=${archive.page + 1}`}
              className="rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink"
            >
              Next
            </Link>
          )}
        </nav>
      )}
    </div>
  );
}
