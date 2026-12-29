import Link from 'next/link';
import { Rss } from 'lucide-react';

export function Footer({ settings, categories = [] }) {
  const siteName = settings?.siteName || 'Rootcause';
  const social = settings?.socialLinksJson || {};

  return (
    <footer className="bg-[#0E0E10] text-stone-300">
      <div className="mx-auto max-w-publication px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 border-b border-white/12 pb-12 md:grid-cols-12">
          <div className="space-y-4 md:col-span-5">
            <Link href="/" className="font-display inline-flex items-baseline text-2xl font-bold tracking-[-0.045em] text-white">
              {siteName}
              <span className="ml-[1px] text-[#ef5336]" aria-hidden="true">.</span>
            </Link>
            <p className="max-w-sm text-sm leading-relaxed text-stone-400">
              {settings?.description ||
                'Cybersecurity write-ups, networking fundamentals, Linux internals, and practical defensive guides.'}
            </p>
            <div className="flex flex-wrap items-center gap-5 pt-1 text-xs font-medium text-stone-400">
              <Link href="/rss.xml" className="inline-flex items-center gap-1.5 transition-colors hover:text-white">
                <Rss className="h-3.5 w-3.5 text-[#ef5336]" aria-hidden="true" /> RSS Feed
              </Link>
              <Link href="/sitemap.xml" className="transition-colors hover:text-white">
                Sitemap
              </Link>
              <Link href="/search" className="transition-colors hover:text-white">
                Search
              </Link>
            </div>
          </div>

          <div className="md:col-span-3">
            <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.1em] text-white">
              Topics
            </h3>
            <ul className="space-y-2 text-xs text-stone-400">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link href={`/category/${cat.slug}`} className="transition-colors hover:text-white">
                    {cat.name}
                  </Link>
                </li>
              ))}
              {categories.length === 0 && (
                <li>
                  <Link href="/blog" className="transition-colors hover:text-white">
                    All Articles
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.1em] text-white">
              Levels
            </h3>
            <ul className="space-y-2 text-xs text-stone-400">
              <li>
                <Link href="/blog?difficulty=BEGINNER" className="transition-colors hover:text-white">
                  Foundations
                </Link>
              </li>
              <li>
                <Link href="/blog?difficulty=INTERMEDIATE" className="transition-colors hover:text-white">
                  Intermediate
                </Link>
              </li>
              <li>
                <Link href="/blog?difficulty=ADVANCED" className="transition-colors hover:text-white">
                  Advanced
                </Link>
              </li>
              <li>
                <Link href="/blog?difficulty=RESEARCH" className="transition-colors hover:text-white">
                  Research
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="mb-3 text-[11px] font-bold uppercase tracking-[0.1em] text-white">
              About
            </h3>
            <ul className="space-y-2 text-xs text-stone-400">
              <li>
                <Link href="/about" className="transition-colors hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-white">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/bookmarks" className="transition-colors hover:text-white">
                  Saved Articles
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="transition-colors hover:text-white">
                  Privacy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition-colors hover:text-white">
                  Terms
                </Link>
              </li>
              {(social.github || social.x || social.linkedin) && (
                <li className="flex flex-wrap gap-3 pt-2">
                  {social.github && (
                    <a href={social.github} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                      GitHub
                    </a>
                  )}
                  {social.x && (
                    <a href={social.x} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                      X
                    </a>
                  )}
                  {social.linkedin && (
                    <a href={social.linkedin} target="_blank" rel="noopener noreferrer" className="hover:text-white">
                      LinkedIn
                    </a>
                  )}
                </li>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-3 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {siteName}. For education, defense, and authorized testing.
          </p>
          <Link href="/admin" className="font-medium text-stone-400 transition-colors hover:text-white">
            Editorial Console →
          </Link>
        </div>
      </div>
    </footer>
  );
}
