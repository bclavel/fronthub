/**
 * NextAuth.js API route configuration
 * Handles authentication with credentials provider (email/password)
 * Implements Sign Up and Sign In flows with JWT session management
 */

import NextAuth from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
