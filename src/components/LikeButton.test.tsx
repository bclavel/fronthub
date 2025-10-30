/**
 * LikeButton Component Tests
 * Tests critical like/unlike behavior and optimistic updates
 */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { LikeButton } from './LikeButton';

// Mock fetch globally
global.fetch = jest.fn();

describe('LikeButton', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders with initial like count and not liked state', () => {
    render(
      <LikeButton
        contentId="123"
        initialLikeCount={5}
        initialIsLiked={false}
      />
    );

    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByLabelText('Like this content')).toBeInTheDocument();
  });

  it('renders with liked state when initially liked', () => {
    render(
      <LikeButton
        contentId="123"
        initialLikeCount={10}
        initialIsLiked={true}
      />
    );

    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByLabelText('Unlike this content')).toBeInTheDocument();
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  });

  it('toggles like state optimistically on click', async () => {
    const user = userEvent.setup();
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, likeCount: 6, isLiked: true }),
    });

    render(
      <LikeButton
        contentId="123"
        initialLikeCount={5}
        initialIsLiked={false}
      />
    );

    const button = screen.getByRole('button', { name: /like this content/i });
    await user.click(button);

    // Check optimistic update happened immediately
    expect(screen.getByText('6')).toBeInTheDocument();
    expect(screen.getByLabelText('Unlike this content')).toBeInTheDocument();

    // Verify API was called
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/content/123/like',
        expect.objectContaining({ method: 'POST' })
      );
    });
  });

  it('toggles unlike state and decrements count', async () => {
    const user = userEvent.setup();
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: true,
      json: async () => ({ success: true, likeCount: 9, isLiked: false }),
    });

    render(
      <LikeButton
        contentId="123"
        initialLikeCount={10}
        initialIsLiked={true}
      />
    );

    const button = screen.getByRole('button', { name: /unlike this content/i });
    await user.click(button);

    // Check optimistic update
    expect(screen.getByText('9')).toBeInTheDocument();
    expect(screen.getByLabelText('Like this content')).toBeInTheDocument();

    // Verify API was called
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/content/123/like',
        expect.objectContaining({ method: 'DELETE' })
      );
    });
  });

  it('rolls back optimistic update on API failure', async () => {
    const user = userEvent.setup();
    (global.fetch as jest.Mock).mockResolvedValue({
      ok: false,
      json: async () => ({ success: false, error: 'Failed to like content' }),
    });

    render(
      <LikeButton
        contentId="123"
        initialLikeCount={5}
        initialIsLiked={false}
      />
    );

    const button = screen.getByRole('button', { name: /like this content/i });
    await user.click(button);

    // Wait for API call to fail and rollback
    await waitFor(() => {
      expect(screen.getByText('5')).toBeInTheDocument();
      expect(screen.getByLabelText('Like this content')).toBeInTheDocument();
    });
  });

  it('disables button while API call is in progress', async () => {
    const user = userEvent.setup();
    (global.fetch as jest.Mock).mockImplementation(
      () =>
        new Promise((resolve) => {
          setTimeout(() => {
            resolve({
              ok: true,
              json: async () => ({ success: true, likeCount: 6, isLiked: true }),
            });
          }, 100);
        })
    );

    render(
      <LikeButton
        contentId="123"
        initialLikeCount={5}
        initialIsLiked={false}
      />
    );

    const button = screen.getByRole('button', { name: /like this content/i });
    await user.click(button);

    // Button should be disabled during loading
    expect(button).toBeDisabled();

    // Wait for API call to complete
    await waitFor(() => {
      expect(button).not.toBeDisabled();
    });
  });

  it('has proper accessibility attributes for not liked state', () => {
    render(
      <LikeButton
        contentId="123"
        initialLikeCount={5}
        initialIsLiked={false}
      />
    );

    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-label', 'Like this content');
    expect(button).toHaveAttribute('aria-pressed', 'false');
  });

  it('has proper accessibility attributes for liked state', () => {
    render(
      <LikeButton
        contentId="123"
        initialLikeCount={6}
        initialIsLiked={true}
      />
    );

    const button = screen.getByRole('button');
    expect(button).toHaveAttribute('aria-label', 'Unlike this content');
    expect(button).toHaveAttribute('aria-pressed', 'true');
  });
});
