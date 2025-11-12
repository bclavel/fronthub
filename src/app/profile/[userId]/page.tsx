/**
 * User Profile Page
 * Server component that displays user profile with content list
 * Shows edit/delete buttons only on own profile
 */

import { notFound } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth/session';
import ProfileHeader from '@/components/ProfileHeader';
import ContentList from '@/components/ContentList';

interface ProfilePageProps {
  params: Promise<{
    userId: string;
  }>;
}

/**
 * Fetch user profile data from API
 */
async function getUserProfile(userId: string) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

  try {
    const response = await fetch(`${baseUrl}/api/users/${userId}`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      if (response.status === 404) {
        return null;
      }
      throw new Error('Failed to fetch user profile');
    }

    return await response.json();
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return null;
  }
}

/**
 * Fetch user's content from API
 */
async function getUserContent(userId: string) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

  try {
    const response = await fetch(`${baseUrl}/api/users/${userId}/content`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      throw new Error('Failed to fetch user content');
    }

    const data = await response.json();
    return data.content || [];
  } catch (error) {
    console.error('Error fetching user content:', error);
    return [];
  }
}

export default async function ProfilePage(props: ProfilePageProps) {
  const params = await props.params;
  const { userId } = params;

  // Get current session user
  const sessionUser = await getCurrentUser();

  // Fetch user profile and content in parallel
  const [userProfile, userContent] = await Promise.all([
    getUserProfile(userId),
    getUserContent(userId),
  ]);

  // Show 404 if user not found
  if (!userProfile) {
    notFound();
  }

  // Determine if current user is viewing their own profile
  const isOwner = sessionUser?.id === userId;

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl sm:px-6 sm:py-8 lg:px-8">
      {/* Profile Header */}
      <div className="mb-6 sm:mb-8">
        <ProfileHeader
          user={{
            firstName: userProfile.firstName,
            lastName: userProfile.lastName,
            createdAt: userProfile.createdAt,
            contentCount: userProfile.contentCount,
          }}
        />
      </div>

      {/* Content Section */}
      <div>
        <h2 className="text-xl font-semibold mb-4 sm:text-2xl sm:mb-6">
          {isOwner ? 'My Content' : 'Content'}
        </h2>
        <ContentList content={userContent} isOwner={isOwner} />
      </div>
    </div>
  );
}
