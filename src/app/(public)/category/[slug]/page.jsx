import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getCategoryBySlug, getPaginatedPosts } from '@/lib/queries/public';
import { ArticleCard } from '@/components/blog/ArticleCard';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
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
    <div className="flex flex-col">
      <div className="band-page-header border-b border-border">
        <div className="mx-auto max-w-publication px-4 pb-8 pt-10 sm:px-6 lg:px-8 lg:pt-12">
          <Breadcrumbs items={[{ label: 'Articles', href: '/blog' }, { label: category.name }]} />

          <header className="section-rule grid gap-8 pt-4 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-accent-ink">
                Topic
              </p>
              <h1 className="font-display mt-2 text-3xl font-bold tracking-[-0.035em] text-ink sm:text-5xl">
                {category.name}
              </h1>
              {category.description && (
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-muted">
                  {category.description}
                </p>
              )}
              <p className="mt-4 text-xs font-medium text-ink-faint">
                {archive.total} {archive.total === 1 ? 'story' : 'stories'}
              </p>
            </div>

            <div className="relative aspect-[21/9] overflow-hidden bg-subtle lg:col-span-5">
              <Image
                src="/images/editorial/category-banner.webp"
                alt={category.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 480px"
                className="object-cover"
              />
            </div>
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
                Page {archive.page} of {archive.totalPages}
              </span>
              <div className="flex gap-4">
                {archive.page > 1 && (
                  <Link
                    href={`/category/${slug}?page=${archive.page - 1}`}
                    rel="prev"
                    className="border-b-2 border-ink pb-0.5 text-xs font-bold uppercase tracking-wider text-ink hover:border-accent hover:text-accent"
                  >
                    ← Previous
                  </Link>
                )}
                {archive.page < archive.totalPages && (
                  <Link
                    href={`/category/${slug}?page=${archive.page + 1}`}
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
        <p className="py-12 text-sm text-ink-muted">No published articles in this topic yet.</p>
      )}
        </div>
      </section>
    </div>
  );
}
