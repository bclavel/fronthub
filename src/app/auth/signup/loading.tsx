/**
 * Sign Up Page Loading State
 * Displays registration form skeleton while page loads
 */

export default function SignUpLoading() {
  return (
    <div className="w-full">
      {/* Page Header Skeleton */}
      <div className="mb-6 text-center sm:mb-8">
        <div className="h-8 bg-muted animate-pulse rounded w-64 mx-auto sm:h-9" />
      </div>

      {/* Form Skeleton */}
      <div className="space-y-4 sm:space-y-6">
        {/* Name Field Skeleton */}
        <div className="space-y-2">
          <div className="h-5 bg-muted animate-pulse rounded w-16" />
          <div className="h-10 bg-muted animate-pulse rounded w-full" />
        </div>

        {/* Email Field Skeleton */}
        <div className="space-y-2">
          <div className="h-5 bg-muted animate-pulse rounded w-16" />
          <div className="h-10 bg-muted animate-pulse rounded w-full" />
        </div>

        {/* Password Field Skeleton */}
        <div className="space-y-2">
          <div className="h-5 bg-muted animate-pulse rounded w-20" />
          <div className="h-10 bg-muted animate-pulse rounded w-full" />
        </div>

        {/* Confirm Password Field Skeleton */}
        <div className="space-y-2">
          <div className="h-5 bg-muted animate-pulse rounded w-32" />
          <div className="h-10 bg-muted animate-pulse rounded w-full" />
        </div>

        {/* Submit Button Skeleton */}
        <div className="h-10 bg-muted animate-pulse rounded w-full" />
      </div>

      {/* Footer Link Skeleton */}
      <div className="mt-6 text-center sm:mt-8">
        <div className="h-5 bg-muted animate-pulse rounded w-56 mx-auto" />
      </div>
    </div>
  );
}
