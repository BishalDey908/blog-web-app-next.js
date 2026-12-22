import crypto from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { sendMail, isSmtpConfigured } from '@/lib/mailer';
import { assertSameOrigin, checkRateLimit, extractClientIp, hashIp } from '@/lib/security';
import { getSiteUrl } from '@/lib/utils';

const subscribeSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').max(160),
  name: z.string().trim().max(100).optional(),
  sourcePath: z.string().trim().max(200).optional(),
});

export async function POST(request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: 'Invalid request origin' }, { status: 403 });
  }

  const ipHash = hashIp(extractClientIp(request));
  const rate = checkRateLimit(`newsletter:${ipHash}`, { limit: 6, windowMs: 10 * 60_000 });
  if (!rate.allowed) {
    return NextResponse.json({ error: 'Too many subscription attempts.' }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = subscribeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid email address.' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const existing = await prisma.newsletterSubscriber.findUnique({
      where: { email },
      select: { id: true, status: true },
    });

    if (existing && existing.status === 'ACTIVE') {
      return NextResponse.json(
        { message: 'This email is already subscribed to the dispatch.' },
        { status: 200 }
      );
    }

    const rawVerifyToken = crypto.randomBytes(24).toString('hex');
    const verifyTokenHash = crypto.createHash('sha256').update(rawVerifyToken).digest('hex');
    const unsubscribeToken = crypto.randomBytes(24).toString('hex');

    if (existing) {
      await prisma.newsletterSubscriber.update({
        where: { id: existing.id },
        data: {
          status: 'PENDING',
          verifyTokenHash,
          unsubscribedAt: null,
          sourcePath: parsed.data.sourcePath || '/',
          consentAt: new Date(),
        },
      });
    } else {
      await prisma.newsletterSubscriber.create({
        data: {
          email,
          name: parsed.data.name || null,
          status: 'PENDING',
          verifyTokenHash,
          unsubscribeToken,
          sourcePath: parsed.data.sourcePath || '/',
        },
      });
    }

    const siteUrl = getSiteUrl();
    const confirmUrl = `${siteUrl}/newsletter/confirm?token=${rawVerifyToken}`;

    const mailResult = await sendMail({
      to: email,
      subject: 'Confirm your Security Dispatch subscription',
      html: `<p>Confirm your subscription to our cybersecurity research dispatch:</p><p><a href="${confirmUrl}">Confirm Subscription</a></p><p>If you did not request this, simply ignore this email.</p>`,
      text: `Confirm your subscription: ${confirmUrl}`,
    });

    return NextResponse.json(
      {
        message: mailResult.sent
          ? 'Confirmation email sent. Please check your inbox to activate your subscription.'
          : 'Subscription recorded as pending confirmation (SMTP server is not configured in environment).',
        smtpConfigured: isSmtpConfigured(),
      },
      { status: 201 }
    );
  } catch (err) {
    console.error('Newsletter subscribe error:', err);
    return NextResponse.json({ error: 'Unable to subscribe right now.' }, { status: 500 });
  }
}
