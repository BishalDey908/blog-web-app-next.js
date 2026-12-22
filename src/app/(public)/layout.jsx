import { Suspense } from 'react';
import { getSiteContext } from '@/lib/queries/public';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { AnalyticsAndConsent } from '@/components/analytics/AnalyticsAndConsent';
import { getSiteUrl } from '@/lib/utils';

export default async function PublicLayout({ children }) {
  const { settings, categories } = await getSiteContext();
  const siteUrl = getSiteUrl();
  const social = settings?.socialLinksJson || {};

  const orgJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: settings.siteName,
    url: siteUrl,
    description: settings.description,
    sameAs: [social.github, social.x, social.linkedin].filter(Boolean),
  };

  const websiteJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: settings.siteName,
    url: siteUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: `${siteUrl}/search?q={search_term_string}`,
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <div className="flex min-h-screen flex-col">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
      <Navbar siteName={settings.siteName} categories={categories} />
      <main className="flex-1">{children}</main>
      <Footer settings={settings} categories={categories} />
      <Suspense fallback={null}>
        <AnalyticsAndConsent />
      </Suspense>
    </div>
  );
}
