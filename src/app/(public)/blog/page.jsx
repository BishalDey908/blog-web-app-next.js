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
    description: 'Complete archive of ethical hacking tutorials, networking guides, and security write-ups.',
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
    <div className="flex flex-col">
      <div className="band-page-header border-b border-border">
        <div className="mx-auto max-w-publication px-4 pb-8 pt-10 sm:px-6 lg:px-8 lg:pt-12">
          <Breadcrumbs items={[{ label: 'Articles' }]} />

          <header className="section-rule pt-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-accent-ink">
              Archive
            </p>
            <h1 className="font-display mt-2 text-3xl font-bold tracking-[-0.035em] text-ink sm:text-5xl">
              All Articles
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm text-ink-muted">
              Filter cybersecurity write-ups, networking guides, and tutorials by topic or depth.
            </p>

            <form method="GET" action="/blog" className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              <label htmlFor="archive-search-q" className="sr-only">
                Filter articles by keyword
              </label>
              <input
                id="archive-search-q"
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Keyword..."
                className="h-10 border-b-2 border-border-strong bg-transparent text-sm text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none lg:col-span-2"
              />
              <select
                name="category"
                defaultValue={categorySlug}
                aria-label="Filter by category"
                className="h-10 border-b-2 border-border-strong bg-transparent text-sm text-ink focus:border-ink focus:outline-none"
              >
                <option value="">All Topics</option>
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
                className="h-10 border-b-2 border-border-strong bg-transparent text-sm text-ink focus:border-ink focus:outline-none"
              >
                <option value="">All Levels</option>
                <option value="BEGINNER">Foundations</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
                <option value="RESEARCH">Research</option>
              </select>
              <div className="flex gap-3">
                <select
                  name="sort"
                  defaultValue={sort}
                  aria-label="Sort articles"
                  className="h-10 flex-1 border-b-2 border-border-strong bg-transparent text-sm text-ink focus:border-ink focus:outline-none"
                >
                  <option value="latest">Latest</option>
                  <option value="popular">Most Read</option>
                  <option value="updated">Updated</option>
                </select>
                <button
                  type="submit"
                  className="h-10 rounded-[2px] bg-ink px-5 text-xs font-bold uppercase tracking-[0.08em] text-canvas transition-colors hover:bg-accent hover:text-white"
                >
                  Apply
                </button>
              </div>
            </form>
          </header>
        </div>
      </div>

      <section className="band-white section-edge flex-1 py-12">
        <div className="mx-auto max-w-publication px-4 sm:px-6 lg:px-8">

      {archive.posts.length > 0 ? (
        <>
          <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
            {archive.posts.map((post, idx) => (
              <ArticleCard key={post.id} post={post} fallbackIndex={idx} />
            ))}
          </div>

          {archive.totalPages > 1 && (
            <nav aria-label="Pagination" className="mt-12 flex items-center justify-between border-t border-border pt-6">
              <span className="text-xs text-ink-faint">
                Page {archive.page} of {archive.totalPages} ({archive.total} stories)
              </span>
              <div className="flex items-center gap-4">
                {archive.page > 1 && (
                  <Link
                    href={buildPageHref(archive.page - 1)}
                    rel="prev"
                    className="border-b-2 border-ink pb-0.5 text-xs font-bold uppercase tracking-wider text-ink hover:border-accent hover:text-accent"
                  >
                    ← Previous
                  </Link>
                )}
                {archive.page < archive.totalPages && (
                  <Link
                    href={buildPageHref(archive.page + 1)}
                    rel="next"
                    className="border-b-2 border-ink pb-0.5 text-xs font-bold uppercase tracking-wider text-ink hover:border-accent hover:text-accent"
                  >
                    Next →
                  </Link>
                )}
              </div>
            </nav>
          )}
        </>
      ) : (
        <div className="py-16 text-center">
          <p className="font-display text-lg font-bold text-ink">No matching articles found.</p>
          <p className="mt-1 text-sm text-ink-muted">Try another search term or clear filters.</p>
          <Link href="/blog" className="mt-4 inline-block text-xs font-bold uppercase tracking-wider text-accent-ink hover:underline">
            Reset filters
          </Link>
        </div>
      )}
        </div>
      </section>
    </div>
  );
}
