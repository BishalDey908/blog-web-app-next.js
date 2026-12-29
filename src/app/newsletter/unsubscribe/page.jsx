import Link from 'next/link';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import prisma, { isDatabaseConfigured } from '@/lib/prisma';

export const dynamic = 'force-dynamic';

export default async function NewsletterUnsubscribePage({ searchParams }) {
  const sp = await searchParams;
  const token = sp?.token;

  let done = false;
  let message = 'Invalid unsubscribe token.';

  if (token && isDatabaseConfigured()) {
    const subscriber = await prisma.newsletterSubscriber.findUnique({
      where: { unsubscribeToken: String(token) },
    });

    if (subscriber) {
      await prisma.newsletterSubscriber.update({
        where: { id: subscriber.id },
        data: {
          status: 'UNSUBSCRIBED',
          unsubscribedAt: new Date(),
        },
      });
      done = true;
      message = `${subscriber.email} has been unsubscribed from future dispatches.`;
    }
  }

  return (
    <main className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-6 py-16 text-center">
      {done ? (
        <CheckCircle2 className="h-12 w-12 text-status-success" />
      ) : (
        <AlertCircle className="h-12 w-12 text-status-warning" />
      )}
      <h1 className="mt-4 text-2xl font-bold tracking-tight text-ink">
        {done ? 'Unsubscribed' : 'Unsubscribe Error'}
      </h1>
      <p className="mt-2 text-sm text-ink-muted">{message}</p>
      <Link href="/" className="mt-6 text-xs font-medium text-accent hover:underline">
        Return to Publication
      </Link>
    </main>
  );
}
