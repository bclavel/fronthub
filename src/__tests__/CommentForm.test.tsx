/**
 * Tests for CommentForm component
 * Focused tests for form validation, submission, and accessibility
 */

import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRouter } from 'next/navigation';
import CommentForm from '@/components/CommentForm';

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

// Mock fetch globally
global.fetch = jest.fn();

describe('CommentForm', () => {
  const mockRouter = {
    refresh: jest.fn(),
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    forward: jest.fn(),
    prefetch: jest.fn(),
  };

  const defaultProps = {
    contentId: 'test-content-id',
    onSuccess: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue(mockRouter);
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, data: {} }),
    });
  });

  test('renders form with textarea and submit button', () => {
    render(<CommentForm {...defaultProps} />);

    expect(screen.getByLabelText(/add a comment/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/share your thoughts/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /post comment/i })).toBeInTheDocument();
  });

  test('shows character counter that updates as user types', async () => {
    const user = userEvent.setup();
    render(<CommentForm {...defaultProps} />);

    const textarea = screen.getByLabelText(/add a comment/i);

    // Initial state
    expect(screen.getByText('0/1000')).toBeInTheDocument();

    // Type some text
    await user.type(textarea, 'Hello world');
    expect(screen.getByText('11/1000')).toBeInTheDocument();
  });

  test('validates minimum length (at least 1 character)', async () => {
    const user = userEvent.setup();
    render(<CommentForm {...defaultProps} />);

    const submitButton = screen.getByRole('button', { name: /post comment/i });

    // Submit button should be disabled when empty
    expect(submitButton).toBeDisabled();

    // Type one character
    const textarea = screen.getByLabelText(/add a comment/i);
    await user.type(textarea, 'a');

    // Button should now be enabled
    expect(submitButton).not.toBeDisabled();
  });

  test('validates maximum length (1000 characters)', async () => {
    const user = userEvent.setup();
    render(<CommentForm {...defaultProps} />);

    const textarea = screen.getByLabelText(/add a comment/i);
    const longText = 'a'.repeat(1001);

    await user.type(textarea, longText);

    // Character counter should turn red (destructive color)
    const counter = screen.getByText(/\d+\/1000/);
    expect(counter).toHaveClass('text-destructive');

    // Submit button should be disabled
    const submitButton = screen.getByRole('button', { name: /post comment/i });
    expect(submitButton).toBeDisabled();
  });

  test('submits comment and calls API endpoint', async () => {
    const user = userEvent.setup();
    render(<CommentForm {...defaultProps} />);

    const textarea = screen.getByLabelText(/add a comment/i);
    await user.type(textarea, 'This is a test comment');

    const submitButton = screen.getByRole('button', { name: /post comment/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/content/test-content-id/comments',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: 'This is a test comment',
          }),
        })
      );
    });
  });

  test('clears form and calls onSuccess after successful submission', async () => {
    const user = userEvent.setup();
    const onSuccess = jest.fn();
    render(<CommentForm {...defaultProps} onSuccess={onSuccess} />);

    const textarea = screen.getByLabelText(/add a comment/i);
    await user.type(textarea, 'Test comment');

    const submitButton = screen.getByRole('button', { name: /post comment/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
      expect(mockRouter.refresh).toHaveBeenCalled();
      expect(textarea).toHaveValue('');
    });
  });

  test('displays error message when submission fails', async () => {
    const user = userEvent.setup();
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: 'Failed to create comment' }),
    });

    render(<CommentForm {...defaultProps} />);

    const textarea = screen.getByLabelText(/add a comment/i);
    await user.type(textarea, 'Test comment');

    const submitButton = screen.getByRole('button', { name: /post comment/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/failed to create comment/i)).toBeInTheDocument();
    });
  });

  test('renders as reply form with parentId', () => {
    render(
      <CommentForm
        {...defaultProps}
        parentId="parent-comment-id"
        onCancel={jest.fn()}
      />
    );

    expect(screen.getByLabelText(/reply to comment/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/write your reply/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /post reply/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
  });
});
