/**
 * POST /api/content/submit
 * API endpoint for content submission with file upload or external link
 * Protected route - requires authentication
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import {
  generateUniqueFileName,
  validateFileType,
  validateFileSize,
  saveFileToDisk,
  detectContentType,
} from '@/lib/utils/fileUpload';
import { normalizeTags } from '@/lib/utils/tags';
import { z } from 'zod';

/**
 * POST handler for content submission
 * Accepts multipart/form-data for file uploads
 * Returns created content metadata on success
 * Triggers async thumbnail generation for uploaded files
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

    // Parse multipart form data
    const formData = await request.formData();
    const title = formData.get('title') as string | null;
    const description = formData.get('description') as string | null;
    const file = formData.get('file') as File | null;
    const externalUrl = formData.get('externalUrl') as string | null;
    const tagsString = formData.get('tags') as string | null;

    // Parse tags from JSON string
    let tags: string[] = [];
    if (tagsString) {
      try {
        tags = JSON.parse(tagsString);
      } catch {
        tags = [];
      }
    }

    // Validate that at least one of file or externalUrl is provided
    if (!file && !externalUrl) {
      return NextResponse.json(
        {
          success: false,
          errors: [
            {
              field: 'file',
              message: 'Either file upload or external URL is required',
            },
          ],
        },
        { status: 400 }
      );
    }

    // Connect to database
    await connectDB();

    let fileUrl: string | undefined;
    let fileName: string | undefined;
    let fileSize: number | undefined;
    let contentType: 'presentation' | 'pdf' | 'link';
    let finalExternalUrl: string | undefined;

    // If both file and externalUrl provided, prioritize file
    if (file && file.size > 0) {
      // Validate file type
      if (!validateFileType(file)) {
        return NextResponse.json(
          {
            success: false,
            errors: [
              {
                field: 'file',
                message: 'File type must be PPT, PPTX, or PDF',
              },
            ],
          },
          { status: 400 }
        );
      }

      // Validate file size
      if (!validateFileSize(file, 50)) {
        return NextResponse.json(
          {
            success: false,
            errors: [
              {
                field: 'file',
                message: 'File size must not exceed 50MB',
              },
            ],
          },
          { status: 400 }
        );
      }

      // Generate unique filename and save to disk
      const uniqueFileName = generateUniqueFileName(file.name);
      fileUrl = await saveFileToDisk(file, uniqueFileName);
      fileName = file.name;
      fileSize = file.size;
      contentType = detectContentType(file.name);
    } else if (externalUrl) {
      // Validate URL format
      try {
        new URL(externalUrl);
        finalExternalUrl = externalUrl;
        contentType = 'link';
      } catch {
        return NextResponse.json(
          {
            success: false,
            errors: [
              {
                field: 'externalUrl',
                message: 'Please enter a valid URL',
              },
            ],
          },
          { status: 400 }
        );
      }
    } else {
      return NextResponse.json(
        {
          success: false,
          errors: [
            {
              field: 'file',
              message: 'Either file upload or external URL is required',
            },
          ],
        },
        { status: 400 }
      );
    }

    // Normalize and filter tags
    const normalizedTags = tags.length > 0 ? normalizeTags(tags) : [];

    // Create Content document
    const content = new Content({
      title: title || fileName || 'Untitled',
      description: description || '',
      type: contentType,
      tags: normalizedTags,
      submittedAt: new Date(),
      author: session.user.id,
      fileUrl,
      externalUrl: finalExternalUrl,
      fileName,
      fileSize,
    });

    await content.save();

    // Trigger async thumbnail generation for uploaded files
    // Don't wait for completion - return success response immediately
    if (fileUrl && (contentType === 'presentation' || contentType === 'pdf')) {
      const baseUrl = request.nextUrl.origin;
      const contentId = content._id.toString();

      // Call thumbnail generation endpoint asynchronously
      fetch(`${baseUrl}/api/files/generate-thumbnail`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fileUrl,
          contentId,
        }),
      }).catch((error) => {
        // Log error but don't fail the request
        console.error('Failed to trigger thumbnail generation:', error);
      });
    }

    // Return success response
    return NextResponse.json(
      {
        success: true,
        data: {
          id: content._id.toString(),
          title: content.title,
          type: content.type,
          submittedAt: content.submittedAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Content submission error:', error);

    // Handle Zod validation errors
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          errors: error.errors.map((err) => ({
            field: err.path.join('.'),
            message: err.message,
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
          error instanceof Error
            ? error.message
            : 'Failed to submit content',
      },
      { status: 500 }
    );
  }
}
