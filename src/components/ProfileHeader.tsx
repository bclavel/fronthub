/**
 * ProfileHeader Component
 * Displays user profile information including avatar, name, join date, and content count
 * Responsive layout: stacks on mobile, horizontal on desktop
 */

import { format } from 'date-fns';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Card,
  CardHeader,
  CardContent,
} from '@/components/ui/card';

interface ProfileHeaderProps {
  user: {
    firstName: string;
    lastName: string;
    createdAt: Date | string;
    contentCount: number;
  };
}

/**
 * Get user initials for avatar fallback
 */
function getUserInitials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

/**
 * Format join date to readable string
 */
function formatJoinDate(dateString: Date | string) {
  const date = new Date(dateString);
  return format(date, 'MMMM yyyy');
}

export default function ProfileHeader({ user }: ProfileHeaderProps) {
  const fullName = `${user.firstName} ${user.lastName}`;
  const initials = getUserInitials(user.firstName, user.lastName);
  const joinDate = formatJoinDate(user.createdAt);

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
          {/* Avatar */}
          <Avatar className="h-20 w-20 sm:h-24 sm:w-24">
            <AvatarFallback className="text-2xl sm:text-3xl">
              {initials}
            </AvatarFallback>
          </Avatar>

          {/* User Info */}
          <div className="flex-1 text-center sm:text-left">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {fullName}
            </h1>
            <div className="mt-2 flex flex-col gap-2 text-sm text-muted-foreground sm:flex-row sm:gap-4 sm:text-base">
              <p>
                <span className="font-medium">Joined:</span> {joinDate}
              </p>
              <p>
                <span className="font-medium">Content:</span> {user.contentCount}
              </p>
            </div>
          </div>
        </div>
      </CardHeader>
    </Card>
  );
}
