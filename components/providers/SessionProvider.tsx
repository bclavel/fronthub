/**
 * SessionProvider Component
 * Client component wrapper for NextAuth SessionProvider
 * Provides session context to all client components
 */

'use client';

import { SessionProvider as NextAuthSessionProvider } from 'next-auth/react';

/**
 * SessionProvider wrapper component
 * Must be a client component to use NextAuth's SessionProvider
 */
export function SessionProvider({ children }: { children: React.ReactNode }) {
  return <NextAuthSessionProvider>{children}</NextAuthSessionProvider>;
}
