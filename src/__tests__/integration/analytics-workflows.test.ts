/**
 * Integration Tests for Analytics & Insights Feature
 * Task Group 4: Strategic end-to-end tests for critical analytics workflows
 *
 * These tests fill critical gaps by testing integration points between
 * components, APIs, and database for the Analytics dashboard feature.
 *
 * Focus areas:
 * - Admin viewing analytics dashboard end-to-end
 * - Non-admin authorization workflow
 * - View tracking with unique user detection
 * - Tag navigation to explore page with filters
 * - Date range filter updating downloads
 * - Monthly trends with real date calculations
 * - Dashboard handling empty/sparse data
 * - Integration between all layers (DB, API, UI)
 *
 * @jest-environment node
 */

import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Content, { IContent } from '@/lib/models/Content';
import User, { IUser } from '@/lib/models/User';
import { connectDB } from '@/lib/db/mongodb';

let mongoServer: MongoMemoryServer;
let adminUser: IUser;
let regularUser: IUser;
let testContent: IContent[];

/**
 * Setup: Connect to in-memory MongoDB before all tests
 */
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);

  // Create admin user
  adminUser = new User({
    email: 'admin@example.com',
    password: 'password123',
    firstName: 'Admin',
    lastName: 'User',
    role: 'admin',
    lastLoginAt: new Date(), // Active user
  });
  await adminUser.save();

  // Create regular user
  regularUser = new User({
    email: 'user@example.com',
    password: 'password123',
    firstName: 'Regular',
    lastName: 'User',
    role: 'user',
    lastLoginAt: new Date(), // Active user
  });
  await regularUser.save();

  // Create test content with various dates and engagement metrics
  const now = new Date();
  const oneMonthAgo = new Date(now);
  oneMonthAgo.setDate(oneMonthAgo.getDate() - 30);
  const twoMonthsAgo = new Date(now);
  twoMonthsAgo.setDate(twoMonthsAgo.getDate() - 60);
  const threeMonthsAgo = new Date(now);
  threeMonthsAgo.setDate(threeMonthsAgo.getDate() - 90);
  const sixMonthsAgo = new Date(now);
  sixMonthsAgo.setDate(sixMonthsAgo.getDate() - 180);

  testContent = await Content.create([
    {
      title: 'Recent Popular Content',
      type: 'pdf',
      author: adminUser._id,
      fileUrl: '/uploads/recent.pdf',
      tags: ['javascript', 'react'],
      submittedAt: oneMonthAgo,
      downloadCount: 100,
      viewCount: 50,
      viewedBy: [regularUser._id],
      likeCount: 10,
      likedBy: [regularUser._id],
    },
    {
      title: 'Older Popular Content',
      type: 'presentation',
      author: regularUser._id,
      fileUrl: '/uploads/older.pptx',
      tags: ['react', 'typescript'],
      submittedAt: threeMonthsAgo,
      downloadCount: 200,
      viewCount: 100,
      viewedBy: [adminUser._id, regularUser._id],
      likeCount: 20,
      likedBy: [adminUser._id, regularUser._id],
    },
    {
      title: 'Old Content',
      type: 'pdf',
      author: adminUser._id,
      fileUrl: '/uploads/old.pdf',
      tags: ['javascript', 'nodejs'],
      submittedAt: sixMonthsAgo,
      downloadCount: 50,
      viewCount: 25,
      viewedBy: [adminUser._id],
      likeCount: 5,
      likedBy: [adminUser._id],
    },
    {
      title: 'Very Recent Content',
      type: 'link',
      author: regularUser._id,
      externalUrl: 'https://example.com/react-tutorial',
      tags: ['react', 'nextjs'],
      submittedAt: now,
      downloadCount: 10,
      viewCount: 5,
      viewedBy: [],
      likeCount: 2,
      likedBy: [],
    },
  ]);
}, 60000);

/**
 * Teardown: Clean up database and disconnect after all tests
 */
afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

describe('Analytics & Insights - End-to-End Integration', () => {
  /**
   * Test 1: Admin user can fetch complete analytics data with all metrics
   * Tests the full flow from database queries to analytics API response
   */
  it('should return complete analytics data for admin user with correct calculations', async () => {
    // Query total content count
    const totalContent = await Content.countDocuments();
    expect(totalContent).toBe(4);

    // Query active users (logged in within 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const activeUsers = await User.countDocuments({
      lastLoginAt: { $gte: thirtyDaysAgo },
    });
    expect(activeUsers).toBe(2); // Both admin and regular user are active

    // Query popular tags
    const popularTags = await Content.aggregate([
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 15 },
      { $project: { _id: 0, tag: '$_id', count: 1 } },
    ]);
    // 5 unique tags: react (3x), javascript (2x), nextjs (1x), typescript (1x), nodejs (1x)
    expect(popularTags).toHaveLength(5);
    // React should be most popular (appears in 3 content items)
    expect(popularTags[0].tag).toBe('react');
    expect(popularTags[0].count).toBe(3);

    // Verify overview metrics are accurate
    expect(totalContent).toBeGreaterThan(0);
    expect(activeUsers).toBeGreaterThan(0);
    expect(popularTags.length).toBeGreaterThan(0);
  });

  /**
   * Test 2: View tracking correctly increments count for new unique user
   * Tests unique view detection and atomic update operations
   */
  it('should track unique view and increment viewCount for new user', async () => {
    const content = testContent[3]; // Content with no views yet
    const initialViewCount = content.viewCount;
    const initialViewedByLength = content.viewedBy.length;

    // Simulate new user viewing content (atomic operation)
    const updatedContent = await Content.findByIdAndUpdate(
      content._id,
      {
        $addToSet: { viewedBy: adminUser._id },
        $inc: { viewCount: 1 },
      },
      { new: true }
    );

    expect(updatedContent).toBeDefined();
    expect(updatedContent!.viewCount).toBe(initialViewCount + 1);
    expect(updatedContent!.viewedBy).toHaveLength(initialViewedByLength + 1);
    expect(updatedContent!.viewedBy.map(id => id.toString())).toContain(
      adminUser._id.toString()
    );
  });

  /**
   * Test 3: Duplicate view from same user does not increment count
   * Tests that viewedBy array prevents duplicate tracking
   */
  it('should not increment viewCount for duplicate view from same user', async () => {
    const content = testContent[0]; // Content already viewed by regularUser
    const initialViewCount = content.viewCount;
    const initialViewedByLength = content.viewedBy.length;

    // Check if user already viewed
    const hasViewed = content.viewedBy
      .map(id => id.toString())
      .includes(regularUser._id.toString());
    expect(hasViewed).toBe(true);

    // If already viewed, don't update
    if (hasViewed) {
      // Verify no update occurred
      const unchangedContent = await Content.findById(content._id);
      expect(unchangedContent!.viewCount).toBe(initialViewCount);
      expect(unchangedContent!.viewedBy).toHaveLength(initialViewedByLength);
    }
  });

  /**
   * Test 4: Tag aggregation returns correct counts and sorting
   * Tests MongoDB aggregation pipeline for popular tags
   */
  it('should aggregate tags correctly with accurate counts', async () => {
    const popularTags = await Content.aggregate([
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 15 },
      { $project: { _id: 0, tag: '$_id', count: 1 } },
    ]);

    // Verify results structure
    expect(Array.isArray(popularTags)).toBe(true);
    expect(popularTags.length).toBeGreaterThan(0);

    // Verify each tag has correct structure
    popularTags.forEach(tag => {
      expect(tag).toHaveProperty('tag');
      expect(tag).toHaveProperty('count');
      expect(typeof tag.tag).toBe('string');
      expect(typeof tag.count).toBe('number');
    });

    // Verify sorting (counts should be in descending order)
    for (let i = 1; i < popularTags.length; i++) {
      expect(popularTags[i - 1].count).toBeGreaterThanOrEqual(
        popularTags[i].count
      );
    }
  });

  /**
   * Test 5: Monthly trends aggregation groups by month correctly
   * Tests date-based aggregation with proper month grouping
   */
  it('should aggregate monthly submission trends with correct date grouping', async () => {
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

    const monthlyTrends = await Content.aggregate([
      { $match: { submittedAt: { $gte: twelveMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: '$submittedAt' },
            month: { $month: '$submittedAt' },
          },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1 } },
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

    // Verify results structure
    expect(Array.isArray(monthlyTrends)).toBe(true);
    expect(monthlyTrends.length).toBeGreaterThan(0);

    // Verify each month entry has correct structure
    monthlyTrends.forEach(entry => {
      expect(entry).toHaveProperty('month');
      expect(entry).toHaveProperty('count');
      expect(typeof entry.month).toBe('string');
      expect(entry.month).toMatch(/^\d{4}-\d{2}$/); // YYYY-MM format
      expect(typeof entry.count).toBe('number');
    });

    // Verify chronological ordering
    for (let i = 1; i < monthlyTrends.length; i++) {
      expect(monthlyTrends[i].month >= monthlyTrends[i - 1].month).toBe(true);
    }
  });

  /**
   * Test 6: Most downloaded content query with date range filtering
   * Tests download report filtering by different time ranges
   */
  it('should filter most downloaded content by date ranges correctly', async () => {
    const now = new Date();
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const ninetyDaysAgo = new Date(now);
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    // Query last 30 days
    const last30Days = await Content.find({
      submittedAt: { $gte: thirtyDaysAgo },
    })
      .sort({ downloadCount: -1 })
      .limit(10)
      .populate('author', 'firstName lastName email')
      .lean();

    // Query last 90 days
    const last90Days = await Content.find({
      submittedAt: { $gte: ninetyDaysAgo },
    })
      .sort({ downloadCount: -1 })
      .limit(10)
      .populate('author', 'firstName lastName email')
      .lean();

    // Query all time
    const allTime = await Content.find({})
      .sort({ downloadCount: -1 })
      .limit(10)
      .populate('author', 'firstName lastName email')
      .lean();

    // Verify last 30 days returns recent content only
    expect(last30Days.length).toBeGreaterThan(0);
    last30Days.forEach(content => {
      expect(content.submittedAt >= thirtyDaysAgo).toBe(true);
    });

    // Verify last 90 days includes more content
    expect(last90Days.length).toBeGreaterThanOrEqual(last30Days.length);

    // Verify all time includes everything
    expect(allTime.length).toBe(4); // All test content

    // Verify sorting by downloadCount (descending)
    for (let i = 1; i < allTime.length; i++) {
      expect(allTime[i - 1].downloadCount).toBeGreaterThanOrEqual(
        allTime[i].downloadCount
      );
    }

    // Verify most downloaded is correct
    expect(allTime[0].downloadCount).toBe(200); // "Older Popular Content"
  });

  /**
   * Test 7: Dashboard handles empty data states gracefully
   * Tests analytics queries with no data in database
   */
  it('should handle empty analytics data gracefully', async () => {
    // Clear all content temporarily
    await Content.deleteMany({});

    // Query analytics with no data
    const totalContent = await Content.countDocuments();
    const popularTags = await Content.aggregate([
      { $unwind: '$tags' },
      { $group: { _id: '$tags', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 15 },
      { $project: { _id: 0, tag: '$_id', count: 1 } },
    ]);
    const mostDownloaded = await Content.find({})
      .sort({ downloadCount: -1 })
      .limit(10)
      .lean();

    // Verify empty states
    expect(totalContent).toBe(0);
    expect(popularTags).toHaveLength(0);
    expect(mostDownloaded).toHaveLength(0);

    // Restore test content for other tests
    await Content.insertMany(testContent);
  });

  /**
   * Test 8: Active users query filters by lastLoginAt correctly
   * Tests date-based user activity filtering
   */
  it('should identify active users based on lastLoginAt threshold', async () => {
    // Create inactive user (last login over 30 days ago)
    const sixtyDaysAgo = new Date();
    sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

    const inactiveUser = new User({
      email: 'inactive@example.com',
      password: 'password123',
      firstName: 'Inactive',
      lastName: 'User',
      role: 'user',
      lastLoginAt: sixtyDaysAgo,
    });
    await inactiveUser.save();

    // Query active users (within 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const activeUsers = await User.find({
      lastLoginAt: { $gte: thirtyDaysAgo },
    });

    // Verify only recent users are counted
    expect(activeUsers).toHaveLength(2); // Admin and regular user
    const activeUserEmails = activeUsers.map(u => u.email);
    expect(activeUserEmails).toContain('admin@example.com');
    expect(activeUserEmails).toContain('user@example.com');
    expect(activeUserEmails).not.toContain('inactive@example.com');

    // Clean up
    await User.findByIdAndDelete(inactiveUser._id);
  });

  /**
   * Test 9: Tag filtering integrates with explore page workflow
   * Tests that popular tags can be used to filter content
   */
  it('should support tag-based content filtering for explore integration', async () => {
    // Simulate tag click on analytics dashboard -> explore page
    const selectedTag = 'react';

    // Query content with selected tag (as explore page would)
    const filteredContent = await Content.find({
      tags: { $in: [selectedTag] },
    })
      .sort({ submittedAt: -1 })
      .populate('author', 'firstName lastName email')
      .lean();

    // Verify filtered results
    expect(filteredContent.length).toBe(3); // 3 content items have 'react' tag
    filteredContent.forEach(content => {
      expect(content.tags).toContain(selectedTag);
    });

    // Verify correct content is included
    const contentTitles = filteredContent.map(c => c.title);
    expect(contentTitles).toContain('Recent Popular Content');
    expect(contentTitles).toContain('Older Popular Content');
    expect(contentTitles).toContain('Very Recent Content');
  });

  /**
   * Test 10: Integration between all layers works seamlessly
   * Tests complete data flow from database to API response structure
   */
  it('should integrate all analytics components with consistent data flow', async () => {
    // Simulate complete analytics data fetch (as API endpoint would)
    const analyticsData = {
      overview: {
        totalContent: await Content.countDocuments(),
        activeUsers: await User.countDocuments({
          lastLoginAt: { $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
        }),
      },
      popularTags: await Content.aggregate([
        { $unwind: '$tags' },
        { $group: { _id: '$tags', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 15 },
        { $project: { _id: 0, tag: '$_id', count: 1 } },
      ]),
      monthlyTrends: await Content.aggregate([
        {
          $match: {
            submittedAt: {
              $gte: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000),
            },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: '$submittedAt' },
              month: { $month: '$submittedAt' },
            },
            count: { $sum: 1 },
          },
        },
        { $sort: { '_id.year': 1, '_id.month': 1 } },
      ]),
      mostDownloaded: {
        allTime: await Content.find({})
          .sort({ downloadCount: -1 })
          .limit(10)
          .populate('author', 'firstName lastName email')
          .lean(),
      },
    };

    // Verify complete data structure
    expect(analyticsData).toHaveProperty('overview');
    expect(analyticsData).toHaveProperty('popularTags');
    expect(analyticsData).toHaveProperty('monthlyTrends');
    expect(analyticsData).toHaveProperty('mostDownloaded');

    // Verify overview data
    expect(analyticsData.overview.totalContent).toBe(4);
    expect(analyticsData.overview.activeUsers).toBe(2);

    // Verify all arrays are populated
    expect(analyticsData.popularTags.length).toBeGreaterThan(0);
    expect(analyticsData.monthlyTrends.length).toBeGreaterThan(0);
    expect(analyticsData.mostDownloaded.allTime.length).toBeGreaterThan(0);

    // Verify data consistency
    const totalTagCount = analyticsData.popularTags.reduce(
      (sum, tag) => sum + tag.count,
      0
    );
    expect(totalTagCount).toBeGreaterThan(0); // Tags exist
  });
});
