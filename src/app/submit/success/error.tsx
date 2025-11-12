/**
 * Submit Success Page Error Boundary
 * Catches errors on success page and provides contextual recovery
 */

'use client';

import { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LinkButton } from '@/components/ui/link-button';
import { AlertCircle } from 'lucide-react';

export default function SubmitSuccessError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Submit success page error:', error);
  }, [error]);

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-12 lg:py-16">
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="w-full">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-6 w-6 text-destructive" aria-hidden="true" />
              <CardTitle>Failed to load confirmation</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Failed to load confirmation page. Your submission may still have been saved successfully.
            </p>
            {process.env.NODE_ENV === 'development' && error && (
              <div className="rounded-md bg-muted p-3">
                <p className="text-xs font-mono text-destructive break-words">
                  {error.message}
                </p>
              </div>
            )}
            <div className="flex flex-col gap-2 sm:flex-row">
              <Button
                onClick={reset}
                className="flex-1"
              >
                Try Again
              </Button>
              <LinkButton
                href="/profile"
                variant="outline"
                className="flex-1"
              >
                View My Content
              </LinkButton>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
