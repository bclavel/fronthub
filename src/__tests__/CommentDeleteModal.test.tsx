/**
 * Tests for CommentDeleteModal component
 * Focused tests for deletion confirmation flow and error handling
 */

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRouter } from 'next/navigation';
import CommentDeleteModal from '@/components/CommentDeleteModal';

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

// Mock fetch globally
global.fetch = jest.fn();

describe('CommentDeleteModal', () => {
  const mockRouter = {
    refresh: jest.fn(),
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    prefetch: jest.fn(),
  };

  const defaultProps = {
    isOpen: true,
    onClose: jest.fn(),
    commentId: 'test-comment-id',
    commentText: 'This is a test comment that will be deleted',
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue(mockRouter);
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    });
  });

  test('renders modal with confirmation message and comment preview', () => {
    render(<CommentDeleteModal {...defaultProps} />);

    expect(screen.getByText(/delete comment/i)).toBeInTheDocument();
    expect(screen.getByText(/are you sure/i)).toBeInTheDocument();
    expect(screen.getByText(/this is a test comment that will be deleted/i)).toBeInTheDocument();
    expect(screen.getByText(/this action cannot be undone/i)).toBeInTheDocument();
  });

  test('truncates long comment text to 100 characters in preview', () => {
    const longComment = 'a'.repeat(150);
    render(<CommentDeleteModal {...defaultProps} commentText={longComment} />);

    const previewText = 'a'.repeat(100) + '...';
    expect(screen.getByText(new RegExp(previewText))).toBeInTheDocument();
  });

  test('shows cancel and delete buttons', () => {
    render(<CommentDeleteModal {...defaultProps} />);

    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^delete$/i })).toBeInTheDocument();
  });

  test('closes modal when cancel button is clicked', async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();
    render(<CommentDeleteModal {...defaultProps} onClose={onClose} />);

    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    await user.click(cancelButton);

    expect(onClose).toHaveBeenCalled();
  });

  test('calls delete API and refreshes on successful deletion', async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();
    render(<CommentDeleteModal {...defaultProps} onClose={onClose} />);

    const deleteButton = screen.getByRole('button', { name: /^delete$/i });
    await user.click(deleteButton);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/comments/test-comment-id',
        expect.objectContaining({
          method: 'DELETE',
        })
      );
      expect(mockRouter.refresh).toHaveBeenCalled();
      expect(onClose).toHaveBeenCalled();
    });
  });

  test('displays loading state during deletion', async () => {
    const user = userEvent.setup();
    let resolveDelete: (value: any) => void;
    const deletePromise = new Promise((resolve) => {
      resolveDelete = resolve;
    });

    (global.fetch as jest.Mock).mockReturnValue(deletePromise);

    render(<CommentDeleteModal {...defaultProps} />);

    const deleteButton = screen.getByRole('button', { name: /^delete$/i });
    await user.click(deleteButton);

    // Should show loading state
    await waitFor(() => {
      expect(screen.getByText(/deleting/i)).toBeInTheDocument();
    });
    expect(deleteButton).toBeDisabled();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeDisabled();

    // Resolve the deletion
    resolveDelete!({ ok: true, json: async () => ({ success: true }) });
  });

  test('displays error message when deletion fails', async () => {
    const user = userEvent.setup();
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: 'Failed to delete comment' }),
    });

    render(<CommentDeleteModal {...defaultProps} />);

    const deleteButton = screen.getByRole('button', { name: /^delete$/i });
    await user.click(deleteButton);

    await waitFor(() => {
      expect(screen.getByText(/failed to delete comment/i)).toBeInTheDocument();
    });
  });

  test('does not close modal when clicking cancel during deletion', async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();
    let resolveDelete: (value: any) => void;
    const deletePromise = new Promise((resolve) => {
      resolveDelete = resolve;
    });

    (global.fetch as jest.Mock).mockReturnValue(deletePromise);

    render(<CommentDeleteModal {...defaultProps} onClose={onClose} />);

    const deleteButton = screen.getByRole('button', { name: /^delete$/i });
    await user.click(deleteButton);

    // Wait for deleting state
    await waitFor(() => {
      expect(screen.getByText(/deleting/i)).toBeInTheDocument();
    });

    // Try to close via cancel button while deleting
    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    await user.click(cancelButton);

    // Should not close
    expect(onClose).not.toHaveBeenCalled();

    // Resolve the deletion
    resolveDelete!({ ok: true, json: async () => ({ success: true }) });
  });
});
