/**
 * LoadMoreButton Component
 * Button for pagination with loading state and result counter
 */

'use client';

import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';

interface LoadMoreButtonProps {
  onClick: () => void;
  loading: boolean;
  currentCount: number;
  totalCount: number;
  hasMore: boolean;
}

/**
 * LoadMoreButton Component
 * Displays result counter and button to load more content
 */
export default function LoadMoreButton({
  onClick,
  loading,
  currentCount,
  totalCount,
  hasMore,
}: LoadMoreButtonProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      {/* Result counter */}
      <p className="text-sm text-muted-foreground">
        Showing {currentCount} of {totalCount} results
      </p>

      {/* Load More button or completion message */}
      {hasMore ? (
        <Button
          onClick={onClick}
          disabled={loading}
          variant="outline"
          size="lg"
          aria-label="Load more content"
          aria-busy={loading}
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
              Loading...
            </>
          ) : (
            'Load More'
          )}
        </Button>
      ) : (
        <p className="text-sm text-muted-foreground">
          No more results
        </p>
      )}
    </div>
  );
}
