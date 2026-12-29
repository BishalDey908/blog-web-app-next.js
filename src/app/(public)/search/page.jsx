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
    <div>
      <header className="band-dark relative overflow-hidden border-b border-white/10">
        <div aria-hidden="true" className="network-grid pointer-events-none absolute inset-0 opacity-65" />
        <div aria-hidden="true" className="mesh-hero pointer-events-none absolute inset-0 opacity-70" />

        <div className="relative mx-auto max-w-publication px-4 py-12 sm:px-6 lg:px-8">
          <div className="[&_a]:text-slate-300 [&_a:hover]:text-cyan-300 [&_span]:text-slate-400">
            <Breadcrumbs items={[{ label: 'Search' }]} />
          </div>

          <span className="font-sans text-[10px] font-semibold uppercase tracking-[0.06em] text-cyan-300">
            Index Query
          </span>
          <h1 className="font-display mt-2 text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
            Search Publication
          </h1>

          <form method="GET" action="/search" className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="relative lg:col-span-2">
              <label htmlFor="search-page-q" className="sr-only">
                Search titles, techniques, CVE IDs, or tags
              </label>
              <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" aria-hidden="true" />
              <input
                id="search-page-q"
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Search titles, techniques, CVE IDs, tags..."
                className="h-10 w-full rounded-md border border-white/15 bg-white/10 pl-9 pr-3 text-sm text-white placeholder:text-slate-400 focus:border-cyan-400 focus:outline-none"
              />
            </div>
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
            <div className="flex gap-2">
              <select
                name="difficulty"
                defaultValue={difficulty}
                aria-label="Filter by difficulty"
                className="h-10 flex-1 rounded-md border border-white/15 bg-[#0f172a] px-3 text-sm text-slate-100 focus:border-cyan-400 focus:outline-none"
              >
                <option value="">Any Depth</option>
                <option value="BEGINNER">Foundations</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="ADVANCED">Advanced</option>
                <option value="RESEARCH">Research</option>
              </select>
              <button
                type="submit"
                className="h-10 rounded-md bg-blue-600 px-5 text-xs font-semibold text-white transition-colors hover:bg-blue-500"
              >
                Search
              </button>
            </div>
          </form>
        </div>
      </header>

      <div className="mx-auto max-w-publication px-4 py-12 sm:px-6 lg:px-8">
        {q || categorySlug || difficulty ? (
          <>
            <p className="mb-6 font-sans text-xs text-ink-faint">
              Found {results.total} {results.total === 1 ? 'result' : 'results'}
              {q ? ` for "${q}"` : ''}
            </p>
            {results.posts.length > 0 ? (
              <>
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {results.posts.map((post, idx) => (
                    <ArticleCard key={post.id} post={post} fallbackIndex={idx} />
                  ))}
                </div>
                {results.totalPages > 1 && (
                  <nav aria-label="Pagination" className="mt-12 flex items-center justify-between border-t border-border pt-6">
                    <span className="font-sans text-xs text-ink-faint">
                      Page {results.page} of {results.totalPages}
                    </span>
                    <div className="flex gap-2">
                      {results.page > 1 && (
                        <Link
                          href={buildPageHref(results.page - 1)}
                          rel="prev"
                          className="rounded-md border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:border-accent hover:text-accent"
                        >
                          Previous
                        </Link>
                      )}
                      {results.page < results.totalPages && (
                        <Link
                          href={buildPageHref(results.page + 1)}
                          rel="next"
                          className="rounded-md border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink hover:border-accent hover:text-accent"
                        >
                          Next
                        </Link>
                      )}
                    </div>
                  </nav>
                )}
              </>
            ) : (
              <div className="rounded-xl border border-border bg-surface p-12 text-center text-sm text-ink-muted">
                No articles matched your query. Try broader keywords.
              </div>
            )}
          </>
        ) : (
          <p className="text-sm text-ink-muted">
            Enter a search term or pick a filter above to explore articles.
          </p>
        )}
      </div>
    </div>
  );
}
