import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { requireApiAuth } from '@/lib/auth';
import { assertSameOrigin } from '@/lib/security';
import { slugify } from '@/lib/utils';

const tagSchema = z.object({
  name: z.string().trim().min(1).max(60),
  description: z.string().trim().max(250).optional().nullable(),
});

export async function GET() {
  const auth = await requireApiAuth('posts:create');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const tags = await prisma.tag.findMany({
    orderBy: { name: 'asc' },
    include: { _count: { select: { posts: true } } },
  });

  return NextResponse.json({ tags });
}

export async function POST(request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('categories:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await request.json();
  const parsed = tagSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid tag name' }, { status: 400 });
  }

  const slug = slugify(parsed.data.name);
  if (!slug) return NextResponse.json({ error: 'Invalid tag slug' }, { status: 400 });

  const tag = await prisma.tag.upsert({
    where: { slug },
    update: { description: parsed.data.description || null },
    create: { slug, name: parsed.data.name, description: parsed.data.description || null },
  });

  return NextResponse.json({ tag }, { status: 201 });
}

export async function DELETE(request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('categories:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Tag ID required' }, { status: 400 });

  await prisma.tag.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
