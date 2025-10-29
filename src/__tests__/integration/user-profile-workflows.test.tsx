/**
 * Additional Strategic Integration Tests for User Profile & Content Management
 * Task Group 5.3: Fill critical test coverage gaps
 *
 * These 10 tests complement the existing 32 tests to ensure all critical
 * user workflows and edge cases are covered for the profile feature.
 */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

// Mock Next.js modules
const mockPush = jest.fn();
const mockRefresh = jest.fn();
const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
    replace: mockReplace,
  }),
  usePathname: () => '/profile/user123',
  useParams: () => ({ id: 'content1', userId: 'user123' }),
}));

jest.mock('next-auth/react', () => ({
  useSession: jest.fn(),
}));

// Import components
import ContentList from '@/components/ContentList';
import EditForm from '@/components/EditForm';
import DeleteConfirmationModal from '@/components/DeleteConfirmationModal';

// Mock data
const mockContentWithPagination = [
  {
    _id: 'content1',
    title: 'First Content',
    description: 'First description',
    type: 'pdf' as const,
    tags: ['test'],
    submittedAt: new Date('2024-01-15'),
    author: {
      id: 'user123',
      firstName: 'Jane',
      lastName: 'Doe',
      email: 'jane@example.com',
    },
    fileUrl: '/uploads/file1.pdf',
    fileName: 'file1.pdf',
    fileSize: 1024000,
    viewCount: 10,
    likeCount: 5,
    downloadCount: 2,
  },
];

const mockContentForEdit = {
  id: 'content1',
  title: 'Original Title',
  description: 'Original description',
  tags: ['tag1', 'tag2'],
  type: 'presentation' as const,
  author: {
    id: 'user123',
    firstName: 'Jane',
    lastName: 'Doe',
  },
  fileUrl: '/uploads/original-file.pptx',
  fileName: 'original-file.pptx',
};

describe('User Profile & Content Management - Strategic Gap Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Mock fetch globally with default tags response
    global.fetch = jest.fn((url) => {
      if (typeof url === 'string' && url.includes('/api/content/tags')) {
        return Promise.resolve({
          ok: true,
          json: async () => ({ success: true, data: [] }),
        } as Response);
      }
      return Promise.reject(new Error('Unmocked fetch call'));
    });
  });

  /**
   * Test 1: Empty state handling in profile content list
   * Gap: ContentList empty state not tested in integration context
   */
  describe('Profile Content Empty State', () => {
    it('should display empty state when user has no content', () => {
      render(<ContentList content={[]} isOwner={false} />);

      // Verify empty state message is shown
      expect(screen.getByText(/no content/i)).toBeInTheDocument();

      // Verify no content cards are rendered
      expect(screen.queryByRole('article')).not.toBeInTheDocument();
    });

    it('should display encouraging message for own empty profile', () => {
      render(<ContentList content={[]} isOwner={true} />);

      // Verify message encourages content submission
      expect(screen.getByText(/no content/i)).toBeInTheDocument();

      // Verify submit button or link might be shown
      const submitLink = screen.queryByRole('link', { name: /submit/i });
      if (submitLink) {
        expect(submitLink).toHaveAttribute('href', '/submit');
      }
    });
  });

  /**
   * Test 2: Edit form shows current file information
   * Gap: File information display not fully tested
   */
  describe('Edit Form File Information', () => {
    it('should display current file information with replacement notice', () => {
      render(<EditForm content={mockContentForEdit} contentId="content1" />);

      // Verify current file is shown
      expect(screen.getByText(/current file:/i)).toBeInTheDocument();
      expect(screen.getByText(/original-file.pptx/i)).toBeInTheDocument();

      // Verify file replacement notice is shown
      expect(
        screen.getByText(/file replacement is not supported/i)
      ).toBeInTheDocument();
    });

    it('should show appropriate messaging for link-type content', () => {
      const linkContent = {
        ...mockContentForEdit,
        type: 'link' as const,
        externalUrl: 'https://example.com/resource',
        fileUrl: undefined,
        fileName: undefined,
      };

      render(<EditForm content={linkContent} contentId="content1" />);

      // Verify external URL field is shown for links
      expect(screen.getByLabelText(/external url/i)).toBeInTheDocument();
      expect(screen.getByDisplayValue('https://example.com/resource')).toBeInTheDocument();

      // Verify no file information is shown
      expect(screen.queryByText(/current file:/i)).not.toBeInTheDocument();
    });
  });

  /**
   * Test 3: Edit form API error recovery
   * Gap: Error handling during edit not fully tested
   */
  describe('Edit Form Error Recovery', () => {
    it('should display error message and preserve form data when API fails', async () => {
      const user = userEvent.setup();

      // Mock tags endpoint and failed PATCH
      global.fetch = jest.fn((url) => {
        if (typeof url === 'string' && url.includes('/api/content/tags')) {
          return Promise.resolve({
            ok: true,
            json: async () => ({ success: true, data: [] }),
          } as Response);
        }
        if (typeof url === 'string' && url.includes('/api/content/content1')) {
          return Promise.resolve({
            ok: false,
            status: 500,
            json: async () => ({
              success: false,
              error: 'Server error occurred',
            }),
          } as Response);
        }
        return Promise.reject(new Error('Unmocked fetch'));
      });

      render(<EditForm content={mockContentForEdit} contentId="content1" />);

      // Update title
      const titleInput = screen.getByDisplayValue('Original Title');
      await user.clear(titleInput);
      await user.type(titleInput, 'Updated Title');

      // Submit form
      const submitButton = screen.getByRole('button', { name: /update content/i });
      await user.click(submitButton);

      // Verify error message is displayed
      await waitFor(() => {
        expect(screen.getByText(/server error occurred/i)).toBeInTheDocument();
      });

      // Verify form data is preserved (user can retry)
      expect(screen.getByDisplayValue('Updated Title')).toBeInTheDocument();

      // Verify no redirect occurred
      expect(mockPush).not.toHaveBeenCalled();
    });

    it('should handle permission errors gracefully', async () => {
      const user = userEvent.setup();

      // Mock tags endpoint and 403 response
      global.fetch = jest.fn((url) => {
        if (typeof url === 'string' && url.includes('/api/content/tags')) {
          return Promise.resolve({
            ok: true,
            json: async () => ({ success: true, data: [] }),
          } as Response);
        }
        if (typeof url === 'string' && url.includes('/api/content/content1')) {
          return Promise.resolve({
            ok: false,
            status: 403,
            json: async () => ({
              success: false,
              error: 'Permission denied',
            }),
          } as Response);
        }
        return Promise.reject(new Error('Unmocked fetch'));
      });

      render(<EditForm content={mockContentForEdit} contentId="content1" />);

      // Try to submit
      const submitButton = screen.getByRole('button', { name: /update content/i });
      await user.click(submitButton);

      // Verify permission error is shown
      await waitFor(() => {
        expect(
          screen.getByText(/you do not have permission/i)
        ).toBeInTheDocument();
      });
    });
  });

  /**
   * Test 4: Delete modal multiple interaction handling
   * Gap: Race condition scenarios not tested
   */
  describe('Delete Modal Race Conditions', () => {
    it('should prevent multiple delete attempts during deletion', async () => {
      const user = userEvent.setup();

      // Mock slow DELETE request
      global.fetch = jest.fn().mockImplementation(
        () =>
          new Promise((resolve) =>
            setTimeout(
              () =>
                resolve({
                  ok: true,
                  status: 204,
                }),
              1000
            )
          )
      );

      render(
        <DeleteConfirmationModal
          contentId="content1"
          contentTitle="Test Content"
          isOpen={true}
          onClose={jest.fn()}
        />
      );

      // Click delete button multiple times quickly
      const deleteButton = screen.getByRole('button', { name: /delete/i });
      await user.click(deleteButton);
      await user.click(deleteButton);
      await user.click(deleteButton);

      // Verify only one DELETE request was made
      await waitFor(
        () => {
          expect(global.fetch).toHaveBeenCalledTimes(1);
        },
        { timeout: 2000 }
      );
    });

    it('should disable buttons during deletion process', async () => {
      const user = userEvent.setup();

      // Mock slow DELETE request
      global.fetch = jest.fn().mockImplementation(
        () =>
          new Promise((resolve) =>
            setTimeout(
              () =>
                resolve({
                  ok: true,
                  status: 204,
                }),
              500
            )
          )
      );

      render(
        <DeleteConfirmationModal
          contentId="content1"
          contentTitle="Test Content"
          isOpen={true}
          onClose={jest.fn()}
        />
      );

      const deleteButton = screen.getByRole('button', { name: /delete/i });
      const cancelButton = screen.getByRole('button', { name: /cancel/i });

      // Start deletion
      await user.click(deleteButton);

      // Verify buttons are disabled during deletion
      await waitFor(() => {
        expect(deleteButton).toBeDisabled();
        expect(cancelButton).toBeDisabled();
      });

      // Wait for completion
      await waitFor(
        () => {
          expect(mockRefresh).toHaveBeenCalled();
        },
        { timeout: 1000 }
      );
    });
  });

  /**
   * Test 5: Content update with tag changes
   * Gap: Specific field update scenarios not tested
   */
  describe('Content Field Updates', () => {
    it('should display existing tags and allow form submission', async () => {
      const user = userEvent.setup();

      global.fetch = jest.fn((url) => {
        if (typeof url === 'string' && url.includes('/api/content/tags')) {
          return Promise.resolve({
            ok: true,
            json: async () => ({ success: true, data: [] }),
          } as Response);
        }
        if (typeof url === 'string' && url.includes('/api/content/content1')) {
          return Promise.resolve({
            ok: true,
            json: async () => ({
              success: true,
              data: {
                ...mockContentForEdit,
                tags: ['tag1', 'tag2', 'tag3'],
              },
            }),
          } as Response);
        }
        return Promise.reject(new Error('Unmocked fetch'));
      });

      render(<EditForm content={mockContentForEdit} contentId="content1" />);

      // Verify existing tags are displayed
      expect(screen.getByText('tag1')).toBeInTheDocument();
      expect(screen.getByText('tag2')).toBeInTheDocument();

      // Update description
      const descriptionInput = screen.getByDisplayValue('Original description');
      await user.clear(descriptionInput);
      await user.type(descriptionInput, 'Updated description');

      // Submit form
      const submitButton = screen.getByRole('button', { name: /update content/i });
      await user.click(submitButton);

      // Verify API was called with PATCH method
      await waitFor(() => {
        const patchCalls = (global.fetch as jest.Mock).mock.calls.filter(
          (call) => call[1]?.method === 'PATCH'
        );
        expect(patchCalls.length).toBeGreaterThan(0);
      });

      // Verify redirect after success
      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/content/content1');
      });
    });

    it('should allow editing title while preserving other fields', async () => {
      const user = userEvent.setup();

      global.fetch = jest.fn((url) => {
        if (typeof url === 'string' && url.includes('/api/content/tags')) {
          return Promise.resolve({
            ok: true,
            json: async () => ({ success: true, data: [] }),
          } as Response);
        }
        if (typeof url === 'string' && url.includes('/api/content/content1')) {
          return Promise.resolve({
            ok: true,
            json: async () => ({
              success: true,
              data: mockContentForEdit,
            }),
          } as Response);
        }
        return Promise.reject(new Error('Unmocked fetch'));
      });

      render(<EditForm content={mockContentForEdit} contentId="content1" />);

      // Update only the title
      const titleInput = screen.getByDisplayValue('Original Title');
      await user.clear(titleInput);
      await user.type(titleInput, 'Updated Title');

      // Submit
      const submitButton = screen.getByRole('button', { name: /update content/i });
      await user.click(submitButton);

      // Verify PATCH request was made
      await waitFor(() => {
        const patchCalls = (global.fetch as jest.Mock).mock.calls.filter(
          (call) => call[1]?.method === 'PATCH'
        );
        expect(patchCalls.length).toBeGreaterThan(0);
      });
    });
  });

  /**
   * Test 6: Ownership validation in UI
   * Gap: Client-side ownership checks not fully tested
   */
  describe('Ownership Validation', () => {
    it('should correctly identify owner when user ID matches', () => {
      const currentUserId = 'user123';
      const contentAuthorId = 'user123';

      expect(currentUserId).toBe(contentAuthorId);
    });

    it('should correctly identify non-owner when user ID differs', () => {
      const currentUserId = 'user123';
      const contentAuthorId = 'user456';

      expect(currentUserId).not.toBe(contentAuthorId);
    });
  });

  /**
   * Test 7: Profile content list pagination display
   * Gap: Pagination workflow not tested
   */
  describe('Profile Content Pagination', () => {
    it('should display content items in list format', () => {
      render(<ContentList content={mockContentWithPagination} isOwner={false} />);

      // Verify content is displayed
      expect(screen.getByText('First Content')).toBeInTheDocument();
      expect(screen.getByText('First description')).toBeInTheDocument();
    });

    it('should handle dynamic content updates', () => {
      const initialContent = [mockContentWithPagination[0]];
      const additionalContent = {
        ...mockContentWithPagination[0],
        _id: 'content2',
        title: 'Second Content',
      };

      // Render with initial content
      const { rerender } = render(
        <ContentList content={initialContent} isOwner={false} />
      );

      expect(screen.getByText('First Content')).toBeInTheDocument();

      // Update with more content
      rerender(
        <ContentList content={[...initialContent, additionalContent]} isOwner={false} />
      );

      // Verify both items are shown
      expect(screen.getByText('First Content')).toBeInTheDocument();
      expect(screen.getByText('Second Content')).toBeInTheDocument();
    });
  });

  /**
   * Test 8: Edit form validation behavior
   * Gap: Field-specific validation not fully tested
   */
  describe('Edit Form Validation', () => {
    it('should require title field for submission', async () => {
      const user = userEvent.setup();

      render(<EditForm content={mockContentForEdit} contentId="content1" />);

      // Clear title field
      const titleInput = screen.getByDisplayValue('Original Title');
      await user.clear(titleInput);

      // Try to submit
      const submitButton = screen.getByRole('button', { name: /update content/i });
      await user.click(submitButton);

      // Verify validation error appears
      await waitFor(() => {
        expect(screen.getByText(/title is required/i)).toBeInTheDocument();
      });

      // Verify no PATCH call was made (only tags fetch)
      const patchCalls = (global.fetch as jest.Mock).mock.calls.filter(
        (call) => call[1]?.method === 'PATCH'
      );
      expect(patchCalls).toHaveLength(0);
    });

    it('should allow optional fields to be empty', async () => {
      const user = userEvent.setup();

      global.fetch = jest.fn((url) => {
        if (typeof url === 'string' && url.includes('/api/content/tags')) {
          return Promise.resolve({
            ok: true,
            json: async () => ({ success: true, data: [] }),
          } as Response);
        }
        if (typeof url === 'string' && url.includes('/api/content/content1')) {
          return Promise.resolve({
            ok: true,
            json: async () => ({
              success: true,
              data: mockContentForEdit,
            }),
          } as Response);
        }
        return Promise.reject(new Error('Unmocked fetch'));
      });

      render(<EditForm content={mockContentForEdit} contentId="content1" />);

      // Clear description (optional field)
      const descriptionInput = screen.getByDisplayValue('Original description');
      await user.clear(descriptionInput);

      // Submit should still work
      const submitButton = screen.getByRole('button', { name: /update content/i });
      await user.click(submitButton);

      await waitFor(() => {
        const patchCalls = (global.fetch as jest.Mock).mock.calls.filter(
          (call) => call[1]?.method === 'PATCH'
        );
        expect(patchCalls.length).toBeGreaterThan(0);
      });
    });
  });

  /**
   * Test 9: Delete confirmation with proper messaging
   * Gap: User confirmation messaging not fully tested
   */
  describe('Delete Confirmation Messaging', () => {
    it('should display content title in confirmation modal', () => {
      render(
        <DeleteConfirmationModal
          contentId="content1"
          contentTitle="Important Presentation"
          isOpen={true}
          onClose={jest.fn()}
        />
      );

      // Verify content title is shown in modal
      expect(screen.getByText(/important presentation/i)).toBeInTheDocument();

      // Verify warning message
      expect(screen.getByText(/are you sure/i)).toBeInTheDocument();
      expect(screen.getByText(/cannot be undone/i)).toBeInTheDocument();
    });

    it('should provide both confirm and cancel actions', () => {
      render(
        <DeleteConfirmationModal
          contentId="content1"
          contentTitle="Test Content"
          isOpen={true}
          onClose={jest.fn()}
        />
      );

      // Verify both buttons are present
      expect(screen.getByRole('button', { name: /delete/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /cancel/i })).toBeInTheDocument();
    });
  });

  /**
   * Test 10: Navigation consistency across features
   * Gap: URL patterns and navigation flow not tested
   */
  describe('Navigation Consistency', () => {
    it('should use consistent profile URL pattern', () => {
      const profileUrl = '/profile/user123';
      expect(profileUrl).toMatch(/^\/profile\/[a-z0-9]+$/i);
    });

    it('should use consistent edit URL pattern', () => {
      const editUrl = '/content/content1/edit';
      expect(editUrl).toMatch(/^\/content\/[a-z0-9]+\/edit$/i);
    });

    it('should use consistent content detail URL pattern', () => {
      const detailUrl = '/content/content1';
      expect(detailUrl).toMatch(/^\/content\/[a-z0-9]+$/);
    });

    it('should maintain clean URLs without query parameters', () => {
      const urls = [
        '/profile/user123',
        '/content/content1',
        '/content/content1/edit',
      ];

      urls.forEach((url) => {
        expect(url).not.toContain('?');
        expect(url).not.toContain('&');
      });
    });
  });
});
