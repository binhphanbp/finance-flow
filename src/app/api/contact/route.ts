import { NextResponse } from 'next/server';
import { contactSchema } from '@/lib/schemas';
import { checkRateLimit } from '@/lib/rate-limit';
import { dispatchNotification } from '@/lib/notifications';

export async function POST(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for');
  const clientIp = forwarded?.split(',')[0]?.trim() || 'local';
  const rate = checkRateLimit(`contact:${clientIp}`, 5, 60_000);

  if (!rate.allowed) {
    return NextResponse.json(
      {
        error: `Too many requests. Please wait ${rate.retryAfterSeconds} seconds before trying again.`,
      },
      {
        status: 429,
        headers: { 'Retry-After': String(rate.retryAfterSeconds) },
      }
    );
  }

  try {
    const body: unknown = await request.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        {
          error: firstIssue?.message ?? 'Invalid form submission.',
          fieldErrors: parsed.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const delivery = await dispatchNotification({
      channel: 'contact',
      subject: parsed.data.subject,
      fields: {
        Name: parsed.data.fullname,
        Email: parsed.data.email,
        Company: parsed.data.company ?? '',
        Subject: parsed.data.subject,
        Message: parsed.data.message,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        message: 'Thank you for reaching out! Our team will respond within 24 hours.',
        delivery: delivery.provider,
        receivedAt: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Unable to parse request body.' },
      { status: 400 }
    );
  }
}
