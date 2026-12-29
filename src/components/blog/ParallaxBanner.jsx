'use client';

import { useRef } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Full-bleed editorial parallax photography band.
 * Uses GPU-composited vertical transform driven by scroll progress and gracefully
 * disables motion when prefers-reduced-motion is enabled.
 */
export function ParallaxBanner({
  imageSrc,
  imageAlt,
  eyebrow,
  title,
  description,
  ctaLabel,
  ctaHref,
  align = 'left',
  heightClass = 'min-h-[380px] sm:min-h-[440px]',
  className,
}) {
  const containerRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], prefersReduced ? ['0%', '0%'] : ['-12%', '12%']);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], prefersReduced ? [1, 1, 1] : [1.14, 1.1, 1.14]);

  return (
    <section
      ref={containerRef}
      className={cn(
        'relative flex w-full items-center overflow-hidden border-y border-black/15 bg-[#0E0E10] text-white dark:border-white/10',
        heightClass,
        className
      )}
    >
      <motion.div
        style={{ y, scale }}
        aria-hidden="true"
        className="pointer-events-none absolute -inset-y-[18%] inset-x-0 will-change-transform"
      >
        <Image
          src={imageSrc}
          alt={imageAlt || title || ''}
          fill
          sizes="100vw"
          quality={88}
          className="object-cover"
        />
      </motion.div>

      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-0',
          align === 'center'
            ? 'bg-gradient-to-b from-[#0b0b0d]/75 via-[#0b0b0d]/65 to-[#0b0b0d]/80'
            : 'bg-gradient-to-r from-[#0b0b0d]/92 via-[#0b0b0d]/68 to-[#0b0b0d]/35'
        )}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#ef5336]/75 to-transparent"
      />

      <div className="relative z-10 mx-auto w-full max-w-publication px-4 py-16 sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 26 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            'max-w-2xl',
            align === 'center' && 'mx-auto text-center'
          )}
        >
          {eyebrow && (
            <p className="mb-3 text-[11px] font-bold uppercase tracking-[0.14em] text-[#ff6f56]">
              {eyebrow}
            </p>
          )}
          <h2 className="font-display text-3xl font-bold leading-[1.08] tracking-[-0.03em] text-white sm:text-4xl lg:text-[2.75rem]">
            {title}
          </h2>
          {description && (
            <p className="mt-4 text-[15px] leading-relaxed text-stone-200 sm:text-base">
              {description}
            </p>
          )}
          {ctaLabel && ctaHref && (
            <div className="mt-7">
              <Link
                href={ctaHref}
                className="group inline-flex items-center gap-2 border-b-2 border-[#ef5336] pb-1 text-sm font-bold text-white transition-colors hover:text-[#ff8c75]"
              >
                {ctaLabel}{' '}
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
