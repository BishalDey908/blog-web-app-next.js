import Link from 'next/link';
import { Rss } from 'lucide-react';

export function Footer({ settings, categories = [] }) {
  const siteName = settings?.siteName || 'ZeroTrace';
  const social = settings?.socialLinksJson || {};

  return (
    <footer className="mt-20 border-t border-border bg-surface">
      <div className="mx-auto max-w-publication px-4 py-14 sm:px-6 lg:px-10">
        <div className="grid gap-10 md:grid-cols-12">
          <div className="space-y-3 md:col-span-4">
            <Link href="/" className="text-base font-bold tracking-tight text-ink">
              {siteName}
            </Link>
            <p className="max-w-sm text-xs leading-relaxed text-ink-muted">
              {settings?.description ||
                'Independent cybersecurity publication covering offensive techniques, defensive architecture, and ethical research.'}
            </p>
            <div className="flex items-center gap-4 pt-1 text-xs text-ink-faint">
              <Link href="/rss.xml" className="inline-flex items-center gap-1.5 hover:text-accent">
                <Rss className="h-3.5 w-3.5" aria-hidden="true" /> RSS Feed
              </Link>
              <Link href="/sitemap.xml" className="hover:text-accent">
                Sitemap
              </Link>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="mb-3 text-xs font-semibold text-ink">Topics</h3>
            <ul className="space-y-2 text-xs text-ink-muted">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link href={`/category/${cat.slug}`} className="transition-colors hover:text-ink">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <h3 className="mb-3 text-xs font-semibold text-ink">Publication</h3>
            <ul className="space-y-2 text-xs text-ink-muted">
              <li>
                <Link href="/blog" className="transition-colors hover:text-ink">
                  All Articles
                </Link>
              </li>
              <li>
                <Link href="/about" className="transition-colors hover:text-ink">
                  About &amp; Disclosure Policy
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-ink">
                  Contact Editorial Desk
                </Link>
              </li>
              <li>
                <Link href="/bookmarks" className="transition-colors hover:text-ink">
                  Saved Reading List
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="mb-3 text-xs font-semibold text-ink">Legal</h3>
            <ul className="space-y-2 text-xs text-ink-muted">
              <li>
                <Link href="/privacy" className="transition-colors hover:text-ink">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition-colors hover:text-ink">
                  Terms &amp; Ethical Use
                </Link>
              </li>
              {social.github && (
                <li>
                  <a href={social.github} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
                    GitHub
                  </a>
                </li>
              )}
              {social.x && (
                <li>
                  <a href={social.x} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
                    X / Twitter
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-ink-faint sm:flex-row sm:items-center">
          <p>
            &copy; {new Date().getFullYear()} {siteName}. Published strictly for authorized defensive research and
            education.
          </p>
          <Link href="/admin" className="text-xs hover:text-ink">
            Editorial Console
          </Link>
        </div>
      </div>
    </footer>
  );
}
