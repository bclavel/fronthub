/**
 * GET /api/content/author/[authorId]
 * API endpoint for fetching author's content with context-aware sorting
 * Protected route - requires authentication
 *
 * Behavior:
 * - With currentContentId: Sort by shared tags with that content, then recency
 * - Without currentContentId: Sort by recency only (submittedAt desc)
 * - Always includes all author's content (no exclusions)
 * - Limits results to 6 items
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import { z } from 'zod';
import mongoose from 'mongoose';

/**
 * Author ID validation schema
 * Validates MongoDB ObjectId format
 */
const AuthorIdSchema = z.string().refine(
  (id) => mongoose.Types.ObjectId.isValid(id),
  { message: 'Invalid author ID format' }
);

/**
 * Query parameter validation schema
 * Validates optional currentContentId parameter
 */
const QueryParamsSchema = z.object({
  currentContentId: z
    .string()
    .refine((id) => mongoose.Types.ObjectId.isValid(id), {
      message: 'Invalid currentContentId format',
    })
    .optional(),
});

/**
 * GET handler for author's content
 * Returns up to 6 items with context-aware sorting
 */
export async function GET(request: NextRequest, props: { params: Promise<{ authorId: string }> }) {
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

    // Validate author ID
    let authorId: mongoose.Types.ObjectId;
    try {
      const validatedAuthorId = AuthorIdSchema.parse(params.authorId);
      authorId = new mongoose.Types.ObjectId(validatedAuthorId);
    } catch (error) {
      return NextResponse.json(
        { success: false, error: 'Invalid author ID format' },
        { status: 400 }
      );
    }

    // Parse and validate query parameters
    const searchParams = request.nextUrl.searchParams;
    const currentContentIdParam = searchParams.get('currentContentId');

    let queryParams;
    try {
      queryParams = QueryParamsSchema.parse({
        currentContentId: currentContentIdParam || undefined,
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return NextResponse.json(
          {
            success: false,
            error: 'Invalid currentContentId format',
          },
          { status: 400 }
        );
      }
      throw error;
    }

    // Connect to database
    await connectDB();

    let authorContent: any[];

    // Context-aware sorting based on presence of currentContentId
    if (queryParams.currentContentId) {
      const currentContentId = new mongoose.Types.ObjectId(
        queryParams.currentContentId
      );

      // Fetch current content to get its tags
      const currentContent = await Content.findById(currentContentId).lean();

      if (!currentContent) {
        return NextResponse.json(
          { success: false, error: 'Current content not found' },
          { status: 404 }
        );
      }

      const currentTags = currentContent.tags || [];

      // Build aggregation pipeline for context-aware sorting
      // Sort by shared tags with current content, then recency
      authorContent = await Content.aggregate([
        // Stage 1: Match all content by this author
        {
          $match: {
            author: authorId,
          },
        },
        // Stage 2: Calculate shared tag count
        {
          $addFields: {
            sharedTagCount: {
              $size: {
                $setIntersection: ['$tags', currentTags],
              },
            },
          },
        },
        // Stage 3: Sort by shared tags (desc), then recency (desc), then stable ID
        {
          $sort: {
            sharedTagCount: -1, // Most shared tags first
            submittedAt: -1, // Within same tag count, newest first
            _id: 1, // Tie-breaker: stable sort
          },
        },
        // Stage 4: Limit to 6 items
        {
          $limit: 6,
        },
        // Stage 5: Populate author details
        {
          $lookup: {
            from: 'users',
            localField: 'author',
            foreignField: '_id',
            as: 'author',
          },
        },
        // Stage 6: Unwind author array to object
        {
          $unwind: {
            path: '$author',
            preserveNullAndEmptyArrays: true,
          },
        },
        // Stage 7: Project only necessary fields for ContentCard display
        {
          $project: {
            _id: 1,
            title: 1,
            description: 1,
            type: 1,
            tags: 1,
            submittedAt: 1,
            viewCount: 1,
            likeCount: 1,
            downloadCount: 1,
            fileUrl: 1,
            externalUrl: 1,
            'author._id': 1,
            'author.firstName': 1,
            'author.lastName': 1,
            'author.email': 1,
            'author.avatar': 1,
          },
        },
      ]);
    } else {
      // Simple recency sort when no context provided
      authorContent = await Content.find({ author: authorId })
        .sort({ submittedAt: -1, _id: 1 }) // Most recent first, stable sort
        .limit(6)
        .populate('author', 'firstName lastName email avatar')
        .lean();
    }

    // Transform MongoDB documents to plain objects with string IDs
    const transformedContent = authorContent.map((item: any) => ({
      ...item,
      _id: String(item._id),
      author: item.author
        ? {
            ...item.author,
            _id: String(item.author._id),
          }
        : null,
    }));

    // Return success response with author's content
    return NextResponse.json(
      {
        success: true,
        data: {
          content: transformedContent,
          count: transformedContent.length,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Author content fetch error:', error);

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
            : 'Failed to fetch author content',
      },
      { status: 500 }
    );
  }
}
