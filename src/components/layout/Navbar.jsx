'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ArrowRight, Bookmark, ChevronDown, Menu, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { cn } from '@/lib/utils';

export function BrandMark({ light = false }) {
  return (
    <span
      className={cn(
        'font-display inline-flex items-baseline text-[21px] font-bold tracking-[-0.045em]',
        light ? 'text-white' : 'text-ink'
      )}
    >
      Rootcause
      <span className="ml-[1px] text-accent" aria-hidden="true">
        .
      </span>
    </span>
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
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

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

  const researchCat = categories.find((c) => c.slug.includes('research'));
  const tutorialsCat = categories.find((c) => c.slug.includes('tutorial'));
  const researchHref = researchCat ? `/category/${researchCat.slug}` : '/blog?difficulty=RESEARCH';
  const tutorialsHref = tutorialsCat ? `/category/${tutorialsCat.slug}` : '/blog?difficulty=BEGINNER';
  const subscribeHref = pathname === '/' ? '#newsletter' : '/#newsletter';

  const linkCls = (active) =>
    cn(
      'relative inline-flex items-center gap-1 py-1 text-[12px] font-semibold uppercase tracking-[0.07em] transition-colors',
      active ? 'text-accent' : 'text-ink-muted hover:text-ink'
    );

  const renderNavUnderline = (active) =>
    active ? (
      <motion.span
        layoutId="nav-active-bar"
        transition={{ type: 'spring', stiffness: 420, damping: 34 }}
        aria-hidden="true"
        className="absolute inset-x-0 -bottom-[2px] h-[2px] bg-accent"
      />
    ) : null;

  return (
    <header
      className={cn(
        'glass-nav sticky top-0 z-40 w-full transition-shadow duration-300',
        scrolled && 'shadow-[0_6px_24px_-16px_rgba(17,17,19,0.28)] dark:shadow-[0_6px_24px_-12px_rgba(0,0,0,0.65)]'
      )}
    >
      <div
        className={cn(
          'mx-auto flex max-w-publication items-center justify-between gap-4 px-4 transition-[height] duration-300 sm:px-6 lg:px-8',
          scrolled ? 'h-14' : 'h-16'
        )}
      >
        {/* Bold Editorial Masthead Wordmark */}
        <Link href="/" className="shrink-0" aria-label={`${siteName} home`}>
          <span className="font-display inline-flex items-baseline text-[22px] font-bold tracking-[-0.045em] text-ink">
            {siteName}
            <span className="ml-[1px] text-accent" aria-hidden="true">
              .
            </span>
          </span>
        </Link>

        {/* Centered Publication Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
          <Link href="/" className={linkCls(pathname === '/')}>
            Home
            {renderNavUnderline(pathname === '/')}
          </Link>
          <Link href="/blog" className={linkCls(pathname === '/blog')}>
            Articles
            {renderNavUnderline(pathname === '/blog')}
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
              {renderNavUnderline(pathname?.startsWith('/category/'))}
            </button>

            <AnimatePresence>
              {topicsOpen && (
                <motion.div
                  id="nav-topics-menu"
                  role="menu"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.14 }}
                  className="absolute left-1/2 top-full mt-4 w-[520px] -translate-x-1/2 border border-border-strong bg-surface p-5"
                >
                  <div className="mb-3 flex items-center justify-between border-b border-ink pb-2">
                    <span className="text-[11px] font-bold uppercase tracking-[0.08em] text-ink">
                      Topics
                    </span>
                    <Link
                      href="/blog"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
                    >
                      View all <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>

                  {categories.length === 0 ? (
                    <p className="py-4 text-center text-xs text-ink-faint">
                      No topics published yet.
                    </p>
                  ) : (
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1">
                      {categories.slice(0, 12).map((cat) => (
                        <Link
                          key={cat.id}
                          role="menuitem"
                          href={`/category/${cat.slug}`}
                          className="group/item flex items-center justify-between border-b border-border py-2 text-[13px] transition-colors hover:border-ink"
                        >
                          <span className="truncate font-medium text-ink group-hover/item:text-accent">
                            {cat.name}
                          </span>
                          <span className="ml-2 shrink-0 text-[11px] tabular-nums text-ink-faint">
                            {cat._count?.posts ?? 0}
                          </span>
                        </Link>
                      ))}
                    </div>
                  )}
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
            {renderNavUnderline(pathname === '/about')}
          </Link>
        </nav>

        {/* Minimal Right Utilities */}
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            ref={searchBtnRef}
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Search articles"
            aria-expanded={searchOpen}
            aria-controls="nav-search-panel"
            className="inline-flex h-9 w-9 items-center justify-center text-ink-muted transition-colors hover:text-ink"
          >
            <Search className="h-[18px] w-[18px]" aria-hidden="true" />
          </button>

          <Link
            href="/bookmarks"
            aria-label="Saved articles"
            title="Saved articles"
            className="inline-flex h-9 w-9 items-center justify-center text-ink-muted transition-colors hover:text-ink"
          >
            <Bookmark className="h-[18px] w-[18px]" aria-hidden="true" />
          </Link>

          <ThemeToggle className="border-transparent bg-transparent hover:bg-subtle" />

          <Link
            href={subscribeHref}
            className="ml-2 hidden h-9 items-center justify-center rounded-[2px] bg-ink px-4 text-[11px] font-bold uppercase tracking-[0.08em] text-canvas transition-colors hover:bg-accent hover:text-white sm:inline-flex"
          >
            Subscribe
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center text-ink lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Sharp Inline Search Strip */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            id="nav-search-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.14 }}
            className="overflow-hidden border-t border-border bg-surface"
          >
            <form
              onSubmit={handleSearch}
              className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3 sm:px-6"
            >
              <label htmlFor="global-nav-search" className="sr-only">
                Search articles
              </label>
              <Search className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <input
                ref={searchInputRef}
                id="global-nav-search"
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search CVEs, Linux, networking, OAuth2..."
                className="h-9 flex-1 border-b border-ink bg-transparent text-sm text-ink placeholder:text-ink-faint focus:border-accent focus:outline-none"
              />
              <kbd className="hidden text-[10px] font-mono text-ink-faint sm:inline">⌘K</kbd>
              <button
                type="submit"
                className="h-9 rounded-[2px] bg-accent px-4 text-xs font-bold uppercase tracking-wider text-white hover:bg-accent-hover"
              >
                Search
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.nav
            aria-label="Mobile navigation"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="overflow-hidden border-t border-border bg-surface lg:hidden"
          >
            <div className="divide-y divide-border px-4 py-2">
              <Link href="/" className="block py-3 text-sm font-semibold text-ink">
                Home
              </Link>
              <Link href="/blog" className="block py-3 text-sm font-semibold text-ink">
                Articles
              </Link>
              <Link href={researchHref} className="block py-3 text-sm font-semibold text-ink">
                Research
              </Link>
              <Link href={tutorialsHref} className="block py-3 text-sm font-semibold text-ink">
                Tutorials
              </Link>
              <Link href="/about" className="block py-3 text-sm font-semibold text-ink">
                About
              </Link>
              <div className="py-4">
                <Link
                  href={subscribeHref}
                  className="block rounded-[2px] bg-ink py-2.5 text-center text-xs font-bold uppercase tracking-[0.08em] text-canvas"
                >
                  Subscribe
                </Link>
              </div>
              {categories.length > 0 && (
                <div className="py-4">
                  <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.08em] text-ink-faint">
                    Topics
                  </p>
                  <div className="grid grid-cols-2 gap-y-2">
                    {categories.slice(0, 8).map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/category/${cat.slug}`}
                        className="truncate pr-2 text-xs text-ink-muted hover:text-accent"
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
