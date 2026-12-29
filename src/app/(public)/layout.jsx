import { Suspense } from 'react';
import { getSiteContext } from '@/lib/queries/public';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { SmoothScroll } from '@/components/layout/SmoothScroll';
import { ScrollToTop } from '@/components/layout/ScrollToTop';
import { MotionWrapper } from '@/components/motion/MotionWrapper';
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
    <MotionWrapper>
      <div className="flex min-h-screen flex-col">
        <SmoothScroll />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[2px] focus:bg-ink focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-canvas"
        >
          Skip to main content
        </a>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }} />
        <Navbar siteName={settings.siteName} categories={categories} />
        <main id="main-content" className="flex-1">{children}</main>
        <Footer settings={settings} categories={categories} />
        <ScrollToTop />
        <Suspense fallback={null}>
          <AnalyticsAndConsent />
        </Suspense>
      </div>
    </MotionWrapper>
  );
}
