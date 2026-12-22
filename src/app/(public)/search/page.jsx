import { Search } from 'lucide-react';
import { getPaginatedPosts, getSiteContext } from '@/lib/queries/public';
import { ArticleCard } from '@/components/blog/ArticleCard';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'Search Articles',
  description: 'Search ethical hacking write-ups, CVE analyses, tools, and security tutorials.',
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

  return (
    <div className="mx-auto max-w-publication px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Search' }]} />

      <div className="mb-8 rounded-xl border border-border bg-surface p-6">
        <h1 className="text-2xl font-bold tracking-tight text-ink">Search Publication</h1>
        <form method="GET" action="/search" className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-ink-faint" />
            <input
              type="search"
              name="q"
              defaultValue={q}
              placeholder="Search titles, techniques, CVE IDs, tags..."
              className="h-9 w-full rounded-md border border-border bg-canvas pl-9 pr-3 text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
            />
          </div>
          <select
            name="category"
            defaultValue={categorySlug}
            aria-label="Filter by category"
            className="h-9 rounded-md border border-border bg-canvas px-3 text-sm text-ink focus:border-accent focus:outline-none"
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
              className="h-9 flex-1 rounded-md border border-border bg-canvas px-3 text-sm text-ink focus:border-accent focus:outline-none"
            >
              <option value="">Any Depth</option>
              <option value="BEGINNER">Foundations</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="ADVANCED">Advanced</option>
              <option value="RESEARCH">Research</option>
            </select>
            <button
              type="submit"
              className="h-9 rounded-md bg-accent px-4 text-xs font-medium text-white dark:text-slate-950"
            >
              Search
            </button>
          </div>
        </form>
      </div>

      {q || categorySlug || difficulty ? (
        <>
          <p className="mb-6 font-mono text-xs text-ink-faint">
            Found {results.total} {results.total === 1 ? 'result' : 'results'}
            {q ? ` for "${q}"` : ''}
          </p>
          {results.posts.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {results.posts.map((post) => (
                <ArticleCard key={post.id} post={post} />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-border bg-surface p-10 text-center text-sm text-ink-muted">
              No articles matched your query. Try broader keywords.
            </div>
          )}
        </>
      ) : (
        <p className="text-sm text-ink-muted">Enter a search term or pick a filter above to explore articles.</p>
      )}
    </div>
  );
}
