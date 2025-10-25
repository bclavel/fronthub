/**
 * ProfileDisplay Component
 * View-only display of user profile information
 * Shows email, name, avatar, and account creation date
 */

import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { AvatarBadge } from './AvatarBadge';

interface ProfileDisplayProps {
  /**
   * User data to display
   */
  user: {
    email: string;
    firstName?: string;
    lastName?: string;
    avatar: string;
    createdAt: Date | string;
  };
}

/**
 * Format date to "Month Day, Year" format
 * Example: "October 22, 2025"
 */
function formatDate(date: Date | string): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return dateObj.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

/**
 * ProfileDisplay component renders user profile information
 * in a card layout with avatar, email, name, and join date
 */
export function ProfileDisplay({ user }: ProfileDisplayProps) {
  return (
    <Card className="border border-gray-200 dark:border-gray-800
                     shadow-sm">
      <CardHeader className="flex flex-col items-center space-y-6
                             pb-6">
        <AvatarBadge
          initial={user.avatar}
          size="lg"
        />
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Email Field */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Email
          </label>
          <p className="text-base text-gray-900 dark:text-gray-100">
            {user.email}
          </p>
        </div>

        {/* First Name Field */}
        {user.firstName && (
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
              First Name
            </label>
            <p className="text-base text-gray-900 dark:text-gray-100">
              {user.firstName}
            </p>
          </div>
        )}

        {/* Last Name Field */}
        {user.lastName && (
          <div className="space-y-2">
            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
              Last Name
            </label>
            <p className="text-base text-gray-900 dark:text-gray-100">
              {user.lastName}
            </p>
          </div>
        )}

        {/* Member Since Field */}
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Member since
          </label>
          <p className="text-base text-gray-900 dark:text-gray-100">
            {formatDate(user.createdAt)}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
