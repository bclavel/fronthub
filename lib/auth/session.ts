/**
 * Server-side session helpers
 * Utilities for accessing user session data in server components
 */

import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';

/**
 * Get current user session in server components
 * Returns null if user is not authenticated
 */
export async function getCurrentUser() {
  const session = await getServerSession(authOptions);
  return session?.user || null;
}

/**
 * Get current user session with full session data
 * Returns null if user is not authenticated
 */
export async function getSession() {
  return await getServerSession(authOptions);
}
