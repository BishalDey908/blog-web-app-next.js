import { ShieldCheck, Lock, Scale } from 'lucide-react';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';

export const metadata = {
  title: 'About & Responsible Disclosure',
  description: 'Editorial mission, ethical research standards, and responsible disclosure guidelines.',
};

export default function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'About' }]} />

      <article className="space-y-8">
        <header className="border-b border-border pb-6">
          <h1 className="text-3xl font-bold tracking-tight text-ink">
            About the Publication &amp; Ethical Charter
          </h1>
          <p className="mt-3 text-base leading-relaxed text-ink-muted">
            We publish deep technical research, vulnerability mechanics, and defensive architecture guides designed to
            help engineers and security practitioners build resilient systems.
          </p>
        </header>

        <div className="grid gap-6 sm:grid-cols-3">
          <div className="rounded-lg border border-border bg-surface p-5">
            <ShieldCheck className="h-5 w-5 text-accent" />
            <h2 className="mt-3 text-sm font-semibold text-ink">Defense-First Framing</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              Every offensive technique is paired with detection engineering, root-cause remediation, and secure defaults.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-surface p-5">
            <Lock className="h-5 w-5 text-accent" />
            <h2 className="mt-3 text-sm font-semibold text-ink">Coordinated Disclosure</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              Zero-day findings are never published prior to vendor coordination and available patches or mitigations.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-surface p-5">
            <Scale className="h-5 w-5 text-accent" />
            <h2 className="mt-3 text-sm font-semibold text-ink">Authorized Testing Only</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
              Examples are demonstrated exclusively in isolated lab environments and authorized bug bounty scopes.
            </p>
          </div>
        </div>
      </article>
    </div>
  );
}
