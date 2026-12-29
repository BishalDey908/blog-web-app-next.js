import Link from 'next/link';
import { Rss } from 'lucide-react';

export function Footer({ settings, categories = [] }) {
  const siteName = settings?.siteName || 'Rootcause';
  const social = settings?.socialLinksJson || {};

  return (
    <footer className="site-footer section-edge border-t border-border-strong">
      <div className="mx-auto max-w-publication px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 border-b border-border-strong pb-12 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <Link
              href="/"
              className="font-display inline-flex items-baseline text-2xl font-bold tracking-[-0.045em] text-ink"
            >
              {siteName}
              <span className="ml-[1px] text-accent" aria-hidden="true">
                .
              </span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-ink-muted">
              {settings?.description ||
                'Cybersecurity write-ups, networking fundamentals, Linux internals, and practical defensive guides.'}
            </p>
            <div className="flex flex-wrap items-center gap-5 pt-1 text-xs font-medium text-ink-muted">
              <Link href="/rss.xml" className="inline-flex items-center gap-1.5 transition-colors hover:text-ink">
                <Rss className="h-3.5 w-3.5 text-accent" aria-hidden="true" /> RSS Feed
              </Link>
              <Link href="/sitemap.xml" className="transition-colors hover:text-ink">
                Sitemap
              </Link>
              <Link href="/search" className="transition-colors hover:text-ink">
                Search
              </Link>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.1em] text-ink">
              Topics
            </h3>
            <ul className="space-y-2 text-xs text-ink-muted">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link href={`/category/${cat.slug}`} className="transition-colors hover:text-accent">
                    {cat.name}
                  </Link>
                </li>
              ))}
              {categories.length === 0 && (
                <li>
                  <Link href="/blog" className="transition-colors hover:text-accent">
                    All Articles
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.1em] text-ink">
              Levels
            </h3>
            <ul className="space-y-2 text-xs text-ink-muted">
              <li>
                <Link href="/blog?difficulty=BEGINNER" className="transition-colors hover:text-accent">
                  Foundations
                </Link>
              </li>
              <li>
                <Link href="/blog?difficulty=INTERMEDIATE" className="transition-colors hover:text-accent">
                  Intermediate
                </Link>
              </li>
              <li>
                <Link href="/blog?difficulty=ADVANCED" className="transition-colors hover:text-accent">
                  Advanced
                </Link>
              </li>
              <li>
                <Link href="/blog?difficulty=RESEARCH" className="transition-colors hover:text-accent">
                  Research
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.1em] text-ink">
              About
            </h3>
            <ul className="space-y-2 text-xs text-ink-muted">
              <li>
                <Link href="/about" className="transition-colors hover:text-accent">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-accent">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/bookmarks" className="transition-colors hover:text-accent">
                  Saved Articles
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="transition-colors hover:text-accent">
                  Privacy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition-colors hover:text-accent">
                  Terms
                </Link>
              </li>
              {(social.github || social.x || social.linkedin) && (
                <li className="flex flex-wrap gap-3 pt-2">
                  {social.github && (
                    <a href={social.github} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                      GitHub
                    </a>
                  )}
                  {social.x && (
                    <a href={social.x} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                      X
                    </a>
                  )}
                  {social.linkedin && (
                    <a href={social.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-accent">
                      LinkedIn
                    </a>
                  )}
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 text-xs text-ink-faint sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {siteName}. For education, defense, and authorized testing.
          </p>
          <Link href="/admin" className="font-medium text-ink-muted transition-colors hover:text-accent">
            Editorial Console →
          </Link>
        </div>
      </div>
    </footer>
  );
}
