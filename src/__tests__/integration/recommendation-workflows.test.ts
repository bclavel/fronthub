/**
 * Integration Tests for Recommendation Workflows
 * Task 4.3: Strategic integration tests to fill critical test coverage gaps
 * Focuses on end-to-end flows and cross-layer integration
 */

import { describe, it, expect, beforeAll, afterAll, beforeEach } from '@jest/globals';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Content from '@/lib/models/Content';
import User from '@/lib/models/User';

let mongoServer: MongoMemoryServer;

/**
 * Test helper: Create test user
 */
async function createTestUser(overrides = {}) {
  return await User.create({
    email: `user_${Date.now()}_${Math.random()}@test.com`,
    password: 'testpass123',
    firstName: 'Test',
    lastName: 'User',
    avatar: 'TU',
    role: 'user',
    ...overrides,
  });
}

/**
 * Test helper: Create test content
 */
async function createTestContent(author: any, overrides = {}) {
  return await Content.create({
    title: `Test Content ${Date.now()}_${Math.random()}`,
    description: 'Test description',
    type: 'presentation',
    tags: ['react'],
    author: author._id,
    fileUrl: 'https://example.com/file.pdf',
    viewCount: 0,
    likeCount: 0,
    submittedAt: new Date(),
    ...overrides,
  });
}

describe('Recommendation Algorithm - Critical Workflows', () => {
  beforeAll(async () => {
    // Start in-memory MongoDB server
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();

    await mongoose.connect(mongoUri);

    // Sync indexes (ignore text index errors)
    try {
      await Content.syncIndexes();
    } catch (error) {
      // Text index conflicts are expected, ignore them
    }
  });

  beforeEach(async () => {
    await User.deleteMany({});
    await Content.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.connection.close();
    await mongoServer.stop();
  });

  /**
   * Test 1: End-to-end flow - Content with multiple shared tags
   * Verifies that related content algorithm properly ranks items with varying shared tag counts
   */
  it('should recommend content with most shared tags first in end-to-end workflow', async () => {
    const author = await createTestUser();
    const otherAuthor = await createTestUser({ email: 'other@test.com' });

    // Current content: 3 tags
    const currentContent = await createTestContent(author, {
      title: 'Current Content',
      tags: ['react', 'typescript', 'nextjs'],
      viewCount: 100,
      likeCount: 10,
    });

    // Related content with 3 shared tags (highest match)
    const highMatch = await createTestContent(otherAuthor, {
      title: 'High Match Content',
      tags: ['react', 'typescript', 'nextjs', 'hooks'],
      viewCount: 50,
      likeCount: 5,
    });

    // Related content with 2 shared tags
    const mediumMatch = await createTestContent(otherAuthor, {
      title: 'Medium Match Content',
      tags: ['react', 'typescript', 'vue'],
      viewCount: 200,
      likeCount: 20,
    });

    // Related content with 1 shared tag
    const lowMatch = await createTestContent(otherAuthor, {
      title: 'Low Match Content',
      tags: ['react', 'python'],
      viewCount: 300,
      likeCount: 30,
    });

    // Execute algorithm
    const results = await Content.aggregate([
      {
        $match: {
          _id: { $ne: currentContent._id },
          tags: { $in: currentContent.tags },
        },
      },
      {
        $addFields: {
          sharedTagCount: {
            $size: { $setIntersection: ['$tags', currentContent.tags] },
          },
          isSameAuthor: { $eq: ['$author', currentContent.author] },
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

    // Verify ranking: highest shared tags first, regardless of engagement
    expect(results).toHaveLength(3);
    expect(results[0]._id.toString()).toBe(highMatch._id.toString());
    expect(results[0].sharedTagCount).toBe(3);
    expect(results[1]._id.toString()).toBe(mediumMatch._id.toString());
    expect(results[1].sharedTagCount).toBe(2);
    expect(results[2]._id.toString()).toBe(lowMatch._id.toString());
    expect(results[2].sharedTagCount).toBe(1);
  });

  /**
   * Test 2: Same-author prioritization within tag groups
   * Verifies that within items with same tag count, same-author items rank first
   */
  it('should prioritize same-author content within same tag count groups', async () => {
    const author = await createTestUser();
    const otherAuthor = await createTestUser({ email: 'other@test.com' });

    const currentContent = await createTestContent(author, {
      title: 'Current Content',
      tags: ['react', 'typescript'],
      viewCount: 100,
      likeCount: 10,
    });

    // Two items with 2 shared tags - different authors, different engagement
    const sameAuthorItem = await createTestContent(author, {
      title: 'Same Author - Low Engagement',
      tags: ['react', 'typescript', 'hooks'],
      viewCount: 10,
      likeCount: 1, // Very low engagement
    });

    const differentAuthorItem = await createTestContent(otherAuthor, {
      title: 'Different Author - High Engagement',
      tags: ['react', 'typescript', 'vue'],
      viewCount: 500,
      likeCount: 50, // Very high engagement
    });

    const results = await Content.aggregate([
      {
        $match: {
          _id: { $ne: currentContent._id },
          tags: { $in: currentContent.tags },
        },
      },
      {
        $addFields: {
          sharedTagCount: {
            $size: { $setIntersection: ['$tags', currentContent.tags] },
          },
          isSameAuthor: { $eq: ['$author', currentContent.author] },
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

    expect(results).toHaveLength(2);
    // Same author should rank first despite lower engagement
    expect(results[0]._id.toString()).toBe(sameAuthorItem._id.toString());
    expect(results[0].isSameAuthor).toBe(true);
    expect(results[1]._id.toString()).toBe(differentAuthorItem._id.toString());
    expect(results[1].isSameAuthor).toBe(false);
  });

  /**
   * Test 3: Fallback behavior when no shared tags exist
   * Verifies that algorithm falls back to latest content of same type
   */
  it('should fallback to latest content of same type when no shared tags', async () => {
    const author = await createTestUser();
    const otherAuthor = await createTestUser({ email: 'other@test.com' });

    // Content with unique tags
    const uniqueContent = await createTestContent(author, {
      title: 'Unique Content',
      tags: ['unique', 'special'],
      type: 'presentation',
      submittedAt: new Date('2025-01-10'),
    });

    // Other presentations with no shared tags
    const recentPresentation = await createTestContent(otherAuthor, {
      title: 'Recent Presentation',
      tags: ['python', 'django'],
      type: 'presentation',
      submittedAt: new Date('2025-01-20'),
    });

    const olderPresentation = await createTestContent(otherAuthor, {
      title: 'Older Presentation',
      tags: ['java', 'spring'],
      type: 'presentation',
      submittedAt: new Date('2025-01-15'),
    });

    // Different type (should not appear in fallback)
    await createTestContent(otherAuthor, {
      title: 'PDF Document',
      tags: ['node', 'express'],
      type: 'pdf',
      submittedAt: new Date('2025-01-25'),
    });

    // Try to find shared tags
    const sharedTagResults = await Content.find({
      _id: { $ne: uniqueContent._id },
      tags: { $in: uniqueContent.tags },
    });

    expect(sharedTagResults).toHaveLength(0);

    // Fallback query
    const fallbackResults = await Content.find({
      _id: { $ne: uniqueContent._id },
      type: uniqueContent.type,
    })
      .sort({ submittedAt: -1 })
      .limit(6);

    expect(fallbackResults).toHaveLength(2);
    expect(fallbackResults[0]._id.toString()).toBe(recentPresentation._id.toString());
    expect(fallbackResults[1]._id.toString()).toBe(olderPresentation._id.toString());
    expect(fallbackResults.every((item) => item.type === 'presentation')).toBe(true);
  });

  /** Test 5: Engagement score calculation accuracy
   * Verifies the formula: (viewCount * 1) + (likeCount * 3)
   */
  it('should calculate engagement scores correctly within same tag count group', async () => {
    const author = await createTestUser();
    const otherAuthor = await createTestUser({ email: 'other@test.com' });

    const currentContent = await createTestContent(author, {
      title: 'Current Content',
      tags: ['react'],
    });

    // Three items with 1 shared tag, different engagement
    const lowEngagement = await createTestContent(otherAuthor, {
      title: 'Low Engagement',
      tags: ['react', 'vue'],
      viewCount: 10,
      likeCount: 1, // Score: 10 + 3 = 13
    });

    const mediumEngagement = await createTestContent(otherAuthor, {
      title: 'Medium Engagement',
      tags: ['react', 'angular'],
      viewCount: 50,
      likeCount: 5, // Score: 50 + 15 = 65
    });

    const highEngagement = await createTestContent(otherAuthor, {
      title: 'High Engagement',
      tags: ['react', 'svelte'],
      viewCount: 100,
      likeCount: 20, // Score: 100 + 60 = 160
    });

    const results = await Content.aggregate([
      {
        $match: {
          _id: { $ne: currentContent._id },
          tags: { $in: currentContent.tags },
        },
      },
      {
        $addFields: {
          sharedTagCount: {
            $size: { $setIntersection: ['$tags', currentContent.tags] },
          },
          isSameAuthor: { $eq: ['$author', currentContent.author] },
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

    expect(results).toHaveLength(3);
    // Verify engagement-based ordering (all have same sharedTagCount and isSameAuthor)
    expect(results[0]._id.toString()).toBe(highEngagement._id.toString());
    expect(results[0].engagementScore).toBe(160);
    expect(results[1]._id.toString()).toBe(mediumEngagement._id.toString());
    expect(results[1].engagementScore).toBe(65);
    expect(results[2]._id.toString()).toBe(lowEngagement._id.toString());
    expect(results[2].engagementScore).toBe(13);
  });

  /**
   * Test 6: Responsive display limits integration
   * Verifies that algorithm returns correct number of items for different viewports
   */
  it('should respect limit of 6 items for both desktop and mobile display', async () => {
    const author = await createTestUser();
    const otherAuthor = await createTestUser({ email: 'other@test.com' });

    const currentContent = await createTestContent(author, {
      title: 'Current Content',
      tags: ['react'],
    });

    // Create 10 related items
    for (let i = 0; i < 10; i++) {
      await createTestContent(otherAuthor, {
        title: `Related Content ${i + 1}`,
        tags: ['react', 'test'],
        viewCount: i * 10,
        likeCount: i,
      });
    }

    // Algorithm should limit to 6
    const results = await Content.aggregate([
      {
        $match: {
          _id: { $ne: currentContent._id },
          tags: { $in: currentContent.tags },
        },
      },
      {
        $addFields: {
          sharedTagCount: {
            $size: { $setIntersection: ['$tags', currentContent.tags] },
          },
          isSameAuthor: { $eq: ['$author', currentContent.author] },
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

    expect(results).toHaveLength(6);
    // Frontend will slice to 4 for mobile, but API returns 6
    expect(results.length).toBeLessThanOrEqual(6);
  });

  /**
   * Test 7: Empty state - Author with single content item
   * Verifies that author content query handles single-item edge case
   */
  it('should return only current content when author has single item', async () => {
    const author = await createTestUser();

    const singleContent = await createTestContent(author, {
      title: 'Only Content',
      tags: ['react', 'typescript'],
    });

    // Context-aware query (includes current content)
    const results = await Content.aggregate([
      {
        $match: {
          author: author._id,
        },
      },
      {
        $addFields: {
          sharedTagCount: {
            $size: { $setIntersection: ['$tags', singleContent.tags] },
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

    expect(results).toHaveLength(1);
    expect(results[0]._id.toString()).toBe(singleContent._id.toString());
  });

  /**
   * Test 8: Content with no tags (edge case)
   * Verifies fallback behavior when current content has no tags
   */
  it('should fallback to same type when current content has no tags', async () => {
    const author = await createTestUser();
    const otherAuthor = await createTestUser({ email: 'other@test.com' });

    const noTagsContent = await createTestContent(author, {
      title: 'No Tags Content',
      tags: [],
      type: 'presentation',
    });

    const presentation1 = await createTestContent(otherAuthor, {
      title: 'Presentation 1',
      tags: ['react', 'vue'],
      type: 'presentation',
      submittedAt: new Date('2025-01-20'),
    });

    const presentation2 = await createTestContent(otherAuthor, {
      title: 'Presentation 2',
      tags: ['python', 'django'],
      type: 'presentation',
      submittedAt: new Date('2025-01-15'),
    });

    // Try shared tags query (should return nothing)
    const sharedTagResults = await Content.find({
      _id: { $ne: noTagsContent._id },
      tags: { $in: noTagsContent.tags }, // Empty array
    });

    expect(sharedTagResults).toHaveLength(0);

    // Fallback to same type
    const fallbackResults = await Content.find({
      _id: { $ne: noTagsContent._id },
      type: noTagsContent.type,
    })
      .sort({ submittedAt: -1 })
      .limit(6);

    expect(fallbackResults).toHaveLength(2);
    expect(fallbackResults[0]._id.toString()).toBe(presentation1._id.toString());
    expect(fallbackResults[1]._id.toString()).toBe(presentation2._id.toString());
  });
});
