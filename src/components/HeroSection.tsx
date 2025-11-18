/**
 * HeroSection Component
 * Hero presentation for the dashboard landing page
 * Server component - displays headline, description, and auth-based CTA
 */

import { LinkButton } from '@/components/ui/link-button';

interface HeroSectionProps {
  isAuthenticated: boolean;
}

export function HeroSection({ isAuthenticated }: HeroSectionProps) {
  return (
    <section className="w-full py-12
                        sm:py-16
                        lg:py-24">
      <div className="max-w-4xl mx-auto text-center space-y-6
                      sm:space-y-8">
        {/* Hero Text Content */}
        <h1 className="text-4xl font-bold text-gray-900 dark:text-white
                       sm:text-5xl
                       lg:text-6xl">
          Discover and Share Amazing Content
        </h1>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto
                      sm:text-xl
                      lg:text-2xl">
          FrontHub is your go-to platform to discover, learn, and contribute
          knowledge through presentations, PDFs, and curated resources.
          Join our community of learners and creators today.
        </p>
        {isAuthenticated && (
          <div className="pt-4
                          sm:pt-6">
            <LinkButton href="/submit" variant="secondary-pill" size="lg">
              Submit Content
            </LinkButton>
          </div>
        )}
      </div>
    </section>
  );
}
