/**
 * LikeButton Component
 * Interactive button for liking/unliking content with optimistic UI updates
 * Follows ContentMetadataSidebar patterns for loading states and error handling
 */

'use client';

import { useState } from 'react';
import { Hand, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface LikeButtonProps {
  contentId: string;
  initialLikeCount: number;
  initialIsLiked: boolean;
}

export function LikeButton({
  contentId,
  initialLikeCount,
  initialIsLiked,
}: LikeButtonProps) {
  const [isLiked, setIsLiked] = useState(initialIsLiked);
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleLikeToggle = async () => {
    // Store previous state for rollback on error
    const previousIsLiked = isLiked;
    const previousLikeCount = likeCount;

    // Optimistic update: immediately toggle state
    setIsLiked(!isLiked);
    setLikeCount(isLiked ? likeCount - 1 : likeCount + 1);
    setError(null);
    setIsLoading(true);

    try {
      // Make API call
      const method = isLiked ? 'DELETE' : 'POST';
      const response = await fetch(`/api/content/${contentId}/like`, {
        method,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update like');
      }

      // On success, update with actual server data
      setLikeCount(data.likeCount);
      setIsLiked(data.isLiked);
    } catch (err) {
      // Rollback optimistic update on error
      setIsLiked(previousIsLiked);
      setLikeCount(previousLikeCount);
      setError(err instanceof Error ? err.message : 'Failed to update like');
      console.error('Like toggle error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center gap-2">
      <Button
        onClick={handleLikeToggle}
        disabled={isLoading}
        variant="ghost"
        size="icon"
        className="h-10 w-10
                   sm:h-12 sm:w-12
                   focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        aria-label={isLiked ? 'Unlike this content' : 'Like this content'}
        aria-pressed={isLiked}
      >
        {isLoading ? (
          <Loader2
            className="h-5 w-5 animate-spin text-muted-foreground
                       sm:h-6 sm:w-6"
            aria-hidden="true"
          />
        ) : (
          <Hand
            className={cn(
              'h-5 w-5 transition-colors',
              'sm:h-6 sm:w-6',
              isLiked
                ? 'fill-primary text-primary'
                : 'text-muted-foreground hover:text-foreground'
            )}
            aria-hidden="true"
          />
        )}
      </Button>

      <div className="flex flex-col items-center">
        <span className="text-xl font-bold
                       sm:text-2xl">
          {likeCount}
        </span>
        <span className="text-xs text-muted-foreground
                       sm:text-sm">
          Likes
        </span>
      </div>

      {error && (
        <span className="text-xs text-destructive
                       sm:text-sm"
              role="alert">
          {error}
        </span>
      )}
    </div>
  );
}
