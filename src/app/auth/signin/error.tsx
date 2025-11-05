/**
 * Sign In Page Error Boundary
 * Catches errors on sign in page and provides contextual recovery
 */

'use client';

import { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { AlertCircle } from 'lucide-react';

export default function SignInError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Sign in page error:', error);
  }, [error]);

  return (
    <div className="w-full">
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-6 w-6 text-destructive" aria-hidden="true" />
              <CardTitle>Failed to load sign in form</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Failed to load sign in form. Please check your connection and try again.
            </p>
            {process.env.NODE_ENV === 'development' && error && (
              <div className="rounded-md bg-muted p-3">
                <p className="text-xs font-mono text-destructive break-words">
                  {error.message}
                </p>
              </div>
            )}
            <Button
              onClick={reset}
              className="w-full"
            >
              Try Again
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
