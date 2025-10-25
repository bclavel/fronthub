/**
 * Next.js middleware for protected routes
 * Validates JWT session tokens and redirects unauthenticated users
 * Prevents authenticated users from accessing auth pages
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getToken } from 'next-auth/jwt';

/**
 * Middleware function to protect routes and handle authentication redirects
 * Runs on every request that matches the matcher config
 */
export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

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
     * - favicon.ico (favicon file)
     * - public files (images, etc.)
     */
    '/((?!api/auth|_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.jpg$|.*\\.jpeg$|.*\\.svg$|.*\\.gif$).*)',
  ],
};
