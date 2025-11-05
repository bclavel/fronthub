/**
 * Content Detail Page Loading State
 * Displays full page skeleton with header, body, author info, and engagement metrics
 */

import { Card, CardContent, CardHeader } from '@/components/ui/card';

export default function ContentDetailLoading() {
  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl sm:px-6 sm:py-8 lg:px-8">
      <div className="space-y-6 sm:space-y-8">
        {/* Content Header Skeleton */}
        <Card>
          <CardHeader className="space-y-4">
            {/* Type Badge and Title Skeleton */}
            <div className="space-y-3">
              <div className="h-6 bg-muted animate-pulse rounded w-24" />
              <div className="h-8 bg-muted animate-pulse rounded w-full sm:h-10" />
              <div className="h-5 bg-muted animate-pulse rounded w-3/4 sm:h-6" />
            </div>

            {/* Author and Metadata Skeleton */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-muted animate-pulse rounded-full" />
                <div className="space-y-2">
                  <div className="h-4 bg-muted animate-pulse rounded w-32" />
                  <div className="h-3 bg-muted animate-pulse rounded w-24" />
                </div>
              </div>

              {/* Engagement Metrics Skeleton */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 bg-muted animate-pulse rounded" />
                  <div className="h-4 bg-muted animate-pulse rounded w-12" />
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 bg-muted animate-pulse rounded" />
                  <div className="h-4 bg-muted animate-pulse rounded w-12" />
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 bg-muted animate-pulse rounded" />
                  <div className="h-4 bg-muted animate-pulse rounded w-12" />
                </div>
              </div>
            </div>

            {/* Tags Skeleton */}
            <div className="flex flex-wrap gap-2">
              <div className="h-6 bg-muted animate-pulse rounded w-20" />
              <div className="h-6 bg-muted animate-pulse rounded w-24" />
              <div className="h-6 bg-muted animate-pulse rounded w-16" />
              <div className="h-6 bg-muted animate-pulse rounded w-28" />
            </div>
          </CardHeader>
        </Card>

        {/* Main Content Area Skeleton */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:gap-8">
          {/* Content Viewer Skeleton */}
          <div className="lg:col-span-2">
            <Card>
              <CardContent className="p-0">
                <div className="aspect-video bg-muted animate-pulse rounded-t-lg" />
                <div className="p-6 space-y-4">
                  <div className="h-6 bg-muted animate-pulse rounded w-full" />
                  <div className="h-4 bg-muted animate-pulse rounded w-full" />
                  <div className="h-4 bg-muted animate-pulse rounded w-5/6" />
                  <div className="h-4 bg-muted animate-pulse rounded w-4/6" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar Skeleton */}
          <div className="space-y-6">
            {/* Action Buttons Skeleton */}
            <Card>
              <CardHeader>
                <div className="h-6 bg-muted animate-pulse rounded w-24" />
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="h-10 bg-muted animate-pulse rounded w-full" />
                <div className="h-10 bg-muted animate-pulse rounded w-full" />
                <div className="h-10 bg-muted animate-pulse rounded w-full" />
              </CardContent>
            </Card>

            {/* Related Content Skeleton */}
            <Card>
              <CardHeader>
                <div className="h-6 bg-muted animate-pulse rounded w-36" />
              </CardHeader>
              <CardContent className="space-y-4">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="space-y-2">
                    <div className="h-5 bg-muted animate-pulse rounded w-full" />
                    <div className="h-4 bg-muted animate-pulse rounded w-5/6" />
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 bg-muted animate-pulse rounded-full" />
                      <div className="h-3 bg-muted animate-pulse rounded w-24" />
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Comments Section Skeleton */}
        <Card>
          <CardHeader>
            <div className="h-7 bg-muted animate-pulse rounded w-32" />
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Comment Input Skeleton */}
            <div className="space-y-3">
              <div className="h-24 bg-muted animate-pulse rounded w-full" />
              <div className="h-10 bg-muted animate-pulse rounded w-32" />
            </div>

            {/* Comments List Skeleton */}
            {[1, 2, 3].map((i) => (
              <div key={i} className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-muted animate-pulse rounded-full" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-muted animate-pulse rounded w-32" />
                    <div className="h-4 bg-muted animate-pulse rounded w-full" />
                    <div className="h-4 bg-muted animate-pulse rounded w-5/6" />
                    <div className="h-3 bg-muted animate-pulse rounded w-20" />
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
