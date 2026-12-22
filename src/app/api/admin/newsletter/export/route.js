import prisma from '@/lib/prisma';
import { requireApiAuth } from '@/lib/auth';
import { NextResponse } from 'next/server';

export async function GET() {
  const auth = await requireApiAuth('newsletter:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const subscribers = await prisma.newsletterSubscriber.findMany({
    orderBy: { createdAt: 'desc' },
  });

  const header = 'email,status,sourcePath,consentAt,verifiedAt\n';
  const rows = subscribers
    .map((s) =>
      [
        `"${s.email.replace(/"/g, '""')}"`,
        s.status,
        `"${(s.sourcePath || '/').replace(/"/g, '""')}"`,
        s.consentAt.toISOString(),
        s.verifiedAt ? s.verifiedAt.toISOString() : '',
      ].join(',')
    )
    .join('\n');

  return new Response(header + rows, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="newsletter-subscribers.csv"',
    },
  });
}
