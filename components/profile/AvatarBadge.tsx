/**
 * AvatarBadge Component
 * Circular badge displaying user initials
 * Reusable in navigation and profile page with configurable sizes
 */

import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';

interface AvatarBadgeProps {
  /**
   * User initials to display (e.g., "BC" for "Benoit Clavel")
   */
  initial: string;
  /**
   * Size variant for the avatar badge
   * - sm: 40px (navigation)
   * - md: 64px (default)
   * - lg: 96px (profile page)
   */
  size?: 'sm' | 'md' | 'lg';
  /**
   * Additional CSS classes
   */
  className?: string;
}

/**
 * Size mappings for avatar dimensions
 */
const sizeClasses = {
  sm: 'h-10 w-10 text-sm',
  md: 'h-16 w-16 text-xl',
  lg: 'h-24 w-24 text-2xl',
};

/**
 * AvatarBadge displays user initials in a circular badge
 * with configurable size for different contexts
 */
export function AvatarBadge({
  initial,
  size = 'md',
  className
}: AvatarBadgeProps) {
  return (
    <Avatar className={cn(sizeClasses[size], className)}>
      <AvatarFallback
        className="bg-primary text-primary-foreground font-bold">
        {initial.toUpperCase()}
      </AvatarFallback>
    </Avatar>
  );
}
