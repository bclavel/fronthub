/**
 * GET /api/content/authors
 * API endpoint for fetching list of authors who have submitted content
 * Protected route - requires authentication
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import User from '@/lib/models/User';
import { z } from 'zod';

/**
 * Query parameter validation schema
 * Validates optional search parameter for filtering authors by name
 */
const AuthorsQuerySchema = z.object({
  search: z.string().optional(),
});

/**
 * GET handler for authors list
 * Returns unique list of authors who have submitted content
 * Supports optional search filter by first or last name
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
    };

    let validatedParams;
    try {
      validatedParams = AuthorsQuerySchema.parse(queryParams);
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

    // Get distinct author IDs from Content collection
    // This ensures only authors who have submitted content are returned
    const authorIds = await Content.distinct('author');

    // Build query for User collection
    const query: any = {
      _id: { $in: authorIds },
    };

    // Add search filter if provided
    // Search by first name OR last name (case-insensitive)
    if (validatedParams.search) {
      query.$or = [
        { firstName: { $regex: validatedParams.search, $options: 'i' } },
        { lastName: { $regex: validatedParams.search, $options: 'i' } },
      ];
    }

    // Fetch users matching the query
    // Project only needed fields: _id, firstName, lastName
    const authors = await User.find(query)
      .sort({ firstName: 1, lastName: 1 }) // Sort alphabetically by first name, then last name
      .select('_id firstName lastName')
      .lean();

    // Transform to AuthorOption format: { id, name }
    // Map MongoDB documents to API response format
    const transformedAuthors = authors.map((author: any) => ({
      id: author._id.toString(),
      name: `${author.firstName} ${author.lastName}`.trim(),
    }));

    // Sort alphabetically by full name for consistent ordering
    transformedAuthors.sort((a, b) => a.name.localeCompare(b.name));

    // Return success response with authors list
    return NextResponse.json(
      {
        success: true,
        data: transformedAuthors,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Authors list error:', error);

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
            : 'Failed to fetch authors',
      },
      { status: 500 }
    );
  }
}
