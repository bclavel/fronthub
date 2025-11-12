/**
 * Next.js middleware for protected routes and API rate limiting
 * Validates JWT session tokens and redirects unauthenticated users
 * Prevents authenticated users from accessing auth pages
 * Implements rate limiting for API endpoints
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { checkRateLimit } from '@/lib/middleware/rate-limit';

/**
 * Middleware function to protect routes and handle authentication redirects
 * Runs on every request that matches the matcher config
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Skip middleware for Next.js internal routes and static assets
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/api/auth') ||
    pathname.includes('/favicon') ||
    pathname.match(/\.(css|js|jpg|jpeg|png|gif|svg|ico|woff|woff2|ttf|eot)$/)
  ) {
    return NextResponse.next();
  }

  // Apply rate limiting to API routes
  if (pathname.startsWith('/api/')) {
    const rateLimitResult = checkRateLimit(request);

    if (!rateLimitResult.allowed) {
      // Calculate retry-after in seconds
      const retryAfter = Math.ceil((rateLimitResult.resetTime - Date.now()) / 1000);

      return NextResponse.json(
        {
          success: false,
          error: 'Too many requests',
          message: 'Rate limit exceeded. Please try again later.',
        },
        {
          status: 429,
          headers: {
            'X-RateLimit-Limit': rateLimitResult.limit.toString(),
            'X-RateLimit-Remaining': rateLimitResult.remaining.toString(),
            'X-RateLimit-Reset': rateLimitResult.resetTime.toString(),
            'Retry-After': retryAfter.toString(),
          },
        }
      );
    }

    // Add rate limit headers to successful API requests
    const response = NextResponse.next();
    response.headers.set('X-RateLimit-Limit', rateLimitResult.limit.toString());
    response.headers.set('X-RateLimit-Remaining', rateLimitResult.remaining.toString());
    response.headers.set('X-RateLimit-Reset', rateLimitResult.resetTime.toString());

    // For API routes, skip auth checks (handled in individual API routes)
    return response;
  }

  // Get JWT token from request cookies
  const token = await getToken({
    req: request,
    secret: process.env.NEXTAUTH_SECRET,
  });

  // Define auth pages
  const isAuthPage = pathname.startsWith('/auth/signin') || pathname.startsWith('/auth/signup');

  // If user is authenticated and trying to access auth pages, redirect to home
  if (token && isAuthPage) {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // If user is not authenticated and trying to access protected routes, redirect to sign in
  if (!token && !isAuthPage) {
    const signInUrl = new URL('/auth/signin', request.url);

    // Preserve callbackUrl for post-login redirect
    signInUrl.searchParams.set('callbackUrl', pathname);

    return NextResponse.redirect(signInUrl);
  }

  // Allow request to proceed
  return NextResponse.next();
}

/**
 * Matcher config - defines which routes this middleware runs on
 * Protects all routes except auth pages and public assets
 */
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api/auth (NextAuth.js routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon files
     * - public files (images, etc.)
     */
    '/((?!api/auth|_next/static|_next/image|_next/webpack-hmr|favicon|.*\\.png$|.*\\.jpg$|.*\\.jpeg$|.*\\.svg$|.*\\.gif$|.*\\.ico$|.*\\.css$|.*\\.js$).*)',
  ],
};
