import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { commentCreateSchema } from '@/lib/validations/public';
import { assertSameOrigin, checkRateLimit, extractClientIp, hashIp, stripAllHtml } from '@/lib/security';

export async function POST(request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: 'Invalid request origin' }, { status: 403 });
  }

  const ip = extractClientIp(request);
  const ipHash = hashIp(ip);
  const rate = checkRateLimit(`comment:${ipHash}`, { limit: 8, windowMs: 10 * 60_000 });
  if (!rate.allowed) {
    return NextResponse.json({ error: 'Too many comments submitted. Please try again later.' }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = commentCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid comment data' },
        { status: 400 }
      );
    }

    const { postId, parentId, authorName, authorEmail, content } = parsed.data;
    const post = await prisma.post.findUnique({
      where: { id: postId },
      select: { id: true, status: true, allowComments: true },
    });

    if (!post || post.status !== 'PUBLISHED' || !post.allowComments) {
      return NextResponse.json({ error: 'Comments are closed for this article.' }, { status: 404 });
    }

    if (parentId) {
      const parent = await prisma.comment.findFirst({
        where: { id: parentId, postId },
        select: { id: true },
      });
      if (!parent) {
        return NextResponse.json({ error: 'Parent comment not found.' }, { status: 400 });
      }
    }

    const settings = await prisma.siteSetting.findUnique({
      where: { id: 'default' },
      select: { commentsRequireApproval: true },
    });

    const requireApproval = settings ? settings.commentsRequireApproval : true;
    const comment = await prisma.comment.create({
      data: {
        postId,
        parentId: parentId || null,
        authorName: stripAllHtml(authorName),
        authorEmail: authorEmail ? stripAllHtml(authorEmail) : null,
        content: stripAllHtml(content),
        status: requireApproval ? 'PENDING' : 'APPROVED',
        ipHash,
      },
      select: {
        id: true,
        authorName: true,
        content: true,
        status: true,
        createdAt: true,
        parentId: true,
      },
    });

    return NextResponse.json(
      {
        comment,
        message: requireApproval
          ? 'Comment submitted and awaiting editorial moderation.'
          : 'Comment published.',
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Comment POST error:', err);
    return NextResponse.json({ error: 'Unable to submit comment.' }, { status: 500 });
  }
}
