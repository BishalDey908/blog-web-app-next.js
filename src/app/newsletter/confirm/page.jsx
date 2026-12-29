import crypto from 'node:crypto';
import Link from 'next/link';
import { CheckCircle2, XCircle } from 'lucide-react';
import prisma, { isDatabaseConfigured } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function NewsletterConfirmPage({ searchParams }) {
  const sp = await searchParams;
  const rawToken = sp?.token;

  let confirmed = false;
  let message = 'Invalid or expired confirmation link.';

  if (rawToken && isDatabaseConfigured()) {
    const verifyTokenHash = crypto.createHash('sha256').update(String(rawToken)).digest('hex');
    const subscriber = await prisma.newsletterSubscriber.findUnique({
      where: { verifyTokenHash },
    });

    if (subscriber) {
      await prisma.newsletterSubscriber.update({
        where: { id: subscriber.id },
        data: {
          status: 'ACTIVE',
          verifiedAt: new Date(),
          verifyTokenHash: null,
        },
      });
      confirmed = true;
      message = `Your email (${subscriber.email}) is now confirmed for the weekly security dispatch.`;
    }
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-6 py-16 text-center">
      {confirmed ? (
        <CheckCircle2 className="h-12 w-12 text-status-success" />
      ) : (
        <XCircle className="h-12 w-12 text-status-danger" />
      )}
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink">
        {confirmed ? 'Subscription Confirmed' : 'Verification Failed'}
      </h1>
      <p className="mt-2 text-sm text-ink-muted">{message}</p>
      <Link
        href="/"
        className="mt-6 rounded-md bg-accent px-4 py-2 text-xs font-medium text-white dark:text-slate-950"
      >
        Return to Publication
      </Link>
    </main>
  );
}
