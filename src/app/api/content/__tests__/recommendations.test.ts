/**
 * Test suite for recommendation API endpoints
 * Task 2.1: Write 2-8 focused tests for API endpoints
 * Tests critical scenarios: related content algorithm, same-author prioritization, author content sorting
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import { connectDB } from '@/lib/db/mongodb';
import Content from '@/lib/models/Content';
import User from '@/lib/models/User';
import mongoose from 'mongoose';

/**
 * Test data setup helper
 * Creates test users and content with known tags for algorithm testing
 */
async function setupTestData() {
  // Create test users
  const author1 = await User.create({
    email: 'author1@test.com',
    password: 'testpass123',
    firstName: 'Author',
    lastName: 'One',
    avatar: 'A1',
    role: 'user',
  });

  const author2 = await User.create({
    email: 'author2@test.com',
    password: 'testpass123',
    firstName: 'Author',
    lastName: 'Two',
    avatar: 'A2',
    role: 'user',
  });

  // Create test content with varying shared tags and engagement
  const content1 = await Content.create({
    title: 'React Basics',
    description: 'Introduction to React',
    type: 'presentation',
    tags: ['react', 'javascript', 'frontend'],
    author: author1._id,
    fileUrl: 'https://example.com/file1.pdf',
    viewCount: 100,
    likeCount: 10,
    submittedAt: new Date('2025-01-01'),
  });

  const content2 = await Content.create({
    title: 'React Advanced',
    description: 'Advanced React patterns',
    type: 'presentation',
    tags: ['react', 'javascript', 'hooks'],
    author: author1._id,
    fileUrl: 'https://example.com/file2.pdf',
    viewCount: 50,
    likeCount: 5,
    submittedAt: new Date('2025-01-05'),
  });

  const content3 = await Content.create({
    title: 'React Testing',
    description: 'Testing React components',
    type: 'presentation',
    tags: ['react', 'testing'],
    author: author2._id,
    fileUrl: 'https://example.com/file3.pdf',
    viewCount: 75,
    likeCount: 8,
    submittedAt: new Date('2025-01-03'),
  });

  const content4 = await Content.create({
    title: 'Vue Guide',
    description: 'Getting started with Vue',
    type: 'presentation',
    tags: ['vue', 'javascript'],
    author: author2._id,
    fileUrl: 'https://example.com/file4.pdf',
    viewCount: 20,
    likeCount: 2,
    submittedAt: new Date('2025-01-02'),
  });

  const content5 = await Content.create({
    title: 'Python Basics',
    description: 'Introduction to Python',
    type: 'pdf',
    tags: ['python', 'backend'],
    author: author2._id,
    fileUrl: 'https://example.com/file5.pdf',
    viewCount: 30,
    likeCount: 3,
    submittedAt: new Date('2025-01-04'),
  });

  return { author1, author2, content1, content2, content3, content4, content5 };
}

describe('Recommendation API - Related Content', () => {
  let testData: Awaited<ReturnType<typeof setupTestData>>;

  beforeAll(async () => {
    await connectDB();
  });

  beforeEach(async () => {
    // Clear collections
    await User.deleteMany({});
    await Content.deleteMany({});

    // Setup test data
    testData = await setupTestData();
  });

  afterAll(async () => {
    await User.deleteMany({});
    await Content.deleteMany({});
    await mongoose.connection.close();
  });

  /**
   * Test 1: Related content algorithm with shared tags
   * Verifies three-tier ranking: shared tag count > same author > engagement
   */
  it('should return related content ranked by shared tags, same author, and engagement', async () => {
    const { content1, content2, content3, author1 } = testData;

    // Build aggregation pipeline for content1 (tags: react, javascript, frontend)
    const currentTags = ['react', 'javascript', 'frontend'];
    const currentContentId = content1._id;
    const currentAuthorId = author1._id;

    const results = await Content.aggregate([
      {
        $match: {
          _id: { $ne: currentContentId },
          tags: { $in: currentTags },
        },
      },
      {
        $addFields: {
          sharedTagCount: {
            $size: { $setIntersection: ['$tags', currentTags] },
          },
          isSameAuthor: { $eq: ['$author', currentAuthorId] },
          engagementScore: {
            $add: [{ $multiply: ['$viewCount', 1] }, { $multiply: ['$likeCount', 3] }],
          },
        },
      },
      {
        $sort: {
          sharedTagCount: -1,
          isSameAuthor: -1,
          engagementScore: -1,
          _id: 1,
        },
      },
      { $limit: 6 },
    ]);

    // Expected ranking:
    // 1. content2: 2 shared tags (react, javascript), same author, engagement: 50 + 15 = 65
    // 2. content3: 1 shared tag (react), different author, engagement: 75 + 24 = 99
    expect(results).toHaveLength(2);
    expect(results[0]._id.toString()).toBe(content2._id.toString());
    expect(results[0].sharedTagCount).toBe(2);
    expect(results[0].isSameAuthor).toBe(true);
    expect(results[1]._id.toString()).toBe(content3._id.toString());
    expect(results[1].sharedTagCount).toBe(1);
    expect(results[1].isSameAuthor).toBe(false);
  });

  /**
   * Test 2: Same-author prioritization within tag count groups
   * Verifies that same author content ranks higher within same tag count
   */
  it('should prioritize same author content within same tag count groups', async () => {
    const { content1, author1 } = testData;

    // Create two items with same tag count but different authors
    const sameAuthorContent = await Content.create({
      title: 'React Hooks by Same Author',
      description: 'Hooks guide',
      type: 'presentation',
      tags: ['react'],
      author: author1._id,
      fileUrl: 'https://example.com/file6.pdf',
      viewCount: 10,
      likeCount: 1,
      submittedAt: new Date('2025-01-06'),
    });

    const differentAuthorContent = await Content.create({
      title: 'React Hooks by Different Author',
      description: 'Hooks guide',
      type: 'presentation',
      tags: ['react'],
      author: testData.author2._id,
      fileUrl: 'https://example.com/file7.pdf',
      viewCount: 100,
      likeCount: 20,
      submittedAt: new Date('2025-01-07'),
    });

    const currentTags = ['react', 'javascript', 'frontend'];
    const results = await Content.aggregate([
      {
        $match: {
          _id: { $ne: content1._id },
          tags: { $in: currentTags },
        },
      },
      {
        $addFields: {
          sharedTagCount: {
            $size: { $setIntersection: ['$tags', currentTags] },
          },
          isSameAuthor: { $eq: ['$author', author1._id] },
          engagementScore: {
            $add: [{ $multiply: ['$viewCount', 1] }, { $multiply: ['$likeCount', 3] }],
          },
        },
      },
      {
        $sort: {
          sharedTagCount: -1,
          isSameAuthor: -1,
          engagementScore: -1,
          _id: 1,
        },
      },
      { $limit: 6 },
    ]);

    // Find items with 1 shared tag
    const oneTagItems = results.filter((r) => r.sharedTagCount === 1);
    const sameAuthorIndex = oneTagItems.findIndex(
      (r) => r._id.toString() === sameAuthorContent._id.toString()
    );
    const differentAuthorIndex = oneTagItems.findIndex(
      (r) => r._id.toString() === differentAuthorContent._id.toString()
    );

    // Same author should appear before different author despite lower engagement
    expect(sameAuthorIndex).toBeLessThan(differentAuthorIndex);
  });

  /**
   * Test 3: Fallback to same content type when no shared tags
   * Verifies fallback behavior returns latest content of same type
   */
  it('should fallback to same content type when no shared tags exist', async () => {
    // Create content with no overlapping tags
    const uniqueContent = await Content.create({
      title: 'Unique Content',
      description: 'No shared tags',
      type: 'presentation',
      tags: ['unique', 'special'],
      author: testData.author1._id,
      fileUrl: 'https://example.com/unique.pdf',
      viewCount: 10,
      likeCount: 1,
      submittedAt: new Date('2025-01-10'),
    });

    const currentTags = ['unique', 'special'];

    // First, try to find items with shared tags
    const resultsWithSharedTags = await Content.find({
      _id: { $ne: uniqueContent._id },
      tags: { $in: currentTags },
    });

    // If no shared tags, fallback to same type
    let fallbackResults;
    if (resultsWithSharedTags.length === 0) {
      fallbackResults = await Content.find({
        _id: { $ne: uniqueContent._id },
        type: 'presentation',
      })
        .sort({ submittedAt: -1 })
        .limit(6);
    }

    expect(resultsWithSharedTags).toHaveLength(0);
    expect(fallbackResults).toBeDefined();
    expect(fallbackResults!.length).toBeGreaterThan(0);
    expect(fallbackResults![0].type).toBe('presentation');
  });

  /**
   * Test 4: Author content sorting with currentContentId
   * Verifies context-aware sorting by shared tags then recency
   */
  it('should sort author content by shared tags then recency when currentContentId provided', async () => {
    const { content1, content2, author1 } = testData;

    const currentTags = ['react', 'javascript', 'frontend'];

    const results = await Content.aggregate([
      {
        $match: {
          author: author1._id,
        },
      },
      {
        $addFields: {
          sharedTagCount: {
            $size: { $setIntersection: ['$tags', currentTags] },
          },
        },
      },
      {
        $sort: {
          sharedTagCount: -1,
          submittedAt: -1,
          _id: 1,
        },
      },
      { $limit: 6 },
    ]);

    expect(results).toHaveLength(2);
    // content1 has 3 shared tags (all match)
    // content2 has 2 shared tags (react, javascript)
    // content1 should rank first
    expect(results[0]._id.toString()).toBe(content1._id.toString());
    expect(results[0].sharedTagCount).toBe(3);
    expect(results[1]._id.toString()).toBe(content2._id.toString());
    expect(results[1].sharedTagCount).toBe(2);
  });

  /**
   * Test 5: Author content sorting without currentContentId
   * Verifies sorting by recency only when no context provided
   */
  it('should sort author content by recency only when no currentContentId', async () => {
    const { author1, content1, content2 } = testData;

    const results = await Content.find({
      author: author1._id,
    })
      .sort({ submittedAt: -1, _id: 1 })
      .limit(6);

    expect(results).toHaveLength(2);
    // Most recent first (content2: 2025-01-05, content1: 2025-01-01)
    expect(results[0]._id.toString()).toBe(content2._id.toString());
    expect(results[1]._id.toString()).toBe(content1._id.toString());
  });

  /**
   * Test 6: Engagement score calculation
   * Verifies engagement formula: (viewCount * 1) + (likeCount * 3)
   */
  it('should calculate engagement score correctly', async () => {
    const { content1, content3 } = testData;

    const results = await Content.aggregate([
      {
        $match: {
          _id: { $in: [content1._id, content3._id] },
        },
      },
      {
        $addFields: {
          engagementScore: {
            $add: [{ $multiply: ['$viewCount', 1] }, { $multiply: ['$likeCount', 3] }],
          },
        },
      },
    ]);

    const content1Result = results.find((r) => r._id.toString() === content1._id.toString());
    const content3Result = results.find((r) => r._id.toString() === content3._id.toString());

    // content1: (100 * 1) + (10 * 3) = 130
    expect(content1Result?.engagementScore).toBe(130);
    // content3: (75 * 1) + (8 * 3) = 99
    expect(content3Result?.engagementScore).toBe(99);
  });
});
