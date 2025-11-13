/**
 * CommentItem Component
 * Displays an individual comment with author info, text, timestamp, and action buttons
 */

'use client';

import { Reply, Trash2 } from 'lucide-react';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { formatRelativeTime } from '@/lib/utils/date';

export interface Comment {
  id: string;
  contentId: string;
  author: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    avatar?: string;
  };
  text: string;
  parentId: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

interface CommentItemProps {
  comment: Comment;
  currentUserId: string;
  isReply: boolean;
  onReply: (commentId: string) => void;
  onDelete: (commentId: string, commentText: string) => void;
}

/**
 * Get author initials for avatar fallback
 * Reused from ContentMetadataSidebar pattern
 */
function getAuthorInitials(firstName: string, lastName: string): string {
  return `${firstName.charAt(0)}${lastName.charAt(0)}`.toUpperCase();
}

export default function CommentItem({
  comment,
  currentUserId,
  isReply,
  onReply,
  onDelete,
}: CommentItemProps) {
  const authorName = `${comment.author.firstName} ${comment.author.lastName}`;
  const authorInitials = getAuthorInitials(
    comment.author.firstName,
    comment.author.lastName
  );
  const isOwner = comment.author._id === currentUserId;

  // Format dates for time element
  const createdAtDate =
    typeof comment.createdAt === 'string'
      ? new Date(comment.createdAt)
      : comment.createdAt;
  const isoDateTime = createdAtDate.toISOString();
  const relativeTime = formatRelativeTime(createdAtDate);

  return (
    <div className="flex gap-3 py-3">
      {/* Avatar */}
      <Avatar className="h-8 w-8 shrink-0
                       sm:h-10 sm:w-10">
        <AvatarFallback className="text-xs
                                 sm:text-sm">
          {authorInitials}
        </AvatarFallback>
      </Avatar>

      {/* Comment Content */}
      <div className="flex-1 min-w-0 space-y-2">
        {/* Header: Author and Timestamp */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-sm font-medium text-foreground
                         sm:text-base">
            {authorName}
          </span>
          <time
            dateTime={isoDateTime}
            className="text-xs text-muted-foreground
                     sm:text-sm"
          >
            {relativeTime}
          </time>
        </div>

        {/* Comment Text */}
        <p className="text-sm text-foreground whitespace-pre-wrap break-words
                    sm:text-base">
          {comment.text}
        </p>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 pt-1">
          {/* Reply Button - Only on parent comments */}
          {!isReply && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onReply(comment.id)}
              className="h-8 px-2 text-xs
                       sm:text-sm"
              aria-label="Reply to comment"
            >
              <Reply
                className="h-3 w-3 mr-1
                         sm:h-4 sm:w-4"
                aria-hidden="true"
              />
              Reply
            </Button>
          )}

          {/* Delete Button - Only for owner */}
          {isOwner && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onDelete(comment.id, comment.text)}
              className="h-8 px-2 text-xs text-destructive hover:text-destructive hover:bg-destructive/10
                       sm:text-sm"
              aria-label="Delete comment"
            >
              <Trash2
                className="h-3 w-3 mr-1
                         sm:h-4 sm:w-4"
                aria-hidden="true"
              />
              Delete
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
