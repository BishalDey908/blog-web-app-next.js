'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowRight, Bookmark, ChevronDown, Menu, Search, Terminal, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { cn } from '@/lib/utils';

export function BrandMark({ light = false }) {
  return (
    <svg
      width="26"
      height="26"
      viewBox="0 0 28 28"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect
        x="1"
        y="1"
        width="26"
        height="26"
        rx="7"
        fill={light ? '#0F172A' : '#0A1120'}
        stroke={light ? 'rgba(56,189,248,0.45)' : 'rgba(37,99,235,0.45)'}
        strokeWidth="1.2"
      />
      <path
        d="M8 19.5L14 8.5L20 19.5"
        stroke="url(#rc-grad)"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="14" cy="17.2" r="2.1" fill="#22D3EE" />
      <defs>
        <linearGradient id="rc-grad" x1="8" y1="19.5" x2="20" y2="8.5" gradientUnits="userSpaceOnUse">
          <stop stopColor="#3B82F6" />
          <stop offset="1" stopColor="#22D3EE" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function Navbar({ siteName = 'Rootcause', categories = [] }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [topicsOpen, setTopicsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef(null);
  const searchBtnRef = useRef(null);
  const searchInputRef = useRef(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
    setTopicsOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        if (searchOpen) {
          setSearchOpen(false);
          searchBtnRef.current?.focus();
        }
        setMobileOpen(false);
        setTopicsOpen(false);
      }
    };
    const onClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setTopicsOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [searchOpen]);

  useEffect(() => {
    if (searchOpen) {
      requestAnimationFrame(() => searchInputRef.current?.focus());
    }
  }, [searchOpen]);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    setMobileOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  // Resolve real category slugs dynamically so nav links never 404
  const researchCat = categories.find((c) => c.slug.includes('research'));
  const tutorialsCat = categories.find((c) => c.slug.includes('tutorial'));
  const researchHref = researchCat ? `/category/${researchCat.slug}` : '/blog?difficulty=RESEARCH';
  const tutorialsHref = tutorialsCat ? `/category/${tutorialsCat.slug}` : '/blog?difficulty=BEGINNER';
  const subscribeHref = pathname === '/' ? '#newsletter' : '/#newsletter';

  const linkCls = (active) =>
    cn(
      'relative inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-[13px] font-medium transition-colors',
      active ? 'text-accent' : 'text-ink-muted hover:text-ink'
    );

  return (
    <header
      className={cn(
        'glass-nav sticky top-0 z-40 w-full transition-shadow duration-200',
        scrolled && 'shadow-[0_6px_28px_-18px_rgba(11,18,32,0.28)] dark:shadow-[0_8px_32px_-16px_rgba(0,0,0,0.8)]'
      )}
    >
      <div className="mx-auto flex h-16 max-w-publication items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Identity */}
        <Link href="/" className="group flex shrink-0 items-center gap-2.5 text-ink">
          <BrandMark />
          <div className="flex flex-col leading-none">
            <span className="font-display text-[17px] font-bold tracking-[-0.03em] text-ink">
              {siteName}
            </span>
            <span className="hidden font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-ink-faint sm:block">
              Sec &amp; Net Research
            </span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          <Link href="/" className={linkCls(pathname === '/')}>
            Home
          </Link>
          <Link href="/blog" className={linkCls(pathname === '/blog')}>
            Articles
          </Link>

          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setTopicsOpen((prev) => !prev)}
              aria-expanded={topicsOpen}
              aria-haspopup="menu"
              aria-controls="nav-topics-menu"
              className={linkCls(topicsOpen || pathname?.startsWith('/category/'))}
            >
              Topics
              <ChevronDown
                className={cn('h-3.5 w-3.5 transition-transform duration-150', topicsOpen && 'rotate-180')}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {topicsOpen && (
                <motion.div
                  id="nav-topics-menu"
                  role="menu"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16 }}
                  className="absolute left-1/2 top-full mt-2.5 w-[560px] -translate-x-1/2 overflow-hidden rounded-xl border border-border bg-surface p-4 shadow-2xl shadow-slate-950/15 dark:shadow-black/60"
                >
                  <div className="mb-3 flex items-center justify-between border-b border-border pb-2.5">
                    <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-faint">
                      Browse Research Tracks
                    </span>
                    <Link
                      href="/blog"
                      className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                    >
                      All Articles <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>

                  {categories.length === 0 ? (
                    <p className="py-4 text-center text-xs text-ink-faint">
                      Topics will appear once categories are published.
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 gap-1.5">
                      {categories.slice(0, 12).map((cat) => (
                        <Link
                          key={cat.id}
                          role="menuitem"
                          href={`/category/${cat.slug}`}
                          className="group/item flex items-center justify-between rounded-lg px-3 py-2 transition-colors hover:bg-subtle"
                        >
                          <div className="min-w-0">
                            <span className="block truncate text-[13px] font-medium text-ink group-hover/item:text-accent">
                              {cat.name}
                            </span>
                          </div>
                          <span className="ml-2 shrink-0 rounded bg-subtle px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-ink-faint group-hover/item:bg-surface">
                            {cat._count?.posts ?? 0}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-between rounded-lg border border-border bg-subtle/60 px-3 py-2">
                    <span className="inline-flex items-center gap-2 text-xs text-ink-muted">
                      <Terminal className="h-3.5 w-3.5 text-signal" aria-hidden="true" />
                      Looking for hands-on labs &amp; deep dives?
                    </span>
                    <Link
                      href="/blog?difficulty=ADVANCED"
                      className="font-mono text-[10px] font-semibold uppercase tracking-wider text-accent hover:underline"
                    >
                      Advanced →
                    </Link>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link href={researchHref} className={linkCls(false)}>
            Research
          </Link>
          <Link href={tutorialsHref} className={linkCls(false)}>
            Tutorials
          </Link>
          <Link href="/about" className={linkCls(pathname === '/about')}>
            About
          </Link>
        </nav>

        {/* Right Controls */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            ref={searchBtnRef}
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Toggle search bar"
            aria-expanded={searchOpen}
            aria-controls="nav-search-panel"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-border bg-subtle/60 px-3 text-xs text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-ink-faint xl:inline">
              ⌘K
            </kbd>
          </button>

          <Link
            href="/bookmarks"
            aria-label="Saved articles"
            title="Saved articles"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
          >
            <Bookmark className="h-4 w-4" aria-hidden="true" />
          </Link>

          <ThemeToggle />

          <Link
            href={subscribeHref}
            className="hidden h-9 items-center justify-center rounded-md bg-blue-600 px-4 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-400 sm:inline-flex"
          >
            Subscribe
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-surface text-ink-muted lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Expandable Command-Style Search Bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            id="nav-search-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="overflow-hidden border-t border-border bg-surface"
          >
            <form
              onSubmit={handleSearch}
              className="mx-auto flex max-w-3xl items-center gap-2.5 px-4 py-3 sm:px-6"
            >
              <label htmlFor="global-nav-search" className="sr-only">
                Search cybersecurity articles, tutorials, and topics
              </label>
              <Search className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <input
                ref={searchInputRef}
                id="global-nav-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search CVEs, eBPF, OAuth2, Linux, networking..."
                className="h-10 flex-1 rounded-md border border-border bg-canvas px-3 text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
              />
              <button
                type="submit"
                className="h-10 rounded-md bg-blue-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-blue-700"
              >
                Search
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden border-t border-border bg-surface lg:hidden"
          >
            <div className="space-y-1 px-4 py-4">
              <Link href="/" className="block rounded-md px-3 py-2 text-sm font-medium text-ink hover:bg-subtle">
                Home
              </Link>
              <Link href="/blog" className="block rounded-md px-3 py-2 text-sm font-medium text-ink hover:bg-subtle">
                Articles
              </Link>
              <Link href={researchHref} className="block rounded-md px-3 py-2 text-sm font-medium text-ink hover:bg-subtle">
                Research
              </Link>
              <Link href={tutorialsHref} className="block rounded-md px-3 py-2 text-sm font-medium text-ink hover:bg-subtle">
                Tutorials
              </Link>
              <Link href="/about" className="block rounded-md px-3 py-2 text-sm font-medium text-ink hover:bg-subtle">
                About
              </Link>
              <Link
                href={subscribeHref}
                className="mt-2 block rounded-md bg-blue-600 px-3 py-2 text-center text-sm font-semibold text-white hover:bg-blue-700"
              >
                Subscribe to Dispatch
              </Link>

              {categories.length > 0 && (
                <div className="border-t border-border pt-3">
                  <p className="mb-2 px-3 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-ink-faint">
                    Topics
                  </p>
                  <div className="grid grid-cols-2 gap-1 px-2">
                    {categories.slice(0, 8).map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/category/${cat.slug}`}
                        className="truncate rounded-md px-2.5 py-1.5 text-xs text-ink-muted hover:bg-subtle hover:text-ink"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
