/**
 * PATCH /api/content/[id]/view
 * API endpoint for tracking unique content views
 * Protected route - requires authentication
 * Implements atomic unique view tracking to prevent duplicate counts
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import mongoose from 'mongoose';

/**
 * PATCH handler for view tracking
 * Tracks one unique view per user per content item (lifetime)
 * Uses atomic operations to prevent race conditions
 */
export async function PATCH(request: NextRequest, props: { params: Promise<{ id: string }> }) {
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

    // Validate content ID format
    const contentId = params.id;
    if (!mongoose.Types.ObjectId.isValid(contentId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid content ID format' },
        { status: 400 }
      );
    }

    // Connect to database
    await connectDB();

    const userId = new mongoose.Types.ObjectId(session.user.id);

    // First, get the current content to check if user already viewed
    const currentContent = await Content.findById(contentId)
      .select('viewedBy viewCount')
      .lean();

    if (!currentContent) {
      return NextResponse.json(
        { success: false, error: 'Content not found' },
        { status: 404 }
      );
    }

    // Check if user already viewed this content
    const hasViewed = currentContent.viewedBy.some(
      (id: mongoose.Types.ObjectId) => id.toString() === userId.toString()
    );

    let updatedContent;
    let isNewView = false;

    if (!hasViewed) {
      // User hasn't viewed yet - add to viewedBy and increment viewCount atomically
      updatedContent = await Content.findByIdAndUpdate(
        contentId,
        {
          $addToSet: { viewedBy: userId }, // Add user ID to viewedBy array (prevents duplicates)
          $inc: { viewCount: 1 }, // Increment view count
        },
        { new: true } // Return updated document
      )
        .select('viewCount')
        .lean();

      isNewView = true;
    } else {
      // User already viewed - return current count without incrementing
      updatedContent = currentContent;
      isNewView = false;
    }

    // Return success response with view tracking result
    return NextResponse.json(
      {
        success: true,
        viewCount: updatedContent?.viewCount || currentContent.viewCount,
        isNewView,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('View tracking error:', error);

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
          error instanceof Error ? error.message : 'Failed to track view',
      },
      { status: 500 }
    );
  }
}
