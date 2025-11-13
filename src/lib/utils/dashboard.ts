/**
 * Dashboard data fetching utilities
 * Server-side functions for fetching latest and popular content
 * Updated with new popularity formula including comments (Task Group 7)
 */

import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';

/**
 * Get latest content items
 * Fetches 6 most recent published content items
 * @returns Array of content items with populated author field
 */
export async function getLatestContent() {
  try {
    await connectDB();

    const content = await Content.find({ status: { $ne: 'archived' } })
      .sort({ submittedAt: -1 })
      .limit(6)
      .populate('author', '_id firstName lastName email')
      .lean();

    // Transform MongoDB documents to plain objects with string IDs
    return content.map((item: any) => ({
      ...item,
      _id: item._id.toString(),
      author: {
        ...item.author,
        _id: item.author._id.toString(),
      },
    }));
  } catch (error) {
    console.error('Error fetching latest content:', error);
    return [];
  }
}

/**
 * Get popular content items
 * Fetches 4 most popular items from the last year
 * NEW Popularity score = viewCount + (likeCount * 5) + (commentCount * 10)
 * Uses MongoDB aggregation with $lookup to join comments collection
 * @returns Array of content items with populated author field
 */
export async function getPopularContent() {
  try {
    await connectDB();

    // Calculate date one year ago
    const oneYearAgo = new Date();
    oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);

    const content = await Content.aggregate([
      {
        $match: {
          submittedAt: { $gte: oneYearAgo },
          status: { $ne: 'archived' },
        },
      },
      // Join with comments collection to count comments
      {
        $lookup: {
          from: 'comments',
          localField: '_id',
          foreignField: 'contentId',
          as: 'comments',
        },
      },
      // Calculate comment count and new popularity score
      {
        $addFields: {
          commentCount: { $size: '$comments' },
          popularityScore: {
            $add: [
              '$viewCount',
              { $multiply: ['$likeCount', 5] },
              { $multiply: [{ $size: '$comments' }, 10] },
            ],
          },
        },
      },
      // Sort by new popularity score descending
      { $sort: { popularityScore: -1 } },
      { $limit: 4 },
      // Join with users collection for author data
      {
        $lookup: {
          from: 'users',
          localField: 'author',
          foreignField: '_id',
          as: 'author',
        },
      },
      { $unwind: '$author' },
      // Remove comments array from final result (not needed in output)
      {
        $project: {
          comments: 0,
        },
      },
    ]);

    // Transform MongoDB documents to plain objects with string IDs
    return content.map((item: any) => ({
      ...item,
      _id: item._id.toString(),
      author: {
        ...item.author,
        _id: item.author._id.toString(),
      },
    }));
  } catch (error) {
    console.error('Error fetching popular content:', error);
    return [];
  }
}
