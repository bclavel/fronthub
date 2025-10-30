/**
 * Comment model tests
 * Tests core functionality of Comment model including creation, validation, threading, and associations
 * @jest-environment node
 */

import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import Comment, { IComment } from '@/lib/models/Comment';
import Content, { IContent } from '@/lib/models/Content';
import User, { IUser } from '@/lib/models/User';

let mongoServer: MongoMemoryServer;
let testUser: IUser;
let testContent: IContent;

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

  // Create test content for comment association
  testContent = new Content({
    title: 'Test Content',
    type: 'pdf',
    author: testUser._id,
    fileUrl: '/uploads/test.pdf',
  });
  await testContent.save();
}, 60000); // 60 second timeout for MongoDB download and setup

/**
 * Teardown: Clean up database and disconnect after all tests
 */
afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

/**
 * Clean up: Clear Comment collection between tests for isolation
 */
afterEach(async () => {
  await Comment.deleteMany({});
});

describe('Comment Model', () => {
  /**
   * Test 1: Create comment with required fields
   */
  it('should create comment with required fields', async () => {
    const commentData = {
      contentId: testContent._id,
      author: testUser._id,
      text: 'This is a test comment',
    };

    const comment = new Comment(commentData);
    const savedComment = await comment.save();

    expect(savedComment._id).toBeDefined();
    expect(savedComment.contentId.toString()).toBe(testContent._id.toString());
    expect(savedComment.author.toString()).toBe(testUser._id.toString());
    expect(savedComment.text).toBe('This is a test comment');
    expect(savedComment.parentId).toBeUndefined();
    expect(savedComment.createdAt).toBeDefined();
    expect(savedComment.updatedAt).toBeDefined();
  });

  /**
   * Test 2: Validation - require contentId field
   */
  it('should fail validation when contentId is missing', async () => {
    const commentData = {
      author: testUser._id,
      text: 'Missing contentId',
    };

    const comment = new Comment(commentData);

    await expect(comment.save()).rejects.toThrow();
  });

  /**
   * Test 3: Validation - require author field
   */
  it('should fail validation when author is missing', async () => {
    const commentData = {
      contentId: testContent._id,
      text: 'Missing author',
    };

    const comment = new Comment(commentData);

    await expect(comment.save()).rejects.toThrow();
  });

  /**
   * Test 4: Validation - enforce text length constraints
   */
  it('should fail validation when text exceeds 1000 characters', async () => {
    const longText = 'a'.repeat(1001);
    const commentData = {
      contentId: testContent._id,
      author: testUser._id,
      text: longText,
    };

    const comment = new Comment(commentData);

    await expect(comment.save()).rejects.toThrow();
  });

  /**
   * Test 5: Create nested reply with parentId
   */
  it('should create reply comment with parentId', async () => {
    // Create parent comment
    const parentComment = new Comment({
      contentId: testContent._id,
      author: testUser._id,
      text: 'Parent comment',
    });
    await parentComment.save();

    // Create reply comment
    const replyData = {
      contentId: testContent._id,
      author: testUser._id,
      text: 'Reply to parent comment',
      parentId: parentComment._id,
    };

    const reply = new Comment(replyData);
    const savedReply = await reply.save();

    expect(savedReply.parentId?.toString()).toBe(parentComment._id.toString());
    expect(savedReply.contentId.toString()).toBe(testContent._id.toString());
  });

  /**
   * Test 6: Author association with User model
   */
  it('should correctly associate comment with author', async () => {
    const commentData = {
      contentId: testContent._id,
      author: testUser._id,
      text: 'Author association test',
    };

    const comment = new Comment(commentData);
    const savedComment = await comment.save();

    // Populate author to verify association
    const populatedComment = await Comment.findById(savedComment._id).populate(
      'author'
    );

    expect(populatedComment?.author).toBeDefined();
    // @ts-expect-error - populated author will have email field
    expect(populatedComment?.author.email).toBe('testauthor@example.com');
  });

  /**
   * Test 7: Content association with Content model
   */
  it('should correctly associate comment with content', async () => {
    const commentData = {
      contentId: testContent._id,
      author: testUser._id,
      text: 'Content association test',
    };

    const comment = new Comment(commentData);
    const savedComment = await comment.save();

    // Populate contentId to verify association
    const populatedComment = await Comment.findById(
      savedComment._id
    ).populate('contentId');

    expect(populatedComment?.contentId).toBeDefined();
    // @ts-expect-error - populated contentId will have title field
    expect(populatedComment?.contentId.title).toBe('Test Content');
  });

  /**
   * Test 8: Text trimming
   */
  it('should trim whitespace from comment text', async () => {
    const commentData = {
      contentId: testContent._id,
      author: testUser._id,
      text: '  Text with whitespace  ',
    };

    const comment = new Comment(commentData);
    const savedComment = await comment.save();

    expect(savedComment.text).toBe('Text with whitespace');
  });
});
