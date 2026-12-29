import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, ChevronDown, Clock, RefreshCw } from 'lucide-react';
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

      <article className="flex flex-col">
        {/* Clean Magazine Article Masthead Band */}
        <div className="band-page-header border-b border-border">
          <div className="mx-auto max-w-publication px-4 pb-10 pt-10 sm:px-6 lg:px-8 lg:pt-12">
            <Breadcrumbs
              items={[
                { label: 'Articles', href: '/blog' },
                ...(post.category ? [{ label: post.category.name, href: `/category/${post.category.slug}` }] : []),
                { label: post.title },
              ]}
            />

            <header className="max-w-4xl">
          <div className="mb-3 flex flex-wrap items-center gap-3 text-xs">
            {post.category && (
              <Link
                href={`/category/${post.category.slug}`}
                className="font-bold uppercase tracking-[0.1em] text-accent-ink hover:underline"
              >
                {post.category.name}
              </Link>
            )}
            <span className="text-border-strong">/</span>
            <span className="font-medium text-ink-muted">{diff.label}</span>
            {wasUpdated && (
              <>
                <span className="text-border-strong">/</span>
                <span className="inline-flex items-center gap-1 text-status-success">
                  <RefreshCw className="h-3 w-3" aria-hidden="true" />
                  Updated {formatDate(post.contentUpdatedAt)}
                </span>
              </>
            )}
          </div>

          <h1 className="font-display text-3xl font-bold leading-[1.08] tracking-[-0.035em] text-ink sm:text-5xl">
            {post.title}
          </h1>

          {post.subtitle && (
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-ink-muted">
              {post.subtitle}
            </p>
          )}

          <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-y border-border py-4">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-ink-muted">
              {post.author && (
                <Link
                  href={`/author/${post.author.slug}`}
                  className="flex items-center gap-2.5 hover:text-ink"
                >
                  <Image
                    src={post.author.avatarUrl || '/images/editorial/author-portrait.webp'}
                    alt={post.author.displayName}
                    width={32}
                    height={32}
                    className="h-8 w-8 rounded-full object-cover"
                  />
                  <div className="leading-tight">
                    <span className="block font-semibold text-ink">{post.author.displayName}</span>
                    {post.author.headline && (
                      <span className="block text-[11px] text-ink-faint">{post.author.headline}</span>
                    )}
                  </div>
                </Link>
              )}
              {post.publishedAt && (
                <>
                  <span className="text-border-strong">·</span>
                  <time dateTime={new Date(post.publishedAt).toISOString()}>
                    {formatDate(post.publishedAt)}
                  </time>
                </>
              )}
              <span className="text-border-strong">·</span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {post.readingTimeMinutes || 1} min read
              </span>
            </div>

            <BookmarkButton postId={post.id} initialCount={post.bookmarkCount} />
          </div>
        </header>
          </div>
        </div>

        <div className="band-white section-edge py-10 lg:py-12">
          <div className="mx-auto max-w-publication px-4 sm:px-6 lg:px-8">

        {/* Sharp Full-Width Cover Photograph */}
        {featuredImgUrl && (
          <figure className="mb-10">
            <div className="relative aspect-[16/9] max-h-[560px] w-full overflow-hidden bg-subtle">
              <Image
                src={featuredImgUrl}
                alt={post.featuredImage?.altText || post.title}
                fill
                priority
                sizes="(max-width: 1280px) 100vw, 1280px"
                className="object-cover"
              />
            </div>
            {post.featuredImage?.caption && (
              <figcaption className="mt-2.5 text-xs text-ink-faint">
                {post.featuredImage.caption}
              </figcaption>
            )}
          </figure>
        )}

        {/* Unboxed Reading Columns */}
        <div className="mt-10 grid gap-12 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-8">
            {tocItems.length > 0 && (
              <details className="mb-8 border-y border-border py-3 lg:hidden">
                <summary className="flex cursor-pointer items-center justify-between text-xs font-bold uppercase tracking-[0.08em] text-ink">
                  <span>On This Page ({tocItems.length})</span>
                  <ChevronDown className="h-4 w-4 text-ink-faint" aria-hidden="true" />
                </summary>
                <ul className="mt-3 space-y-1.5 text-sm">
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

            <ArticleContent html={html} />

            {post.tags?.length > 0 && (
              <div className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border pt-6">
                <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink-faint">
                  Tags:
                </span>
                {post.tags.map(({ tag }) => (
                  <Link
                    key={tag.id}
                    href={`/tag/${tag.slug}`}
                    className="text-xs font-medium text-ink-muted underline decoration-border underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                  >
                    #{tag.name}
                  </Link>
                ))}
              </div>
            )}

            {post.gallery?.length > 0 && (
              <section aria-label="Article gallery" className="mt-12 border-t border-border pt-8">
                <h2 className="font-display mb-4 text-lg font-bold text-ink">Figures</h2>
                <div className="grid gap-5 sm:grid-cols-2">
                  {post.gallery.map((item) => (
                    <figure key={item.id}>
                      <div className="relative aspect-[16/10] w-full overflow-hidden bg-subtle">
                        <Image
                          src={item.mediaAsset.secureUrl || item.mediaAsset.url}
                          alt={item.mediaAsset.altText || item.caption || post.title}
                          fill
                          sizes="(max-width: 768px) 100vw, 400px"
                          className="object-cover"
                        />
                      </div>
                      {(item.caption || item.mediaAsset.caption) && (
                        <figcaption className="mt-2 text-xs text-ink-muted">
                          {item.caption || item.mediaAsset.caption}
                        </figcaption>
                      )}
                    </figure>
                  ))}
                </div>
              </section>
            )}

            {adSlots.in_article_mid && (
              <div className="my-10">
                <AdSlotRenderer placement={adSlots.in_article_mid} />
              </div>
            )}

            {(previousPost || nextPost) && (
              <nav aria-label="Article navigation" className="mt-12 grid gap-6 border-y border-border py-6 sm:grid-cols-2">
                {previousPost ? (
                  <Link href={`/blog/${previousPost.slug}`} className="group block">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.08em] text-ink-faint">
                      <ArrowLeft className="h-3.5 w-3.5" /> Previous
                    </span>
                    <p className="font-display mt-1.5 line-clamp-2 text-base font-bold text-ink transition-colors group-hover:text-accent">
                      {previousPost.title}
                    </p>
                  </Link>
                ) : (
                  <span aria-hidden="true" className="hidden sm:block" />
                )}

                {nextPost && (
                  <Link href={`/blog/${nextPost.slug}`} className="group block sm:text-right">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-[0.08em] text-ink-faint">
                      Next <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                    <p className="font-display mt-1.5 line-clamp-2 text-base font-bold text-ink transition-colors group-hover:text-accent">
                      {nextPost.title}
                    </p>
                  </Link>
                )}
              </nav>
            )}

            <div className="mt-10">
              <CommentSection
                postId={post.id}
                allowComments={post.allowComments}
                initialComments={post.comments || []}
              />
            </div>
          </div>

          <aside className="lg:col-span-4 lg:border-l lg:border-border lg:pl-10">
            <div className="space-y-8 lg:sticky lg:top-24">
              <TableOfContents items={tocItems} />

              {post.author && (
                <div className="border-t border-border pt-5">
                  <div className="flex items-center gap-3.5">
                    <Link href={`/author/${post.author.slug}`} className="shrink-0">
                      <Image
                        src={post.author.avatarUrl || '/images/editorial/author-portrait.webp'}
                        alt={post.author.displayName}
                        width={48}
                        height={48}
                        className="h-12 w-12 rounded-full object-cover"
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

              <div className="border-t border-border pt-5">
                <ShareBar postId={post.id} title={post.title} url={articleUrl} sidebar />
              </div>

              {adSlots.sidebar_top && <AdSlotRenderer placement={adSlots.sidebar_top} />}

              <NewsletterForm compact />
            </div>
          </aside>
        </div>
          </div>
        </div>

        {/* Full-Width Related Stories Band */}
        {relatedPosts.length > 0 && (
          <section aria-label="Related articles" className="band-paper section-edge border-t border-border py-14 lg:py-16">
            <div className="mx-auto max-w-publication px-4 sm:px-6 lg:px-8">
              <div className="section-rule mb-8 flex items-baseline justify-between pt-3">
                <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-ink">
                  More to Read
                </h2>
                <Link href="/blog" className="text-xs font-bold uppercase tracking-[0.08em] text-accent-ink hover:underline">
                  View all →
                </Link>
              </div>
              <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {relatedPosts.map((rel, idx) => (
                  <ArticleCard key={rel.id} post={rel} fallbackIndex={idx} />
                ))}
              </div>
            </div>
          </section>
        )}
      </article>
    </>
  );
}
