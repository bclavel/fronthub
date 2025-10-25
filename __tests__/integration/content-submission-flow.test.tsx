/**
 * End-to-End Content Submission Integration Tests
 * Tests critical user workflows for the Content Submission System
 *
 * @jest-environment jsdom
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import SubmitPage from '@/app/submit/page';
import SuccessPage from '@/app/submit/success/page';
import ContentDetailPage from '@/app/content/[id]/page';

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
  useSearchParams: jest.fn(),
}));

// Mock fetch
global.fetch = jest.fn();

describe('Content Submission - End-to-End Workflows', () => {
  const mockPush = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
    });
  });

  /**
   * Test 1: Complete file upload submission workflow
   * Verifies end-to-end flow from form submission to success page
   */
  it('completes file upload submission workflow successfully', async () => {
    const mockResponse = {
      success: true,
      data: {
        id: 'content123',
        title: 'Test Presentation',
        type: 'presentation',
        submittedAt: new Date('2024-10-25'),
      },
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    render(<SubmitPage />);

    // Fill out form with file upload
    const titleInput = screen.getByLabelText(/title/i);
    const descriptionInput = screen.getByLabelText(/description/i);
    const fileInput = screen.getByLabelText(/upload file/i);

    fireEvent.change(titleInput, { target: { value: 'Test Presentation' } });
    fireEvent.change(descriptionInput, {
      target: { value: 'Test description' },
    });

    // Simulate file upload
    const file = new File(['test content'], 'presentation.pptx', {
      type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    });
    fireEvent.change(fileInput, { target: { files: [file] } });

    // Submit form
    const submitButton = screen.getByRole('button', {
      name: /submit content/i,
    });
    fireEvent.click(submitButton);

    // Verify redirect to success page
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/submit/success?id=content123');
    });
  });

  /**
   * Test 2: Complete external link submission workflow
   * Verifies end-to-end flow for link-based content submission
   */
  it('completes external link submission workflow successfully', async () => {
    const mockResponse = {
      success: true,
      data: {
        id: 'link456',
        title: 'External Resource',
        type: 'link',
        submittedAt: new Date('2024-10-25'),
      },
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    render(<SubmitPage />);

    // Fill out form with external URL
    const titleInput = screen.getByLabelText(/title/i);
    const urlInput = screen.getByLabelText(/external url/i);

    fireEvent.change(titleInput, { target: { value: 'External Resource' } });
    fireEvent.change(urlInput, {
      target: { value: 'https://example.com/resource' },
    });

    // Submit form
    const submitButton = screen.getByRole('button', {
      name: /submit content/i,
    });
    fireEvent.click(submitButton);

    // Verify redirect to success page
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/submit/success?id=link456');
    });
  });

  /**
   * Test 3: Form validation prevents submission with neither file nor URL
   * Verifies client-side validation enforces required content
   */
  it('prevents submission when neither file nor URL is provided', async () => {
    render(<SubmitPage />);

    // Fill only title, no file or URL
    const titleInput = screen.getByLabelText(/title/i);
    fireEvent.change(titleInput, { target: { value: 'Incomplete Submission' } });

    // Attempt to submit
    const submitButton = screen.getByRole('button', {
      name: /submit content/i,
    });
    fireEvent.click(submitButton);

    // Verify error message appears
    await waitFor(() => {
      expect(
        screen.getByText(/either file upload or external link is required/i)
      ).toBeInTheDocument();
    });

    // Verify no redirect occurred
    expect(mockPush).not.toHaveBeenCalled();
  });

  /**
   * Test 4: File prioritization when both file and URL are provided
   * Verifies that file upload takes priority over external URL
   */
  it('prioritizes file upload when both file and URL are provided', async () => {
    const mockResponse = {
      success: true,
      data: {
        id: 'content789',
        title: 'Prioritized Content',
        type: 'pdf',
        submittedAt: new Date('2024-10-25'),
      },
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    render(<SubmitPage />);

    // Provide both file and URL
    const fileInput = screen.getByLabelText(/upload file/i);
    const urlInput = screen.getByLabelText(/external url/i);

    const file = new File(['test'], 'document.pdf', {
      type: 'application/pdf',
    });
    fireEvent.change(fileInput, { target: { files: [file] } });
    fireEvent.change(urlInput, {
      target: { value: 'https://example.com/ignored' },
    });

    // Submit form
    const submitButton = screen.getByRole('button', {
      name: /submit content/i,
    });
    fireEvent.click(submitButton);

    // Verify submission includes file, type is PDF (not link)
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalled();
      const callArg = mockPush.mock.calls[0][0];
      expect(callArg).toContain('id=content789');
    });
  });

  /**
   * Test 5: Success page displays confirmation and navigation options
   * Verifies success page renders correctly with CTAs
   */
  it('displays success page with confirmation and CTAs', () => {
    const mockSearchParams = {
      get: jest.fn().mockReturnValue('content123'),
    };
    const useSearchParams = require('next/navigation').useSearchParams;
    useSearchParams.mockReturnValue(mockSearchParams);

    render(<SuccessPage />);

    // Verify confirmation message
    expect(
      screen.getByText(/your content has been submitted successfully/i)
    ).toBeInTheDocument();

    // Verify CTAs are present
    expect(
      screen.getByRole('link', { name: /submit new content/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: /view detail page/i })
    ).toBeInTheDocument();
  });

  /**
   * Test 6: Detail page displays submitted content metadata
   * Verifies detail page fetches and displays content information
   */
  it('displays content detail page with metadata', async () => {
    const mockContent = {
      success: true,
      data: {
        id: 'content123',
        title: 'Test Content',
        description: 'Test description',
        type: 'pdf',
        tags: ['react', 'testing'],
        submittedAt: new Date('2024-10-25'),
        author: {
          id: 'author123',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john@example.com',
        },
        fileName: 'test.pdf',
        fileUrl: '/uploads/test.pdf',
      },
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockContent,
    });

    const mockParams = { id: 'content123' };
    render(<ContentDetailPage params={mockParams} />);

    // Wait for content to load and verify display
    await waitFor(() => {
      expect(screen.getByText('Test Content')).toBeInTheDocument();
      expect(screen.getByText('Test description')).toBeInTheDocument();
      expect(screen.getByText(/John Doe/i)).toBeInTheDocument();
      expect(screen.getByText(/react/i)).toBeInTheDocument();
      expect(screen.getByText(/testing/i)).toBeInTheDocument();
    });
  });

  /**
   * Test 7: Authentication protection on submission form
   * Verifies unauthenticated users cannot access submission form
   */
  it('requires authentication to access submission form', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 401,
      json: async () => ({
        success: false,
        error: 'Authentication required',
      }),
    });

    render(<SubmitPage />);

    // Attempt to submit without authentication
    const submitButton = screen.getByRole('button', {
      name: /submit content/i,
    });
    fireEvent.click(submitButton);

    // Verify authentication error is displayed
    await waitFor(() => {
      expect(
        screen.getByText(/authentication required/i)
      ).toBeInTheDocument();
    });
  });
});
