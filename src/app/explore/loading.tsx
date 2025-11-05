/**
 * Explore Page Loading State
 * Displays filter section and content grid skeletons while data is being fetched
 */

import { Card, CardContent, CardHeader } from '@/components/ui/card';

function ContentCardSkeleton() {
  return (
    <div className="animate-pulse">
      <Card className="h-full flex flex-col">
        <div className="p-4 space-y-3 sm:p-6 sm:space-y-4">
          {/* Icon and title skeleton */}
          <div className="flex items-start gap-3 sm:gap-4">
            <div className="flex-shrink-0 mt-1 w-8 h-8 bg-muted rounded sm:w-10 sm:h-10" />
            <div className="flex-1 space-y-2">
              <div className="h-5 bg-muted rounded w-3/4 sm:h-6" />
              <div className="h-4 bg-muted rounded w-1/2 sm:h-5" />
            </div>
          </div>

          {/* Description skeleton */}
          <div className="space-y-2">
            <div className="h-4 bg-muted rounded w-full" />
            <div className="h-4 bg-muted rounded w-5/6" />
            <div className="h-4 bg-muted rounded w-4/6" />
          </div>
        </div>

        <CardContent className="flex-1 flex flex-col justify-end space-y-3 sm:space-y-4">
          {/* Author info skeleton */}
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="w-8 h-8 bg-muted rounded-full sm:w-9 sm:h-9" />
            <div className="flex-1 space-y-2">
              <div className="h-4 bg-muted rounded w-2/3 sm:h-5" />
              <div className="h-3 bg-muted rounded w-1/2 sm:h-4" />
            </div>
          </div>

          {/* Engagement metrics skeleton */}
          <div className="flex items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="w-4 h-4 bg-muted rounded sm:w-5 sm:h-5" />
              <div className="h-4 bg-muted rounded w-8 sm:h-5" />
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <div className="w-4 h-4 bg-muted rounded sm:w-5 sm:h-5" />
              <div className="h-4 bg-muted rounded w-8 sm:h-5" />
            </div>
          </div>

          {/* Tags skeleton */}
          <div className="flex flex-wrap gap-2">
            <div className="h-6 bg-muted rounded w-16 sm:h-7 sm:w-20" />
            <div className="h-6 bg-muted rounded w-20 sm:h-7 sm:w-24" />
            <div className="h-6 bg-muted rounded w-14 sm:h-7 sm:w-16" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ExploreLoading() {
  return (
    <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8">
      <div className="space-y-6 sm:space-y-8">
        {/* Page Header Skeleton */}
        <div className="space-y-2">
          <div className="h-9 bg-muted animate-pulse rounded w-64 sm:h-10" />
          <div className="h-5 bg-muted animate-pulse rounded w-full sm:h-6 lg:w-3/4" />
        </div>

        {/* Filter Section Skeleton */}
        <Card>
          <CardHeader>
            <div className="space-y-4">
              {/* Search Bar Skeleton */}
              <div className="h-10 bg-muted animate-pulse rounded w-full" />

              {/* Filters Row Skeleton */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="h-10 bg-muted animate-pulse rounded" />
                <div className="h-10 bg-muted animate-pulse rounded" />
                <div className="h-10 bg-muted animate-pulse rounded" />
                <div className="h-10 bg-muted animate-pulse rounded" />
              </div>

              {/* Sort and Clear Buttons Skeleton */}
              <div className="flex items-center justify-between gap-4">
                <div className="h-10 bg-muted animate-pulse rounded w-32" />
                <div className="h-10 bg-muted animate-pulse rounded w-24" />
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Results Count Skeleton */}
        <div className="h-6 bg-muted animate-pulse rounded w-40 sm:h-7" />

        {/* Content Grid Skeleton */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
          {Array.from({ length: 12 }).map((_, index) => (
            <ContentCardSkeleton key={`skeleton-${index}`} />
          ))}
        </div>

        {/* Load More Button Skeleton */}
        <div className="flex justify-center">
          <div className="h-10 bg-muted animate-pulse rounded w-40 sm:h-11 sm:w-48" />
        </div>
      </div>
    </div>
  );
}
