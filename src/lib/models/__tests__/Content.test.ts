/**
 * Content model tests
 * Tests core functionality of Content model including creation, validation, author association, and content type detection
 * @jest-environment node
 */

import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Content, { IContent } from '@/lib/models/Content';
import User, { IUser } from '@/lib/models/User';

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

describe('Content Model', () => {
  /**
   * Test 1: Create content with file upload (presentation type)
   */
  it('should create content with file upload and presentation type', async () => {
    const contentData = {
      title: 'Test Presentation',
      description: 'A test presentation file',
      type: 'presentation',
      tags: ['react', 'javascript'],
      author: testUser._id,
      fileUrl: '/uploads/abc123.pptx',
      fileName: 'test-presentation.pptx',
      fileSize: 1024000,
    };

    const content = new Content(contentData);
    const savedContent = await content.save();

    expect(savedContent._id).toBeDefined();
    expect(savedContent.title).toBe('Test Presentation');
    expect(savedContent.type).toBe('presentation');
    expect(savedContent.fileUrl).toBe('/uploads/abc123.pptx');
    expect(savedContent.author.toString()).toBe(testUser._id.toString());
    expect(savedContent.tags).toEqual(['react', 'javascript']);
    expect(savedContent.submittedAt).toBeDefined();
    expect(savedContent.createdAt).toBeDefined();
    expect(savedContent.updatedAt).toBeDefined();
  });

  /**
   * Test 2: Create content with external link
   */
  it('should create content with external link', async () => {
    const contentData = {
      title: 'External Resource',
      description: 'An external learning resource',
      type: 'link',
      tags: ['tutorial', 'documentation'],
      author: testUser._id,
      externalUrl: 'https://example.com/resource',
    };

    const content = new Content(contentData);
    const savedContent = await content.save();

    expect(savedContent._id).toBeDefined();
    expect(savedContent.type).toBe('link');
    expect(savedContent.externalUrl).toBe('https://example.com/resource');
    expect(savedContent.fileUrl).toBeUndefined();
  });

  /**
   * Test 3: Validation - require at least one of fileUrl or externalUrl
   */
  it('should fail validation when neither fileUrl nor externalUrl is provided', async () => {
    const contentData = {
      title: 'Invalid Content',
      type: 'presentation',
      author: testUser._id,
    };

    const content = new Content(contentData);

    await expect(content.save()).rejects.toThrow();
  });

  /**
   * Test 4: Validation - link type requires externalUrl
   */
  it('should fail validation when type is link but externalUrl is missing', async () => {
    const contentData = {
      title: 'Invalid Link',
      type: 'link',
      author: testUser._id,
      fileUrl: '/uploads/test.pdf',
    };

    const content = new Content(contentData);

    await expect(content.save()).rejects.toThrow();
  });

  /**
   * Test 5: Validation - presentation/pdf type requires fileUrl
   */
  it('should fail validation when type is presentation but fileUrl is missing', async () => {
    const contentData = {
      title: 'Invalid Presentation',
      type: 'presentation',
      author: testUser._id,
      externalUrl: 'https://example.com',
    };

    const content = new Content(contentData);

    await expect(content.save()).rejects.toThrow();
  });

  /**
   * Test 6: Default values for counters and arrays
   */
  it('should set default values for viewCount, likeCount, downloadCount, and arrays', async () => {
    const contentData = {
      title: 'Test Content',
      type: 'pdf',
      author: testUser._id,
      fileUrl: '/uploads/test.pdf',
    };

    const content = new Content(contentData);
    const savedContent = await content.save();

    expect(savedContent.viewCount).toBe(0);
    expect(savedContent.likeCount).toBe(0);
    expect(savedContent.downloadCount).toBe(0);
    expect(savedContent.tags).toEqual([]);
    expect(savedContent.likedBy).toEqual([]);
  });

  /**
   * Test 7: Auto-set title from fileName when title is empty
   */
  it('should set title to fileName when title is empty', async () => {
    const contentData = {
      title: '',
      type: 'pdf',
      author: testUser._id,
      fileUrl: '/uploads/test.pdf',
      fileName: 'my-document.pdf',
    };

    const content = new Content(contentData);
    const savedContent = await content.save();

    expect(savedContent.title).toBe('my-document.pdf');
  });

  /**
   * Test 8: Author association with User model
   */
  it('should correctly associate content with author', async () => {
    const contentData = {
      title: 'Author Test',
      type: 'pdf',
      author: testUser._id,
      fileUrl: '/uploads/test.pdf',
    };

    const content = new Content(contentData);
    const savedContent = await content.save();

    // Populate author to verify association
    const populatedContent = await Content.findById(savedContent._id).populate(
      'author'
    );

    expect(populatedContent?.author).toBeDefined();
    // @ts-expect-error - populated author will have email field
    expect(populatedContent?.author.email).toBe('testauthor@example.com');
  });
});
