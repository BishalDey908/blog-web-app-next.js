'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { cn, formatDate } from '@/lib/utils';

const AUTOPLAY_MS = 6500;

/**
 * Full-bleed magazine cover Hero Slider.
 * Replaces generic split SaaS boxes with edge-to-edge editorial photography,
 * bottom scrim contrast, oversized Sora headline, and hairline slide controls.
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

  if (!activeSlide) {
    return (
      <section className="relative flex min-h-[480px] w-full items-end overflow-hidden bg-[#0E0E10] text-white sm:min-h-[560px]">
        <Image
          src="/images/editorial/hero-editorial.webp"
          alt="Cybersecurity and network infrastructure"
          fill
          priority
          sizes="100vw"
          quality={90}
          className="object-cover opacity-80"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0b0b0d] via-[#0b0b0d]/55 to-[#0b0b0d]/15"
        />
        <div className="relative mx-auto w-full max-w-publication px-4 pb-14 pt-28 sm:px-6 lg:px-8 lg:pb-16">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.12em] text-[#ff6f56]">
            Cybersecurity &amp; Networking
          </p>
          <h1 className="font-display max-w-4xl text-4xl font-bold leading-[1.03] tracking-[-0.035em] text-white sm:text-5xl lg:text-6xl">
            {fallbackTagline || 'Security Research, Ethical Hacking & Networking.'}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-stone-200">
            {fallbackDescription ||
              'Deep vulnerability write-ups, network protocols, Linux internals, and defensive engineering.'}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-6">
            <Link
              href="/blog"
              className="inline-flex items-center gap-2 border-b-2 border-[#ef5336] pb-1 text-sm font-bold text-white transition-colors hover:text-[#ff8c75]"
            >
              Read Articles <ArrowRight className="h-4 w-4" />
            </Link>
            <a
              href="#newsletter"
              className="text-sm font-medium text-stone-300 underline underline-offset-4 transition-colors hover:text-white"
            >
              Subscribe
            </a>
          </div>
        </div>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[2px] bg-gradient-to-r from-[#ef5336] via-[#ef5336]/40 to-transparent"
        />
      </section>
    );
  }

  return (
    <section
      aria-label="Featured stories"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      onKeyDown={onKeyDown}
      tabIndex={-1}
      className="relative flex min-h-[500px] w-full items-end overflow-hidden bg-[#0E0E10] text-white sm:min-h-[560px] lg:min-h-[620px]"
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={activeSlide.id}
          initial={prefersReduced ? false : { opacity: 0, scale: 1.04 }}
          animate={{ opacity: 1, scale: prefersReduced || paused ? 1.0 : 1.055 }}
          exit={prefersReduced ? undefined : { opacity: 0 }}
          transition={{
            opacity: { duration: 0.55, ease: [0.22, 1, 0.36, 1] },
            scale: { duration: prefersReduced ? 0 : AUTOPLAY_MS / 1000 + 0.6, ease: 'linear' },
          }}
          className="absolute inset-0 will-change-transform"
        >
          <Image
            src={activeSlide.imageUrl}
            alt={activeSlide.imageAlt || activeSlide.title}
            fill
            priority={index === 0}
            sizes="100vw"
            quality={90}
            className="object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#09090b] via-[#09090b]/55 to-[#09090b]/15"
          />
        </motion.div>
      </AnimatePresence>

      {/* Bottom Editorial Cover Stack */}
      <div className="relative z-10 mx-auto w-full max-w-publication px-4 pb-10 pt-32 sm:px-6 lg:px-8 lg:pb-12">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide.id}
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-4xl"
          >
            <div className="mb-3 flex flex-wrap items-center gap-3 text-xs">
              {activeSlide.categoryName ? (
                <Link
                  href={`/category/${activeSlide.categorySlug}`}
                  className="font-bold uppercase tracking-[0.12em] text-[#ff6f56] underline-offset-4 hover:underline"
                >
                  {activeSlide.categoryName}
                </Link>
              ) : (
                <span className="font-bold uppercase tracking-[0.12em] text-[#ff6f56]">
                  Featured
                </span>
              )}
              <span className="text-stone-400">·</span>
              <span className="text-stone-300">{activeSlide.readingTimeMinutes || 1} min read</span>
            </div>

            <h1 className="font-display text-3xl font-bold leading-[1.04] tracking-[-0.035em] text-white sm:text-5xl lg:text-[3.85rem]">
              <Link href={`/blog/${activeSlide.slug}`} className="transition-colors hover:text-stone-200">
                {activeSlide.title}
              </Link>
            </h1>

            {activeSlide.excerpt && (
              <p className="mt-4 line-clamp-2 max-w-2xl text-[15px] leading-relaxed text-stone-200 sm:text-base">
                {activeSlide.excerpt}
              </p>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-stone-300">
              {activeSlide.authorName && (
                <Link
                  href={`/author/${activeSlide.authorSlug}`}
                  className="font-semibold text-white hover:text-[#ff8c75]"
                >
                  By {activeSlide.authorName}
                </Link>
              )}
              {activeSlide.publishedAt && (
                <time dateTime={new Date(activeSlide.publishedAt).toISOString()}>
                  {formatDate(activeSlide.publishedAt)}
                </time>
              )}
              <Link
                href={`/blog/${activeSlide.slug}`}
                className="inline-flex items-center gap-1.5 border-b-2 border-[#ef5336] pb-0.5 font-bold text-white transition-colors hover:text-[#ff8c75]"
              >
                Read story <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Minimal Editorial Cover Slide Controls */}
        {total > 1 && (
          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/20 pt-4">
            <div className="flex flex-1 flex-wrap items-center gap-6">
              {slides.map((slide, idx) => {
                const isActive = idx === index;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setIndex(idx)}
                    aria-label={`Slide ${idx + 1}: ${slide.title}`}
                    aria-current={isActive ? 'true' : undefined}
                    className={cn(
                      'group relative flex max-w-[240px] flex-col gap-1.5 pb-2 text-left transition-opacity',
                      isActive ? 'opacity-100' : 'opacity-55 hover:opacity-85'
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          'font-display text-sm font-bold tabular-nums',
                          isActive ? 'text-[#ff6f56]' : 'text-white'
                        )}
                      >
                        0{idx + 1}
                      </span>
                      <span className="line-clamp-1 text-xs font-medium text-white">
                        {slide.title}
                      </span>
                    </span>
                    <span className="relative h-[2px] w-full overflow-hidden bg-white/15">
                      {isActive && (
                        <motion.span
                          key={`${activeSlide.id}-${paused ? 'paused' : 'run'}`}
                          initial={{ scaleX: prefersReduced ? 1 : 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{
                            duration: prefersReduced || paused ? 0 : AUTOPLAY_MS / 1000,
                            ease: 'linear',
                          }}
                          className="absolute inset-0 origin-left bg-[#ef5336]"
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous slide"
                className="inline-flex h-8 w-8 items-center justify-center border border-white/25 text-white transition-colors hover:border-white hover:bg-white hover:text-[#0E0E10]"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next slide"
                className="inline-flex h-8 w-8 items-center justify-center border border-white/25 text-white transition-colors hover:border-white hover:bg-white hover:text-[#0E0E10]"
              >
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[2px] bg-gradient-to-r from-[#ef5336] via-[#ef5336]/40 to-transparent"
      />
    </section>
  );
}
