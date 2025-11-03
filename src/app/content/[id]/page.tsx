/**
 * Enhanced Content Detail Page
 * Displays content with embedded PDF/PPTX viewer and comprehensive metadata
 * Enhanced with comment section (Task Group 7)
 * Enhanced with recommendation sections (Task Group 3)
 */

import { Suspense } from 'react';
import { FileText } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import PDFViewer from '@/components/PDFViewer';
import ContentMetadataSidebar from '@/components/ContentMetadataSidebar';
import CommentSection from '@/components/CommentSection';
import RelatedContentSection from '@/components/RelatedContentSection';
import MoreFromAuthorSection from '@/components/MoreFromAuthorSection';
import EmptyState from '@/components/EmptyState';
import { getCurrentUser } from '@/lib/auth/session';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import Comment from '@/lib/models/Comment';

interface ContentDetailProps {
  params: {
    id: string;
  };
}

/**
 * Fetch content data from database with comment count
 */
async function getContent(id: string) {
  try {
    await connectDB();

    const content = await Content.findById(id)
      .populate('author', 'firstName lastName email')
      .lean();

    if (!content) {
      return null;
    }

    // Get comment count for this content
    const commentCount = await Comment.countDocuments({ contentId: id });

    // Transform MongoDB document to plain object with string IDs
    return {
      ...content,
      id: content._id.toString(),
      _id: content._id.toString(),
      author: {
        ...content.author,
        id: content.author._id.toString(),
        _id: content.author._id.toString(),
      },
      likedBy: content.likedBy?.map((userId: any) => userId.toString()) || [],
      commentCount,
    };
  } catch (error) {
    console.error('Error fetching content:', error);
    return null;
  }
}

/**
 * Fetch comments for content
 */
async function getComments(contentId: string) {
  try {
    await connectDB();

    const comments = await Comment.find({ contentId })
      .populate('author', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .lean();

    // Transform MongoDB documents to plain objects with string IDs
    return comments.map((comment: any) => ({
      ...comment,
      _id: comment._id.toString(),
      contentId: comment.contentId.toString(),
      parentId: comment.parentId?.toString() || null,
      author: {
        _id: comment.author._id.toString(),
        firstName: comment.author.firstName,
        lastName: comment.author.lastName,
        email: comment.author.email,
      },
      createdAt: comment.createdAt.toISOString(),
      updatedAt: comment.updatedAt.toISOString(),
    }));
  } catch (error) {
    console.error('Error fetching comments:', error);
    return [];
  }
}

/**
 * Increment view count for content (silent, non-blocking)
 */
async function incrementViewCount(id: string) {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000';

  try {
    await fetch(`${baseUrl}/api/content/${id}/view`, {
      method: 'PATCH',
      cache: 'no-store',
    });
    // Silent success - don't block page render
  } catch (error) {
    // Silent error - don't block page render
    console.error('Error incrementing view count:', error);
  }
}

/**
 * Content Detail Server Component
 */
async function ContentDetail({ params }: ContentDetailProps) {
  const [content, user] = await Promise.all([
    getContent(params.id),
    getCurrentUser(),
  ]);

  // Handle content not found with EmptyState pattern
  if (!content) {
    return (
      <div className="container mx-auto max-w-7xl px-4 py-8
                      sm:px-6 sm:py-12
                      lg:px-8 lg:py-16">
        <EmptyState
          title="Content Not Found"
          description="The content you are looking for does not exist or has been removed."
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

  // Increment view count after fetching content (non-blocking)
  incrementViewCount(params.id);

  // Fetch comments for the content
  const comments = await getComments(params.id);

  return (
    <div className="container mx-auto max-w-7xl px-4 py-8
                    sm:px-6 sm:py-12
                    lg:px-8 lg:py-16">
      {/* Page Title */}
      <div className="mb-6
                      sm:mb-8
                      lg:mb-10">
        <h1 className="text-2xl font-bold text-foreground mb-2
                       sm:text-3xl sm:mb-3
                       lg:text-4xl">
          {content.title}
        </h1>
        {content.description && (
          <p className="text-base text-muted-foreground
                       sm:text-lg">
            {content.description}
          </p>
        )}
      </div>

      {/* Two-column layout: Viewer + Sidebar */}
      <div className="grid grid-cols-1 gap-6
                      sm:gap-8
                      lg:grid-cols-12 lg:gap-8">
        {/* Left Column: PDF Viewer (mobile: full width, desktop: 8/12) */}
        <div className="order-2 lg:order-1 lg:col-span-8">
          {content.fileUrl ? (
            <PDFViewer
              fileUrl={content.fileUrl}
              fileName={content.fileName || 'document'}
              contentType={content.type}
            />
          ) : (
            <EmptyState
              title="No File Available"
              description="This content is an external link and does not have a file to view."
              icon={
                <FileText className="h-12 w-12
                                    sm:h-16 sm:w-16"
                           aria-hidden="true" />
              }
            />
          )}
        </div>

        {/* Right Column: Metadata Sidebar (mobile: top, desktop: 4/12) */}
        <div className="order-1 lg:order-2 lg:col-span-4">
          <ContentMetadataSidebar
            content={content}
            currentUserId={user?.id}
          />
        </div>
      </div>

      {/* Comment Section - Below viewer and sidebar */}
      {user && (
        <div className="mt-6
                        sm:mt-8
                        lg:mt-10">
          <CommentSection
            contentId={params.id}
            initialComments={comments}
            currentUserId={user.id}
          />
        </div>
      )}

      {/* Related Content Section - Below comment section */}
      <RelatedContentSection contentId={params.id} />

      {/* More From Author Section - Below related content */}
      <MoreFromAuthorSection
        authorId={content.author._id}
        currentContentId={params.id}
      />
    </div>
  );
}

/**
 * Page Component with Suspense wrapper
 */
export default function ContentPage({ params }: ContentDetailProps) {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto max-w-7xl px-4 py-8
                        sm:px-6 sm:py-12
                        lg:px-8 lg:py-16">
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
      }
    >
      <ContentDetail params={params} />
    </Suspense>
  );
}
