/**
 * /api/comments/[commentId] API endpoint
 * Handles DELETE operation for individual comments
 * Protected route - requires authentication and ownership verification
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';
import { connectDB } from '@/lib/db/mongodb';
import Comment from '@/lib/models/Comment';
import mongoose from 'mongoose';

/**
 * DELETE handler for removing a comment
 * Validates ownership and cascades deletion to child comments
 */
export async function DELETE(request: NextRequest, props: { params: Promise<{ commentId: string }> }) {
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

    // Validate comment ID format
    if (!mongoose.Types.ObjectId.isValid(params.commentId)) {
      return NextResponse.json(
        { success: false, error: 'Invalid comment ID' },
        { status: 400 }
      );
    }

    // Connect to database
    await connectDB();

    // Fetch comment by ID
    const comment = await Comment.findById(params.commentId);

    if (!comment) {
      return NextResponse.json(
        { success: false, error: 'Comment not found' },
        { status: 404 }
      );
    }

    // Verify ownership - only comment author can delete
    if (comment.author.toString() !== session.user.id) {
      return NextResponse.json(
        {
          success: false,
          error: 'You do not have permission to delete this comment',
        },
        { status: 403 }
      );
    }

    // Delete all child comments (replies) first - cascade delete
    await Comment.deleteMany({ parentId: params.commentId });

    // Delete the comment itself
    await Comment.findByIdAndDelete(params.commentId);

    // Return success response
    return NextResponse.json(
      { success: true },
      { status: 200 }
    );
  } catch (error) {
    console.error('Comment deletion error:', error);

    // Handle Mongoose cast errors
    if (error instanceof mongoose.Error.CastError) {
      return NextResponse.json(
        { success: false, error: 'Invalid comment ID' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to delete comment',
      },
      { status: 500 }
    );
  }
}
