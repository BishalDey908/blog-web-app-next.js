import Link from 'next/link';
import { Rss, ShieldCheck } from 'lucide-react';
import { BrandMark } from './Navbar';

export function Footer({ settings, categories = [] }) {
  const siteName = settings?.siteName || 'Rootcause';
  const social = settings?.socialLinksJson || {};

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#050911] text-slate-300">
      <div aria-hidden="true" className="network-grid pointer-events-none absolute inset-0 opacity-40" />

      <div className="relative mx-auto max-w-publication px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="space-y-4 md:col-span-4">
            <Link href="/" className="inline-flex items-center gap-2.5 text-white">
              <BrandMark light />
              <div className="flex flex-col leading-none">
                <span className="font-display text-lg font-bold tracking-[-0.03em]">{siteName}</span>
                <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-cyan-300/80">
                  Cybersecurity &amp; Networking
                </span>
              </div>
            </Link>
            <p className="max-w-sm text-xs leading-relaxed text-slate-400">
              {settings?.description ||
                'Independent publication covering offensive security research, networking protocols, Linux internals, and defensive engineering.'}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 font-mono text-[11px] text-slate-400">
              <Link href="/rss.xml" className="inline-flex items-center gap-1.5 transition-colors hover:text-cyan-300">
                <Rss className="h-3.5 w-3.5" aria-hidden="true" /> RSS Feed
              </Link>
              <Link href="/sitemap.xml" className="transition-colors hover:text-cyan-300">
                Sitemap
              </Link>
              <Link href="/search" className="transition-colors hover:text-cyan-300">
                Search
              </Link>
            </div>
          </div>

          {/* Topics */}
          <div className="md:col-span-3">
            <h3 className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-white">
              Topics
            </h3>
            <ul className="space-y-2 text-xs text-slate-400">
              {categories.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link href={`/category/${cat.slug}`} className="transition-colors hover:text-cyan-300">
                    {cat.name}
                  </Link>
                </li>
              ))}
              {categories.length === 0 && (
                <li>
                  <Link href="/blog" className="transition-colors hover:text-cyan-300">
                    Browse all topics
                  </Link>
                </li>
              )}
            </ul>
          </div>

          {/* Learning Tracks */}
          <div className="md:col-span-2">
            <h3 className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-white">
              Paths
            </h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link href="/blog?difficulty=BEGINNER" className="transition-colors hover:text-cyan-300">
                  Foundations
                </Link>
              </li>
              <li>
                <Link href="/blog?difficulty=INTERMEDIATE" className="transition-colors hover:text-cyan-300">
                  Applied Defense
                </Link>
              </li>
              <li>
                <Link href="/blog?difficulty=ADVANCED" className="transition-colors hover:text-cyan-300">
                  Advanced Ops
                </Link>
              </li>
              <li>
                <Link href="/blog?difficulty=RESEARCH" className="transition-colors hover:text-cyan-300">
                  Security Research
                </Link>
              </li>
            </ul>
          </div>

          {/* Publication */}
          <div className="md:col-span-3">
            <h3 className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-white">
              Publication
            </h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link href="/about" className="transition-colors hover:text-cyan-300">
                  About &amp; Disclosure
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition-colors hover:text-cyan-300">
                  Contact Editorial
                </Link>
              </li>
              <li>
                <Link href="/bookmarks" className="transition-colors hover:text-cyan-300">
                  Saved Articles
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="transition-colors hover:text-cyan-300">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition-colors hover:text-cyan-300">
                  Terms of Use
                </Link>
              </li>
              <li className="flex flex-wrap gap-3 pt-2">
                {social.github && (
                  <a
                    href={social.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[11px] text-slate-400 transition-colors hover:text-white"
                  >
                    GitHub
                  </a>
                )}
                {social.x && (
                  <a
                    href={social.x}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[11px] text-slate-400 transition-colors hover:text-white"
                  >
                    X
                  </a>
                )}
                {social.linkedin && (
                  <a
                    href={social.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono text-[11px] text-slate-400 transition-colors hover:text-white"
                  >
                    LinkedIn
                  </a>
                )}
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
          <p className="inline-flex items-center gap-2">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-cyan-400" aria-hidden="true" />
            <span>
              &copy; {new Date().getFullYear()} {siteName}. Published strictly for authorized security research, education, and defense.
            </span>
          </p>
          <Link href="/admin" className="font-mono text-[11px] text-slate-400 transition-colors hover:text-white">
            Editorial Console →
          </Link>
        </div>
      </div>
    </footer>
  );
}
