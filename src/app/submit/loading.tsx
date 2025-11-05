/**
 * Submit Page Loading State
 * Displays form skeleton matching submission form structure
 */

export default function SubmitLoading() {
  return (
    <div className="container mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12 lg:py-16">
      {/* Page Header Skeleton */}
      <div className="mb-6 text-center sm:mb-8">
        <div className="h-8 bg-muted animate-pulse rounded w-56 mx-auto mb-2 sm:h-9" />
        <div className="h-5 bg-muted animate-pulse rounded w-80 mx-auto sm:h-6" />
      </div>

      {/* Form Skeleton */}
      <div className="space-y-6">
        {/* Title Field Skeleton */}
        <div className="space-y-2">
          <div className="h-5 bg-muted animate-pulse rounded w-32" />
          <div className="h-10 bg-muted animate-pulse rounded w-full" />
          <div className="h-4 bg-muted animate-pulse rounded w-64" />
        </div>

        {/* Description Field Skeleton */}
        <div className="space-y-2">
          <div className="h-5 bg-muted animate-pulse rounded w-40" />
          <div className="h-28 bg-muted animate-pulse rounded w-full sm:h-32" />
        </div>

        {/* File Upload Field Skeleton */}
        <div className="space-y-2">
          <div className="h-5 bg-muted animate-pulse rounded w-28" />
          <div className="h-32 bg-muted animate-pulse rounded w-full border-2 border-dashed border-muted-foreground/20" />
        </div>

        {/* Divider Skeleton */}
        <div className="relative py-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t" />
          </div>
          <div className="relative flex justify-center">
            <div className="h-5 bg-background px-2 w-12 bg-muted animate-pulse rounded" />
          </div>
        </div>

        {/* External URL Field Skeleton */}
        <div className="space-y-2">
          <div className="h-5 bg-muted animate-pulse rounded w-32" />
          <div className="h-10 bg-muted animate-pulse rounded w-full" />
          <div className="h-4 bg-muted animate-pulse rounded w-72" />
        </div>

        {/* Tags Field Skeleton */}
        <div className="space-y-2">
          <div className="h-5 bg-muted animate-pulse rounded w-28" />
          <div className="h-10 bg-muted animate-pulse rounded w-full" />
          <div className="h-4 bg-muted animate-pulse rounded w-56" />
        </div>

        {/* Submit Button Skeleton */}
        <div className="h-10 bg-muted animate-pulse rounded w-full" />
      </div>
    </div>
  );
}
