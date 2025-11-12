/**
 * /api/content/[id]/comments API endpoints
 * Handles GET and POST operations for content comments
 * Protected routes - require authentication
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';
import { connectDB } from '@/lib/db/mongodb';
import Comment from '@/lib/models/Comment';
import Content from '@/lib/models/Content';
import mongoose from 'mongoose';
import { CommentCreateSchema } from '@/lib/validations/comment';
import { z } from 'zod';

/**
 * GET handler for fetching all comments for a content item
 * Returns comments with populated author data, sorted by creation date
 */
export async function GET(request: NextRequest, props: { params: Promise<{ id: string }> }) {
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
    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid content ID' },
        { status: 400 }
      );
    }

    // Connect to database
    await connectDB();

    // Verify content exists
    const content = await Content.findById(params.id);
    if (!content) {
      return NextResponse.json(
        { success: false, error: 'Content not found' },
        { status: 404 }
      );
    }

    // Fetch all comments for this content with author population
    // Sort by createdAt descending (newest first)
    const comments = await Comment.find({ contentId: params.id })
      .populate('author', 'firstName lastName email avatar')
      .sort({ createdAt: -1 })
      .lean();

    // Transform comments for response
    const transformedComments = comments.map((comment) => ({
      id: String(comment._id),
      contentId: comment.contentId.toString(),
      author: {
        id: String(comment.author._id),
        firstName: comment.author.firstName,
        lastName: comment.author.lastName,
        email: comment.author.email,
        avatar: comment.author.avatar,
      },
      text: comment.text,
      parentId: comment.parentId ? comment.parentId.toString() : null,
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
    }));

    // Return success response with comments array
    return NextResponse.json(
      {
        success: true,
        data: transformedComments,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Fetch comments error:', error);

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
            : 'Failed to fetch comments',
      },
      { status: 500 }
    );
  }
}

/**
 * POST handler for creating a new comment on content
 * Validates text length, checks threading depth, and creates comment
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

    // Validate content ID format
    if (!mongoose.Types.ObjectId.isValid(params.id)) {
      return NextResponse.json(
        { success: false, error: 'Invalid content ID' },
        { status: 400 }
      );
    }

    // Connect to database
    await connectDB();

    // Verify content exists
    const content = await Content.findById(params.id);
    if (!content) {
      return NextResponse.json(
        { success: false, error: 'Content not found' },
        { status: 404 }
      );
    }

    // Parse and validate request body
    const body = await request.json();
    let validatedData;
    try {
      validatedData = CommentCreateSchema.parse(body);
    } catch (error) {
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
      throw error;
    }

    // If parentId provided, validate threading depth
    if (validatedData.parentId) {
      // Validate parentId format
      if (!mongoose.Types.ObjectId.isValid(validatedData.parentId)) {
        return NextResponse.json(
          { success: false, error: 'Invalid parent comment ID' },
          { status: 400 }
        );
      }

      // Check parent comment exists and belongs to same content
      const parentComment = await Comment.findById(validatedData.parentId);
      if (!parentComment) {
        return NextResponse.json(
          { success: false, error: 'Parent comment not found' },
          { status: 404 }
        );
      }

      // Verify parent belongs to same content
      if (parentComment.contentId.toString() !== params.id) {
        return NextResponse.json(
          {
            success: false,
            error: 'Parent comment does not belong to this content',
          },
          { status: 400 }
        );
      }

      // Check threading depth - parent should not have a parentId (limit to 2 levels)
      if (parentComment.parentId) {
        return NextResponse.json(
          {
            success: false,
            error: 'Maximum comment threading depth exceeded (2 levels)',
          },
          { status: 400 }
        );
      }
    }

    // Create new comment
    const newComment = new Comment({
      contentId: params.id,
      author: session.user.id,
      text: validatedData.text,
      parentId: validatedData.parentId || undefined,
    });

    await newComment.save();

    // Populate author data for response
    await newComment.populate('author', 'firstName lastName email avatar');

    // Transform comment for response
    const transformedComment = {
      id: String(newComment._id),
      contentId: newComment.contentId.toString(),
      author: {
        id: String(newComment.author._id),
        firstName: newComment.author.firstName,
        lastName: newComment.author.lastName,
        email: newComment.author.email,
        avatar: newComment.author.avatar,
      },
      text: newComment.text,
      parentId: newComment.parentId ? newComment.parentId.toString() : null,
      createdAt: newComment.createdAt,
      updatedAt: newComment.updatedAt,
    };

    // Return success response with created comment
    return NextResponse.json(
      {
        success: true,
        data: transformedComment,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Create comment error:', error);

    // Handle Mongoose cast errors
    if (error instanceof mongoose.Error.CastError) {
      return NextResponse.json(
        { success: false, error: 'Invalid ID format' },
        { status: 400 }
      );
    }

    // Handle Mongoose validation errors
    if (error instanceof mongoose.Error.ValidationError) {
      return NextResponse.json(
        {
          success: false,
          errors: Object.keys(error.errors).map((field) => ({
            field,
            message: error.errors[field].message,
          })),
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to create comment',
      },
      { status: 500 }
    );
  }
}
