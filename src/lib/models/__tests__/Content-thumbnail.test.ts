/**
 * Content model thumbnail fields tests
 * Tests thumbnail-related functionality added for Feature #9: File Storage & Asset Management
 * @jest-environment node
 */

import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Content, { IContent } from '@/lib/models/Content';
import User, { IUser } from '@/lib/models/User';
import { promises as fs } from 'fs';
import path from 'path';

let mongoServer: MongoMemoryServer;
let testUser: IUser;

/**
 * Setup: Connect to in-memory MongoDB before all tests
 */
beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);

  // Create a test user for author association
  testUser = new User({
    email: 'testauthor@example.com',
    password: 'password123',
    firstName: 'Test',
    lastName: 'Author',
  });
  await testUser.save();
}, 60000); // 60 second timeout for MongoDB download and setup

/**
 * Teardown: Clean up database and disconnect after all tests
 */
afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

/**
 * Clean up: Clear Content collection between tests for isolation
 */
afterEach(async () => {
  await Content.deleteMany({});
});

describe('Content Model - Thumbnail Fields', () => {
  /**
   * Test 1: Verify thumbnailUrl field is optional
   */
  it('should create content without thumbnailUrl', async () => {
    const contentData = {
      title: 'Test PDF',
      type: 'pdf',
      author: testUser._id,
      fileUrl: '/uploads/test.pdf',
    };

    const content = new Content(contentData);
    const savedContent = await content.save();

    expect(savedContent.thumbnailUrl).toBeUndefined();
  });

  /**
   * Test 2: Verify thumbnailUrl field can be set
   */
  it('should create content with thumbnailUrl', async () => {
    const contentData = {
      title: 'Test PDF with Thumbnail',
      type: 'pdf',
      author: testUser._id,
      fileUrl: '/uploads/test.pdf',
      thumbnailUrl: '/uploads/test-thumb.jpg',
    };

    const content = new Content(contentData);
    const savedContent = await content.save();

    expect(savedContent.thumbnailUrl).toBe('/uploads/test-thumb.jpg');
  });

  /**
   * Test 3: Verify thumbnailStatus defaults to 'pending'
   */
  it('should default thumbnailStatus to pending', async () => {
    const contentData = {
      title: 'Test PDF',
      type: 'pdf',
      author: testUser._id,
      fileUrl: '/uploads/test.pdf',
    };

    const content = new Content(contentData);
    const savedContent = await content.save();

    expect(savedContent.thumbnailStatus).toBe('pending');
  });

  /**
   * Test 4: Verify thumbnailStatus accepts valid enum values
   */
  it('should accept valid thumbnailStatus values', async () => {
    const statuses: Array<'pending' | 'generated' | 'failed'> = [
      'pending',
      'generated',
      'failed',
    ];

    for (const status of statuses) {
      const contentData = {
        title: `Test PDF - ${status}`,
        type: 'pdf',
        author: testUser._id,
        fileUrl: `/uploads/test-${status}.pdf`,
        thumbnailStatus: status,
      };

      const content = new Content(contentData);
      const savedContent = await content.save();

      expect(savedContent.thumbnailStatus).toBe(status);

      // Clean up for next iteration
      await Content.deleteOne({ _id: savedContent._id });
    }
  });

  /**
   * Test 5: Verify thumbnailStatus rejects invalid enum values
   */
  it('should reject invalid thumbnailStatus values', async () => {
    const contentData = {
      title: 'Test PDF',
      type: 'pdf',
      author: testUser._id,
      fileUrl: '/uploads/test.pdf',
      thumbnailStatus: 'invalid-status' as any,
    };

    const content = new Content(contentData);

    await expect(content.save()).rejects.toThrow();
  });

  /**
   * Test 6: Verify file cleanup hook deletes files on content deletion
   * Note: This tests the hook logic without actual filesystem operations
   */
  it('should execute pre-remove middleware on content deletion', async () => {
    // Create test files in a temporary directory
    const testDir = path.join(process.cwd(), 'public', 'uploads', 'test-cleanup');
    await fs.mkdir(testDir, { recursive: true });

    const originalFilePath = path.join(testDir, 'test-file.pdf');
    const thumbnailPath = path.join(testDir, 'test-file-thumb.jpg');

    // Create dummy files
    await fs.writeFile(originalFilePath, 'test content');
    await fs.writeFile(thumbnailPath, 'thumbnail content');

    const contentData = {
      title: 'Test Cleanup',
      type: 'pdf',
      author: testUser._id,
      fileUrl: '/uploads/test-cleanup/test-file.pdf',
      thumbnailUrl: '/uploads/test-cleanup/test-file-thumb.jpg',
    };

    const content = new Content(contentData);
    const savedContent = await content.save();

    // Delete the content - this should trigger the pre-remove middleware
    await savedContent.deleteOne();

    // Verify files were deleted
    await expect(fs.access(originalFilePath)).rejects.toThrow();
    await expect(fs.access(thumbnailPath)).rejects.toThrow();

    // Clean up test directory
    try {
      await fs.rmdir(testDir);
    } catch {
      // Directory cleanup is optional
    }
  });

  /**
   * Test 7: Verify file cleanup handles missing files gracefully
   */
  it('should handle missing files gracefully during deletion', async () => {
    const contentData = {
      title: 'Test Missing Files',
      type: 'pdf',
      author: testUser._id,
      fileUrl: '/uploads/non-existent-file.pdf',
      thumbnailUrl: '/uploads/non-existent-thumb.jpg',
    };

    const content = new Content(contentData);
    const savedContent = await content.save();

    // Delete content with non-existent files - should not throw error
    await expect(savedContent.deleteOne()).resolves.toBeDefined();

    // Verify content was deleted from database
    const foundContent = await Content.findById(savedContent._id);
    expect(foundContent).toBeNull();
  });

  /**
   * Test 8: Verify content can be updated with thumbnail fields
   */
  it('should update thumbnailUrl and thumbnailStatus', async () => {
    const contentData = {
      title: 'Test Update',
      type: 'pdf',
      author: testUser._id,
      fileUrl: '/uploads/test.pdf',
    };

    const content = new Content(contentData);
    const savedContent = await content.save();

    // Initially no thumbnail
    expect(savedContent.thumbnailUrl).toBeUndefined();
    expect(savedContent.thumbnailStatus).toBe('pending');

    // Update with thumbnail
    savedContent.thumbnailUrl = '/uploads/test-thumb.jpg';
    savedContent.thumbnailStatus = 'generated';
    const updatedContent = await savedContent.save();

    expect(updatedContent.thumbnailUrl).toBe('/uploads/test-thumb.jpg');
    expect(updatedContent.thumbnailStatus).toBe('generated');
  });
});
