'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * Refined top navigation loader for App Router route transitions.
 * Non-blocking to preserve Core Web Vitals (LCP / CLS).
 */
export function RouteLoader() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef(null);

  const finishLoading = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    setProgress(100);
    setTimeout(() => {
      setLoading(false);
      setProgress(0);
    }, 220);
  }, []);

  const startLoading = useCallback(() => {
    setLoading(true);
    setProgress(22);
    if (timerRef.current) clearInterval(timerRef.current);
    let elapsed = 0;
    timerRef.current = setInterval(() => {
      elapsed += 180;
      if (elapsed >= 8000) {
        finishLoading();
        return;
      }
      setProgress((prev) => (prev < 86 ? prev + Math.max(2, (90 - prev) * 0.14) : prev));
    }, 180);
  }, [finishLoading]);

  useEffect(() => {
    finishLoading();
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [pathname, searchParams, finishLoading]);

  useEffect(() => {
    const handleClick = (event) => {
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
        return;
      }
      const anchor = event.target?.closest?.('a');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href.startsWith('#') || href.startsWith('mailto:') || anchor.target === '_blank') {
        return;
      }
      try {
        const targetUrl = new URL(href, window.location.origin);
        if (targetUrl.origin !== window.location.origin) return;
        const currentFull = window.location.pathname + window.location.search;
        const nextFull = targetUrl.pathname + targetUrl.search;
        if (currentFull !== nextFull) {
          startLoading();
        }
      } catch {
        // Ignore malformed hrefs
      }
    };

    document.addEventListener('click', handleClick, true);
    window.addEventListener('popstate', startLoading);
    return () => {
      document.removeEventListener('click', handleClick, true);
      window.removeEventListener('popstate', startLoading);
    };
  }, [startLoading]);

  return (
    <AnimatePresence>
      {loading && (
        <div aria-live="polite" aria-label="Loading page" className="pointer-events-none fixed inset-x-0 top-0 z-50">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="h-[2.5px] w-full bg-transparent"
          >
            <div
              style={{ width: `${progress}%` }}
              className="h-full bg-accent transition-all duration-200 ease-out"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="mx-auto mt-3 flex w-fit items-center gap-2 rounded-full border border-border bg-surface px-3.5 py-1.5 text-[11px] font-medium text-ink shadow-md"
          >
            <span className="h-2 w-2 animate-spin rounded-full border border-accent border-t-transparent" />
            <span>Loading...</span>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
