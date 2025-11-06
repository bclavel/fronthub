/**
 * Analytics Dashboard Error Boundary
 * Error state displayed when analytics data fetch fails
 */

'use client';

import { useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';

interface AnalyticsErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function AnalyticsError({ error, reset }: AnalyticsErrorProps) {
  useEffect(() => {
    // Log error to console for debugging
    console.error('Analytics page error:', error);
  }, [error]);

  return (
    <div className="container mx-auto max-w-7xl">
      <Card className="border-destructive">
        <CardHeader>
          <div className="flex items-center gap-3">
            <AlertCircle className="h-8 w-8 text-destructive
                                   sm:h-10 sm:w-10"
                         aria-hidden="true" />
            <div>
              <CardTitle className="text-xl text-destructive
                                  sm:text-2xl">
                Something Went Wrong
              </CardTitle>
              <CardDescription className="text-sm
                                         sm:text-base">
                An error occurred while loading the analytics dashboard
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground
                      sm:text-base">
            We encountered an unexpected error. Please try again.
          </p>
          {error.message && (
            <div className="p-3 bg-muted rounded text-xs font-mono
                          sm:p-4 sm:text-sm">
              {error.message}
            </div>
          )}
          <div className="flex gap-3">
            <Button onClick={reset} variant="default">
              Try Again
            </Button>
            <Button onClick={() => window.location.href = '/'} variant="outline">
              Go Home
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
