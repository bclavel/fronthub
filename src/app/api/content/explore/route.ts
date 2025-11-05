/**
 * GET /api/content/explore
 * API endpoint for exploring and filtering content
 * Protected route - requires authentication
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import { z } from 'zod';
import mongoose from 'mongoose';

/**
 * Query parameter validation schema
 * Validates and parses all filter, sort, and pagination parameters
 */
const ExploreQuerySchema = z.object({
  search: z.string().optional(),
  types: z.string().optional(),
  tags: z.string().optional(),
  author: z.string().optional(),
  dateFrom: z.string().datetime().optional(),
  dateTo: z.string().datetime().optional(),
  sort: z
    .enum(['newest', 'mostViewed', 'mostLiked', 'mostDownloaded'])
    .default('newest'),
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(12),
});

/**
 * GET handler for content exploration
 * Returns filtered, sorted, and paginated content
 * When search parameter is provided, includes text relevance scores for ranking
 */
export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const session = await getServerSession(authOptions);

    if (!session || !session.user) {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Parse and validate query parameters
    const searchParams = request.nextUrl.searchParams;
    const queryParams = {
      search: searchParams.get('search') || undefined,
      types: searchParams.get('types') || undefined,
      tags: searchParams.get('tags') || undefined,
      author: searchParams.get('author') || undefined,
      dateFrom: searchParams.get('dateFrom') || undefined,
      dateTo: searchParams.get('dateTo') || undefined,
      sort: searchParams.get('sort') || 'newest',
      page: searchParams.get('page') || '1',
      limit: searchParams.get('limit') || '12',
    };

    let validatedParams;
    try {
      validatedParams = ExploreQuerySchema.parse(queryParams);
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

    // Connect to database
    await connectDB();

    // Build MongoDB query object
    const query: any = {};

    // Search filter: Full-text search on title, description, and tags
    if (validatedParams.search) {
      query.$text = { $search: validatedParams.search };
    }

    // Type filter: Filter by content type(s)
    if (validatedParams.types) {
      const types = validatedParams.types.split(',').filter(Boolean);
      if (types.length > 0) {
        query.type = { $in: types };
      }
    }

    // Tag filter: OR logic - matches ANY selected tag
    if (validatedParams.tags) {
      const tags = validatedParams.tags.split(',').filter(Boolean);
      if (tags.length > 0) {
        query.tags = { $in: tags };
      }
    }

    // Author filter: Filter by specific author
    if (validatedParams.author) {
      try {
        query.author = new mongoose.Types.ObjectId(validatedParams.author);
      } catch {
        return NextResponse.json(
          {
            success: false,
            errors: [
              {
                field: 'author',
                message: 'Invalid author ID format',
              },
            ],
          },
          { status: 400 }
        );
      }
    }

    // Date range filter: Filter by submission date
    if (validatedParams.dateFrom || validatedParams.dateTo) {
      query.submittedAt = {};
      if (validatedParams.dateFrom) {
        query.submittedAt.$gte = new Date(validatedParams.dateFrom);
      }
      if (validatedParams.dateTo) {
        query.submittedAt.$lte = new Date(validatedParams.dateTo);
      }
    }

    // Determine sort order based on sort parameter
    // When search is active, prioritize text score for relevance ranking
    let sortOptions: any;
    switch (validatedParams.sort) {
      case 'newest':
        sortOptions = { submittedAt: -1 };
        break;
      case 'mostViewed':
        sortOptions = { viewCount: -1 };
        break;
      case 'mostLiked':
        sortOptions = { likeCount: -1 };
        break;
      case 'mostDownloaded':
        sortOptions = { downloadCount: -1 };
        break;
      default:
        sortOptions = { submittedAt: -1 };
    }

    // Prioritize text score when search is active for better relevance ranking
    if (validatedParams.search) {
      sortOptions = { score: { $meta: 'textScore' }, ...sortOptions };
    }

    // Calculate pagination offset
    const offset = (validatedParams.page - 1) * validatedParams.limit;

    // Build query with conditional text score projection
    let contentQuery = Content.find(query);

    // Add text score projection when search is active
    if (validatedParams.search) {
      contentQuery = contentQuery.select({
        score: { $meta: 'textScore' },
      });
    }

    // Fetch content with filters, sorting, and pagination
    // Populate author with firstName, lastName, avatar, and id for profile links
    const content = await contentQuery
      .sort(sortOptions)
      .skip(offset)
      .limit(validatedParams.limit)
      .populate('author', 'firstName lastName email avatar')
      .lean();

    // Get total count for pagination
    const total = await Content.countDocuments(query).exec();

    // Calculate pagination metadata
    const totalPages = Math.ceil(total / validatedParams.limit);
    const hasMore = validatedParams.page < totalPages;

    // Transform MongoDB documents to plain objects with string IDs
    // Include textScore when search is active for client-side display
    const transformedContent = content.map((item: any) => {
      const transformed: any = {
        ...item,
        _id: item._id.toString(),
        author: item.author
          ? {
              ...item.author,
              _id: item.author._id.toString(),
            }
          : null,
      };

      // Include score field in response when search is active
      if (validatedParams.search && item.score !== undefined) {
        transformed.score = item.score;
      }

      return transformed;
    });

    // Return success response with content and pagination data
    return NextResponse.json(
      {
        success: true,
        data: {
          content: transformedContent,
          pagination: {
            page: validatedParams.page,
            limit: validatedParams.limit,
            total,
            totalPages,
            hasMore,
          },
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Content exploration error:', error);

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
            : 'Failed to fetch content',
      },
      { status: 500 }
    );
  }
}
