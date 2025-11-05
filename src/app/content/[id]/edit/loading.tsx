/**
 * Content Edit Page Loading State
 * Displays form skeleton matching edit form structure
 */

import { Card, CardContent, CardHeader } from '@/components/ui/card';

export default function ContentEditLoading() {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12 lg:py-16">
      {/* Page Header Skeleton */}
      <div className="mb-6 text-center sm:mb-8">
        <div className="h-8 bg-muted animate-pulse rounded w-48 mx-auto mb-2 sm:h-9" />
        <div className="h-5 bg-muted animate-pulse rounded w-64 mx-auto sm:h-6" />
      </div>

      {/* Form Skeleton */}
      <Card>
        <CardHeader>
          <div className="h-6 bg-muted animate-pulse rounded w-32" />
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Title Field Skeleton */}
          <div className="space-y-2">
            <div className="h-5 bg-muted animate-pulse rounded w-24" />
            <div className="h-10 bg-muted animate-pulse rounded w-full" />
          </div>

          {/* Description Field Skeleton */}
          <div className="space-y-2">
            <div className="h-5 bg-muted animate-pulse rounded w-32" />
            <div className="h-32 bg-muted animate-pulse rounded w-full" />
          </div>

          {/* File/URL Field Skeleton */}
          <div className="space-y-2">
            <div className="h-5 bg-muted animate-pulse rounded w-28" />
            <div className="h-20 bg-muted animate-pulse rounded w-full" />
            <div className="h-4 bg-muted animate-pulse rounded w-48" />
          </div>

          {/* Tags Field Skeleton */}
          <div className="space-y-2">
            <div className="h-5 bg-muted animate-pulse rounded w-20" />
            <div className="h-10 bg-muted animate-pulse rounded w-full" />
            <div className="flex flex-wrap gap-2 mt-2">
              <div className="h-7 bg-muted animate-pulse rounded w-20" />
              <div className="h-7 bg-muted animate-pulse rounded w-24" />
              <div className="h-7 bg-muted animate-pulse rounded w-16" />
            </div>
          </div>

          {/* Action Buttons Skeleton */}
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-between">
            <div className="h-10 bg-muted animate-pulse rounded w-full sm:w-32" />
            <div className="flex gap-3">
              <div className="h-10 bg-muted animate-pulse rounded w-24" />
              <div className="h-10 bg-muted animate-pulse rounded flex-1 sm:w-32" />
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
