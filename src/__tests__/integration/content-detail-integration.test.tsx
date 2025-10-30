/**
 * Integration tests for Content Detail Page with engagement features
 * Tests the integration of LikeButton, CommentSection, and ContentMetadataSidebar
 * Task 7.1: Page integration tests
 */

import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ContentMetadataSidebar from '@/components/ContentMetadataSidebar';
import CommentSection from '@/components/CommentSection';
import { LikeButton } from '@/components/LikeButton';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    refresh: jest.fn(),
  }),
}));

describe('Content Detail Page Integration', () => {
  const mockContent = {
    id: '123',
    title: 'Test Content',
    description: 'Test description',
    type: 'pdf' as const,
    tags: ['react', 'typescript'],
    submittedAt: new Date('2024-01-01'),
    author: {
      id: 'author-1',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
    },
    fileName: 'test.pdf',
    fileSize: 1024000,
    fileUrl: '/files/test.pdf',
    viewCount: 100,
    likeCount: 25,
    likedBy: [],
    downloadCount: 50,
    commentCount: 15,
  };

  const mockComments = [
    {
      _id: 'comment-1',
      contentId: '123',
      text: 'Great content!',
      author: {
        _id: 'user-1',
        firstName: 'Jane',
        lastName: 'Smith',
        email: 'jane@example.com',
      },
      parentId: null,
      createdAt: new Date('2024-01-02').toISOString(),
      updatedAt: new Date('2024-01-02').toISOString(),
    },
  ];

  describe('ContentMetadataSidebar Integration', () => {
    it('should display like button when user is authenticated', () => {
      render(
        <ContentMetadataSidebar
          content={mockContent}
          currentUserId="current-user"
        />
      );

      // Like button should be rendered
      const likeButton = screen.getByLabelText(/like this content/i);
      expect(likeButton).toBeInTheDocument();
    });

    it('should display static like count when user is not authenticated', () => {
      render(
        <ContentMetadataSidebar
          content={mockContent}
          currentUserId={undefined}
        />
      );

      // Should show like count as text, not interactive button
      expect(screen.getByText('25')).toBeInTheDocument();
      expect(screen.getByText('Likes')).toBeInTheDocument();
    });

    it('should display comment count in engagement metrics', () => {
      render(
        <ContentMetadataSidebar
          content={mockContent}
          currentUserId="current-user"
        />
      );

      // Comment count should be displayed
      expect(screen.getByText('15')).toBeInTheDocument();
      expect(screen.getByText('Comments')).toBeInTheDocument();
    });

    it('should display all four engagement metrics in 2x2 grid', () => {
      render(
        <ContentMetadataSidebar
          content={mockContent}
          currentUserId="current-user"
        />
      );

      // All metrics should be present
      expect(screen.getByText('Views')).toBeInTheDocument();
      expect(screen.getByText('Likes')).toBeInTheDocument();
      expect(screen.getByText('Comments')).toBeInTheDocument();
      expect(screen.getByText('Downloads')).toBeInTheDocument();

      // Counts should be displayed
      expect(screen.getByText('100')).toBeInTheDocument(); // views
      expect(screen.getByText('50')).toBeInTheDocument(); // downloads
    });
  });

  describe('CommentSection Integration', () => {
    it('should render comment section with initial comments', () => {
      render(
        <CommentSection
          contentId="123"
          initialComments={mockComments}
          currentUserId="current-user"
        />
      );

      // Comment section should be rendered
      expect(screen.getByText(/Comments \(1\)/i)).toBeInTheDocument();
      expect(screen.getByText('Great content!')).toBeInTheDocument();
    });

    it('should render empty state when no comments exist', () => {
      render(
        <CommentSection
          contentId="123"
          initialComments={[]}
          currentUserId="current-user"
        />
      );

      // Empty state should be displayed
      expect(screen.getByText(/Comments \(0\)/i)).toBeInTheDocument();
      expect(
        screen.getByText(/No comments yet. Be the first to share your thoughts!/i)
      ).toBeInTheDocument();
    });

    it('should render comment form for authenticated users', () => {
      render(
        <CommentSection
          contentId="123"
          initialComments={mockComments}
          currentUserId="current-user"
        />
      );

      // Comment form should be present (using actual placeholder from CommentForm)
      const textarea = screen.getByPlaceholderText(/Share your thoughts/i);
      expect(textarea).toBeInTheDocument();
    });
  });

  describe('LikeButton Integration', () => {
    beforeEach(() => {
      global.fetch = jest.fn();
    });

    afterEach(() => {
      jest.restoreAllMocks();
    });

    it('should display initial like state correctly', () => {
      render(
        <LikeButton
          contentId="123"
          initialLikeCount={25}
          initialIsLiked={false}
        />
      );

      expect(screen.getByText('25')).toBeInTheDocument();
      expect(screen.getByText('Likes')).toBeInTheDocument();
      expect(screen.getByLabelText(/like this content/i)).toBeInTheDocument();
    });

    it('should display liked state when user has liked', () => {
      render(
        <LikeButton
          contentId="123"
          initialLikeCount={25}
          initialIsLiked={true}
        />
      );

      const button = screen.getByLabelText(/unlike this content/i);
      expect(button).toBeInTheDocument();
      expect(button).toHaveAttribute('aria-pressed', 'true');
    });
  });

  describe('Full Page Integration', () => {
    it('should display all engagement features together', () => {
      const { container } = render(
        <div>
          <ContentMetadataSidebar
            content={mockContent}
            currentUserId="current-user"
          />
          <CommentSection
            contentId="123"
            initialComments={mockComments}
            currentUserId="current-user"
          />
        </div>
      );

      // Sidebar should show all metrics
      expect(screen.getByText('Views')).toBeInTheDocument();
      expect(screen.getByText('Likes')).toBeInTheDocument();
      expect(screen.getByText('Comments')).toBeInTheDocument();
      expect(screen.getByText('Downloads')).toBeInTheDocument();

      // Comment section should be present
      expect(screen.getByText(/Comments \(1\)/i)).toBeInTheDocument();
      expect(screen.getByText('Great content!')).toBeInTheDocument();

      // Like button should be interactive
      expect(screen.getByLabelText(/like this content/i)).toBeInTheDocument();
    });
  });
});
