import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getAuthorBySlug, getPaginatedPosts } from '@/lib/queries/public';
import { ArticleCard } from '@/components/blog/ArticleCard';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { getSiteUrl } from '@/lib/utils';

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const author = await getAuthorBySlug(slug);
  if (!author) return { title: 'Author Not Found' };

  const siteUrl = getSiteUrl();
  return {
    title: `${author.displayName} — Author Profile`,
    description: author.bio || author.headline || `Articles by ${author.displayName}.`,
    alternates: { canonical: `${siteUrl}/author/${author.slug}` },
  };
}

export default async function AuthorProfilePage({ params, searchParams }) {
  const { slug } = await params;
  const sp = await searchParams;
  const page = Math.max(1, Number(sp?.page) || 1);

  const [author, archive] = await Promise.all([
    getAuthorBySlug(slug),
    getPaginatedPosts({ authorSlug: slug, page, limit: 9 }),
  ]);

  if (!author) {
    notFound();
  }

  const siteUrl = getSiteUrl();
  const personJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: author.displayName,
    description: author.bio || author.headline || undefined,
    url: `${siteUrl}/author/${author.slug}`,
    sameAs: [
      author.twitterHandle ? `https://x.com/${author.twitterHandle.replace(/^@/, '')}` : null,
      author.githubHandle ? `https://github.com/${author.githubHandle.replace(/^@/, '')}` : null,
      author.linkedinUrl || null,
      author.websiteUrl || null,
    ].filter(Boolean),
  };

  return (
    <div className="mx-auto max-w-publication px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      <Breadcrumbs items={[{ label: 'Articles', href: '/blog' }, { label: author.displayName }]} />

      <header className="section-rule mb-10 flex flex-col gap-6 border-b border-border pb-8 pt-6 sm:flex-row sm:items-start">
        <Image
          src={author.avatarUrl || '/images/editorial/author-portrait.webp'}
          alt={author.displayName}
          width={96}
          height={96}
          className="h-24 w-24 shrink-0 rounded-full object-cover"
        />
        <div className="flex-1 space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-accent-ink">Writer</p>
          <h1 className="font-display text-3xl font-bold tracking-[-0.03em] text-ink sm:text-4xl">
            {author.displayName}
          </h1>
          {author.headline && <p className="text-sm font-semibold text-ink-muted">{author.headline}</p>}
          {author.bio && <p className="max-w-3xl text-sm leading-relaxed text-ink-muted">{author.bio}</p>}

          <div className="flex flex-wrap gap-5 pt-2 text-xs font-semibold text-ink">
            {author.githubHandle && (
              <a href={`https://github.com/${author.githubHandle.replace(/^@/, '')}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-accent">
                GitHub
              </a>
            )}
            {author.twitterHandle && (
              <a href={`https://x.com/${author.twitterHandle.replace(/^@/, '')}`} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-accent">
                X / Twitter
              </a>
            )}
            {author.linkedinUrl && (
              <a href={author.linkedinUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-accent">
                LinkedIn
              </a>
            )}
            {author.websiteUrl && (
              <a href={author.websiteUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-accent">
                Website
              </a>
            )}
          </div>
        </div>
      </header>

      <h2 className="font-display mb-6 text-xl font-bold tracking-tight text-ink">
        Stories ({archive.total})
      </h2>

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
                    href={`/author/${slug}?page=${archive.page - 1}`}
                    rel="prev"
                    className="border-b-2 border-ink pb-0.5 text-xs font-bold uppercase tracking-wider text-ink hover:border-accent hover:text-accent"
                  >
                    ← Previous
                  </Link>
                )}
                {archive.page < archive.totalPages && (
                  <Link
                    href={`/author/${slug}?page=${archive.page + 1}`}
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
        <p className="text-sm text-ink-muted">No published articles by this author yet.</p>
      )}
    </div>
  );
}
