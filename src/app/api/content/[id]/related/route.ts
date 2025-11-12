/**
 * GET /api/content/[id]/related
 * API endpoint for fetching related content recommendations
 * Protected route - requires authentication
 *
 * Algorithm:
 * 1. Primary: Shared tag count (descending)
 * 2. Secondary: Same author bonus (within same tag count groups)
 * 3. Tertiary: Engagement score = (viewCount * 1) + (likeCount * 3)
 * 4. Tie-breaker: _id ascending for stable sort
 * 5. Fallback: Latest 6 items of same content type when no shared tags
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import { z } from 'zod';
import mongoose from 'mongoose';

/**
 * Content ID validation schema
 * Validates MongoDB ObjectId format
 */
const ContentIdSchema = z.string().refine(
  (id) => mongoose.Types.ObjectId.isValid(id),
  { message: 'Invalid content ID format' }
);

/**
 * GET handler for related content recommendations
 * Returns up to 6 related items using three-tier ranking algorithm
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

    // Validate content ID
    let contentId: mongoose.Types.ObjectId;
    try {
      const validatedId = ContentIdSchema.parse(params.id);
      contentId = new mongoose.Types.ObjectId(validatedId);
    } catch (error) {
      return NextResponse.json(
        { success: false, error: 'Invalid content ID format' },
        { status: 400 }
      );
    }

    // Connect to database
    await connectDB();

    // Fetch current content to get its tags and author
    const currentContent = await Content.findById(contentId).lean();

    if (!currentContent) {
      return NextResponse.json(
        { success: false, error: 'Content not found' },
        { status: 404 }
      );
    }

    const currentTags = currentContent.tags || [];
    const currentAuthorId = currentContent.author;
    const currentType = currentContent.type;

    // Build aggregation pipeline for related content
    // Uses three-tier ranking: shared tags > same author > engagement
    const relatedContent = await Content.aggregate([
      // Stage 1: Match content with at least 1 shared tag, excluding current
      {
        $match: {
          _id: { $ne: contentId },
          tags: { $in: currentTags },
        },
      },
      // Stage 2: Calculate ranking metrics
      {
        $addFields: {
          // Count shared tags using set intersection
          sharedTagCount: {
            $size: {
              $setIntersection: ['$tags', currentTags],
            },
          },
          // Boolean flag for same author (1 if true, 0 if false for sorting)
          isSameAuthor: {
            $cond: [{ $eq: ['$author', currentAuthorId] }, 1, 0],
          },
          // Engagement score: views * 1 + likes * 3
          engagementScore: {
            $add: [
              { $multiply: ['$viewCount', 1] },
              { $multiply: ['$likeCount', 3] },
            ],
          },
        },
      },
      // Stage 3: Sort by three-tier ranking + stable tie-breaker
      {
        $sort: {
          sharedTagCount: -1, // Primary: Most shared tags first
          isSameAuthor: -1, // Secondary: Same author first within tag count groups
          engagementScore: -1, // Tertiary: Higher engagement first
          _id: 1, // Tie-breaker: Stable sort by ID ascending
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

    // Fallback: If no related content with shared tags, get latest of same type
    let finalContent = relatedContent;

    if (relatedContent.length === 0) {
      const fallbackContent = await Content.find({
        _id: { $ne: contentId },
        type: currentType,
      })
        .sort({ submittedAt: -1 })
        .limit(6)
        .populate('author', 'firstName lastName email avatar')
        .lean();

      finalContent = fallbackContent as any[];
    }

    // Transform MongoDB documents to plain objects with string IDs
    const transformedContent = finalContent.map((item: any) => ({
      ...item,
      _id: String(item._id),
      author: item.author
        ? {
            ...item.author,
            _id: String(item.author._id),
          }
        : null,
    }));

    // Return success response with related content
    return NextResponse.json(
      {
        success: true,
        data: {
          related: transformedContent,
          count: transformedContent.length,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Related content fetch error:', error);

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
            : 'Failed to fetch related content',
      },
      { status: 500 }
    );
  }
}
