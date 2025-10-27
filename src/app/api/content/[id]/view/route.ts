/**
 * PATCH /api/content/[id]/view
 * API endpoint to increment view count for content
 * Protected route - requires authentication
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import mongoose from 'mongoose';

/**
 * PATCH handler for incrementing view count
 * Atomically increments viewCount by 1 using MongoDB $inc operator
 */
export async function PATCH(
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

    // Atomically increment view count using $inc operator
    const content = await Content.findByIdAndUpdate(
      params.id,
      { $inc: { viewCount: 1 } },
      { new: true }
    );

    if (!content) {
      return NextResponse.json(
        { success: false, error: 'Content not found' },
        { status: 404 }
      );
    }

    // Return success response with updated view count
    return NextResponse.json(
      {
        success: true,
        viewCount: content.viewCount,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('View count increment error:', error);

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
            : 'Failed to increment view count',
      },
      { status: 500 }
    );
  }
}
