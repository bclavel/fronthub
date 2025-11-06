/**
 * GET /api/admin/analytics
 * Admin-only endpoint for fetching comprehensive analytics data
 * Returns overview metrics, popular tags, monthly trends, and most downloaded content
 */

import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth/auth-config';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import User from '@/lib/models/User';
import mongoose from 'mongoose';

/**
 * GET handler for admin analytics
 * Returns all analytics data in single response for dashboard display
 * Requires admin role for access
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

    // Verify admin role
    if (session.user.role !== 'admin') {
      return NextResponse.json(
        { success: false, error: 'Insufficient permissions' },
        { status: 403 }
      );
    }

    // Connect to database
    await connectDB();

    // Execute all analytics queries in parallel for optimal performance
    const [
      totalContent,
      activeUsers,
      popularTags,
      monthlyTrends,
      mostDownloadedLast30Days,
      mostDownloadedLast90Days,
      mostDownloadedAllTime,
    ] = await Promise.all([
      // Total content count
      Content.countDocuments(),

      // Active users count (logged in within last 30 days)
      (async () => {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        return User.countDocuments({
          lastLoginAt: { $gte: thirtyDaysAgo },
        });
      })(),

      // Popular tags aggregation
      (async () => {
        const tags = await Content.aggregate([
          // Unwind tags array to separate documents
          { $unwind: '$tags' },
          // Group by tag and count occurrences
          {
            $group: {
              _id: '$tags',
              count: { $sum: 1 },
            },
          },
          // Sort by count descending
          { $sort: { count: -1 } },
          // Limit to top 15 tags
          { $limit: 15 },
          // Project to clean structure
          {
            $project: {
              _id: 0,
              tag: '$_id',
              count: 1,
            },
          },
        ]);

        return tags;
      })(),

      // Monthly submission trends (last 12 months)
      (async () => {
        const twelveMonthsAgo = new Date();
        twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

        const trends = await Content.aggregate([
          // Match content from last 12 months
          {
            $match: {
              submittedAt: { $gte: twelveMonthsAgo },
            },
          },
          // Group by year and month
          {
            $group: {
              _id: {
                year: { $year: '$submittedAt' },
                month: { $month: '$submittedAt' },
              },
              count: { $sum: 1 },
            },
          },
          // Sort chronologically
          {
            $sort: {
              '_id.year': 1,
              '_id.month': 1,
            },
          },
          // Format month as YYYY-MM string
          {
            $project: {
              _id: 0,
              month: {
                $concat: [
                  { $toString: '$_id.year' },
                  '-',
                  {
                    $cond: {
                      if: { $lt: ['$_id.month', 10] },
                      then: { $concat: ['0', { $toString: '$_id.month' }] },
                      else: { $toString: '$_id.month' },
                    },
                  },
                ],
              },
              count: 1,
            },
          },
        ]);

        return trends;
      })(),

      // Most downloaded content - Last 30 days
      (async () => {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const content = await Content.find({
          submittedAt: { $gte: thirtyDaysAgo },
        })
          .sort({ downloadCount: -1 })
          .limit(10)
          .populate('author', 'firstName lastName email avatar')
          .lean();

        return content.map((item: any) => ({
          ...item,
          _id: item._id.toString(),
          author: item.author
            ? {
                ...item.author,
                _id: item.author._id.toString(),
              }
            : null,
        }));
      })(),

      // Most downloaded content - Last 90 days
      (async () => {
        const ninetyDaysAgo = new Date();
        ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

        const content = await Content.find({
          submittedAt: { $gte: ninetyDaysAgo },
        })
          .sort({ downloadCount: -1 })
          .limit(10)
          .populate('author', 'firstName lastName email avatar')
          .lean();

        return content.map((item: any) => ({
          ...item,
          _id: item._id.toString(),
          author: item.author
            ? {
                ...item.author,
                _id: item.author._id.toString(),
              }
            : null,
        }));
      })(),

      // Most downloaded content - All time
      (async () => {
        const content = await Content.find({})
          .sort({ downloadCount: -1 })
          .limit(10)
          .populate('author', 'firstName lastName email avatar')
          .lean();

        return content.map((item: any) => ({
          ...item,
          _id: item._id.toString(),
          author: item.author
            ? {
                ...item.author,
                _id: item.author._id.toString(),
              }
            : null,
        }));
      })(),
    ]);

    // Combine all analytics data in response
    return NextResponse.json(
      {
        success: true,
        data: {
          overview: {
            totalContent,
            activeUsers,
          },
          popularTags,
          monthlyTrends,
          mostDownloaded: {
            last30Days: mostDownloadedLast30Days,
            last90Days: mostDownloadedLast90Days,
            allTime: mostDownloadedAllTime,
          },
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Analytics fetch error:', error);

    return NextResponse.json(
      {
        success: false,
        error:
          error instanceof Error ? error.message : 'Failed to fetch analytics data',
      },
      { status: 500 }
    );
  }
}
