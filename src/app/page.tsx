/**
 * Dashboard Landing Page
 * Main page displaying latest and popular content
 * Shows hero section with auth-based CTAs and content grids for authenticated users
 */

import { Metadata } from 'next';
import Link from 'next/link';
import { FileText } from 'lucide-react';
import { getCurrentUser } from '@/lib/auth/session';
import { getLatestContent, getPopularContent } from '@/lib/utils/dashboard';
import { HeroSection } from '@/components/HeroSection';
import ContentCard from '@/components/ContentCard';
import EmptyState from '@/components/EmptyState';
import { AuthPrompt } from '@/components/AuthPrompt';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
  title: 'FrontHub - Discover and Share Amazing Content',
  description:
    'Browse the latest and most popular presentations, PDFs, and resources shared by the FrontHub community',
  openGraph: {
    title: 'FrontHub - Discover and Share Amazing Content',
    description:
      'Browse the latest and most popular presentations, PDFs, and resources shared by the FrontHub community',
    type: 'website',
  },
};

export default async function DashboardPage() {
  const user = await getCurrentUser();
  const isAuthenticated = !!user;

  // Fetch content data in parallel for authenticated users
  let latestContent: any[] = [];
  let popularContent: any[] = [];

  if (isAuthenticated) {
    [latestContent, popularContent] = await Promise.all([
      getLatestContent(),
      getPopularContent(),
    ]);
  }

  return (
    <div className="container mx-auto px-4 py-8
                    sm:px-6
                    lg:px-8">
      <div className="space-y-6
                      sm:space-y-8
                      lg:space-y-12">
        {/* Hero Section */}
        <HeroSection isAuthenticated={isAuthenticated} />

        {/* Content Sections for Authenticated Users */}
        {isAuthenticated ? (
          <>
            {/* Latest Content Section */}
            <section className="space-y-4
                              sm:space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white
                           sm:text-3xl">
                Latest Content
              </h2>

              {latestContent.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 gap-4
                                sm:grid-cols-2 sm:gap-6
                                lg:grid-cols-3">
                    {latestContent.map((content) => (
                      <ContentCard key={content._id} content={content} />
                    ))}
                  </div>

                  <div className="flex justify-center pt-4
                                sm:pt-6">
                    <Button asChild variant="outline" size="lg">
                      <Link href="/explore">Explore More</Link>
                    </Button>
                  </div>
                </>
              ) : (
                <EmptyState
                  title="No content available yet"
                  description="Be the first to submit amazing content to FrontHub!"
                  actionLabel="Submit Content"
                  actionHref="/submit"
                  icon={<FileText className="h-12 w-12 sm:h-16 sm:w-16" />}
                />
              )}
            </section>

            {/* Popular Content Section */}
            <section className="space-y-4
                              sm:space-y-6">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white
                           sm:text-3xl">
                Popular Content
              </h2>

              {popularContent.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 gap-4
                                sm:grid-cols-2 sm:gap-6">
                    {popularContent.map((content) => (
                      <ContentCard key={content._id} content={content} />
                    ))}
                  </div>

                  <div className="flex justify-center pt-4
                                sm:pt-6">
                    <Button asChild variant="outline" size="lg">
                      <Link href="/explore">Explore More</Link>
                    </Button>
                  </div>
                </>
              ) : (
                <EmptyState
                  title="No popular content yet"
                  description="Check back soon for trending content from the community!"
                  icon={<FileText className="h-12 w-12 sm:h-16 sm:w-16" />}
                />
              )}
            </section>
          </>
        ) : (
          /* Authentication Prompt for Unauthenticated Users */
          <AuthPrompt />
        )}
      </div>
    </div>
  );
}
