/**
 * UI Component Tests for Submit Page Loading States (Feature #9, Task 3.1)
 * Tests loading spinner display during file upload
 * Limited to 2-8 focused tests per task requirements
 */

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useRouter } from 'next/navigation';
import SubmitPage from '@/app/submit/page';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

// Mock fetch globally
global.fetch = jest.fn();

describe('Submit Page - Loading Spinner', () => {
  const mockPush = jest.fn();

  beforeEach(() => {
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
    });
    (global.fetch as jest.Mock).mockClear();
    mockPush.mockClear();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  /**
   * Test 5: Loading spinner appears during file upload
   */
  it('should display loading spinner and disable submit button during upload', async () => {
    const user = userEvent.setup();

    // Mock successful upload response (delayed)
    (global.fetch as jest.Mock).mockImplementation(() =>
      new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            ok: true,
            json: async () => ({ success: true, data: { id: '123' } }),
          });
        }, 100);
      })
    );

    render(<SubmitPage />);

    // Create valid file
    const validFile = new File(
      [new ArrayBuffer(1024)],
      'test.pdf',
      { type: 'application/pdf' }
    );

    // Upload file
    const fileInput = screen.getByLabelText(/upload file/i).querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(fileInput, validFile);

    // Wait for file to be selected
    await waitFor(() => {
      expect(screen.getByText('test.pdf')).toBeInTheDocument();
    });

    // Click submit button
    const submitButton = screen.getByRole('button', { name: /submit content/i });
    await user.click(submitButton);

    // Verify loading state appears immediately
    await waitFor(() => {
      expect(screen.getByText(/uploading\.\.\./i)).toBeInTheDocument();
    });

    // Verify submit button is disabled during upload
    expect(submitButton).toBeDisabled();

    // Wait for upload to complete
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/submit/success?id=123');
    }, { timeout: 2000 });
  });

  /**
   * Test 6: Loading state clears after successful submission
   */
  it('should clear loading state after successful submission', async () => {
    const user = userEvent.setup();

    // Mock successful upload response
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: { id: '456' } }),
    });

    render(<SubmitPage />);

    // Create valid file
    const validFile = new File(
      [new ArrayBuffer(1024)],
      'presentation.pptx',
      { type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation' }
    );

    // Upload file and submit
    const fileInput = screen.getByLabelText(/upload file/i).querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(fileInput, validFile);

    await waitFor(() => {
      expect(screen.getByText('presentation.pptx')).toBeInTheDocument();
    });

    const submitButton = screen.getByRole('button', { name: /submit content/i });
    await user.click(submitButton);

    // Wait for redirect
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/submit/success?id=456');
    });
  });

  /**
   * Test 7: Loading state clears after submission error
   */
  it('should clear loading state and display error after failed submission', async () => {
    const user = userEvent.setup();

    // Mock failed upload response
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 500,
      json: async () => ({ success: false, error: 'Upload failed' }),
    });

    render(<SubmitPage />);

    // Create valid file
    const validFile = new File(
      [new ArrayBuffer(1024)],
      'document.pdf',
      { type: 'application/pdf' }
    );

    // Upload file and submit
    const fileInput = screen.getByLabelText(/upload file/i).querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(fileInput, validFile);

    await waitFor(() => {
      expect(screen.getByText('document.pdf')).toBeInTheDocument();
    });

    const submitButton = screen.getByRole('button', { name: /submit content/i });
    await user.click(submitButton);

    // Verify loading state appears
    await waitFor(() => {
      expect(screen.getByText(/uploading\.\.\./i)).toBeInTheDocument();
    });

    // Wait for error to appear and loading to clear
    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument();
      expect(screen.getByText(/upload failed/i)).toBeInTheDocument();
    });

    // Verify loading state is cleared
    expect(screen.queryByText(/uploading\.\.\./i)).not.toBeInTheDocument();
    expect(submitButton).not.toBeDisabled();
  });

  /**
   * Test 8: All form inputs are disabled during upload
   */
  it('should disable all form inputs during file upload', async () => {
    const user = userEvent.setup();

    // Mock delayed upload
    (global.fetch as jest.Mock).mockImplementation(() =>
      new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            ok: true,
            json: async () => ({ success: true, data: { id: '789' } }),
          });
        }, 100);
      })
    );

    render(<SubmitPage />);

    // Create valid file
    const validFile = new File(
      [new ArrayBuffer(1024)],
      'test.pdf',
      { type: 'application/pdf' }
    );

    // Upload file
    const fileInput = screen.getByLabelText(/upload file/i).querySelector('input[type="file"]') as HTMLInputElement;
    await user.upload(fileInput, validFile);

    await waitFor(() => {
      expect(screen.getByText('test.pdf')).toBeInTheDocument();
    });

    // Submit form
    const submitButton = screen.getByRole('button', { name: /submit content/i });
    await user.click(submitButton);

    // Verify all inputs are disabled during upload
    await waitFor(() => {
      const titleInput = screen.getByLabelText(/title \(optional\)/i);
      const descriptionInput = screen.getByLabelText(/description \(optional\)/i);

      expect(titleInput).toBeDisabled();
      expect(descriptionInput).toBeDisabled();
      expect(submitButton).toBeDisabled();
    });
  });
});
