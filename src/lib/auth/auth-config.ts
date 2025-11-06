/**
 * NextAuth.js configuration options
 * Centralized auth configuration for use in API routes and server components
 */

import { NextAuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import { connectDB } from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import { SignUpSchema, SignInSchema } from '@/lib/validations/auth';
import { generateAvatarInitial } from '@/lib/auth/avatar';
import { z } from 'zod';

/**
 * NextAuth configuration options
 * Implements credentials-based authentication with JWT strategy
 */
export const authOptions: NextAuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
        firstName: { label: 'First Name', type: 'text' },
        lastName: { label: 'Last Name', type: 'text' },
        action: { label: 'Action', type: 'text' }, // 'signin' or 'signup'
      },
      /**
       * Authorize function for credentials validation
       * Handles both Sign Up and Sign In flows based on action parameter
       */
      async authorize(credentials) {
        try {
          // Connect to MongoDB
          await connectDB();

          const action = credentials?.action || 'signin';

          // Handle Sign Up flow
          if (action === 'signup') {
            return await handleSignUp(credentials);
          }

          // Handle Sign In flow
          if (action === 'signin') {
            return await handleSignIn(credentials);
          }

          return null;
        } catch (error) {
          console.error('Authorization error:', error);
          return null;
        }
      },
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days in seconds (2,592,000 seconds)
  },
  cookies: {
    sessionToken: {
      name: `next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        secure: process.env.NODE_ENV === 'production',
      },
    },
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/signin',
  },
  callbacks: {
    /**
     * SignIn callback - tracks user login activity
     * Updates lastLoginAt timestamp for analytics (Feature #11)
     */
    async signIn({ user }) {
      try {
        if (user?.id) {
          await connectDB();
          await User.findByIdAndUpdate(
            user.id,
            { lastLoginAt: new Date() },
            { new: true }
          );
        }
        return true;
      } catch (error) {
        console.error('Error updating lastLoginAt:', error);
        // Don't block login on tracking failure
        return true;
      }
    },
    /**
     * JWT callback - adds user data to JWT token
     * Token is stored in httpOnly cookie
     */
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.firstName = user.firstName;
        token.lastName = user.lastName;
        token.role = user.role;
      }
      return token;
    },
    /**
     * Session callback - makes user data available to client
     * Called when useSession() or getServerSession() is used
     */
    async session({ session, token }) {
      if (token) {
        session.user = {
          id: token.id,
          email: token.email,
          firstName: token.firstName,
          lastName: token.lastName,
          role: token.role,
        };
      }
      return session;
    },
  },
};

/**
 * Handles Sign Up flow
 * Creates new user with email, password, and optional firstName/lastName
 */
async function handleSignUp(credentials: Record<string, string> | undefined) {
  if (!credentials) {
    return null;
  }

  try {
    // Validate inputs with Zod schema
    const validatedData = SignUpSchema.parse({
      email: credentials.email,
      password: credentials.password,
      firstName: credentials.firstName || '',
      lastName: credentials.lastName || '',
    });

    // Check if user already exists (case-insensitive email)
    const existingUser = await User.findOne({
      email: validatedData.email.toLowerCase(),
    });

    if (existingUser) {
      console.error('Sign up failed: Email already exists');
      return null;
    }

    // Generate avatar initial
    const avatar = generateAvatarInitial(
      validatedData.firstName,
      validatedData.lastName,
      validatedData.email
    );

    // Create new user (password hashing handled by pre-save hook)
    const newUser = new User({
      email: validatedData.email.toLowerCase(),
      password: validatedData.password,
      firstName: validatedData.firstName,
      lastName: validatedData.lastName,
      avatar,
      role: 'user',
      lastLoginAt: new Date(), // Set initial login timestamp
    });

    await newUser.save();

    // Return user object for session creation
    return {
      id: newUser._id.toString(),
      email: newUser.email,
      firstName: newUser.firstName,
      lastName: newUser.lastName,
      role: newUser.role,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('Sign up validation error:', error.errors);
    } else {
      console.error('Sign up error:', error);
    }
    return null;
  }
}

/**
 * Handles Sign In flow
 * Validates credentials and returns user if authentication successful
 */
async function handleSignIn(credentials: Record<string, string> | undefined) {
  if (!credentials) {
    return null;
  }

  try {
    // Validate inputs with Zod schema
    const validatedData = SignInSchema.parse({
      email: credentials.email,
      password: credentials.password,
    });

    // Query user by email (case-insensitive)
    const user = await User.findOne({
      email: validatedData.email.toLowerCase(),
    });

    if (!user) {
      console.error('Sign in failed: User not found');
      return null;
    }

    // Compare password with hashed password
    const bcrypt = await import('bcrypt');
    const isPasswordValid = await bcrypt.compare(
      validatedData.password,
      user.password
    );

    if (!isPasswordValid) {
      console.error('Sign in failed: Invalid password');
      return null;
    }

    // Return user object for session creation
    return {
      id: user._id.toString(),
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      role: user.role,
    };
  } catch (error) {
    if (error instanceof z.ZodError) {
      console.error('Sign in validation error:', error.errors);
    } else {
      console.error('Sign in error:', error);
    }
    return null;
  }
}
