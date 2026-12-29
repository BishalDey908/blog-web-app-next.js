import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getTagBySlug, getPaginatedPosts } from '@/lib/queries/public';
import { ArticleCard } from '@/components/blog/ArticleCard';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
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
    <div className="mx-auto max-w-publication px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <Breadcrumbs items={[{ label: 'Articles', href: '/blog' }, { label: `#${tag.name}` }]} />

      <header className="section-rule mb-10 border-b border-border pb-6 pt-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-accent-ink">Tag</p>
        <h1 className="font-display mt-2 text-3xl font-bold tracking-[-0.035em] text-ink sm:text-5xl">
          #{tag.name}
        </h1>
        {tag.description && <p className="mt-2 max-w-2xl text-sm text-ink-muted">{tag.description}</p>}
        <p className="mt-3 text-xs text-ink-faint">
          {archive.total} {archive.total === 1 ? 'story' : 'stories'}
        </p>
      </header>

      {archive.posts.length > 0 ? (
        <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
          {archive.posts.map((post, idx) => (
            <ArticleCard key={post.id} post={post} fallbackIndex={idx} />
          ))}
        </div>
      ) : (
        <p className="py-12 text-sm text-ink-muted">No published articles with this tag yet.</p>
      )}

      {archive.totalPages > 1 && (
        <nav aria-label="Pagination" className="mt-12 flex items-center justify-between border-t border-border pt-6">
          <span className="text-xs text-ink-faint">
            Page {archive.page} of {archive.totalPages}
          </span>
          <div className="flex gap-4">
            {archive.page > 1 && (
              <Link
                href={`/tag/${slug}?page=${archive.page - 1}`}
                rel="prev"
                className="border-b-2 border-ink pb-0.5 text-xs font-bold uppercase tracking-wider text-ink hover:border-accent hover:text-accent"
              >
                ← Previous
              </Link>
            )}
            {archive.page < archive.totalPages && (
              <Link
                href={`/tag/${slug}?page=${archive.page + 1}`}
                rel="next"
                className="border-b-2 border-ink pb-0.5 text-xs font-bold uppercase tracking-wider text-ink hover:border-accent hover:text-accent"
              >
                Next →
              </Link>
            )}
          </div>
        </nav>
      )}
    </div>
  );
}
