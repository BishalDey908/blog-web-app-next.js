import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { loginSchema } from '@/lib/validations/admin';
import { createUserSession, logActivity, setSessionCookie, verifyPassword } from '@/lib/auth';
import { assertSameOrigin, checkRateLimit, extractClientIp, hashIp } from '@/lib/security';

export async function POST(request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: 'Invalid request origin' }, { status: 403 });
  }

  const ip = extractClientIp(request);
  const ipHash = hashIp(ip);
  const rate = checkRateLimit(`login:${ipHash}`, { limit: 10, windowMs: 15 * 60_000 });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: 'Too many login attempts. Please wait 15 minutes before retrying.' },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid credentials' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email },
      include: { role: true },
    });

    if (!user || !user.isActive) {
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const valid = await verifyPassword(parsed.data.password, user.passwordHash);
    if (!valid) {
      await logActivity({
        userId: user.id,
        action: 'LOGIN_FAILED',
        entityType: 'User',
        entityId: user.id,
        summary: `Failed login attempt for ${email}`,
        ipAddress: ip,
      });
      return NextResponse.json({ error: 'Invalid email or password.' }, { status: 401 });
    }

    const { rawToken, expiresAt } = await createUserSession(user.id, {
      ipAddress: ip,
      userAgent: request.headers.get('user-agent') || '',
    });

    await setSessionCookie(rawToken, expiresAt, request);

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    await logActivity({
      userId: user.id,
      action: 'LOGIN_SUCCESS',
      entityType: 'User',
      entityId: user.id,
      summary: `${user.name} (${user.role.slug}) signed in`,
      ipAddress: ip,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role.slug,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    return NextResponse.json({ error: 'Authentication service unavailable.' }, { status: 500 });
  }
}
