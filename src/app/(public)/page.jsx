import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ShieldAlert } from 'lucide-react';
import { getHomepageData, getSiteContext } from '@/lib/queries/public';
import { ArticleCard, resolveArticleImage } from '@/components/blog/ArticleCard';
import { HeroSlider } from '@/components/blog/HeroSlider';
import { NewsletterForm } from '@/components/newsletter/NewsletterForm';
import { AdSlotRenderer } from '@/components/ads/AdSlotRenderer';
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

  // Deduplicated featured slides for full-bleed cover slider
  const slideCandidates = [featuredPost, ...secondaryFeatured, ...latestPosts].filter(Boolean);
  const seenSlides = new Set();
  const heroSlides = [];
  for (const post of slideCandidates) {
    if (seenSlides.has(post.id)) continue;
    seenSlides.add(post.id);
    heroSlides.push({
      id: post.id,
      slug: post.slug,
      title: post.title,
      excerpt: post.excerpt,
      difficulty: post.difficulty,
      publishedAt: post.publishedAt,
      readingTimeMinutes: post.readingTimeMinutes,
      categoryName: post.category?.name || '',
      categorySlug: post.category?.slug || '',
      authorName: post.author?.displayName || '',
      authorSlug: post.author?.slug || '',
      imageUrl: resolveArticleImage(post, heroSlides.length),
      imageAlt: post.featuredImage?.altText || post.title,
    });
    if (heroSlides.length >= 3) break;
  }

  const leadStory = secondaryFeatured[0] || latestPosts[0] || featuredPost;
  const briefingList = (updatedPosts.length > 0 ? updatedPosts : latestPosts).slice(0, 5);
  const trendingStrip = (trendingPosts.length > 0 ? trendingPosts : latestPosts).slice(0, 5);
  const horizontalLatest = latestPosts[0] || null;
  const gridLatest = latestPosts.slice(1, 5);

  const findCategoryHref = (keywords, fallback) => {
    const match = categories.find((c) => keywords.some((kw) => c.slug.includes(kw)));
    return match ? `/category/${match.slug}` : fallback;
  };

  const coverageRows = [
    {
      num: '01',
      title: 'Networking & Protocols',
      summary: 'Routing, BGP, TLS inspection, packet capture, DNS, and zero-trust architecture.',
      href: findCategoryHref(['network'], '/blog'),
    },
    {
      num: '02',
      title: 'Web & API Security',
      summary: 'SSRF, authentication flaws, OAuth2/PKCE, injection testing, and real-world fixes.',
      href: findCategoryHref(['web', 'owasp', 'bug'], '/blog'),
    },
    {
      num: '03',
      title: 'Linux & Systems',
      summary: 'Kernel internals, eBPF, container isolation, permissions, and hardening guides.',
      href: findCategoryHref(['linux'], '/blog'),
    },
    {
      num: '04',
      title: 'Vulnerability Research',
      summary: 'Root-cause write-ups, penetration testing notes, malware analysis, and forensics.',
      href: findCategoryHref(['research', 'malware', 'forensic'], '/blog?difficulty=RESEARCH'),
    },
  ];

  const readingLevels = [
    {
      label: 'Foundations',
      desc: 'Core networking concepts, Linux commands, HTTP basics, and defensive habits.',
      href: '/blog?difficulty=BEGINNER',
    },
    {
      label: 'Intermediate',
      desc: 'Applied web testing, packet analysis, cloud IAM, and hands-on lab walkthroughs.',
      href: '/blog?difficulty=INTERMEDIATE',
    },
    {
      label: 'Research',
      desc: 'Deep technical analyses, exploit chains, and architecture-level defense.',
      href: '/blog?difficulty=RESEARCH',
    },
  ];

  return (
    <div className="flex flex-col">
      {!dbConnected && (
        <div className="border-b border-amber-500/25 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-900 dark:text-amber-200">
          <div className="mx-auto flex max-w-publication items-center gap-2 sm:px-2 lg:px-4">
            <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            <p>Articles are temporarily unavailable. Please refresh in a moment.</p>
          </div>
        </div>
      )}

      {/* BAND 1 — Full-Bleed Magazine Cover Hero Slider */}
      <HeroSlider
        slides={heroSlides}
        fallbackTagline={settings?.tagline}
        fallbackDescription={settings?.description}
      />

      {/* BAND 2 — Frameless Numbered Most-Read Strip */}
      {trendingStrip.length > 0 && (
        <section
          aria-label="Most read stories"
          className="border-b border-border bg-surface"
        >
          <div className="mx-auto max-w-publication px-4 py-7 sm:px-6 lg:px-8">
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink">
                Most Read
              </h2>
              <Link
                href="/blog?sort=popular"
                className="text-xs font-semibold text-accent-ink hover:underline"
              >
                See all →
              </Link>
            </div>
            <div className="grid divide-y divide-border lg:grid-cols-5 lg:divide-x lg:divide-y-0">
              {trendingStrip.map((post, idx) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group flex items-start gap-3 py-3.5 lg:px-5 lg:py-0 lg:first:pl-0 lg:last:pr-0"
                >
                  <span className="font-display text-2xl font-bold leading-none tabular-nums text-border-strong transition-colors group-hover:text-accent">
                    {idx + 1}
                  </span>
                  <div className="min-w-0">
                    {post.category && (
                      <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.08em] text-accent-ink">
                        {post.category.name}
                      </span>
                    )}
                    <p className="font-display line-clamp-2 text-[13.5px] font-bold leading-snug tracking-[-0.01em] text-ink transition-colors group-hover:text-accent">
                      {post.title}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {adSlots.header_banner && (
        <div className="mx-auto w-full max-w-publication px-4 pt-8 sm:px-6 lg:px-8">
          <AdSlotRenderer placement={adSlots.header_banner} />
        </div>
      )}

      {/* BAND 3 — Asymmetric Newspaper Front Page */}
      <section className="mx-auto w-full max-w-publication px-4 py-14 sm:px-6 lg:px-8">
        <div className="section-rule mb-8 flex items-baseline justify-between pt-3">
          <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-ink sm:text-[1.9rem]">
            Top Stories
          </h2>
          <Link href="/blog" className="text-xs font-bold uppercase tracking-[0.08em] text-ink-muted hover:text-accent">
            Full Archive →
          </Link>
        </div>

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Oversized Frameless Lead Feature */}
          <div className="lg:col-span-7">
            {leadStory ? (
              <article className="group">
                <Link
                  href={`/blog/${leadStory.slug}`}
                  className="relative mb-5 block aspect-[16/10] w-full overflow-hidden bg-subtle"
                >
                  <Image
                    src={resolveArticleImage(leadStory, 1)}
                    alt={leadStory.featuredImage?.altText || leadStory.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 720px"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.025]"
                  />
                </Link>
                {leadStory.category && (
                  <Link
                    href={`/category/${leadStory.category.slug}`}
                    className="mb-2 inline-block text-[11px] font-bold uppercase tracking-[0.1em] text-accent-ink hover:underline"
                  >
                    {leadStory.category.name}
                  </Link>
                )}
                <h3 className="font-display text-3xl font-bold leading-[1.1] tracking-[-0.03em] text-ink transition-colors group-hover:text-accent sm:text-4xl">
                  <Link href={`/blog/${leadStory.slug}`}>{leadStory.title}</Link>
                </h3>
                {leadStory.excerpt && (
                  <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-ink-muted">
                    {leadStory.excerpt}
                  </p>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-2 text-xs text-ink-faint">
                  {leadStory.author && (
                    <Link
                      href={`/author/${leadStory.author.slug}`}
                      className="font-semibold text-ink hover:text-accent"
                    >
                      By {leadStory.author.displayName}
                    </Link>
                  )}
                  <span>·</span>
                  <time dateTime={leadStory.publishedAt ? new Date(leadStory.publishedAt).toISOString() : undefined}>
                    {formatDate(leadStory.publishedAt)}
                  </time>
                  <span>·</span>
                  <span>{leadStory.readingTimeMinutes || 1} min read</span>
                </div>
              </article>
            ) : (
              <p className="py-12 text-sm text-ink-muted">
                Publish your first article inside the Admin Console to feature it here.
              </p>
            )}
          </div>

          {/* Vertical Hairline-Ruled Briefing Ledger */}
          <aside className="lg:col-span-5 lg:border-l lg:border-border lg:pl-10">
            <div className="mb-4 flex items-baseline justify-between border-b border-ink pb-2">
              <h3 className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink">
                Recently Updated
              </h3>
              <Link href="/blog?sort=updated" className="text-xs font-medium text-ink-faint hover:text-accent">
                More
              </Link>
            </div>
            {briefingList.length === 0 ? (
              <p className="py-6 text-xs text-ink-faint">Updated articles and notes will appear here.</p>
            ) : (
              <ul className="divide-y divide-border">
                {briefingList.map((post, idx) => (
                  <li key={post.id} className="py-4 first:pt-1 last:pb-0">
                    <ArticleCard post={post} variant="compact" fallbackIndex={idx} />
                  </li>
                ))}
              </ul>
            )}
          </aside>
        </div>
      </section>

      {/* BAND 4 — Full-Bleed Carbon Ruled Coverage Index (Zero AI Card Soup) */}
      <section className="band-carbon py-16">
        <div className="mx-auto max-w-publication px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-4">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#ff6f56]">
                Coverage
              </p>
              <h2 className="font-display text-3xl font-bold leading-tight tracking-[-0.03em] text-white sm:text-4xl">
                What we write about.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-stone-400">
                Deep hands-on write-ups across offense, defense, Linux, and network infrastructure.
              </p>
            </div>

            <div className="divide-y divide-white/15 border-y border-white/15 lg:col-span-8">
              {coverageRows.map((row) => (
                <Link
                  key={row.num}
                  href={row.href}
                  className="group flex items-start justify-between gap-6 py-6 transition-colors hover:bg-white/[0.03] sm:items-center sm:px-3"
                >
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
                    <span className="font-display text-sm font-bold tabular-nums text-[#ff6f56]">
                      {row.num}
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-white transition-colors group-hover:text-[#ff8c75]">
                        {row.title}
                      </h3>
                      <p className="mt-1 text-sm text-stone-400">{row.summary}</p>
                    </div>
                  </div>
                  <ArrowRight
                    className="mt-1 h-5 w-5 shrink-0 text-stone-500 transition-transform duration-200 group-hover:translate-x-1.5 group-hover:text-[#ff6f56] sm:mt-0"
                    aria-hidden="true"
                  />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* BAND 5 — Clean Horizontal Topic Strip + Unboxed Latest Grid */}
      <section className="mx-auto w-full max-w-publication px-4 py-14 sm:px-6 lg:px-8">
        {categories.length > 0 && (
          <div className="mb-12 flex flex-wrap items-baseline gap-x-6 gap-y-2.5 border-b border-border pb-6">
            <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink-faint">
              Topics:
            </span>
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/category/${cat.slug}`}
                className="inline-flex items-baseline gap-1 text-sm font-semibold text-ink transition-colors hover:text-accent"
              >
                {cat.name}
                <sup className="text-[10px] font-medium tabular-nums text-ink-faint">
                  {cat._count?.posts ?? 0}
                </sup>
              </Link>
            ))}
          </div>
        )}

        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="section-rule mb-8 flex items-baseline justify-between pt-3">
              <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-ink sm:text-[1.9rem]">
                Latest Articles
              </h2>
              <Link href="/blog" className="text-xs font-bold uppercase tracking-[0.08em] text-accent-ink hover:underline">
                View all →
              </Link>
            </div>

            {!horizontalLatest ? (
              <p className="py-10 text-sm text-ink-muted">No published articles yet.</p>
            ) : (
              <div className="space-y-8">
                <ArticleCard post={horizontalLatest} variant="horizontal" fallbackIndex={0} />
                {gridLatest.length > 0 && (
                  <div className="grid gap-x-7 gap-y-10 sm:grid-cols-2">
                    {gridLatest.map((post, idx) => (
                      <ArticleCard key={post.id} post={post} variant="grid" fallbackIndex={idx + 1} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Slim Sticky Editorial Sidebar */}
          <aside className="lg:col-span-4">
            <div className="space-y-8 lg:sticky lg:top-24">
              {adSlots.sidebar_top && <AdSlotRenderer placement={adSlots.sidebar_top} />}

              <NewsletterForm compact />

              {popularTags.length > 0 && (
                <div className="border-t border-border pt-5">
                  <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.12em] text-ink">
                    Popular Tags
                  </h3>
                  <div className="flex flex-wrap gap-x-4 gap-y-2">
                    {popularTags.map((tag) => (
                      <Link
                        key={tag.id}
                        href={`/tag/${tag.slug}`}
                        className="text-xs font-medium text-ink-muted underline decoration-border underline-offset-4 transition-colors hover:text-accent hover:decoration-accent"
                      >
                        #{tag.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </aside>
        </div>
      </section>

      {/* BAND 6 — Reading Levels & Contributors (Frameless Hairline Split) */}
      <section className="mx-auto w-full max-w-publication px-4 pb-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="section-rule mb-6 pt-3">
              <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-ink">
                Browse by Level
              </h2>
            </div>
            <div className="divide-y divide-border border-b border-border">
              {readingLevels.map((lvl) => (
                <Link
                  key={lvl.label}
                  href={lvl.href}
                  className="group flex items-center justify-between gap-6 py-5"
                >
                  <div>
                    <h3 className="font-display text-lg font-bold text-ink transition-colors group-hover:text-accent">
                      {lvl.label}
                    </h3>
                    <p className="mt-1 text-sm text-ink-muted">{lvl.desc}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-ink-faint transition-transform group-hover:translate-x-1 group-hover:text-accent" />
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="section-rule mb-6 pt-3">
              <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-ink">
                Writers
              </h2>
            </div>
            {authors.length === 0 ? (
              <p className="text-sm text-ink-faint">Contributor profiles appear here once added.</p>
            ) : (
              <div className="divide-y divide-border border-b border-border">
                {authors.slice(0, 4).map((author) => (
                  <Link
                    key={author.id}
                    href={`/author/${author.slug}`}
                    className="group flex items-center gap-4 py-4"
                  >
                    <Image
                      src={author.avatarUrl || '/images/editorial/author-portrait.webp'}
                      alt={author.displayName}
                      width={52}
                      height={52}
                      className="h-[52px] w-[52px] shrink-0 rounded-full object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display truncate text-base font-bold text-ink transition-colors group-hover:text-accent">
                        {author.displayName}
                      </h3>
                      <p className="truncate text-xs text-ink-muted">
                        {author.headline || 'Security Writer'}
                      </p>
                    </div>
                    <span className="shrink-0 text-xs tabular-nums text-ink-faint">
                      {author._count?.posts ?? 0} stories
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {adSlots.footer_banner && (
        <div className="mx-auto w-full max-w-publication px-4 pb-12 sm:px-6 lg:px-8">
          <AdSlotRenderer placement={adSlots.footer_banner} />
        </div>
      )}

      {/* BAND 7 — Warm Newsprint Typographic Newsletter Strip */}
      <section id="newsletter" className="border-t-2 border-ink bg-subtle py-16">
        <div className="mx-auto grid max-w-publication items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <h2 className="font-display text-3xl font-bold leading-tight tracking-[-0.035em] text-ink sm:text-4xl">
              One email a week.
            </h2>
            <p className="mt-2.5 max-w-md text-sm leading-relaxed text-ink-muted">
              New cybersecurity write-ups, networking guides, and tutorials straight to your inbox.
            </p>
          </div>
          <div className="lg:col-span-6">
            <NewsletterForm variant="band" />
            <p className="mt-3 text-xs text-ink-faint">
              Confirm once by email. Unsubscribe anytime.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
