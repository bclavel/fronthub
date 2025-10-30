/**
 * CommentList Component
 * Builds nested comment structure from flat array and renders with proper indentation
 * Manages inline reply forms for threading
 */

'use client';

import CommentItem, { Comment } from './CommentItem';
import CommentForm from './CommentForm';

interface CommentListProps {
  comments: Comment[];
  currentUserId: string;
  replyToCommentId: string | null;
  onReplyClick: (commentId: string) => void;
  onReplyCancel: () => void;
  onReplySuccess: () => void;
  onDeleteClick: (commentId: string, commentText: string) => void;
  contentId: string;
}

export default function CommentList({
  comments,
  currentUserId,
  replyToCommentId,
  onReplyClick,
  onReplyCancel,
  onReplySuccess,
  onDeleteClick,
  contentId,
}: CommentListProps) {
  // Build nested structure: separate parents and replies
  const parentComments = comments.filter((comment) => !comment.parentId);
  const replyComments = comments.filter((comment) => comment.parentId);

  // Create map of parent ID to replies for quick lookup
  const repliesMap = new Map<string, Comment[]>();
  replyComments.forEach((reply) => {
    if (reply.parentId) {
      const existing = repliesMap.get(reply.parentId) || [];
      repliesMap.set(reply.parentId, [...existing, reply]);
    }
  });

  const handleReply = (commentId: string) => {
    onReplyClick(commentId);
  };

  const handleDelete = (commentId: string, commentText: string) => {
    onDeleteClick(commentId, commentText);
  };

  return (
    <div className="space-y-4">
      {parentComments.map((parentComment) => {
        const replies = repliesMap.get(parentComment.id) || [];
        const showReplyForm = replyToCommentId === parentComment.id;

        return (
          <div key={parentComment.id}>
            {/* Parent Comment */}
            <CommentItem
              comment={parentComment}
              currentUserId={currentUserId}
              isReply={false}
              onReply={handleReply}
              onDelete={handleDelete}
            />

            {/* Inline Reply Form */}
            {showReplyForm && (
              <div className="ml-8 mt-3
                            sm:ml-12">
                <CommentForm
                  contentId={contentId}
                  parentId={parentComment.id}
                  onSuccess={onReplySuccess}
                  onCancel={onReplyCancel}
                />
              </div>
            )}

            {/* Nested Replies */}
            {replies.length > 0 && (
              <div className="ml-8 border-l-2 border-muted pl-4 mt-2
                            sm:ml-12">
                {replies.map((reply) => (
                  <CommentItem
                    key={reply.id}
                    comment={reply}
                    currentUserId={currentUserId}
                    isReply={true}
                    onReply={handleReply}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
