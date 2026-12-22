import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { logActivity, requireApiAuth } from '@/lib/auth';
import { categorySchema } from '@/lib/validations/admin';
import { assertSameOrigin, extractClientIp } from '@/lib/security';

export async function GET() {
  const auth = await requireApiAuth('posts:create');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: { _count: { select: { posts: true } } },
  });

  return NextResponse.json({ categories });
}

export async function POST(request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('categories:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const body = await request.json();
    const parsed = categorySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid category data' }, { status: 400 });
    }

    const exists = await prisma.category.findUnique({ where: { slug: parsed.data.slug } });
    if (exists) {
      return NextResponse.json({ error: 'Category slug already exists.' }, { status: 409 });
    }

    const category = await prisma.category.create({ data: parsed.data });
    await logActivity({
      userId: auth.user.id,
      action: 'CATEGORY_CREATED',
      entityType: 'Category',
      entityId: category.id,
      summary: `Created category "${category.name}"`,
      ipAddress: extractClientIp(request),
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (err) {
    console.error('Category POST error:', err);
    return NextResponse.json({ error: 'Failed to create category' }, { status: 500 });
  }
}

export async function PATCH(request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('categories:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const body = await request.json();
    const { id, ...rest } = body;
    if (!id) return NextResponse.json({ error: 'Category ID required' }, { status: 400 });

    const parsed = categorySchema.safeParse(rest);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid fields' }, { status: 400 });
    }

    const category = await prisma.category.update({ where: { id }, data: parsed.data });
    await logActivity({
      userId: auth.user.id,
      action: 'CATEGORY_UPDATED',
      entityType: 'Category',
      entityId: category.id,
      summary: `Updated category "${category.name}"`,
      ipAddress: extractClientIp(request),
    });

    return NextResponse.json({ category });
  } catch (err) {
    console.error('Category PATCH error:', err);
    return NextResponse.json({ error: 'Failed to update category' }, { status: 500 });
  }
}

export async function DELETE(request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('categories:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { searchParams } = new URL(request.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'Category ID required' }, { status: 400 });

  const postCount = await prisma.post.count({ where: { categoryId: id } });
  if (postCount > 0) {
    return NextResponse.json(
      { error: `Cannot delete category with ${postCount} assigned articles. Reassign articles first.` },
      { status: 409 }
    );
  }

  await prisma.category.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
