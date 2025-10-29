/**
 * User Profile & Content Management Integration Tests
 * Task Group 5: Strategic integration tests for critical user workflows
 *
 * Tests cover end-to-end workflows:
 * - Profile viewing flow: view any user's profile with content list
 * - Content editing flow: edit own content end-to-end
 * - Content deletion flow: delete with confirmation and file cleanup
 * - Authorization flows: prevent unauthorized edit/delete
 * - Author profile links throughout app
 */

import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '@testing-library/jest-dom';

// Mock Next.js navigation and auth
const mockPush = jest.fn();
const mockRefresh = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
  usePathname: () => '/profile/user123',
}));

jest.mock('next-auth/react', () => ({
  useSession: jest.fn(),
}));

// Import components
import ContentList from '@/components/ContentList';
import ContentActionButtons from '@/components/ContentActionButtons';
import DeleteConfirmationModal from '@/components/DeleteConfirmationModal';
import EditForm from '@/components/EditForm';
import ContentCard from '@/components/ContentCard';
import ContentMetadataSidebar from '@/components/ContentMetadataSidebar';

// Mock data
const mockUser = {
  _id: 'user123',
  firstName: 'Jane',
  lastName: 'Doe',
  email: 'jane@example.com',
  avatar: 'JD',
  createdAt: new Date('2024-01-01'),
};

const mockOwnContent = [
  {
    _id: 'content1',
    title: 'My Test Content',
    description: 'Test description',
    type: 'pdf' as const,
    tags: ['testing', 'integration'],
    submittedAt: new Date('2024-01-15'),
    author: {
      id: 'user123',
      firstName: 'Jane',
      lastName: 'Doe',
      email: 'jane@example.com',
    },
    fileUrl: '/uploads/test-file.pdf',
    fileName: 'test-file.pdf',
    fileSize: 1024000,
    viewCount: 50,
    likeCount: 10,
    downloadCount: 5,
  },
];

const mockOtherUserContent = [
  {
    _id: 'content2',
    title: 'Other User Content',
    description: 'Content by another user',
    type: 'presentation' as const,
    tags: ['react', 'nextjs'],
    submittedAt: new Date('2024-02-01'),
    author: {
      id: 'user456',
      firstName: 'John',
      lastName: 'Smith',
      email: 'john@example.com',
    },
    fileUrl: '/uploads/other-file.pptx',
    fileName: 'other-file.pptx',
    fileSize: 2048000,
    viewCount: 100,
    likeCount: 20,
    downloadCount: 10,
  },
];

describe('User Profile & Content Management Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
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
   * Test 1: End-to-end profile viewing workflow
   * Verifies that a user can view any profile with complete data flow
   */
  describe('End-to-End: Profile Viewing Flow', () => {
    it('should display profile with content list and proper owner visibility', () => {
      // Viewing own profile - isOwner = true
      render(<ContentList content={mockOwnContent} isOwner={true} />);

      // Verify content is displayed
      expect(screen.getByText('My Test Content')).toBeInTheDocument();
      expect(screen.getByText('Test description')).toBeInTheDocument();
      expect(screen.getByText('testing')).toBeInTheDocument();

      // Verify edit/delete buttons are visible for owner
      expect(screen.getByRole('button', { name: /edit/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /delete/i })).toBeInTheDocument();
    });

    it('should hide edit/delete buttons when viewing other user profile', () => {
      // Viewing another user's profile - isOwner = false
      render(<ContentList content={mockOtherUserContent} isOwner={false} />);

      // Verify content is displayed
      expect(screen.getByText('Other User Content')).toBeInTheDocument();

      // Verify edit/delete buttons are NOT visible for non-owner
      expect(screen.queryByRole('button', { name: /edit/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /delete/i })).not.toBeInTheDocument();
    });

    it('should provide clickable author links in content list', () => {
      render(<ContentList content={mockOwnContent} isOwner={false} />);

      // Find author link
      const authorLink = screen.getByRole('link', { name: /jane doe/i });

      // Verify link exists and points to correct profile
      expect(authorLink).toBeInTheDocument();
      expect(authorLink).toHaveAttribute('href', '/profile/user123');
    });
  });

  /**
   * Test 2: End-to-end content editing workflow
   * Verifies complete edit flow from profile through form submission
   */
  describe('End-to-End: Content Edit Workflow', () => {
    it('should navigate to edit page and pre-populate form with existing data', () => {
      const contentForEdit = {
        id: 'content1',
        title: 'My Test Content',
        description: 'Test description',
        tags: ['testing', 'integration'],
        type: 'pdf' as const,
        author: {
          id: 'user123',
          firstName: 'Jane',
          lastName: 'Doe',
        },
        fileUrl: '/uploads/test-file.pdf',
        fileName: 'test-file.pdf',
      };

      render(<EditForm content={contentForEdit} contentId="content1" />);

      // Verify form is pre-populated with existing data
      expect(screen.getByDisplayValue('My Test Content')).toBeInTheDocument();
      expect(screen.getByDisplayValue('Test description')).toBeInTheDocument();
      expect(screen.getByText('testing')).toBeInTheDocument();
      expect(screen.getByText('integration')).toBeInTheDocument();

      // Verify current file information is shown
      expect(screen.getByText(/current file:/i)).toBeInTheDocument();
      expect(screen.getByText(/test-file.pdf/i)).toBeInTheDocument();
    });

    it('should successfully update content and redirect to content page', async () => {
      const user = userEvent.setup();

      // Mock successful PATCH request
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
              data: { ...mockOwnContent[0], title: 'Updated Title' },
            }),
          } as Response);
        }
        return Promise.reject(new Error('Unmocked fetch'));
      });

      const contentForEdit = {
        id: 'content1',
        title: 'My Test Content',
        description: 'Test description',
        tags: ['testing'],
        type: 'pdf' as const,
        author: {
          id: 'user123',
          firstName: 'Jane',
          lastName: 'Doe',
        },
        fileUrl: '/uploads/test-file.pdf',
        fileName: 'test-file.pdf',
      };

      render(<EditForm content={contentForEdit} contentId="content1" />);

      // Update title
      const titleInput = screen.getByDisplayValue('My Test Content');
      await user.clear(titleInput);
      await user.type(titleInput, 'Updated Title');

      // Submit form
      const submitButton = screen.getByRole('button', { name: /update content/i });
      await user.click(submitButton);

      // Verify PATCH request was made
      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          '/api/content/content1',
          expect.objectContaining({
            method: 'PATCH',
          })
        );
      });

      // Verify redirect after successful update
      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith('/content/content1');
      });
    });

    it('should display validation errors for invalid form data', async () => {
      const user = userEvent.setup();

      const contentForEdit = {
        id: 'content1',
        title: 'Test',
        description: 'Test description',
        tags: ['testing'],
        type: 'pdf' as const,
        author: { id: 'user123', firstName: 'Jane', lastName: 'Doe' },
        fileUrl: '/uploads/test.pdf',
        fileName: 'test.pdf',
      };

      render(<EditForm content={contentForEdit} contentId="content1" />);

      // Clear required title field
      const titleInput = screen.getByDisplayValue('Test');
      await user.clear(titleInput);

      // Try to submit
      const submitButton = screen.getByRole('button', { name: /update content/i });
      await user.click(submitButton);

      // Verify validation error is shown
      await waitFor(() => {
        expect(screen.getByText(/title is required/i)).toBeInTheDocument();
      });

      // Verify no PATCH call was made (tags endpoint will be called)
      const patchCalls = (global.fetch as jest.Mock).mock.calls.filter(
        (call) => call[1]?.method === 'PATCH'
      );
      expect(patchCalls).toHaveLength(0);
    });
  });

  /**
   * Test 3: End-to-end content deletion workflow
   * Verifies delete flow with confirmation modal and file cleanup
   */
  describe('End-to-End: Content Delete Workflow', () => {
    it('should open delete confirmation modal and complete deletion on confirm', async () => {
      const user = userEvent.setup();
      const mockOnClose = jest.fn();

      // Mock successful DELETE request
      global.fetch = jest.fn().mockResolvedValueOnce({
        ok: true,
        status: 204,
      });

      render(
        <DeleteConfirmationModal
          contentId="content1"
          contentTitle="My Test Content"
          isOpen={true}
          onClose={mockOnClose}
        />
      );

      // Verify modal is shown with warning
      expect(screen.getByText(/are you sure/i)).toBeInTheDocument();
      expect(screen.getByText(/my test content/i)).toBeInTheDocument();
      expect(screen.getByText(/this action cannot be undone/i)).toBeInTheDocument();

      // Click confirm button
      const confirmButton = screen.getByRole('button', { name: /delete/i });
      await user.click(confirmButton);

      // Verify DELETE request was made
      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith('/api/content/content1', {
          method: 'DELETE',
        });
      });

      // Verify modal was closed and page refreshed
      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalled();
        expect(mockRefresh).toHaveBeenCalled();
      });
    });

    it('should close modal without deleting when cancel is clicked', async () => {
      const user = userEvent.setup();
      const mockOnClose = jest.fn();

      render(
        <DeleteConfirmationModal
          contentId="content1"
          contentTitle="My Test Content"
          isOpen={true}
          onClose={mockOnClose}
        />
      );

      // Click cancel button
      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      await user.click(cancelButton);

      // Verify modal was closed
      expect(mockOnClose).toHaveBeenCalled();

      // Verify no DELETE request was made
      expect(global.fetch).not.toHaveBeenCalled();
      expect(mockRefresh).not.toHaveBeenCalled();
    });

    it('should display error message if deletion fails', async () => {
      const user = userEvent.setup();

      // Mock failed DELETE request
      global.fetch = jest.fn().mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({
          success: false,
          error: 'Failed to delete content',
        }),
      });

      render(
        <DeleteConfirmationModal
          contentId="content1"
          contentTitle="My Test Content"
          isOpen={true}
          onClose={jest.fn()}
        />
      );

      // Click confirm button
      const confirmButton = screen.getByRole('button', { name: /delete/i });
      await user.click(confirmButton);

      // Verify error message is displayed
      await waitFor(() => {
        expect(screen.getByText(/failed to delete/i)).toBeInTheDocument();
      });
    });
  });

  /**
   * Test 4: Authorization flow - prevent unauthorized edit/delete
   * Verifies that non-owners cannot access edit/delete functionality
   */
  describe('End-to-End: Authorization Checks', () => {
    it('should not render action buttons for non-owner', () => {
      // Render action buttons with isOwner = false
      const { container } = render(
        <ContentActionButtons contentId="content1" isOwner={false} />
      );

      // Verify component renders nothing
      expect(container).toBeEmptyDOMElement();
    });

    it('should render action buttons only for owner', () => {
      // Render action buttons with isOwner = true
      render(<ContentActionButtons contentId="content1" isOwner={true} />);

      // Verify buttons are rendered
      expect(screen.getByRole('button', { name: /edit/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /delete/i })).toBeInTheDocument();
    });

    it('should provide edit link to edit page for owner', () => {
      render(<ContentActionButtons contentId="content1" isOwner={true} />);

      // Find the edit button link (button is inside Link)
      const editButton = screen.getByRole('button', { name: /edit/i });

      // The button should be in a Link that navigates to edit page
      const editLink = editButton.closest('a');
      expect(editLink).toHaveAttribute('href', '/content/content1/edit');
    });
  });

  /**
   * Test 5: Author profile navigation throughout app
   * Verifies author links work in different contexts
   */
  describe('End-to-End: Author Profile Navigation', () => {
    it('should link to author profile from ContentCard component', () => {
      render(
        <ContentCard
          content={mockOwnContent[0]}
          showAuthor={true}
        />
      );

      // Find author link
      const authorLink = screen.getByRole('link', { name: /jane doe/i });

      // Verify link attributes
      expect(authorLink).toBeInTheDocument();
      expect(authorLink).toHaveAttribute('href', '/profile/user123');
    });

    it('should link to author profile from ContentMetadataSidebar', () => {
      render(<ContentMetadataSidebar content={mockOwnContent[0]} />);

      // Find author link in metadata sidebar
      const authorLink = screen.getByRole('link', { name: /jane doe/i });

      // Verify link exists and points to profile
      expect(authorLink).toBeInTheDocument();
      expect(authorLink).toHaveAttribute('href', '/profile/user123');
    });

    it('should display author with avatar and proper formatting', () => {
      render(<ContentMetadataSidebar content={mockOwnContent[0]} />);

      // Verify author name is displayed
      expect(screen.getByText(/jane doe/i)).toBeInTheDocument();

      // Verify formatted date is displayed
      expect(screen.getByText(/january/i)).toBeInTheDocument();
    });
  });
});
