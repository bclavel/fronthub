/**
 * Tests for ContentMetadataSidebar Component
 * Focused tests covering metadata rendering and download functionality
 */

import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import ContentMetadataSidebar from '@/components/ContentMetadataSidebar';

// Mock fetch for download API call
global.fetch = jest.fn();

// Mock window.URL methods
global.URL.createObjectURL = jest.fn(() => 'blob:mock-url');
global.URL.revokeObjectURL = jest.fn();

// Mock link click
const mockClick = jest.fn();
HTMLAnchorElement.prototype.click = mockClick;

describe('ContentMetadataSidebar', () => {
  const mockContent = {
    id: '123',
    title: 'Test Presentation',
    description: 'A test presentation about TypeScript',
    type: 'presentation' as const,
    tags: ['typescript', 'react', 'nextjs'],
    submittedAt: new Date('2024-01-15'),
    author: {
      id: 'author123',
      firstName: 'John',
      lastName: 'Doe',
      email: 'john@example.com',
    },
    fileName: 'test-presentation.pptx',
    fileSize: 2621440, // Exactly 2.5 MB
    fileUrl: '/uploads/test-presentation.pptx',
    viewCount: 150,
    likeCount: 42,
    downloadCount: 28,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders all metadata sections correctly', () => {
    render(<ContentMetadataSidebar content={mockContent} />);

    // Check engagement metrics are displayed
    expect(screen.getByText('150')).toBeInTheDocument();
    expect(screen.getByText('42')).toBeInTheDocument();
    expect(screen.getByText('28')).toBeInTheDocument();

    // Check author name is displayed
    expect(screen.getByText('John Doe')).toBeInTheDocument();

    // Check date is formatted and displayed
    expect(screen.getByText(/January 15, 2024/i)).toBeInTheDocument();

    // Check file size is formatted (2621440 bytes = 2.5 MB)
    expect(screen.getByText(/2\.50 MB/i)).toBeInTheDocument();

    // Check tags are displayed
    expect(screen.getByText('typescript')).toBeInTheDocument();
    expect(screen.getByText('react')).toBeInTheDocument();
    expect(screen.getByText('nextjs')).toBeInTheDocument();
  });

  test('author link navigates to profile page', () => {
    render(<ContentMetadataSidebar content={mockContent} />);

    const authorLink = screen.getByRole('link', { name: /john doe/i });
    expect(authorLink).toHaveAttribute('href', '/profile/author123');
  });

  test('download button click triggers download API call', async () => {
    const mockBlob = new Blob(['test'], { type: 'application/octet-stream' });
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      blob: () => Promise.resolve(mockBlob),
    });

    render(<ContentMetadataSidebar content={mockContent} />);

    const downloadButton = screen.getByRole('button', { name: /download/i });
    fireEvent.click(downloadButton);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/content/123/download', {
        method: 'POST',
      });
    });

    // Verify blob download was triggered
    await waitFor(() => {
      expect(mockClick).toHaveBeenCalled();
    });
  });

  test('download button shows disabled state during download', async () => {
    const mockBlob = new Blob(['test'], { type: 'application/octet-stream' });
    (global.fetch as jest.Mock).mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          setTimeout(() => {
            resolve({
              ok: true,
              blob: () => Promise.resolve(mockBlob),
            });
          }, 100);
        })
    );

    render(<ContentMetadataSidebar content={mockContent} />);

    const downloadButton = screen.getByRole('button', { name: /download/i });
    fireEvent.click(downloadButton);

    // Button should be disabled during download
    expect(downloadButton).toBeDisabled();

    // Wait for download to complete
    await waitFor(() => {
      expect(downloadButton).not.toBeDisabled();
    });
  });

  test('download button only shows for uploaded files (not external links)', () => {
    const externalContent = {
      ...mockContent,
      type: 'link' as const,
      fileUrl: undefined,
      fileName: undefined,
      fileSize: undefined,
    };

    render(<ContentMetadataSidebar content={externalContent} />);

    // Download button should not be present
    const downloadButton = screen.queryByRole('button', { name: /download/i });
    expect(downloadButton).not.toBeInTheDocument();
  });

  test('formats file size correctly as KB for small files', () => {
    const smallFileContent = {
      ...mockContent,
      fileSize: 150000, // 150 KB
    };

    render(<ContentMetadataSidebar content={smallFileContent} />);

    expect(screen.getByText(/146\.48 KB/i)).toBeInTheDocument();
  });

  test('displays author initials in avatar fallback', () => {
    render(<ContentMetadataSidebar content={mockContent} />);

    // Check avatar fallback contains initials
    expect(screen.getByText('JD')).toBeInTheDocument();
  });

  test('handles download error gracefully', async () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
    (global.fetch as jest.Mock).mockRejectedValueOnce(new Error('Network error'));

    render(<ContentMetadataSidebar content={mockContent} />);

    const downloadButton = screen.getByRole('button', { name: /download/i });
    fireEvent.click(downloadButton);

    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Download failed:',
        expect.any(Error)
      );
    });

    // Button should be re-enabled after error
    expect(downloadButton).not.toBeDisabled();

    consoleErrorSpy.mockRestore();
  });
});
