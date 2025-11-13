/**
 * ContentMetadataSidebar Component
 * Displays comprehensive content metadata including engagement metrics,
 * author information, content details, and download functionality
 * Enhanced with LikeButton and comment count (Task Group 7)
 * Enhanced with secure download links for Feature #9 (Task 3.4)
 */

'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  Eye,
  Download,
  FileText,
  Presentation,
  MessageCircle,
  Link as LinkIcon,
} from 'lucide-react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { LikeButton } from '@/components/LikeButton';

interface ContentMetadataSidebarProps {
  content: {
    id: string;
    title: string;
    description?: string;
    type: 'presentation' | 'pdf' | 'link';
    tags: string[];
    submittedAt: Date | string;
    author: {
      _id: string;
      firstName: string;
      lastName: string;
      email: string;
    };
    fileName?: string;
    fileSize?: number;
    fileUrl?: string;
    viewCount: number;
    likeCount: number;
    likedBy?: string[];
    downloadCount: number;
    commentCount?: number;
  };
  currentUserId?: string;
}

/**
 * Get appropriate icon component based on content type
 * Reused from ContentCard pattern
 */
function getContentIcon(type: string) {
  const iconClasses = 'h-5 w-5';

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
 * Reused from ContentCard pattern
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
 * Reused from ContentCard pattern
 */
function getAuthorInitials(firstName: string, lastName: string) {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

/**
 * Format file size to human-readable string (MB/KB)
 */
function formatFileSize(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  if (mb >= 1) {
    return `${mb.toFixed(2)} MB`;
  }
  const kb = bytes / 1024;
  return `${kb.toFixed(2)} KB`;
}

/**
 * Get file type display name from content type
 */
function getFileTypeDisplay(type: string): string {
  switch (type) {
    case 'presentation':
      return 'Presentation';
    case 'pdf':
      return 'PDF Document';
    case 'link':
      return 'External Link';
    default:
      return type;
  }
}

export default function ContentMetadataSidebar({
  content,
  currentUserId,
}: ContentMetadataSidebarProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const authorName = `${content.author.firstName} ${content.author.lastName}`;
  const authorInitials = getAuthorInitials(
    content.author.firstName,
    content.author.lastName
  );

  // Determine if current user has liked the content
  const isLiked = currentUserId && content.likedBy
    ? content.likedBy.includes(currentUserId)
    : false;

  /**
   * Handle secure file download via API endpoint
   * Uses /api/files/download/[filename] for authenticated access
   */
  const handleDownload = async () => {
    if (!content.fileUrl || !content.fileName) {
      return;
    }

    try {
      setIsDownloading(true);

      // Extract filename from fileUrl (e.g., /uploads/abc123.pdf -> abc123.pdf)
      const filename = content.fileUrl.split('/').pop();
      if (!filename) {
        throw new Error('Invalid file URL');
      }

      // Use secure download API endpoint
      const response = await fetch(`/api/files/download/${filename}`, {
        method: 'GET',
      });

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error('You must be signed in to download this file');
        }
        throw new Error('Download failed');
      }

      // Get the blob from the response
      const blob = await response.blob();

      // Create a temporary URL for the blob
      const url = window.URL.createObjectURL(blob);

      // Create a temporary link and trigger download
      const link = document.createElement('a');
      link.href = url;
      link.download = content.fileName;
      document.body.appendChild(link);
      link.click();

      // Cleanup
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Download failed:', error);
      alert(error instanceof Error ? error.message : 'Download failed. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Card className="w-full h-fit">
      <CardHeader>
        <CardTitle className="text-lg
                             sm:text-xl">
          Content Details
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Section 1: Engagement Metrics - Updated to 2x2 grid to accommodate 4 metrics */}
        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-3
                         sm:text-base">
            Engagement
          </h3>
          <div className="grid grid-cols-2 gap-4">
            {/* Views */}
            <div className="flex flex-col items-center gap-2 p-3 rounded-lg bg-muted/50 dark:bg-muted/20">
              <Eye
                className="h-5 w-5 text-muted-foreground
                           sm:h-6 sm:w-6"
                aria-hidden="true"
              />
              <div className="flex flex-col items-center">
                <span className="text-xl font-bold
                               sm:text-2xl">
                  {content.viewCount}
                </span>
                <span className="text-xs text-muted-foreground
                               sm:text-sm">
                  Views
                </span>
              </div>
            </div>

            {/* Like Button - replaces static likes display */}
            <div className="flex flex-col items-center gap-2 p-3 rounded-lg bg-muted/50 dark:bg-muted/20">
              {currentUserId ? (
                <LikeButton
                  contentId={content.id}
                  initialLikeCount={content.likeCount}
                  initialIsLiked={isLiked}
                />
              ) : (
                <>
                  <div className="flex flex-col items-center">
                    <span className="text-xl font-bold
                                   sm:text-2xl">
                      {content.likeCount}
                    </span>
                    <span className="text-xs text-muted-foreground
                                   sm:text-sm">
                      Likes
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Comments */}
            <div className="flex flex-col items-center gap-2 p-3 rounded-lg bg-muted/50 dark:bg-muted/20">
              <MessageCircle
                className="h-5 w-5 text-muted-foreground
                           sm:h-6 sm:w-6"
                aria-hidden="true"
              />
              <div className="flex flex-col items-center">
                <span className="text-xl font-bold
                               sm:text-2xl">
                  {content.commentCount || 0}
                </span>
                <span className="text-xs text-muted-foreground
                               sm:text-sm">
                  Comments
                </span>
              </div>
            </div>

            {/* Downloads */}
            <div className="flex flex-col items-center gap-2 p-3 rounded-lg bg-muted/50 dark:bg-muted/20">
              <Download
                className="h-5 w-5 text-muted-foreground
                           sm:h-6 sm:w-6"
                aria-hidden="true"
              />
              <div className="flex flex-col items-center">
                <span className="text-xl font-bold
                               sm:text-2xl">
                  {content.downloadCount}
                </span>
                <span className="text-xs text-muted-foreground
                               sm:text-sm">
                  Downloads
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Author Information */}
        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-3
                         sm:text-base">
            Author
          </h3>
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10
                             sm:h-12 sm:w-12">
              <AvatarFallback className="text-sm
                                        sm:text-base">
                {authorInitials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <Link
                href={`/profile/${content.author._id}`}
                className="text-sm font-medium text-foreground hover:underline focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded
                           sm:text-base"
              >
                {authorName}
              </Link>
              <p className="text-xs text-muted-foreground
                           sm:text-sm">
                {formatDate(content.submittedAt)}
              </p>
            </div>
          </div>
        </div>

        {/* Section 3: Content Details */}
        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-3
                         sm:text-base">
            Details
          </h3>
          <div className="space-y-3">
            {/* Content Type */}
            <div className="flex items-center gap-2">
              {getContentIcon(content.type)}
              <span className="text-sm text-foreground
                             sm:text-base">
                {getFileTypeDisplay(content.type)}
              </span>
            </div>

            {/* File Size */}
            {content.fileSize && (
              <div className="flex items-center gap-2">
                <FileText
                  className="h-5 w-5 text-muted-foreground"
                  aria-hidden="true"
                />
                <span className="text-sm text-foreground
                               sm:text-base">
                  {formatFileSize(content.fileSize)}
                </span>
              </div>
            )}

            {/* File Name */}
            {content.fileName && (
              <div className="flex flex-col gap-1">
                <span className="text-xs font-medium text-muted-foreground
                               sm:text-sm">
                  File Name
                </span>
                <span className="text-sm text-foreground break-all
                               sm:text-base">
                  {content.fileName}
                </span>
              </div>
            )}

            {/* Tags */}
            {content.tags && content.tags.length > 0 && (
              <div className="space-y-2">
                <span className="text-sm font-medium text-foreground
                               sm:text-base">
                  Tags
                </span>
                <div className="flex flex-wrap gap-2">
                  {content.tags.map((tag) => (
                    <Badge
                      key={tag}
                      variant="secondary"
                      className="text-xs
                               sm:text-sm"
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Section 4: Secure Download Button (conditional) */}
        {content.fileUrl && (
          <div className="pt-2">
            <Button
              onClick={handleDownload}
              disabled={isDownloading}
              className="w-full"
              aria-label="Download content"
            >
              <Download
                className="h-4 w-4 mr-2
                           sm:h-5 sm:w-5"
                aria-hidden="true"
              />
              {isDownloading ? 'Downloading...' : 'Download File'}
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
