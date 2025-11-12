/**
 * AnalyticsEvent model tests
 * Tests core functionality of AnalyticsEvent model including creation, validation, and helper methods
 * @jest-environment node
 */

import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import AnalyticsEvent, { IAnalyticsEvent } from '@/lib/models/AnalyticsEvent';
import User, { IUser } from '@/lib/models/User';
import Content, { IContent } from '@/lib/models/Content';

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

  // Create a test user
  testUser = new User({
    email: 'testuser@example.com',
    password: 'password123',
    firstName: 'Test',
    lastName: 'User',
  });
  await testUser.save();

  // Create test content
  testContent = new Content({
    title: 'Test Content',
    description: 'Test content for analytics',
    type: 'pdf',
    tags: ['test'],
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
 * Clean up: Clear AnalyticsEvent collection between tests for isolation
 */
afterEach(async () => {
  await AnalyticsEvent.deleteMany({});
});

describe('AnalyticsEvent Model', () => {
  /**
   * Test 1: Create page view event with required fields
   */
  it('should create a page view event with required fields', async () => {
    const eventData = {
      eventType: 'pageView' as const,
      pathname: '/dashboard',
      sessionId: 'session-123',
    };

    const event = new AnalyticsEvent(eventData);
    const savedEvent = await event.save();

    expect(savedEvent._id).toBeDefined();
    expect(savedEvent.eventType).toBe('pageView');
    expect(savedEvent.pathname).toBe('/dashboard');
    expect(savedEvent.sessionId).toBe('session-123');
    expect(savedEvent.timestamp).toBeDefined();
    expect(savedEvent.createdAt).toBeDefined();
    expect(savedEvent.updatedAt).toBeDefined();
  });

  /**
   * Test 2: Create event with optional user and content references
   */
  it('should create event with optional user and content references', async () => {
    const eventData = {
      eventType: 'click' as const,
      pathname: '/content/123',
      sessionId: 'session-456',
      userId: testUser._id,
      contentId: testContent._id,
      metadata: { elementId: 'download-button' },
    };

    const event = new AnalyticsEvent(eventData);
    const savedEvent = await event.save();

    expect(savedEvent.userId?.toString()).toBe(testUser._id.toString());
    expect(savedEvent.contentId?.toString()).toBe(testContent._id.toString());
    expect(savedEvent.metadata).toEqual({ elementId: 'download-button' });
  });

  /**
   * Test 3: Validate required eventType field
   */
  it('should fail validation without eventType', async () => {
    const eventData = {
      pathname: '/test',
      sessionId: 'session-789',
    };

    const event = new AnalyticsEvent(eventData);

    await expect(event.save()).rejects.toThrow();
  });

  /**
   * Test 4: Validate eventType enum constraint
   */
  it('should fail validation with invalid eventType', async () => {
    const eventData = {
      eventType: 'invalidType',
      pathname: '/test',
      sessionId: 'session-101',
    };

    const event = new AnalyticsEvent(eventData as any);

    await expect(event.save()).rejects.toThrow();
  });

  /**
   * Test 5: Helper method - createPageView
   */
  it('should create page view using helper method', async () => {
    const event = await AnalyticsEvent.createPageView(
      '/profile',
      'session-202',
      testUser._id,
      undefined,
      { referrer: '/dashboard' }
    );

    expect(event.eventType).toBe('pageView');
    expect(event.pathname).toBe('/profile');
    expect(event.sessionId).toBe('session-202');
    expect(event.userId?.toString()).toBe(testUser._id.toString());
    expect(event.metadata).toEqual({ referrer: '/dashboard' });
  });

  /**
   * Test 6: Helper method - createClickEvent
   */
  it('should create click event using helper method', async () => {
    const event = await AnalyticsEvent.createClickEvent(
      '/content/456',
      'like-button',
      'session-303',
      testUser._id,
      { contentType: 'pdf' }
    );

    expect(event.eventType).toBe('click');
    expect(event.pathname).toBe('/content/456');
    expect(event.metadata?.elementId).toBe('like-button');
    expect(event.metadata?.contentType).toBe('pdf');
  });

  /**
   * Test 7: Helper method - createFormSubmit
   */
  it('should create form submit event using helper method', async () => {
    const event = await AnalyticsEvent.createFormSubmit(
      '/submit',
      'content-submission',
      'session-404',
      testUser._id,
      { fileType: 'pdf', fileSize: 1024 }
    );

    expect(event.eventType).toBe('formSubmit');
    expect(event.pathname).toBe('/submit');
    expect(event.metadata?.formType).toBe('content-submission');
    expect(event.metadata?.fileType).toBe('pdf');
  });

  /**
   * Test 8: Verify indexes are defined
   */
  it('should have proper indexes defined', async () => {
    const indexes = AnalyticsEvent.schema.indexes();

    // Check that indexes exist for timestamp, eventType, contentId, and sessionId
    const indexFields = indexes.map((index: any) => Object.keys(index[0])[0]);

    expect(indexFields).toContain('timestamp');
    expect(indexFields).toContain('eventType');
    expect(indexFields).toContain('contentId');
    expect(indexFields).toContain('sessionId');
  });
});
