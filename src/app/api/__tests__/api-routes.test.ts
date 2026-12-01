import { beforeEach, describe, expect, it } from 'vitest';
import { POST as postContact } from '@/app/api/contact/route';
import { POST as postNewsletter } from '@/app/api/newsletter/route';
import { GET as getHealth } from '@/app/api/health/route';
import { GET as getMarket } from '@/app/api/market/route';
import { GET as getTokenChart } from '@/app/api/market/[id]/chart/route';
import { resetRateLimits } from '@/lib/rate-limit';

describe('API Route Handlers', () => {
  beforeEach(() => {
    resetRateLimits();
  });

  it('POST /api/contact validates fields, accepts valid payload, and enforces rate limit', async () => {
    // Invalid payload -> 400
    const badReq = new Request('http://localhost/api/contact', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-forwarded-for': '10.0.0.1',
      },
      body: JSON.stringify({ fullname: 'A', email: 'bad', subject: 'Hi', message: 'short' }),
    });
    const badRes = await postContact(badReq);
    expect(badRes.status).toBe(400);

    // Valid payload -> 200
    const makeGoodReq = () =>
      new Request('http://localhost/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-forwarded-for': '10.0.0.2',
        },
        body: JSON.stringify({
          fullname: 'Binh Phan',
          email: 'binh@financeflow.io',
          company: '',
          subject: 'Enterprise Inquiry',
          message: 'We would like to discuss institutional custody options.',
        }),
      });

    for (let i = 0; i < 5; i++) {
      const okRes = await postContact(makeGoodReq());
      expect(okRes.status).toBe(200);
    }

    // 6th request in same window -> 429
    const limitedRes = await postContact(makeGoodReq());
    expect(limitedRes.status).toBe(429);
    expect(limitedRes.headers.get('Retry-After')).toBeTruthy();
  });

  it('POST /api/newsletter validates email and returns 200 on valid email', async () => {
    const badRes = await postNewsletter(
      new Request('http://localhost/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '10.0.0.3' },
        body: JSON.stringify({ email: 'invalid-email' }),
      })
    );
    expect(badRes.status).toBe(400);

    const okRes = await postNewsletter(
      new Request('http://localhost/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '10.0.0.4' },
        body: JSON.stringify({ email: 'recruiter@company.com' }),
      })
    );
    expect(okRes.status).toBe(200);
    const json = (await okRes.json()) as { ok: boolean; email: string };
    expect(json.ok).toBe(true);
    expect(json.email).toBe('recruiter@company.com');
  });

  it('GET /api/market/[id]/chart returns 404 for unknown token and valid series for known token', async () => {
    const notFoundRes = await getTokenChart(
      new Request('http://localhost/api/market/does-not-exist/chart?days=7'),
      { params: Promise.resolve({ id: 'does-not-exist' }) }
    );
    expect(notFoundRes.status).toBe(404);

    const btcRes = await getTokenChart(
      new Request('http://localhost/api/market/bitcoin/chart?days=30'),
      { params: Promise.resolve({ id: 'bitcoin' }) }
    );
    expect(btcRes.status).toBe(200);
    const data = (await btcRes.json()) as { points: { price: number }[] };
    expect(Array.isArray(data.points)).toBe(true);
    expect(data.points.length).toBeGreaterThan(10);

    // Invalid days parameter safely clamps to default 7-day curve
    const invalidDaysRes = await getTokenChart(
      new Request('http://localhost/api/market/ethereum/chart?days=9999'),
      { params: Promise.resolve({ id: 'ethereum' }) }
    );
    expect(invalidDaysRes.status).toBe(200);
    const clampedData = (await invalidDaysRes.json()) as {
      timeframe: string;
      points: unknown[];
    };
    expect(clampedData.timeframe).toBe('7');
    expect(clampedData.points.length).toBeGreaterThan(10);
  });

  it('GET /api/market returns full tracked asset catalog with valid prices and live FX rate', async () => {
    const res = await getMarket();
    expect(res.status).toBe(200);
    const json = (await res.json()) as {
      source: string;
      usdToVndRate: number;
      tokens: { id: string; symbol: string; price: number }[];
    };
    expect(Array.isArray(json.tokens)).toBe(true);
    expect(json.tokens.length).toBe(18);
    expect(json.usdToVndRate).toBeGreaterThanOrEqual(20000);
    expect(json.usdToVndRate).toBeLessThanOrEqual(35000);
    expect(json.tokens.every((t) => Number.isFinite(t.price) && t.price > 0)).toBe(true);
  });

  it('GET /api/health returns healthy service status with no-store cache policy', async () => {
    const res = await getHealth();
    expect(res.status).toBe(200);
    expect(res.headers.get('Cache-Control')).toBe('no-store');
    const json = (await res.json()) as { status: string; service: string };
    expect(json.status).toBe('ok');
    expect(json.service).toBe('finance-flow');
  });

  it('POST /api/contact handles malformed JSON gracefully and POST /api/newsletter enforces rate limit', async () => {
    const malformedRes = await postContact(
      new Request('http://localhost/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '10.0.0.9' },
        body: '{invalid-json',
      })
    );
    expect(malformedRes.status).toBe(400);

    const makeSubReq = () =>
      new Request('http://localhost/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-forwarded-for': '10.0.0.10' },
        body: JSON.stringify({ email: 'investor@financeflow.io' }),
      });

    for (let i = 0; i < 5; i++) {
      const okRes = await postNewsletter(makeSubReq());
      expect(okRes.status).toBe(200);
    }

    const limitedRes = await postNewsletter(makeSubReq());
    expect(limitedRes.status).toBe(429);
    expect(limitedRes.headers.get('Retry-After')).toBeTruthy();
  });
});
