/**
 * CommentDeleteModal Component
 * Modal dialog for confirming comment deletion
 * Shows loading state during deletion and error messages if deletion fails
 * Based on DeleteConfirmationModal pattern
 */

'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Loader2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface CommentDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  commentId: string;
  commentText: string;
}

export default function CommentDeleteModal({
  isOpen,
  onClose,
  commentId,
  commentText,
}: CommentDeleteModalProps) {
  const router = useRouter();
  const [isDeleting, setIsDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      setError(null);

      const response = await fetch(`/api/comments/${commentId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete comment');
      }

      // Close modal and refresh the page to show updated comment list
      onClose();
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setIsDeleting(false);
    }
  };

  const handleClose = () => {
    if (!isDeleting) {
      setError(null);
      onClose();
    }
  };

  // Truncate comment text to first 100 characters for preview
  const previewText = commentText.length > 100
    ? `${commentText.substring(0, 100)}...`
    : commentText;

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle
              className="h-5 w-5 text-destructive"
              aria-hidden="true"
            />
            <DialogTitle>Delete Comment</DialogTitle>
          </div>
          <DialogDescription className="text-left pt-2">
            Are you sure you want to delete this comment?
            <br />
            <br />
            <span className="font-semibold text-foreground italic">
              "{previewText}"
            </span>
            <br />
            <br />
            This action cannot be undone. This will permanently delete the
            comment and all its replies.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <div
            className="rounded-md bg-destructive/15 p-3 text-sm text-destructive"
            role="alert"
            aria-live="assertive"
          >
            <p className="font-medium">Error</p>
            <p>{error}</p>
          </div>
        )}

        <DialogFooter className="gap-2 sm:gap-0">
          <Button
            variant="outline"
            onClick={handleClose}
            disabled={isDeleting}
          >
            Cancel
          </Button>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isDeleting}
          >
            {isDeleting && (
              <Loader2
                className="mr-2 h-4 w-4 animate-spin"
                aria-hidden="true"
              />
            )}
            {isDeleting ? 'Deleting...' : 'Delete'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
