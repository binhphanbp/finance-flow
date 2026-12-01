import { NextResponse } from 'next/server';
import { newsletterSchema } from '@/lib/schemas';
import { checkRateLimit } from '@/lib/rate-limit';
import { dispatchNotification } from '@/lib/notifications';

export async function POST(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for');
  const clientIp = forwarded?.split(',')[0]?.trim() || 'local';
  const rate = checkRateLimit(`newsletter:${clientIp}`, 5, 60_000);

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
    const parsed = newsletterSchema.safeParse(body);

    if (!parsed.success) {
      const firstIssue = parsed.error.issues[0];
      return NextResponse.json(
        { error: firstIssue?.message ?? 'Invalid email address.' },
        { status: 400 }
      );
    }

    const delivery = await dispatchNotification({
      channel: 'newsletter',
      subject: 'New Weekly Newsletter Subscriber',
      fields: {
        Email: parsed.data.email,
      },
    });

    return NextResponse.json(
      {
        ok: true,
        email: parsed.data.email,
        delivery: delivery.provider,
        message: 'Subscribed to the FinanceFlow weekly crypto newsletter.',
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { error: 'Unable to process subscription request.' },
      { status: 400 }
    );
  }
}
