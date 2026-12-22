import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { logActivity, requireApiAuth } from '@/lib/auth';
import { deleteStoredAsset } from '@/lib/media';
import { assertSameOrigin, extractClientIp, stripAllHtml } from '@/lib/security';

export async function PATCH(request, { params }) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('media:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await params;
  const body = await request.json();

  const asset = await prisma.mediaAsset.update({
    where: { id },
    data: {
      altText: stripAllHtml(body.altText || ''),
      caption: body.caption ? stripAllHtml(body.caption) : null,
    },
  });

  return NextResponse.json({ asset });
}

export async function DELETE(request, { params }) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('media:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { id } = await params;
  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) return NextResponse.json({ error: 'Asset not found' }, { status: 404 });

  await deleteStoredAsset(asset);
  await prisma.mediaAsset.delete({ where: { id } });

  await logActivity({
    userId: auth.user.id,
    action: 'MEDIA_DELETED',
    entityType: 'MediaAsset',
    entityId: id,
    summary: `Deleted media asset ${asset.fileName}`,
    ipAddress: extractClientIp(request),
  });

  return NextResponse.json({ ok: true });
}
