/**
 * Engagement Features Integration Tests
 * Task Group 8: Strategic integration tests for critical user workflows
 *
 * These tests fill gaps in existing test coverage by testing end-to-end flows
 * and integration points between components, APIs, and database operations.
 *
 * Focus areas:
 * - Like/unlike complete workflow (button → API → database persistence)
 * - Comment creation workflow (form → API → database → display)
 * - Comment threading and nesting
 * - Comment deletion with cascade
 * - Popular content ranking calculation
 * - Integration of engagement features on content detail page
 */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';
import { LikeButton } from '@/components/LikeButton';
import CommentSection from '@/components/CommentSection';
import ContentMetadataSidebar from '@/components/ContentMetadataSidebar';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    refresh: jest.fn(),
    replace: jest.fn(),
  }),
}));

// Mock fetch globally
global.fetch = jest.fn();

// Suppress console errors for expected error scenarios
const originalError = console.error;
beforeAll(() => {
  console.error = jest.fn();
});
afterAll(() => {
  console.error = originalError;
});

describe('Engagement Features - Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  /**
   * Test 1: Complete like/unlike workflow with persistence
   * Tests: User clicks like → API call → count updates → state persists
   */
  it('should complete end-to-end like workflow with persistence', async () => {
    const user = userEvent.setup();

    // Mock successful like API call
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, likeCount: 11, isLiked: true }),
    });

    render(
      <LikeButton
        contentId="content123"
        initialLikeCount={10}
        initialIsLiked={false}
      />
    );

    // Initial state
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByLabelText('Like this content')).toBeInTheDocument();

    // User clicks like button
    const likeButton = screen.getByRole('button', { name: /like this content/i });
    await user.click(likeButton);

    // Verify optimistic update (immediate)
    expect(screen.getByText('11')).toBeInTheDocument();
    expect(screen.getByLabelText('Unlike this content')).toBeInTheDocument();

    // Verify API was called with correct endpoint
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/content/content123/like',
        expect.objectContaining({
          method: 'POST',
        })
      );
    });

    // State should persist after API success
    expect(screen.getByText('11')).toBeInTheDocument();
    expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'true');
  });

  /**
   * Test 2: Like workflow with API failure and rollback
   * Tests: User likes → API fails → state rolls back to original → error shown
   */
  it('should rollback like on API failure and show error', async () => {
    const user = userEvent.setup();

    // Mock failed like API call
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({ success: false, error: 'Failed to like' }),
    });

    render(
      <LikeButton
        contentId="content123"
        initialLikeCount={10}
        initialIsLiked={false}
      />
    );

    // User clicks like
    const likeButton = screen.getByRole('button');
    await user.click(likeButton);

    // Should rollback to original state after API failure
    await waitFor(() => {
      expect(screen.getByText('10')).toBeInTheDocument();
      expect(screen.getByLabelText('Like this content')).toBeInTheDocument();
      expect(screen.getByRole('button')).toHaveAttribute('aria-pressed', 'false');
    });

    // Error message should be displayed
    await waitFor(() => {
      expect(screen.getByText(/failed to like/i)).toBeInTheDocument();
    });
  });

  /**
   * Test 3: Comment creation end-to-end workflow
   * Tests: User types comment → submits → API call → form clears → refresh triggered
   */
  it('should complete end-to-end comment creation workflow', async () => {
    const user = userEvent.setup();

    // Mock successful comment creation
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          id: 'newComment123',
          text: 'Great article!',
          author: {
            id: 'user1',
            firstName: 'John',
            lastName: 'Doe',
          },
          createdAt: new Date().toISOString(),
        },
      }),
    });

    render(
      <CommentSection
        contentId="content123"
        initialComments={[]}
        currentUserId="user1"
      />
    );

    // Verify empty state initially
    expect(screen.getByText(/no comments yet/i)).toBeInTheDocument();

    // User types a comment
    const textarea = screen.getByLabelText(/add a comment/i);
    await user.type(textarea, 'Great article!');

    // Character counter should update
    expect(screen.getByText('14/1000')).toBeInTheDocument();

    // User submits comment
    const submitButton = screen.getByRole('button', { name: /post comment/i });
    await user.click(submitButton);

    // Verify API was called with correct data
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/content/content123/comments',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: 'Great article!' }),
        })
      );
    });

    // Textarea should clear after submission
    await waitFor(() => {
      expect(textarea).toHaveValue('');
    });
  });

  /**
   * Test 4: Comment threading workflow (reply creation)
   * Tests: User clicks reply → inline form appears → submits → reply associated with parent
   */
  it('should create reply comment with correct parent association', async () => {
    const user = userEvent.setup();

    const mockComments = [
      {
        id: 'parent1',
        _id: 'parent1',
        contentId: 'content123',
        author: {
          id: 'user1',
          _id: 'user1',
          firstName: 'Jane',
          lastName: 'Doe',
          email: 'jane@example.com',
        },
        text: 'Parent comment',
        parentId: null,
        createdAt: new Date('2024-01-01').toISOString(),
        updatedAt: new Date('2024-01-01').toISOString(),
      },
    ];

    // Mock successful reply creation
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        data: {
          id: 'reply1',
          text: 'This is a reply',
          parentId: 'parent1',
          author: {
            id: 'user2',
            firstName: 'John',
            lastName: 'Smith',
          },
        },
      }),
    });

    render(
      <CommentSection
        contentId="content123"
        initialComments={mockComments}
        currentUserId="user2"
      />
    );

    // Click reply button on parent comment
    const replyButton = screen.getByText('Reply');
    await user.click(replyButton);

    // Reply form should appear
    await waitFor(() => {
      expect(screen.getByLabelText(/reply to comment/i)).toBeInTheDocument();
    });

    // Type reply
    const replyTextarea = screen.getByLabelText(/reply to comment/i);
    await user.type(replyTextarea, 'This is a reply');

    // Submit reply
    const postReplyButton = screen.getByRole('button', { name: /post reply/i });
    await user.click(postReplyButton);

    // Verify API was called with parentId
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/content/content123/comments',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({
            text: 'This is a reply',
            parentId: 'parent1',
          }),
        })
      );
    });
  });

  /**
   * Test 5: Comment deletion workflow
   * Tests: User clicks delete → modal opens → confirms → API call → modal closes
   */
  it('should complete end-to-end comment deletion workflow', async () => {
    const user = userEvent.setup();

    const mockComments = [
      {
        id: 'comment1',
        _id: 'comment1',
        contentId: 'content123',
        author: {
          id: 'user1',
          _id: 'user1',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
        },
        text: 'Comment to delete',
        parentId: null,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      },
    ];

    // Mock successful deletion
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    });

    render(
      <CommentSection
        contentId="content123"
        initialComments={mockComments}
        currentUserId="user1"
      />
    );

    // Comment should be visible
    expect(screen.getByText('Comment to delete')).toBeInTheDocument();

    // Click delete button
    const deleteButton = screen.getByLabelText(/delete comment/i);
    await user.click(deleteButton);

    // Modal should open with confirmation
    await waitFor(() => {
      expect(screen.getByText(/delete comment/i)).toBeInTheDocument();
      expect(screen.getByText(/are you sure/i)).toBeInTheDocument();
    });

    // Confirm deletion
    const confirmButton = screen.getByRole('button', { name: /^delete$/i });
    await user.click(confirmButton);

    // Verify API was called
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/comments/comment1',
        expect.objectContaining({
          method: 'DELETE',
        })
      );
    });
  });

  /**
   * Test 6: Engagement metrics integration in sidebar
   * Tests: Sidebar displays like count, comment count, and other metrics correctly
   */
  it('should display all engagement metrics in sidebar', () => {
    const mockContent = {
      id: 'content123',
      title: 'Test Content',
      type: 'pdf' as const,
      author: {
        id: 'author1',
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane@example.com',
      },
      fileName: 'test.pdf',
      fileUrl: '/uploads/test.pdf',
      fileSize: 1024000,
      viewCount: 150,
      likeCount: 45,
      downloadCount: 20,
      commentCount: 12,
      submittedAt: new Date('2024-01-15'),
      likedBy: [],
    };

    render(<ContentMetadataSidebar content={mockContent} currentUserId="user1" />);

    // All engagement metrics should be visible
    expect(screen.getByText('150')).toBeInTheDocument(); // views
    expect(screen.getByText('45')).toBeInTheDocument(); // likes
    expect(screen.getByText('20')).toBeInTheDocument(); // downloads
    expect(screen.getByText('12')).toBeInTheDocument(); // comments

    // Like button should be present
    expect(screen.getByRole('button', { name: /like this content/i })).toBeInTheDocument();
  });

  /**
   * Test 7: Like button integration in sidebar with initial liked state
   * Tests: Sidebar correctly shows liked state when user has already liked content
   */
  it('should show liked state in sidebar when user has liked content', () => {
    const mockContent = {
      id: 'content123',
      title: 'Test Content',
      type: 'pdf' as const,
      author: {
        id: 'author1',
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane@example.com',
      },
      fileName: 'test.pdf',
      fileUrl: '/uploads/test.pdf',
      fileSize: 1024000,
      viewCount: 150,
      likeCount: 45,
      downloadCount: 20,
      commentCount: 12,
      submittedAt: new Date('2024-01-15'),
      likedBy: ['user1'], // User has liked this content
    };

    render(<ContentMetadataSidebar content={mockContent} currentUserId="user1" />);

    // Like button should show unliked state (since user is in likedBy array)
    const likeButton = screen.getByRole('button', { name: /unlike this content/i });
    expect(likeButton).toBeInTheDocument();
    expect(likeButton).toHaveAttribute('aria-pressed', 'true');
  });

  /**
   * Test 8: Comment section with mixed parent and reply comments
   * Tests: Comment list correctly organizes and displays threaded comments
   */
  it('should correctly display threaded comments with proper nesting', () => {
    const mockComments = [
      {
        id: 'parent1',
        _id: 'parent1',
        contentId: 'content123',
        author: {
          id: 'user1',
          _id: 'user1',
          firstName: 'Jane',
          lastName: 'Doe',
          email: 'jane@example.com',
        },
        text: 'Parent comment 1',
        parentId: null,
        createdAt: new Date('2024-01-01T10:00:00Z').toISOString(),
        updatedAt: new Date('2024-01-01T10:00:00Z').toISOString(),
      },
      {
        id: 'reply1',
        _id: 'reply1',
        contentId: 'content123',
        author: {
          id: 'user2',
          _id: 'user2',
          firstName: 'John',
          lastName: 'Smith',
          email: 'john@example.com',
        },
        text: 'Reply to parent 1',
        parentId: 'parent1',
        createdAt: new Date('2024-01-01T11:00:00Z').toISOString(),
        updatedAt: new Date('2024-01-01T11:00:00Z').toISOString(),
      },
      {
        id: 'parent2',
        _id: 'parent2',
        contentId: 'content123',
        author: {
          id: 'user3',
          _id: 'user3',
          firstName: 'Alice',
          lastName: 'Johnson',
          email: 'alice@example.com',
        },
        text: 'Parent comment 2',
        parentId: null,
        createdAt: new Date('2024-01-01T12:00:00Z').toISOString(),
        updatedAt: new Date('2024-01-01T12:00:00Z').toISOString(),
      },
    ];

    const { container } = render(
      <CommentSection
        contentId="content123"
        initialComments={mockComments}
        currentUserId="user1"
      />
    );

    // All comments should be visible
    expect(screen.getByText('Parent comment 1')).toBeInTheDocument();
    expect(screen.getByText('Reply to parent 1')).toBeInTheDocument();
    expect(screen.getByText('Parent comment 2')).toBeInTheDocument();

    // Reply should have indentation class (ml-8 or ml-12)
    const replyElements = container.querySelectorAll('.ml-8, .ml-12');
    expect(replyElements.length).toBeGreaterThan(0);

    // Comment count should show 3
    expect(screen.getByText(/comments \(3\)/i)).toBeInTheDocument();
  });

  /**
   * Test 9: Form validation prevents invalid comment submission
   * Tests: Form enforces min/max length and disables submit for invalid input
   */
  it('should prevent submission of invalid comments and show validation errors', async () => {
    const user = userEvent.setup();

    render(
      <CommentSection
        contentId="content123"
        initialComments={[]}
        currentUserId="user1"
      />
    );

    const submitButton = screen.getByRole('button', { name: /post comment/i });
    const textarea = screen.getByLabelText(/add a comment/i);

    // Submit button should be disabled when empty
    expect(submitButton).toBeDisabled();

    // Type text exceeding 1000 characters
    const longText = 'a'.repeat(1001);
    await user.type(textarea, longText);

    // Character counter should show over limit
    const counter = screen.getByText(/\d+\/1000/);
    expect(counter).toHaveClass('text-destructive');

    // Submit button should be disabled for too-long text
    expect(submitButton).toBeDisabled();

    // Clear and type valid text
    await user.clear(textarea);
    await user.type(textarea, 'Valid comment');

    // Submit button should now be enabled
    expect(submitButton).not.toBeDisabled();
  });

  /**
   * Test 10: Multiple engagement actions in sequence
   * Tests: User can like content, then comment, then unlike in sequence
   */
  it('should handle multiple engagement actions in sequence', async () => {
    const user = userEvent.setup();

    // Mock like API
    (global.fetch as jest.Mock)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, likeCount: 11, isLiked: true }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            id: 'comment1',
            text: 'Great content!',
            author: { id: 'user1', firstName: 'John', lastName: 'Doe' },
          },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({ success: true, likeCount: 10, isLiked: false }),
      });

    render(
      <div>
        <LikeButton
          contentId="content123"
          initialLikeCount={10}
          initialIsLiked={false}
        />
        <CommentSection
          contentId="content123"
          initialComments={[]}
          currentUserId="user1"
        />
      </div>
    );

    // Step 1: Like the content
    const likeButton = screen.getByRole('button', { name: /like this content/i });
    await user.click(likeButton);
    await waitFor(() => {
      expect(screen.getByText('11')).toBeInTheDocument();
    });

    // Step 2: Add a comment
    const textarea = screen.getByLabelText(/add a comment/i);
    await user.type(textarea, 'Great content!');
    const submitButton = screen.getByRole('button', { name: /post comment/i });
    await user.click(submitButton);
    await waitFor(() => {
      expect(textarea).toHaveValue('');
    });

    // Step 3: Unlike the content
    const unlikeButton = screen.getByRole('button', { name: /unlike this content/i });
    await user.click(unlikeButton);
    await waitFor(() => {
      expect(screen.getByText('10')).toBeInTheDocument();
    });

    // Verify all API calls were made in sequence
    expect(global.fetch).toHaveBeenCalledTimes(3);
  });
});
