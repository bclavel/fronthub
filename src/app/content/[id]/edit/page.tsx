/**
 * Content Edit Page
 * Allows content owners to edit their submitted content
 * with pre-populated form data and ownership validation
 */

'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { FileText } from 'lucide-react';
import EditForm from '@/components/EditForm';
import EmptyState from '@/components/EmptyState';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

interface Content {
  id: string;
  title: string;
  description?: string;
  tags?: string[];
  type: 'presentation' | 'pdf' | 'link';
  fileUrl?: string;
  fileName?: string;
  externalUrl?: string;
  author: {
    id: string;
    firstName: string;
    lastName: string;
  };
}

export default function EditPage() {
  const params = useParams();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [content, setContent] = useState<Content | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const contentId = params?.id as string;

  useEffect(() => {
    // Redirect to login if not authenticated
    if (status === 'unauthenticated') {
      router.push('/login');
      return;
    }

    // Wait for session to load
    if (status === 'loading') {
      return;
    }

    // Fetch content data
    const fetchContent = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/content/${contentId}`);
        const result = await response.json();

        if (!response.ok) {
          if (response.status === 404) {
            setError('Content not found');
          } else if (response.status === 403) {
            setError('You do not have permission to edit this content');
          } else {
            setError(result.error || 'Failed to load content');
          }
          return;
        }

        const contentData = result.data;

        // Verify ownership on client
        if (contentData.author._id !== session?.user?.id) {
          setError('You do not have permission to edit this content');
          return;
        }

        setContent(contentData);
      } catch (err) {
        console.error('Error fetching content:', err);
        setError('Failed to load content. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    if (contentId && session?.user) {
      fetchContent();
    }
  }, [contentId, session, status, router]);

  // Loading state
  if (loading || status === 'loading') {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-8
                      sm:px-6 sm:py-12
                      lg:py-16">
        <Card className="border-2 border-dashed">
          <CardHeader>
            <div className="flex flex-col items-center text-center space-y-3 sm:space-y-4">
              <div className="animate-pulse space-y-1.5 sm:space-y-2">
                <CardTitle className="text-xl
                                      sm:text-2xl">
                  Loading Content...
                </CardTitle>
                <CardDescription className="text-sm max-w-md mx-auto
                                           sm:text-base">
                  Fetching content details, please wait...
                </CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="flex justify-center pb-6 sm:pb-8">
            <div className="h-2 w-48 bg-muted rounded-full overflow-hidden
                            sm:w-64">
              <div className="h-full bg-primary animate-pulse" />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="container mx-auto max-w-2xl px-4 py-8
                      sm:px-6 sm:py-12
                      lg:py-16">
        <EmptyState
          title="Unable to Edit Content"
          description={error}
          icon={
            <FileText className="h-12 w-12
                                sm:h-16 sm:w-16"
                       aria-hidden="true" />
          }
          actionLabel="Back to Dashboard"
          actionHref="/"
        />
      </div>
    );
  }

  // Main edit form
  if (!content) {
    return null;
  }

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8
                    sm:px-6 sm:py-12
                    lg:py-16">
      <div className="mb-6 text-center
                      sm:mb-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white
                       sm:text-3xl">
          Edit Content
        </h1>
        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400
                      sm:mt-3 sm:text-base">
          Update your content information
        </p>
      </div>

      <EditForm content={content} contentId={contentId} />
    </div>
  );
}
