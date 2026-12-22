import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { logActivity, requireApiAuth } from '@/lib/auth';
import { assertSameOrigin, extractClientIp } from '@/lib/security';

export async function POST(request, { params }) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: 'Invalid request origin' }, { status: 403 });
  }

  const auth = await requireApiAuth('posts:create');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await params;

  try {
    const original = await prisma.post.findUnique({
      where: { id },
      include: { tags: true, seo: true },
    });

    if (!original) {
      return NextResponse.json({ error: 'Original post not found' }, { status: 404 });
    }

    const suffix = Math.random().toString(36).slice(2, 6);
    const duplicate = await prisma.post.create({
      data: {
        title: `${original.title} (Copy)`,
        slug: `${original.slug}-copy-${suffix}`,
        subtitle: original.subtitle,
        excerpt: original.excerpt,
        contentJson: original.contentJson || undefined,
        contentHtml: original.contentHtml,
        contentText: original.contentText,
        status: 'DRAFT',
        difficulty: original.difficulty,
        readingTimeMinutes: original.readingTimeMinutes,
        wordCount: original.wordCount,
        isFeatured: false,
        allowComments: original.allowComments,
        authorId: original.authorId,
        categoryId: original.categoryId,
        featuredImageId: original.featuredImageId,
        seo: original.seo
          ? {
              create: {
                seoTitle: original.seo.seoTitle,
                metaDescription: original.seo.metaDescription,
                focusKeyword: original.seo.focusKeyword,
                secondaryKeywords: original.seo.secondaryKeywords,
                schemaType: original.seo.schemaType,
              },
            }
          : undefined,
      },
    });

    for (const pt of original.tags) {
      await prisma.postTag.create({
        data: { postId: duplicate.id, tagId: pt.tagId },
      });
    }

    await logActivity({
      userId: auth.user.id,
      action: 'POST_DUPLICATED',
      entityType: 'Post',
      entityId: duplicate.id,
      summary: `${auth.user.name} duplicated "${original.title}"`,
      ipAddress: extractClientIp(request),
    });

    return NextResponse.json({ post: duplicate }, { status: 201 });
  } catch (err) {
    console.error('Duplicate post error:', err);
    return NextResponse.json({ error: 'Unable to duplicate article.' }, { status: 500 });
  }
}
