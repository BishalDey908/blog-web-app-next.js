import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ShieldAlert } from 'lucide-react';
import { getHomepageData, getSiteContext } from '@/lib/queries/public';
import { ArticleCard, resolveArticleImage } from '@/components/blog/ArticleCard';
import { HeroSlider } from '@/components/blog/HeroSlider';
import { EditorialCarousel } from '@/components/blog/EditorialCarousel';
import { ParallaxBanner } from '@/components/blog/ParallaxBanner';
import {
  MaskReveal,
  ParallaxFrame,
  ScrollReveal,
  SectionRule,
  StaggerGroup,
  StaggerItem,
} from '@/components/motion/ScrollReveal';
import { NewsletterForm } from '@/components/newsletter/NewsletterForm';
import { AdSlotRenderer } from '@/components/ads/AdSlotRenderer';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const TOPIC_PHOTOS = [
  '/images/editorial/network-parallax.webp',
  '/images/editorial/topic-linux.webp',
  '/images/editorial/hardware-parallax.webp',
  '/images/editorial/article-ssrf.webp',
  '/images/editorial/global-network.webp',
  '/images/editorial/article-oauth.webp',
  '/images/editorial/article-ebpf.webp',
  '/images/editorial/category-banner.webp',
];

function getTopicPhoto(slug = '', idx = 0) {
  const s = slug.toLowerCase();
  if (s.includes('network')) return '/images/editorial/network-parallax.webp';
  if (s.includes('linux')) return '/images/editorial/topic-linux.webp';
  if (s.includes('malware') || s.includes('forensic')) return '/images/editorial/hardware-parallax.webp';
  if (s.includes('web') || s.includes('owasp')) return '/images/editorial/article-ssrf.webp';
  if (s.includes('crypto')) return '/images/editorial/global-network.webp';
  if (s.includes('bug') || s.includes('oauth') || s.includes('ctf')) return '/images/editorial/article-oauth.webp';
  if (s.includes('pen') || s.includes('ethic')) return '/images/editorial/article-ebpf.webp';
  return TOPIC_PHOTOS[idx % TOPIC_PHOTOS.length];
}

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

  // Deduplicated featured slides for full-bleed cover Hero Slider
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
  const carouselPosts = [...trendingPosts, ...latestPosts]
    .filter((p, idx, arr) => p && arr.findIndex((x) => x.id === p.id) === idx)
    .slice(0, 6);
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

      {/* BAND 2 (Crisp White Gradient) — Numbered Most-Read Strip */}
      {trendingStrip.length > 0 && (
        <section aria-label="Most read stories" className="band-white relative border-b border-border">
          <div className="mx-auto max-w-publication px-4 py-8 sm:px-6 lg:px-8">
            <div className="mb-4 flex items-baseline justify-between">
              <h2 className="text-[11px] font-bold uppercase tracking-[0.12em] text-ink">
                Most Read
              </h2>
              <Link href="/blog?sort=popular" className="text-xs font-semibold text-accent-ink hover:underline">
                See all →
              </Link>
            </div>
            <StaggerGroup
              stagger={0.06}
              className="grid divide-y divide-border lg:grid-cols-5 lg:divide-x lg:divide-y-0"
            >
              {trendingStrip.map((post, idx) => (
                <StaggerItem key={post.id} y={14}>
                  <Link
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
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </section>
      )}

      {adSlots.header_banner && (
        <div className="band-paper">
          <div className="mx-auto w-full max-w-publication px-4 pt-8 sm:px-6 lg:px-8">
            <AdSlotRenderer placement={adSlots.header_banner} />
          </div>
        </div>
      )}

      {/* BAND 3 (Warm Editorial Paper Gradient) — Asymmetric Newspaper Front Page */}
      <section className="band-paper section-edge py-16 lg:py-20">
        <div className="mx-auto max-w-publication px-4 sm:px-6 lg:px-8">
          <SectionRule className="mb-8 flex items-baseline justify-between">
            <MaskReveal>
              <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-ink sm:text-[1.9rem]">
                Top Stories
              </h2>
            </MaskReveal>
            <Link href="/blog" className="text-xs font-bold uppercase tracking-[0.08em] text-ink-muted hover:text-accent">
              Full Archive →
            </Link>
          </SectionRule>

          <div className="grid gap-10 lg:grid-cols-12">
            <ScrollReveal className="lg:col-span-7">
              {leadStory ? (
                <article className="group">
                  <Link
                    href={`/blog/${leadStory.slug}`}
                    className="mb-5 block aspect-[16/10] w-full bg-subtle"
                  >
                    <ParallaxFrame shift={18} className="h-full w-full">
                      <Image
                        src={resolveArticleImage(leadStory, 1)}
                        alt={leadStory.featuredImage?.altText || leadStory.title}
                        fill
                        sizes="(max-width: 1024px) 100vw, 720px"
                        className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                      />
                    </ParallaxFrame>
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
                      <Link href={`/author/${leadStory.author.slug}`} className="font-semibold text-ink hover:text-accent">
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
            </ScrollReveal>

            <ScrollReveal delay={0.12} className="lg:col-span-5 lg:border-l lg:border-border lg:pl-10">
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
            </ScrollReveal>
          </div>
        </div>
      </section>

      {/* BAND 4 — Parallax Photography Divider #1 (Network & Infrastructure) */}
      <ParallaxBanner
        imageSrc="/images/editorial/network-parallax.webp"
        imageAlt="Fiber optic LC cables connected to a high-density network switch"
        eyebrow="Infrastructure & Defense"
        title="Understand the network down to the packet."
        description="Routing, TLS inspection, firewall architecture, Linux traffic control, and practical lab breakdowns written for engineers who build and defend real systems."
        ctaLabel="Explore Networking"
        ctaHref={findCategoryHref(['network'], '/blog')}
      />

      {/* BAND 5 (Crisp White Gradient) — Slider #2: Trending & Editor's Picks Carousel */}
      {carouselPosts.length > 0 && (
        <section className="band-white section-edge border-b border-border py-16 lg:py-20">
          <div className="mx-auto max-w-publication px-4 sm:px-6 lg:px-8">
            <EditorialCarousel
              eyebrow="Trending Carousel"
              title="Editor's Picks & Popular Reads"
              action={
                <Link
                  href="/blog?sort=popular"
                  className="hidden text-xs font-bold uppercase tracking-[0.08em] text-accent-ink hover:underline sm:inline"
                >
                  All Popular →
                </Link>
              }
            >
              {carouselPosts.map((post, idx) => (
                <article
                  key={post.id}
                  className="group w-[82%] shrink-0 snap-start sm:w-[46%] lg:w-[31.5%]"
                >
                  <Link
                    href={`/blog/${post.slug}`}
                    className="relative mb-3.5 block aspect-[16/10] w-full overflow-hidden bg-subtle"
                  >
                    <Image
                      src={resolveArticleImage(post, idx)}
                      alt={post.featuredImage?.altText || post.title}
                      fill
                      sizes="(max-width: 640px) 82vw, (max-width: 1024px) 46vw, 390px"
                      className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                    <span className="absolute left-3 top-3 bg-[#0E0E10]/85 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.08em] text-white">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </Link>
                  {post.category && (
                    <Link
                      href={`/category/${post.category.slug}`}
                      className="mb-1 inline-block text-[10px] font-bold uppercase tracking-[0.09em] text-accent-ink hover:underline"
                    >
                      {post.category.name}
                    </Link>
                  )}
                  <h3 className="font-display line-clamp-2 text-lg font-bold leading-snug tracking-[-0.02em] text-ink transition-colors group-hover:text-accent">
                    <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                  </h3>
                  <p className="mt-2 text-xs text-ink-faint">
                    {formatDate(post.publishedAt)} · {post.readingTimeMinutes || 1} min read
                  </p>
                </article>
              ))}
            </EditorialCarousel>
          </div>
        </section>
      )}

      {/* BAND 6 (Theme-Aware Cool Slate Gradient) — Ruled Coverage Index */}
      <section className="band-coverage section-edge border-b border-border py-16 lg:py-20">
        <div className="mx-auto max-w-publication px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <ScrollReveal className="lg:col-span-4">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.12em] text-accent-ink">
                Coverage
              </p>
              <MaskReveal>
                <h2 className="font-display text-3xl font-bold leading-tight tracking-[-0.03em] text-ink sm:text-4xl">
                  What we write about.
                </h2>
              </MaskReveal>
              <p className="mt-4 text-sm leading-relaxed text-ink-muted">
                Deep hands-on write-ups across offense, defense, Linux, and network infrastructure.
              </p>
            </ScrollReveal>

            <StaggerGroup
              stagger={0.07}
              className="divide-y divide-border-strong border-y border-border-strong lg:col-span-8"
            >
              {coverageRows.map((row) => (
                <StaggerItem key={row.num} y={16}>
                  <Link
                    href={row.href}
                    className="group flex items-start justify-between gap-6 py-6 transition-colors hover:bg-ink/[0.03] sm:items-center sm:px-3"
                  >
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-6">
                      <span className="font-display text-sm font-bold tabular-nums text-accent-ink">
                        {row.num}
                      </span>
                      <div>
                        <h3 className="font-display text-xl font-bold tracking-[-0.02em] text-ink transition-colors group-hover:text-accent">
                          {row.title}
                        </h3>
                        <p className="mt-1 text-sm text-ink-muted">{row.summary}</p>
                      </div>
                    </div>
                    <ArrowRight
                      className="mt-1 h-5 w-5 shrink-0 text-ink-faint transition-transform duration-200 group-hover:translate-x-1.5 group-hover:text-accent sm:mt-0"
                      aria-hidden="true"
                    />
                  </Link>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </div>
      </section>

      {/* BAND 7 (Warm Stone Gradient) — Slider #3: Visual Topics Photo Carousel */}
      {categories.length > 0 && (
        <section className="band-stone section-edge border-b border-border py-16 lg:py-20">
          <div className="mx-auto max-w-publication px-4 sm:px-6 lg:px-8">
            <EditorialCarousel
              eyebrow="Browse by Subject"
              title="Explore Topics"
              action={
                <Link
                  href="/search"
                  className="hidden text-xs font-bold uppercase tracking-[0.08em] text-accent-ink hover:underline sm:inline"
                >
                  Search Index →
                </Link>
              }
            >
              {categories.slice(0, 10).map((cat, idx) => (
                <Link
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  className="group relative flex aspect-[4/3] w-[78%] shrink-0 snap-start items-end overflow-hidden bg-[#0E0E10] p-5 sm:w-[44%] lg:w-[27.5%]"
                >
                  <Image
                    src={getTopicPhoto(cat.slug, idx)}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 78vw, (max-width: 1024px) 44vw, 350px"
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#09090b]/95 via-[#09090b]/45 to-transparent"
                  />
                  <div className="relative z-10 w-full">
                    <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#ff8c75]">
                      {cat._count?.posts ?? 0} {cat._count?.posts === 1 ? 'story' : 'stories'}
                    </span>
                    <h3 className="font-display mt-1 text-xl font-bold leading-tight tracking-[-0.02em] text-white">
                      {cat.name}
                    </h3>
                    <span className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-stone-200 transition-colors group-hover:text-white">
                      Browse <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>
              ))}
            </EditorialCarousel>
          </div>
        </section>
      )}

      {/* BAND 8 (Crisp White Gradient) — Latest Articles Grid + Sticky Sidebar */}
      <section className="band-white section-edge py-16 lg:py-20">
        <div className="mx-auto max-w-publication px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <SectionRule className="mb-8 flex items-baseline justify-between">
                <MaskReveal>
                  <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-ink sm:text-[1.9rem]">
                    Latest Articles
                  </h2>
                </MaskReveal>
                <Link href="/blog" className="text-xs font-bold uppercase tracking-[0.08em] text-accent-ink hover:underline">
                  View all →
                </Link>
              </SectionRule>

              {!horizontalLatest ? (
                <p className="py-10 text-sm text-ink-muted">No published articles yet.</p>
              ) : (
                <div className="space-y-8">
                  <ScrollReveal>
                    <ArticleCard post={horizontalLatest} variant="horizontal" fallbackIndex={0} />
                  </ScrollReveal>
                  {gridLatest.length > 0 && (
                    <StaggerGroup stagger={0.07} className="grid gap-x-7 gap-y-10 sm:grid-cols-2">
                      {gridLatest.map((post, idx) => (
                        <StaggerItem key={post.id}>
                          <ArticleCard post={post} variant="grid" fallbackIndex={idx + 1} />
                        </StaggerItem>
                      ))}
                    </StaggerGroup>
                  )}
                </div>
              )}
            </div>

            <aside className="lg:col-span-4 lg:border-l lg:border-border lg:pl-10">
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
        </div>
      </section>

      {/* BAND 9 — Parallax Photography Divider #2 (Hardware & Research) */}
      <ParallaxBanner
        imageSrc="/images/editorial/hardware-parallax.webp"
        imageAlt="Macro photograph of a dark hard drive platter and actuator arm"
        eyebrow="Security Research"
        title="From packet captures to root cause."
        description="Every vulnerability write-up focuses on how the flaw works underneath, how to reproduce it safely in a lab, and how to fix it permanently."
        ctaLabel="Browse Research"
        ctaHref="/blog?difficulty=RESEARCH"
        align="center"
        heightClass="min-h-[360px] sm:min-h-[420px]"
      />

      {/* BAND 10 (Soft Mist Gradient) — Reading Levels & Writers */}
      <section className="band-mist section-edge border-b border-border py-16 lg:py-20">
        <div className="mx-auto max-w-publication px-4 sm:px-6 lg:px-8">
          <div className="grid gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionRule className="mb-6">
                <MaskReveal>
                  <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-ink">
                    Browse by Level
                  </h2>
                </MaskReveal>
              </SectionRule>
              <StaggerGroup stagger={0.07} className="divide-y divide-border border-b border-border">
                {readingLevels.map((lvl) => (
                  <StaggerItem key={lvl.label} y={14}>
                    <Link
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
                  </StaggerItem>
                ))}
              </StaggerGroup>
            </div>

            <div className="lg:col-span-5">
              <SectionRule className="mb-6">
                <MaskReveal delay={0.06}>
                  <h2 className="font-display text-2xl font-bold tracking-[-0.03em] text-ink">
                    Writers
                  </h2>
                </MaskReveal>
              </SectionRule>
              {authors.length === 0 ? (
                <p className="text-sm text-ink-faint">Contributor profiles appear here once added.</p>
              ) : (
                <StaggerGroup stagger={0.07} className="divide-y divide-border border-b border-border">
                  {authors.slice(0, 4).map((author) => (
                    <StaggerItem key={author.id} y={14}>
                      <Link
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
                    </StaggerItem>
                  ))}
                </StaggerGroup>
              )}
            </div>
          </div>
        </div>
      </section>

      {adSlots.footer_banner && (
        <div className="band-mist">
          <div className="mx-auto w-full max-w-publication px-4 pb-12 sm:px-6 lg:px-8">
            <AdSlotRenderer placement={adSlots.footer_banner} />
          </div>
        </div>
      )}

      {/* BAND 11 (Minimal Vermilion-Tinted Warm Gradient) — Typographic Newsletter Strip */}
      <section id="newsletter" className="band-newsletter section-edge border-t-2 border-ink py-16 lg:py-20">
        <ScrollReveal className="mx-auto grid max-w-publication items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <MaskReveal>
              <h2 className="font-display text-3xl font-bold leading-tight tracking-[-0.035em] text-ink sm:text-4xl">
                One email a week.
              </h2>
            </MaskReveal>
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
        </ScrollReveal>
      </section>
    </div>
  );
}
