/**
 * Profile Page Loading State
 * Displays skeleton loaders while profile data is being fetched
 */

import { Card, CardContent, CardHeader } from '@/components/ui/card';

export default function ProfileLoading() {
  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl sm:px-6 sm:py-8 lg:px-8">
      {/* Profile Header Skeleton */}
      <div className="mb-6 sm:mb-8">
        <Card>
          <CardHeader>
            <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
              {/* Avatar Skeleton */}
              <div className="h-20 w-20 rounded-full bg-muted animate-pulse sm:h-24 sm:w-24" />

              {/* User Info Skeleton */}
              <div className="flex-1 space-y-3">
                <div className="h-8 w-48 bg-muted animate-pulse rounded" />
                <div className="flex gap-4">
                  <div className="h-5 w-32 bg-muted animate-pulse rounded" />
                  <div className="h-5 w-24 bg-muted animate-pulse rounded" />
                </div>
              </div>
            </div>
          </CardHeader>
        </Card>
      </div>

      {/* Content Section Skeleton */}
      <div>
        <div className="h-7 w-32 bg-muted animate-pulse rounded mb-4 sm:h-8 sm:w-40 sm:mb-6" />

        {/* Content List Skeleton */}
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Card key={i}>
              <CardHeader>
                <div className="flex gap-4">
                  <div className="h-7 w-7 bg-muted animate-pulse rounded" />
                  <div className="flex-1 space-y-2">
                    <div className="h-6 w-3/4 bg-muted animate-pulse rounded" />
                    <div className="h-4 w-full bg-muted animate-pulse rounded" />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center gap-3 mb-3">
                  <div className="h-9 w-9 rounded-full bg-muted animate-pulse" />
                  <div className="space-y-2">
                    <div className="h-4 w-32 bg-muted animate-pulse rounded" />
                    <div className="h-3 w-24 bg-muted animate-pulse rounded" />
                  </div>
                </div>
                <div className="flex gap-4">
                  <div className="h-5 w-16 bg-muted animate-pulse rounded" />
                  <div className="h-5 w-16 bg-muted animate-pulse rounded" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
