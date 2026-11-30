import { beforeEach, describe, expect, it } from 'vitest';
import { checkRateLimit, resetRateLimits } from '@/lib/rate-limit';

describe('Sliding-window API rate limiter', () => {
  beforeEach(() => {
    resetRateLimits();
  });

  it('allows requests up to the limit and blocks overflow until window resets', () => {
    const start = 1_000_000;
    expect(checkRateLimit('ip:1', 2, 10_000, start).allowed).toBe(true);
    expect(checkRateLimit('ip:1', 2, 10_000, start + 1000).allowed).toBe(true);

    const blocked = checkRateLimit('ip:1', 2, 10_000, start + 2000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBe(8);

    // After window elapses, allow again
    const reopened = checkRateLimit('ip:1', 2, 10_000, start + 10_001);
    expect(reopened.allowed).toBe(true);
    expect(reopened.remaining).toBe(1);
  });
});
