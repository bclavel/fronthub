/**
 * NextAuth type extensions
 * Extends default Session, User, and JWT interfaces to include custom user fields
 */

import 'next-auth';
import 'next-auth/jwt';

declare module 'next-auth' {
  /**
   * Extended Session interface with custom user fields
   * Used by useSession() and getServerSession()
   */
  interface Session {
    user: {
      id: string;
      email: string;
      firstName?: string;
      lastName?: string;
      role: 'user' | 'admin';
    };
  }

  /**
   * Extended User interface for authorize function return type
   * Represents authenticated user data
   */
  interface User {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    role: 'user' | 'admin';
  }
}

declare module 'next-auth/jwt' {
  /**
   * Extended JWT token interface with custom user fields
   * Token data is stored in httpOnly cookie
   */
  interface JWT {
    id: string;
    email: string;
    firstName?: string;
    lastName?: string;
    role: 'user' | 'admin';
  }
}
