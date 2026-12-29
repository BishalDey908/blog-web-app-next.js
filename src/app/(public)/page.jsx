import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, Clock, ShieldAlert } from 'lucide-react';
import { getHomepageData, getSiteContext } from '@/lib/queries/public';
import { ArticleCard, resolveArticleImage } from '@/components/blog/ArticleCard';
import { HeroMotion } from '@/components/blog/HeroMotion';
import { NewsletterForm } from '@/components/newsletter/NewsletterForm';
import { AdSlotRenderer } from '@/components/ads/AdSlotRenderer';
import { Badge } from '@/components/ui/Badge';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [{ settings, categories, adSlots, dbConnected }, home] = await Promise.all([
    getSiteContext(),
    getHomepageData(),
  ]);

  const {
    featuredPost,
    secondaryFeatured = [],
    latestPosts = [],
    trendingPosts = [],
    updatedPosts = [],
    authors = [],
    popularTags = [],
  } = home;

  const supportingFeatured = [...secondaryFeatured];
  for (const candidate of latestPosts) {
    if (supportingFeatured.length >= 2) break;
    if (candidate.id !== featuredPost?.id && !supportingFeatured.some((s) => s.id === candidate.id)) {
      supportingFeatured.push(candidate);
    }
  }
  const usedInFeatured = new Set([featuredPost?.id, ...supportingFeatured.map((p) => p.id)].filter(Boolean));
  const streamPosts = latestPosts.filter((p) => !usedInFeatured.has(p.id));
  const displayLatest = streamPosts.length > 0 ? streamPosts : latestPosts;

  return (
    <div className="mx-auto max-w-publication px-4 pb-12 pt-8 sm:px-6 lg:px-10">
      {!dbConnected && (
        <div className="glass-panel mb-6 flex items-start gap-3 rounded-xl border-amber-500/30 p-4 text-xs text-amber-800 dark:text-amber-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-semibold">PostgreSQL database is not connected.</p>
            <p className="mt-1 opacity-85">
              Ensure <code className="font-mono">DATABASE_URL</code> or Amplify Gen 3 database
              bindings are configured and run{' '}
              <code className="font-mono">npm run db:migrate &amp;&amp; npm run db:seed</code>.
            </p>
          </div>
        </div>
      )}

      {adSlots.header_banner && (
        <div className="mb-8">
          <AdSlotRenderer placement={adSlots.header_banner} />
        </div>
      )}

      {/* 1. CLEAN EDITORIAL HERO */}
      <HeroMotion className="mb-14">
        <section
          aria-label="Publication introduction"
          className="glass-panel overflow-hidden rounded-2xl p-6 sm:p-10"
        >
          <div className="grid gap-8 lg:grid-cols-12 lg:items-center">
            <div data-hero-item className="space-y-4 lg:col-span-6">
              <Badge variant="accent">Independent Security Publication</Badge>
              <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl lg:text-[2.6rem] lg:leading-[1.12]">
                {settings.tagline}
              </h1>
              <p className="max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
                {settings.description}
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href="/blog"
                  className="inline-flex h-10 items-center gap-2 rounded-md bg-accent px-5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
                >
                  Explore Articles
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/category/security-research"
                  className="inline-flex h-10 items-center rounded-md border border-border bg-subtle/60 px-5 text-xs font-medium text-ink transition-colors hover:border-border-strong"
                >
                  Browse Research
                </Link>
              </div>
            </div>

            <div data-hero-item className="lg:col-span-6">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-border bg-subtle">
                <Image
                  src="/images/editorial/hero-editorial.webp"
                  alt="Cybersecurity research environment and infrastructure"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 560px"
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </section>
      </HeroMotion>

      {/* 2. ASYMMETRIC FEATURED STORIES (1 Lead + 2 Supporting) */}
      {featuredPost && (
        <section aria-labelledby="featured-heading" className="mb-14">
          <div className="mb-6 flex items-center justify-between border-b border-border pb-3">
            <h2 id="featured-heading" className="text-xl font-bold tracking-tight text-ink">
              Featured Stories
            </h2>
            <Link href="/blog" className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Lead Feature */}
            <article className="glass-panel group overflow-hidden rounded-xl lg:col-span-7">
              <Link
                href={`/blog/${featuredPost.slug}`}
                className="relative block aspect-[16/9] w-full overflow-hidden border-b border-border bg-subtle"
              >
                <Image
                  src={resolveArticleImage(featuredPost, 0)}
                  alt={featuredPost.featuredImage?.altText || featuredPost.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 680px"
                  className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                />
              </Link>
              <div className="p-6">
                <div className="mb-3 flex flex-wrap items-center gap-2">
                  {featuredPost.category && (
                    <Link href={`/category/${featuredPost.category.slug}`}>
                      <Badge variant="accent">{featuredPost.category.name}</Badge>
                    </Link>
                  )}
                  <span className="ml-auto inline-flex items-center gap-1 text-xs text-ink-faint">
                    <Clock className="h-3.5 w-3.5" /> {featuredPost.readingTimeMinutes} min read
                  </span>
                </div>

                <h3 className="text-2xl font-bold leading-snug tracking-tight text-ink transition-colors group-hover:text-accent">
                  <Link href={`/blog/${featuredPost.slug}`}>{featuredPost.title}</Link>
                </h3>

                {featuredPost.excerpt && (
                  <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-ink-muted">
                    {featuredPost.excerpt}
                  </p>
                )}

                <div className="mt-5 flex items-center justify-between border-t border-border pt-4 text-xs text-ink-faint">
                  <div className="flex items-center gap-2">
                    <Image
                      src={featuredPost.author?.avatarUrl || '/images/editorial/author-portrait.webp'}
                      alt={featuredPost.author?.displayName || 'Author'}
                      width={24}
                      height={24}
                      className="h-6 w-6 rounded-full border border-border object-cover"
                    />
                    {featuredPost.author && (
                      <Link href={`/author/${featuredPost.author.slug}`} className="font-medium text-ink hover:text-accent">
                        By {featuredPost.author.displayName}
                      </Link>
                    )}
                    <span>·</span>
                    <time>{formatDate(featuredPost.publishedAt)}</time>
                  </div>
                </div>
              </div>
            </article>

            {/* 2 Supporting Stories */}
            <div className="flex flex-col gap-6 lg:col-span-5">
              {supportingFeatured.map((post, idx) => (
                <article
                  key={post.id}
                  className="glass-panel group grid flex-1 overflow-hidden rounded-xl transition-colors hover:border-border-strong sm:grid-cols-12"
                >
                  <Link
                    href={`/blog/${post.slug}`}
                    className="relative block aspect-[16/10] overflow-hidden bg-subtle sm:col-span-5 sm:aspect-auto"
                  >
                    <Image
                      src={resolveArticleImage(post, idx + 1)}
                      alt={post.featuredImage?.altText || post.title}
                      fill
                      sizes="(max-width: 1024px) 100vw, 240px"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </Link>
                  <div className="flex flex-col justify-between p-5 sm:col-span-7">
                    <div>
                      {post.category && (
                        <Link href={`/category/${post.category.slug}`}>
                          <Badge variant="accent">{post.category.name}</Badge>
                        </Link>
                      )}
                      <h3 className="mt-2.5 text-base font-bold leading-snug text-ink transition-colors group-hover:text-accent">
                        <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                      </h3>
                      {post.excerpt && (
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-muted">{post.excerpt}</p>
                      )}
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-border pt-2.5 text-[11px] text-ink-faint">
                      <span>{formatDate(post.publishedAt)}</span>
                      <span>{post.readingTimeMinutes} min</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. LATEST ARTICLES STREAM + CLEAN WHITE SIDEBAR */}
      <div className="grid gap-10 lg:grid-cols-12">
        <section aria-labelledby="latest-heading" className="lg:col-span-8">
          <div className="mb-6 flex items-center justify-between border-b border-border pb-3">
            <h2 id="latest-heading" className="text-xl font-bold tracking-tight text-ink">
              Latest Articles
            </h2>
            <Link href="/blog" className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline">
              All articles <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {displayLatest.length > 0 ? (
            <div className="space-y-5">
              {displayLatest.map((post, idx) => (
                <ArticleCard key={post.id} post={post} variant="horizontal" fallbackIndex={idx} />
              ))}
            </div>
          ) : (
            <div className="glass-panel rounded-xl p-8 text-center text-sm text-ink-muted">
              No published articles found yet.
            </div>
          )}
        </section>

        <aside className="space-y-6 lg:col-span-4">
          {adSlots.sidebar_top && <AdSlotRenderer placement={adSlots.sidebar_top} />}

          {/* Popular Posts White Card */}
          <section aria-labelledby="trending-heading" className="glass-panel rounded-xl p-5">
            <h2 id="trending-heading" className="mb-4 text-sm font-bold text-ink">
              Popular Posts
            </h2>
            {trendingPosts.length > 0 ? (
              <div className="space-y-4">
                {trendingPosts.map((post, index) => (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className="group flex items-start gap-3"
                  >
                    <div className="relative h-14 w-16 shrink-0 overflow-hidden rounded-lg border border-border bg-subtle">
                      <Image
                        src={resolveArticleImage(post, index)}
                        alt={post.featuredImage?.altText || post.title}
                        fill
                        sizes="64px"
                        className="object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-xs font-semibold leading-snug text-ink group-hover:text-accent">
                        {post.title}
                      </p>
                      <time className="mt-1 block text-[11px] text-ink-faint">
                        {formatDate(post.publishedAt)}
                      </time>
                    </div>
                  </Link>
                ))}
              </div>
            ) : (
              <p className="text-xs text-ink-muted">Popular articles will appear as readers engage.</p>
            )}
          </section>

          <div id="subscribe">
            <NewsletterForm compact />
          </div>

          {popularTags.length > 0 && (
            <section aria-labelledby="tags-heading" className="glass-panel rounded-xl p-5">
              <h2 id="tags-heading" className="mb-3 text-sm font-bold text-ink">
                Tags
              </h2>
              <div className="flex flex-wrap gap-2">
                {popularTags.map((tag) => (
                  <Link
                    key={tag.id}
                    href={`/tag/${tag.slug}`}
                    className="rounded-md border border-border bg-subtle px-2.5 py-1 text-xs font-medium text-accent-ink transition-colors hover:border-border-strong hover:text-ink"
                  >
                    {tag.name}
                  </Link>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>

      {/* 4. CATEGORIES INDEX */}
      {categories.length > 0 && (
        <section aria-labelledby="topics-heading" className="mt-16 border-t border-border pt-12">
          <h2 id="topics-heading" className="mb-6 text-xl font-bold tracking-tight text-ink">
            Topics &amp; Categories
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}`}
                className="glass-panel group flex items-center justify-between gap-3 rounded-xl px-4 py-3.5 transition-colors hover:border-border-strong"
              >
                <span className="truncate text-sm font-semibold text-ink group-hover:text-accent">
                  {cat.name}
                </span>
                <span className="shrink-0 rounded-md border border-border bg-subtle px-2 py-0.5 text-[11px] font-medium text-accent-ink">
                  {cat._count?.posts ?? 0}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 5. RECENTLY UPDATED & CONTRIBUTORS */}
      {(updatedPosts.length > 0 || authors.length > 0) && (
        <div className="mt-14 grid gap-10 border-t border-border pt-12 lg:grid-cols-12">
          {updatedPosts.length > 0 && (
            <section aria-labelledby="updated-heading" className="lg:col-span-7">
              <h2 id="updated-heading" className="mb-5 text-lg font-bold tracking-tight text-ink">
                Recently Updated
              </h2>
              <div className="space-y-3">
                {updatedPosts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/blog/${post.slug}`}
                    className="glass-panel flex items-center justify-between gap-4 rounded-xl p-4 transition-colors hover:border-border-strong"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-ink">{post.title}</p>
                      <p className="mt-1 text-xs text-ink-faint">
                        Updated {formatDate(post.contentUpdatedAt || post.publishedAt)} · {post.category?.name}
                      </p>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-ink-faint" />
                  </Link>
                ))}
              </div>
            </section>
          )}

          {authors.length > 0 && (
            <section aria-labelledby="authors-heading" className="lg:col-span-5">
              <h2 id="authors-heading" className="mb-5 text-lg font-bold tracking-tight text-ink">
                Contributors
              </h2>
              <div className="space-y-3">
                {authors.map((author) => (
                  <Link
                    key={author.id}
                    href={`/author/${author.slug}`}
                    className="glass-panel flex items-center gap-4 rounded-xl p-4 transition-colors hover:border-border-strong"
                  >
                    <Image
                      src={author.avatarUrl || '/images/editorial/author-portrait.webp'}
                      alt={author.displayName}
                      width={48}
                      height={48}
                      className="h-12 w-12 shrink-0 rounded-full border border-border object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-ink">{author.displayName}</p>
                      {author.headline && <p className="truncate text-xs text-ink-muted">{author.headline}</p>}
                      <p className="mt-0.5 text-[11px] text-ink-faint">
                        {author._count?.posts ?? 0} published articles
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}

      {/* Full-width Newsletter CTA + Footer Ad */}
      <div className="mt-14 space-y-8 border-t border-border pt-12">
        <NewsletterForm />
        {adSlots.footer_banner && <AdSlotRenderer placement={adSlots.footer_banner} />}
      </div>
    </div>
  );
}
