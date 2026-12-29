import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma, { isDatabaseConfigured } from '@/lib/prisma';
import { parseUserAgent, extractReferrerDomain } from '@/lib/analytics';
import { checkRateLimit, extractClientIp, hashIp } from '@/lib/security';

const collectSchema = z.object({
  eventType: z.enum(['PAGE_VIEW', 'ENGAGEMENT']).default('PAGE_VIEW'),
  path: z.string().trim().min(1).max(300),
  referrer: z.string().trim().max(500).optional().nullable(),
  sessionId: z.string().trim().min(4).max(100).optional(),
  engagementSeconds: z.coerce.number().int().min(0).max(3600).default(0),
  utmSource: z.string().trim().max(100).optional().nullable(),
  utmMedium: z.string().trim().max(100).optional().nullable(),
  utmCampaign: z.string().trim().max(100).optional().nullable(),
});

export async function POST(request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ ok: true, skipped: true });
  }

  // Respect browser Do-Not-Track signal
  if (request.headers.get('dnt') === '1') {
    return NextResponse.json({ ok: true, skipped: 'dnt' });
  }

  const ua = request.headers.get('user-agent') || '';
  const { isBot, deviceType, browser, os } = parseUserAgent(ua);
  if (isBot) {
    return NextResponse.json({ ok: true, skipped: 'bot' });
  }

  const ip = extractClientIp(request);
  const ipHash = hashIp(ip);
  const rate = checkRateLimit(`analytics:${ipHash}`, { limit: 120, windowMs: 60_000 });
  if (!rate.allowed) {
    return NextResponse.json({ ok: true, skipped: 'rate' });
  }

  try {
    const body = await request.json();
    const parsed = collectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid event payload' }, { status: 400 });
    }

    const { eventType, path, referrer, sessionId, engagementSeconds, utmSource, utmMedium, utmCampaign } =
      parsed.data;

    // Never track admin or auth routes
    if (path.startsWith('/admin') || path.startsWith('/auth')) {
      return NextResponse.json({ ok: true, skipped: 'internal' });
    }

    let postId = null;
    if (path.startsWith('/blog/')) {
      const slug = path.replace(/^\/blog\//, '').split('/')[0];
      if (slug) {
        const post = await prisma.post.findUnique({
          where: { slug },
          select: { id: true, status: true },
        });
        if (post?.status === 'PUBLISHED') {
          postId = post.id;
          if (eventType === 'PAGE_VIEW') {
            await prisma.post.update({
              where: { id: post.id },
              data: { viewCount: { increment: 1 } },
            });
          }
        }
      }
    }

    const dayBucket = new Date().toISOString().slice(0, 10);
    const visitorHash = hashIp(`${ip}:${ua.slice(0, 80)}:${dayBucket}`);
    const sessionHash = sessionId ? hashIp(sessionId) : visitorHash;
    const countryCode =
      request.headers.get('cf-ipcountry') || request.headers.get('x-vercel-ip-country') || null;

    await prisma.analyticsEvent.create({
      data: {
        eventType,
        path,
        postId,
        sessionHash,
        visitorHash,
        referrer: referrer || null,
        referrerDomain: extractReferrerDomain(referrer),
        utmSource: utmSource || null,
        utmMedium: utmMedium || null,
        utmCampaign: utmCampaign || null,
        deviceType,
        browser,
        os,
        countryCode,
        engagementSeconds,
      },
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.warn('Analytics collect error:', err.message);
    return NextResponse.json({ ok: true });
  }
}
