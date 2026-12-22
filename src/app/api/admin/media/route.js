import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { logActivity, requireApiAuth } from '@/lib/auth';
import { optimizeAndStoreImage, validateImageBuffer } from '@/lib/media';
import { assertSameOrigin, extractClientIp, stripAllHtml } from '@/lib/security';

export async function GET() {
  const auth = await requireApiAuth('media:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const assets = await prisma.mediaAsset.findMany({
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: { uploadedBy: { select: { name: true } } },
  });

  return NextResponse.json({ assets });
}

export async function POST(request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('media:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  try {
    const formData = await request.formData();
    const file = formData.get('file');
    const altText = stripAllHtml(formData.get('altText') || '');
    const caption = stripAllHtml(formData.get('caption') || '');

    if (!file || typeof file === 'string') {
      return NextResponse.json({ error: 'No image file provided.' }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    validateImageBuffer(buffer, file.type);

    const processed = await optimizeAndStoreImage({
      buffer,
      originalName: file.name,
    });

    const asset = await prisma.mediaAsset.create({
      data: {
        ...processed,
        altText,
        caption: caption || null,
        uploadedById: auth.user.id,
      },
    });

    await logActivity({
      userId: auth.user.id,
      action: 'MEDIA_UPLOADED',
      entityType: 'MediaAsset',
      entityId: asset.id,
      summary: `Uploaded & optimized ${asset.fileName} (${asset.width}x${asset.height}, ${asset.storageProvider})`,
      ipAddress: extractClientIp(request),
    });

    return NextResponse.json({ asset }, { status: 201 });
  } catch (err) {
    console.error('Media upload error:', err);
    return NextResponse.json({ error: err.message || 'Image upload failed' }, { status: 400 });
  }
}
