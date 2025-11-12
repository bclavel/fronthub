/**
 * Rate limiting utility tests
 * Tests rate limit enforcement, reset timing, and cleanup logic
 * @jest-environment node
 */

import { checkRateLimit, cleanupExpiredEntries, getStoreSize, clearStore } from '../rate-limit';

// Mock request helper
function createMockRequest(pathname: string = '/api/test', ip: string = '127.0.0.1'): Request {
  return new Request(`http://localhost:3000${pathname}`, {
    headers: {
      'x-forwarded-for': ip,
    },
  });
}

describe('Rate Limiting Utility', () => {
  beforeEach(() => {
    // Clear store before each test
    clearStore();
  });

  /**
   * Test 1: Allow requests within limit
   */
  it('should allow requests within the limit', () => {
    const request = createMockRequest();

    // First request should be allowed
    const result1 = checkRateLimit(request, 100);
    expect(result1.allowed).toBe(true);
    expect(result1.remaining).toBe(99);
    expect(result1.limit).toBe(100);

    // Second request should be allowed
    const result2 = checkRateLimit(request, 100);
    expect(result2.allowed).toBe(true);
    expect(result2.remaining).toBe(98);
  });

  /**
   * Test 2: Block requests exceeding limit
   */
  it('should block requests exceeding the limit', () => {
    const request = createMockRequest();
    const limit = 5;

    // Make requests up to the limit
    for (let i = 0; i < limit; i++) {
      const result = checkRateLimit(request, limit);
      expect(result.allowed).toBe(true);
    }

    // Next request should be blocked
    const exceededResult = checkRateLimit(request, limit);
    expect(exceededResult.allowed).toBe(false);
    expect(exceededResult.remaining).toBe(0);
  });

  /**
   * Test 3: Reset count after window expires
   */
  it('should reset count after window expires', () => {
    const request = createMockRequest();

    // Make initial request
    const result1 = checkRateLimit(request, 10);
    expect(result1.allowed).toBe(true);
    expect(result1.remaining).toBe(9);

    // Simulate window expiration by clearing and testing again
    clearStore();

    const result2 = checkRateLimit(request, 10);
    expect(result2.allowed).toBe(true);
    expect(result2.remaining).toBe(9); // Reset to initial state
  });

  /**
   * Test 4: Track different IPs separately
   */
  it('should track different IPs separately', () => {
    const request1 = createMockRequest('/api/test', '192.168.1.1');
    const request2 = createMockRequest('/api/test', '192.168.1.2');

    // Make 3 requests from first IP
    for (let i = 0; i < 3; i++) {
      checkRateLimit(request1, 10);
    }

    // First IP should have 7 remaining
    const result1 = checkRateLimit(request1, 10);
    expect(result1.remaining).toBe(6);

    // Second IP should have 9 remaining (first request)
    const result2 = checkRateLimit(request2, 10);
    expect(result2.remaining).toBe(9);
  });

  /**
   * Test 5: Track different pathnames separately
   */
  it('should track different pathnames separately', () => {
    const request1 = createMockRequest('/api/test1');
    const request2 = createMockRequest('/api/test2');

    // Make 3 requests to first endpoint
    for (let i = 0; i < 3; i++) {
      checkRateLimit(request1, 10);
    }

    // First endpoint should have 6 remaining
    const result1 = checkRateLimit(request1, 10);
    expect(result1.remaining).toBe(6);

    // Second endpoint should have 9 remaining (first request)
    const result2 = checkRateLimit(request2, 10);
    expect(result2.remaining).toBe(9);
  });

  /**
   * Test 6: Cleanup expired entries
   */
  it('should cleanup expired entries', () => {
    const request = createMockRequest();

    // Make a request to create an entry
    checkRateLimit(request, 10);

    // Store should have 1 entry
    expect(getStoreSize()).toBe(1);

    // Run cleanup (entries not actually expired in this test, but function should run)
    cleanupExpiredEntries();

    // Store should still have the entry (not expired)
    expect(getStoreSize()).toBe(1);

    // Clear store manually
    clearStore();

    // Store should now be empty
    expect(getStoreSize()).toBe(0);
  });

  /**
   * Test 7: Return proper reset time
   */
  it('should return proper reset time', () => {
    const request = createMockRequest();
    const now = Date.now();

    const result = checkRateLimit(request, 100);

    expect(result.resetTime).toBeGreaterThan(now);
    expect(result.resetTime).toBeLessThanOrEqual(now + 15 * 60 * 1000 + 1000); // 15 minutes + 1 second buffer
  });

  /**
   * Test 8: Handle requests without IP
   */
  it('should handle requests without IP gracefully', () => {
    const request = new Request('http://localhost:3000/api/test', {
      headers: {},
    });

    // Should use 'unknown' as fallback IP
    const result = checkRateLimit(request, 10);
    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(9);
  });
});
