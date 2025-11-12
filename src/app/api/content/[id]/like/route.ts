/**
 * POST /api/content/[id]/like - Add like to content
 * DELETE /api/content/[id]/like - Remove like from content
 * Protected routes - require authentication
 * Uses atomic MongoDB operations to prevent race conditions
 * Uses centralized error handling for consistent responses
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import {
  handleApiError,
  requireAuth,
  validateObjectId,
  NotFoundError,
} from '@/lib/api/error-handler';

/**
 * POST handler for adding a like to content
 * Atomically adds user ID to likedBy array and increments likeCount
 * Uses $addToSet to prevent duplicate likes
 */
export async function POST(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    // Verify authentication
    const session = await getServerSession(authOptions);
    requireAuth(session);

    // Validate ID format
    validateObjectId(params.id, 'content ID');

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
      throw new NotFoundError('Content', params.id);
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
    return handleApiError(error);
  }
}

/**
 * DELETE handler for removing a like from content
 * Atomically removes user ID from likedBy array and decrements likeCount
 * Uses $pull to remove specific user ID
 */
export async function DELETE(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    // Verify authentication
    const session = await getServerSession(authOptions);
    requireAuth(session);

    // Validate ID format
    validateObjectId(params.id, 'content ID');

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
      throw new NotFoundError('Content', params.id);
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
    return handleApiError(error);
  }
}
