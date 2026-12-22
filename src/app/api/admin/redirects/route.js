import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { logActivity, requireApiAuth } from '@/lib/auth';
import { assertSameOrigin, extractClientIp } from '@/lib/security';

const redirectSchema = z.object({
  sourcePath: z.string().trim().min(1).max(250).startsWith('/', 'Source path must begin with /'),
  targetPath: z.string().trim().min(1).max(500),
  statusCode: z.coerce.number().int().refine((v) => v === 301 || v === 302, 'Status must be 301 or 302'),
  isActive: z.boolean().default(true),
});

export async function GET() {
  const auth = await requireApiAuth('seo:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const redirects = await prisma.redirect.findMany({
    orderBy: { createdAt: 'desc' },
  });
  return NextResponse.json({ redirects });
}

export async function POST(request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('seo:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await request.json();
  const parsed = redirectSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid redirect' }, { status: 400 });
  }

  const { sourcePath, targetPath, statusCode, isActive } = parsed.data;
  if (sourcePath === targetPath) {
    return NextResponse.json({ error: 'Source and target paths cannot be identical.' }, { status: 400 });
  }

  const existing = await prisma.redirect.findUnique({ where: { sourcePath } });
  if (existing) {
    return NextResponse.json({ error: 'A redirect for this source path already exists.' }, { status: 409 });
  }

  const redirect = await prisma.redirect.create({
    data: { sourcePath, targetPath, statusCode, isActive, createdById: auth.user.id },
  });

  await logActivity({
    userId: auth.user.id,
    action: 'REDIRECT_CREATED',
    entityType: 'Redirect',
    entityId: redirect.id,
    summary: `Added ${statusCode} redirect ${sourcePath} -> ${targetPath}`,
    ipAddress: extractClientIp(request),
  });

  return NextResponse.json({ redirect }, { status: 201 });
}

export async function PATCH(request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('seo:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await request.json();
  if (!body.id) return NextResponse.json({ error: 'Redirect ID required' }, { status: 400 });

  const redirect = await prisma.redirect.update({
    where: { id: body.id },
    data: { isActive: Boolean(body.isActive) },
  });

  return NextResponse.json({ redirect });
}

export async function DELETE(request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('seo:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Redirect ID required' }, { status: 400 });

  await prisma.redirect.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
