/**
 * GET /api/content/[id]
 * API endpoint to fetch content metadata by ID
 * Protected route - requires authentication
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import mongoose from 'mongoose';

/**
 * GET handler for fetching content by ID
 * Returns content metadata with populated author field
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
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

    // Fetch content and populate author field
    const content = await Content.findById(params.id).populate(
      'author',
      'firstName lastName email'
    );

    if (!content) {
      return NextResponse.json(
        { success: false, error: 'Content not found' },
        { status: 404 }
      );
    }

    // Return success response with content metadata
    return NextResponse.json(
      {
        success: true,
        data: {
          id: content._id.toString(),
          title: content.title,
          description: content.description,
          type: content.type,
          tags: content.tags,
          submittedAt: content.submittedAt,
          author: {
            id: content.author._id.toString(),
            firstName: content.author.firstName,
            lastName: content.author.lastName,
            email: content.author.email,
          },
          fileName: content.fileName,
          fileSize: content.fileSize,
          fileUrl: content.fileUrl,
          externalUrl: content.externalUrl,
          viewCount: content.viewCount || 0,
          likeCount: content.likeCount || 0,
          downloadCount: content.downloadCount || 0,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Content fetch error:', error);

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
          error instanceof Error
            ? error.message
            : 'Failed to fetch content',
      },
      { status: 500 }
    );
  }
}
