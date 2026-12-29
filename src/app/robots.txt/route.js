import prisma, { isDatabaseConfigured } from '@/lib/prisma';
import { getSiteUrl } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function GET() {
  const siteUrl = getSiteUrl();
  let extraRules = '';

  if (isDatabaseConfigured()) {
    try {
      const settings = await prisma.siteSetting.findUnique({
        where: { id: 'default' },
        select: { robotsExtraRules: true },
      });
      if (settings?.robotsExtraRules) {
        extraRules = `\n${settings.robotsExtraRules.trim()}\n`;
      }
    } catch {
      // Ignore DB error
    }
  }

  const body = `User-agent: *
Allow: /
Disallow: /admin/
Disallow: /api/
Disallow: /auth/
Disallow: /search
${extraRules}
Sitemap: ${siteUrl}/sitemap.xml
`;

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
