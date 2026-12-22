import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { hashPassword, logActivity, requireApiAuth } from '@/lib/auth';
import { userCreateSchema } from '@/lib/validations/admin';
import { assertSameOrigin, extractClientIp } from '@/lib/security';
import { slugify } from '@/lib/utils';

export async function GET() {
  const auth = await requireApiAuth('users:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const [users, roles] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        name: true,
        isActive: true,
        lastLoginAt: true,
        createdAt: true,
        role: { select: { id: true, slug: true, name: true } },
      },
    }),
    prisma.role.findMany({ orderBy: { name: 'asc' } }),
  ]);

  return NextResponse.json({ users, roles });
}

export async function POST(request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('users:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const body = await request.json();
    const parsed = userCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid user data' }, { status: 400 });
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return NextResponse.json({ error: 'Email already registered' }, { status: 409 });

    const passwordHash = await hashPassword(parsed.data.password);
    const user = await prisma.user.create({
      data: {
        name: parsed.data.name,
        email,
        passwordHash,
        roleId: parsed.data.roleId,
        isActive: parsed.data.isActive,
        authorProfile: {
          create: {
            displayName: parsed.data.name,
            slug: `${slugify(parsed.data.name)}-${Math.random().toString(36).slice(2, 6)}`,
          },
        },
      },
      select: { id: true, name: true, email: true, isActive: true, role: true },
    });

    await logActivity({
      userId: auth.user.id,
      action: 'USER_CREATED',
      entityType: 'User',
      entityId: user.id,
      summary: `Created user ${user.email} (${user.role.slug})`,
      ipAddress: extractClientIp(request),
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (err) {
    console.error('User POST error:', err);
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
  }
}

export async function PATCH(request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('users:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await request.json();
  const { id, isActive, roleId } = body;
  if (!id) return NextResponse.json({ error: 'User ID required' }, { status: 400 });

  if (id === auth.user.id && isActive === false) {
    return NextResponse.json({ error: 'You cannot deactivate your own active admin account.' }, { status: 400 });
  }

  const updated = await prisma.user.update({
    where: { id },
    data: {
      ...(typeof isActive === 'boolean' ? { isActive } : {}),
      ...(roleId ? { roleId } : {}),
    },
  });

  if (isActive === false) {
    await prisma.session.deleteMany({ where: { userId: id } });
  }

  await logActivity({
    userId: auth.user.id,
    action: 'USER_UPDATED',
    entityType: 'User',
    entityId: id,
    summary: `Updated account status/role for ${updated.email}`,
    ipAddress: extractClientIp(request),
  });

  return NextResponse.json({ ok: true });
}
