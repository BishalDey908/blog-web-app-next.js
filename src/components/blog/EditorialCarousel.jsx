'use client';

import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

/**
 * Scroll-snap horizontal editorial carousel with prev/next arrow controls
 * and thin progress indicator. Works smoothly with mouse, trackpad, and touch.
 */
export function EditorialCarousel({
  title,
  eyebrow,
  action,
  dark = false,
  className,
  children,
}) {
  const scrollerRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [progress, setProgress] = useState(0);

  const updateState = () => {
    const el = scrollerRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft < maxScroll - 4);
    setProgress(maxScroll > 0 ? Math.min(1, el.scrollLeft / maxScroll) : 1);
  };

  useEffect(() => {
    updateState();
    window.addEventListener('resize', updateState);
    return () => window.removeEventListener('resize', updateState);
  }, []);

  const scrollByStep = (direction) => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(300, Math.floor(el.clientWidth * 0.78));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <div className={cn('w-full', className)}>
      <div
        className={cn(
          'relative mb-7 flex flex-wrap items-end justify-between gap-4 pt-3'
        )}
      >
        <motion.span
          aria-hidden="true"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            'absolute inset-x-0 top-0 h-[2px] origin-left',
            dark ? 'bg-white' : 'bg-ink'
          )}
        />
        <div>
          {eyebrow && (
            <p
              className={cn(
                'mb-1 text-[11px] font-bold uppercase tracking-[0.12em]',
                dark ? 'text-[#ff6f56]' : 'text-accent-ink'
              )}
            >
              {eyebrow}
            </p>
          )}
          <h2
            className={cn(
              'font-display text-2xl font-bold tracking-[-0.03em] sm:text-[1.9rem]',
              dark ? 'text-white' : 'text-ink'
            )}
          >
            {title}
          </h2>
        </div>

        <div className="flex items-center gap-3">
          {action}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scrollByStep(-1)}
              disabled={!canPrev}
              aria-label={`Scroll ${title} left`}
              className={cn(
                'inline-flex h-9 w-9 items-center justify-center border transition-colors disabled:opacity-35',
                dark
                  ? 'border-white/25 text-white hover:border-white hover:bg-white hover:text-[#0E0E10]'
                  : 'border-border-strong text-ink hover:border-ink hover:bg-ink hover:text-canvas'
              )}
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollByStep(1)}
              disabled={!canNext}
              aria-label={`Scroll ${title} right`}
              className={cn(
                'inline-flex h-9 w-9 items-center justify-center border transition-colors disabled:opacity-35',
                dark
                  ? 'border-white/25 text-white hover:border-white hover:bg-white hover:text-[#0E0E10]'
                  : 'border-border-strong text-ink hover:border-ink hover:bg-ink hover:text-canvas'
              )}
            >
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <div
        ref={scrollerRef}
        onScroll={updateState}
        className="no-scrollbar flex snap-x snap-mandatory gap-6 overflow-x-auto pb-4"
      >
        {children}
      </div>

      <div
        aria-hidden="true"
        className={cn(
          'mt-2 h-[2px] w-full overflow-hidden',
          dark ? 'bg-white/15' : 'bg-border'
        )}
      >
        <motion.div
          className="h-full origin-left bg-accent"
          animate={{ scaleX: Math.max(0.18, progress) }}
          transition={{ type: 'spring', stiffness: 220, damping: 30 }}
        />
      </div>
    </div>
  );
}
