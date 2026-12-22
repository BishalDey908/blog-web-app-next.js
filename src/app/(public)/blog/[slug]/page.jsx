import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Clock } from 'lucide-react';
import { getPostBySlug, getSiteContext } from '@/lib/queries/public';
import { prepareArticleForRender } from '@/lib/content';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { ReadingProgress } from '@/components/blog/ReadingProgress';
import { ArticleContent } from '@/components/blog/ArticleContent';
import { TableOfContents } from '@/components/blog/TableOfContents';
import { BookmarkButton } from '@/components/blog/BookmarkButton';
import { ShareBar } from '@/components/blog/ShareBar';
import { CommentSection } from '@/components/blog/CommentSection';
import { resolveArticleImage } from '@/components/blog/ArticleCard';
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

      <article className="mx-auto max-w-publication px-4 py-10 sm:px-6 lg:px-10">
        <Breadcrumbs
          items={[
            { label: 'Articles', href: '/blog' },
            ...(post.category ? [{ label: post.category.name, href: `/category/${post.category.slug}` }] : []),
            { label: post.title },
          ]}
        />

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Main Editorial Left Column */}
          <div className="min-w-0 lg:col-span-8">
            <header>
              <div className="mb-4 flex flex-wrap items-center gap-2">
                {post.category && (
                  <Link href={`/category/${post.category.slug}`}>
                    <Badge variant="accent">{post.category.name}</Badge>
                  </Link>
                )}
                <Badge variant="neutral">{post.difficulty}</Badge>
              </div>

              <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-[2.55rem] lg:leading-[1.15]">
                {post.title}
              </h1>

              {post.subtitle && (
                <p className="mt-3 text-base leading-relaxed text-ink-muted sm:text-lg">{post.subtitle}</p>
              )}

              <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2.5 text-xs text-ink-muted">
                  {post.author && (
                    <Link href={`/author/${post.author.slug}`} className="flex items-center gap-2 hover:text-ink">
                      <Image
                        src={post.author.avatarUrl || '/images/editorial/author-portrait.webp'}
                        alt={post.author.displayName}
                        width={28}
                        height={28}
                        className="h-7 w-7 rounded-full border border-border object-cover"
                      />
                      <span className="font-medium text-ink">By {post.author.displayName}</span>
                    </Link>
                  )}
                  <span>·</span>
                  <time>{formatDate(post.publishedAt)}</time>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 text-ink-faint">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    {post.readingTimeMinutes} min read
                  </span>
                </div>

                <BookmarkButton postId={post.id} initialCount={post.bookmarkCount} />
              </div>
            </header>

            {/* Featured Image */}
            {featuredImgUrl && (
              <figure className="my-7">
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border bg-subtle">
                  <Image
                    src={featuredImgUrl}
                    alt={post.featuredImage?.altText || post.title}
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 760px"
                    className="object-cover"
                  />
                </div>
                {post.featuredImage?.caption && (
                  <figcaption className="mt-2 text-center text-xs text-ink-faint">
                    {post.featuredImage.caption}
                  </figcaption>
                )}
              </figure>
            )}

            {/* Prose Body */}
            <ArticleContent html={html} />

            {/* Optional Image Gallery */}
            {post.gallery?.length > 0 && (
              <section aria-label="Article gallery" className="mt-10 border-t border-border pt-8">
                <h2 className="mb-4 text-sm font-semibold text-ink">Exhibits &amp; Captures</h2>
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

            {/* In-article Ad Slot */}
            {adSlots.in_article_mid && (
              <div className="my-8">
                <AdSlotRenderer placement={adSlots.in_article_mid} />
              </div>
            )}

            {/* Previous / Next Navigation */}
            {(previousPost || nextPost) && (
              <nav aria-label="Article navigation" className="mt-10 grid gap-4 sm:grid-cols-2">
                {previousPost ? (
                  <Link
                    href={`/blog/${previousPost.slug}`}
                    className="glass-panel rounded-xl p-4 transition-colors hover:border-border-strong"
                  >
                    <span className="inline-flex items-center gap-1 text-xs text-ink-faint">
                      <ArrowLeft className="h-3.5 w-3.5" /> Previous
                    </span>
                    <p className="mt-1 line-clamp-2 text-sm font-semibold text-ink">{previousPost.title}</p>
                  </Link>
                ) : (
                  <div />
                )}

                {nextPost && (
                  <Link
                    href={`/blog/${nextPost.slug}`}
                    className="glass-panel rounded-xl p-4 text-right transition-colors hover:border-border-strong"
                  >
                    <span className="inline-flex items-center gap-1 text-xs text-ink-faint">
                      Next <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                    <p className="mt-1 line-clamp-2 text-sm font-semibold text-ink">{nextPost.title}</p>
                  </Link>
                )}
              </nav>
            )}

            {/* Comments White Card */}
            <CommentSection
              postId={post.id}
              allowComments={post.allowComments}
              initialComments={post.comments || []}
            />
          </div>

          {/* Right White Editorial Sidebar (Author -> Related Posts -> Tags -> Share -> TOC) */}
          <aside className="space-y-6 lg:col-span-4">
            {/* 1. Centered Author Card */}
            {post.author && (
              <div className="glass-panel rounded-xl p-6 text-center">
                <Link href={`/author/${post.author.slug}`} className="inline-block">
                  <Image
                    src={post.author.avatarUrl || '/images/editorial/author-portrait.webp'}
                    alt={post.author.displayName}
                    width={64}
                    height={64}
                    className="mx-auto h-16 w-16 rounded-full border border-border object-cover"
                  />
                </Link>
                <Link
                  href={`/author/${post.author.slug}`}
                  className="mt-3 block text-base font-bold text-ink hover:text-accent"
                >
                  {post.author.displayName}
                </Link>
                {post.author.headline && (
                  <p className="mt-0.5 text-xs font-medium text-ink-faint">{post.author.headline}</p>
                )}
                {post.author.bio && (
                  <p className="mt-3 text-xs leading-relaxed text-ink-muted">{post.author.bio}</p>
                )}
              </div>
            )}

            {/* 2. Related Posts Card */}
            {relatedPosts.length > 0 && (
              <div className="glass-panel rounded-xl p-5">
                <h2 className="mb-4 text-sm font-bold text-ink">Related Posts</h2>
                <div className="space-y-4">
                  {relatedPosts.map((rel, idx) => (
                    <Link
                      key={rel.id}
                      href={`/blog/${rel.slug}`}
                      className="group flex items-start gap-3"
                    >
                      <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-border bg-subtle">
                        <Image
                          src={resolveArticleImage(rel, idx)}
                          alt={rel.featuredImage?.altText || rel.title}
                          fill
                          sizes="64px"
                          className="object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-xs font-semibold leading-snug text-ink group-hover:text-accent">
                          {rel.title}
                        </p>
                        <time className="mt-1 block text-[11px] text-ink-faint">
                          {formatDate(rel.publishedAt)}
                        </time>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* 3. Tags Card */}
            {post.tags?.length > 0 && (
              <div className="glass-panel rounded-xl p-5">
                <h2 className="mb-3 text-sm font-bold text-ink">Tags</h2>
                <div className="flex flex-wrap gap-2">
                  {post.tags.map(({ tag }) => (
                    <Link
                      key={tag.id}
                      href={`/tag/${tag.slug}`}
                      className="rounded-md border border-border bg-subtle px-2.5 py-1 text-xs font-medium text-accent-ink transition-colors hover:border-border-strong hover:text-ink"
                    >
                      {tag.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* 4. Share This Post Card */}
            <div className="glass-panel rounded-xl p-5">
              <ShareBar postId={post.id} title={post.title} url={articleUrl} sidebar />
            </div>

            {/* 5. Sticky TOC + Sidebar Ad + Newsletter */}
            <div className="sticky top-24 space-y-6">
              <TableOfContents items={tocItems} />
              {adSlots.sidebar_top && <AdSlotRenderer placement={adSlots.sidebar_top} />}
              <NewsletterForm compact />
            </div>
          </aside>
        </div>
      </article>
    </>
  );
}
