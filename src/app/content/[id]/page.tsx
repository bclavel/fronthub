/**
 * Content Detail Page Shell
 * Displays basic metadata for submitted content
 * Full viewer implementation deferred to Feature #4
 */

import { Suspense } from 'react';
import { FileText, Presentation, Link as LinkIcon } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ContentDetailProps {
  params: {
    id: string;
  };
}

async function getContent(id: string) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

  try {
    const response = await fetch(`${baseUrl}/api/content/${id}`, {
      cache: 'no-store',
    });

    if (!response.ok) {
      return null;
    }

    const result = await response.json();
    return result.data;
  } catch (error) {
    console.error('Error fetching content:', error);
    return null;
  }
}

function getContentIcon(type: string) {
  switch (type) {
    case 'presentation':
      return <Presentation className="h-12 w-12 text-blue-600 dark:text-blue-400
                                      sm:h-16 sm:w-16" aria-hidden="true" />;
    case 'pdf':
      return <FileText className="h-12 w-12 text-red-600 dark:text-red-400
                                  sm:h-16 sm:w-16" aria-hidden="true" />;
    case 'link':
      return <LinkIcon className="h-12 w-12 text-green-600 dark:text-green-400
                                  sm:h-16 sm:w-16" aria-hidden="true" />;
    default:
      return <FileText className="h-12 w-12 text-gray-600 dark:text-gray-400
                                  sm:h-16 sm:w-16" aria-hidden="true" />;
  }
}

function formatDate(dateString: string) {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

async function ContentDetail({ params }: ContentDetailProps) {
  const content = await getContent(params.id);

  if (!content) {
    return (
      <div className="container mx-auto max-w-4xl px-4 py-8
                      sm:px-6 sm:py-12
                      lg:py-16">
        <Card>
          <CardHeader>
            <CardTitle>Content Not Found</CardTitle>
            <CardDescription>
              The content you are looking for does not exist or has been removed.
            </CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-4xl px-4 py-8
                    sm:px-6 sm:py-12
                    lg:py-16">
      <div className="space-y-6
                      sm:space-y-8">
        {/* Content Header */}
        <Card>
          <CardHeader>
            <div className="flex flex-col gap-4
                            sm:flex-row sm:items-start sm:gap-6">
              <div className="flex-shrink-0 self-center
                              sm:self-start">
                {getContentIcon(content.type)}
              </div>
              <div className="flex-1 space-y-2
                              sm:space-y-3">
                <CardTitle className="text-2xl
                                      sm:text-3xl">
                  {content.title}
                </CardTitle>
                {content.description && (
                  <CardDescription className="text-sm
                                               sm:text-base">
                    {content.description}
                  </CardDescription>
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4
                                  sm:space-y-6">
            {/* Metadata */}
            <div className="grid grid-cols-1 gap-4
                            sm:grid-cols-2 sm:gap-6">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1
                               sm:text-base sm:mb-2">
                  Author
                </h3>
                <p className="text-sm text-foreground
                              sm:text-base">
                  {content.author.firstName} {content.author.lastName}
                </p>
                <p className="text-xs text-muted-foreground
                              sm:text-sm">
                  {content.author.email}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1
                               sm:text-base sm:mb-2">
                  Submitted
                </h3>
                <p className="text-sm text-foreground
                              sm:text-base">
                  {formatDate(content.submittedAt)}
                </p>
              </div>

              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1
                               sm:text-base sm:mb-2">
                  Content Type
                </h3>
                <p className="text-sm capitalize text-foreground
                              sm:text-base">
                  {content.type}
                </p>
              </div>

              {content.fileName && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-1
                                 sm:text-base sm:mb-2">
                    File Name
                  </h3>
                  <p className="text-sm text-foreground break-all
                                sm:text-base">
                    {content.fileName}
                  </p>
                </div>
              )}

              {content.externalUrl && (
                <div className="sm:col-span-2">
                  <h3 className="text-sm font-medium text-muted-foreground mb-1
                                 sm:text-base sm:mb-2">
                    External URL
                  </h3>
                  <a
                    href={content.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm text-primary hover:underline break-all focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded
                               sm:text-base"
                  >
                    {content.externalUrl}
                  </a>
                </div>
              )}
            </div>

            {/* Tags */}
            {content.tags && content.tags.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-2
                               sm:text-base sm:mb-3">
                  Tags
                </h3>
                <div className="flex flex-wrap gap-2">
                  {content.tags.map((tag: string) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Viewer Placeholder */}
        <Card>
          <CardHeader>
            <CardTitle>Content Viewer</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center rounded-lg border-2 border-dashed p-8 text-center
                            sm:p-12
                            lg:p-16">
              <div className="mb-4">
                {getContentIcon(content.type)}
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2
                             sm:text-xl sm:mb-3">
                Full Viewer Coming Soon
              </h3>
              <p className="text-sm text-muted-foreground max-w-md
                            sm:text-base">
                The embedded viewer for presentations and PDFs will be available in a future update.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function ContentPage({ params }: ContentDetailProps) {
  return (
    <Suspense fallback={
      <div className="container mx-auto max-w-4xl px-4 py-8
                      sm:px-6 sm:py-12">
        <Card>
          <CardHeader>
            <CardTitle>Loading...</CardTitle>
            <CardDescription>Fetching content details</CardDescription>
          </CardHeader>
        </Card>
      </div>
    }>
      <ContentDetail params={params} />
    </Suspense>
  );
}
