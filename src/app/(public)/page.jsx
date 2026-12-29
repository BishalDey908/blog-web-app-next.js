import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowRight,
  Bug,
  Clock,
  Cpu,
  Globe,
  KeyRound,
  Layers,
  Lock,
  Network,
  RefreshCw,
  Shield,
  ShieldAlert,
  Terminal,
  TrendingUp,
  Wifi,
} from 'lucide-react';
import { getHomepageData, getSiteContext } from '@/lib/queries/public';
import { ArticleCard, DIFFICULTY_META, resolveArticleImage } from '@/components/blog/ArticleCard';
import { HeroSlider } from '@/components/blog/HeroSlider';
import { NewsletterForm } from '@/components/newsletter/NewsletterForm';
import { AdSlotRenderer } from '@/components/ads/AdSlotRenderer';
import { Badge } from '@/components/ui/Badge';
import { formatDate } from '@/lib/utils';

export const dynamic = 'force-dynamic';

function pickTopicIcon(slug = '') {
  const s = slug.toLowerCase();
  if (s.includes('network') || s.includes('wifi')) return Network;
  if (s.includes('linux') || s.includes('kernel')) return Terminal;
  if (s.includes('web') || s.includes('owasp')) return Globe;
  if (s.includes('bug') || s.includes('bounty') || s.includes('ctf')) return Bug;
  if (s.includes('crypto')) return KeyRound;
  if (s.includes('malware') || s.includes('forensic')) return ShieldAlert;
  if (s.includes('pen') || s.includes('ethic')) return Shield;
  if (s.includes('tool')) return Cpu;
  return Lock;
}

const TOPIC_ACCENTS = [
  'from-blue-600 to-cyan-500',
  'from-cyan-600 to-emerald-500',
  'from-indigo-600 to-blue-500',
  'from-slate-700 to-blue-600',
];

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

  // Build up to 3 deduplicated hero slides from real database posts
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
      authorAvatar: post.author?.avatarUrl || '',
      imageUrl: resolveArticleImage(post, heroSlides.length),
      imageAlt: post.featuredImage?.altText || post.title,
    });
    if (heroSlides.length >= 3) break;
  }

  const spotlightPost = secondaryFeatured[0] || latestPosts[0] || featuredPost;
  const leadLatest = latestPosts[0] || null;
  const gridLatest = latestPosts.slice(1, 5);
  const trendingRail = trendingPosts.length > 0 ? trendingPosts.slice(0, 5) : latestPosts.slice(0, 5);

  const findCategoryHref = (keywords, fallback) => {
    const match = categories.find((c) => keywords.some((kw) => c.slug.includes(kw)));
    return match ? `/category/${match.slug}` : fallback;
  };

  const insightsPillars = [
    {
      code: 'SEC-01',
      title: 'Network & Packet Engineering',
      desc: 'BGP, TLS inspection, zero-trust routing, eBPF observability, and traffic analysis at wire speed.',
      href: findCategoryHref(['network'], '/blog'),
      icon: Wifi,
    },
    {
      code: 'SEC-02',
      title: 'Web & API Exploitation',
      desc: 'SSRF, OAuth2/PKCE flaws, GraphQL injection, parser differentials, and real-world remediation.',
      href: findCategoryHref(['web', 'owasp', 'bug'], '/blog'),
      icon: Globe,
    },
    {
      code: 'SEC-03',
      title: 'Linux Internals & Hardening',
      desc: 'Kernel security modules, seccomp, namespaces, privilege escalation paths, and container isolation.',
      href: findCategoryHref(['linux'], '/blog'),
      icon: Terminal,
    },
    {
      code: 'SEC-04',
      title: 'Vulnerability Research & Ops',
      desc: 'Methodologies, exploit root-cause analysis, detection engineering, and incident forensics.',
      href: findCategoryHref(['research', 'malware', 'forensic'], '/blog?difficulty=RESEARCH'),
      icon: Shield,
    },
  ];

  const learningPaths = [
    {
      level: 'Track 01',
      title: 'Security & Networking Foundations',
      desc: 'Start with core protocols, Linux fundamentals, HTTP mechanics, and threat modeling basics.',
      href: '/blog?difficulty=BEGINNER',
      badge: 'Foundations',
      variant: 'success',
    },
    {
      level: 'Track 02',
      title: 'Applied Offense & Defense',
      desc: 'Hands-on web exploitation labs, Active Directory defense, cloud IAM, and packet forensics.',
      href: '/blog?difficulty=INTERMEDIATE',
      badge: 'Intermediate',
      variant: 'accent',
    },
    {
      level: 'Track 03',
      title: 'Advanced Research & Internals',
      desc: 'Deep technical write-ups covering exploit chains, kernel telemetry, and architectural reviews.',
      href: '/blog?difficulty=RESEARCH',
      badge: 'Research',
      variant: 'cyan',
    },
  ];

  return (
    <div className="flex flex-col">
      {!dbConnected && (
        <div className="border-b border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-amber-900 dark:text-amber-200">
          <div className="mx-auto flex max-w-publication items-center gap-2.5 px-0 sm:px-2 lg:px-4">
            <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
            <p>
              <strong>Database unavailable:</strong> Ensure{' '}
              <code className="font-mono">DATABASE_URL</code> or Amplify Gen 3 database bindings are
              configured and run <code className="font-mono">npm run db:migrate &amp;&amp; npm run db:seed</code>.
            </p>
          </div>
        </div>
      )}

      {/* BAND 1 — Cinematic Deep Navy Hero Slider */}
      <HeroSlider
        slides={heroSlides}
        fallbackTagline={settings?.tagline}
        fallbackDescription={settings?.description}
      />

      {/* BAND 2 — Numbered Trending Ledger Rail */}
      {trendingRail.length > 0 && (
        <section
          aria-label="Trending cybersecurity articles"
          className="border-b border-border bg-surface"
        >
          <div className="mx-auto max-w-publication px-4 py-5 sm:px-6 lg:px-8">
            <div className="mb-3 flex items-center justify-between">
              <span className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-signal">
                <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                Trending Dispatch
              </span>
              <Link
                href="/blog?sort=popular"
                className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted transition-colors hover:text-accent"
              >
                Most Read →
              </Link>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {trendingRail.map((post, idx) => (
                <Link
                  key={post.id}
                  href={`/blog/${post.slug}`}
                  className="group flex flex-col justify-between border-t border-border pt-3 transition-colors hover:border-accent lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0 lg:first:border-l-0 lg:first:pl-0"
                >
                  <div>
                    <div className="mb-1.5 flex items-center gap-2">
                      <span className="font-mono text-xs font-bold tabular-nums text-accent">
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                      {post.category && (
                        <span className="truncate font-mono text-[10px] uppercase tracking-wider text-ink-faint">
                          {post.category.name}
                        </span>
                      )}
                    </div>
                    <h2 className="font-display line-clamp-2 text-[13.5px] font-semibold leading-snug tracking-[-0.01em] text-ink transition-colors group-hover:text-accent">
                      {post.title}
                    </h2>
                  </div>
                  <span className="mt-2 font-mono text-[10px] tabular-nums text-ink-faint">
                    {post.readingTimeMinutes || 1} min read
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Optional Header Sponsor Slot (only renders when configured in Admin) */}
      {adSlots.header_banner && (
        <div className="mx-auto w-full max-w-publication px-4 pt-6 sm:px-6 lg:px-8">
          <AdSlotRenderer placement={adSlots.header_banner} />
        </div>
      )}

      {/* BAND 3 — Asymmetric Featured Spotlight + Recently Updated */}
      <section className="mx-auto w-full max-w-publication px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-signal">
              Editorial Selection
            </span>
            <h2 className="font-display mt-1 text-2xl font-bold tracking-[-0.025em] text-ink sm:text-[1.75rem]">
              Featured Analysis &amp; Updates
            </h2>
          </div>
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent transition-colors hover:underline"
          >
            View full archive <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Spotlight Card */}
          {spotlightPost ? (
            <article className="editorial-card-hover group flex flex-col justify-between overflow-hidden rounded-xl border border-border bg-surface lg:col-span-8">
              <div className="grid h-full md:grid-cols-12">
                <Link
                  href={`/blog/${spotlightPost.slug}`}
                  className="relative block aspect-[16/10] overflow-hidden bg-slate-900 md:col-span-6 md:aspect-auto md:min-h-[300px]"
                >
                  <Image
                    src={resolveArticleImage(spotlightPost, 1)}
                    alt={spotlightPost.featuredImage?.altText || spotlightPost.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 480px"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-tr from-[#070b14]/55 via-transparent to-transparent"
                  />
                </Link>

                <div className="flex flex-col justify-between p-6 md:col-span-6 lg:p-7">
                  <div>
                    <div className="mb-3 flex flex-wrap items-center gap-2">
                      {spotlightPost.category && (
                        <Link href={`/category/${spotlightPost.category.slug}`}>
                          <Badge variant="accent">{spotlightPost.category.name}</Badge>
                        </Link>
                      )}
                      <Badge variant={(DIFFICULTY_META[spotlightPost.difficulty] || DIFFICULTY_META.INTERMEDIATE).variant}>
                        {(DIFFICULTY_META[spotlightPost.difficulty] || DIFFICULTY_META.INTERMEDIATE).label}
                      </Badge>
                    </div>
                    <h3 className="font-display text-2xl font-bold leading-tight tracking-[-0.025em] text-ink transition-colors group-hover:text-accent">
                      <Link href={`/blog/${spotlightPost.slug}`}>{spotlightPost.title}</Link>
                    </h3>
                    {spotlightPost.excerpt && (
                      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-ink-muted">
                        {spotlightPost.excerpt}
                      </p>
                    )}
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs text-ink-faint">
                    <div className="flex items-center gap-2">
                      {spotlightPost.author && (
                        <Link
                          href={`/author/${spotlightPost.author.slug}`}
                          className="font-medium text-ink-muted hover:text-accent"
                        >
                          {spotlightPost.author.displayName}
                        </Link>
                      )}
                      <span>·</span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums">
                        <Clock className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
                        {spotlightPost.readingTimeMinutes || 1} min
                      </span>
                    </div>
                    <Link
                      href={`/blog/${spotlightPost.slug}`}
                      className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent hover:underline"
                    >
                      Read →
                    </Link>
                  </div>
                </div>
              </div>
            </article>
          ) : (
            <div className="rounded-xl border border-border bg-surface p-10 text-center text-sm text-ink-muted lg:col-span-8">
              Published investigations will appear here once articles are created in the Admin Console.
            </div>
          )}

          {/* Recently Updated Feed */}
          <aside className="flex flex-col justify-between rounded-xl border border-border bg-surface p-6 lg:col-span-4">
            <div>
              <div className="mb-4 flex items-center justify-between border-b border-border pb-3">
                <h3 className="inline-flex items-center gap-2 font-display text-sm font-bold text-ink">
                  <RefreshCw className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
                  Recently Updated
                </h3>
                <Link
                  href="/blog?sort=updated"
                  className="font-mono text-[10px] uppercase tracking-wider text-ink-faint hover:text-accent"
                >
                  All
                </Link>
              </div>

              {(updatedPosts.length > 0 ? updatedPosts : latestPosts.slice(0, 4)).length === 0 ? (
                <p className="text-xs text-ink-faint">Updated guides and advisories appear here.</p>
              ) : (
                <ul className="divide-y divide-border">
                  {(updatedPosts.length > 0 ? updatedPosts : latestPosts.slice(0, 4)).map((post) => (
                    <li key={post.id} className="py-3 first:pt-0 last:pb-0">
                      <Link href={`/blog/${post.slug}`} className="group block">
                        <div className="mb-1 flex items-center justify-between gap-2 font-mono text-[10px]">
                          <span className="truncate uppercase tracking-wider text-signal">
                            {post.category?.name || 'Advisory'}
                          </span>
                          <time
                            dateTime={new Date(post.contentUpdatedAt || post.publishedAt).toISOString()}
                            className="shrink-0 text-ink-faint"
                          >
                            {formatDate(post.contentUpdatedAt || post.publishedAt)}
                          </time>
                        </div>
                        <p className="font-display line-clamp-2 text-[13.5px] font-semibold leading-snug text-ink transition-colors group-hover:text-accent">
                          {post.title}
                        </p>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="mt-5 border-t border-border pt-3.5">
              <Link
                href="/blog?sort=updated"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-border bg-subtle/70 py-2 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-ink-muted transition-colors hover:border-accent hover:text-accent"
              >
                Browse Revised Tutorials <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </aside>
        </div>
      </section>

      {/* BAND 4 — Explore Topics (Visual Category Grid) */}
      {categories.length > 0 && (
        <section className="border-y border-border bg-surface py-14">
          <div className="mx-auto max-w-publication px-4 sm:px-6 lg:px-8">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-signal">
                  Knowledge Index
                </span>
                <h2 className="font-display mt-1 text-2xl font-bold tracking-[-0.025em] text-ink sm:text-[1.75rem]">
                  Explore Topics
                </h2>
              </div>
              <Link
                href="/search"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-accent hover:underline"
              >
                Filter by topic &amp; level <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
              {categories.slice(0, 8).map((cat, idx) => {
                const Icon = pickTopicIcon(cat.slug);
                const grad = TOPIC_ACCENTS[idx % TOPIC_ACCENTS.length];
                return (
                  <Link
                    key={cat.id}
                    href={`/category/${cat.slug}`}
                    className="editorial-card-hover group relative overflow-hidden rounded-xl border border-border bg-canvas p-5"
                  >
                    <div
                      aria-hidden="true"
                      className={`absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r ${grad} opacity-60 transition-opacity group-hover:opacity-100`}
                    />
                    <div className="flex items-start justify-between gap-3">
                      <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-accent transition-colors group-hover:border-accent/40 group-hover:bg-accent-soft">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span className="rounded bg-surface px-2 py-0.5 font-mono text-[10px] tabular-nums text-ink-faint border border-border">
                        {cat._count?.posts ?? 0} posts
                      </span>
                    </div>
                    <h3 className="font-display mt-4 text-[15.5px] font-bold tracking-[-0.015em] text-ink transition-colors group-hover:text-accent">
                      {cat.name}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-muted">
                      {cat.description || `Technical articles, field guides, and analysis in ${cat.name}.`}
                    </p>
                    <span className="mt-3.5 inline-flex items-center gap-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-faint transition-colors group-hover:text-accent">
                      Explore <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* BAND 5 — Latest Articles Asymmetric Editorial Grid + Sticky Right Rail */}
      <section className="mx-auto w-full max-w-publication px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div>
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-signal">
                  Fresh Research
                </span>
                <h2 className="font-display mt-1 text-2xl font-bold tracking-[-0.025em] text-ink sm:text-[1.75rem]">
                  Latest Articles
                </h2>
              </div>
              <Link
                href="/blog"
                className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
              >
                All articles <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {!leadLatest ? (
              <div className="rounded-xl border border-border bg-surface p-12 text-center text-sm text-ink-muted">
                No published articles yet. Create your first article inside the Admin CMS.
              </div>
            ) : (
              <div className="space-y-6">
                <ArticleCard post={leadLatest} variant="horizontal" fallbackIndex={0} />
                {gridLatest.length > 0 && (
                  <div className="grid gap-6 sm:grid-cols-2">
                    {gridLatest.map((post, idx) => (
                      <ArticleCard key={post.id} post={post} variant="grid" fallbackIndex={idx + 1} />
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Sticky Right Rail */}
          <aside className="space-y-6 lg:col-span-4">
            <div className="space-y-6 lg:sticky lg:top-24">
              {/* Editor's / Popular Picks */}
              <div className="rounded-xl border border-border bg-surface p-5">
                <h3 className="mb-4 border-b border-border pb-2.5 font-display text-sm font-bold text-ink">
                  Most Popular This Week
                </h3>
                {trendingRail.length === 0 ? (
                  <p className="text-xs text-ink-faint">Popular articles appear as readers engage.</p>
                ) : (
                  <div className="divide-y divide-border">
                    {trendingRail.slice(0, 4).map((post, idx) => (
                      <ArticleCard key={post.id} post={post} variant="compact" fallbackIndex={idx} />
                    ))}
                  </div>
                )}
              </div>

              {/* CLS-safe Sidebar Sponsor Unit (hidden cleanly when unconfigured) */}
              {adSlots.sidebar_top && <AdSlotRenderer placement={adSlots.sidebar_top} />}

              {/* Compact Newsletter */}
              <NewsletterForm compact />

              {/* Popular Tags */}
              {popularTags.length > 0 && (
                <div className="rounded-xl border border-border bg-surface p-5">
                  <h3 className="mb-3 font-display text-sm font-bold text-ink">Popular Tags</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {popularTags.map((tag) => (
                      <Link
                        key={tag.id}
                        href={`/tag/${tag.slug}`}
                        className="rounded-md border border-border bg-subtle px-2.5 py-1 font-mono text-[10.5px] font-medium text-ink-muted transition-colors hover:border-accent hover:text-accent"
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

      {/* BAND 6 — Cybersecurity & Networking Insights (Full-Bleed Dark Knowledge Band) */}
      <section className="band-dark relative overflow-hidden border-y border-white/10 py-16">
        <div aria-hidden="true" className="network-grid pointer-events-none absolute inset-0 opacity-75" />
        <div aria-hidden="true" className="mesh-insights pointer-events-none absolute inset-0" />

        <div className="relative mx-auto max-w-publication px-4 sm:px-6 lg:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="inline-flex items-center gap-2 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-cyan-300">
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                Cybersecurity &amp; Networking Insights
              </span>
              <h2 className="font-display mt-2 max-w-2xl text-2xl font-bold tracking-[-0.025em] text-white sm:text-3xl">
                Built as a Technical Knowledge Platform — Not Just a News Feed
              </h2>
            </div>
            <Link
              href="/blog"
              className="inline-flex h-10 shrink-0 items-center gap-2 rounded-md border border-white/20 bg-white/5 px-4 text-xs font-semibold text-white transition-colors hover:border-cyan-400/50 hover:bg-white/10"
            >
              Explore Library <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {insightsPillars.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.code}
                  href={item.href}
                  className="group flex flex-col justify-between rounded-xl border border-white/10 bg-white/[0.04] p-6 backdrop-blur-sm transition-all hover:border-cyan-400/40 hover:bg-white/[0.07]"
                >
                  <div>
                    <div className="mb-5 flex items-center justify-between">
                      <span className="font-mono text-[10px] font-semibold tracking-[0.12em] text-cyan-300">
                        {item.code}
                      </span>
                      <Icon className="h-4 w-4 text-slate-400 transition-colors group-hover:text-cyan-300" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-lg font-bold tracking-[-0.015em] text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-xs leading-relaxed text-slate-300">
                      {item.desc}
                    </p>
                  </div>
                  <span className="mt-6 inline-flex items-center gap-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-wider text-cyan-300">
                    Dive in <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* BAND 7 — Learning Paths & Author Spotlight */}
      <section className="mx-auto w-full max-w-publication px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-signal">
              Structured Reading
            </span>
            <h2 className="font-display mt-1 text-2xl font-bold tracking-[-0.025em] text-ink sm:text-[1.75rem]">
              Learning Paths
            </h2>
            <p className="mt-2 max-w-xl text-sm text-ink-muted">
              Progress from core networking fundamentals to advanced vulnerability research with curated difficulty tracks.
            </p>

            <div className="mt-6 space-y-3.5">
              {learningPaths.map((path) => (
                <Link
                  key={path.level}
                  href={path.href}
                  className="editorial-card-hover group flex items-center justify-between gap-4 rounded-xl border border-border bg-surface p-5"
                >
                  <div>
                    <div className="mb-1.5 flex items-center gap-2.5">
                      <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-faint">
                        {path.level}
                      </span>
                      <Badge variant={path.variant}>{path.badge}</Badge>
                    </div>
                    <h3 className="font-display text-base font-bold text-ink transition-colors group-hover:text-accent">
                      {path.title}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">{path.desc}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-ink-faint transition-transform group-hover:translate-x-1 group-hover:text-accent" />
                </Link>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-signal">
              Editorial Team
            </span>
            <h2 className="font-display mt-1 text-2xl font-bold tracking-[-0.025em] text-ink sm:text-[1.75rem]">
              Author Spotlight
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              Written and peer-reviewed by practitioners in offensive security and systems engineering.
            </p>

            <div className="mt-6 space-y-3.5">
              {authors.length === 0 ? (
                <div className="rounded-xl border border-border bg-surface p-6 text-xs text-ink-faint">
                  Contributors appear here once author profiles are published.
                </div>
              ) : (
                authors.slice(0, 3).map((author) => (
                  <Link
                    key={author.id}
                    href={`/author/${author.slug}`}
                    className="editorial-card-hover group flex items-center gap-4 rounded-xl border border-border bg-surface p-4"
                  >
                    <Image
                      src={author.avatarUrl || '/images/editorial/author-portrait.webp'}
                      alt={author.displayName}
                      width={56}
                      height={56}
                      className="h-14 w-14 shrink-0 rounded-full border border-border object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-display truncate text-sm font-bold text-ink transition-colors group-hover:text-accent">
                        {author.displayName}
                      </h3>
                      <p className="truncate text-xs text-ink-muted">
                        {author.headline || 'Security Researcher & Contributor'}
                      </p>
                      <span className="mt-1 block font-mono text-[10px] text-ink-faint">
                        {author._count?.posts ?? 0} published {author._count?.posts === 1 ? 'article' : 'articles'}
                      </span>
                    </div>
                    <ArrowRight className="h-4 w-4 shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Strategic Footer Sponsor Slot (hidden cleanly when unconfigured) */}
      {adSlots.footer_banner && (
        <div className="mx-auto w-full max-w-publication px-4 pb-12 sm:px-6 lg:px-8">
          <AdSlotRenderer placement={adSlots.footer_banner} />
        </div>
      )}

      {/* BAND 8 — High-Conversion Newsletter Anchor Band */}
      <section
        id="newsletter"
        className="band-dark relative overflow-hidden border-t border-white/10 py-16"
      >
        <div aria-hidden="true" className="network-grid pointer-events-none absolute inset-0 opacity-60" />
        <div aria-hidden="true" className="mesh-hero pointer-events-none absolute inset-0 opacity-80" />

        <div className="relative mx-auto grid max-w-publication items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-md border border-cyan-400/25 bg-cyan-400/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-cyan-200">
              Weekly · Zero Spam · Unsubscribe Anytime
            </span>
            <h2 className="font-display mt-4 text-3xl font-bold leading-tight tracking-[-0.03em] text-white sm:text-4xl">
              Stay ahead of real-world threats &amp; network architecture.
            </h2>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-300">
              Get original vulnerability research, packet-level networking explainers, and practical security tutorials delivered directly to your inbox every week.
            </p>
          </div>
          <div className="lg:col-span-6 lg:pl-8">
            <div className="rounded-xl border border-white/15 bg-white/[0.04] p-6 backdrop-blur-md">
              <NewsletterForm variant="band" />
              <p className="mt-3 font-mono text-[10px] text-slate-400">
                Double opt-in confirmation enabled. Privacy-first — we never sell reader emails.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
