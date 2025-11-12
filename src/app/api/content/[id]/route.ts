/**
 * /api/content/[id] API endpoints
 * Handles GET, PATCH, and DELETE operations for individual content items
 * Protected routes - require authentication
 * Uses centralized error handling for consistent responses
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import { ContentUpdateSchema } from '@/lib/validations/content';
import { deleteFile } from '@/lib/utils/fileUtils';
import {
  handleApiError,
  requireAuth,
  requireOwnership,
  validateObjectId,
  NotFoundError,
} from '@/lib/api/error-handler';

/**
 * GET handler for fetching content by ID
 * Returns content metadata with populated author field
 */
export async function GET(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    // Verify authentication
    const session = await getServerSession(authOptions);
    requireAuth(session);

    // Validate ID format
    validateObjectId(params.id, 'content ID');

    // Connect to database
    await connectDB();

    // Fetch content and populate author field with full profile data
    const content = await Content.findById(params.id).populate(
      'author',
      'firstName lastName email avatar'
    );

    if (!content) {
      throw new NotFoundError('Content', params.id);
    }

    // Type assertion for populated author
    const author = content.author as any;

    // Return success response with content metadata
    return NextResponse.json(
      {
        success: true,
        data: {
          id: String(content._id),
          title: content.title,
          description: content.description,
          type: content.type,
          tags: content.tags,
          submittedAt: content.submittedAt,
          author: {
            id: String(author._id),
            firstName: author.firstName,
            lastName: author.lastName,
            email: author.email,
            avatar: author.avatar,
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
    return handleApiError(error);
  }
}

/**
 * PATCH handler for updating content
 * Validates ownership and supports partial updates
 * Handles file replacement when new file is uploaded
 */
export async function PATCH(request: NextRequest, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  try {
    // Verify authentication
    const session = await getServerSession(authOptions);
    requireAuth(session);

    // Validate ID format
    validateObjectId(params.id, 'content ID');

    // Connect to database
    await connectDB();

    // Fetch existing content
    const content = await Content.findById(params.id);

    if (!content) {
      throw new NotFoundError('Content', params.id);
    }

    // Verify ownership
    requireOwnership(
      session.user.id,
      content.author.toString(),
      'You do not have permission to edit this content'
    );

    // Parse and validate request body with Zod schema
    const body = await request.json();
    const validatedData = ContentUpdateSchema.parse(body);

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

    // Type assertion for populated author
    const author = content.author as any;

    // Return success response with updated content
    return NextResponse.json(
      {
        success: true,
        data: {
          id: String(content._id),
          title: content.title,
          description: content.description,
          type: content.type,
          tags: content.tags,
          submittedAt: content.submittedAt,
          author: {
            id: String(author._id),
            firstName: author.firstName,
            lastName: author.lastName,
            email: author.email,
            avatar: author.avatar,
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
    return handleApiError(error);
  }
}

/**
 * DELETE handler for removing content
 * Validates ownership and deletes both database record and associated files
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

    // Fetch content by ID
    const content = await Content.findById(params.id);

    if (!content) {
      throw new NotFoundError('Content', params.id);
    }

    // Verify ownership
    requireOwnership(
      session.user.id,
      content.author.toString(),
      'You do not have permission to delete this content'
    );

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
    return handleApiError(error);
  }
}
