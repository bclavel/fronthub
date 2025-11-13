/**
 * ContentList Component
 * Displays content in list view format (NOT grid)
 * Shows EmptyState when no content is available
 * Passes isOwner to ContentActionButtons for conditional rendering
 */

import Link from 'next/link';
import { Eye, Heart, FileText, Presentation, Link as LinkIcon, FolderOpen } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import EmptyState from '@/components/EmptyState';
import ContentActionButtons from '@/components/ContentActionButtons';

interface ContentItem {
  _id: string;
  title: string;
  description?: string;
  type: 'presentation' | 'pdf' | 'link';
  tags: string[];
  submittedAt: Date | string;
  author: {
    _id: string;
    firstName: string;
    lastName: string;
  };
  viewCount: number;
  likeCount: number;
}

interface ContentListProps {
  content: ContentItem[];
  isOwner: boolean;
}

/**
 * Get appropriate icon component based on content type
 */
function getContentIcon(type: string) {
  const iconClasses = 'h-6 w-6 sm:h-7 sm:w-7';

  switch (type) {
    case 'presentation':
      return (
        <Presentation
          className={`${iconClasses} text-blue-600 dark:text-blue-400`}
          aria-hidden="true"
        />
      );
    case 'pdf':
      return (
        <FileText
          className={`${iconClasses} text-red-600 dark:text-red-400`}
          aria-hidden="true"
        />
      );
    case 'link':
      return (
        <LinkIcon
          className={`${iconClasses} text-green-600 dark:text-green-400`}
          aria-hidden="true"
        />
      );
    default:
      return (
        <FileText
          className={`${iconClasses} text-gray-600 dark:text-gray-400`}
          aria-hidden="true"
        />
      );
  }
}

/**
 * Format date to readable string
 */
function formatDate(dateString: Date | string) {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

/**
 * Get author initials for avatar fallback
 */
function getAuthorInitials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export default function ContentList({ content, isOwner }: ContentListProps) {
  // Show empty state if no content
  if (content.length === 0) {
    return (
      <EmptyState
        title="No content yet"
        description={
          isOwner
            ? "You haven't submitted any content yet. Start sharing your knowledge!"
            : "This user hasn't submitted any content yet."
        }
        actionLabel={isOwner ? 'Submit your first content' : undefined}
        actionHref={isOwner ? '/submit' : undefined}
        icon={
          <FolderOpen
            className="h-12 w-12
                     sm:h-16 sm:w-16"
            aria-hidden="true"
          />
        }
      />
    );
  }

  return (
    <div className="space-y-4">
      {content.map((item) => {
        const authorName = `${item.author.firstName} ${item.author.lastName}`;
        const authorInitials = getAuthorInitials(
          item.author.firstName,
          item.author.lastName
        );

        return (
          <Card key={item._id} className="hover:shadow-md transition-shadow duration-200">
            <CardHeader>
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex gap-3 sm:gap-4 flex-1 min-w-0">
                  {/* Content Icon */}
                  <div className="flex-shrink-0 mt-1">
                    {getContentIcon(item.type)}
                  </div>

                  {/* Content Info */}
                  <div className="flex-1 min-w-0">
                    <Link
                      href={`/content/${item._id}`}
                      className="block group"
                    >
                      <CardTitle className="text-lg line-clamp-2 sm:text-xl group-hover:text-primary transition-colors">
                        {item.title}
                      </CardTitle>
                    </Link>
                    {item.description && (
                      <CardDescription className="text-sm line-clamp-2 mt-2 sm:text-base">
                        {item.description}
                      </CardDescription>
                    )}
                  </div>
                </div>

                {/* Action Buttons (only for owner) */}
                <div className="flex-shrink-0">
                  <ContentActionButtons
                    contentId={item._id}
                    isOwner={isOwner}
                    contentTitle={item.title}
                  />
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-3">
              {/* Author Info */}
              <div className="flex items-center gap-2 sm:gap-3">
                <Avatar className="h-8 w-8 sm:h-9 sm:w-9">
                  <AvatarFallback className="text-xs sm:text-sm">
                    {authorInitials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <Link
                    href={`/profile/${item.author._id}`}
                    className="text-sm font-medium text-foreground hover:underline focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded sm:text-base"
                  >
                    {authorName}
                  </Link>
                  <p className="text-xs text-muted-foreground sm:text-sm">
                    {formatDate(item.submittedAt)}
                  </p>
                </div>
              </div>

              {/* Engagement Metrics and Tags */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                {/* Engagement Metrics */}
                <div className="flex items-center gap-4 text-sm text-muted-foreground sm:gap-6 sm:text-base">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <Eye className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                    <span className="font-medium">{item.viewCount}</span>
                  </div>
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <Heart className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                    <span className="font-medium">{item.likeCount}</span>
                  </div>
                </div>

                {/* Tags */}
                {item.tags && item.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {item.tags.slice(0, 3).map((tag) => (
                      <Badge
                        key={tag}
                        variant="secondary"
                        className="text-xs sm:text-sm"
                      >
                        {tag}
                      </Badge>
                    ))}
                    {item.tags.length > 3 && (
                      <Badge variant="outline" className="text-xs sm:text-sm">
                        +{item.tags.length - 3} more
                      </Badge>
                    )}
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
