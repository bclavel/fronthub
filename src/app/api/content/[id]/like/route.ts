/**
 * POST /api/content/[id]/like - Add like to content
 * DELETE /api/content/[id]/like - Remove like from content
 * Protected routes - require authentication
 * Uses atomic MongoDB operations to prevent race conditions
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import mongoose from 'mongoose';

/**
 * POST handler for adding a like to content
 * Atomically adds user ID to likedBy array and increments likeCount
 * Uses $addToSet to prevent duplicate likes
 */
export async function POST(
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

    // Atomically add like using $addToSet (prevents duplicates) and increment count
    const content = await Content.findByIdAndUpdate(
      params.id,
      {
        $addToSet: { likedBy: session.user.id },
        $inc: { likeCount: 1 },
      },
      { new: true }
    );

    if (!content) {
      return NextResponse.json(
        { success: false, error: 'Content not found' },
        { status: 404 }
      );
    }

    // Return success response with updated like count
    return NextResponse.json(
      {
        success: true,
        likeCount: content.likeCount,
        isLiked: true,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Like content error:', error);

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
          error instanceof Error ? error.message : 'Failed to like content',
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE handler for removing a like from content
 * Atomically removes user ID from likedBy array and decrements likeCount
 * Uses $pull to remove specific user ID
 */
export async function DELETE(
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

    // Atomically remove like using $pull and decrement count
    const content = await Content.findByIdAndUpdate(
      params.id,
      {
        $pull: { likedBy: session.user.id },
        $inc: { likeCount: -1 },
      },
      { new: true }
    );

    if (!content) {
      return NextResponse.json(
        { success: false, error: 'Content not found' },
        { status: 404 }
      );
    }

    // Return success response with updated like count
    return NextResponse.json(
      {
        success: true,
        likeCount: content.likeCount,
        isLiked: false,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Unlike content error:', error);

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
          error instanceof Error ? error.message : 'Failed to unlike content',
      },
      { status: 500 }
    );
  }
}
