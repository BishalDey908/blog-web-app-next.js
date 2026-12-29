import Link from 'next/link';
import { Search } from 'lucide-react';
import { getPaginatedPosts, getSiteContext } from '@/lib/queries/public';
import { ArticleCard } from '@/components/blog/ArticleCard';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Search Articles',
  description: 'Search ethical hacking write-ups, networking guides, CVE analyses, and security tutorials.',
  robots: { index: false, follow: true },
};

export default async function SearchPage({ searchParams }) {
  const sp = await searchParams;
  const q = (sp?.q || '').trim();
  const categorySlug = sp?.category || '';
  const difficulty = sp?.difficulty || '';
  const page = Math.max(1, Number(sp?.page) || 1);

  const [{ categories }, results] = await Promise.all([
    getSiteContext(),
    q || categorySlug || difficulty
      ? getPaginatedPosts({ q, categorySlug, difficulty, page, limit: 12 })
      : Promise.resolve({ posts: [], total: 0, page: 1, totalPages: 1 }),
  ]);

  const buildPageHref = (targetPage) => {
    const qs = new URLSearchParams();
    if (q) qs.set('q', q);
    if (categorySlug) qs.set('category', categorySlug);
    if (difficulty) qs.set('difficulty', difficulty);
    if (targetPage > 1) qs.set('page', String(targetPage));
    return `/search?${qs.toString()}`;
  };

  return (
    <div className="flex flex-col">
      <div className="band-page-header border-b border-border">
        <div className="mx-auto max-w-publication px-4 pb-8 pt-10 sm:px-6 lg:px-8 lg:pt-12">
          <Breadcrumbs items={[{ label: 'Search' }]} />

          <header className="section-rule pt-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-accent-ink">Search</p>
            <h1 className="font-display mt-2 text-3xl font-bold tracking-[-0.035em] text-ink sm:text-5xl">
              Find an article
            </h1>

            <form method="GET" action="/search" className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="relative lg:col-span-2">
                <label htmlFor="search-page-q" className="sr-only">
                  Search titles, techniques, CVE IDs, or tags
                </label>
                <Search className="pointer-events-none absolute left-0 top-3 h-4 w-4 text-ink-faint" aria-hidden="true" />
                <input
                  id="search-page-q"
                  type="search"
                  name="q"
                  defaultValue={q}
                  placeholder="Titles, techniques, CVE IDs, tags..."
                  className="h-10 w-full border-b-2 border-border-strong bg-transparent pl-7 text-sm text-ink placeholder:text-ink-faint focus:border-ink focus:outline-none"
                />
              </div>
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
              <div className="flex gap-3">
                <select
                  name="difficulty"
                  defaultValue={difficulty}
                  aria-label="Filter by difficulty"
                  className="h-10 flex-1 border-b-2 border-border-strong bg-transparent text-sm text-ink focus:border-ink focus:outline-none"
                >
                  <option value="">Any Level</option>
                  <option value="BEGINNER">Foundations</option>
                  <option value="INTERMEDIATE">Intermediate</option>
                  <option value="ADVANCED">Advanced</option>
                  <option value="RESEARCH">Research</option>
                </select>
                <button
                  type="submit"
                  className="h-10 rounded-[2px] bg-ink px-5 text-xs font-bold uppercase tracking-[0.08em] text-canvas transition-colors hover:bg-accent hover:text-white"
                >
                  Go
                </button>
              </div>
            </form>
          </header>
        </div>
      </div>

      <section className="band-white section-edge flex-1 py-12">
        <div className="mx-auto max-w-publication px-4 sm:px-6 lg:px-8">

      {q || categorySlug || difficulty ? (
        <>
          <p className="mb-8 text-xs text-ink-faint">
            {results.total} {results.total === 1 ? 'result' : 'results'}
            {q ? ` for "${q}"` : ''}
          </p>
          {results.posts.length > 0 ? (
            <>
              <div className="grid gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                {results.posts.map((post, idx) => (
                  <ArticleCard key={post.id} post={post} fallbackIndex={idx} />
                ))}
              </div>
              {results.totalPages > 1 && (
                <nav aria-label="Pagination" className="mt-12 flex items-center justify-between border-t border-border pt-6">
                  <span className="text-xs text-ink-faint">
                    Page {results.page} of {results.totalPages}
                  </span>
                  <div className="flex gap-4">
                    {results.page > 1 && (
                      <Link
                        href={buildPageHref(results.page - 1)}
                        rel="prev"
                        className="border-b-2 border-ink pb-0.5 text-xs font-bold uppercase tracking-wider text-ink hover:border-accent hover:text-accent"
                      >
                        ← Previous
                      </Link>
                    )}
                    {results.page < results.totalPages && (
                      <Link
                        href={buildPageHref(results.page + 1)}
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
            <p className="py-12 text-center text-sm text-ink-muted">
              No articles matched your query. Try broader keywords.
            </p>
          )}
        </>
      ) : (
        <p className="text-sm text-ink-muted">Enter a search term or pick a filter above.</p>
      )}
        </div>
      </section>
    </div>
  );
}
