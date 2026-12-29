import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { getAuthorBySlug, getPaginatedPosts } from '@/lib/queries/public';
import { ArticleCard } from '@/components/blog/ArticleCard';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { Badge } from '@/components/ui/Badge';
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
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />

      <header className="band-dark relative overflow-hidden border-b border-white/10">
        <div aria-hidden="true" className="network-grid pointer-events-none absolute inset-0 opacity-65" />
        <div aria-hidden="true" className="mesh-hero pointer-events-none absolute inset-0 opacity-75" />

        <div className="relative mx-auto max-w-publication px-4 py-12 sm:px-6 lg:px-8">
          <div className="[&_a]:text-slate-300 [&_a:hover]:text-cyan-300 [&_span]:text-slate-400">
            <Breadcrumbs items={[{ label: 'Articles', href: '/blog' }, { label: author.displayName }]} />
          </div>

          <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
            <Image
              src={author.avatarUrl || '/images/editorial/author-portrait.webp'}
              alt={author.displayName}
              width={96}
              height={96}
              className="h-24 w-24 shrink-0 rounded-full border-2 border-cyan-400/35 object-cover shadow-xl"
            />
            <div className="flex-1 space-y-2.5">
              <Badge variant="dark">Contributor</Badge>
              <h1 className="font-display text-3xl font-bold tracking-[-0.03em] text-white sm:text-4xl">
                {author.displayName}
              </h1>
              {author.headline && (
                <p className="text-sm font-medium text-cyan-300">{author.headline}</p>
              )}
              {author.bio && (
                <p className="max-w-3xl text-sm leading-relaxed text-slate-300">{author.bio}</p>
              )}

              {author.expertise?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {author.expertise.map((skill) => (
                    <Badge key={skill} variant="dark" className="bg-white/5 text-slate-200">
                      {skill}
                    </Badge>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap gap-4 pt-2 font-sans text-xs text-slate-300">
                {author.githubHandle && (
                  <a
                    href={`https://github.com/${author.githubHandle.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-cyan-300"
                  >
                    GitHub ↗
                  </a>
                )}
                {author.twitterHandle && (
                  <a
                    href={`https://x.com/${author.twitterHandle.replace(/^@/, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-cyan-300"
                  >
                    X / Twitter ↗
                  </a>
                )}
                {author.linkedinUrl && (
                  <a
                    href={author.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-cyan-300"
                  >
                    LinkedIn ↗
                  </a>
                )}
                {author.websiteUrl && (
                  <a
                    href={author.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-cyan-300"
                  >
                    Website ↗
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-publication px-4 py-12 sm:px-6 lg:px-8">
        <h2 className="font-display mb-6 text-xl font-bold tracking-tight text-ink">
          Published Articles ({archive.total})
        </h2>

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
                      href={`/author/${slug}?page=${archive.page - 1}`}
                      rel="prev"
                      className="rounded-md border border-border bg-surface px-3.5 py-2 text-xs font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                    >
                      Previous
                    </Link>
                  )}
                  {archive.page < archive.totalPages && (
                    <Link
                      href={`/author/${slug}?page=${archive.page + 1}`}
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
          <p className="text-sm text-ink-muted">No published articles by this author yet.</p>
        )}
      </div>
    </div>
  );
}
