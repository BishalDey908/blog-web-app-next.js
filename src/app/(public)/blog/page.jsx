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
    description: 'Complete archive of ethical hacking tutorials, networking deep dives, vulnerability write-ups, and security research.',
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
    <div>
      {/* Dark Editorial Archive Header */}
      <div className="band-dark relative overflow-hidden border-b border-white/10">
        <div aria-hidden="true" className="network-grid pointer-events-none absolute inset-0 opacity-65" />
        <div aria-hidden="true" className="mesh-hero pointer-events-none absolute inset-0 opacity-70" />

        <div className="relative mx-auto max-w-publication px-4 py-12 sm:px-6 lg:px-8">
          <div className="[&_a]:text-slate-300 [&_a:hover]:text-cyan-300 [&_span]:text-slate-400">
            <Breadcrumbs items={[{ label: 'Articles' }]} />
          </div>
          <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.06em] text-cyan-300">
            Publication Archive
          </span>
          <h1 className="font-display mt-2 text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
            Research, Networking &amp; Technical Archive
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm text-slate-300">
            Filter articles by cybersecurity domain, technical depth, or publication order.
          </p>

          <form method="GET" action="/blog" className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            <label htmlFor="archive-search-q" className="sr-only">
              Filter articles by keyword
            </label>
            <input
              id="archive-search-q"
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Filter by keyword..."
              className="h-10 rounded-md border border-white/15 bg-white/10 px-3 text-sm text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none lg:col-span-2"
            />
            <select
              name="category"
              defaultValue={categorySlug}
              aria-label="Filter by category"
              className="h-10 rounded-md border border-white/15 bg-[#0f172a] px-3 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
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
              className="h-10 rounded-md border border-white/15 bg-[#0f172a] px-3 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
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
                className="h-10 flex-1 rounded-md border border-white/15 bg-[#0f172a] px-3 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
              >
                <option value="latest">Latest</option>
                <option value="popular">Most Read</option>
                <option value="updated">Recently Updated</option>
              </select>
              <button
                type="submit"
                className="h-10 rounded-md bg-blue-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
              >
                Apply
              </button>
            </div>
          </form>
        </div>
      </div>

      <div className="mx-auto max-w-publication px-4 py-12 sm:px-6 lg:px-8">
        {archive.posts.length > 0 ? (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {archive.posts.map((post, idx) => (
                <ArticleCard key={post.id} post={post} fallbackIndex={idx} />
              ))}
            </div>

            {archive.totalPages > 1 && (
              <nav aria-label="Pagination" className="mt-12 flex items-center justify-between border-t border-border pt-6">
                <span className="font-sans text-xs text-ink-faint">
                  Page {archive.page} of {archive.totalPages} ({archive.total} articles)
                </span>
                <div className="flex items-center gap-2">
                  {archive.page > 1 && (
                    <Link
                      href={buildPageHref(archive.page - 1)}
                      rel="prev"
                      className="rounded-md border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                    >
                      Previous
                    </Link>
                  )}
                  {archive.page < archive.totalPages && (
                    <Link
                      href={buildPageHref(archive.page + 1)}
                      rel="next"
                      className="rounded-md border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                    >
                      Next
                    </Link>
                  )}
                </div>
              </nav>
            )}
          </>
        ) : (
          <div className="rounded-xl border border-border bg-surface p-12 text-center">
            <p className="font-display text-base font-bold text-ink">No matching articles found.</p>
            <p className="mt-1 text-xs text-ink-muted">Try adjusting your search query or clearing filters.</p>
            <Link href="/blog" className="mt-4 inline-block text-xs font-semibold text-accent hover:underline">
              Reset filters
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
