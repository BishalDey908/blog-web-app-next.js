import prisma, { isDatabaseConfigured } from '@/lib/prisma';
import { escapeXml } from '@/lib/seo';
import { getSiteUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function GET() {
  const siteUrl = getSiteUrl();
  let siteName = process.env.NEXT_PUBLIC_SITE_NAME || 'Rootcause';
  let siteDesc = 'Independent cybersecurity research, ethical hacking, and vulnerability write-ups.';
  let posts = [];

  if (isDatabaseConfigured()) {
    try {
      const [settings, recentPosts] = await Promise.all([
        prisma.siteSetting.findUnique({ where: { id: 'default' } }),
        prisma.post.findMany({
          where: { status: 'PUBLISHED', publishedAt: { lte: new Date() } },
          orderBy: { publishedAt: 'desc' },
          take: 25,
          include: {
            author: { select: { displayName: true } },
            category: { select: { name: true } },
          },
        }),
      ]);
      if (settings) {
        siteName = settings.siteName;
        siteDesc = settings.description;
      }
      posts = recentPosts;
    } catch {
      // Fallback
    }
  }

  const items = posts
    .map(
      (post) => `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${escapeXml(`${siteUrl}/blog/${post.slug}`)}</link>
      <guid isPermaLink="true">${escapeXml(`${siteUrl}/blog/${post.slug}`)}</guid>
      <pubDate>${new Date(post.publishedAt || post.createdAt).toUTCString()}</pubDate>
      ${post.category ? `<category>${escapeXml(post.category.name)}</category>` : ''}
      ${post.author ? `<dc:creator>${escapeXml(post.author.displayName)}</dc:creator>` : ''}
      <description>${escapeXml(post.excerpt || post.subtitle || '')}</description>
    </item>`
    )
    .join('');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${escapeXml(siteName)}</title>
    <link>${escapeXml(siteUrl)}</link>
    <description>${escapeXml(siteDesc)}</description>
    <language>en-us</language>
    <atom:link href="${escapeXml(`${siteUrl}/rss.xml`)}" rel="self" type="application/rss+xml" />${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/rss+xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
