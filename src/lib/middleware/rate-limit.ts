/**
 * Rate limiting utility for API endpoints
 * Implements in-memory sliding window rate limiting
 * Prevents abuse by limiting requests per IP per time window
 */

/**
 * Rate limit entry structure
 */
interface RateLimitEntry {
  count: number;
  resetTime: number;
}

/**
 * Rate limit response structure
 */
export interface RateLimitResult {
  allowed: boolean;
  limit: number;
  remaining: number;
  resetTime: number;
}

/**
 * In-memory storage for rate limit tracking
 * Key format: `${ip}:${pathname}`
 */
const rateLimitStore = new Map<string, RateLimitEntry>();

/**
 * Configuration constants
 */
const DEFAULT_LIMIT = 100; // Maximum requests per window
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes in milliseconds
const MAX_STORE_SIZE = 10000; // Maximum entries to prevent memory leaks
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000; // Cleanup every 5 minutes

/**
 * Extract IP address from request headers
 * Checks X-Forwarded-For, X-Real-IP, and socket address
 */
function getClientIp(request: Request): string {
  const headers = request.headers;

  // Check X-Forwarded-For (proxy/load balancer)
  const forwardedFor = headers.get('x-forwarded-for');
  if (forwardedFor) {
    return forwardedFor.split(',')[0].trim();
  }

  // Check X-Real-IP (nginx)
  const realIp = headers.get('x-real-ip');
  if (realIp) {
    return realIp.trim();
  }

  // Fallback to 'unknown' if IP cannot be determined
  return 'unknown';
}

/**
 * Check rate limit for a given request
 * Returns whether request is allowed and remaining quota
 */
export function checkRateLimit(
  request: Request,
  limit: number = DEFAULT_LIMIT
): RateLimitResult {
  const ip = getClientIp(request);
  const url = new URL(request.url);
  const pathname = url.pathname;
  const key = `${ip}:${pathname}`;
  const now = Date.now();

  // Get or create rate limit entry
  let entry = rateLimitStore.get(key);

  // If entry doesn't exist or has expired, create new entry
  if (!entry || now > entry.resetTime) {
    entry = {
      count: 1,
      resetTime: now + WINDOW_MS,
    };
    rateLimitStore.set(key, entry);

    return {
      allowed: true,
      limit,
      remaining: limit - 1,
      resetTime: entry.resetTime,
    };
  }

  // Entry exists and is valid - increment count
  entry.count += 1;

  // Check if limit exceeded
  if (entry.count > limit) {
    return {
      allowed: false,
      limit,
      remaining: 0,
      resetTime: entry.resetTime,
    };
  }

  // Request allowed
  return {
    allowed: true,
    limit,
    remaining: limit - entry.count,
    resetTime: entry.resetTime,
  };
}

/**
 * Clean up expired entries from rate limit store
 * Prevents memory leaks by removing old entries
 */
export function cleanupExpiredEntries(): void {
  const now = Date.now();
  const keysToDelete: string[] = [];

  // Find expired entries
  for (const [key, entry] of rateLimitStore.entries()) {
    if (now > entry.resetTime) {
      keysToDelete.push(key);
    }
  }

  // Delete expired entries
  for (const key of keysToDelete) {
    rateLimitStore.delete(key);
  }

  // If store is still too large, remove oldest entries
  if (rateLimitStore.size > MAX_STORE_SIZE) {
    const entriesToRemove = rateLimitStore.size - MAX_STORE_SIZE;
    const keys = Array.from(rateLimitStore.keys());

    for (let i = 0; i < entriesToRemove; i++) {
      rateLimitStore.delete(keys[i]);
    }
  }
}

/**
 * Initialize periodic cleanup
 * Runs cleanup every 5 minutes to prevent memory leaks
 */
if (typeof window === 'undefined') {
  // Only run in Node.js environment (server-side)
  setInterval(cleanupExpiredEntries, CLEANUP_INTERVAL_MS);
}

/**
 * Get current store size (for testing/debugging)
 */
export function getStoreSize(): number {
  return rateLimitStore.size;
}

/**
 * Clear all rate limit entries (for testing)
 */
export function clearStore(): void {
  rateLimitStore.clear();
}
