/**
 * Profile Page
 * View-only profile page displaying user information
 * Uses server component to fetch user session
 */

import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth/session';
import { ProfileDisplay } from '@/components/profile/ProfileDisplay';
import { connectDB } from '@/lib/db/mongodb';
import User from '@/lib/models/User';

/**
 * Profile page component
 * Server component that displays authenticated user's profile information
 */
export default async function ProfilePage() {
  // Get current user session
  const sessionUser = await getCurrentUser();

  // Redirect to sign in if not authenticated
  // Note: Middleware should handle this, but adding as extra safety
  if (!sessionUser) {
    redirect('/auth/signin');
  }

  // Connect to database and fetch full user data including createdAt
  await connectDB();
  const userDoc = await User.findById(sessionUser.id).lean();

  if (!userDoc || Array.isArray(userDoc)) {
    redirect('/auth/signin');
  }

  const user = userDoc as unknown as {
    email: string;
    firstName: string;
    lastName: string;
    avatar: string;
    createdAt: Date;
  };

  return (
    <div className="container mx-auto px-4 py-8
                    max-w-3xl
                    sm:px-6
                    lg:px-8">
      <h1 className="text-3xl font-bold mb-8 text-gray-900 dark:text-white
                     sm:text-4xl">
        My Profile
      </h1>

      <ProfileDisplay
        user={{
          email: user.email,
          firstName: user.firstName || undefined,
          lastName: user.lastName || undefined,
          avatar: user.avatar,
          createdAt: user.createdAt,
        }}
      />
    </div>
  );
}
