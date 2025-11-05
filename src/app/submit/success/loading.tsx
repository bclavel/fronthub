/**
 * Submit Success Page Loading State
 * Displays centered success card skeleton
 */

import { Card, CardContent, CardHeader } from '@/components/ui/card';

export default function SubmitSuccessLoading() {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12 lg:py-16">
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="w-full">
          <CardHeader className="text-center space-y-4">
            {/* Success Icon Skeleton */}
            <div className="flex justify-center">
              <div className="w-16 h-16 bg-muted animate-pulse rounded-full sm:w-20 sm:h-20" />
            </div>

            {/* Title Skeleton */}
            <div className="space-y-2">
              <div className="h-8 bg-muted animate-pulse rounded w-64 mx-auto sm:h-9" />
              <div className="h-5 bg-muted animate-pulse rounded w-80 mx-auto sm:h-6" />
            </div>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Content Preview Skeleton */}
            <div className="p-4 rounded-lg border space-y-3">
              <div className="h-6 bg-muted animate-pulse rounded w-3/4" />
              <div className="h-4 bg-muted animate-pulse rounded w-full" />
              <div className="h-4 bg-muted animate-pulse rounded w-5/6" />
              <div className="flex flex-wrap gap-2 mt-3">
                <div className="h-6 bg-muted animate-pulse rounded w-16" />
                <div className="h-6 bg-muted animate-pulse rounded w-20" />
                <div className="h-6 bg-muted animate-pulse rounded w-14" />
              </div>
            </div>

            {/* Action Buttons Skeleton */}
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
              <div className="h-10 bg-muted animate-pulse rounded w-full sm:w-40" />
              <div className="h-10 bg-muted animate-pulse rounded w-full sm:w-40" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
