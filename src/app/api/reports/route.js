import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { contentReportSchema } from '@/lib/validations/public';
import { assertSameOrigin, checkRateLimit, extractClientIp, hashIp, stripAllHtml } from '@/lib/security';

export async function POST(request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  }

  const ipHash = hashIp(extractClientIp(request));
  const rate = checkRateLimit(`report:${ipHash}`, { limit: 6, windowMs: 15 * 60_000 });
  if (!rate.allowed) {
    return NextResponse.json({ error: 'Too many reports submitted.' }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = contentReportSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid report submission' }, { status: 400 });
    }

    const { postId, commentId, reason, details, reporterEmail } = parsed.data;
    if (!postId && !commentId) {
      return NextResponse.json({ error: 'Target article or comment required.' }, { status: 400 });
    }

    await prisma.contentReport.create({
      data: {
        postId: postId || null,
        commentId: commentId || null,
        reason,
        details: details ? stripAllHtml(details) : null,
        reporterEmail: reporterEmail ? stripAllHtml(reporterEmail) : null,
      },
    });

    return NextResponse.json({ message: 'Report logged for editorial review.' }, { status: 201 });
  } catch (err) {
    console.error('Report POST error:', err);
    return NextResponse.json({ error: 'Unable to submit report.' }, { status: 500 });
  }
}
