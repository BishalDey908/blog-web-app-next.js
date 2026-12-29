import prisma, { isDatabaseConfigured } from '@/lib/prisma';
import { escapeXml } from '@/lib/seo';
import { getSiteUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function GET() {
  const siteUrl = getSiteUrl();
  const staticPages = [
    { loc: `${siteUrl}/`, priority: '1.0', changefreq: 'daily' },
    { loc: `${siteUrl}/blog`, priority: '0.9', changefreq: 'daily' },
    { loc: `${siteUrl}/about`, priority: '0.6', changefreq: 'monthly' },
    { loc: `${siteUrl}/contact`, priority: '0.5', changefreq: 'monthly' },
    { loc: `${siteUrl}/privacy`, priority: '0.3', changefreq: 'yearly' },
    { loc: `${siteUrl}/terms`, priority: '0.3', changefreq: 'yearly' },
  ];

  let posts = [];
  let categories = [];
  let authors = [];

  if (isDatabaseConfigured()) {
    try {
      [posts, categories, authors] = await Promise.all([
        prisma.post.findMany({
          where: {
            status: 'PUBLISHED',
            publishedAt: { lte: new Date() },
            OR: [{ seo: { is: null } }, { seo: { is: { noIndex: false } } }],
          },
          select: { slug: true, updatedAt: true, contentUpdatedAt: true, publishedAt: true },
          orderBy: { publishedAt: 'desc' },
        }),
        prisma.category.findMany({
          where: { isVisible: true },
          select: { slug: true, updatedAt: true },
        }),
        prisma.authorProfile.findMany({
          select: { slug: true, updatedAt: true },
        }),
      ]);
    } catch {
      // Fallback to static pages only if DB unavailable
    }
  }

  const urls = [
    ...staticPages.map(
      (p) => `
  <url>
    <loc>${escapeXml(p.loc)}</loc>
    <changefreq>${p.changefreq}</changefreq>
    <priority>${p.priority}</priority>
  </url>`
    ),
    ...categories.map(
      (c) => `
  <url>
    <loc>${escapeXml(`${siteUrl}/category/${c.slug}`)}</loc>
    <lastmod>${c.updatedAt.toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.7</priority>
  </url>`
    ),
    ...authors.map(
      (a) => `
  <url>
    <loc>${escapeXml(`${siteUrl}/author/${a.slug}`)}</loc>
    <lastmod>${a.updatedAt.toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.6</priority>
  </url>`
    ),
    ...posts.map(
      (p) => `
  <url>
    <loc>${escapeXml(`${siteUrl}/blog/${p.slug}`)}</loc>
    <lastmod>${(p.contentUpdatedAt || p.updatedAt || p.publishedAt).toISOString()}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>0.8</priority>
  </url>`
    ),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join('')}
</urlset>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300, s-maxage=300',
    },
  });
}
