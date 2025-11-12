/**
 * Explore Page
 * Browse, search, and filter all published content
 * Server Component with authentication and initial data fetching
 */

import { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth/session';
import { parseExploreFilters, buildExploreUrl } from '@/lib/utils/urlParams';
import ExplorePageClient from '@/components/ExplorePageClient';
import { AuthPrompt } from '@/components/AuthPrompt';
import { ExploreContentResponse } from '@/types/explore';

export const metadata: Metadata = {
  title: 'Explore FrontHub Content',
  description: 'Browse, search, and filter presentations, PDFs, and resources',
  openGraph: {
    title: 'Explore FrontHub Content',
    description: 'Browse, search, and filter presentations, PDFs, and resources',
    type: 'website',
  },
};

interface ExplorePageProps {
  searchParams: Promise<{
    search?: string;
    types?: string;
    tags?: string;
    author?: string;
    dateFrom?: string;
    dateTo?: string;
    sort?: string;
    page?: string;
  }>;
}

/**
 * Fetch initial content from API with filters
 */
async function fetchInitialContent(queryString: string): Promise<ExploreContentResponse> {
  try {
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000';
    const url = `${baseUrl}/api/content/explore${queryString ? `?${queryString}` : ''}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
      cache: 'no-store', // Always fetch fresh data
    });

    if (!response.ok) {
      console.error('Failed to fetch initial content:', response.statusText);
      return {
        content: [],
        pagination: {
          page: 1,
          limit: 12,
          total: 0,
          totalPages: 0,
          hasMore: false,
        },
      };
    }

    const result = await response.json();

    if (result.success && result.data) {
      return result.data;
    }

    return {
      content: [],
      pagination: {
        page: 1,
        limit: 12,
        total: 0,
        totalPages: 0,
        hasMore: false,
      },
    };
  } catch (error) {
    console.error('Error fetching initial content:', error);
    return {
      content: [],
      pagination: {
        page: 1,
        limit: 12,
        total: 0,
        totalPages: 0,
        hasMore: false,
      },
    };
  }
}

export default async function ExplorePage(props: ExplorePageProps) {
  const searchParams = await props.searchParams;
  // Check authentication
  const user = await getCurrentUser();

  if (!user) {
    // Show auth prompt for unauthenticated users
    return (
      <div className="container mx-auto px-4 py-8
                      sm:px-6
                      lg:px-8">
        <div className="space-y-6
                        sm:space-y-8">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white
                           sm:text-4xl">
              Explore Content
            </h1>
            <p className="text-base text-muted-foreground
                         sm:text-lg">
              Browse, search, and filter presentations, PDFs, and resources
            </p>
          </div>
          <AuthPrompt />
        </div>
      </div>
    );
  }

  // Parse URL search parameters to get initial filter state
  const searchParamsObj = {
    get: (key: string) => searchParams[key as keyof typeof searchParams] || null,
  };
  const initialFilters = parseExploreFilters(searchParamsObj);

  // Build query string for API call
  const queryString = buildExploreUrl(initialFilters);

  // Fetch initial content on server with filters from URL
  const { content, pagination } = await fetchInitialContent(queryString);

  // Pass initial data to client component wrapper
  return (
    <div className="container mx-auto px-4 py-8
                    sm:px-6
                    lg:px-8">
      <div className="space-y-6
                      sm:space-y-8">
        {/* Page Header */}
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white
                         sm:text-4xl">
            Explore Content
          </h1>
          <p className="text-base text-muted-foreground
                       sm:text-lg">
            Browse, search, and filter presentations, PDFs, and resources
          </p>
        </div>

        {/* Client Component with Filter Integration */}
        <ExplorePageClient
          initialContent={content}
          initialFilters={initialFilters}
          initialPagination={pagination}
        />
      </div>
    </div>
  );
}
