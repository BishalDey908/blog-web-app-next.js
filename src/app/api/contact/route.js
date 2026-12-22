import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { contactMessageSchema } from '@/lib/validations/public';
import { assertSameOrigin, checkRateLimit, extractClientIp, hashIp, stripAllHtml } from '@/lib/security';

export async function POST(request) {
  if (!assertSameOrigin(request)) {
    return NextResponse.json({ error: 'Invalid origin' }, { status: 403 });
  }

  const ipHash = hashIp(extractClientIp(request));
  const rate = checkRateLimit(`contact:${ipHash}`, { limit: 5, windowMs: 15 * 60_000 });
  if (!rate.allowed) {
    return NextResponse.json({ error: 'Too many messages. Please wait before trying again.' }, { status: 429 });
  }

  try {
    const body = await request.json();
    const parsed = contactMessageSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid form fields' },
        { status: 400 }
      );
    }

    await prisma.contactMessage.create({
      data: {
        name: stripAllHtml(parsed.data.name),
        email: stripAllHtml(parsed.data.email).toLowerCase(),
        subject: stripAllHtml(parsed.data.subject),
        message: stripAllHtml(parsed.data.message),
        ipHash,
      },
    });

    return NextResponse.json({ message: 'Message received. Our editorial desk will respond shortly.' }, { status: 201 });
  } catch (err) {
    console.error('Contact POST error:', err);
    return NextResponse.json({ error: 'Unable to send message right now.' }, { status: 500 });
  }
}
