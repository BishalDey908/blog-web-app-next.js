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
    <div className="mx-auto max-w-publication px-4 py-10 sm:px-6 lg:px-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }} />
      <Breadcrumbs items={[{ label: 'Articles', href: '/blog' }, { label: author.displayName }]} />

      <header className="glass-panel mb-10 flex flex-col gap-6 rounded-2xl p-6 sm:flex-row sm:items-start sm:p-8">
        <Image
          src={author.avatarUrl || '/images/editorial/author-portrait.webp'}
          alt={author.displayName}
          width={80}
          height={80}
          className="h-20 w-20 shrink-0 rounded-full border border-border object-cover"
        />
        <div className="flex-1 space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">{author.displayName}</h1>
          {author.headline && <p className="text-sm font-medium text-accent">{author.headline}</p>}
          {author.bio && <p className="max-w-3xl text-sm leading-relaxed text-ink-muted">{author.bio}</p>}

          {author.expertise?.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-2">
              {author.expertise.map((skill) => (
                <Badge key={skill} variant="neutral">
                  {skill}
                </Badge>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-4 pt-2 font-mono text-xs text-ink-muted">
            {author.githubHandle && (
              <a
                href={`https://github.com/${author.githubHandle.replace(/^@/, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent"
              >
                GitHub
              </a>
            )}
            {author.twitterHandle && (
              <a
                href={`https://x.com/${author.twitterHandle.replace(/^@/, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-accent"
              >
                X / Twitter
              </a>
            )}
            {author.linkedinUrl && (
              <a href={author.linkedinUrl} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                LinkedIn
              </a>
            )}
            {author.websiteUrl && (
              <a href={author.websiteUrl} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                Website
              </a>
            )}
          </div>
        </div>
      </header>

      <h2 className="mb-5 text-lg font-bold tracking-tight text-ink">
        Published Articles ({archive.total})
      </h2>

      {archive.posts.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {archive.posts.map((post) => (
            <ArticleCard key={post.id} post={post} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-ink-muted">No published articles by this author yet.</p>
      )}
    </div>
  );
}
