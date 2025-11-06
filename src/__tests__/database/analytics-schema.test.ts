/**
 * Analytics Schema Tests
 * Feature #11: Analytics & Insights Dashboard
 *
 * Purpose: Verify schema changes for analytics functionality
 * - Content model viewedBy field (unique viewer tracking)
 * - User model lastLoginAt field (active users metric)
 * - Atomic operations on viewedBy field
 *
 * Scope: 2-8 highly focused tests for critical schema functionality
 */

import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Content, { IContent } from '@/lib/models/Content';
import User, { IUser } from '@/lib/models/User';

let mongoServer: MongoMemoryServer;

// Test data factories
const createTestUser = async (overrides = {}): Promise<IUser> => {
  const user = new User({
    email: `testuser-${Date.now()}-${Math.random()}@example.com`,
    firstName: 'Test',
    lastName: 'User',
    password: 'hashedpassword123',
    ...overrides
  });
  await user.save();
  return user;
};

const createTestContent = async (
  authorId: mongoose.Types.ObjectId,
  overrides = {}
): Promise<IContent> => {
  const content = new Content({
    title: 'Test Content',
    description: 'Test Description',
    type: 'presentation',
    tags: ['react', 'javascript'],
    author: authorId,
    fileUrl: '/files/test.pdf',
    viewCount: 0,
    likeCount: 0,
    ...overrides
  });
  await content.save();
  return content;
};

describe('Analytics Schema Changes (Feature #11)', () => {
  beforeAll(async () => {
    // Start in-memory MongoDB server
    mongoServer = await MongoMemoryServer.create();
    const mongoUri = mongoServer.getUri();
    await mongoose.connect(mongoUri);
  });

  afterAll(async () => {
    // Clean up
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  beforeEach(async () => {
    // Clear collections before each test
    await Content.deleteMany({});
    await User.deleteMany({});
  });

  describe('Content Model - viewedBy Field', () => {
    it('should create content with empty viewedBy array by default', async () => {
      const user = await createTestUser();
      const content = await createTestContent(user._id);

      expect(content.viewedBy).toBeDefined();
      expect(Array.isArray(content.viewedBy)).toBe(true);
      expect(content.viewedBy).toHaveLength(0);
    });

    it('should add user to viewedBy array and prevent duplicates', async () => {
      const user = await createTestUser();
      const content = await createTestContent(user._id);

      // Add user to viewedBy array (first time)
      const updated1 = await Content.findByIdAndUpdate(
        content._id,
        { $addToSet: { viewedBy: user._id } },
        { new: true }
      );

      expect(updated1?.viewedBy).toHaveLength(1);
      expect(updated1?.viewedBy[0].toString()).toBe(user._id.toString());

      // Try to add same user again (should not create duplicate)
      const updated2 = await Content.findByIdAndUpdate(
        content._id,
        { $addToSet: { viewedBy: user._id } },
        { new: true }
      );

      expect(updated2?.viewedBy).toHaveLength(1);
      expect(updated2?.viewedBy[0].toString()).toBe(user._id.toString());
    });

    it('should track multiple unique viewers correctly', async () => {
      const author = await createTestUser({ email: 'author@example.com' });
      const viewer1 = await createTestUser({ email: 'viewer1@example.com' });
      const viewer2 = await createTestUser({ email: 'viewer2@example.com' });
      const content = await createTestContent(author._id);

      // Add first viewer
      await Content.findByIdAndUpdate(
        content._id,
        { $addToSet: { viewedBy: viewer1._id } }
      );

      // Add second viewer
      await Content.findByIdAndUpdate(
        content._id,
        { $addToSet: { viewedBy: viewer2._id } }
      );

      // Verify both viewers are tracked
      const updated = await Content.findById(content._id);
      expect(updated?.viewedBy).toHaveLength(2);

      const viewerIds = updated?.viewedBy.map(id => id.toString());
      expect(viewerIds).toContain(viewer1._id.toString());
      expect(viewerIds).toContain(viewer2._id.toString());
    });

    it('should support atomic operations on viewedBy field', async () => {
      const author = await createTestUser();
      const content = await createTestContent(author._id);
      const viewer = await createTestUser({ email: 'viewer@example.com' });

      // Simulate concurrent updates using $addToSet (atomic operation)
      const updates = Array(5).fill(null).map(() =>
        Content.findByIdAndUpdate(
          content._id,
          { $addToSet: { viewedBy: viewer._id } },
          { new: true }
        )
      );

      await Promise.all(updates);

      // Verify only one entry exists despite concurrent updates
      const final = await Content.findById(content._id);
      expect(final?.viewedBy).toHaveLength(1);
      expect(final?.viewedBy[0].toString()).toBe(viewer._id.toString());
    });
  });

  describe('User Model - lastLoginAt Field', () => {
    it('should create user with optional lastLoginAt field', async () => {
      const user = await createTestUser();

      expect(user.lastLoginAt).toBeUndefined();
    });

    it('should update lastLoginAt field on user login', async () => {
      const user = await createTestUser();
      const loginTime = new Date();

      const updated = await User.findByIdAndUpdate(
        user._id,
        { lastLoginAt: loginTime },
        { new: true }
      );

      expect(updated?.lastLoginAt).toBeDefined();
      expect(updated?.lastLoginAt?.getTime()).toBe(loginTime.getTime());
    });

    it('should query users with recent lastLoginAt (active users)', async () => {
      const now = new Date();
      const thirtyDaysAgo = new Date(now);
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const sixtyDaysAgo = new Date(now);
      sixtyDaysAgo.setDate(sixtyDaysAgo.getDate() - 60);

      // Create active users (logged in within 30 days)
      const activeUser1 = await createTestUser({
        email: 'active1@example.com',
        lastLoginAt: now
      });
      const activeUser2 = await createTestUser({
        email: 'active2@example.com',
        lastLoginAt: new Date(now.getTime() - 15 * 24 * 60 * 60 * 1000) // 15 days ago
      });

      // Create inactive user (logged in more than 30 days ago)
      const inactiveUser = await createTestUser({
        email: 'inactive@example.com',
        lastLoginAt: sixtyDaysAgo
      });

      // Query active users
      const activeUsers = await User.find({
        lastLoginAt: { $gte: thirtyDaysAgo }
      });

      expect(activeUsers).toHaveLength(2);
      const activeUserIds = activeUsers.map(u => u._id.toString());
      expect(activeUserIds).toContain(activeUser1._id.toString());
      expect(activeUserIds).toContain(activeUser2._id.toString());
      expect(activeUserIds).not.toContain(inactiveUser._id.toString());
    });
  });

  describe('Index Verification', () => {
    it('should have viewedBy index on Content collection', async () => {
      // Create a document to ensure collection exists
      const user = await createTestUser();
      await createTestContent(user._id);

      // Sync indexes
      try {
        await Content.syncIndexes();
      } catch (error) {
        // Text index conflicts are expected, ignore
      }

      // Get all indexes
      const indexes = await Content.collection.getIndexes();

      // Verify viewedBy index exists
      expect(indexes).toHaveProperty('viewedBy_1');
    });
  });
});
