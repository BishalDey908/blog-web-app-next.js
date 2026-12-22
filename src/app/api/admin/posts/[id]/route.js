import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { hasPermission, logActivity, requireApiAuth } from '@/lib/auth';
import { postUpsertSchema } from '@/lib/validations/admin';
import { assertSameOrigin, extractClientIp, sanitizeArticleHtml, stripAllHtml } from '@/lib/security';
import { estimateReadingTime, slugify } from '@/lib/utils';

export async function GET(_request, { params }) {
  const auth = await requireApiAuth('posts:edit');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await params;
  const post = await prisma.post.findUnique({
    where: { id },
    include: {
      seo: true,
      tags: { include: { tag: true } },
      featuredImage: true,
      author: true,
      category: true,
    },
  });

  if (!post) {
    return NextResponse.json({ error: 'Article not found' }, { status: 404 });
  }

  return NextResponse.json({ post });
}

export async function PATCH(request, { params }) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: 'Invalid request origin' }, { status: 403 });
  }

  const auth = await requireApiAuth('posts:edit');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await params;

  try {
    const existing = await prisma.post.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }

    const body = await request.json();
    const parsed = postUpsertSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Validation error' },
        { status: 400 }
      );
    }

    const data = parsed.data;
    if (
      (data.status === 'PUBLISHED' || data.status === 'SCHEDULED') &&
      !hasPermission(auth.user, 'posts:publish')
    ) {
      return NextResponse.json({ error: 'Insufficient permission to publish articles.' }, { status: 403 });
    }

    if (data.slug !== existing.slug) {
      const collision = await prisma.post.findUnique({ where: { slug: data.slug }, select: { id: true } });
      if (collision) {
        return NextResponse.json({ error: `Slug "${data.slug}" is already used by another post.` }, { status: 409 });
      }
    }

    const cleanHtml = sanitizeArticleHtml(data.contentHtml);
    const contentText = stripAllHtml(cleanHtml);
    const { words, minutes } = estimateReadingTime(contentText);

    const publishedAt =
      data.status === 'PUBLISHED' ? existing.publishedAt || new Date() : existing.publishedAt;
    const scheduledFor =
      data.status === 'SCHEDULED' && data.scheduledFor ? new Date(data.scheduledFor) : null;

    const updated = await prisma.post.update({
      where: { id },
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
        contentUpdatedAt: data.status === 'PUBLISHED' ? new Date() : existing.contentUpdatedAt,
        readingTimeMinutes: minutes,
        wordCount: words,
        isFeatured: data.isFeatured,
        isPinnedTrending: data.isPinnedTrending,
        allowComments: data.allowComments,
        authorId: data.authorId,
        categoryId: data.categoryId,
        featuredImageId: data.featuredImageId || null,
        seo: {
          upsert: {
            create: {
              seoTitle: data.seo?.seoTitle || null,
              metaDescription: data.seo?.metaDescription || null,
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
            update: {
              seoTitle: data.seo?.seoTitle || null,
              metaDescription: data.seo?.metaDescription || null,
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
      },
    });

    // Replace tag relations cleanly
    await prisma.postTag.deleteMany({ where: { postId: id } });
    for (const rawName of data.tagNames) {
      const tSlug = slugify(rawName);
      if (!tSlug) continue;
      const tag = await prisma.tag.upsert({
        where: { slug: tSlug },
        update: {},
        create: { slug: tSlug, name: rawName.trim() },
      });
      await prisma.postTag.create({ data: { postId: id, tagId: tag.id } });
    }

    await logActivity({
      userId: auth.user.id,
      action: 'POST_UPDATED',
      entityType: 'Post',
      entityId: id,
      summary: `${auth.user.name} updated "${updated.title}" (${updated.status})`,
      ipAddress: extractClientIp(request),
    });

    return NextResponse.json({ post: updated });
  } catch (err) {
    console.error('Admin PATCH /posts/[id] error:', err);
    return NextResponse.json({ error: 'Failed to update article.' }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: 'Invalid request origin' }, { status: 403 });
  }

  const auth = await requireApiAuth('posts:delete');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await params;

  try {
    const existing = await prisma.post.findUnique({ where: { id }, select: { id: true, title: true } });
    if (!existing) {
      return NextResponse.json({ error: 'Article not found' }, { status: 404 });
    }

    await prisma.post.delete({ where: { id } });

    await logActivity({
      userId: auth.user.id,
      action: 'POST_DELETED',
      entityType: 'Post',
      entityId: id,
      summary: `${auth.user.name} deleted "${existing.title}"`,
      ipAddress: extractClientIp(request),
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Admin DELETE /posts/[id] error:', err);
    return NextResponse.json({ error: 'Failed to delete article.' }, { status: 500 });
  }
}
