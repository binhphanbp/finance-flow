import { describe, expect, it } from 'vitest';
import { contactSchema, newsletterSchema } from '@/lib/schemas';

describe('Validation schemas', () => {
  it('validates newsletter emails and rejects invalid formats', () => {
    expect(newsletterSchema.safeParse({ email: 'dev@financeflow.io' }).success).toBe(true);
    expect(newsletterSchema.safeParse({ email: 'not-an-email' }).success).toBe(false);
    expect(newsletterSchema.safeParse({ email: '   ' }).success).toBe(false);
  });

  it('allows optional company in contactSchema and enforces required fields', () => {
    const validWithoutCompany = contactSchema.safeParse({
      fullname: 'Binh Phan',
      email: 'binh@example.com',
      company: '',
      subject: 'Pro Plan Inquiry',
      message: 'I would like to explore FinanceFlow Pro for our team.',
    });
    expect(validWithoutCompany.success).toBe(true);

    const invalidShortMessage = contactSchema.safeParse({
      fullname: 'Binh Phan',
      email: 'binh@example.com',
      subject: 'Hello',
      message: 'Short',
    });
    expect(invalidShortMessage.success).toBe(false);
  });
});
