import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getCategoryBySlug, getPaginatedPosts } from '@/lib/queries/public';
import { ArticleCard } from '@/components/blog/ArticleCard';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { Badge } from '@/components/ui/Badge';
import { getSiteUrl } from '@/lib/utils';

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const category = await getCategoryBySlug(slug);
  if (!category) return { title: 'Category Not Found' };

  const siteUrl = getSiteUrl();
  return {
    title: category.seoTitle || category.name,
    description: category.seoDesc || category.description || `Articles filed under ${category.name}.`,
    alternates: { canonical: `${siteUrl}/category/${category.slug}` },
  };
}

export default async function CategoryArchivePage({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, Number(sp?.page) || 1);

  const [category, archive] = await Promise.all([
    getCategoryBySlug(slug),
    getPaginatedPosts({ categorySlug: slug, page, limit: 9 }),
  ]);

  if (!category) {
    notFound();
  }

  return (
    <div>
      <header className="band-dark relative overflow-hidden border-b border-white/10">
        <div aria-hidden="true" className="network-grid pointer-events-none absolute inset-0 opacity-65" />
        <div aria-hidden="true" className="mesh-hero pointer-events-none absolute inset-0 opacity-75" />

        <div className="relative mx-auto max-w-publication px-4 py-12 sm:px-6 lg:px-8">
          <div className="[&_a]:text-slate-300 [&_a:hover]:text-cyan-300 [&_span]:text-slate-400">
            <Breadcrumbs items={[{ label: 'Articles', href: '/blog' }, { label: category.name }]} />
          </div>

          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <Badge variant="dark">Topic Archive</Badge>
              <h1 className="font-display mt-3 text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
                {category.name}
              </h1>
              {category.description && (
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
                  {category.description}
                </p>
              )}
              <p className="mt-4 font-sans text-xs text-cyan-300">
                {archive.total} published {archive.total === 1 ? 'article' : 'articles'}
              </p>
            </div>
            <div className="relative aspect-[21/9] overflow-hidden rounded-xl border border-white/15 bg-slate-900 shadow-2xl shadow-black/40 lg:col-span-5">
              <Image
                src="/images/editorial/category-banner.webp"
                alt={category.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 440px"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-tr from-[#09101f]/60 via-transparent to-transparent"
              />
            </div>
          </div>
        </div>
      </header>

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
                  Page {archive.page} of {archive.totalPages}
                </span>
                <div className="flex gap-2">
                  {archive.page > 1 && (
                    <Link
                      href={`/category/${slug}?page=${archive.page - 1}`}
                      rel="prev"
                      className="rounded-md border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                    >
                      Previous
                    </Link>
                  )}
                  {archive.page < archive.totalPages && (
                    <Link
                      href={`/category/${slug}?page=${archive.page + 1}`}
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
          <div className="rounded-xl border border-border bg-surface p-12 text-center text-sm text-ink-muted">
            No published articles in this category yet.
          </div>
        )}
      </div>
    </div>
  );
}
