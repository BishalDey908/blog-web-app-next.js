import crypto from 'node:crypto';
import { cookies } from 'next/headers';
import bcrypt from 'bcryptjs';
import prisma, { isDatabaseConfigured } from './prisma.js';

export const SESSION_COOKIE_NAME = 'zt_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

function getSessionSecret() {
  return process.env.SESSION_SECRET || 'dev-only-insecure-session-secret-change-in-prod';
}

export function hashSessionToken(rawToken) {
  return crypto
    .createHmac('sha256', getSessionSecret())
    .update(String(rawToken || ''))
    .digest('hex');
}

export async function verifyPassword(plainText, hash) {
  return bcrypt.compare(String(plainText || ''), String(hash || ''));
}

export async function hashPassword(plainText) {
  return bcrypt.hash(String(plainText), 12);
}

export async function createUserSession(userId, { ipAddress, userAgent } = {}) {
  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = hashSessionToken(rawToken);
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await prisma.session.create({
    data: {
      tokenHash,
      userId,
      ipAddress: ipAddress || null,
      userAgent: userAgent ? userAgent.slice(0, 300) : null,
      expiresAt,
    },
  });

  return { rawToken, expiresAt };
}

export async function setSessionCookie(rawToken, expiresAt, request = null) {
  const cookieStore = await cookies();
  const proto = request?.headers?.get('x-forwarded-proto');
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || '';
  const isHttps = proto === 'https' || siteUrl.startsWith('https://');
  cookieStore.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure: isHttps,
    path: '/',
    expires: expiresAt,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

/**
 * Resolves the authenticated staff user from the HTTP-only session cookie.
 * Returns null if unauthenticated, expired, inactive, or DB unconfigured.
 */
export async function getCurrentUser() {
  if (!isDatabaseConfigured()) return null;

  try {
    const cookieStore = await cookies();
    const rawToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawToken) return null;

    const tokenHash = hashSessionToken(rawToken);
    const session = await prisma.session.findUnique({
      where: { tokenHash },
      include: {
        user: {
          include: {
            authorProfile: true,
            role: {
              include: {
                permissions: {
                  include: { permission: true },
                },
              },
            },
          },
        },
      },
    });

    if (!session || session.expiresAt < new Date() || !session.user || !session.user.isActive) {
      if (session && session.expiresAt < new Date()) {
        await prisma.session.delete({ where: { id: session.id } }).catch(() => {});
      }
      return null;
    }

    const permissions = session.user.role.permissions.map((rp) => rp.permission.key);

    return {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: {
        id: session.user.role.id,
        slug: session.user.role.slug,
        name: session.user.role.name,
      },
      permissions,
      authorProfile: session.user.authorProfile,
    };
  } catch (err) {
    console.warn('getCurrentUser error:', err.message);
    return null;
  }
}

export function hasPermission(user, permissionKey) {
  if (!user) return false;
  if (user.role?.slug === 'admin') return true;
  if (!permissionKey) return true;
  return Array.isArray(user.permissions) && user.permissions.includes(permissionKey);
}

export async function requireApiAuth(permissionKey) {
  const user = await getCurrentUser();
  if (!user) {
    return { error: 'Authentication required', status: 401, user: null };
  }
  if (permissionKey && !hasPermission(user, permissionKey)) {
    return { error: 'Insufficient permissions', status: 403, user: null };
  }
  return { error: null, status: 200, user };
}

export async function logActivity({ userId, action, entityType, entityId, summary, metadataJson, ipAddress }) {
  try {
    await prisma.activityLog.create({
      data: {
        userId: userId || null,
        action,
        entityType,
        entityId: entityId || null,
        summary,
        metadataJson: metadataJson || undefined,
        ipAddress: ipAddress || null,
      },
    });
  } catch (err) {
    console.warn('ActivityLog write failed:', err.message);
  }
}
