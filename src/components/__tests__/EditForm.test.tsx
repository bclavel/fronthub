/**
 * EditForm Component Tests
 * Tests for content edit form component
 * Focus on form submission, validation, and error handling
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import EditForm from '../EditForm';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

// Mock TagAutocomplete
jest.mock('../TagAutocomplete', () => ({
  TagAutocomplete: ({ value, onChange }: any) => (
    <div data-testid="tag-autocomplete">
      {value?.map((tag: string) => (
        <span key={tag}>{tag}</span>
      ))}
    </div>
  ),
}));

// Mock fetch
global.fetch = jest.fn();

describe('EditForm', () => {
  const mockPush = jest.fn();
  const mockContent = {
    id: 'test-content-id',
    title: 'Test Content',
    description: 'Test Description',
    tags: ['tag1', 'tag2'],
    type: 'presentation' as const,
    author: {
      id: 'test-user-id',
      firstName: 'Test',
      lastName: 'User',
    },
    fileUrl: '/uploads/test-file.pdf',
    fileName: 'test-file.pdf',
  };

  beforeEach(() => {
    jest.clearAllMocks();

    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
    });
  });

  it('renders form with pre-populated data', () => {
    render(<EditForm content={mockContent} contentId="test-content-id" />);

    expect(screen.getByDisplayValue('Test Content')).toBeInTheDocument();
    expect(screen.getByDisplayValue('Test Description')).toBeInTheDocument();
    expect(screen.getByText('tag1')).toBeInTheDocument();
    expect(screen.getByText('tag2')).toBeInTheDocument();
  });

  it('displays current file information', () => {
    render(<EditForm content={mockContent} contentId="test-content-id" />);

    expect(screen.getByText(/current file:/i)).toBeInTheDocument();
    expect(screen.getByText(/test-file.pdf/i)).toBeInTheDocument();
  });

  it('submits form with updated data', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: mockContent }),
    });

    render(<EditForm content={mockContent} contentId="test-content-id" />);

    const submitButton = screen.getByRole('button', { name: /update content/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/content/test-content-id',
        expect.objectContaining({
          method: 'PATCH',
        })
      );
    });
  });

  it('redirects to content page on successful update', async () => {
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: mockContent }),
    });

    render(<EditForm content={mockContent} contentId="test-content-id" />);

    const submitButton = screen.getByRole('button', { name: /update content/i });
    fireEvent.click(submitButton);

    await waitFor(
      () => {
        expect(mockPush).toHaveBeenCalledWith('/content/test-content-id');
      },
      { timeout: 3000 }
    );
  });

  it('requires title field', async () => {
    render(<EditForm content={mockContent} contentId="test-content-id" />);

    const titleInput = screen.getByDisplayValue('Test Content');
    fireEvent.change(titleInput, { target: { value: '' } });

    const submitButton = screen.getByRole('button', { name: /update content/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(screen.getByText(/title is required/i)).toBeInTheDocument();
    });
  });

  it('navigates back to content page on cancel', () => {
    render(<EditForm content={mockContent} contentId="test-content-id" />);

    const cancelButton = screen.getByRole('button', { name: /cancel/i });
    fireEvent.click(cancelButton);

    expect(mockPush).toHaveBeenCalledWith('/content/test-content-id');
  });
});
