import dns from 'node:dns/promises';
import net from 'node:net';
import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { logActivity, requireApiAuth } from '@/lib/auth';
import { analyzePostSeo, extractLinksFromHtml } from '@/lib/seo';
import { assertSameOrigin, extractClientIp } from '@/lib/security';

function isPrivateIp(ip) {
  if (net.isIPv4(ip)) {
    const parts = ip.split('.').map(Number);
    return (
      parts[0] === 0 ||
      parts[0] === 10 ||
      parts[0] === 127 ||
      (parts[0] === 169 && parts[1] === 254) ||
      (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31) ||
      (parts[0] === 192 && parts[1] === 168)
    );
  }
  const lower = ip.toLowerCase();
  return lower === '::1' || lower.startsWith('fc') || lower.startsWith('fd') || lower.startsWith('fe80');
}

async function checkExternalUrlSafe(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return { ok: false, statusCode: 400, error: 'Unsupported URL scheme' };
    }
    const records = await dns.lookup(parsed.hostname, { all: true });
    if (records.some((r) => isPrivateIp(r.address))) {
      return { ok: false, statusCode: 403, error: 'Private/loopback IP blocked by SSRF guard' };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    try {
      const res = await fetch(parsed.toString(), {
        method: 'HEAD',
        redirect: 'manual',
        signal: controller.signal,
      });
      clearTimeout(timer);
      if (res.status >= 400 && res.status !== 405) {
        return { ok: false, statusCode: res.status, error: `HTTP ${res.status}` };
      }
      return { ok: true, statusCode: res.status };
    } catch (err) {
      clearTimeout(timer);
      return { ok: false, statusCode: 0, error: err.name === 'AbortError' ? 'Timeout' : 'Unreachable' };
    }
  } catch {
    return { ok: false, statusCode: 0, error: 'Malformed URL' };
  }
}

export async function GET() {
  const auth = await requireApiAuth('seo:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const [posts, brokenLinks, mediaMissingAlt] = await Promise.all([
    prisma.post.findMany({
      orderBy: { updatedAt: 'desc' },
      include: { seo: true, featuredImage: true, category: { select: { name: true } } },
    }),
    prisma.brokenLink.findMany({
      where: { isResolved: false },
      orderBy: { lastCheckedAt: 'desc' },
      include: { post: { select: { id: true, title: true, slug: true } } },
    }),
    prisma.mediaAsset.count({ where: { altText: '' } }),
  ]);

  const slugCounts = new Map();
  for (const p of posts) {
    slugCounts.set(p.slug, (slugCounts.get(p.slug) || 0) + 1);
  }
  const duplicateSlugs = Array.from(slugCounts.entries())
    .filter(([, count]) => count > 1)
    .map(([slug]) => slug);

  const audits = posts.map((post) => {
    const analysis = analyzePostSeo(post, posts);
    return {
      postId: post.id,
      title: post.title,
      slug: post.slug,
      status: post.status,
      categoryName: post.category?.name,
      noIndex: Boolean(post.seo?.noIndex),
      ...analysis,
    };
  });

  const summary = {
    totalPosts: posts.length,
    missingMetaTitle: posts.filter((p) => !p.seo?.seoTitle).length,
    missingMetaDesc: posts.filter((p) => !p.seo?.metaDescription).length,
    mediaMissingAlt,
    duplicateSlugs,
    unresolvedBrokenLinks: brokenLinks.length,
    averageScore: audits.length
      ? Math.round(audits.reduce((sum, a) => sum + a.score, 0) / audits.length)
      : 0,
  };

  return NextResponse.json({ summary, audits, brokenLinks });
}

export async function POST(request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('seo:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const posts = await prisma.post.findMany({
    where: { status: 'PUBLISHED' },
    select: { id: true, slug: true, contentHtml: true },
  });
  const knownSlugs = new Set(posts.map((p) => `/blog/${p.slug}`));

  await prisma.brokenLink.deleteMany({});

  let scannedCount = 0;
  let brokenCount = 0;

  for (const post of posts) {
    const links = extractLinksFromHtml(post.contentHtml).slice(0, 25);
    for (const link of links) {
      scannedCount += 1;
      if (link.url.startsWith('/blog/')) {
        const cleanPath = link.url.split('#')[0].split('?')[0];
        if (!knownSlugs.has(cleanPath)) {
          brokenCount += 1;
          await prisma.brokenLink.create({
            data: {
              postId: post.id,
              url: link.url,
              anchorText: link.anchorText,
              statusCode: 404,
              errorMessage: 'Internal article target not found',
            },
          });
        }
      } else if (/^https?:\/\//i.test(link.url)) {
        const res = await checkExternalUrlSafe(link.url);
        if (!res.ok) {
          brokenCount += 1;
          await prisma.brokenLink.create({
            data: {
              postId: post.id,
              url: link.url,
              anchorText: link.anchorText,
              statusCode: res.statusCode,
              errorMessage: res.error,
            },
          });
        }
      }
    }
  }

  await logActivity({
    userId: auth.user.id,
    action: 'SEO_BROKEN_LINK_SCAN',
    entityType: 'Post',
    summary: `Scanned ${scannedCount} links across ${posts.length} articles (${brokenCount} broken)`,
    ipAddress: extractClientIp(request),
  });

  return NextResponse.json({ scannedCount, brokenCount });
}
