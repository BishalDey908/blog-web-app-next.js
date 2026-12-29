import { NextResponse } from 'next/server';
import prisma, { isDatabaseConfigured } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export async function GET(request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json({ redirect: null });
  }

  const { searchParams } = new URL(request.url);
  const path = searchParams.get('path');
  if (!path) return NextResponse.json({ redirect: null });

  try {
    const rule = await prisma.redirect.findUnique({
      where: { sourcePath: path },
      select: { id: true, targetPath: true, statusCode: true, isActive: true },
    });

    if (!rule || !rule.isActive) {
      return NextResponse.json({ redirect: null });
    }

    await prisma.redirect
      .update({ where: { id: rule.id }, data: { hitCount: { increment: 1 } } })
      .catch(() => {});

    return NextResponse.json({
      redirect: { targetPath: rule.targetPath, statusCode: rule.statusCode },
    });
  } catch {
    return NextResponse.json({ redirect: null });
  }
}
