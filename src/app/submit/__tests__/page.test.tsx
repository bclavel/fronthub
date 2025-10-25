/**
 * Submit Page Tests
 * Focused tests for critical submission form behaviors
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import SubmitPage from '@/app/submit/page';

// Mock Next.js router
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

// Mock fetch
global.fetch = jest.fn();

describe('Submit Page', () => {
  const mockPush = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
    });
  });

  it('renders submission form with all required fields', () => {
    render(<SubmitPage />);

    expect(screen.getByText(/submit content/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/title/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/description/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/upload file/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/external url/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/tags/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /submit content/i })).toBeInTheDocument();
  });

  it('displays loading state during submission', async () => {
    (global.fetch as jest.Mock).mockImplementation(() =>
      new Promise(resolve => setTimeout(resolve, 100))
    );

    render(<SubmitPage />);

    const submitButton = screen.getByRole('button', { name: /submit content/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/submitting/i)).toBeInTheDocument();
    });
  });

  it('redirects to success page on successful submission', async () => {
    const mockResponse = {
      success: true,
      data: { id: '123', title: 'Test Content', type: 'pdf', submittedAt: new Date() },
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => mockResponse,
    });

    render(<SubmitPage />);

    const titleInput = screen.getByLabelText(/title/i);
    const externalUrlInput = screen.getByLabelText(/external url/i);
    const submitButton = screen.getByRole('button', { name: /submit content/i });

    fireEvent.change(titleInput, { target: { value: 'Test Content' } });
    fireEvent.change(externalUrlInput, { target: { value: 'https://example.com' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/submit/success?id=123');
    });
  });

  it('displays error message on submission failure', async () => {
    const mockError = {
      success: false,
      error: 'Submission failed',
    };

    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => mockError,
    });

    render(<SubmitPage />);

    const externalUrlInput = screen.getByLabelText(/external url/i);
    const submitButton = screen.getByRole('button', { name: /submit content/i });

    fireEvent.change(externalUrlInput, { target: { value: 'https://example.com' } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/submission failed/i);
    });
  });
});
