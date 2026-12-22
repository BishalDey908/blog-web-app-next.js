import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/prisma';
import { logActivity, requireApiAuth } from '@/lib/auth';
import { isSmtpConfigured, sendMail } from '@/lib/mailer';
import { assertSameOrigin, extractClientIp, sanitizeArticleHtml, stripAllHtml } from '@/lib/security';
import { getSiteUrl } from '@/lib/utils';

const campaignSchema = z.object({
  subject: z.string().trim().min(3).max(180),
  previewText: z.string().trim().max(250).optional().nullable(),
  contentHtml: z.string().min(10),
  sendNow: z.boolean().default(false),
});

export async function GET(request) {
  const auth = await requireApiAuth('newsletter:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const { searchParams } = new URL(request.url);
  const status = searchParams.get('status') || '';
  const q = (searchParams.get('q') || '').trim();

  const where = {};
  if (status && ['PENDING', 'ACTIVE', 'UNSUBSCRIBED', 'BOUNCED'].includes(status)) {
    where.status = status;
  }
  if (q) {
    where.email = { contains: q, mode: 'insensitive' };
  }

  const [subscribers, campaigns, latestPosts] = await Promise.all([
    prisma.newsletterSubscriber.findMany({ where, orderBy: { createdAt: 'desc' }, take: 200 }),
    prisma.newsletterCampaign.findMany({ orderBy: { createdAt: 'desc' }, take: 25 }),
    prisma.post.findMany({
      where: { status: 'PUBLISHED' },
      orderBy: { publishedAt: 'desc' },
      take: 5,
      select: { id: true, title: true, slug: true, excerpt: true },
    }),
  ]);

  return NextResponse.json({
    subscribers,
    campaigns,
    latestPosts,
    smtpConfigured: isSmtpConfigured(),
  });
}

export async function POST(request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('newsletter:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await request.json();
  const parsed = campaignSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid campaign' }, { status: 400 });
  }

  const cleanHtml = sanitizeArticleHtml(parsed.data.contentHtml);
  const contentText = stripAllHtml(cleanHtml);

  const campaign = await prisma.newsletterCampaign.create({
    data: {
      subject: parsed.data.subject,
      previewText: parsed.data.previewText || null,
      contentHtml: cleanHtml,
      contentText,
      status: 'DRAFT',
    },
  });

  if (!parsed.data.sendNow) {
    return NextResponse.json({ campaign }, { status: 201 });
  }

  if (!isSmtpConfigured()) {
    return NextResponse.json(
      {
        campaign,
        error: 'Campaign saved as draft. Configure SMTP_HOST, SMTP_USER, and SMTP_PASS in .env to send emails.',
      },
      { status: 400 }
    );
  }

  const activeSubscribers = await prisma.newsletterSubscriber.findMany({
    where: { status: 'ACTIVE' },
  });

  await prisma.newsletterCampaign.update({
    where: { id: campaign.id },
    data: { status: 'SENDING', recipientCount: activeSubscribers.length },
  });

  const siteUrl = getSiteUrl();
  let sentCount = 0;
  let failedCount = 0;

  for (const sub of activeSubscribers) {
    const unsubLink = `${siteUrl}/newsletter/unsubscribe?token=${sub.unsubscribeToken}`;
    const fullHtml = `${cleanHtml}<hr style="margin-top:24px;border:none;border-top:1px solid #e2e8f0;"/><p style="font-size:12px;color:#64748b;">You received this because you opted in to our security dispatch. <a href="${unsubLink}">Unsubscribe</a></p>`;

    try {
      const result = await sendMail({
        to: sub.email,
        subject: campaign.subject,
        html: fullHtml,
        text: `${contentText}\n\nUnsubscribe: ${unsubLink}`,
      });
      await prisma.campaignDelivery.create({
        data: {
          campaignId: campaign.id,
          subscriberId: sub.id,
          status: 'SENT',
          messageId: result.messageId || null,
        },
      });
      sentCount += 1;
    } catch (err) {
      await prisma.campaignDelivery.create({
        data: {
          campaignId: campaign.id,
          subscriberId: sub.id,
          status: 'FAILED',
          error: err.message?.slice(0, 200) || 'SMTP error',
        },
      });
      failedCount += 1;
    }
  }

  const finished = await prisma.newsletterCampaign.update({
    where: { id: campaign.id },
    data: {
      status: failedCount === activeSubscribers.length && activeSubscribers.length > 0 ? 'FAILED' : 'SENT',
      sentCount,
      failedCount,
      sentAt: new Date(),
    },
  });

  await logActivity({
    userId: auth.user.id,
    action: 'NEWSLETTER_CAMPAIGN_SENT',
    entityType: 'NewsletterCampaign',
    entityId: campaign.id,
    summary: `Sent campaign "${campaign.subject}" to ${sentCount}/${activeSubscribers.length} subscribers`,
    ipAddress: extractClientIp(request),
  });

  return NextResponse.json({ campaign: finished }, { status: 201 });
}

export async function PATCH(request) {
  if (!assertSameOrigin(request)) return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  const auth = await requireApiAuth('newsletter:manage');
  if (auth.error) return NextResponse.json({ error: auth.error }, { status: auth.status });

  const body = await request.json();
  if (!body.id || !['PENDING', 'ACTIVE', 'UNSUBSCRIBED', 'BOUNCED'].includes(body.status)) {
    return NextResponse.json({ error: 'Invalid subscriber status update' }, { status: 400 });
  }

  const subscriber = await prisma.newsletterSubscriber.update({
    where: { id: body.id },
    data: {
      status: body.status,
      ...(body.status === 'ACTIVE' ? { verifiedAt: new Date(), unsubscribedAt: null } : {}),
      ...(body.status === 'UNSUBSCRIBED' ? { unsubscribedAt: new Date() } : {}),
    },
  });

  return NextResponse.json({ subscriber });
}
