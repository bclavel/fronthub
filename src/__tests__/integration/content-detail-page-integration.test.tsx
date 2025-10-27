/**
 * Content Detail Page Integration Tests
 * Task Group 7: Integration testing for critical user workflows
 *
 * Tests cover end-to-end workflows:
 * - Page load -> View increment -> PDF display -> Metadata display
 * - PPTX conversion -> PDF display workflow
 * - Download button -> API call -> File download
 * - Author link -> Profile navigation
 * - Error handling integration
 */

import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import '@testing-library/jest-dom';
import { rest } from 'msw';
import { setupServer } from 'msw/node';

// Mock Next.js navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    prefetch: jest.fn(),
  }),
  usePathname: () => '/content/123',
}));

// Mock react-pdf components
jest.mock('react-pdf', () => ({
  Document: ({ file, onLoadSuccess, loading, error, children }: any) => {
    // Simulate successful PDF load for valid URLs
    if (file && file.includes('/valid.pdf')) {
      setTimeout(() => onLoadSuccess?.({ numPages: 3 }), 100);
      return <div data-testid="pdf-document">{loading}{children}</div>;
    }
    // Simulate conversion success
    if (file && file.includes('/converted/')) {
      setTimeout(() => onLoadSuccess?.({ numPages: 5 }), 100);
      return <div data-testid="pdf-document">{loading}{children}</div>;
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

// Import components
import PDFViewer from '@/components/PDFViewer';
import ContentMetadataSidebar from '@/components/ContentMetadataSidebar';

// Mock data
const mockPDFContent = {
  id: 'content-pdf-123',
  title: 'Test PDF Document',
  description: 'A test PDF for integration testing',
  type: 'pdf' as const,
  tags: ['testing', 'integration'],
  submittedAt: new Date('2024-01-15'),
  author: {
    id: 'author-456',
    firstName: 'Jane',
    lastName: 'Smith',
    email: 'jane@example.com',
  },
  fileName: 'test-document.pdf',
  fileSize: 1024000,
  fileUrl: '/uploads/valid.pdf',
  viewCount: 100,
  likeCount: 25,
  downloadCount: 10,
};

const mockPPTXContent = {
  id: 'content-pptx-789',
  title: 'Test Presentation',
  description: 'A test PPTX for integration testing',
  type: 'presentation' as const,
  tags: ['presentation', 'slides'],
  submittedAt: new Date('2024-02-20'),
  author: {
    id: 'author-789',
    firstName: 'John',
    lastName: 'Doe',
    email: 'john@example.com',
  },
  fileName: 'test-presentation.pptx',
  fileSize: 2621440,
  fileUrl: '/uploads/test-presentation.pptx',
  viewCount: 50,
  likeCount: 15,
  downloadCount: 5,
};

// Setup MSW server
const server = setupServer();

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('Content Detail Page Integration Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.URL.createObjectURL = jest.fn(() => 'blob:mock-url');
    global.URL.revokeObjectURL = jest.fn();
  });

  describe('End-to-End: PDF Content Viewing Workflow', () => {
    it('should render PDF viewer with metadata sidebar and display all content correctly', async () => {
      // Render both components together as they appear on the detail page
      const { container } = render(
        <div data-testid="content-detail-layout">
          <div data-testid="viewer-section">
            <PDFViewer
              fileUrl={mockPDFContent.fileUrl}
              fileName={mockPDFContent.fileName}
              contentType={mockPDFContent.type}
            />
          </div>
          <div data-testid="metadata-section">
            <ContentMetadataSidebar content={mockPDFContent} />
          </div>
        </div>
      );

      // Verify layout structure
      expect(screen.getByTestId('content-detail-layout')).toBeInTheDocument();
      expect(screen.getByTestId('viewer-section')).toBeInTheDocument();
      expect(screen.getByTestId('metadata-section')).toBeInTheDocument();

      // Verify PDF viewer loading state
      expect(screen.getByText(/loading/i)).toBeInTheDocument();

      // Wait for PDF to load
      await waitFor(() => {
        expect(screen.getByTestId('pdf-document')).toBeInTheDocument();
      });

      // Verify metadata is displayed
      expect(screen.getByText('Test PDF Document')).toBeInTheDocument();
      expect(screen.getByText('Jane Smith')).toBeInTheDocument();
      expect(screen.getByText('100')).toBeInTheDocument(); // View count
      expect(screen.getByText('25')).toBeInTheDocument(); // Like count
      expect(screen.getByText('10')).toBeInTheDocument(); // Download count

      // Verify author link is present and points to correct profile
      const authorLink = screen.getByRole('link', { name: /jane smith/i });
      expect(authorLink).toHaveAttribute('href', '/profile/author-456');
    });
  });

  describe('End-to-End: PPTX Conversion and Display Workflow', () => {
    it('should convert PPTX to PDF and display in viewer with updated metadata', async () => {
      // Mock successful PPTX conversion
      server.use(
        rest.post('/api/content/convert-pptx', (req, res, ctx) => {
          return res(
            ctx.json({
              success: true,
              pdfUrl: '/uploads/converted/test-presentation.pdf',
            })
          );
        })
      );

      const { container } = render(
        <div data-testid="content-detail-layout">
          <div data-testid="viewer-section">
            <PDFViewer
              fileUrl={mockPPTXContent.fileUrl}
              fileName={mockPPTXContent.fileName}
              contentType={mockPPTXContent.type}
            />
          </div>
          <div data-testid="metadata-section">
            <ContentMetadataSidebar content={mockPPTXContent} />
          </div>
        </div>
      );

      // Verify converting state is shown
      expect(screen.getByText(/converting presentation/i)).toBeInTheDocument();

      // Wait for conversion to complete and PDF to load
      await waitFor(() => {
        expect(screen.getByTestId('pdf-document')).toBeInTheDocument();
      }, { timeout: 3000 });

      // Verify metadata shows PPTX information
      expect(screen.getByText('Test Presentation')).toBeInTheDocument();
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText(/presentation/i)).toBeInTheDocument();
      expect(screen.getByText(/2\.50 MB/i)).toBeInTheDocument();
    });
  });

  describe('End-to-End: Download Workflow Integration', () => {
    it('should handle complete download flow from button click to file download', async () => {
      // Mock download API response
      const mockBlob = new Blob(['test file content'], { type: 'application/pdf' });
      global.fetch = jest.fn().mockResolvedValueOnce({
        ok: true,
        blob: () => Promise.resolve(mockBlob),
      });

      // Mock link click
      const mockClick = jest.fn();
      HTMLAnchorElement.prototype.click = mockClick;

      render(<ContentMetadataSidebar content={mockPDFContent} />);

      // Find and click download button
      const downloadButton = screen.getByRole('button', { name: /download/i });
      expect(downloadButton).toBeInTheDocument();
      expect(downloadButton).not.toBeDisabled();

      fireEvent.click(downloadButton);

      // Verify button shows loading state
      expect(downloadButton).toBeDisabled();
      expect(screen.getByText(/downloading/i)).toBeInTheDocument();

      // Wait for download to complete
      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          '/api/content/content-pdf-123/download',
          { method: 'POST' }
        );
      });

      // Verify download was triggered
      await waitFor(() => {
        expect(mockClick).toHaveBeenCalled();
      });

      // Verify button returns to normal state
      expect(downloadButton).not.toBeDisabled();
      expect(screen.getByText(/^download$/i)).toBeInTheDocument();
    });
  });

  describe('Integration: Author Profile Navigation', () => {
    it('should provide clickable author link that navigates to correct profile', () => {
      render(<ContentMetadataSidebar content={mockPDFContent} />);

      // Find author link
      const authorLink = screen.getByRole('link', { name: /jane smith/i });

      // Verify link attributes
      expect(authorLink).toBeInTheDocument();
      expect(authorLink).toHaveAttribute('href', '/profile/author-456');

      // Verify link has proper accessibility
      expect(authorLink).toHaveClass('hover:underline');
      expect(authorLink).toHaveClass('focus:outline-none');
    });

    it('should display author with avatar fallback and formatted date', () => {
      render(<ContentMetadataSidebar content={mockPPTXContent} />);

      // Verify author initials in avatar
      expect(screen.getByText('JD')).toBeInTheDocument();

      // Verify author name is clickable
      const authorLink = screen.getByRole('link', { name: /john doe/i });
      expect(authorLink).toHaveAttribute('href', '/profile/author-789');

      // Verify formatted date
      expect(screen.getByText(/february 20, 2024/i)).toBeInTheDocument();
    });
  });

  describe('Integration: Error Handling Cascade', () => {
    it('should handle PPTX conversion failure with fallback download option', async () => {
      // Mock failed conversion
      server.use(
        rest.post('/api/content/convert-pptx', (req, res, ctx) => {
          return res(
            ctx.status(500),
            ctx.json({
              success: false,
              error: 'Conversion failed',
            })
          );
        })
      );

      const mockOnError = jest.fn();

      render(
        <PDFViewer
          fileUrl={mockPPTXContent.fileUrl}
          fileName={mockPPTXContent.fileName}
          contentType={mockPPTXContent.type}
          onError={mockOnError}
        />
      );

      // Wait for conversion to fail
      await waitFor(() => {
        expect(screen.getByText(/error loading document/i)).toBeInTheDocument();
      });

      // Verify error callback was called
      expect(mockOnError).toHaveBeenCalled();

      // Verify fallback download button is shown
      const downloadButton = screen.getByRole('button', { name: /download/i });
      expect(downloadButton).toBeInTheDocument();
      expect(screen.getByText(/you can download the file instead/i)).toBeInTheDocument();
    });

    it('should handle PDF loading failure with appropriate error message', async () => {
      // Mock react-pdf to simulate load error
      jest.resetModules();
      jest.mock('react-pdf', () => ({
        Document: ({ file, onLoadError, error }: any) => {
          if (file && file.includes('/error.pdf')) {
            setTimeout(() => onLoadError?.(new Error('Failed to load PDF')), 100);
            return <div data-testid="pdf-document">{error}</div>;
          }
          return <div data-testid="pdf-document">Loading</div>;
        },
        Page: 'Page',
        pdfjs: { GlobalWorkerOptions: { workerSrc: '' }, version: '3.11.174' },
      }));

      const mockOnError = jest.fn();
      const PDFViewerModule = require('@/components/PDFViewer').default;

      render(
        <PDFViewerModule
          fileUrl="/uploads/error.pdf"
          fileName="error.pdf"
          contentType="pdf"
          onError={mockOnError}
        />
      );

      // Wait for error state
      await waitFor(() => {
        expect(screen.getByText(/error loading document/i)).toBeInTheDocument();
      });

      // Verify error callback
      expect(mockOnError).toHaveBeenCalled();
    });
  });

  describe('Integration: Responsive Engagement Metrics Display', () => {
    it('should display all engagement metrics with proper icons and labels', () => {
      render(<ContentMetadataSidebar content={mockPDFContent} />);

      // Verify all three engagement metrics are displayed
      expect(screen.getByText('Views')).toBeInTheDocument();
      expect(screen.getByText('Likes')).toBeInTheDocument();
      expect(screen.getByText('Downloads')).toBeInTheDocument();

      // Verify metric values
      expect(screen.getByText('100')).toBeInTheDocument(); // View count
      expect(screen.getByText('25')).toBeInTheDocument(); // Like count
      expect(screen.getByText('10')).toBeInTheDocument(); // Download count
    });
  });

  describe('Integration: Content Details Section', () => {
    it('should display complete content details including type, size, and tags', () => {
      render(<ContentMetadataSidebar content={mockPPTXContent} />);

      // Verify content type
      expect(screen.getByText(/presentation/i)).toBeInTheDocument();

      // Verify file size formatting
      expect(screen.getByText(/2\.50 MB/i)).toBeInTheDocument();

      // Verify tags
      expect(screen.getByText('presentation')).toBeInTheDocument();
      expect(screen.getByText('slides')).toBeInTheDocument();
    });

    it('should hide download button for external link content', () => {
      const externalContent = {
        ...mockPDFContent,
        type: 'link' as const,
        fileUrl: undefined,
        fileName: undefined,
        fileSize: undefined,
      };

      render(<ContentMetadataSidebar content={externalContent} />);

      // Verify download button is not present
      const downloadButton = screen.queryByRole('button', { name: /download/i });
      expect(downloadButton).not.toBeInTheDocument();
    });
  });

  describe('Integration: Page Navigation Controls', () => {
    it('should display page navigation controls for multi-page PDFs', async () => {
      render(
        <PDFViewer
          fileUrl="/uploads/valid.pdf"
          fileName="test.pdf"
          contentType="pdf"
        />
      );

      // Wait for PDF to load (3 pages)
      await waitFor(() => {
        expect(screen.getByTestId('pdf-document')).toBeInTheDocument();
      });

      // Wait for navigation controls to appear
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /previous page/i })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: /next page/i })).toBeInTheDocument();
      });

      // Verify page counter
      expect(screen.getByText(/page 1 of 3/i)).toBeInTheDocument();

      // Verify previous button is disabled on first page
      const prevButton = screen.getByRole('button', { name: /previous page/i });
      expect(prevButton).toBeDisabled();
    });
  });

  describe('Integration: Download Error Handling', () => {
    it('should handle download API failure gracefully', async () => {
      // Mock download API failure
      global.fetch = jest.fn().mockRejectedValueOnce(new Error('Network error'));

      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      render(<ContentMetadataSidebar content={mockPDFContent} />);

      const downloadButton = screen.getByRole('button', { name: /download/i });
      fireEvent.click(downloadButton);

      // Wait for error to be logged
      await waitFor(() => {
        expect(consoleErrorSpy).toHaveBeenCalledWith(
          'Download failed:',
          expect.any(Error)
        );
      });

      // Verify button is re-enabled after error
      expect(downloadButton).not.toBeDisabled();
      expect(screen.getByText(/^download$/i)).toBeInTheDocument();

      consoleErrorSpy.mockRestore();
    });
  });
});
