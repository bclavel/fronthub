/**
 * Dashboard data fetching utilities
 * Server-side functions for fetching latest and popular content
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
      .populate('author', 'firstName lastName email')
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
 * Popularity score = (viewCount * 1) + (likeCount * 3) + (downloadCount * 2)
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
      {
        $addFields: {
          popularityScore: {
            $add: [
              { $multiply: ['$viewCount', 1] },
              { $multiply: ['$likeCount', 3] },
              { $multiply: ['$downloadCount', 2] },
            ],
          },
        },
      },
      { $sort: { popularityScore: -1 } },
      { $limit: 4 },
      {
        $lookup: {
          from: 'users',
          localField: 'author',
          foreignField: '_id',
          as: 'author',
        },
      },
      { $unwind: '$author' },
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
