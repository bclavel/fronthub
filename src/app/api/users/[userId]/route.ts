/**
 * GET /api/users/[userId]
 * API endpoint for fetching user profile information
 * Protected route - requires authentication
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';
import { connectDB } from '@/lib/db/mongodb';
import User from '@/lib/models/User';
import Content from '@/lib/models/Content';

/**
 * GET handler for user profile
 * Returns user info (firstName, lastName, avatar, createdAt) and content count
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

    // Connect to database
    await connectDB();

    // Fetch user by ID
    const user = await User.findById(userId);

    if (!user) {
      return NextResponse.json(
        { success: false, error: 'User not found' },
        { status: 404 }
      );
    }

    // Calculate content count for this user
    const contentCount = await Content.countDocuments({ author: userId });

    // Transform user data for response
    const userData = {
      _id: String(user._id),
      firstName: user.firstName,
      lastName: user.lastName,
      avatar: user.avatar,
      createdAt: user.createdAt.toISOString(),
      contentCount,
    };

    // Return success response with user profile data
    return NextResponse.json(
      {
        success: true,
        data: userData,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('User profile fetch error:', error);

    // Handle generic errors
    return NextResponse.json(
      {
        success: false,
        error: 'Failed to fetch user profile',
      },
      { status: 500 }
    );
  }
}
