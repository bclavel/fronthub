/**
 * POST /api/content/convert-pptx
 * API endpoint to convert PPTX files to PDF for browser viewing
 * Protected route - requires authentication
 *
 * Library Selection: libreoffice-convert
 * Rationale:
 * - Actively maintained with regular updates
 * - Leverages LibreOffice for high-quality conversions
 * - Supports various office formats (PPT, PPTX, DOC, DOCX, etc.)
 * - Good community support and documentation
 * - Works server-side without external API dependencies
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';
import { promises as fs } from 'fs';
import path from 'path';
import { z } from 'zod';
import { randomUUID } from 'crypto';
import convert from 'libreoffice-convert';

/**
 * Zod schema for request validation
 * Validates that fileUrl is a non-empty string (file path)
 */
const ConvertPptxSchema = z.object({
  fileUrl: z.string().min(1, 'File URL is required'),
});

/**
 * Generates a cache key from the original filename
 * Cache key is based on filename without extension to enable cache lookups
 * @param fileUrl - Original file URL
 * @returns Cache filename (original name + .pdf)
 */
function getCacheKey(fileUrl: string): string {
  const fileName = path.basename(fileUrl);
  const nameWithoutExt = path.parse(fileName).name;
  return `${nameWithoutExt}.pdf`;
}

/**
 * Checks if a cached PDF already exists for the given file
 * @param cacheKey - Cache key (filename)
 * @returns True if cached file exists, false otherwise
 */
async function checkCacheExists(cacheKey: string): Promise<boolean> {
  try {
    const cachePath = path.join(
      process.cwd(),
      'public',
      'uploads',
      'converted',
      cacheKey
    );
    await fs.access(cachePath);
    return true;
  } catch {
    return false;
  }
}

/**
 * Converts PPTX buffer to PDF using libreoffice-convert
 * Wraps the callback-based library in a Promise for async/await usage
 * @param pptxBuffer - Buffer containing PPTX file data
 * @returns Promise resolving to PDF buffer
 */
async function convertPptxToPdf(pptxBuffer: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    convert(pptxBuffer, 'pdf', undefined, (error, pdfBuffer) => {
      if (error) {
        reject(error);
      } else {
        resolve(pdfBuffer);
      }
    });
  });
}

/**
 * POST handler for PPTX to PDF conversion
 * Validates request, checks cache, converts PPTX to PDF, saves to disk
 * Returns URL to converted PDF file
 */
export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    const validatedData = ConvertPptxSchema.parse(body);

    // Extract file path from URL and determine cache key
    const fileUrl = validatedData.fileUrl;
    const cacheKey = getCacheKey(fileUrl);

    // Check if cached PDF already exists
    const cacheExists = await checkCacheExists(cacheKey);

    if (cacheExists) {
      // Return cached PDF URL without re-conversion
      const cachedPdfUrl = `/uploads/converted/${cacheKey}`;
      return NextResponse.json(
        {
          success: true,
          pdfUrl: cachedPdfUrl,
          cached: true,
        },
        { status: 200 }
      );
    }

    // Read PPTX file from disk
    const pptxFilePath = path.join(
      process.cwd(),
      'public',
      fileUrl.replace(/^\//, '')
    );

    let pptxBuffer: Buffer;
    try {
      pptxBuffer = await fs.readFile(pptxFilePath);
    } catch (fileError) {
      console.error('PPTX file read error:', fileError);
      return NextResponse.json(
        {
          success: false,
          error: 'PPTX file not found on disk',
        },
        { status: 404 }
      );
    }

    // Convert PPTX to PDF
    let pdfBuffer: Buffer;
    try {
      pdfBuffer = await convertPptxToPdf(pptxBuffer);
    } catch (conversionError) {
      console.error('PPTX conversion error:', conversionError);
      return NextResponse.json(
        {
          success: false,
          error:
            conversionError instanceof Error
              ? `Conversion failed: ${conversionError.message}`
              : 'Failed to convert PPTX to PDF',
        },
        { status: 500 }
      );
    }

    // Ensure converted directory exists
    const convertedDir = path.join(process.cwd(), 'public', 'uploads', 'converted');
    try {
      await fs.mkdir(convertedDir, { recursive: true });
    } catch (mkdirError) {
      console.error('Directory creation error:', mkdirError);
      // Continue even if directory already exists
    }

    // Save PDF to disk with cache key as filename
    const pdfFilePath = path.join(convertedDir, cacheKey);

    try {
      await fs.writeFile(pdfFilePath, pdfBuffer);
    } catch (writeError) {
      console.error('PDF file write error:', writeError);
      return NextResponse.json(
        {
          success: false,
          error: 'Failed to save converted PDF',
        },
        { status: 500 }
      );
    }

    // Return success response with PDF URL
    const pdfUrl = `/uploads/converted/${cacheKey}`;
    return NextResponse.json(
      {
        success: true,
        pdfUrl,
        cached: false,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('PPTX conversion endpoint error:', error);

    // Handle Zod validation errors
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          errors: error.errors.map((err) => ({
            field: err.path.join('.'),
            message: err.message,
            code: err.code,
          })),
        },
        { status: 400 }
      );
    }

    // Handle generic errors
    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : 'Failed to convert PPTX to PDF',
      },
      { status: 500 }
    );
  }
}
