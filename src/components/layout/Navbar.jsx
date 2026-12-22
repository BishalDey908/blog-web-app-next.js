'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Bookmark, ChevronDown, Menu, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { cn } from '@/lib/utils';

export function Navbar({ siteName = 'ZeroTrace', categories = [] }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const dropdownRef = useRef(null);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    setMobileOpen(false);
    setSearchOpen(false);
    setCategoriesOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setMobileOpen(false);
        setCategoriesOpen(false);
      }
    };
    const onClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setCategoriesOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    setSearchOpen(false);
    router.push(`/search?q=${encodeURIComponent(q)}`);
  };

  return (
    <header className="glass-nav sticky top-0 z-40">
      <div className="mx-auto flex h-16 max-w-publication items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        {/* Left Brand */}
        <Link href="/" className="text-base font-bold tracking-tight text-ink hover:opacity-85">
          {siteName}
        </Link>

        {/* Centered Editorial Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex">
          <Link
            href="/"
            className={cn(
              'text-sm font-medium transition-colors',
              pathname === '/' ? 'text-ink' : 'text-ink-muted hover:text-ink'
            )}
          >
            Home
          </Link>
          <Link
            href="/blog"
            className={cn(
              'text-sm font-medium transition-colors',
              pathname === '/blog' ? 'text-ink' : 'text-ink-muted hover:text-ink'
            )}
          >
            Articles
          </Link>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setCategoriesOpen((v) => !v)}
              aria-expanded={categoriesOpen}
              className={cn(
                'inline-flex items-center gap-1 text-sm font-medium transition-colors',
                categoriesOpen || pathname?.startsWith('/category/')
                  ? 'text-ink'
                  : 'text-ink-muted hover:text-ink'
              )}
            >
              Categories
              <ChevronDown
                className={cn('h-3.5 w-3.5 transition-transform', categoriesOpen && 'rotate-180')}
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {categoriesOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  transition={{ duration: 0.14 }}
                  className="absolute left-1/2 top-full mt-4 w-[440px] -translate-x-1/2 rounded-xl border border-border bg-surface p-4 shadow-lg"
                >
                  <div className="mb-2.5 flex items-center justify-between border-b border-border pb-2">
                    <span className="text-xs font-semibold text-ink">Security Topics</span>
                    <Link href="/blog" className="text-xs font-medium text-accent hover:underline">
                      View all &rarr;
                    </Link>
                  </div>
                  <div className="grid grid-cols-2 gap-1">
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/category/${cat.slug}`}
                        className="flex items-center justify-between rounded-md px-2.5 py-1.5 text-xs text-ink-muted transition-colors hover:bg-subtle hover:text-ink"
                      >
                        <span className="truncate">{cat.name}</span>
                        <span className="text-[11px] text-ink-faint">{cat._count?.posts ?? 0}</span>
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            href="/category/security-research"
            className={cn(
              'text-sm font-medium transition-colors',
              pathname === '/category/security-research' ? 'text-ink' : 'text-ink-muted hover:text-ink'
            )}
          >
            Research
          </Link>
          <Link
            href="/category/tutorials-and-guides"
            className={cn(
              'text-sm font-medium transition-colors',
              pathname === '/category/tutorials-and-guides' ? 'text-ink' : 'text-ink-muted hover:text-ink'
            )}
          >
            Tutorials
          </Link>
          <Link
            href="/about"
            className={cn(
              'text-sm font-medium transition-colors',
              pathname === '/about' ? 'text-ink' : 'text-ink-muted hover:text-ink'
            )}
          >
            About
          </Link>
        </nav>

        {/* Right Utility + Subscribe CTA */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((v) => !v)}
            aria-label="Search articles"
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-border bg-subtle/60 px-2.5 text-xs text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
          >
            <Search className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden xl:inline">Search</span>
          </button>

          <Link
            href="/bookmarks"
            aria-label="Saved articles"
            title="Saved articles"
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-subtle/60 text-ink-muted transition-colors hover:border-border-strong hover:text-ink"
          >
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>

          <ThemeToggle className="h-9 w-9 border-border bg-subtle/60" />

          <Link
            href="/#subscribe"
            className="hidden h-9 items-center rounded-md bg-accent px-5 text-xs font-semibold text-white transition-colors hover:bg-accent-hover dark:text-slate-950 sm:inline-flex"
          >
            Subscribe
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border bg-subtle/60 text-ink-muted lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="overflow-hidden border-t border-border bg-surface"
          >
            <form
              onSubmit={handleSearchSubmit}
              className="mx-auto flex max-w-publication items-center gap-3 px-4 py-3 sm:px-6 lg:px-10"
            >
              <Search className="h-4 w-4 shrink-0 text-ink-faint" />
              <input
                type="search"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles, CVE write-ups, tools, or topics..."
                className="w-full bg-transparent text-sm text-ink placeholder:text-ink-faint focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-md bg-accent px-4 py-1.5 text-xs font-semibold text-white dark:text-slate-950"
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
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="overflow-hidden border-t border-border bg-surface lg:hidden"
          >
            <div className="space-y-4 px-4 py-5">
              <div className="flex flex-col gap-1">
                <Link href="/" className="rounded-md px-3 py-2 text-sm font-medium text-ink hover:bg-subtle">
                  Home
                </Link>
                <Link href="/blog" className="rounded-md px-3 py-2 text-sm font-medium text-ink hover:bg-subtle">
                  Articles
                </Link>
                <Link
                  href="/category/security-research"
                  className="rounded-md px-3 py-2 text-sm font-medium text-ink hover:bg-subtle"
                >
                  Research
                </Link>
                <Link
                  href="/category/tutorials-and-guides"
                  className="rounded-md px-3 py-2 text-sm font-medium text-ink hover:bg-subtle"
                >
                  Tutorials
                </Link>
                <Link href="/about" className="rounded-md px-3 py-2 text-sm font-medium text-ink hover:bg-subtle">
                  About
                </Link>
                <Link
                  href="/#subscribe"
                  className="mt-2 inline-flex h-9 items-center justify-center rounded-md bg-accent px-4 text-xs font-semibold text-white dark:text-slate-950"
                >
                  Subscribe
                </Link>
              </div>
              {categories.length > 0 && (
                <div className="border-t border-border pt-4">
                  <p className="mb-2 px-3 text-xs font-semibold text-ink-faint">Categories</p>
                  <div className="grid grid-cols-2 gap-1">
                    {categories.slice(0, 10).map((cat) => (
                      <Link
                        key={cat.id}
                        href={`/category/${cat.slug}`}
                        className="truncate rounded px-3 py-1.5 text-xs text-ink-muted hover:bg-subtle hover:text-ink"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
