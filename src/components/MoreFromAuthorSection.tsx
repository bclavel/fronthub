/**
 * MoreFromAuthorSection Component
 * Displays more content from the same author
 * Shows loading skeleton during fetch and empty state when author has no other content
 * Supports context-aware sorting with currentContentId
 */

'use client';

import { useEffect, useState } from 'react';
import { FileText } from 'lucide-react';
import ContentCard from '@/components/ContentCard';
import EmptyState from '@/components/EmptyState';
import { IContent } from '@/lib/models/Content';

interface MoreFromAuthorSectionProps {
  authorId: string;
  currentContentId?: string;
  title?: string;
}

export default function MoreFromAuthorSection({
  authorId,
  currentContentId,
  title = 'More from this Author',
}: MoreFromAuthorSectionProps) {
  const [authorContent, setAuthorContent] = useState<IContent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    async function fetchAuthorContent() {
      try {
        setIsLoading(true);
        setError(null);

        // Build URL with optional currentContentId query param
        const url = currentContentId
          ? `/api/content/author/${authorId}?currentContentId=${currentContentId}`
          : `/api/content/author/${authorId}`;

        const response = await fetch(url);

        if (!response.ok) {
          throw new Error('Failed to fetch author content');
        }

        const result = await response.json();

        if (result.success && result.data?.content) {
          setAuthorContent(result.data.content);
        } else {
          setAuthorContent([]);
        }
      } catch (err) {
        console.error('Error fetching author content:', err);
        setError(err instanceof Error ? err.message : 'Unknown error');
        setAuthorContent([]);
      } finally {
        setIsLoading(false);
      }
    }

    fetchAuthorContent();
  }, [authorId, currentContentId]);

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
          {title}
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

  // Show empty state when author has no content
  if (!authorContent || authorContent.length === 0) {
    return (
      <section className="mt-8
                          sm:mt-10
                          lg:mt-12">
        <h2 className="text-xl font-semibold mb-4
                       sm:text-2xl sm:mb-6">
          {title}
        </h2>
        <EmptyState
          title="No Other Content from this Author"
          description="This author has not submitted any other content yet. Check back later for more contributions."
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
  const displayContent = authorContent.slice(0, isDesktop ? 6 : 4);

  return (
    <section className="mt-8
                        sm:mt-10
                        lg:mt-12">
      <h2 className="text-xl font-semibold mb-4
                     sm:text-2xl sm:mb-6">
        {title}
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
