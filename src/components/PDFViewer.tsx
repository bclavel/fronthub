/**
 * PDFViewer Component
 * Client component for rendering PDF files with PPTX conversion support
 * Uses react-pdf library for PDF rendering
 */

'use client';

import { useState, useEffect } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { ChevronLeft, ChevronRight, Download, Loader2 } from 'lucide-react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';

import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import 'react-pdf/dist/esm/Page/TextLayer.css';

// Configure PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PDFViewerProps {
  fileUrl: string;
  fileName: string;
  contentType: 'presentation' | 'pdf';
  onError?: () => void;
}

export default function PDFViewer({
  fileUrl,
  fileName,
  contentType,
  onError,
}: PDFViewerProps) {
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Convert PPTX to PDF if needed
  useEffect(() => {
    async function convertPPTX() {
      if (contentType !== 'presentation') {
        setPdfUrl(fileUrl);
        return;
      }

      setIsConverting(true);
      setError(null);

      try {
        const response = await fetch('/api/content/convert-pptx', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ fileUrl }),
        });

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(data.error || 'Failed to convert PPTX to PDF');
        }

        setPdfUrl(data.pdfUrl);
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Failed to convert presentation';
        setError(errorMessage);
        onError?.();
      } finally {
        setIsConverting(false);
      }
    }

    convertPPTX();
  }, [fileUrl, contentType, onError]);

  function onDocumentLoadSuccess({ numPages }: { numPages: number }) {
    setNumPages(numPages);
    setIsLoading(false);
    setError(null);
  }

  function onDocumentLoadError(error: Error) {
    console.error('Error loading PDF:', error);
    setError('Failed to load PDF document');
    setIsLoading(false);
    onError?.();
  }

  function goToPreviousPage() {
    setPageNumber((prev) => Math.max(prev - 1, 1));
  }

  function goToNextPage() {
    setPageNumber((prev) => Math.min(prev + 1, numPages || 1));
  }

  // Show conversion loading state
  if (isConverting) {
    return (
      <Card className="w-full">
        <CardHeader>
          <div className="flex flex-col items-center text-center space-y-3 sm:space-y-4">
            <Loader2 className="h-12 w-12 animate-spin text-primary
                                sm:h-16 sm:w-16" />
            <div className="space-y-1.5 sm:space-y-2">
              <CardTitle className="text-xl
                                    sm:text-2xl">
                Converting Presentation
              </CardTitle>
              <CardDescription className="text-sm max-w-md mx-auto
                                         sm:text-base">
                Please wait while we prepare your presentation for viewing...
              </CardDescription>
            </div>
          </div>
        </CardHeader>
      </Card>
    );
  }

  // Show error state with download fallback
  if (error) {
    return (
      <Card className="border-2 border-destructive/50">
        <CardHeader>
          <div className="flex flex-col items-center text-center space-y-3 sm:space-y-4">
            <div className="space-y-1.5 sm:space-y-2">
              <CardTitle className="text-xl text-destructive
                                    sm:text-2xl">
                Error Loading Document
              </CardTitle>
              <CardDescription className="text-sm max-w-md mx-auto
                                         sm:text-base">
                {error}. You can download the file instead.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="flex justify-center pb-6 sm:pb-8">
          <Button
            variant="default"
            size="default"
            onClick={onError}
            className="gap-2"
          >
            <Download className="h-4 w-4
                                 sm:h-5 sm:w-5"
                       aria-hidden="true" />
            Download {fileName}
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full space-y-4">
      {/* PDF Document */}
      <Card className="w-full overflow-hidden">
        <CardContent className="p-0">
          <div className="flex justify-center bg-gray-100 dark:bg-gray-900 min-h-[400px] p-4
                         sm:min-h-[500px] sm:p-6
                         lg:min-h-[600px] lg:p-8">
            {pdfUrl && (
              <Document
                file={pdfUrl}
                onLoadSuccess={onDocumentLoadSuccess}
                onLoadError={onDocumentLoadError}
                loading={
                  <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-12 w-12 animate-spin text-primary
                                        sm:h-16 sm:w-16" />
                    <p className="text-sm text-muted-foreground
                                 sm:text-base">
                      Loading PDF...
                    </p>
                  </div>
                }
                error={
                  <div className="text-center">
                    <p className="text-destructive font-medium">
                      Failed to load PDF
                    </p>
                  </div>
                }
              >
                <Page
                  pageNumber={pageNumber}
                  className="shadow-lg"
                  renderTextLayer={true}
                  renderAnnotationLayer={true}
                  width={Math.min(window.innerWidth - 32, 800)}
                />
              </Document>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Navigation Controls */}
      {numPages && numPages > 1 && (
        <Card>
          <CardContent className="py-4">
            <div className="flex items-center justify-between gap-4">
              <Button
                variant="outline"
                size="default"
                onClick={goToPreviousPage}
                disabled={pageNumber <= 1}
                aria-label="Previous page"
                className="gap-2"
              >
                <ChevronLeft className="h-4 w-4
                                       sm:h-5 sm:w-5"
                              aria-hidden="true" />
                <span className="sr-only sm:not-sr-only">Previous</span>
              </Button>

              <div className="text-sm text-muted-foreground
                             sm:text-base">
                Page {pageNumber} of {numPages}
              </div>

              <Button
                variant="outline"
                size="default"
                onClick={goToNextPage}
                disabled={pageNumber >= numPages}
                aria-label="Next page"
                className="gap-2"
              >
                <span className="sr-only sm:not-sr-only">Next</span>
                <ChevronRight className="h-4 w-4
                                        sm:h-5 sm:w-5"
                               aria-hidden="true" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
