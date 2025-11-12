/**
 * Content Detail Page Error Boundary
 * Catches errors on content detail page and provides contextual recovery
 */

'use client';

import { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { LinkButton } from '@/components/ui/link-button';
import { AlertCircle } from 'lucide-react';

export default function ContentDetailError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Content detail page error:', error);
  }, [error]);

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl sm:px-6 sm:py-8 lg:px-8">
      <div className="flex items-center justify-center min-h-[60vh]">
        <Card className="w-full max-w-md">
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertCircle className="h-6 w-6 text-destructive" aria-hidden="true" />
              <CardTitle>Failed to load content</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Failed to load content details. This content may not exist or you may not have permission to view it.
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
                href="/explore"
                variant="outline"
                className="flex-1"
              >
                Browse Content
              </LinkButton>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
