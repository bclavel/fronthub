/**
 * GET /api/users/[userId]/content
 * API endpoint for fetching user's content with pagination
 * Protected route - requires authentication
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import { z } from 'zod';

/**
 * Query parameter validation schema
 * Validates pagination parameters (page, limit)
 */
const UserContentQuerySchema = z.object({
  page: z.coerce.number().int().min(1, 'Page must be at least 1').default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1, 'Limit must be at least 1')
    .max(50, 'Limit must not exceed 50')
    .default(10),
});

/**
 * GET handler for user's content
 * Returns paginated content array sorted by createdAt descending
 */
export async function GET(request: NextRequest, props: { params: Promise<{ userId: string }> }) {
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

    const { userId } = params;

    // Parse and validate query parameters
    const searchParams = request.nextUrl.searchParams;
    const queryParams = {
      page: searchParams.get('page') || '1',
      limit: searchParams.get('limit') || '10',
    };

    let validatedParams;
    try {
      validatedParams = UserContentQuerySchema.parse(queryParams);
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

    // Calculate pagination offset
    const offset = (validatedParams.page - 1) * validatedParams.limit;

    // Fetch content where author equals userId, sorted by createdAt descending
    const content = await Content.find({ author: userId })
      .sort({ createdAt: -1 }) // Newest first
      .skip(offset)
      .limit(validatedParams.limit)
      .populate('author', 'firstName lastName email avatar')
      .lean();

    // Get total count for pagination
    const total = await Content.countDocuments({ author: userId }).exec();

    // Calculate pagination metadata
    const totalPages = Math.ceil(total / validatedParams.limit);
    const hasMore = validatedParams.page < totalPages;

    // Transform MongoDB documents to plain objects with string IDs
    const transformedContent = content.map((item: any) => ({
      ...item,
      _id: String(item._id),
      author: item.author
        ? {
            ...item.author,
            _id: String(item.author._id),
          }
        : null,
    }));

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
    console.error('User content fetch error:', error);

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
        error: 'Failed to fetch user content',
      },
      { status: 500 }
    );
  }
}
