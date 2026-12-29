import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma, { isDatabaseConfigured } from '@/lib/prisma';
import { bookmarkToggleSchema } from '@/lib/validations/public';
import { assertSameOrigin, checkRateLimit, extractClientIp, hashIp } from '@/lib/security';

const VISITOR_COOKIE = 'zt_visitor';

export async function GET() {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ bookmarks: [] });
  }

  try {
    const cookieStore = await cookies();
    const visitorToken = cookieStore.get(VISITOR_COOKIE)?.value;
    if (!visitorToken) {
      return NextResponse.json({ bookmarks: [] });
    }

    const bookmarks = await prisma.bookmark.findMany({
      where: { visitorToken },
      orderBy: { createdAt: 'desc' },
      include: {
        post: {
          select: {
            id: true,
            slug: true,
            title: true,
            excerpt: true,
            readingTimeMinutes: true,
            publishedAt: true,
            category: { select: { name: true, slug: true } },
            author: { select: { displayName: true, slug: true } },
          },
        },
      },
    });

    return NextResponse.json({
      bookmarks: bookmarks.filter((b) => b.post).map((b) => b.post),
    });
  } catch (err) {
    console.error('Bookmark GET error:', err);
    return NextResponse.json({ bookmarks: [] });
  }
}

export async function POST(request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  }

  const ipHash = hashIp(extractClientIp(request));
  const rate = checkRateLimit(`bookmark:${ipHash}`, { limit: 40, windowMs: 60_000 });
  if (!rate.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = bookmarkToggleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid post ID' }, { status: 400 });
    }

    const { postId } = parsed.data;
    const post = await prisma.post.findUnique({ where: { id: postId }, select: { id: true } });
    if (!post) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }

    const cookieStore = await cookies();
    let visitorToken = cookieStore.get(VISITOR_COOKIE)?.value;
    let isNewToken = false;
    if (!visitorToken) {
      visitorToken = crypto.randomBytes(24).toString('hex');
      isNewToken = true;
    }

    const existing = await prisma.bookmark.findUnique({
      where: {
        postId_visitorToken: { postId, visitorToken },
      },
    });

    let bookmarked = false;
    if (existing) {
      await prisma.$transaction([
        prisma.bookmark.delete({ where: { id: existing.id } }),
        prisma.post.update({
          where: { id: postId },
          data: { bookmarkCount: { decrement: 1 } },
        }),
      ]);
      bookmarked = false;
    } else {
      await prisma.$transaction([
        prisma.bookmark.create({
          data: { postId, visitorToken },
        }),
        prisma.post.update({
          where: { id: postId },
          data: { bookmarkCount: { increment: 1 } },
        }),
      ]);
      bookmarked = true;
    }

    const response = NextResponse.json({ bookmarked });
    if (isNewToken) {
      response.cookies.set(VISITOR_COOKIE, visitorToken, {
        httpOnly: true,
        sameSite: 'lax',
        secure: process.env.NODE_ENV === 'production',
        path: '/',
        maxAge: 60 * 60 * 24 * 365,
      });
    }
    return response;
  } catch (err) {
    console.error('Bookmark POST error:', err);
    return NextResponse.json({ error: 'Unable to update bookmark' }, { status: 500 });
  }
}
