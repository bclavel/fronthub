/**
 * Client-side hook for accessing current user data
 * Wraps NextAuth useSession for type safety and convenience
 */

'use client';

import { useSession } from 'next-auth/react';

/**
 * Hook to access current user data in client components
 * Provides loading and error states
 */
export function useCurrentUser() {
  const { data: session, status } = useSession();

  return {
    user: session?.user || null,
    loading: status === 'loading',
    authenticated: status === 'authenticated',
    unauthenticated: status === 'unauthenticated',
  };
}
