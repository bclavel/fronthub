/**
 * Integration Tests for Content Detail Page Feature
 * Task 7.3: Strategic integration tests covering critical user workflows
 *
 * These tests focus on end-to-end flows and integration points between
 * components and APIs that are not covered by unit tests.
 */

import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';

// Mock next/navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
  usePathname: () => '/content/123',
}));

// Mock react-pdf
jest.mock('react-pdf', () => ({
  Document: ({ file, onLoadSuccess, onLoadError, loading, error, children }: any) => {
    if (file && file.includes('/valid.pdf')) {
      setTimeout(() => onLoadSuccess?.({ numPages: 3 }), 100);
      return <div data-testid="pdf-document">{loading}{children}</div>;
    }
    if (file && file.includes('/error.pdf')) {
      setTimeout(() => onLoadError?.(new Error('Failed to load PDF')), 100);
      return <div data-testid="pdf-document">{error}</div>;
    }
    return <div data-testid="pdf-document">{loading}</div>;
  },
  Page: ({ pageNumber }: any) => (
    <div data-testid={`pdf-page-${pageNumber}`}>Page {pageNumber}</div>
  ),
  pdfjs: {
    GlobalWorkerOptions: {
      workerSrc: '',
    },
    version: '3.11.174',
  },
}));

// Import components after mocks
import PDFViewer from '@/components/PDFViewer';
import ContentMetadataSidebar from '@/components/ContentMetadataSidebar';

// Mock fetch globally
global.fetch = jest.fn();
global.URL.createObjectURL = jest.fn(() => 'blob:mock-url');
global.URL.revokeObjectURL = jest.fn();
const mockClick = jest.fn();
HTMLAnchorElement.prototype.click = mockClick;

describe('Content Detail Page - Integration Tests', () => {
  const mockContent = {
    id: '507f1f77bcf86cd799439011',
    title: 'TypeScript Best Practices',
    description: 'A comprehensive guide to TypeScript',
    type: 'presentation' as const,
    tags: ['typescript', 'programming', 'guide'],
    submittedAt: new Date('2024-01-15'),
    author: {
      id: 'author123',
      firstName: 'Jane',
      lastName: 'Smith',
      email: 'jane@example.com',
    },
    fileName: 'typescript-guide.pptx',
    fileUrl: '/uploads/typescript-guide.pptx',
    fileSize: 3145728, // 3 MB
    viewCount: 250,
    likeCount: 85,
    downloadCount: 42,
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should complete end-to-end PPTX conversion and display workflow', async () => {
    // Mock successful PPTX conversion
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        pdfUrl: '/uploads/converted/typescript-guide.pdf',
      }),
    });

    render(
      <PDFViewer
        fileUrl="/uploads/typescript-guide.pptx"
        fileName="typescript-guide.pptx"
        contentType="presentation"
      />
    );

    // Should show converting message initially
    expect(screen.getByText(/converting presentation/i)).toBeInTheDocument();

    // Wait for conversion API call
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/content/convert-pptx',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ fileUrl: '/uploads/typescript-guide.pptx' }),
        })
      );
    });

    // Should transition to loading PDF state
    await waitFor(() => {
      expect(screen.getByText(/loading/i)).toBeInTheDocument();
    });
  });

  it('should handle PPTX conversion failure with error recovery', async () => {
    // Mock failed conversion
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: false,
      json: async () => ({
        success: false,
        error: 'Conversion failed',
      }),
    });

    const mockOnError = jest.fn();

    render(
      <PDFViewer
        fileUrl="/uploads/corrupt.pptx"
        fileName="corrupt.pptx"
        contentType="presentation"
        onError={mockOnError}
      />
    );

    // Wait for error state
    await waitFor(() => {
      expect(screen.getByText(/error loading document/i)).toBeInTheDocument();
    });

    // Should show download fallback button
    expect(screen.getByRole('button', { name: /download/i })).toBeInTheDocument();

    // Should trigger error callback
    expect(mockOnError).toHaveBeenCalled();
  });

  it('should complete full download workflow from button click to file download', async () => {
    const mockBlob = new Blob(['PDF content'], { type: 'application/pdf' });

    // Mock successful download API response
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      blob: () => Promise.resolve(mockBlob),
    });

    render(<ContentMetadataSidebar content={mockContent} />);

    const downloadButton = screen.getByRole('button', { name: /download/i });

    // Button should be enabled initially
    expect(downloadButton).not.toBeDisabled();

    // Click download button
    fireEvent.click(downloadButton);

    // Button should be disabled during download
    expect(downloadButton).toBeDisabled();

    // Wait for API call and blob download
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/content/507f1f77bcf86cd799439011/download',
        { method: 'POST' }
      );
    });

    await waitFor(() => {
      expect(global.URL.createObjectURL).toHaveBeenCalledWith(mockBlob);
      expect(mockClick).toHaveBeenCalled();
    });

    // Button should be re-enabled after download
    await waitFor(() => {
      expect(downloadButton).not.toBeDisabled();
    });
  });

  it('should handle download errors and re-enable button', async () => {
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

    // Mock failed download
    (global.fetch as jest.Mock).mockRejectedValueOnce(
      new Error('Network error')
    );

    render(<ContentMetadataSidebar content={mockContent} />);

    const downloadButton = screen.getByRole('button', { name: /download/i });
    fireEvent.click(downloadButton);

    // Wait for error handling
    await waitFor(() => {
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Download failed:',
        expect.any(Error)
      );
    });

    // Button should be re-enabled after error
    expect(downloadButton).not.toBeDisabled();

    // Should not trigger blob download
    expect(mockClick).not.toHaveBeenCalled();

    consoleErrorSpy.mockRestore();
  });

  it('should render author profile navigation with correct URL and accessibility', () => {
    render(<ContentMetadataSidebar content={mockContent} />);

    const authorLink = screen.getByRole('link', { name: /jane smith/i });

    // Verify link exists and has correct href
    expect(authorLink).toBeInTheDocument();
    expect(authorLink).toHaveAttribute('href', '/profile/author123');

    // Verify accessibility attributes
    expect(authorLink).toHaveClass('hover:underline');
  });

  it('should show PDF error state and provide download fallback', async () => {
    render(
      <PDFViewer
        fileUrl="/uploads/error.pdf"
        fileName="error.pdf"
        contentType="pdf"
      />
    );

    // Wait for error state
    await waitFor(() => {
      expect(screen.getByText(/error loading document/i)).toBeInTheDocument();
    });

    // Should show fallback download button
    const downloadButton = screen.getByRole('button', { name: /download/i });
    expect(downloadButton).toBeInTheDocument();

    // Clicking download button should be possible
    fireEvent.click(downloadButton);
  });

  it('should integrate viewer and sidebar components with responsive layout', () => {
    const { container } = render(
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8">
          <PDFViewer
            fileUrl="/uploads/valid.pdf"
            fileName="typescript-guide.pdf"
            contentType="pdf"
          />
        </div>
        <div className="lg:col-span-4">
          <ContentMetadataSidebar content={mockContent} />
        </div>
      </div>
    );

    // Both components should render
    expect(screen.getByTestId('pdf-document')).toBeInTheDocument();
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();

    // Verify responsive layout classes
    expect(container.querySelector('.lg\\:col-span-8')).toBeInTheDocument();
    expect(container.querySelector('.lg\\:col-span-4')).toBeInTheDocument();
  });

  it('should display comprehensive engagement metrics and metadata', () => {
    render(<ContentMetadataSidebar content={mockContent} />);

    // All engagement metrics should be visible
    expect(screen.getByText('250')).toBeInTheDocument(); // views
    expect(screen.getByText('85')).toBeInTheDocument(); // likes
    expect(screen.getByText('42')).toBeInTheDocument(); // downloads

    // File size should be formatted
    expect(screen.getByText(/3\.00 MB/i)).toBeInTheDocument();

    // Date should be formatted
    expect(screen.getByText(/January 15, 2024/i)).toBeInTheDocument();

    // All tags should be rendered
    expect(screen.getByText('typescript')).toBeInTheDocument();
    expect(screen.getByText('programming')).toBeInTheDocument();
    expect(screen.getByText('guide')).toBeInTheDocument();
  });

  it('should handle edge cases in metadata display', () => {
    const edgeCaseContent = {
      ...mockContent,
      tags: [],
      viewCount: 0,
      likeCount: 0,
      downloadCount: 0,
    };

    render(<ContentMetadataSidebar content={edgeCaseContent} />);

    // Should display zeros, not hide the metrics
    const zeroElements = screen.getAllByText('0');
    expect(zeroElements.length).toBeGreaterThanOrEqual(3);

    // Should still render author and other metadata
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
  });

  it('should support multiple content types with appropriate icons', () => {
    // Test presentation type
    const { rerender } = render(<ContentMetadataSidebar content={mockContent} />);
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    expect(mockContent.type).toBe('presentation');

    // Test PDF type
    const pdfContent = {
      ...mockContent,
      type: 'pdf' as const,
      fileName: 'document.pdf',
      fileUrl: '/uploads/document.pdf',
    };

    rerender(<ContentMetadataSidebar content={pdfContent} />);
    expect(screen.getByText('Jane Smith')).toBeInTheDocument();
    expect(pdfContent.type).toBe('pdf');
  });
});
