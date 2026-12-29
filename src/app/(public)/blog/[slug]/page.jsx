import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ChevronDown, Clock, List, RefreshCw } from 'lucide-react';
import { getPostBySlug, getSiteContext } from '@/lib/queries/public';
import { prepareArticleForRender } from '@/lib/content';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { ReadingProgress } from '@/components/blog/ReadingProgress';
import { ArticleContent } from '@/components/blog/ArticleContent';
import { TableOfContents } from '@/components/blog/TableOfContents';
import { BookmarkButton } from '@/components/blog/BookmarkButton';
import { ShareBar } from '@/components/blog/ShareBar';
import { CommentSection } from '@/components/blog/CommentSection';
import { ArticleCard, DIFFICULTY_META, resolveArticleImage } from '@/components/blog/ArticleCard';
import { NewsletterForm } from '@/components/newsletter/NewsletterForm';
import { AdSlotRenderer } from '@/components/ads/AdSlotRenderer';
import { Badge } from '@/components/ui/Badge';
import { formatDate, getSiteUrl } from '@/lib/utils';

export const revalidate = 60;

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const data = await getPostBySlug(slug);
  if (!data?.post) {
    return { title: 'Article Not Found' };
  }

  const { post } = data;
  const seo = post.seo || {};
  const siteUrl = getSiteUrl();
  const canonical = seo.canonicalUrl || `${siteUrl}/blog/${post.slug}`;
  const title = seo.seoTitle || post.title;
  const description = seo.metaDescription || post.excerpt || post.subtitle || '';
  const ogImage = seo.ogImageUrl || post.featuredImage?.secureUrl || post.featuredImage?.url;

  return {
    title,
    description,
    keywords: [seo.focusKeyword, ...(seo.secondaryKeywords || [])].filter(Boolean),
    alternates: { canonical },
    robots: {
      index: !seo.noIndex,
      follow: !seo.noFollow,
    },
    openGraph: {
      type: 'article',
      url: canonical,
      title: seo.ogTitle || title,
      description: seo.ogDescription || description,
      publishedTime: post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
      modifiedTime: post.contentUpdatedAt ? new Date(post.contentUpdatedAt).toISOString() : undefined,
      authors: post.author ? [post.author.displayName] : undefined,
      ...(ogImage ? { images: [{ url: ogImage, alt: post.featuredImage?.altText || title }] } : {}),
    },
    twitter: {
      card: seo.twitterCard || 'summary_large_image',
      title: seo.twitterTitle || seo.ogTitle || title,
      description: seo.twitterDescription || seo.ogDescription || description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

export default async function ArticleDetailPage({ params }) {
  const { slug } = await params;
  const [data, { settings, adSlots }] = await Promise.all([getPostBySlug(slug), getSiteContext()]);

  if (!data?.post) {
    notFound();
  }

  const { post, previousPost, nextPost, relatedPosts } = data;
  const { html, tocItems } = prepareArticleForRender(post.contentHtml);
  const siteUrl = getSiteUrl();
  const articleUrl = `${siteUrl}/blog/${post.slug}`;
  const featuredImgUrl = resolveArticleImage(post, 0);
  const diff = DIFFICULTY_META[post.difficulty] || DIFFICULTY_META.INTERMEDIATE;
  const wasUpdated =
    post.contentUpdatedAt &&
    post.publishedAt &&
    new Date(post.contentUpdatedAt).getTime() - new Date(post.publishedAt).getTime() > 86_400_000;

  const articleJsonLd = {
    '@context': 'https://schema.org',
    '@type': post.seo?.schemaType || 'TechArticle',
    headline: post.title,
    description: post.seo?.metaDescription || post.excerpt || '',
    datePublished: post.publishedAt ? new Date(post.publishedAt).toISOString() : undefined,
    dateModified: (post.contentUpdatedAt || post.updatedAt)?.toISOString(),
    mainEntityOfPage: articleUrl,
    ...(featuredImgUrl ? { image: [featuredImgUrl] } : {}),
    author: post.author
      ? {
          '@type': 'Person',
          name: post.author.displayName,
          url: `${siteUrl}/author/${post.author.slug}`,
        }
      : undefined,
    publisher: {
      '@type': 'Organization',
      name: settings.siteName,
      url: siteUrl,
    },
  };

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      ...(post.category
        ? [
            {
              '@type': 'ListItem',
              position: 2,
              name: post.category.name,
              item: `${siteUrl}/category/${post.category.slug}`,
            },
          ]
        : []),
      {
        '@type': 'ListItem',
        position: post.category ? 3 : 2,
        name: post.title,
        item: articleUrl,
      },
    ],
  };

  return (
    <>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />

      {/* Cinematic Article Header Band */}
      <div className="band-dark relative overflow-hidden border-b border-white/10">
        <div aria-hidden="true" className="network-grid pointer-events-none absolute inset-0 opacity-65" />
        <div aria-hidden="true" className="mesh-hero pointer-events-none absolute inset-0 opacity-80" />

        <div className="relative mx-auto max-w-publication px-4 pb-10 pt-8 sm:px-6 lg:px-8 lg:pb-12">
          <div className="[&_a]:text-slate-300 [&_a:hover]:text-cyan-300 [&_nav]:mb-5 [&_span]:text-slate-400">
            <Breadcrumbs
              items={[
                { label: 'Articles', href: '/blog' },
                ...(post.category ? [{ label: post.category.name, href: `/category/${post.category.slug}` }] : []),
                { label: post.title },
              ]}
            />
          </div>

          <div className="max-w-4xl">
            <div className="mb-4 flex flex-wrap items-center gap-2.5">
              {post.category && (
                <Link href={`/category/${post.category.slug}`}>
                  <Badge variant="dark" className="hover:border-cyan-300/50 hover:text-white">
                    {post.category.name}
                  </Badge>
                </Link>
              )}
              <Badge variant={diff.variant} className="border-white/15 bg-white/10 text-slate-200">
                {diff.label}
              </Badge>
              {wasUpdated && (
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-400/25 bg-emerald-400/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
                  <RefreshCw className="h-3 w-3" aria-hidden="true" />
                  Updated {formatDate(post.contentUpdatedAt)}
                </span>
              )}
            </div>

            <h1 className="font-display text-3xl font-bold leading-[1.1] tracking-[-0.03em] text-white sm:text-4xl lg:text-[2.95rem]">
              {post.title}
            </h1>

            {post.subtitle && (
              <p className="mt-4 max-w-3xl text-base leading-relaxed text-slate-300 sm:text-lg">
                {post.subtitle}
              </p>
            )}

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-300">
                {post.author && (
                  <Link
                    href={`/author/${post.author.slug}`}
                    className="flex items-center gap-2.5 hover:text-white"
                  >
                    <Image
                      src={post.author.avatarUrl || '/images/editorial/author-portrait.webp'}
                      alt={post.author.displayName}
                      width={34}
                      height={34}
                      className="h-8 w-8 rounded-full border border-white/20 object-cover"
                    />
                    <div className="leading-tight">
                      <span className="block font-semibold text-white">{post.author.displayName}</span>
                      {post.author.headline && (
                        <span className="block text-[11px] text-slate-400">{post.author.headline}</span>
                      )}
                    </div>
                  </Link>
                )}
                {post.publishedAt && (
                  <>
                    <span className="text-slate-600">/</span>
                    <time
                      dateTime={new Date(post.publishedAt).toISOString()}
                      className="font-mono text-[11px]"
                    >
                      {formatDate(post.publishedAt)}
                    </time>
                  </>
                )}
                <span className="text-slate-600">/</span>
                <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-cyan-300">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  {post.readingTimeMinutes || 1} min read
                </span>
              </div>

              <div className="rounded-md bg-surface/95 p-0.5">
                <BookmarkButton postId={post.id} initialCount={post.bookmarkCount} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <article className="mx-auto max-w-publication px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Main Reading Column */}
          <div className="min-w-0 lg:col-span-8">
            {/* Cover Figure */}
            {featuredImgUrl && (
              <figure className="mb-8">
                <div className="relative aspect-[16/9] w-full overflow-hidden rounded-xl border border-border bg-slate-900 shadow-lg shadow-slate-950/10">
                  <Image
                    src={featuredImgUrl}
                    alt={post.featuredImage?.altText || post.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 820px"
                    className="object-cover"
                  />
                </div>
                {post.featuredImage?.caption && (
                  <figcaption className="mt-2.5 text-center font-mono text-[11px] text-ink-faint">
                    {post.featuredImage.caption}
                  </figcaption>
                )}
              </figure>
            )}

            {/* Mobile Collapsible Table of Contents */}
            {tocItems.length > 0 && (
              <details className="mb-8 rounded-xl border border-border bg-surface lg:hidden">
                <summary className="flex cursor-pointer items-center justify-between px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-ink">
                  <span className="inline-flex items-center gap-2">
                    <List className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
                    On This Page ({tocItems.length})
                  </span>
                  <ChevronDown className="h-4 w-4 text-ink-faint" aria-hidden="true" />
                </summary>
                <ul className="space-y-1.5 border-t border-border px-4 py-3 text-xs">
                  {tocItems.map((item) => (
                    <li key={item.id} className={item.level >= 3 ? 'pl-4' : ''}>
                      <a href={`#${item.id}`} className="block py-0.5 text-ink-muted hover:text-accent">
                        {item.text}
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            )}

            {/* Long-Form Article Body */}
            <div className="rounded-xl border border-border bg-surface p-6 sm:p-8 lg:p-10">
              <ArticleContent html={html} />

              {/* Inline Tags */}
              {post.tags?.length > 0 && (
                <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-border pt-6">
                  <span className="mr-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
                    Filed under:
                  </span>
                  {post.tags.map(({ tag }) => (
                    <Link
                      key={tag.id}
                      href={`/tag/${tag.slug}`}
                      className="rounded-md border border-border bg-subtle px-2.5 py-1 font-mono text-[11px] font-medium text-ink-muted transition-colors hover:border-accent hover:text-accent"
                    >
                      #{tag.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>

            {/* Optional Image Gallery */}
            {post.gallery?.length > 0 && (
              <section aria-label="Article gallery" className="mt-10">
                <h2 className="font-display mb-4 text-lg font-bold text-ink">Exhibits &amp; Captures</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {post.gallery.map((item) => (
                    <figure key={item.id} className="overflow-hidden rounded-xl border border-border bg-surface">
                      <div className="relative aspect-[16/10] w-full bg-subtle">
                        <Image
                          src={item.mediaAsset.secureUrl || item.mediaAsset.url}
                          alt={item.mediaAsset.altText || item.caption || post.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 400px"
                          className="object-cover"
                        />
                      </div>
                      {(item.caption || item.mediaAsset.caption) && (
                        <figcaption className="p-3 text-xs text-ink-muted">
                          {item.caption || item.mediaAsset.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </section>
            )}

            {/* CLS-safe In-Article Sponsor Unit */}
            {adSlots.in_article_mid && (
              <div className="my-10">
                <AdSlotRenderer placement={adSlots.in_article_mid} />
              </div>
            )}

            {/* Previous / Next Navigation */}
            {(previousPost || nextPost) && (
              <nav aria-label="Article navigation" className="mt-10 grid gap-4 sm:grid-cols-2">
                {previousPost ? (
                  <Link
                    href={`/blog/${previousPost.slug}`}
                    className="editorial-card-hover rounded-xl border border-border bg-surface p-5"
                  >
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                      <ArrowLeft className="h-3.5 w-3.5" /> Previous
                    </span>
                    <p className="font-display mt-1.5 line-clamp-2 text-sm font-bold text-ink">
                      {previousPost.title}
                    </p>
                  </Link>
                ) : (
                  <span aria-hidden="true" className="hidden sm:block" />
                )}

                {nextPost && (
                  <Link
                    href={`/blog/${nextPost.slug}`}
                    className="editorial-card-hover rounded-xl border border-border bg-surface p-5 text-right"
                  >
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                      Next <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                    <p className="font-display mt-1.5 line-clamp-2 text-sm font-bold text-ink">
                      {nextPost.title}
                    </p>
                  </Link>
                )}
              </nav>
            )}

            {/* Post-Article Newsletter CTA */}
            <div className="mt-10">
              <NewsletterForm />
            </div>

            {/* Comments */}
            <div className="mt-10">
              <CommentSection
                postId={post.id}
                allowComments={post.allowComments}
                initialComments={post.comments || []}
              />
            </div>
          </div>

          {/* Sticky Right Rail (TOC FIRST for optimal long-form reading ergonomics) */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="space-y-6 lg:sticky lg:top-24">
              <TableOfContents items={tocItems} />

              {post.author && (
                <div className="rounded-xl border border-border bg-surface p-5">
                  <div className="flex items-center gap-3.5">
                    <Link href={`/author/${post.author.slug}`} className="shrink-0">
                      <Image
                        src={post.author.avatarUrl || '/images/editorial/author-portrait.webp'}
                        alt={post.author.displayName}
                        width={48}
                        height={48}
                        className="h-12 w-12 rounded-full border border-border object-cover"
                      />
                    </Link>
                    <div className="min-w-0">
                      <Link
                        href={`/author/${post.author.slug}`}
                        className="font-display block truncate text-sm font-bold text-ink hover:text-accent"
                      >
                        {post.author.displayName}
                      </Link>
                      {post.author.headline && (
                        <p className="truncate text-xs text-ink-faint">{post.author.headline}</p>
                      )}
                    </div>
                  </div>
                  {post.author.bio && (
                    <p className="mt-3 line-clamp-3 text-xs leading-relaxed text-ink-muted">
                      {post.author.bio}
                    </p>
                  )}
                </div>
              )}

              <div className="rounded-xl border border-border bg-surface p-5">
                <ShareBar postId={post.id} title={post.title} url={articleUrl} sidebar />
              </div>

              {adSlots.sidebar_top && <AdSlotRenderer placement={adSlots.sidebar_top} />}

              <NewsletterForm compact />
            </div>
          </aside>
        </div>

        {/* Full-Width Related Research 3-Column Row */}
        {relatedPosts.length > 0 && (
          <section aria-label="Related research" className="mt-16 border-t border-border pt-12">
            <div className="mb-7 flex items-end justify-between gap-4">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-signal">
                  Keep Exploring
                </span>
                <h2 className="font-display mt-1 text-2xl font-bold tracking-[-0.025em] text-ink">
                  Related Research &amp; Guides
                </h2>
              </div>
              <Link href="/blog" className="text-xs font-semibold text-accent hover:underline">
                View archive →
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedPosts.map((rel, idx) => (
                <ArticleCard key={rel.id} post={rel} fallbackIndex={idx} />
              ))}
            </div>
          </section>
        )}
      </article>
    </>
  );
}
