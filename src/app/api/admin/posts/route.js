import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { logActivity, requireApiAuth } from '@/lib/auth';
import { postUpsertSchema } from '@/lib/validations/admin';
import { assertSameOrigin, extractClientIp, sanitizeArticleHtml, stripAllHtml } from '@/lib/security';
import { estimateReadingTime, slugify } from '@/lib/utils';

export async function GET(request) {
  const auth = await requireApiAuth('posts:create');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status') || '';
  const categoryId = searchParams.get('categoryId') || '';
  const q = (searchParams.get('q') || '').trim();

  const where = {};
  if (status && ['DRAFT', 'SCHEDULED', 'PUBLISHED', 'ARCHIVED'].includes(status)) {
    where.status = status;
  }
  if (categoryId) {
    where.categoryId = categoryId;
  }
  if (q) {
    where.OR = [
      { title: { contains: q, mode: 'insensitive' } },
      { slug: { contains: q, mode: 'insensitive' } },
    ];
  }

  // Authors without posts:publish only see their own posts if they are pure authors
  if (auth.user.role.slug === 'author' && auth.user.authorProfile?.id) {
    where.authorId = auth.user.authorProfile.id;
  }

  const posts = await prisma.post.findMany({
    where,
    orderBy: [{ updatedAt: 'desc' }],
    include: {
      category: { select: { id: true, name: true, slug: true } },
      author: { select: { id: true, displayName: true } },
      seo: { select: { auditScore: true, seoTitle: true, metaDescription: true } },
    },
  });

  return NextResponse.json({ posts });
}

export async function POST(request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: 'Invalid request origin' }, { status: 403 });
  }

  const auth = await requireApiAuth('posts:create');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const body = await request.json();
    const parsed = postUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation error', issues: parsed.error.issues },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if ((data.status === 'PUBLISHED' || data.status === 'SCHEDULED') && !auth.user.permissions.includes('posts:publish') && auth.user.role.slug !== 'admin') {
      return NextResponse.json({ error: 'You do not have permission to publish articles.' }, { status: 403 });
    }

    const existingSlug = await prisma.post.findUnique({ where: { slug: data.slug }, select: { id: true } });
    if (existingSlug) {
      return NextResponse.json({ error: `Slug "${data.slug}" is already in use.` }, { status: 409 });
    }

    const cleanHtml = sanitizeArticleHtml(data.contentHtml);
    const contentText = stripAllHtml(cleanHtml);
    const { words, minutes } = estimateReadingTime(contentText);

    const now = new Date();
    const publishedAt = data.status === 'PUBLISHED' ? now : null;
    const scheduledFor = data.status === 'SCHEDULED' && data.scheduledFor ? new Date(data.scheduledFor) : null;

    const post = await prisma.post.create({
      data: {
        title: data.title,
        slug: data.slug,
        subtitle: data.subtitle || null,
        excerpt: data.excerpt || contentText.slice(0, 180),
        contentJson: data.contentJson || undefined,
        contentHtml: cleanHtml,
        contentText,
        status: data.status,
        difficulty: data.difficulty,
        publishedAt,
        scheduledFor,
        contentUpdatedAt: publishedAt,
        readingTimeMinutes: minutes,
        wordCount: words,
        isFeatured: data.isFeatured,
        isPinnedTrending: data.isPinnedTrending,
        allowComments: data.allowComments,
        authorId: data.authorId,
        categoryId: data.categoryId,
        featuredImageId: data.featuredImageId || null,
        seo: {
          create: {
            seoTitle: data.seo?.seoTitle || data.title.slice(0, 60),
            metaDescription: data.seo?.metaDescription || (data.excerpt || contentText).slice(0, 155),
            focusKeyword: data.seo?.focusKeyword || null,
            secondaryKeywords: data.seo?.secondaryKeywords || [],
            canonicalUrl: data.seo?.canonicalUrl || null,
            ogTitle: data.seo?.ogTitle || null,
            ogDescription: data.seo?.ogDescription || null,
            ogImageUrl: data.seo?.ogImageUrl || null,
            twitterTitle: data.seo?.twitterTitle || null,
            twitterDescription: data.seo?.twitterDescription || null,
            twitterCard: data.seo?.twitterCard || 'summary_large_image',
            noIndex: Boolean(data.seo?.noIndex),
            noFollow: Boolean(data.seo?.noFollow),
            schemaType: data.seo?.schemaType || 'TechArticle',
          },
        },
      },
    });

    // Attach tags
    for (const rawName of data.tagNames) {
      const tSlug = slugify(rawName);
      if (!tSlug) continue;
      const tag = await prisma.tag.upsert({
        where: { slug: tSlug },
        update: {},
        create: { slug: tSlug, name: rawName.trim() },
      });
      await prisma.postTag.upsert({
        where: { postId_tagId: { postId: post.id, tagId: tag.id } },
        update: {},
        create: { postId: post.id, tagId: tag.id },
      });
    }

    await logActivity({
      userId: auth.user.id,
      action: data.status === 'PUBLISHED' ? 'POST_PUBLISHED' : 'POST_CREATED',
      entityType: 'Post',
      entityId: post.id,
      summary: `${auth.user.name} created "${post.title}" (${post.status})`,
      ipAddress: extractClientIp(request),
    });

    return NextResponse.json({ post }, { status: 201 });
  } catch (err) {
    console.error('Admin POST /posts error:', err);
    return NextResponse.json({ error: 'Failed to create article.' }, { status: 500 });
  }
}
