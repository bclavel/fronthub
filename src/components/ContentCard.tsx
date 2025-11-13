/**
 * ContentCard Component
 * Reusable card for displaying content items in grids
 * Shows content metadata with proper truncation and links to detail page
 * Author name links to profile page
 * Enhanced with thumbnail display for Feature #9
 */

'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Eye, Heart, FileText, Presentation, Link as LinkIcon, Loader2, AlertCircle } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { IContent } from '@/lib/models/Content';

interface ContentCardProps {
  content: IContent;
}

/**
 * Get appropriate icon component based on content type
 */
function getContentIcon(type: string) {
  const iconClasses = "h-8 w-8 sm:h-10 sm:w-10";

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

export default function ContentCard({ content }: ContentCardProps) {
  const author = content.author as any; // Type assertion for populated author
  const authorName = `${author.firstName} ${author.lastName}`;
  const authorInitials = getAuthorInitials(author.firstName, author.lastName);

  // Determine thumbnail display state
  const hasThumbnail = content.thumbnailUrl && content.thumbnailStatus === 'generated';
  const thumbnailPending = content.thumbnailStatus === 'pending';
  const thumbnailFailed = content.thumbnailStatus === 'failed';

  return (
    <Card variant="ekino" className="h-full flex flex-col hover:shadow-deep transition-shadow duration-200">
      <Link
        href={`/content/${content._id}`}
        className="block transition-all duration-200 hover:scale-[1.02] focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded-lg"
      >
        <CardHeader className="space-y-3 sm:space-y-4">
          {/* Thumbnail Section */}
          <div className="relative w-full aspect-video rounded-md overflow-hidden bg-muted">
            {hasThumbnail ? (
              <Image
                src={content.thumbnailUrl!}
                alt={`Thumbnail for ${content.title}`}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                className="object-cover"
                priority={false}
              />
            ) : thumbnailPending ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2
                              sm:gap-3">
                <Loader2 className="h-8 w-8 animate-spin text-muted-foreground
                                   sm:h-10 sm:w-10"
                         aria-hidden="true" />
                <p className="text-xs text-muted-foreground
                              sm:text-sm">
                  Generating thumbnail...
                </p>
              </div>
            ) : thumbnailFailed ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2
                              sm:gap-3">
                <AlertCircle className="h-8 w-8 text-muted-foreground
                                       sm:h-10 sm:w-10"
                             aria-hidden="true" />
                <p className="text-xs text-muted-foreground
                              sm:text-sm">
                  No preview available
                </p>
              </div>
            ) : (
              <div className="absolute inset-0 flex items-center justify-center">
                {getContentIcon(content.type)}
              </div>
            )}
          </div>

          {/* Title and Description */}
          <div className="space-y-2
                          sm:space-y-3">
            <CardTitle className="text-lg line-clamp-2
                                  sm:text-xl">
              {content.title}
            </CardTitle>
            {content.description && (
              <CardDescription className="text-sm line-clamp-2
                                         sm:text-base">
                {content.description}
              </CardDescription>
            )}
          </div>
        </CardHeader>
      </Link>

      <CardContent className="flex-1 flex flex-col justify-end space-y-3 sm:space-y-4">
        {/* Author Info */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Avatar className="h-8 w-8 sm:h-9 sm:w-9">
            <AvatarFallback className="text-xs sm:text-sm">
              {authorInitials}
            </AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <div onClick={(e) => e.stopPropagation()}>
              <Link
                href={`/profile/${author._id}`}
                className="text-sm font-medium text-foreground hover:underline focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 rounded truncate block sm:text-base"
              >
                {authorName}
              </Link>
            </div>
            <p className="text-xs text-muted-foreground
                         sm:text-sm">
              {formatDate(content.submittedAt)}
            </p>
          </div>
        </div>

        {/* Engagement Metrics */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground
                       sm:gap-6 sm:text-base">
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Eye className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            <span className="font-medium">{content.viewCount}</span>
          </div>
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Heart className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
            <span className="font-medium">{content.likeCount}</span>
          </div>
        </div>

        {/* Tags */}
        {content.tags && content.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {content.tags.slice(0, 3).map((tag) => (
              <Badge
                key={tag}
                variant="secondary"
                className="text-xs sm:text-sm"
              >
                {tag}
              </Badge>
            ))}
            {content.tags.length > 3 && (
              <Badge
                variant="outline"
                className="text-xs sm:text-sm"
              >
                +{content.tags.length - 3} more
              </Badge>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
