'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Clock, ShieldCheck } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { cn, formatDate } from '@/lib/utils';

const DIFFICULTY_MAP = {
  BEGINNER: 'Foundations',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
  RESEARCH: 'Research',
};

const AUTOPLAY_MS = 6800;

/**
 * Full-bleed cinematic Hero Slider on a deep navy-obsidian network-grid anchor band.
 * Reserves stable min-height to protect CLS and pauses autoplay on hover/focus.
 */
export function HeroSlider({ slides = [], fallbackTagline = '', fallbackDescription = '' }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const prefersReduced = useReducedMotion();

  const total = slides.length;
  const activeSlide = total > 0 ? slides[index % total] : null;

  useEffect(() => {
    if (total <= 1 || paused || prefersReduced) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % total);
    }, AUTOPLAY_MS);
    return () => clearInterval(timer);
  }, [total, paused, prefersReduced]);

  const goPrev = () => setIndex((prev) => (prev - 1 + total) % total);
  const goNext = () => setIndex((prev) => (prev + 1) % total);

  const onKeyDown = (e) => {
    if (total <= 1) return;
    if (e.key === 'ArrowLeft') goPrev();
    if (e.key === 'ArrowRight') goNext();
  };

  return (
    <section
      aria-label="Featured cybersecurity investigations"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={onKeyDown}
      tabIndex={-1}
      className="band-dark relative overflow-hidden border-b border-white/10"
    >
      {/* Subtle architectural network grid & radial depth mesh */}
      <div aria-hidden="true" className="network-grid pointer-events-none absolute inset-0 opacity-80" />
      <div aria-hidden="true" className="mesh-hero pointer-events-none absolute inset-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#09101f] to-transparent"
      />

      <div className="relative mx-auto max-w-publication px-4 py-14 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        {!activeSlide ? (
          <div className="grid min-h-[380px] items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="mb-5 inline-flex items-center gap-2 rounded-md border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-cyan-200">
                <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                Independent Security &amp; Network Publication
              </div>
              <h1 className="font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-white sm:text-5xl">
                {fallbackTagline || 'Cybersecurity Research, Ethical Hacking & Network Engineering'}
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300">
                {fallbackDescription ||
                  'Deep vulnerability write-ups, packet-level networking breakdowns, Linux internals, and defensive engineering guides.'}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/blog"
                  className="inline-flex h-11 items-center gap-2 rounded-md bg-blue-600 px-5 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
                >
                  Explore Articles <ArrowRight className="h-4 w-4" />
                </Link>
                <a
                  href="#newsletter"
                  className="inline-flex h-11 items-center rounded-md border border-white/20 bg-white/5 px-5 text-sm font-medium text-white transition-colors hover:bg-white/10"
                >
                  Join Dispatch
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/15 bg-slate-900 shadow-2xl shadow-black/50">
                <Image
                  src="/images/editorial/hero-editorial.webp"
                  alt="Cybersecurity operations infrastructure"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 480px"
                  className="object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#09101f]/75 via-transparent to-transparent" />
              </div>
            </div>
          </div>
        ) : (
          <div className="min-h-[410px] lg:min-h-[430px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeSlide.id}
                initial={prefersReduced ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
                transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
                className="grid items-center gap-10 lg:grid-cols-12"
              >
                {/* Left Editorial Column */}
                <div className="lg:col-span-7">
                  <div className="mb-5 flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-2 rounded-md border border-cyan-400/25 bg-cyan-400/10 px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-cyan-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-cyan-400" />
                      {total > 1 ? `Featured ${String(index + 1).padStart(2, '0')}` : 'Featured Research'}
                    </span>
                    {activeSlide.categoryName && (
                      <Link href={`/category/${activeSlide.categorySlug}`}>
                        <Badge variant="dark" className="hover:border-cyan-300/40 hover:text-white">
                          {activeSlide.categoryName}
                        </Badge>
                      </Link>
                    )}
                    {activeSlide.difficulty && (
                      <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-slate-400">
                        {DIFFICULTY_MAP[activeSlide.difficulty] || 'Research'}
                      </span>
                    )}
                  </div>

                  <h1 className="font-display text-3xl font-bold leading-[1.06] tracking-[-0.03em] text-white sm:text-4xl lg:text-[3.1rem]">
                    <Link
                      href={`/blog/${activeSlide.slug}`}
                      className="transition-colors hover:text-cyan-200"
                    >
                      {activeSlide.title}
                    </Link>
                  </h1>

                  {activeSlide.excerpt && (
                    <p className="mt-5 line-clamp-3 max-w-2xl text-[15px] leading-relaxed text-slate-300 sm:text-base">
                      {activeSlide.excerpt}
                    </p>
                  )}

                  {/* Metadata Line */}
                  <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
                    {activeSlide.authorName && (
                      <Link
                        href={`/author/${activeSlide.authorSlug}`}
                        className="inline-flex items-center gap-2 font-medium text-slate-200 transition-colors hover:text-white"
                      >
                        <Image
                          src={activeSlide.authorAvatar || '/images/editorial/author-portrait.webp'}
                          alt={activeSlide.authorName}
                          width={24}
                          height={24}
                          className="h-6 w-6 rounded-full border border-white/20 object-cover"
                        />
                        {activeSlide.authorName}
                      </Link>
                    )}
                    {activeSlide.publishedAt && (
                      <>
                        <span className="text-slate-600">/</span>
                        <time
                          dateTime={new Date(activeSlide.publishedAt).toISOString()}
                          className="font-mono text-[11px]"
                        >
                          {formatDate(activeSlide.publishedAt)}
                        </time>
                      </>
                    )}
                    <span className="text-slate-600">/</span>
                    <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums">
                      <Clock className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                      {activeSlide.readingTimeMinutes || 1} min read
                    </span>
                  </div>

                  {/* Primary & Secondary CTAs */}
                  <div className="mt-8 flex flex-wrap items-center gap-3">
                    <Link
                      href={`/blog/${activeSlide.slug}`}
                      className="inline-flex h-11 items-center gap-2 rounded-md bg-blue-600 px-5 text-sm font-semibold text-white shadow-lg shadow-blue-950/40 transition-colors hover:bg-blue-500"
                    >
                      Read Investigation <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      href="/blog"
                      className="inline-flex h-11 items-center rounded-md border border-white/20 bg-white/5 px-5 text-sm font-medium text-slate-100 transition-colors hover:border-white/35 hover:bg-white/10"
                    >
                      Browse All Articles
                    </Link>
                  </div>
                </div>

                {/* Right Cinematic Frame */}
                <div className="lg:col-span-5">
                  <Link
                    href={`/blog/${activeSlide.slug}`}
                    className="group relative block aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/15 bg-slate-900 shadow-2xl shadow-black/60"
                  >
                    <Image
                      src={activeSlide.imageUrl}
                      alt={activeSlide.imageAlt || activeSlide.title}
                      fill
                      priority={index === 0}
                      sizes="(max-width: 1024px) 100vw, 520px"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#070b14]/80 via-[#070b14]/15 to-transparent"
                    />
                    <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#09101f]/75 px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-slate-200 backdrop-blur-md">
                        <ShieldCheck className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                        Technical Briefing
                      </span>
                      <span className="rounded-md border border-white/15 bg-[#09101f]/75 px-2 py-1 font-mono text-[10px] text-cyan-300 backdrop-blur-md">
                        Open →
                      </span>
                    </div>
                  </Link>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Slider Controls & Progress Indicators */}
            {total > 1 && (
              <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
                <div className="grid flex-1 gap-3 sm:max-w-2xl sm:grid-cols-3">
                  {slides.map((slide, idx) => {
                    const isActive = idx === index;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        onClick={() => setIndex(idx)}
                        aria-label={`Show slide ${idx + 1}: ${slide.title}`}
                        aria-current={isActive ? 'true' : undefined}
                        className="group text-left"
                      >
                        <div className="mb-2 h-[2px] w-full overflow-hidden rounded-full bg-white/15">
                          <div
                            className={cn(
                              'h-full rounded-full bg-gradient-to-r from-blue-500 to-cyan-400 transition-all',
                              isActive ? 'w-full' : 'w-0 group-hover:w-1/3'
                            )}
                          />
                        </div>
                        <div className="flex items-start gap-2">
                          <span
                            className={cn(
                              'font-mono text-[10px] tabular-nums',
                              isActive ? 'text-cyan-300' : 'text-slate-500'
                            )}
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <span
                            className={cn(
                              'line-clamp-1 text-xs transition-colors',
                              isActive ? 'font-medium text-white' : 'text-slate-400 group-hover:text-slate-200'
                            )}
                          >
                            {slide.title}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <span className="mr-1 font-mono text-[11px] tabular-nums text-slate-400">
                    {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Previous featured article"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-white/5 text-slate-200 transition-colors hover:border-cyan-400/40 hover:bg-white/10"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goNext}
                    aria-label="Next featured article"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-white/15 bg-white/5 text-slate-200 transition-colors hover:border-cyan-400/40 hover:bg-white/10"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
