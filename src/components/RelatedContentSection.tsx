/**
 * RelatedContentSection Component
 * Displays related content based on shared tags
 * Shows loading skeleton during fetch and empty state when no recommendations
 */

'use client';

import { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import ContentCard from '@/components/ContentCard';
import EmptyState from '@/components/EmptyState';
import { IContent } from '@/lib/models/Content';

interface RelatedContentSectionProps {
  contentId: string;
}

export default function RelatedContentSection({ contentId }: RelatedContentSectionProps) {
  const [relatedContent, setRelatedContent] = useState<IContent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    async function fetchRelatedContent() {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch(`/api/content/${contentId}/related`);

        if (!response.ok) {
          throw new Error('Failed to fetch related content');
        }

        const result = await response.json();

        if (result.success && result.data?.related) {
          setRelatedContent(result.data.related);
        } else {
          setRelatedContent([]);
        }
      } catch (err) {
        console.error('Error fetching related content:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        setRelatedContent([]);
      } finally {
        setIsLoading(false);
      }
    }

    fetchRelatedContent();
  }, [contentId]);

  useEffect(() => {
    const checkDesktop = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };

    checkDesktop();
    window.addEventListener('resize', checkDesktop);

    return () => window.removeEventListener('resize', checkDesktop);
  }, []);

  // Show loading skeleton
  if (isLoading) {
    return (
      <section className="mt-8
                          sm:mt-10
                          lg:mt-12">
        <h2 className="text-xl font-semibold mb-4
                       sm:text-2xl sm:mb-6">
          Related Content
        </h2>
        <div className="grid grid-cols-2 gap-4
                        sm:gap-6
                        lg:grid-cols-3">
          {[...Array(6)].map((_, index) => (
            <div
              key={index}
              className="h-64 bg-muted rounded-lg animate-pulse
                         sm:h-72
                         lg:h-80"
              aria-hidden="true"
            />
          ))}
        </div>
      </section>
    );
  }

  // Show empty state when no content
  if (!relatedContent || relatedContent.length === 0) {
    return (
      <section className="mt-8
                          sm:mt-10
                          lg:mt-12">
        <h2 className="text-xl font-semibold mb-4
                       sm:text-2xl sm:mb-6">
          Related Content
        </h2>
        <EmptyState
          title="No Related Content Found"
          description="There are no related items available at this time. Check back later for recommendations."
          icon={
            <FileText className="h-12 w-12
                                sm:h-16 sm:w-16"
                      aria-hidden="true" />
          }
        />
      </section>
    );
  }

  // Limit items: 6 on desktop, 4 on mobile
  const displayContent = relatedContent.slice(0, isDesktop ? 6 : 4);

  return (
    <section className="mt-8
                        sm:mt-10
                        lg:mt-12">
      <h2 className="text-xl font-semibold mb-4
                     sm:text-2xl sm:mb-6">
        Related Content
      </h2>
      <div className="grid grid-cols-2 gap-4
                      sm:gap-6
                      lg:grid-cols-3">
        {displayContent.map((content) => (
          <ContentCard key={content._id.toString()} content={content} />
        ))}
      </div>
    </section>
  );
}
