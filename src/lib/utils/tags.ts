/**
 * Tag utility functions
 * Handles tag operations including fetching unique tags and normalization
 */

import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';

/**
 * Fetches all unique tags from the database
 * Queries all Content documents and returns a sorted array of unique tags
 * @returns Promise resolving to sorted array of unique tag strings
 * @throws Error if database connection or query fails
 */
export async function getUniqueTags(): Promise<string[]> {
  try {
    await connectDB();

    // Aggregate to get all unique tags across all content documents
    const result = await Content.aggregate([
      { $unwind: '$tags' },
      { $group: { _id: '$tags' } },
      { $sort: { _id: 1 } },
    ]);

    return result.map((item) => item._id);
  } catch (error) {
    throw new Error(
      `Failed to fetch unique tags: ${error instanceof Error ? error.message : 'Unknown error'}`
    );
  }
}

/**
 * Normalizes tags by trimming whitespace and converting to lowercase
 * Removes empty tags and duplicates
 * @param tags - Array of tag strings to normalize
 * @returns Array of normalized, unique tag strings
 */
export function normalizeTags(tags: string[]): string[] {
  const normalized = tags
    .map((tag) => tag.trim().toLowerCase())
    .filter((tag) => tag.length > 0);

  // Remove duplicates using Set
  return [...new Set(normalized)];
}
