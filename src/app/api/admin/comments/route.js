import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { logActivity, requireApiAuth } from '@/lib/auth';
import { assertSameOrigin, extractClientIp } from '@/lib/security';

export async function GET() {
  const auth = await requireApiAuth('comments:moderate');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const [comments, reports] = await Promise.all([
    prisma.comment.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: { post: { select: { title: true, slug: true } } },
    }),
    prisma.contentReport.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: { post: { select: { title: true, slug: true } } },
    }),
  ]);

  return NextResponse.json({ comments, reports });
}

export async function PATCH(request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('comments:moderate');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await request.json();
  if (body.reportId && ['OPEN', 'REVIEWED', 'DISMISSED'].includes(body.status)) {
    const report = await prisma.contentReport.update({
      where: { id: body.reportId },
      data: { status: body.status },
    });
    return NextResponse.json({ report });
  }

  if (body.commentId && ['PENDING', 'APPROVED', 'REJECTED', 'SPAM'].includes(body.status)) {
    const comment = await prisma.comment.update({
      where: { id: body.commentId },
      data: { status: body.status },
    });
    await logActivity({
      userId: auth.user.id,
      action: 'COMMENT_MODERATED',
      entityType: 'Comment',
      entityId: comment.id,
      summary: `Set comment status to ${body.status}`,
      ipAddress: extractClientIp(request),
    });
    return NextResponse.json({ comment });
  }

  return NextResponse.json({ error: 'Invalid moderation action' }, { status: 400 });
}

export async function DELETE(request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('comments:moderate');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Comment ID required' }, { status: 400 });

  await prisma.comment.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
