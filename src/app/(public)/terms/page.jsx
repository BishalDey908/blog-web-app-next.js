import { Breadcrumbs } from '@/components/layout/Breadcrumbs';

export const metadata = {
  title: 'Terms & Ethical Use',
  description: 'Terms of service and responsible ethical hacking educational disclaimer.',
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Terms & Ethical Use' }]} />
      <article className="prose prose-slate dark:prose-invert max-w-none">
        <h1>Terms of Service &amp; Ethical Use Policy</h1>
        <p>
          All tutorials, proof-of-concept snippets, and defensive guides published on this platform are intended strictly
          for educational research, authorized penetration testing, and system hardening.
        </p>
        <h2>Authorized Testing Requirement</h2>
        <p>
          You must obtain explicit written authorization before executing any security testing technique against systems
          or networks you do not own. The publisher assumes no liability for unauthorized or malicious misuse of
          educational materials.
        </p>
        <h2>Intellectual Property &amp; Code Snippets</h2>
        <p>
          Technical articles and original diagrams remain the intellectual property of their respective authors unless
          explicitly marked under an open license.
        </p>
      </article>
    </div>
  );
}
