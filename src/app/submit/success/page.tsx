/**
 * Success Confirmation Page
 * Displays confirmation after successful content submission
 * Provides CTAs to submit more content or view the detail page
 */

'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

function SuccessContent() {
  const searchParams = useSearchParams();
  const contentId = searchParams.get('id');

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8
                    sm:px-6 sm:py-12
                    lg:py-16">
      <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6
                      sm:p-8
                      lg:p-10">
        <div className="flex flex-col items-center text-center space-y-4
                        sm:space-y-6">
          <div className="rounded-full bg-green-100 dark:bg-green-900/20 p-3
                          sm:p-4">
            <CheckCircle2 className="h-12 w-12 text-green-600 dark:text-green-400
                                     sm:h-16 sm:w-16"
                          aria-hidden="true" />
          </div>

          <div className="space-y-2
                          sm:space-y-3">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white
                           sm:text-3xl">
              Content Submitted Successfully!
            </h1>
            <p className="text-sm text-gray-600 dark:text-gray-400
                          sm:text-base">
              Your content has been added to FrontHub and is now available to the team.
            </p>
          </div>

          <div className="flex flex-col gap-3 w-full
                          sm:flex-row sm:justify-center sm:gap-4
                          lg:w-auto">
            <Button
              asChild
              variant="default"
              className="w-full
                         sm:w-auto"
            >
              <Link href="/submit">
                Submit New Content
              </Link>
            </Button>

            {contentId && (
              <Button
                asChild
                variant="outline"
                className="w-full
                           sm:w-auto"
              >
                <Link href={`/content/${contentId}`}>
                  View Detail Page
                </Link>
              </Button>
            )}
          </div>

          <div className="pt-4 border-t w-full
                          sm:pt-6">
            <Link
              href="/"
              className="text-sm text-primary hover:underline focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded
                         sm:text-base"
            >
              Return to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={
      <div className="container mx-auto max-w-2xl px-4 py-8
                      sm:px-6 sm:py-12">
        <div className="rounded-lg border bg-card text-card-foreground shadow-sm p-6
                        sm:p-8">
          <p className="text-center text-muted-foreground">Loading...</p>
        </div>
      </div>
    }>
      <SuccessContent />
    </Suspense>
  );
}
