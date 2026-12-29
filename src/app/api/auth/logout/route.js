import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import prisma, { isDatabaseConfigured } from '@/lib/prisma';
import {
  clearSessionCookie,
  getCurrentUser,
  hashSessionToken,
  logActivity,
  SESSION_COOKIE_NAME,
} from '@/lib/auth';
import { assertSameOrigin, extractClientIp } from '@/lib/security';

export async function POST(request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: 'Invalid request origin' }, { status: 403 });
  }

  try {
    const user = await getCurrentUser();
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;

    if (rawToken && isDatabaseConfigured()) {
      const tokenHash = hashSessionToken(rawToken);
      await prisma.session.deleteMany({ where: { tokenHash } });
    }

    await clearSessionCookie();

    if (user) {
      await logActivity({
        userId: user.id,
        action: 'LOGOUT',
        entityType: 'User',
        entityId: user.id,
        summary: `${user.name} signed out`,
        ipAddress: extractClientIp(request),
      });
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('Logout error:', err);
    await clearSessionCookie();
    return NextResponse.json({ ok: true });
  }
}
