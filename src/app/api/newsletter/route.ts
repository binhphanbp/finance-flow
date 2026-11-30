import { NextResponse } from 'next/server';
import { newsletterSchema } from '@/lib/schemas';

export async function POST(request: Request) {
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

    return NextResponse.json(
      {
        ok: true,
        email: parsed.data.email,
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
