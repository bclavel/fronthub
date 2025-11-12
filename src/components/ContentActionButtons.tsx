/**
 * ContentActionButtons Component
 * Edit and delete buttons for owned content
 * Only renders when isOwner prop is true
 */

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Pencil, Trash } from 'lucide-react';
import { Button } from '@/components/ui/button';
import DeleteConfirmationModal from '@/components/DeleteConfirmationModal';

interface ContentActionButtonsProps {
  contentId: string;
  isOwner: boolean;
  contentTitle?: string;
}

export default function ContentActionButtons({
  contentId,
  isOwner,
  contentTitle = 'this content',
}: ContentActionButtonsProps) {
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Don't render anything if not owner
  if (!isOwner) {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      {/* Edit Button */}
      <Button
        asChild
        variant="outline"
        size="sm"
        className="gap-2"
        aria-label={`Edit ${contentTitle}`}
      >
        <Link href={`/content/${contentId}/edit`}>
          <Pencil className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Edit</span>
        </Link>
      </Button>

      {/* Delete Button */}
      <Button
        variant="destructive"
        size="sm"
        className="gap-2"
        onClick={() => setIsDeleteModalOpen(true)}
        aria-label={`Delete ${contentTitle}`}
      >
        <Trash className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">Delete</span>
      </Button>

      {/* Delete Confirmation Modal */}
      <DeleteConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        contentId={contentId}
        contentTitle={contentTitle}
      />
    </div>
  );
}
