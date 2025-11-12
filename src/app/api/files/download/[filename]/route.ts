/**
 * GET /api/files/download/[filename]
 * API endpoint for secure file downloads with authentication
 * Protected route - requires authentication
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';
import { promises as fs } from 'fs';
import path from 'path';

/**
 * Determines MIME type based on file extension
 * @param filename - Filename with extension
 * @returns MIME type string
 */
function getContentType(filename: string): string {
  const extension = path.extname(filename).toLowerCase();

  const mimeTypes: Record<string, string> = {
    '.pdf': 'application/pdf',
    '.ppt': 'application/vnd.ms-powerpoint',
    '.pptx':
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
  };

  return mimeTypes[extension] || 'application/octet-stream';
}

/**
 * GET handler for secure file downloads
 * Validates user authentication and streams file to client
 * Returns 401 if unauthenticated, 404 if file not found
 */
export async function GET(request: NextRequest, props: { params: Promise<{ filename: string }> }) {
  const params = await props.params;
  try {
    // Verify authentication
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Sanitize filename to prevent directory traversal attacks
    const filename = params.filename;

    // Check for directory traversal attempts
    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return NextResponse.json(
        { success: false, error: 'Invalid filename' },
        { status: 400 }
      );
    }

    // Construct file path
    const filePath = path.join(process.cwd(), 'public', 'uploads', filename);

    // Check if file exists and read it
    let fileBuffer: Buffer;
    try {
      fileBuffer = await fs.readFile(filePath);
    } catch (fileError) {
      console.error('File read error:', fileError);
      return NextResponse.json(
        { success: false, error: 'File not found' },
        { status: 404 }
      );
    }

    // Determine content type
    const contentType = getContentType(filename);

    // Create response with file stream (convert Buffer to Uint8Array for Next.js 15)
    return new NextResponse(new Uint8Array(fileBuffer), {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': fileBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error('File download error:', error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : 'Failed to download file',
      },
      { status: 500 }
    );
  }
}
