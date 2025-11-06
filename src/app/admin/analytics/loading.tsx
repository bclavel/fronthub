/**
 * Analytics Dashboard Loading State
 * Skeleton loader displayed while analytics data is being fetched
 */

import { Card, CardContent, CardHeader } from '@/components/ui/card';

export default function AnalyticsLoading() {
  return (
    <div className="container mx-auto max-w-7xl">
      <div className="space-y-6
                      sm:space-y-8
                      lg:space-y-10">
        {/* Overview Metrics Skeleton */}
        <section>
          <div className="h-6 w-32 bg-muted rounded mb-4 animate-pulse
                          sm:h-7 sm:w-40 sm:mb-5
                          lg:h-8 lg:w-48 lg:mb-6" />
          <div className="grid grid-cols-1 gap-4
                          sm:gap-5
                          md:grid-cols-2
                          lg:gap-6">
            {[1, 2].map((i) => (
              <Card key={i}>
                <CardHeader className="pb-2">
                  <div className="h-4 w-24 bg-muted rounded animate-pulse
                                sm:h-5 sm:w-32" />
                </CardHeader>
                <CardContent>
                  <div className="h-8 w-20 bg-muted rounded animate-pulse
                                sm:h-10 sm:w-24
                                lg:h-12 lg:w-28" />
                </CardContent>
              </Card>
            ))}
          </div>
        </section>

        {/* Popular Tags Skeleton */}
        <section>
          <Card>
            <CardHeader>
              <div className="h-6 w-32 bg-muted rounded mb-2 animate-pulse
                            sm:h-7 sm:w-40" />
              <div className="h-4 w-48 bg-muted rounded animate-pulse
                            sm:h-5 sm:w-56" />
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2
                            sm:gap-3">
                {[1, 2, 3, 4, 5, 6].map((i) => (
                  <div
                    key={i}
                    className="h-6 w-24 bg-muted rounded-full animate-pulse
                             sm:h-7 sm:w-28"
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Chart Skeleton */}
        <section>
          <Card>
            <CardHeader>
              <div className="h-6 w-48 bg-muted rounded mb-2 animate-pulse
                            sm:h-7 sm:w-56" />
              <div className="h-4 w-64 bg-muted rounded animate-pulse
                            sm:h-5 sm:w-72" />
            </CardHeader>
            <CardContent>
              <div className="w-full h-[300px] bg-muted rounded animate-pulse
                            sm:h-[350px]
                            lg:h-[400px]" />
            </CardContent>
          </Card>
        </section>

        {/* Downloads Table Skeleton */}
        <section>
          <Card>
            <CardHeader>
              <div className="flex flex-col gap-4
                            sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-2">
                  <div className="h-6 w-48 bg-muted rounded animate-pulse
                                sm:h-7 sm:w-56" />
                  <div className="h-4 w-64 bg-muted rounded animate-pulse
                                sm:h-5 sm:w-72" />
                </div>
                <div className="h-10 w-full bg-muted rounded animate-pulse
                              sm:w-48" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-12 bg-muted rounded animate-pulse" />
                ))}
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  );
}
