import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { logActivity, requireApiAuth } from '@/lib/auth';
import { authorProfileSchema } from '@/lib/validations/admin';
import { assertSameOrigin, extractClientIp } from '@/lib/security';

export async function GET() {
  const auth = await requireApiAuth('posts:create');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const authors = await prisma.authorProfile.findMany({
    orderBy: { displayName: 'asc' },
    include: {
      user: { select: { id: true, email: true } },
      _count: { select: { posts: true } },
    },
  });

  return NextResponse.json({ authors });
}

export async function POST(request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('users:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await request.json();
  const parsed = authorProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid author data' }, { status: 400 });
  }

  const author = await prisma.authorProfile.create({ data: parsed.data });
  await logActivity({
    userId: auth.user.id,
    action: 'AUTHOR_CREATED',
    entityType: 'AuthorProfile',
    entityId: author.id,
    summary: `Created author profile "${author.displayName}"`,
    ipAddress: extractClientIp(request),
  });

  return NextResponse.json({ author }, { status: 201 });
}

export async function PATCH(request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('posts:edit');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await request.json();
  const { id, ...rest } = body;
  if (!id) return NextResponse.json({ error: 'Author ID required' }, { status: 400 });

  const parsed = authorProfileSchema.safeParse(rest);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid fields' }, { status: 400 });
  }

  const author = await prisma.authorProfile.update({ where: { id }, data: parsed.data });
  return NextResponse.json({ author });
}
