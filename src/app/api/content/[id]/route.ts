/**
 * /api/content/[id] API endpoints
 * Handles GET, PATCH, and DELETE operations for individual content items
 * Protected routes - require authentication
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import mongoose from 'mongoose';
import { ContentUpdateSchema } from '@/lib/validations/content';
import { z } from 'zod';
import { deleteFile } from '@/lib/utils/fileUtils';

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

    // Fetch content and populate author field with full profile data
    const content = await Content.findById(params.id).populate(
      'author',
      'firstName lastName email avatar'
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
            avatar: content.author.avatar,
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

/**
 * PATCH handler for updating content
 * Validates ownership and supports partial updates
 * Handles file replacement when new file is uploaded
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

    // Fetch existing content
    const content = await Content.findById(params.id);

    if (!content) {
      return NextResponse.json(
        { success: false, error: 'Content not found' },
        { status: 404 }
      );
    }

    // Verify ownership
    if (content.author.toString() !== session.user.id) {
      return NextResponse.json(
        { success: false, error: 'You do not have permission to edit this content' },
        { status: 403 }
      );
    }

    // Parse request body
    const body = await request.json();

    // Validate request body with Zod schema
    let validatedData;
    try {
      validatedData = ContentUpdateSchema.parse(body);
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

    // Update content fields
    if (validatedData.title !== undefined) {
      content.title = validatedData.title;
    }
    if (validatedData.description !== undefined) {
      content.description = validatedData.description;
    }
    if (validatedData.tags !== undefined) {
      content.tags = validatedData.tags;
    }
    if (validatedData.type !== undefined) {
      content.type = validatedData.type;
    }
    if (validatedData.externalUrl !== undefined) {
      content.externalUrl = validatedData.externalUrl;
    }

    // Save updated content
    await content.save();

    // Populate author for response
    await content.populate('author', 'firstName lastName email avatar');

    // Return success response with updated content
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
            avatar: content.author.avatar,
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
    console.error('Content update error:', error);

    // Handle Mongoose cast errors
    if (error instanceof mongoose.Error.CastError) {
      return NextResponse.json(
        { success: false, error: 'Invalid content ID' },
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
            : 'Failed to update content',
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE handler for removing content
 * Validates ownership and deletes both database record and associated files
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

    // Fetch content by ID
    const content = await Content.findById(params.id);

    if (!content) {
      return NextResponse.json(
        { success: false, error: 'Content not found' },
        { status: 404 }
      );
    }

    // Verify ownership
    if (content.author.toString() !== session.user.id) {
      return NextResponse.json(
        { success: false, error: 'You do not have permission to delete this content' },
        { status: 403 }
      );
    }

    // Delete associated files from /public/uploads folder
    // Log errors but don't fail if file deletion fails
    if (content.fileUrl) {
      await deleteFile(content.fileUrl);
    }

    // Delete content record from database
    await Content.findByIdAndDelete(params.id);

    // Return 204 No Content on success
    return new NextResponse(null, { status: 204 });
  } catch (error) {
    console.error('Content deletion error:', error);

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
            : 'Failed to delete content',
      },
      { status: 500 }
    );
  }
}
