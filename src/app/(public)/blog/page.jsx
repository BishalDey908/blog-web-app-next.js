import Link from 'next/link';
import { getPaginatedPosts, getSiteContext } from '@/lib/queries/public';
import { ArticleCard } from '@/components/blog/ArticleCard';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { getSiteUrl } from '@/lib/utils';

export const revalidate = 60;

export async function generateMetadata({ searchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page) || 1);
  const siteUrl = getSiteUrl();
  return {
    title: page > 1 ? `All Articles — Page ${page}` : 'All Articles',
    description: 'Complete archive of ethical hacking tutorials, vulnerability write-ups, and security research.',
    alternates: {
      canonical: page > 1 ? `${siteUrl}/blog?page=${page}` : `${siteUrl}/blog`,
    },
  };
}

export default async function BlogArchivePage({ searchParams }) {
  const params = await searchParams;
  const page = Math.max(1, Number(params?.page) || 1);
  const categorySlug = params?.category || '';
  const difficulty = params?.difficulty || '';
  const sort = params?.sort || 'latest';
  const q = params?.q || '';

  const [{ categories }, archive] = await Promise.all([
    getSiteContext(),
    getPaginatedPosts({ page, limit: 9, categorySlug, difficulty, sort, q }),
  ]);

  const buildPageHref = (targetPage) => {
    const sp = new URLSearchParams();
    if (categorySlug) sp.set('category', categorySlug);
    if (difficulty) sp.set('difficulty', difficulty);
    if (sort && sort !== 'latest') sp.set('sort', sort);
    if (q) sp.set('q', q);
    if (targetPage > 1) sp.set('page', String(targetPage));
    const qs = sp.toString();
    return qs ? `/blog?${qs}` : '/blog';
  };

  return (
    <div className="mx-auto max-w-publication px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Articles' }]} />

      <div className="mb-8 border-b border-border pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-ink">Research &amp; Technical Archive</h1>
        <p className="mt-2 max-w-2xl text-sm text-ink-muted">
          Filter articles by security domain, technical depth, or publication order.
        </p>

        <form method="GET" action="/blog" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <input
            type="search"
            name="q"
            defaultValue={q}
            placeholder="Filter by keyword..."
            className="h-9 rounded-md border border-border bg-surface px-3 text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none lg:col-span-2"
          />
          <select
            name="category"
            defaultValue={categorySlug}
            aria-label="Filter by category"
            className="h-9 rounded-md border border-border bg-surface px-3 text-sm text-ink focus:border-accent focus:outline-none"
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
          <select
            name="difficulty"
            defaultValue={difficulty}
            aria-label="Filter by difficulty"
            className="h-9 rounded-md border border-border bg-surface px-3 text-sm text-ink focus:border-accent focus:outline-none"
          >
            <option value="">All Levels</option>
            <option value="BEGINNER">Foundations</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="ADVANCED">Advanced</option>
            <option value="RESEARCH">Research</option>
          </select>
          <div className="flex gap-2">
            <select
              name="sort"
              defaultValue={sort}
              aria-label="Sort articles"
              className="h-9 flex-1 rounded-md border border-border bg-surface px-3 text-sm text-ink focus:border-accent focus:outline-none"
            >
              <option value="latest">Latest</option>
              <option value="popular">Most Read</option>
              <option value="updated">Recently Updated</option>
            </select>
            <button
              type="submit"
              className="h-9 rounded-md bg-accent px-4 text-xs font-medium text-white hover:bg-accent-hover dark:text-slate-950"
            >
              Apply
            </button>
          </div>
        </form>
      </div>

      {archive.posts.length > 0 ? (
        <>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {archive.posts.map((post) => (
              <ArticleCard key={post.id} post={post} />
            ))}
          </div>

          {archive.totalPages > 1 && (
            <nav aria-label="Pagination" className="mt-10 flex items-center justify-between border-t border-border pt-6">
              <span className="font-mono text-xs text-ink-faint">
                Page {archive.page} of {archive.totalPages} ({archive.total} articles)
              </span>
              <div className="flex items-center gap-2">
                {archive.page > 1 && (
                  <Link
                    href={buildPageHref(archive.page - 1)}
                    rel="prev"
                    className="rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:border-border-strong"
                  >
                    Previous
                  </Link>
                )}
                {archive.page < archive.totalPages && (
                  <Link
                    href={buildPageHref(archive.page + 1)}
                    rel="next"
                    className="rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:border-border-strong"
                  >
                    Next
                  </Link>
                )}
              </div>
            </nav>
          )}
        </>
      ) : (
        <div className="rounded-lg border border-border bg-surface p-10 text-center">
          <p className="text-sm font-medium text-ink">No matching articles found.</p>
          <p className="mt-1 text-xs text-ink-muted">Try adjusting your search query or clearing filters.</p>
          <Link href="/blog" className="mt-4 inline-block text-xs font-medium text-accent hover:underline">
            Reset filters
          </Link>
        </div>
      )}
    </div>
  );
}
