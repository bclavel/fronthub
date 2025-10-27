/**
 * PDFViewer Component Tests
 * Tests for PDF viewer with PPTX conversion support
 */

import { render, screen, waitFor } from '@testing-library/react';
import PDFViewer from '@/components/PDFViewer';

// Mock pdfjs-dist worker
jest.mock('pdfjs-dist/build/pdf.worker.min.mjs', () => ({}), { virtual: true });

// Mock react-pdf components
jest.mock('react-pdf', () => ({
  Document: ({ file, onLoadSuccess, onLoadError, loading, error, children }: any) => {
    // Simulate successful PDF load
    if (file && file.includes('/valid.pdf')) {
      setTimeout(() => onLoadSuccess?.({ numPages: 3 }), 100);
      return <div data-testid="pdf-document">{loading}{children}</div>;
    }
    // Simulate error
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

// Mock fetch for PPTX conversion
global.fetch = jest.fn();

describe('PDFViewer Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('renders with valid PDF URL', async () => {
    render(
      <PDFViewer
        fileUrl="/uploads/valid.pdf"
        fileName="test.pdf"
        contentType="pdf"
      />
    );

    // Should show loading initially
    expect(screen.getByText(/loading/i)).toBeInTheDocument();

    // Wait for PDF to load
    await waitFor(() => {
      expect(screen.getByTestId('pdf-document')).toBeInTheDocument();
    });
  });

  it('displays loading state while PDF loads', () => {
    render(
      <PDFViewer
        fileUrl="/uploads/loading.pdf"
        fileName="test.pdf"
        contentType="pdf"
      />
    );

    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });

  it('displays error state with fallback UI when PDF fails to load', async () => {
    const mockOnError = jest.fn();

    render(
      <PDFViewer
        fileUrl="/uploads/error.pdf"
        fileName="test.pdf"
        contentType="pdf"
        onError={mockOnError}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/error loading document/i)).toBeInTheDocument();
    });

    // Should show download button as fallback
    expect(screen.getByRole('button', { name: /download/i })).toBeInTheDocument();
  });

  it('displays page navigation controls after PDF loads', async () => {
    render(
      <PDFViewer
        fileUrl="/uploads/valid.pdf"
        fileName="test.pdf"
        contentType="pdf"
      />
    );

    await waitFor(() => {
      expect(screen.getByTestId('pdf-document')).toBeInTheDocument();
    });

    // Check for navigation controls
    await waitFor(() => {
      const prevButton = screen.getByRole('button', { name: /previous page/i });
      const nextButton = screen.getByRole('button', { name: /next page/i });

      expect(prevButton).toBeInTheDocument();
      expect(nextButton).toBeInTheDocument();
    });
  });

  it('calls conversion API for PPTX files', async () => {
    // Mock successful conversion
    (global.fetch as jest.Mock).mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        success: true,
        pdfUrl: '/uploads/converted/test.pdf',
      }),
    });

    render(
      <PDFViewer
        fileUrl="/uploads/presentation.pptx"
        fileName="presentation.pptx"
        contentType="presentation"
      />
    );

    // Should show converting message
    expect(screen.getByText(/converting presentation/i)).toBeInTheDocument();

    // Wait for conversion to complete
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/content/convert-pptx',
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ fileUrl: '/uploads/presentation.pptx' }),
        })
      );
    });
  });

  it('handles PPTX conversion failure gracefully', async () => {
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
        fileUrl="/uploads/presentation.pptx"
        fileName="presentation.pptx"
        contentType="presentation"
        onError={mockOnError}
      />
    );

    await waitFor(() => {
      expect(screen.getByText(/error loading document/i)).toBeInTheDocument();
    });

    // Should call onError callback
    expect(mockOnError).toHaveBeenCalled();
  });
});
