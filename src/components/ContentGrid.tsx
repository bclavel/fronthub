/**
 * ContentGrid Component
 * Displays a responsive grid of content cards with loading and empty states
 */

import ContentCard from '@/components/ContentCard';
import EmptyState from '@/components/EmptyState';
import { IContent } from '@/lib/models/Content';
import { Card, CardContent } from '@/components/ui/card';

interface ContentGridProps {
  content: IContent[];
  loading?: boolean;
  emptyStateConfig?: {
    title: string;
    description: string;
    actionLabel?: string;
    actionHref?: string;
    onAction?: () => void;
  };
}

/**
 * ContentCardSkeleton Component
 * Skeleton loader matching ContentCard layout
 */
function ContentCardSkeleton() {
  return (
    <div
      data-testid="content-card-skeleton"
      className="animate-pulse"
    >
      <Card className="h-full flex flex-col">
        <div className="p-4 space-y-3
                        sm:p-6 sm:space-y-4">
          {/* Icon and title skeleton */}
          <div className="flex items-start gap-3
                          sm:gap-4">
            <div className="flex-shrink-0 mt-1 w-8 h-8 bg-gray-300 dark:bg-gray-700 rounded
                            sm:w-10 sm:h-10" />
            <div className="flex-1 space-y-2">
              <div className="h-5 bg-gray-300 dark:bg-gray-700 rounded w-3/4
                              sm:h-6" />
              <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/2
                              sm:h-5" />
            </div>
          </div>

          {/* Description skeleton */}
          <div className="space-y-2">
            <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-full" />
            <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-5/6" />
            <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-4/6" />
          </div>
        </div>

        <CardContent className="flex-1 flex flex-col justify-end space-y-3
                                sm:space-y-4">
          {/* Author info skeleton */}
          <div className="flex items-center gap-2
                          sm:gap-3">
            <div className="w-8 h-8 bg-gray-300 dark:bg-gray-700 rounded-full
                            sm:w-9 sm:h-9" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-2/3
                              sm:h-5" />
              <div className="h-3 bg-gray-300 dark:bg-gray-700 rounded w-1/2
                              sm:h-4" />
            </div>
          </div>

          {/* Engagement metrics skeleton */}
          <div className="flex items-center gap-4
                          sm:gap-6">
            <div className="flex items-center gap-1.5
                            sm:gap-2">
              <div className="w-4 h-4 bg-gray-300 dark:bg-gray-700 rounded
                              sm:w-5 sm:h-5" />
              <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-8
                              sm:h-5" />
            </div>
            <div className="flex items-center gap-1.5
                            sm:gap-2">
              <div className="w-4 h-4 bg-gray-300 dark:bg-gray-700 rounded
                              sm:w-5 sm:h-5" />
              <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-8
                              sm:h-5" />
            </div>
          </div>

          {/* Tags skeleton */}
          <div className="flex flex-wrap gap-2">
            <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-16
                            sm:h-7 sm:w-20" />
            <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-20
                            sm:h-7 sm:w-24" />
            <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-14
                            sm:h-7 sm:w-16" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

/**
 * ContentGrid Component
 * Main component for displaying content in a responsive grid
 */
export default function ContentGrid({
  content,
  loading = false,
  emptyStateConfig,
}: ContentGridProps) {
  // Show skeleton loaders when loading
  if (loading) {
    return (
      <div className="grid grid-cols-1 gap-4
                      sm:grid-cols-2 sm:gap-6
                      lg:grid-cols-3">
        {Array.from({ length: 12 }).map((_, index) => (
          <ContentCardSkeleton key={`skeleton-${index}`} />
        ))}
      </div>
    );
  }

  // Show empty state when no content and not loading
  if (content.length === 0 && emptyStateConfig) {
    return <EmptyState {...emptyStateConfig} />;
  }

  // Render content grid
  return (
    <div className="grid grid-cols-1 gap-4
                    sm:grid-cols-2 sm:gap-6
                    lg:grid-cols-3">
      {content.map((item) => (
        <ContentCard key={String(item._id)} content={item} />
      ))}
    </div>
  );
}
