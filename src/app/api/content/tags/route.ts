/**
 * GET /api/content/tags
 * API endpoint to fetch unique tags for autocomplete
 * Protected route - requires authentication
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';
import { getUniqueTags } from '@/lib/utils/tags';

/**
 * GET handler for fetching unique tags
 * Returns sorted array of unique tag strings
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

    // Fetch unique tags from database
    const tags = await getUniqueTags();

    // Return success response
    return NextResponse.json(
      {
        success: true,
        data: tags,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Tags fetch error:', error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error
            ? error.message
            : 'Failed to fetch tags',
      },
      { status: 500 }
    );
  }
}
