/**
 * POST /api/files/generate-thumbnail
 * Internal API endpoint for asynchronous thumbnail generation
 * Called automatically after file upload to generate thumbnails in the background
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateThumbnail } from '@/lib/services/thumbnailService';
import { z } from 'zod';
import { connectDB } from '@/lib/db/mongodb';

/**
 * Zod schema for request validation
 * Validates fileUrl and contentId are provided
 */
const GenerateThumbnailSchema = z.object({
  fileUrl: z.string().min(1, 'File URL is required'),
  contentId: z.string().min(1, 'Content ID is required'),
});

/**
 * POST handler for thumbnail generation
 * Accepts fileUrl and contentId, triggers async thumbnail generation
 * Returns success/failure status immediately without waiting for completion
 */
export async function POST(request: NextRequest) {
  try {
    // Parse and validate request body
    const body = await request.json();
    const validatedData = GenerateThumbnailSchema.parse(body);

    // Connect to database
    await connectDB();

    // Trigger thumbnail generation asynchronously
    // Don't await - let it run in background
    generateThumbnail(validatedData.fileUrl, validatedData.contentId).catch(
      (error) => {
        console.error('Background thumbnail generation failed:', error);
        // Error is already handled in generateThumbnail (sets status to 'failed')
      }
    );

    // Return success response immediately
    return NextResponse.json(
      {
        success: true,
        message: 'Thumbnail generation started',
      },
      { status: 202 } // 202 Accepted - processing started
    );
  } catch (error) {
    console.error('Thumbnail generation endpoint error:', error);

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
            : 'Failed to start thumbnail generation',
      },
      { status: 500 }
    );
  }
}
