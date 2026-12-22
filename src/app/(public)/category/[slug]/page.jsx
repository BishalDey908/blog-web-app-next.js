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
    <div className="mx-auto max-w-publication px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Articles', href: '/blog' }, { label: category.name }]} />

      <header className="glass-panel mb-10 overflow-hidden rounded-2xl p-6 sm:p-8">
        <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <Badge variant="accent">Topic Archive</Badge>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {category.name}
            </h1>
            {category.description && (
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">{category.description}</p>
            )}
            <p className="mt-3 text-xs font-medium text-accent-ink">{archive.total} published articles</p>
          </div>
          <div className="relative aspect-[21/9] overflow-hidden rounded-xl border border-border bg-subtle lg:col-span-5">
            <Image
              src="/images/editorial/category-banner.webp"
              alt={category.name}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 440px"
              className="object-cover"
            />
          </div>
        </div>
      </header>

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
                Page {archive.page} of {archive.totalPages}
              </span>
              <div className="flex gap-2">
                {archive.page > 1 && (
                  <Link
                    href={`/category/${slug}?page=${archive.page - 1}`}
                    className="rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink"
                  >
                    Previous
                  </Link>
                )}
                {archive.page < archive.totalPages && (
                  <Link
                    href={`/category/${slug}?page=${archive.page + 1}`}
                    className="rounded-md border border-border bg-surface px-3 py-1.5 text-xs font-medium text-ink"
                  >
                    Next
                  </Link>
                )}
              </div>
            </nav>
          )}
        </>
      ) : (
        <div className="rounded-lg border border-border bg-surface p-10 text-center text-sm text-ink-muted">
          No published articles in this category yet.
        </div>
      )}
    </div>
  );
}
