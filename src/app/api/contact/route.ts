import { NextResponse } from 'next/server';
import { contactSchema } from '@/lib/schemas';

export async function POST(request: Request) {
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

    return NextResponse.json(
      {
        ok: true,
        message: 'Thank you for reaching out! Our team will respond within 24 hours.',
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
