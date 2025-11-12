/**
 * HeroSection Component
 * Hero presentation for the dashboard landing page
 * Server component - displays headline, description, and auth-based CTA
 */

import Link from 'next/link';
import { Button } from '@/components/ui/button';

interface HeroSectionProps {
  isAuthenticated: boolean;
}

export function HeroSection({ isAuthenticated }: HeroSectionProps) {
  return (
    <section className="w-full py-8
                        sm:py-12
                        lg:py-16">
      <div className="grid grid-cols-1 gap-8 items-center
                      lg:grid-cols-2 lg:gap-12">
        {/* Hero Text Content */}
        <div className="space-y-4
                        sm:space-y-6">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white
                         sm:text-4xl
                         lg:text-5xl">
            Discover and Share Amazing Content
          </h1>
          <p className="text-base text-gray-600 dark:text-gray-400
                        sm:text-lg
                        lg:text-xl">
            FrontHub is your go-to platform to discover, learn, and contribute
            knowledge through presentations, PDFs, and curated resources.
            Join our community of learners and creators today.
          </p>
          {isAuthenticated && (
            <div className="pt-2
                            sm:pt-4">
              <Button asChild size="lg">
                <Link href="/submit">
                  Submit Content
                </Link>
              </Button>
            </div>
          )}
        </div>

        {/* Hero Image Placeholder */}
        <div className="relative w-full aspect-video rounded-lg overflow-hidden
                        bg-gradient-to-br from-primary/10 via-primary/5 to-background
                        border border-border
                        sm:aspect-[4/3]
                        lg:aspect-square
                        flex items-center justify-center">
          <div className="text-center space-y-2 p-8">
            <div className="text-6xl">📚</div>
            <p className="text-sm text-muted-foreground">
              FrontHub Knowledge Platform
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
