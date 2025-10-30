/**
 * CommentSection Component
 * Container for comments with form, list, and deletion modal
 * Manages reply state and deletion flow
 */

'use client';

import { useState } from 'react';
import { MessageCircle } from 'lucide-react';
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from '@/components/ui/card';
import CommentForm from './CommentForm';
import CommentList from './CommentList';
import CommentDeleteModal from './CommentDeleteModal';
import { Comment } from './CommentItem';

interface CommentSectionProps {
  contentId: string;
  initialComments: Comment[];
  currentUserId: string;
}

export default function CommentSection({
  contentId,
  initialComments,
  currentUserId,
}: CommentSectionProps) {
  const [comments] = useState<Comment[]>(initialComments);
  const [replyToCommentId, setReplyToCommentId] = useState<string | null>(null);
  const [deleteCommentData, setDeleteCommentData] = useState<{
    id: string;
    text: string;
  } | null>(null);

  // Handle reply button click - show inline reply form
  const handleReplyClick = (commentId: string) => {
    setReplyToCommentId(commentId);
  };

  // Handle reply form cancel - hide reply form
  const handleReplyCancel = () => {
    setReplyToCommentId(null);
  };

  // Handle reply form success - hide reply form
  const handleReplySuccess = () => {
    setReplyToCommentId(null);
  };

  // Handle delete button click - open delete modal
  const handleDeleteClick = (commentId: string, commentText: string) => {
    setDeleteCommentData({ id: commentId, text: commentText });
  };

  // Handle delete modal close - close modal
  const handleDeleteModalClose = () => {
    setDeleteCommentData(null);
  };

  // Handle top-level comment form success - refresh handled by form
  const handleCommentSuccess = () => {
    // Form handles router.refresh(), nothing else needed here
  };

  const commentCount = comments.length;

  return (
    <>
      <Card className="w-full">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2
                               sm:text-xl">
            <MessageCircle
              className="h-5 w-5
                       sm:h-6 sm:w-6"
              aria-hidden="true"
            />
            Comments ({commentCount})
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Top-level comment form */}
          <CommentForm
            contentId={contentId}
            onSuccess={handleCommentSuccess}
          />

          {/* Empty State or Comment List */}
          {commentCount === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 text-center">
              <MessageCircle
                className="h-12 w-12 text-muted-foreground mb-3
                         sm:h-16 sm:w-16"
                aria-hidden="true"
              />
              <p className="text-sm text-muted-foreground
                          sm:text-base">
                No comments yet. Be the first to share your thoughts!
              </p>
            </div>
          ) : (
            <CommentList
              comments={comments}
              currentUserId={currentUserId}
              replyToCommentId={replyToCommentId}
              onReplyClick={handleReplyClick}
              onReplyCancel={handleReplyCancel}
              onReplySuccess={handleReplySuccess}
              onDeleteClick={handleDeleteClick}
              contentId={contentId}
            />
          )}
        </CardContent>
      </Card>

      {/* Delete confirmation modal */}
      {deleteCommentData && (
        <CommentDeleteModal
          isOpen={!!deleteCommentData}
          onClose={handleDeleteModalClose}
          commentId={deleteCommentData.id}
          commentText={deleteCommentData.text}
        />
      )}
    </>
  );
}
