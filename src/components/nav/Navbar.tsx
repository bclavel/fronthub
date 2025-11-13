/**
 * Navbar Component
 * Main navigation bar with user menu for authenticated users
 * Displays logo, user avatar, and dropdown menu with profile link and sign out
 */

'use client';

import Link from 'next/link';
import { signOut } from 'next-auth/react';
import { LogOut, User } from 'lucide-react';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { AvatarBadge } from '@/components/profile/AvatarBadge';
import { ThemeToggle } from '@/components/ThemeToggle';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

/**
 * Navbar component for authenticated users
 * Displays FrontHub branding and user menu with profile/sign out options
 */
export function Navbar() {
  const { user, loading } = useCurrentUser();

  // Handle sign out action
  const handleSignOut = () => {
    signOut({ callbackUrl: '/auth/signin' });
  };

  // Don't render navbar if user is not authenticated or still loading
  if (loading || !user) {
    return null;
  }

  // Generate display name from firstName, lastName, or email
  const displayName = user.firstName && user.lastName
    ? `${user.firstName} ${user.lastName}`
    : user.firstName || user.lastName || user.email.split('@')[0];

  // Get avatar initial from session
  // Fallback to generating from email if not present
  const avatarInitial = user.firstName && user.lastName
    ? `${user.firstName[0]}${user.lastName[0]}`
    : user.firstName
    ? user.firstName.substring(0, 2)
    : user.email.substring(0, 2);

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-white dark:bg-gray-950
                    border-gray-200 dark:border-gray-800">
      <div className="container mx-auto flex h-16 items-center justify-between px-4
                      sm:px-6
                      lg:px-8">
        {/* Logo / Brand */}
        <Link
          href="/"
          className="text-xl font-bold text-primary hover:opacity-80 transition-opacity
                     focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded
                     sm:text-2xl">
          FrontHub
        </Link>

        {/* Right Side: Theme Toggle + User Menu */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Theme Toggle */}
          <ThemeToggle />

          {/* User Menu */}
          <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              className="flex items-center gap-2 focus:ring-2 focus:ring-ring
                         hover:bg-gray-100 dark:hover:bg-gray-800
                         h-auto min-h-[44px] min-w-[44px] p-2
                         sm:gap-3 sm:px-3">
              <AvatarBadge
                initial={avatarInitial}
                size="sm"
              />
              <span className="hidden text-sm font-medium text-gray-700 dark:text-gray-300
                               sm:inline-block">
                {displayName}
              </span>
            </Button>
          </DropdownMenuTrigger>

          <DropdownMenuContent
            align="end"
            className="w-56">
            <DropdownMenuLabel className="font-normal">
              <div className="flex flex-col space-y-1">
                <p className="text-sm font-medium leading-none">
                  {displayName}
                </p>
                <p className="text-xs leading-none text-muted-foreground">
                  {user.email}
                </p>
              </div>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <Link href="/profile">
              <DropdownMenuItem className="cursor-pointer">
                <User className="mr-2 h-4 w-4" />
                <span>My Profile</span>
              </DropdownMenuItem>
            </Link>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              onClick={handleSignOut}
              className="text-red-600 dark:text-red-400 focus:text-red-600 dark:focus:text-red-400
                         cursor-pointer">
              <LogOut className="mr-2 h-4 w-4" />
              <span>Sign Out</span>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        </div>
      </div>
    </nav>
  );
}
