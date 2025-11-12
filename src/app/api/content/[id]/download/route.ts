/**
 * POST /api/content/[id]/download
 * API endpoint to increment download count and serve file
 * Protected route - requires authentication
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import mongoose from 'mongoose';
import { promises as fs } from 'fs';
import path from 'path';

/**
 * Gets the appropriate MIME type based on file extension
 * @param fileName - Name of the file
 * @returns MIME type string
 */
function getMimeType(fileName: string): string {
  const extension = path.extname(fileName).toLowerCase();

  const mimeTypes: Record<string, string> = {
    '.pdf': 'application/pdf',
    '.ppt': 'application/vnd.ms-powerpoint',
    '.pptx':
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  };

  return mimeTypes[extension] || 'application/octet-stream';
}

/**
 * POST handler for downloading files and incrementing download count
 * Atomically increments downloadCount by 1 and serves file with proper headers
 */
export async function POST(request: NextRequest, props: { params: Promise<{ id: string }> }) {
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

    // Validate ID format
    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid content ID' },
        { status: 400 }
      );
    }

    // Connect to database
    await connectDB();

    // Fetch content to check if it exists and has a file
    const content = await Content.findById(params.id);

    if (!content) {
      return NextResponse.json(
        { success: false, error: 'Content not found' },
        { status: 404 }
      );
    }

    // Check if content is an external link (not downloadable)
    if (content.externalUrl && !content.fileUrl) {
      return NextResponse.json(
        {
          success: false,
          error: 'Cannot download external links. Please visit the external URL.',
        },
        { status: 403 }
      );
    }

    // Check if content has a file URL
    if (!content.fileUrl || !content.fileName) {
      return NextResponse.json(
        {
          success: false,
          error: 'No file available for download',
        },
        { status: 400 }
      );
    }

    // Atomically increment download count using $inc operator
    await Content.findByIdAndUpdate(
      params.id,
      { $inc: { downloadCount: 1 } },
      { new: true }
    );

    // Read file from disk
    const filePath = path.join(
      process.cwd(),
      'public',
      content.fileUrl.replace(/^\//, '')
    );

    let fileBuffer: Buffer;
    try {
      fileBuffer = await fs.readFile(filePath);
    } catch (fileError) {
      console.error('File read error:', fileError);
      return NextResponse.json(
        {
          success: false,
          error: 'File not found on disk',
        },
        { status: 404 }
      );
    }

    // Determine MIME type based on file extension
    const mimeType = getMimeType(content.fileName);

    // Serve file with proper headers
    // Convert Buffer to Uint8Array for Blob compatibility
    const uint8Array = new Uint8Array(fileBuffer);
    const blob = new Blob([uint8Array], { type: mimeType });

    return new NextResponse(blob, {
      status: 200,
      headers: {
        'Content-Disposition': `attachment; filename="${content.fileName}"`,
        'Content-Type': mimeType,
        'Content-Length': fileBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error('Download error:', error);

    // Handle Mongoose cast errors
    if (error instanceof mongoose.Error.CastError) {
      return NextResponse.json(
        { success: false, error: 'Invalid content ID' },
        { status: 400 }
      );
    }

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
