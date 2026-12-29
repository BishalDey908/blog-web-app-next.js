'use client';

import { useEffect, useRef } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { usePathname } from 'next/navigation';

function hasScrollableParent(target, deltaY) {
  let node = target;
  while (node && node !== document.body && node !== document.documentElement) {
    if (node.tagName === 'TEXTAREA' || node.tagName === 'SELECT') return true;
    const style = window.getComputedStyle(node);
    const overflowY = style.overflowY;
    const canScrollY =
      (overflowY === 'auto' || overflowY === 'scroll') && node.scrollHeight > node.clientHeight + 2;
    if (canScrollY) {
      const atTop = node.scrollTop <= 0;
      const atBottom = node.scrollTop + node.clientHeight >= node.scrollHeight - 1;
      if ((deltaY < 0 && !atTop) || (deltaY > 0 && !atBottom)) return true;
    }
    node = node.parentElement;
  }
  return false;
}

/**
 * Provides subtle, silky wheel inertia scrolling on desktop, smooth hash-anchor
 * gliding offset for the sticky navbar, and a hairline vermilion scroll progress bar.
 * Automatically respects prefers-reduced-motion, touch devices, and nested scrollers.
 */
export function SmoothScroll() {
  const pathname = usePathname();
  const isBlogDetail = pathname?.startsWith('/blog/') && pathname !== '/blog';
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 32,
    restDelta: 0.001,
  });

  const targetYRef = useRef(0);
  const currentYRef = useRef(0);
  const rafRef = useRef(null);
  const activeRef = useRef(false);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches;
    if (prefersReduced || isCoarsePointer) return;

    const getMaxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const stopRaf = () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
      activeRef.current = false;
    };

    const tick = () => {
      const diff = targetYRef.current - currentYRef.current;
      if (Math.abs(diff) < 0.45) {
        currentYRef.current = targetYRef.current;
        window.scrollTo({ top: currentYRef.current, behavior: 'instant' });
        stopRaf();
        return;
      }
      currentYRef.current += diff * 0.115;
      window.scrollTo({ top: currentYRef.current, behavior: 'instant' });
      rafRef.current = requestAnimationFrame(tick);
    };

    const syncFromWindow = () => {
      if (!activeRef.current) {
        currentYRef.current = window.scrollY;
        targetYRef.current = window.scrollY;
      }
    };

    const onWheel = (e) => {
      if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      if (document.body.style.overflow === 'hidden') return;
      if (hasScrollableParent(e.target, e.deltaY)) return;

      e.preventDefault();

      const multiplier = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1;
      const delta = e.deltaY * multiplier;
      if (!activeRef.current) {
        currentYRef.current = window.scrollY;
        targetYRef.current = window.scrollY;
      }
      targetYRef.current = Math.min(getMaxScroll(), Math.max(0, targetYRef.current + delta));

      if (!activeRef.current) {
        activeRef.current = true;
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    const onHashClick = (e) => {
      const anchor = e.target?.closest?.('a[href*="#"]');
      if (!anchor || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey) return;
      const href = anchor.getAttribute('href') || '';
      const hashIndex = href.indexOf('#');
      if (hashIndex === -1) return;
      const pathPart = href.slice(0, hashIndex);
      const hash = href.slice(hashIndex + 1);
      if (!hash) return;
      if (pathPart && pathPart !== window.location.pathname) return;

      const el = document.getElementById(hash);
      if (!el) return;

      e.preventDefault();
      const top = Math.max(0, Math.min(getMaxScroll(), el.getBoundingClientRect().top + window.scrollY - 76));
      currentYRef.current = window.scrollY;
      targetYRef.current = top;
      window.history.pushState(null, '', `#${hash}`);
      if (!activeRef.current) {
        activeRef.current = true;
        rafRef.current = requestAnimationFrame(tick);
      }
    };

    const onKeyOrPointer = () => {
      stopRaf();
    };

    currentYRef.current = window.scrollY;
    targetYRef.current = window.scrollY;

    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('scroll', syncFromWindow, { passive: true });
    window.addEventListener('keydown', onKeyOrPointer, { passive: true });
    window.addEventListener('pointerdown', onKeyOrPointer, { passive: true });
    document.addEventListener('click', onHashClick);

    return () => {
      stopRaf();
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('scroll', syncFromWindow);
      window.removeEventListener('keydown', onKeyOrPointer);
      window.removeEventListener('pointerdown', onKeyOrPointer);
      document.removeEventListener('click', onHashClick);
    };
  }, [pathname]);

  if (isBlogDetail) return null;

  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[2px] origin-left bg-gradient-to-r from-accent via-accent to-[#ff8c75]"
      style={{ scaleX }}
    />
  );
}
