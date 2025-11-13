/**
 * AuthPrompt Component
 * Authentication prompt for unauthenticated users
 * Client component - encourages signup with clear CTAs
 */

'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { LinkButton } from '@/components/ui/link-button';

export function AuthPrompt() {
  return (
    <section className="w-full py-8
                        sm:py-12
                        lg:py-16">
      <Card className="max-w-3xl mx-auto">
        <CardHeader className="text-center space-y-2
                               sm:space-y-3">
          <CardTitle className="text-2xl
                                sm:text-3xl">
            Join FrontHub to discover and share amazing content
          </CardTitle>
          <CardDescription className="text-base
                                      sm:text-lg">
            Browse amazing presentations, PDFs, and resources.
            Share your own knowledge and contribute to the community.
            Connect with fellow learners and creators.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4
                                sm:space-y-6">
          <div className="flex flex-col gap-3 items-center
                          sm:flex-row sm:justify-center sm:gap-4">
            <LinkButton href="/auth/signin" variant="outline" size="lg" className="w-full
                                                                      sm:w-auto">
              Sign In
            </LinkButton>
            <LinkButton href="/auth/signup" variant="secondary-pill" size="lg" className="w-full
                                                 sm:w-auto">
              Sign Up
            </LinkButton>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}
