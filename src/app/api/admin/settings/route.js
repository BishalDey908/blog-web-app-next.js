import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { logActivity, requireApiAuth } from '@/lib/auth';
import { siteSettingsSchema } from '@/lib/validations/admin';
import { assertSameOrigin, extractClientIp } from '@/lib/security';

export async function GET() {
  const auth = await requireApiAuth('settings:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const settings = await prisma.siteSetting.findUnique({ where: { id: 'default' } });
  return NextResponse.json({ settings });
}

export async function PATCH(request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('settings:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await request.json();
  const parsed = siteSettingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid settings' }, { status: 400 });
  }

  const settings = await prisma.siteSetting.upsert({
    where: { id: 'default' },
    update: parsed.data,
    create: { id: 'default', ...parsed.data },
  });

  await logActivity({
    userId: auth.user.id,
    action: 'SETTINGS_UPDATED',
    entityType: 'SiteSetting',
    entityId: 'default',
    summary: 'Updated publication site settings',
    ipAddress: extractClientIp(request),
  });

  return NextResponse.json({ settings });
}
