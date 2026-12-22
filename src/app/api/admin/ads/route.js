import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { logActivity, requireApiAuth } from '@/lib/auth';
import { assertSameOrigin, extractClientIp, sanitizeArticleHtml } from '@/lib/security';

const adPlacementSchema = z.object({
  slotKey: z.string().trim().min(2).max(60).regex(/^[a-z0-9_]+$/),
  name: z.string().trim().min(2).max(100),
  placementType: z.enum(['HEADER_BANNER', 'SIDEBAR', 'IN_ARTICLE', 'FOOTER_BANNER', 'CUSTOM']),
  adProvider: z.enum(['ADSENSE', 'CUSTOM_HTML']),
  adClientId: z.string().trim().max(80).optional().nullable(),
  adSlotId: z.string().trim().max(80).optional().nullable(),
  customSnippet: z.string().max(4000).optional().nullable(),
  minHeightPx: z.coerce.number().int().min(50).max(600).default(90),
  isActive: z.boolean().default(false),
  notes: z.string().max(300).optional().nullable(),
});

export async function GET() {
  const auth = await requireApiAuth('ads:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const placements = await prisma.adPlacement.findMany({
    orderBy: { slotKey: 'asc' },
  });
  return NextResponse.json({ placements });
}

export async function POST(request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('ads:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await request.json();
  const parsed = adPlacementSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid ad placement' }, { status: 400 });
  }

  const data = parsed.data;
  const sanitizedSnippet = data.customSnippet ? sanitizeArticleHtml(data.customSnippet) : null;

  const placement = await prisma.adPlacement.upsert({
    where: { slotKey: data.slotKey },
    update: { ...data, customSnippet: sanitizedSnippet },
    create: { ...data, customSnippet: sanitizedSnippet },
  });

  await logActivity({
    userId: auth.user.id,
    action: 'AD_PLACEMENT_SAVED',
    entityType: 'AdPlacement',
    entityId: placement.id,
    summary: `Saved ad placement "${placement.name}" (${placement.isActive ? 'ACTIVE' : 'INACTIVE'})`,
    ipAddress: extractClientIp(request),
  });

  return NextResponse.json({ placement });
}

export async function PATCH(request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('ads:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await request.json();
  if (!body.id) return NextResponse.json({ error: 'Placement ID required' }, { status: 400 });

  const placement = await prisma.adPlacement.update({
    where: { id: body.id },
    data: {
      ...(typeof body.isActive === 'boolean' ? { isActive: body.isActive } : {}),
      ...(body.adClientId !== undefined ? { adClientId: body.adClientId || null } : {}),
      ...(body.adSlotId !== undefined ? { adSlotId: body.adSlotId || null } : {}),
      ...(body.customSnippet !== undefined
        ? { customSnippet: body.customSnippet ? sanitizeArticleHtml(body.customSnippet) : null }
        : {}),
      ...(body.minHeightPx !== undefined ? { minHeightPx: Number(body.minHeightPx) || 90 } : {}),
    },
  });

  return NextResponse.json({ placement });
}
