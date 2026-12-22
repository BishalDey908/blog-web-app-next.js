import { Breadcrumbs } from '@/components/layout/Breadcrumbs';

export const metadata = {
  title: 'Privacy Policy',
  description: 'How visitor data, cookies, newsletter subscriptions, and analytics are handled.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: 'Privacy Policy' }]} />
      <article className="prose prose-slate dark:prose-invert max-w-none">
        <h1>Privacy Policy</h1>
        <p>
          We take reader privacy seriously. This publication minimizes third-party trackers and stores only the minimum
          operational data needed to deliver articles, bookmarks, comments, and opt-in newsletters.
        </p>
        <h2>First-Party Analytics</h2>
        <p>
          When analytics consent is granted, we record aggregated page views, referrer domains, browser/device families,
          and engagement duration using salted cryptographic hashes rather than raw IP addresses.
        </p>
        <h2>Cookies</h2>
        <ul>
          <li>
            <strong>zt-theme</strong>: Local preference for dark or light mode.
          </li>
          <li>
            <strong>zt_visitor</strong>: Optional HTTP-only identifier used exclusively to persist saved bookmarks.
          </li>
          <li>
            <strong>zt_session</strong>: Strictly necessary HTTP-only authentication cookie for editorial staff.
          </li>
        </ul>
        <h2>Newsletter Subscriptions</h2>
        <p>
          Newsletter addresses are collected via explicit double opt-in consent and include one-click unsubscribe links
          in every dispatch.
        </p>
      </article>
    </div>
  );
}
