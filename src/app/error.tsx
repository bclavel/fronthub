/**
 * Global Error Boundary
 * Catches unhandled errors across entire app
 * Provides user-friendly error message with recovery actions
 * Shows technical details in development mode only
 */

'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const router = useRouter();

  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex items-center gap-2">
            <AlertCircle className="h-6 w-6 text-destructive" aria-hidden="true" />
            <CardTitle>Something went wrong!</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            {process.env.NODE_ENV === 'development'
              ? error.message
              : 'Something went wrong. Please try again.'}
          </p>
          {process.env.NODE_ENV === 'development' && error.stack && (
            <div className="rounded-md bg-muted p-3 max-h-40 overflow-y-auto">
              <p className="text-xs font-mono text-destructive break-words whitespace-pre-wrap">
                {error.stack}
              </p>
            </div>
          )}
          <div className="flex flex-col gap-2">
            <Button
              onClick={reset}
              className="w-full"
            >
              Try Again
            </Button>
            <Button
              onClick={() => router.push('/dashboard')}
              variant="outline"
              className="w-full"
            >
              Go to Dashboard
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
